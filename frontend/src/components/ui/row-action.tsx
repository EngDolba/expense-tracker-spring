import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";

/**
 * An icon button that runs a form action on one record, posting its id as
 * `id` - delete, archive, remove. The label is its accessible name and tooltip.
 */
export function RowAction({
  action,
  id,
  label,
  variant = "danger",
  className,
  children,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  label: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant={variant}
        size="icon-sm"
        aria-label={label}
        title={label}
        className={className}
      >
        {children}
      </Button>
    </form>
  );
}
