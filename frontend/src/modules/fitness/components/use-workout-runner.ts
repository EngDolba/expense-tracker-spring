import { useEffect, useRef, useState, useTransition } from "react";
import { patchExercise, patchSet, runnerState } from "@/modules/fitness/lib/runner";
import { nextOpenStep, resumeCursor, type WorkoutStep } from "@/modules/fitness/lib/workout-steps";
import type { ActiveWorkout, WrapUpDraft } from "@/modules/fitness/types";
import { finishWorkout, saveSet, saveWorkoutNote, selectVariation, wrapUpExercise } from "@/modules/fitness/workout-actions";

const NOTE_SAVE_DELAY_MS = 700;

const reason = (caught: unknown, fallback: string) => (caught instanceof Error ? caught.message : fallback);

/**
 * The guided workout's state and moves. Every confirmed set, wrap-up and note
 * is saved as it happens, so the workout survives a closed tab.
 */
export function useWorkoutRunner(workout: ActiveWorkout) {
  const [exercises, setExercises] = useState(workout.exercises);
  const [note, setNote] = useState(workout.note);
  const [cursor, setCursor] = useState(() => resumeCursor(workout.exercises));
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, startSync] = useTransition();
  const [isFinishing, startFinishing] = useTransition();
  const state = runnerState(exercises, cursor);

  // The exercise list as of the last render, for saves that carry on after an
  // await and must not act on the list they started with.
  const latestExercises = useRef(exercises);
  useEffect(() => {
    latestExercises.current = exercises;
  }, [exercises]);

  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(noteTimer.current), []);

  function goTo(step: WorkoutStep) {
    setCursor(step);
    setError(null);
  }

  function move(direction: -1 | 1) {
    const next = state.steps[state.stepIndex + direction];
    if (next) goTo(next);
  }

  /** Saves in the background; a failure is shown with the server's reason or `failure`. */
  function sync(save: () => Promise<void>, failure: string) {
    setError(null);
    startSync(async () => {
      try {
        await save();
      } catch (caught) {
        setError(reason(caught, failure));
      }
    });
  }

  function editSet(field: "weight" | "reps", value: number) {
    const { set } = state;
    if (set) setExercises((current) => patchSet(current, { ...set, [field]: value }));
  }

  function confirmSet() {
    if (!state.set) return;
    const saved = { ...state.set, completed: true };
    setExercises((current) => patchSet(current, saved));
    sync(() => saveSet(saved), "This set could not be saved. Confirm it again.");
    // Inside a superset the next open step is the partner set, not this
    // exercise's next one; after the last round it is the wrap-up. When nothing
    // after this point is open (the set was logged out of order), fall back to
    // the first open step anywhere so the cursor never parks on finished work.
    const patched = patchSet(exercises, saved);
    const next = nextOpenStep(patched, state.steps, state.stepIndex) ?? nextOpenStep(patched, state.steps, -1);
    if (next) goTo(next);
  }

  function chooseVariation(variationId: string | null) {
    const { id, variationId: current } = state.exercise;
    if (current === variationId) return;
    sync(async () => {
      const { workout: fresh } = await selectVariation(id, variationId);
      // Only this exercise was re-seeded on the server. The rest of the
      // snapshot may predate a set save still in flight, so it is left alone.
      const reseeded = fresh?.exercises.find((exercise) => exercise.id === id);
      if (reseeded) setExercises((list) => patchExercise(list, id, reseeded));
    }, "That variation could not be selected.");
  }

  function saveWrapUp(draft: WrapUpDraft) {
    const { id } = state.exercise;
    sync(async () => {
      await wrapUpExercise(id, draft);
      const patch = { ...draft, wrappedUp: true };
      setExercises((list) => patchExercise(list, id, patch));
      // Carry on from the first step still open, in performance order: inside
      // a superset that is the partner's wrap-up. Sets logged while the save
      // was in flight count, hence the latest list rather than the closure.
      const patched = patchExercise(latestExercises.current, id, patch);
      if (patched.some((exercise) => !exercise.wrappedUp)) goTo(resumeCursor(patched));
    }, "This exercise could not be saved.");
  }

  function editNote(value: string) {
    setNote(value);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => {
      saveWorkoutNote(workout.id, value).catch(() => setError("The workout note could not be saved."));
    }, NOTE_SAVE_DELAY_MS);
  }

  function finish() {
    if (!state.canFinish) return;
    clearTimeout(noteTimer.current);
    setError(null);
    startFinishing(async () => {
      try {
        await finishWorkout(workout.id, note);
      } catch (caught) {
        setError(reason(caught, "Unable to save this workout."));
      }
    });
  }

  return {
    exercises,
    state,
    note,
    error,
    isSyncing,
    isFinishing,
    goTo,
    move,
    editSet,
    confirmSet,
    chooseVariation,
    saveWrapUp,
    editNote,
    finish,
  };
}
