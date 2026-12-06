import type { ReactNode } from "react";
import { toneFill, type Tone } from "@/components/ui/tone";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-7 rounded-sm [&_svg]:size-3.5",
  md: "size-9 rounded-md [&_svg]:size-[18px]",
  lg: "size-12 rounded-md [&_svg]:size-6",
} as const;

/** A bordered colour square holding an icon, as used in navigation and cards. */
export function IconTile({
  tone = "yellow",
  size = "md",
  className,
  children,
}: {
  tone?: Tone;
  size?: keyof typeof sizes;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center border-2 border-border",
        toneFill[tone],
        sizes[size],
        className,
      )}
    >
      {children}
    </span>
  );
}
