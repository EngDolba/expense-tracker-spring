import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** The runner's back and forward buttons around the step's own actions. `unit` names what they step through. */
export function StepNav({
  unit,
  canGoBack,
  canGoForward,
  onMove,
  children,
}: {
  unit: "set" | "step";
  canGoBack: boolean;
  canGoForward: boolean;
  onMove: (direction: -1 | 1) => void;
  children: ReactNode;
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2.5">
      <Button
        variant="secondary"
        size="icon"
        onClick={() => onMove(-1)}
        disabled={!canGoBack}
        aria-label={`Previous ${unit}`}
        title={`Previous ${unit}`}
      >
        <ChevronLeft size={18} />
      </Button>
      {children}
      <Button
        variant="secondary"
        size="icon"
        onClick={() => onMove(1)}
        disabled={!canGoForward}
        aria-label={`Next ${unit}`}
        title={`Next ${unit}`}
      >
        <ChevronRight size={18} />
      </Button>
    </div>
  );
}
