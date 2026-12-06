import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Forms are a 12-column grid that steps down by its own width, not the
 * viewport's: the same form is wide on one page and squeezed into a side
 * column on another. Four fields across only fit from ~670px of form.
 */
const spans = {
  default: "col-span-12 @xs:col-span-6 @2xl:col-span-3",
  wide: "col-span-12 @xs:col-span-6",
  full: "col-span-12",
  /** Outside a FormGrid, e.g. in a flex row: no column placement. */
  auto: "",
} as const;

export type FieldSpan = keyof typeof spans;

export function FormGrid({ className, ...props }: ComponentProps<"form">) {
  return <form className={cn("@container grid grid-cols-12 gap-x-3 gap-y-4", className)} {...props} />;
}

/** The row of buttons that ends a FormGrid. */
export function FormActions({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("col-span-12 flex flex-wrap items-center gap-2 pt-1", className)} {...props} />;
}

export function FieldLabel({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("font-mono text-[10.5px] font-semibold leading-none caps text-ink-soft", className)}
      {...props}
    />
  );
}

/**
 * A labelled control. The <label> wraps the control, so the label text is its
 * accessible name without ids to keep in step.
 */
export function Field({
  label,
  span = "default",
  className,
  children,
}: {
  label: ReactNode;
  span?: FieldSpan;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("grid min-w-0 content-end gap-1.5", spans[span], className)}>
      <FieldLabel>{label}</FieldLabel>
      {children}
    </label>
  );
}
