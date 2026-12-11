import { CloudOff } from "lucide-react";
import { FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { ExerciseHeading } from "@/modules/fitness/components/exercise-heading";
import { FinishBar } from "@/modules/fitness/components/finish-bar";
import { SetEntry } from "@/modules/fitness/components/set-entry";
import { SetRail } from "@/modules/fitness/components/set-rail";
import { useWorkoutRunner } from "@/modules/fitness/components/use-workout-runner";
import { VariationPicker } from "@/modules/fitness/components/variation-picker";
import { WrapUpCard } from "@/modules/fitness/components/wrap-up-card";
import type { ActiveWorkout } from "@/modules/fitness/types";

/**
 * The guided workout: a set rail on the side, the current set (or an
 * exercise's wrap-up) in the middle.
 */
export function WorkoutRunner({ workout }: { workout: ActiveWorkout }) {
  const runner = useWorkoutRunner(workout);
  const { state } = runner;
  const { exercise, set } = state;
  const canGoBack = state.stepIndex > 0;
  const canGoForward = state.stepIndex < state.steps.length - 1;

  return (
    <div className="grid overflow-hidden rounded-lg border-2 border-border bg-surface shadow-hard lg:grid-cols-[264px_minmax(0,1fr)]">
      <SetRail
        exercises={runner.exercises}
        cursor={state.cursor}
        completedSets={state.completedSets}
        totalSets={state.totalSets}
        onSelect={runner.goTo}
      />

      <section className="min-w-0 p-7 max-sm:p-4">
        <FieldLabel className="flex justify-between gap-3 leading-normal">
          <span>{workout.planName}</span>
          <span>{workout.planDayName}</span>
        </FieldLabel>

        <ExerciseHeading state={state} />

        {exercise.variations.length ? <VariationPicker exercise={exercise} onChoose={runner.chooseVariation} /> : null}

        <p className="mt-5 text-[13.5px] text-ink-soft">
          Started with a target of {exercise.targetWeight} kg x {exercise.targetReps}.
          {exercise.note ? ` ${exercise.note}` : ""}
        </p>
        {state.supersetHint ? (
          <p className="mt-3 rounded-md border-2 border-border bg-violet-soft px-3 py-2 text-[13px] font-semibold">
            {state.supersetHint}
          </p>
        ) : null}

        {set ? (
          <SetEntry
            exercise={exercise}
            set={set}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onMove={runner.move}
            onEdit={runner.editSet}
            onConfirm={runner.confirmSet}
            onFinishExercise={() => runner.goTo({ ...state.cursor, step: exercise.sets.length })}
          />
        ) : (
          <WrapUpCard
            key={exercise.id}
            exercise={exercise}
            isSaving={runner.isSyncing}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onMove={runner.move}
            onSave={runner.saveWrapUp}
          />
        )}

        <label className="mt-7 grid grid-cols-1 gap-1.5">
          <FieldLabel>Workout note</FieldLabel>
          <Textarea
            value={runner.note}
            onChange={(event) => runner.editNote(event.target.value)}
            placeholder="Optional note for this session"
          />
        </label>

        {runner.error ? (
          <Notice kind="error" icon={<CloudOff />} className="mt-4">
            {runner.error}
          </Notice>
        ) : null}

        <FinishBar
          state={state}
          isSyncing={runner.isSyncing}
          isFinishing={runner.isFinishing}
          onFinish={runner.finish}
        />
      </section>
    </div>
  );
}
