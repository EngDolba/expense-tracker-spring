import { useState } from "react";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { clampNumber, type NumberBounds } from "@/modules/fitness/lib/targets";

const sizes = {
  md: "",
  lg: "h-14 text-center font-mono text-2xl font-bold tracking-[-0.03em]",
  xl: "h-[72px] text-center font-mono text-[34px] font-bold tracking-[-0.04em]",
} as const;

/**
 * A number input that behaves like a text field while it is being typed in.
 * The field owns the raw text, so it can sit empty mid-edit; only a value that
 * actually parses is handed up, and blurring an empty field snaps it back to
 * the last good number. The parent therefore never holds a blank, which is why
 * nothing downstream has to guard against one.
 *
 * Deliberately not paired with a disabled submit button: a button disabled
 * while the field is empty would swallow the very click that blurs the field
 * and restores it.
 */
export function NumberField({
  label,
  value,
  bounds,
  step,
  size = "md",
  onCommit,
}: {
  label: string;
  value: number;
  bounds: NumberBounds;
  step?: string;
  size?: keyof typeof sizes;
  onCommit: (value: number) => void;
}) {
  const [text, setText] = useState(() => String(value));

  function handleChange(raw: string) {
    setText(raw);
    if (raw.trim() === "") return;
    const numeric = Number(raw);
    // Leave the text alone so partial input like "6." survives the keystroke.
    if (Number.isFinite(numeric)) onCommit(clampNumber(numeric, bounds));
  }

  function handleBlur() {
    const numeric = Number(text);
    if (text.trim() === "" || !Number.isFinite(numeric)) {
      setText(String(value));
      return;
    }
    const clamped = clampNumber(numeric, bounds);
    setText(String(clamped));
    onCommit(clamped);
  }

  return (
    <label className="grid grid-cols-1 min-w-0 gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <Input
        type="number"
        inputMode={bounds.integer ? "numeric" : "decimal"}
        min={bounds.min}
        max={bounds.max}
        step={step}
        value={text}
        onChange={(event) => handleChange(event.target.value)}
        onBlur={handleBlur}
        className={cn(sizes[size])}
      />
    </label>
  );
}
