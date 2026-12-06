/** The training JSON the Spring Boot API returns. */

export type Variation = {
  id: string;
  name: string;
  note: string;
  order: number;
  recommendedWeight: number;
  recommendedReps: number;
  recommendedSets: number | null;
};

/** What the next workout of an exercise or variation starts from. */
export type Target = { recommendedWeight: number; recommendedReps: number; recommendedSets: number | null };

export type Exercise = Target & {
  id: string;
  name: string;
  muscleGroup: string;
  note: string;
  variations: Variation[];
};

export type PlanExercise = {
  id: string;
  setCount: number;
  note: string;
  supersetGroup: number | null;
  target: { weight: number; reps: number; setCount: number };
  exercise: Omit<Exercise, "note">;
};

export type PlanDay = { id: string; name: string; order: number; planExercises: PlanExercise[] };

export type Plan = { id: string; name: string; description: string; order: number; days: PlanDay[] };

export type ActiveWorkoutSummary = {
  id: string;
  planDayId: string;
  planDayName: string;
  planName: string;
  startedAt: string;
  totalSets: number;
  completedSets: number;
};

export type CompletedExercise = {
  id: string;
  order: number;
  supersetGroup: number | null;
  targetWeight: number;
  targetReps: number;
  perceivedEffort: number;
  exercise: { id: string; name: string };
  variationName: string | null;
  sets: Array<{ id: string; setNumber: number; weight: number; reps: number }>;
};

export type CompletedWorkout = {
  id: string;
  note: string;
  startedAt: string;
  completedAt: string;
  planDay: { id: string; name: string; planName: string };
  volume: number;
  exercises: CompletedExercise[];
};

export type FitnessPage = {
  exercises: Exercise[];
  plans: Plan[];
  nextPlanDayId: string | null;
  activeWorkouts: ActiveWorkoutSummary[];
  workouts: CompletedWorkout[];
};

// ---- The guided workout as the runner holds it -------------------------------------------

export type ActiveSet = { id: string; setNumber: number; weight: number; reps: number; completed: boolean };

export type ActiveExercise = {
  id: string;
  order: number;
  /** Consecutive exercises sharing a group alternate their sets. */
  supersetGroup: number | null;
  exerciseId: string;
  name: string;
  muscleGroup: string;
  note: string;
  variationId: string | null;
  variations: Variation[];
  targetWeight: number;
  targetReps: number;
  perceivedEffort: number | null;
  nextWeight: number | null;
  nextReps: number | null;
  nextSets: number | null;
  wrappedUp: boolean;
  sets: ActiveSet[];
};

export type ActiveWorkout = {
  id: string;
  planDayId: string;
  planDayName: string;
  planName: string;
  startedAt: string;
  note: string;
  exercises: ActiveExercise[];
};

/** What the wrap-up step saves for an exercise. */
export type WrapUpDraft = { perceivedEffort: number; nextWeight: number; nextReps: number; nextSets: number };
