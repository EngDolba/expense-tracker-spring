import { usePage } from "@/lib/queries";
import type { ActiveWorkout, ExerciseProgress, FitnessPage } from "@/modules/fitness/types";

/** The whole training log in one request; every fitness page reads its own part of this cached answer. */
export const useFitnessData = () =>
  usePage<FitnessPage>("/api/fitness", {
    exercises: [],
    plans: [],
    nextPlanDayId: null,
    activeWorkouts: [],
    workouts: [],
  });

export const useActiveWorkout = (id: string) =>
  usePage<ActiveWorkout | null>(`/api/fitness/workouts/${encodeURIComponent(id)}`, null);

/** Every exercise's history as progress points, for the progress page. */
export const useProgress = () => usePage<ExerciseProgress[]>("/api/fitness/progress", []);
