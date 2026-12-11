import type { FitnessPage } from "@/modules/fitness/types";

/** The plan session the rotation offers next. */
export type NextSession = { id: string; name: string; planName: string; exerciseCount: number };

export function nextSession(data: FitnessPage): NextSession | undefined {
  for (const plan of data.plans) {
    const day = plan.days.find((candidate) => candidate.id === data.nextPlanDayId);
    if (day) return { id: day.id, name: day.name, planName: plan.name, exerciseCount: day.planExercises.length };
  }
  return undefined;
}

/** The workout already in progress for a plan session, if any, so it is resumed rather than started twice. */
export function activeWorkoutFor(data: FitnessPage, planDayId: string) {
  return data.activeWorkouts.find((active) => active.planDayId === planDayId)?.id;
}

export function trainingTotals(data: FitnessPage) {
  return {
    exercises: data.exercises.length,
    sessions: data.plans.reduce((sum, plan) => sum + plan.days.length, 0),
    workouts: data.workouts.length,
    volume: data.workouts.reduce((sum, workout) => sum + workout.volume, 0),
  };
}
