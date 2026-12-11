import { groupSupersets, type SupersetSlot } from "@/modules/fitness/lib/supersets";

export type WorkoutStep = {
  exerciseIndex: number;
  /** A set index, or `sets.length` for the end-of-exercise step. */
  step: number;
};

export type WorkoutProgressExercise = SupersetSlot & {
  wrappedUp: boolean;
  sets: Array<{ completed: boolean }>;
};

/**
 * The order the runner walks a workout in. Exercises in a superset alternate
 * set by set (A1, B1, A2, B2, ...) and are rated one after the other once the
 * last round is done. Every other exercise runs its sets, then its wrap-up.
 */
export function buildWorkoutSteps<T extends SupersetSlot & { sets: ReadonlyArray<unknown> }>(
  exercises: T[],
): WorkoutStep[] {
  const steps: WorkoutStep[] = [];
  for (const block of groupSupersets(exercises)) {
    const rounds = Math.max(0, ...block.members.map((member) => member.sets.length));
    for (let round = 0; round < rounds; round++) {
      block.members.forEach((member, offset) => {
        if (round < member.sets.length) steps.push({ exerciseIndex: block.startIndex + offset, step: round });
      });
    }
    block.members.forEach((member, offset) => {
      steps.push({ exerciseIndex: block.startIndex + offset, step: member.sets.length });
    });
  }
  return steps;
}

/**
 * An exercise counts as performed once a single set is logged. Sets that were
 * never confirmed are cut when the workout is filed, so an exercise with none
 * of them never reaches history.
 */
export function exerciseWasPerformed(exercise: { sets: Array<{ completed: boolean }> }) {
  return exercise.sets.some((set) => set.completed);
}

/**
 * A step is open while there is still something to do at it: a set not logged
 * yet, or the rating of an exercise not wrapped up yet. Every step of an
 * exercise that was wrapped up is closed, including sets it never got to.
 */
export function stepIsOpen(exercises: WorkoutProgressExercise[], step: WorkoutStep) {
  const exercise = exercises[step.exerciseIndex];
  if (!exercise || exercise.wrappedUp) return false;
  return step.step >= exercise.sets.length || !exercise.sets[step.step].completed;
}

/**
 * The first open step after position `fromIndex` of `steps`, or null when
 * nothing after it is open. This is what confirming a set advances to, so a
 * superset whose partner was closed early moves on to the next round instead
 * of walking onto the partner's abandoned sets.
 */
export function nextOpenStep(
  exercises: WorkoutProgressExercise[],
  steps: WorkoutStep[],
  fromIndex: number,
): WorkoutStep | null {
  for (let index = fromIndex + 1; index < steps.length; index++) {
    if (stepIsOpen(exercises, steps[index])) return steps[index];
  }
  return null;
}

/**
 * Where a resumed workout should pick up: the first step, in performance
 * order, that is still open. That is the first unlogged set, or the
 * end-of-exercise step when every set of that exercise is already logged. An
 * exercise that was wrapped up early is skipped — its unlogged sets were left
 * behind on purpose. Inside a superset this follows the alternating order, so a
 * session interrupted after A2 resumes on B2 rather than A3.
 */
export function resumeCursor(exercises: WorkoutProgressExercise[]): WorkoutStep {
  const steps = buildWorkoutSteps(exercises);
  return nextOpenStep(exercises, steps, -1) ?? steps[steps.length - 1] ?? { exerciseIndex: 0, step: 0 };
}

/**
 * A workout can be filed as soon as one set is logged. Only the exercises that
 * were actually performed need a rating and a next target; untouched ones are
 * dropped rather than blocking the finish.
 */
export function workoutIsFinishable(exercises: WorkoutProgressExercise[]) {
  const performed = exercises.filter(exerciseWasPerformed);
  return performed.length > 0 && performed.every((exercise) => exercise.wrappedUp);
}
