import { Check, Flag } from "lucide-react";
import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { SupersetBlocks } from "@/modules/fitness/components/superset-blocks";
import { SupersetCaption, SupersetLetter } from "@/modules/fitness/components/superset-letter";
import type { WorkoutStep } from "@/modules/fitness/lib/workout-steps";
import type { ActiveExercise } from "@/modules/fitness/types";

const stepBase =
  "grid size-9 place-items-center rounded-md border-2 border-border font-mono text-[12px] font-bold transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5";

/**
 * Every set of the workout as a button, grouped by exercise and superset, with
 * a final flag per exercise for its rating and next target. Clicking jumps the
 * runner there.
 */
export function SetRail({
  exercises,
  cursor,
  completedSets,
  totalSets,
  onSelect,
}: {
  exercises: ActiveExercise[];
  cursor: WorkoutStep;
  completedSets: number;
  totalSets: number;
  onSelect: (step: WorkoutStep) => void;
}) {
  function renderExercise(exercise: ActiveExercise, exerciseIndex: number, letter: string | null) {
    const isCurrent = exerciseIndex === cursor.exerciseIndex;
    const wrapActive = isCurrent && cursor.step >= exercise.sets.length;
    return (
      <div key={exercise.id} className="min-w-0">
        <span className="flex items-center gap-1.5 truncate text-[12.5px] font-semibold text-ink-soft">
          {letter ? <SupersetLetter>{letter}</SupersetLetter> : null}
          {exercise.name}
        </span>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {exercise.sets.map((set, setIndex) => {
            const isActive = isCurrent && setIndex === cursor.step;
            // The exercise was closed before this set was logged.
            const isSkipped = !set.completed && exercise.wrappedUp;
            return (
              <button
                type="button"
                key={set.id}
                onClick={() => onSelect({ exerciseIndex, step: setIndex })}
                aria-label={`${exercise.name}, set ${set.setNumber}${set.completed ? ", complete" : isSkipped ? ", skipped" : ""}`}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  stepBase,
                  set.completed ? "bg-mint text-on-accent" : isActive ? "bg-yellow text-on-accent" : "bg-surface text-ink-soft",
                  isActive && "-translate-y-0.5 shadow-hard-sm",
                  isSkipped && "border-dashed opacity-45",
                )}
              >
                {set.completed ? <Check size={14} strokeWidth={3} /> : set.setNumber}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onSelect({ exerciseIndex, step: exercise.sets.length })}
            aria-label={`${exercise.name}, rating and next target${exercise.wrappedUp ? ", complete" : ""}`}
            aria-current={wrapActive ? "step" : undefined}
            title="Rating and next target"
            className={cn(
              stepBase,
              exercise.wrappedUp ? "bg-mint text-on-accent" : wrapActive ? "bg-yellow text-on-accent" : "bg-surface text-ink-soft",
              wrapActive && "-translate-y-0.5 shadow-hard-sm",
              !wrapActive && !exercise.wrappedUp && "border-dashed",
            )}
          >
            <Flag size={13} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <aside
      aria-label="Workout set progress"
      className="border-border bg-surface-sunk p-5 max-lg:border-b-2 lg:border-r-2"
    >
      <div className="flex items-baseline justify-between gap-2 border-b-2 border-border pb-3">
        <FieldLabel>Set rail</FieldLabel>
        <strong className="font-mono text-[15px] font-bold tabular-nums">
          {completedSets} / {totalSets}
        </strong>
      </div>
      <div className="mt-4 grid gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <SupersetBlocks
          items={exercises}
          frameClassName="grid gap-3 rounded-sm border-l-[3px] border-violet pl-3"
          label={<SupersetCaption>Superset</SupersetCaption>}
          renderItem={(exercise, position) => renderExercise(exercise, position.index, position.letter)}
        />
      </div>
    </aside>
  );
}
