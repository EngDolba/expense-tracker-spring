import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  /** The one main action of a view. */
  primary: "pressable bg-yellow text-on-accent",
  secondary: "pressable bg-surface text-ink",
  inverse: "pressable bg-ink text-paper",
  ghost: "border-transparent bg-transparent text-ink-soft hover:bg-surface-sunk hover:text-ink",
  danger: "border-transparent bg-transparent text-coral-ink hover:bg-coral-soft",
} as const;

const sizes = {
  sm: "h-8 gap-1.5 px-3 text-xs",
  md: "h-10 gap-2 px-4 text-[13px]",
  lg: "h-12 gap-2.5 px-5 text-[15px]",
  icon: "size-10 shrink-0",
  "icon-sm": "size-8 shrink-0",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex select-none items-center justify-center whitespace-nowrap rounded-md border-2 border-border font-semibold",
    "disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:cursor-not-allowed aria-disabled:opacity-45",
    "[&_svg]:shrink-0",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render the styles onto the single child instead, e.g. a link. */
  asChild?: boolean;
};

/**
 * A plain <button type="button"> unless told otherwise: a submit button has to
 * say type="submit", so an icon button inside a form never submits it by
 * accident.
 */
export function Button({ variant, size, asChild = false, className, type, ...props }: ButtonProps) {
  const classes = buttonStyles({ variant, size, className });
  if (asChild) return <Slot className={classes} {...props} />;
  return <button type={type ?? "button"} className={classes} {...props} />;
}
