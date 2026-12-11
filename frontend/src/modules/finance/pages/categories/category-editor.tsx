import { Archive, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import { archiveCategoryAction, updateCategoryAction } from "@/modules/finance/actions";
import { CategorySelect } from "@/modules/finance/components/category-select";
import { parentChoices } from "@/modules/finance/lib/categories";
import { categoriesCopy } from "@/modules/finance/pages/categories/copy";
import type { Category } from "@/modules/finance/types";

/**
 * Renames, moves or archives one category. A category can move under any
 * other but itself and its own descendants. Saving or cancelling calls
 * `onDone`; a failed save shows its notice above the page.
 */
export function CategoryEditForm({
  category,
  categories,
  onDone,
}: {
  category: Category;
  categories: Category[];
  onDone: () => void;
}) {
  const t = useCopy(categoriesCopy);
  const save = async (formData: FormData) => {
    await updateCategoryAction(formData);
    onDone();
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <form action={save} className="flex min-w-0 flex-1 flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={category.id} />
        <Field label={t.name} span="auto" className="min-w-[180px] flex-1">
          <Input name="name" defaultValue={category.name} required />
        </Field>
        <Field label={t.parent} span="auto" className="min-w-[200px] flex-1">
          <CategorySelect
            categories={parentChoices(categories, category.id)}
            name="parentId"
            placeholder={t.root}
            defaultValue={category.parentId}
          />
        </Field>
        <SubmitButton variant="secondary" pendingText="…">
          <Save size={15} />
          {t.save}
        </SubmitButton>
        <Button type="button" variant="ghost" onClick={onDone}>
          <X size={15} />
          {t.cancel}
        </Button>
      </form>
      <form action={archiveCategoryAction}>
        <input type="hidden" name="id" value={category.id} />
        <Button type="submit" variant="danger">
          <Archive size={15} />
          {t.archive}
        </Button>
      </form>
    </div>
  );
}
