import { Flag, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RunnerState } from "@/modules/fitness/lib/runner";

/** What is left before the workout can be filed, the finish button, and whether saves are caught up. */
export function FinishBar({
  state,
  isSyncing,
  isFinishing,
  onFinish,
}: {
  state: RunnerState;
  isSyncing: boolean;
  isFinishing: boolean;
  onFinish: () => void;
}) {
  return (
    <>
      <div className="mt-6 flex flex-col gap-4 border-t-2 border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[13px] text-ink-soft">{state.finishHint}</span>
        <Button
          variant="inverse"
          size="lg"
          disabled={!state.canFinish || isFinishing}
          onClick={onFinish}
          className="max-sm:w-full"
        >
          {isFinishing ? <Save size={17} /> : <Flag size={17} />}
          {isFinishing
            ? "Saving workout..."
            : state.completedSets < state.totalSets
              ? "Finish early"
              : "Finish workout"}
        </Button>
      </div>
      <p className="mt-3 flex items-center gap-2 text-[11.5px] text-ink-soft">
        <span
          aria-hidden="true"
          className={cn("size-2 shrink-0 rounded-full border-[1.5px] border-border", isSyncing ? "bg-yellow" : "bg-mint")}
        />
        {isSyncing ? "Saving..." : "This workout is saved as you go — close the tab and pick it up anywhere."}
      </p>
    </>
  );
}
