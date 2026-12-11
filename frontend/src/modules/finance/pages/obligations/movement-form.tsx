import { Plus } from "lucide-react";
import { useState } from "react";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import { createObligationEntryAction } from "@/modules/finance/actions";
import { CategoryField, DateField, MoneyField, NoteField, RecordSelect, TagsField } from "@/modules/finance/components/entry-fields";
import { obligationsCopy } from "@/modules/finance/pages/obligations/copy";
import type { Category, ObligationCase, Party } from "@/modules/finance/types";

/** An outlay or a reimbursement; the case picker offers only the chosen party's cases. */
export function MovementForm({
  parties,
  cases,
  categories,
}: {
  parties: Party[];
  cases: ObligationCase[];
  categories: Category[];
}) {
  const t = useCopy(obligationsCopy);
  const [partyId, setPartyId] = useState("");

  return (
    // React resets the fields after a submit; the case list follows the party back to none.
    <FormGrid action={createObligationEntryAction} onReset={() => setPartyId("")}>
      <Field label={t.party} span="wide">
        <RecordSelect name="partyId" records={parties} onChange={(event) => setPartyId(event.target.value)} />
      </Field>
      <Field label={t.case} span="wide">
        <NativeSelect name="caseId" key={partyId} defaultValue="">
          <option value="">{t.caseOptional}</option>
          {cases
            .filter((item) => item.partyId === partyId)
            .map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
        </NativeSelect>
      </Field>
      <Field label={t.type}>
        <NativeSelect name="type" defaultValue="OUTLAY">
          <option value="OUTLAY">{t.outlay}</option>
          <option value="REIMBURSEMENT">{t.reimbursement}</option>
        </NativeSelect>
      </Field>
      <MoneyField />
      <DateField />
      <TagsField />
      <CategoryField categories={categories} span="full" />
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
