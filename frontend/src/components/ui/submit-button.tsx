import { useFormStatus } from "react-dom";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";

/** Submits its form and stays disabled while the form action runs. */
export function SubmitButton({
  children,
  variant = "primary",
  size,
  className,
  pendingText = "Saving…",
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending}>
      {pending ? pendingText : children}
    </Button>
  );
}
