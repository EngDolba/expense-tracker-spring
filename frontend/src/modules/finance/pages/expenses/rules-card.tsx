import { Trash2, WandSparkles } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ListItem } from "@/components/ui/list";
import { RowAction } from "@/components/ui/row-action";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import { createRuleAction, deleteRuleAction } from "@/modules/finance/actions";
import { CategoryField, TagsField } from "@/modules/finance/components/entry-fields";
import { expensesCopy } from "@/modules/finance/pages/expenses/copy";
import type { Category, Rule } from "@/modules/finance/types";

/** Keyword rules that categorise an entry saved without a category. */
export function RulesCard({ rules, categories }: { rules: Rule[]; categories: Category[] }) {
  const t = useCopy(expensesCopy);
  return (
    <Card>
      <CardHeader title={t.rules} description={t.rulesDetail} />
      <Disclosure title={t.newRule} icon={<WandSparkles />}>
        <FormGrid action={createRuleAction}>
          <Field label={t.keyword} span="wide">
            <Input name="keyword" required />
          </Field>
          <CategoryField categories={categories} span="wide" />
          <TagsField span="wide" />
          <Field label={t.priority} span="wide">
            <Input name="priority" type="number" defaultValue="0" />
          </Field>
          <FormActions>
            <SubmitButton>{t.add}</SubmitButton>
          </FormActions>
        </FormGrid>
      </Disclosure>
      {rules.length ? (
        <ul className="mt-4">
          {rules.map((rule) => (
            <ListItem
              key={rule.id}
              title={rule.keyword}
              detail={
                <>
                  {rule.category?.name ?? "—"} · <span className="font-mono">P{rule.priority}</span>
                </>
              }
              trailing={
                <RowAction action={deleteRuleAction} id={rule.id} label={t.deleteRule}>
                  <Trash2 size={14} />
                </RowAction>
              }
            />
          ))}
        </ul>
      ) : (
        <EmptyState className="mt-4 min-h-24">{t.noData}</EmptyState>
      )}
    </Card>
  );
}
