import { Check } from "lucide-react";
import { useState } from "react";
import { NumberField } from "@/components/fitness/number-field";
import { StepNav } from "@/components/fitness/step-nav";
import { Button } from "@/components/ui/button";
import { ChoiceChip } from "@/components/ui/choice-chip";
import { FieldLabel } from "@/components/ui/field";
import { REPS_BOUNDS, SET_COUNT_BOUNDS, WEIGHT_BOUNDS } from "@/lib/fitness/targets";
import type { ActiveExercise, WrapUpDraft } from "@/lib/types/fitness";

const EFFORT_OPTIONS = [
  [1, "Easy"],
  [2, "Moderate"],
  [3, "Hard"],
] as const;

/**
 * The step that runs after the last set of an exercise. It is keyed by the
 * runner, so its draft resets cleanly when a different exercise comes into
 * view. Nothing here is auto-calculated: whatever is typed is exactly what the
 * next workout will open with.
 */
export function WrapUpCard({
  exercise,
  isSaving,
  canGoBack,
  canGoForward,
  onMove,
  onSave,
}: {
  exercise: ActiveExercise;
  isSaving: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onMove: (direction: -1 | 1) => void;
  onSave: (draft: WrapUpDraft) => void;
}) {
  // Seed from the last set actually logged, not the last one planned.
  const logged = exercise.sets.filter((set) => set.completed);
  const lastSet = logged.at(-1);
  const unloggedSets = exercise.sets.length - logged.length;
  const variationName = exercise.variations.find((variation) => variation.id === exercise.variationId)?.name;
  const [perceivedEffort, setPerceivedEffort] = useState(exercise.perceivedEffort);
  const [nextWeight, setNextWeight] = useState(exercise.nextWeight ?? lastSet?.weight ?? exercise.targetWeight);
  const [nextReps, setNextReps] = useState(exercise.nextReps ?? lastSet?.reps ?? exercise.targetReps);
  const [nextSets, setNextSets] = useState(exercise.nextSets ?? exercise.sets.length);

  return (
    <div className="mt-6 animate-rise rounded-lg border-2 border-border bg-surface-sunk p-5 max-sm:p-4">
      <h3 className="text-xl font-extrabold tracking-[-0.02em]">Finish {exercise.name}</h3>
      <p className="mt-1.5 max-w-xl text-[13px] text-ink-soft">
        Rate the exercise, then write the target you want next time. The next workout opens with exactly these
        numbers.
      </p>
      {unloggedSets ? (
        <p className="mt-2 text-[13px] font-semibold text-coral-ink">
          {logged.length
            ? `${unloggedSets} set${unloggedSets === 1 ? "" : "s"} left unlogged — ${unloggedSets === 1 ? "it won't" : "they won't"} be saved to this session.`
            : "No sets logged — this exercise won't be saved to this session."}
        </p>
      ) : null}

      <div role="group" aria-label="How hard did this exercise feel?" className="mt-5">
        <FieldLabel>How hard did this exercise feel?</FieldLabel>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {EFFORT_OPTIONS.map(([effort, label]) => (
            <ChoiceChip
              key={effort}
              tone="coral"
              selected={perceivedEffort === effort}
              onClick={() => setPerceivedEffort(effort)}
            >
              <b className="font-mono">{effort}</b>
              {label}
            </ChoiceChip>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3.5 sm:grid-cols-3">
        <NumberField
          label="Next weight (kg)"
          value={nextWeight}
          bounds={WEIGHT_BOUNDS}
          step="0.25"
          size="lg"
          onCommit={setNextWeight}
        />
        <NumberField label="Next reps" value={nextReps} bounds={REPS_BOUNDS} size="lg" onCommit={setNextReps} />
        <NumberField label="Next sets" value={nextSets} bounds={SET_COUNT_BOUNDS} size="lg" onCommit={setNextSets} />
      </div>

      <p className="mt-4 text-[12.5px] text-ink-soft">
        {perceivedEffort === null ? (
          "Choose how hard this exercise felt to continue."
        ) : (
          <>
            Saved to{" "}
            <strong className="font-semibold text-ink">
              {variationName ? `${exercise.name} · ${variationName}` : exercise.name}
            </strong>
            .
          </>
        )}
      </p>

      <StepNav unit="step" canGoBack={canGoBack} canGoForward={canGoForward} onMove={onMove}>
        <Button
          size="lg"
          disabled={isSaving || perceivedEffort === null}
          onClick={() => perceivedEffort !== null && onSave({ perceivedEffort, nextWeight, nextReps, nextSets })}
        >
          <Check size={17} />
          {exercise.wrappedUp ? "Update next target" : "Save and continue"}
        </Button>
      </StepNav>
    </div>
  );
}
