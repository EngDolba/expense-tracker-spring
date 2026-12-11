import { useEffect, useRef, useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { isPlausibleDate } from "@/modules/finance/lib/report";

/** How long typing has to pause before a typed date applies. */
const SETTLE_MS = 700;

/**
 * One end of the report's period. What is typed stays in the box and applies
 * only once it is a whole, plausible date and the typing pauses, the box is
 * left, or Enter is pressed: a year written by hand does not reload the report
 * on every digit. Leaving the box with no usable date puts the applied one back.
 */
export function RangeDate({
  label,
  value,
  onApply,
}: {
  label: string;
  value: string;
  onApply: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [applied, setApplied] = useState(value);
  // A preset, or the other end of the range, moved this date: show the new one.
  if (applied !== value) {
    setApplied(value);
    setDraft(value);
  }

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = (next: string) => {
    clearTimeout(timer.current);
    if (next !== value && isPlausibleDate(next)) onApply(next);
  };

  return (
    <Field label={label} span="auto" className="w-40">
      <Input
        type="date"
        min="1900-01-01"
        max="2100-12-31"
        value={draft}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => apply(next), SETTLE_MS);
        }}
        onBlur={() => {
          if (isPlausibleDate(draft)) apply(draft);
          else setDraft(value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") apply(draft);
        }}
      />
    </Field>
  );
}
