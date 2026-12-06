import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  raised: "border-2 border-border bg-surface shadow-hard",
  /** For cards nested inside another card. */
  flat: "border-2 border-border bg-surface",
  sunk: "border-2 border-border bg-surface-sunk",
} as const;

type CardProps = ComponentProps<"section"> & {
  variant?: keyof typeof variants;
  /** Render the card styles onto the single child, e.g. an <article> or a link. */
  asChild?: boolean;
};

export function Card({ variant = "raised", asChild = false, className, ...props }: CardProps) {
  const Component = asChild ? Slot : "section";
  return (
    <Component
      className={cn("min-w-0 rounded-lg p-5 max-sm:p-4", variants[variant], className)}
      {...props}
    />
  );
}

/**
 * Title row of a card: heading and an optional one-line description on the
 * left, actions on the right.
 */
export function CardHeader({
  title,
  description,
  actions,
  icon,
  headingId,
  as: Heading = "h2",
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  icon?: ReactNode;
  headingId?: string;
  as?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex items-start justify-between gap-4", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon}
        <div className="min-w-0">
          <Heading id={headingId} className="text-[17px] font-extrabold leading-tight tracking-[-0.015em]">
            {title}
          </Heading>
          {description ? <p className="mt-1 text-[12.5px] text-ink-soft">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
