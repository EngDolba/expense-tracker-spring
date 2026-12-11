export type CategoryNode = {
  id: string;
  name: string;
  parentId: string | null;
  order?: number;
};

export type CategoryTreeNode = CategoryNode & {
  children: CategoryTreeNode[];
};

export function buildCategoryTree(categories: CategoryNode[]) {
  const nodes = new Map<string, CategoryTreeNode>();
  categories.forEach((category) =>
    nodes.set(category.id, { ...category, children: [] }),
  );

  const roots: CategoryTreeNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : null;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  const sort = (items: CategoryTreeNode[]) => {
    items.sort(
      (a, b) =>
        (a.order ?? 0) - (b.order ?? 0) ||
        a.name.localeCompare(b.name, "ka"),
    );
    items.forEach((item) => sort(item.children));
  };
  sort(roots);
  return roots;
}

export function descendantIds(categories: CategoryNode[], categoryId: string) {
  const children = new Map<string, string[]>();
  for (const category of categories) {
    if (!category.parentId) continue;
    const existing = children.get(category.parentId) ?? [];
    existing.push(category.id);
    children.set(category.parentId, existing);
  }

  const descendants = new Set<string>();
  const visit = (id: string) => {
    for (const child of children.get(id) ?? []) {
      if (descendants.has(child)) continue;
      descendants.add(child);
      visit(child);
    }
  };
  visit(categoryId);
  return descendants;
}

/** The categories `categoryId` may move under: any but itself and its own descendants. */
export function parentChoices<T extends CategoryNode>(categories: T[], categoryId: string) {
  const excluded = descendantIds(categories, categoryId).add(categoryId);
  return categories.filter((category) => !excluded.has(category.id));
}

/** One row of the category table: a category, every level from the root down to it, and its workbook codes. */
export type CategoryRow<T extends CategoryNode = CategoryNode> = { category: T; path: T[]; codes: string[] };

/**
 * The tree laid out the way the workbook's dictionary sheet is: one row per
 * category, parents before their children, each row with its whole path so
 * that it reads on its own.
 */
export function categoryRows<T extends CategoryNode>(
  categories: T[],
  codes: Array<{ code: string; category: { id: string } }>,
): CategoryRow<T>[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const codesOf = new Map<string, string[]>();
  for (const { code, category } of codes) codesOf.set(category.id, [...(codesOf.get(category.id) ?? []), code]);

  const rows: CategoryRow<T>[] = [];
  const visit = (nodes: CategoryTreeNode[], above: T[]) => {
    for (const node of nodes) {
      const category = byId.get(node.id) as T;
      const path = [...above, category];
      const own = (codesOf.get(node.id) ?? []).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      rows.push({ category, path, codes: own });
      visit(node.children, path);
    }
  };
  visit(buildCategoryTree(categories), []);
  return rows;
}

/** How many level columns the table needs: the workbook's three, or more for a deeper tree. */
export function levelCount(rows: CategoryRow[]) {
  return Math.max(3, ...rows.map((row) => row.path.length));
}

/** Whether a row's codes or any name along its path contain `query` (ignoring case and outer spaces). */
export function matchesQuery(row: CategoryRow, query: string) {
  const wanted = query.trim().toLocaleLowerCase();
  return (
    !wanted ||
    row.codes.some((code) => code.includes(wanted)) ||
    row.path.some((category) => category.name.toLocaleLowerCase().includes(wanted))
  );
}
