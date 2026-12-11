/** Everything the workout runner shows, derived from its exercises and cursor. */

import { groupSupersets, supersetBlockAt, type SupersetBlock } from "@/modules/fitness/lib/supersets";
import {
  buildWorkoutSteps,
  exerciseWasPerformed,
  nextOpenStep,
  workoutIsFinishable,
  type WorkoutStep,
} from "@/modules/fitness/lib/workout-steps";
import type { ActiveExercise, ActiveSet } from "@/modules/fitness/types";

/** Replaces fields of one exercise, leaving every other exercise as it was. */
export function patchExercise(exercises: ActiveExercise[], id: string, patch: Partial<ActiveExercise>) {
  return exercises.map((exercise) => (exercise.id === id ? { ...exercise, ...patch } : exercise));
}

/** Replaces one set, wherever it is. */
export function patchSet(exercises: ActiveExercise[], set: ActiveSet) {
  return exercises.map((exercise) =>
    exercise.sets.some((candidate) => candidate.id === set.id)
      ? { ...exercise, sets: exercise.sets.map((candidate) => (candidate.id === set.id ? set : candidate)) }
      : exercise,
  );
}

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

function finishHint(completedSets: number, totalSets: number, pendingWrapUps: number) {
  const wrapUpHint = pendingWrapUps
    ? `${plural(pendingWrapUps, "exercise")} still need${pendingWrapUps === 1 ? "s" : ""} a rating and next target.`
    : null;
  if (completedSets === 0) return "Log at least one set to finish this workout.";
  const setsLeft = totalSets - completedSets;
  if (setsLeft > 0) return `${plural(setsLeft, "set")} left to log. ${wrapUpHint ?? "Finishing now saves only what you logged."}`;
  return wrapUpHint ?? "All sets are logged and every next target is set.";
}

/**
 * What a superset asks for after the current set: straight on to the partner,
 * or a rest before the next round. Null when the next open step leaves the
 * superset.
 */
function supersetHint(
  exercises: ActiveExercise[],
  blocks: SupersetBlock<ActiveExercise>[],
  superset: SupersetBlock<ActiveExercise>,
  exerciseIndex: number,
  next: WorkoutStep | null,
) {
  if (!next || supersetBlockAt(blocks, next.exerciseIndex) !== superset) return null;
  const partner = exercises[next.exerciseIndex];
  const setNumber = next.step + 1;
  if (next.step >= partner.sets.length) return "Last round. Rest, then rate the paired exercises.";
  // The partner has no sets left, so the round is this exercise alone.
  if (next.exerciseIndex === exerciseIndex) return `Rest after this set, then set ${setNumber} of this exercise.`;
  if (next.exerciseIndex > exerciseIndex) {
    return `No rest yet: ${partner.name} set ${setNumber} comes straight after this one.`;
  }
  return `Rest after this set, then back to ${partner.name} for set ${setNumber}.`;
}

export function runnerState(exercises: ActiveExercise[], cursor: WorkoutStep) {
  const exercise = exercises[cursor.exerciseIndex];
  // Selecting a variation can change the set count, so keep the cursor in range.
  const step = Math.min(cursor.step, exercise.sets.length);
  /** The set being logged; null on the exercise's wrap-up step. */
  const set: ActiveSet | null = exercise.sets[step] ?? null;

  // Supersets alternate their sets, so the walk is not simply exercise by
  // exercise: the step list is the single source of "what comes next".
  const steps = buildWorkoutSteps(exercises);
  const stepIndex = steps.findIndex((entry) => entry.exerciseIndex === cursor.exerciseIndex && entry.step === step);
  const blocks = groupSupersets(exercises);
  const block = supersetBlockAt(blocks, cursor.exerciseIndex);
  const superset = block && block.group !== null ? block : null;

  const totalSets = exercises.reduce((total, entry) => total + entry.sets.length, 0);
  const completedSets = exercises.reduce(
    (total, entry) => total + entry.sets.filter((logged) => logged.completed).length,
    0,
  );
  const pendingWrapUps = exercises.filter((entry) => !entry.wrappedUp && exerciseWasPerformed(entry)).length;

  return {
    exercise,
    /** The cursor with its step kept in range. */
    cursor: { exerciseIndex: cursor.exerciseIndex, step },
    step,
    set,
    steps,
    stepIndex,
    superset,
    supersetLetterOffset: superset ? cursor.exerciseIndex - superset.startIndex : 0,
    supersetHint:
      superset && set
        ? supersetHint(exercises, blocks, superset, cursor.exerciseIndex, nextOpenStep(exercises, steps, stepIndex))
        : null,
    completedSets,
    totalSets,
    canFinish: workoutIsFinishable(exercises),
    finishHint: finishHint(completedSets, totalSets, pendingWrapUps),
  };
}

export type RunnerState = ReturnType<typeof runnerState>;
