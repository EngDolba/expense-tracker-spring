/** The guided workout's saves. Each runs as the runner goes, so a closed tab loses nothing. */

import { openWhenDone, refreshAll } from "@/lib/actions/form-action";
import { api } from "@/lib/api";
import { fitnessPaths } from "@/modules/fitness/paths";
import type { ActiveSet, ActiveWorkout, WrapUpDraft } from "@/modules/fitness/types";

export async function saveSet({ id, weight, reps, completed }: ActiveSet) {
  await api(`/api/fitness/active-sets/${id}`, { method: "PUT", json: { weight, reps, completed } });
}

/** Re-seeds the exercise from the variation's target; the answer is the whole workout as it now stands. */
export function selectVariation(activeExerciseId: string, variationId: string | null) {
  return api<{ workout: ActiveWorkout | null }>(`/api/fitness/active-exercises/${activeExerciseId}/variation`, {
    method: "PUT",
    json: { variationId },
  });
}

export async function wrapUpExercise(activeExerciseId: string, draft: WrapUpDraft) {
  await api(`/api/fitness/active-exercises/${activeExerciseId}/wrap-up`, { method: "PUT", json: draft });
}

export async function saveWorkoutNote(workoutId: string, note: string) {
  await api(`/api/fitness/workouts/${workoutId}/note`, { method: "PUT", json: { note } });
}

/** Files the workout with its final note, then returns to the fitness page. */
export async function finishWorkout(workoutId: string, note: string) {
  await saveWorkoutNote(workoutId, note);
  await api(`/api/fitness/workouts/${workoutId}/complete`, { method: "POST" });
  await refreshAll();
  openWhenDone(fitnessPaths.home, { replace: true });
}
