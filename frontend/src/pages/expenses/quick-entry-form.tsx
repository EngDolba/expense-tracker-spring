import { Plus } from "lucide-react";
import { CategoryField, DateField, MoneyField, NoteField, TagsField } from "@/components/finance/entry-fields";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { createExpenseAction } from "@/lib/actions/finance";
import { useCopy } from "@/lib/i18n";
import type { Category } from "@/lib/types/finance";
import { expensesCopy } from "@/pages/expenses/copy";

export function QuickEntryForm({ categories }: { categories: Category[] }) {
  const t = useCopy(expensesCopy);
  return (
    <FormGrid action={createExpenseAction}>
      <Field label={t.type}>
        <NativeSelect name="type" defaultValue="EXPENSE">
          <option value="EXPENSE">{t.expense}</option>
          <option value="INCOME">{t.income}</option>
        </NativeSelect>
      </Field>
      <MoneyField />
      <DateField />
      <CategoryField categories={categories} />
      <Field label={t.recipient} span="wide">
        <Input name="recipient" placeholder={t.recipientPlaceholder} />
      </Field>
      <Field label={t.code}>
        <Input name="sourceCode" placeholder="3001" />
      </Field>
      <TagsField placeholder={t.tagsPlaceholder} />
      <NoteField />
      <FormActions>
        <SubmitButton>
          <Plus size={16} />
          {t.add}
        </SubmitButton>
      </FormActions>
    </FormGrid>
  );
}
