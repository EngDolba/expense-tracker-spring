import { Link2, Trash2, Unlink2 } from "lucide-react";
import { RowAction } from "@/components/ui/row-action";
import { removePlanExerciseAction, togglePlanSupersetAction } from "@/modules/fitness/actions";
import { SupersetLetter } from "@/modules/fitness/components/superset-letter";
import { formatTarget } from "@/modules/fitness/lib/targets";
import type { PlanExercise } from "@/modules/fitness/types";

/**
 * One slot of a plan session. `letter` is set when the slot belongs to a
 * superset; `paired` says whether it is linked to the slot above it, which is
 * what the link toggle flips. The first slot of a session has nothing above it
 * and gets no toggle.
 */
export function PlanExerciseRow({
  entry,
  letter,
  canPair,
  paired,
}: {
  entry: PlanExercise;
  letter: string | null;
  canPair: boolean;
  paired: boolean;
}) {
  const name = entry.exercise.name;
  return (
    <div
      data-testid="plan-exercise"
      className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0"
    >
      <div className="min-w-0">
        <strong className="flex items-center gap-2 font-semibold">
          {letter ? <SupersetLetter>{letter}</SupersetLetter> : null}
          <span className="truncate">{name}</span>
        </strong>
        <span className="mt-0.5 block font-mono text-[11.5px] text-ink-soft">
          {entry.target.setCount} sets · next {formatTarget(entry.target.weight, entry.target.reps)}
        </span>
        {entry.exercise.variations.length ? (
          <small className="mt-0.5 block text-[11.5px] text-ink-faint">
            Variations: {entry.exercise.variations.map((variation) => variation.name).join(" / ")}
          </small>
        ) : null}
        {entry.note ? <small className="mt-0.5 block text-[11.5px] text-ink-faint">{entry.note}</small> : null}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {canPair ? (
          <RowAction
            action={togglePlanSupersetAction}
            id={entry.id}
            variant="secondary"
            className={paired ? "bg-violet text-on-accent" : undefined}
            label={paired ? `Split ${name} from the exercise above` : `Superset ${name} with the exercise above`}
          >
            {paired ? <Unlink2 size={14} /> : <Link2 size={14} />}
          </RowAction>
        ) : null}
        <RowAction action={removePlanExerciseAction} id={entry.id} variant="secondary" label={`Remove ${name}`}>
          <Trash2 size={14} />
        </RowAction>
      </div>
    </div>
  );
}
