import { Plus } from "lucide-react";
import { CurrencyField, MoneyField } from "@/components/finance/entry-fields";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { createAccountAction } from "@/lib/actions/finance";
import { useCopy } from "@/lib/i18n";
import { accountsCopy } from "@/pages/accounts/copy";

export function AccountForm() {
  const t = useCopy(accountsCopy);
  return (
    <Card id="new-account">
      <CardHeader title={t.addAccount} description={t.addAccountDetail} />
      <FormGrid action={createAccountAction}>
        <Field label={t.name} span="full">
          <Input name="name" required />
        </Field>
        <CurrencyField span="wide" defaultValue="GEL" />
        <MoneyField label={t.openingBalance} name="openingBalance" span="wide" signed defaultValue="0" />
        <Field label={t.descriptionLabel} span="full">
          <Input name="description" />
        </Field>
        <FormActions>
          <SubmitButton>
            <Plus size={16} />
            {t.add}
          </SubmitButton>
        </FormActions>
      </FormGrid>
    </Card>
  );
}
