import { Check, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/modules/fitness/components/number-field";
import { StepNav } from "@/modules/fitness/components/step-nav";
import { REPS_BOUNDS, WEIGHT_BOUNDS } from "@/modules/fitness/lib/targets";
import type { ActiveExercise, ActiveSet } from "@/modules/fitness/types";

/** Weight and reps of the set being logged, and the moves from it. */
export function SetEntry({
  exercise,
  set,
  canGoBack,
  canGoForward,
  onMove,
  onEdit,
  onConfirm,
  onFinishExercise,
}: {
  exercise: ActiveExercise;
  set: ActiveSet;
  canGoBack: boolean;
  canGoForward: boolean;
  onMove: (direction: -1 | 1) => void;
  onEdit: (field: "weight" | "reps", value: number) => void;
  onConfirm: () => void;
  onFinishExercise: () => void;
}) {
  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3.5">
        {/* Keyed per set so the draft text resets when the cursor moves. */}
        <NumberField
          key={`${set.id}-weight`}
          label="Weight (kg)"
          value={set.weight}
          bounds={WEIGHT_BOUNDS}
          step="0.25"
          size="xl"
          onCommit={(value) => onEdit("weight", value)}
        />
        <NumberField
          key={`${set.id}-reps`}
          label="Reps"
          value={set.reps}
          bounds={REPS_BOUNDS}
          size="xl"
          onCommit={(value) => onEdit("reps", value)}
        />
      </div>

      <StepNav unit="set" canGoBack={canGoBack} canGoForward={canGoForward} onMove={onMove}>
        <Button size="lg" onClick={onConfirm}>
          <Check size={17} />
          {set.completed ? "Update set" : "Confirm set"}
        </Button>
        {exercise.sets.some((candidate) => !candidate.completed) ? (
          // Cutting an exercise short: jump straight to its wrap-up.
          <Button variant="secondary" size="lg" onClick={onFinishExercise}>
            <Flag size={17} />
            Finish this exercise
          </Button>
        ) : null}
      </StepNav>
    </>
  );
}
