import { Select, type SelectOption } from "@/components/ui/select";
import { buildCategoryTree, type CategoryNode, type CategoryTreeNode } from "@/lib/categories";
import { sharedCopy, useCopy } from "@/lib/i18n";

/** Value the API reads as "no category". */
const NONE = "none";

function toOptions(nodes: CategoryTreeNode[], depth = 0): SelectOption[] {
  return nodes.flatMap((node) => [
    {
      value: node.id,
      label: `${"  ".repeat(depth)}${depth ? "↳ " : ""}${node.name}`,
    },
    ...toOptions(node.children, depth + 1),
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
  const t = useCopy(sharedCopy);
  return (
    <Select
      name={name}
      placeholder={placeholder ?? t.category}
      defaultValue={defaultValue ?? undefined}
      options={[{ value: NONE, label: "—" }, ...toOptions(buildCategoryTree(categories))]}
    />
  );
}
