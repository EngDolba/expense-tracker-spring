import { ArrowDownUp, ArrowRightLeft, Coins, Scale } from "lucide-react";
import type { ReactNode } from "react";
import { Disclosure } from "@/components/ui/disclosure";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import {
  createAccountEventAction,
  createTransferAction,
  reconcileAccountAction,
  saveExchangeRateAction,
} from "@/modules/finance/actions";
import { CurrencyField, DateField, MoneyField, NoteField, RecordSelect } from "@/modules/finance/components/entry-fields";
import { accountsCopy } from "@/modules/finance/pages/accounts/copy";
import type { Account } from "@/modules/finance/types";

/** One collapsible form: the account forms are used rarely and would crowd the page open. */
function MovementForm({
  title,
  icon,
  action,
  submit,
  children,
}: {
  title: string;
  icon: ReactNode;
  action: (formData: FormData) => Promise<void>;
  submit: string;
  children: ReactNode;
}) {
  return (
    <Disclosure title={title} icon={icon}>
      <FormGrid action={action}>
        {children}
        <FormActions>
          <SubmitButton>{submit}</SubmitButton>
        </FormActions>
      </FormGrid>
    </Disclosure>
  );
}

export function MovementForms({ accounts }: { accounts: Account[] }) {
  const t = useCopy(accountsCopy);
  return (
    <div className="grid grid-cols-1 gap-3">
      <MovementForm title={t.accountMovement} icon={<ArrowDownUp />} action={createAccountEventAction} submit={t.add}>
        <Field label={t.account} span="wide">
          <RecordSelect
            name="accountId"
            records={accounts}
            label={(account) => `${account.name} · ${account.currency}`}
          />
        </Field>
        <Field label={t.type} span="wide">
          <NativeSelect name="type" defaultValue="INCREASE">
            <option value="INCREASE">{t.eventTypes.INCREASE}</option>
            <option value="DECREASE">{t.eventTypes.DECREASE}</option>
            <option value="ADJUSTMENT">{t.manualAdjustment}</option>
          </NativeSelect>
        </Field>
        <MoneyField span="wide" signed />
        <DateField span="wide" />
        <NoteField />
      </MovementForm>

      <MovementForm title={t.transferBetween} icon={<ArrowRightLeft />} action={createTransferAction} submit={t.transfer}>
        <Field label={t.from} span="wide">
          <RecordSelect name="fromAccountId" records={accounts} />
        </Field>
        <Field label={t.to} span="wide">
          <RecordSelect name="toAccountId" records={accounts} />
        </Field>
        <MoneyField label={t.amountSent} name="fromAmount" span="wide" />
        <MoneyField label={t.amountReceived} name="toAmount" span="wide" />
        <DateField span="wide" />
        <NoteField />
      </MovementForm>

      <MovementForm title={t.reconcileBalance} icon={<Scale />} action={reconcileAccountAction} submit={t.reconcile}>
        <Field label={t.account} span="wide">
          <RecordSelect name="accountId" records={accounts} />
        </Field>
        <MoneyField label={t.actualBalance} name="actualBalance" span="wide" signed />
        <DateField span="wide" />
        <NoteField />
      </MovementForm>

      <MovementForm title={t.exchangeRate} icon={<Coins />} action={saveExchangeRateAction} submit={t.save}>
        <CurrencyField span="wide" />
        <Field label={t.unitRate} span="wide">
          <Input name="gelRate" type="number" min="0.00000001" step="0.00000001" required />
        </Field>
        <DateField span="wide" />
      </MovementForm>
    </div>
  );
}
