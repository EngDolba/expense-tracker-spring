import { Building2, FolderPlus } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { IconTile } from "@/components/ui/icon-tile";
import { Input } from "@/components/ui/input";
import { ListItem } from "@/components/ui/list";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import { createCaseAction, createPartyAction } from "@/modules/finance/actions";
import { Amount } from "@/modules/finance/components/amount";
import { NoteField, RecordSelect } from "@/modules/finance/components/entry-fields";
import { obligationsCopy } from "@/modules/finance/pages/obligations/copy";
import type { Party } from "@/modules/finance/types";

/** What each party owes, and the forms that add a party or a case. */
export function PartiesCard({ parties }: { parties: Party[] }) {
  const t = useCopy(obligationsCopy);
  return (
    <Card>
      <CardHeader title={t.partyBalances} description={t.partyBalancesDetail} />
      {parties.length ? (
        <ul>
          {parties.map((party) => (
            <ListItem
              key={party.id}
              leading={
                <IconTile tone="violet" size="sm">
                  <Building2 />
                </IconTile>
              }
              title={party.name}
              detail={party.note || t.ongoingLedger}
              trailing={<Amount value={party.outstanding} tone={party.outstanding > 0 ? "loss" : "gain"} />}
            />
          ))}
        </ul>
      ) : (
        <EmptyState className="min-h-24">{t.noData}</EmptyState>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3">
        <Disclosure title={t.addParty} icon={<Building2 />}>
          <FormGrid action={createPartyAction}>
            <Field label={t.name} span="wide">
              <Input name="name" required />
            </Field>
            <Field label={t.note} span="wide">
              <Input name="note" />
            </Field>
            <FormActions>
              <SubmitButton>{t.add}</SubmitButton>
            </FormActions>
          </FormGrid>
        </Disclosure>
        <Disclosure title={t.addCase} icon={<FolderPlus />}>
          <FormGrid action={createCaseAction}>
            <Field label={t.party} span="wide">
              <RecordSelect name="partyId" records={parties} />
            </Field>
            <Field label={t.caseName} span="wide">
              <Input name="name" required />
            </Field>
            <NoteField />
            <FormActions>
              <SubmitButton>{t.add}</SubmitButton>
            </FormActions>
          </FormGrid>
        </Disclosure>
      </div>
    </Card>
  );
}
