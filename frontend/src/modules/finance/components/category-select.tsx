import { Select, type SelectOption } from "@/components/ui/select";
import { useCopy } from "@/lib/i18n";
import { financeCopy } from "@/modules/finance/copy";
import { buildCategoryTree, type CategoryNode, type CategoryTreeNode } from "@/modules/finance/lib/categories";

/** Value the API reads as "no category". */
const NONE = "none";

/** The tree as a flat list of options, each name indented by its depth. */
export function categoryOptions(nodes: CategoryTreeNode[], depth = 0): Array<SelectOption & { label: string }> {
  return nodes.flatMap((node) => [
    {
      value: node.id,
      label: `${"  ".repeat(depth)}${depth ? "↳ " : ""}${node.name}`,
    },
    ...categoryOptions(node.children, depth + 1),
  ]);
}

/** Picks a category from the tree, indented by depth. Submits as `name`. */
export function CategorySelect({
  categories,
  name = "categoryId",
  placeholder,
  defaultValue,
}: {
  categories: CategoryNode[];
  name?: string;
  placeholder?: string;
  defaultValue?: string | null;
}) {
  const t = useCopy(financeCopy);
  return (
    <Select
      name={name}
      placeholder={placeholder ?? t.category}
      defaultValue={defaultValue ?? undefined}
      options={[{ value: NONE, label: "—" }, ...categoryOptions(buildCategoryTree(categories))]}
    />
  );
}
