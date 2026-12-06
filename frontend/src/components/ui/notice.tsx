import { AlertTriangle, CircleCheck, Info, OctagonAlert, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { toneWash, type Tone } from "@/components/ui/tone";
import { cn } from "@/lib/utils";

const kinds = {
  warning: { tone: "yellow", icon: AlertTriangle },
  error: { tone: "coral", icon: OctagonAlert },
  success: { tone: "mint", icon: CircleCheck },
  info: { tone: "sky", icon: Info },
} satisfies Record<string, { tone: Tone; icon: typeof Info }>;

export type NoticeKind = keyof typeof kinds;

export function Notice({
  kind,
  icon,
  onDismiss,
  role,
  className,
  children,
}: {
  kind: NoticeKind;
  /** Replaces the kind's default icon. */
  icon?: ReactNode;
  onDismiss?: () => void;
  role?: "alert" | "status";
  className?: string;
  children: ReactNode;
}) {
  const { tone, icon: KindIcon } = kinds[kind];
  return (
    <div
      role={role}
      className={cn(
        "flex items-start gap-3 rounded-md border-2 border-border px-4 py-3 text-[13px] shadow-hard-sm",
        toneWash[tone],
        className,
      )}
    >
      <span className="mt-px shrink-0 [&_svg]:size-[17px]">{icon ?? <KindIcon />}</span>
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss ? (
        <Button variant="ghost" size="icon-sm" onClick={onDismiss} aria-label="Dismiss" className="-my-1.5 -mr-2">
          <X size={15} />
        </Button>
      ) : null}
    </div>
  );
}
