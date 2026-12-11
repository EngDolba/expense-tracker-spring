import { describe, expect, it } from "vitest";
import {
  buildCategoryTree,
  categoryCode,
  categoryRows,
  descendantIds,
  levelCount,
  matchesQuery,
  parentChoices,
} from "@/modules/finance/lib/categories";

const categories = [
  { id: "food", name: "Food", parentId: null, order: 0 },
  { id: "dining", name: "Dining", parentId: "food", order: 1 },
  { id: "lunch", name: "Lunch", parentId: "dining", order: 0 },
  { id: "travel", name: "Travel", parentId: null, order: 1 },
];

describe("category hierarchy", () => {
  it("builds an unlimited-depth ordered tree", () => {
    const tree = buildCategoryTree(categories);
    expect(tree.map((node) => node.id)).toEqual(["food", "travel"]);
    expect(tree[0].children[0].children[0].id).toBe("lunch");
  });

  it("finds all recursive descendants", () => {
    expect([...descendantIds(categories, "food")].sort()).toEqual([
      "dining",
      "lunch",
    ]);
  });

  it("prevents moving a category into itself or a descendant", () => {
    expect(parentChoices(categories, "food").map((category) => category.id)).toEqual(["travel"]);
    expect(parentChoices(categories, "lunch").map((category) => category.id)).toEqual(["food", "dining", "travel"]);
  });

  it("builds a code from two digits per level, at least six digits long", () => {
    const at = (...orders: number[]) => orders.map((order) => ({ order }));
    expect(categoryCode(at(0))).toBe("010000");
    expect(categoryCode(at(0, 2))).toBe("010300");
    expect(categoryCode(at(1, 0, 11))).toBe("020112");
    expect(categoryCode(at(1, 0, 11, 98))).toBe("02011299");
  });

  it("lays the tree out as workbook rows, every row carrying its whole path and code", () => {
    const rows = categoryRows(categories);
    expect(rows.map((row) => row.path.map((category) => category.name))).toEqual([
      ["Food"],
      ["Food", "Dining"],
      ["Food", "Dining", "Lunch"],
      ["Travel"],
    ]);
    expect(rows.map((row) => row.code)).toEqual(["010000", "010200", "010201", "020000"]);
    expect(rows[2].category.id).toBe("lunch");
  });

  it("gives the table at least the workbook's three levels, more when the tree is deeper", () => {
    expect(levelCount(categoryRows(categories))).toBe(3);
    const deeper = [...categories, { id: "tea", name: "Tea", parentId: "lunch", order: 0 }];
    expect(levelCount(categoryRows(deeper))).toBe(4);
  });

  it("finds a row by its code or by any name along its path", () => {
    const [food, dining, lunch, travel] = categoryRows(categories);
    expect([food, dining, lunch, travel].filter((row) => matchesQuery(row, " din "))).toEqual([dining, lunch]);
    expect([food, dining, lunch, travel].filter((row) => matchesQuery(row, "0201"))).toEqual([lunch]);
    expect([food, dining, lunch, travel].filter((row) => matchesQuery(row, ""))).toHaveLength(4);
  });
});
