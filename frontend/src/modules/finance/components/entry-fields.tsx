import type { ComponentProps } from "react";
import { Field, type FieldSpan } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { useCopy } from "@/lib/i18n";
import { todayIso } from "@/lib/utils";
import { CategorySelect } from "@/modules/finance/components/category-select";
import { financeCopy } from "@/modules/finance/copy";
import type { Category } from "@/modules/finance/types";

/**
 * The fields the ledgers' entry forms share. Each submits under the name the
 * API reads, so a form is just the fields it needs.
 */

/** A money input; `signed` allows zero and negative values (balances, adjustments). */
export function MoneyField({
  label,
  name = "amount",
  span,
  signed = false,
  defaultValue,
}: {
  label?: string;
  name?: string;
  span?: FieldSpan;
  signed?: boolean;
  defaultValue?: string;
}) {
  const t = useCopy(financeCopy);
  return (
    <Field label={label ?? t.amount} span={span}>
      <Input name={name} type="number" step="0.01" min={signed ? undefined : "0.01"} defaultValue={defaultValue} required />
    </Field>
  );
}

/** The entry's date, today by default. */
export function DateField({ span }: { span?: FieldSpan }) {
  const t = useCopy(financeCopy);
  return (
    <Field label={t.date} span={span}>
      <Input name="date" type="date" defaultValue={todayIso()} required />
    </Field>
  );
}

export function NoteField() {
  const t = useCopy(financeCopy);
  return (
    <Field label={t.note} span="full">
      <Input name="note" />
    </Field>
  );
}

/** Comma-separated tags. */
export function TagsField({ span, placeholder }: { span?: FieldSpan; placeholder?: string }) {
  const t = useCopy(financeCopy);
  return (
    <Field label={t.tags} span={span}>
      <Input name="tags" placeholder={placeholder} />
    </Field>
  );
}

export function CategoryField({ categories, span }: { categories: Category[]; span?: FieldSpan }) {
  const t = useCopy(financeCopy);
  return (
    <Field label={t.category} span={span}>
      <CategorySelect categories={categories} />
    </Field>
  );
}

/** A three-letter currency code such as GEL or USD. */
export function CurrencyField({ span, defaultValue }: { span?: FieldSpan; defaultValue?: string }) {
  const t = useCopy(financeCopy);
  return (
    <Field label={t.currency} span={span}>
      <Input
        name="currency"
        defaultValue={defaultValue}
        minLength={3}
        maxLength={3}
        required
        className="font-mono uppercase"
      />
    </Field>
  );
}

/** A required pick of one record by name. */
export function RecordSelect<T extends { id: string; name: string }>({
  records,
  label = (record) => record.name,
  ...props
}: Omit<ComponentProps<"select">, "children"> & {
  name: string;
  records: T[];
  label?: (record: T) => string;
}) {
  return (
    <NativeSelect required defaultValue="" {...props}>
      <option value="" disabled>
        —
      </option>
      {records.map((record) => (
        <option value={record.id} key={record.id}>
          {label(record)}
        </option>
      ))}
    </NativeSelect>
  );
}
