import { archiveAction, createAction, deleteAction, formAction, recordId, updateAction } from "@/lib/actions/form-action";
import { api } from "@/lib/api";
import { fitnessPaths } from "@/modules/fitness/paths";

export const createExerciseAction = createAction("/api/fitness/exercises");
export const updateExerciseAction = updateAction("/api/fitness/exercises");
export const archiveExerciseAction = archiveAction("/api/fitness/exercises");

export const createVariationAction = createAction("/api/fitness/variations");
export const updateVariationAction = updateAction("/api/fitness/variations");
export const archiveVariationAction = archiveAction("/api/fitness/variations");

export const createPlanAction = createAction("/api/fitness/plans");
export const archivePlanAction = archiveAction("/api/fitness/plans");
export const createPlanDayAction = createAction("/api/fitness/days");

export const addPlanExerciseAction = formAction(async (form) => {
  await api("/api/fitness/plan-exercises", {
    json: { ...form, supersetWithPrevious: form.supersetWithPrevious === "1" },
  });
});
export const togglePlanSupersetAction = formAction(async (form) => {
  await api(`/api/fitness/plan-exercises/${recordId(form)}/superset`, { method: "POST" });
});
export const removePlanExerciseAction = deleteAction("/api/fitness/plan-exercises");

/** Opens the session's workout, resuming one already in progress. */
export const startWorkoutAction = formAction(async (form) => {
  const started = await api<{ id: string }>("/api/fitness/workouts", { json: { planDayId: form.planDayId } });
  return fitnessPaths.workout(started.id);
});

export const discardWorkoutAction = formAction(async (form) => {
  await api(`/api/fitness/workouts/${recordId(form)}`, { method: "DELETE" });
  return fitnessPaths.home;
});
