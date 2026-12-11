const base = "/fitness";

/** Every fitness URL, so the base path is written once. */
export const fitnessPaths = {
  home: base,
  plans: `${base}/plans`,
  exercises: `${base}/exercises`,
  newExercise: `${base}/exercises#exercise-library`,
  history: `${base}/history`,
  progress: `${base}/progress`,
  workout: (id: string) => `${base}/workouts/${id}`,
} as const;
