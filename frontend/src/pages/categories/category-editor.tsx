import { Archive, Save } from "lucide-react";
import { CategorySelect } from "@/components/finance/category-select";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { archiveCategoryAction, updateCategoryAction } from "@/lib/actions/finance";
import { parentChoices, type CategoryTreeNode } from "@/lib/categories";
import { useCopy } from "@/lib/i18n";
import type { Category } from "@/lib/types/finance";
import { categoriesCopy } from "@/pages/categories/copy";

/**
 * Every category as an editable row, children indented under their parent. A
 * category can move under any other but itself and its own descendants.
 */
export function CategoryEditor({
  nodes,
  categories,
  depth = 0,
}: {
  nodes: CategoryTreeNode[];
  categories: Category[];
  depth?: number;
}) {
  const t = useCopy(categoriesCopy);
  return nodes.map((node) => (
    <div key={node.id}>
      <div className="flex flex-wrap items-end gap-3 border-b border-line py-3.5" style={{ paddingLeft: depth * 22 }}>
        {depth ? (
          <span aria-hidden="true" className="mb-3 h-4 w-3 shrink-0 rounded-bl-sm border-b-2 border-l-2 border-ink-faint" />
        ) : null}
        <form action={updateCategoryAction} className="flex min-w-0 flex-1 flex-wrap items-end gap-3">
          <input type="hidden" name="id" value={node.id} />
          <Field label={t.name} span="auto" className="min-w-[180px] flex-1">
            <Input name="name" defaultValue={node.name} required />
          </Field>
          <Field label={t.parent} span="auto" className="min-w-[200px] flex-1">
            <CategorySelect
              categories={parentChoices(categories, node.id)}
              name="parentId"
              placeholder={t.root}
              defaultValue={node.parentId}
            />
          </Field>
          <SubmitButton variant="secondary" pendingText="…">
            <Save size={15} />
            {t.save}
          </SubmitButton>
        </form>
        <form action={archiveCategoryAction}>
          <input type="hidden" name="id" value={node.id} />
          <Button type="submit" variant="danger">
            <Archive size={15} />
            {t.archive}
          </Button>
        </form>
      </div>
      <CategoryEditor nodes={node.children} categories={categories} depth={depth + 1} />
    </div>
  ));
}
