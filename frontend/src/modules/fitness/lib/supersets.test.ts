import { describe, expect, it } from "vitest";
import { groupSupersets, supersetBlockAt, supersetLetter } from "@/modules/fitness/lib/supersets";

describe("groupSupersets", () => {
  it("pairs consecutive slots that share a group and leaves the rest alone", () => {
    const blocks = groupSupersets([
      { id: "a", supersetGroup: null },
      { id: "b", supersetGroup: 1 },
      { id: "c", supersetGroup: 1 },
      { id: "d", supersetGroup: 2 },
      { id: "e", supersetGroup: null },
    ]);
    expect(
      blocks.map((block) => [
        block.group,
        block.startIndex,
        block.members.map((member) => member.id),
      ]),
    ).toEqual([
      [null, 0, ["a"]],
      [1, 1, ["b", "c"]],
      // A group left with one member is not a superset.
      [null, 3, ["d"]],
      [null, 4, ["e"]],
    ]);
  });

  it("keeps two different groups that touch apart", () => {
    const blocks = groupSupersets([{ supersetGroup: 1 }, { supersetGroup: 2 }]);
    expect(blocks.map((block) => block.group)).toEqual([null, null]);
  });
});

describe("supersetBlockAt", () => {
  const blocks = groupSupersets([
    { supersetGroup: null },
    { supersetGroup: 1 },
    { supersetGroup: 1 },
  ]);

  it("finds the block that contains a slot", () => {
    expect(supersetBlockAt(blocks, 0)?.startIndex).toBe(0);
    expect(supersetBlockAt(blocks, 2)?.startIndex).toBe(1);
    expect(supersetBlockAt(blocks, 1)).toBe(supersetBlockAt(blocks, 2));
  });

  it("returns null outside the list", () => {
    expect(supersetBlockAt(blocks, 3)).toBeNull();
    expect(supersetBlockAt(blocks, -1)).toBeNull();
  });
});

describe("supersetLetter", () => {
  it("letters superset members and falls back to numbers past Z", () => {
    expect(supersetLetter(0)).toBe("A");
    expect(supersetLetter(1)).toBe("B");
    expect(supersetLetter(25)).toBe("Z");
    expect(supersetLetter(26)).toBe("27");
  });
});
