/** How each exercise moves: the figures the progress page charts, from its points. */

import type { ExerciseProgress, ProgressPoint } from "@/modules/fitness/types";

export type Metric = "topWeight" | "estimatedMax" | "volume" | "topReps" | "totalReps";

export const metricLabels: Record<Metric, string> = {
  topWeight: "Top set weight",
  estimatedMax: "Estimated 1RM",
  volume: "Volume",
  topReps: "Top set reps",
  totalReps: "Total reps",
};

/** Whether a metric is a load in kg (the rest are rep counts). */
export const inKg = (metric: Metric) => metric === "topWeight" || metric === "estimatedMax" || metric === "volume";

/** Loaded work moves by weight; work that never used any moves by reps. */
const isLoaded = (exercise: ExerciseProgress) => exercise.points.some((point) => point.topWeight > 0);

/** The metrics worth charting for an exercise, its headline first. */
export function metricsFor(exercise: ExerciseProgress): Metric[] {
  return isLoaded(exercise) ? ["topWeight", "estimatedMax", "volume", "topReps"] : ["topReps", "totalReps"];
}

/** The first and latest value of the exercise's headline metric, and the change between them. */
export function movement(exercise: ExerciseProgress) {
  const metric: "topWeight" | "topReps" = isLoaded(exercise) ? "topWeight" : "topReps";
  const values = exercise.points.map((point) => point[metric]);
  const first = values[0];
  const latest = values[values.length - 1];
  return {
    metric,
    values,
    first,
    latest,
    change: latest - first,
    changeShare: first > 0 ? (latest - first) / first : null,
    lastDate: exercise.points[exercise.points.length - 1].date,
  };
}

/** Exercises with the most recently trained first. */
export function latestFirst(exercises: ExerciseProgress[]) {
  const last = (exercise: ExerciseProgress) => exercise.points[exercise.points.length - 1].date;
  return [...exercises].sort((a, b) => last(b).localeCompare(last(a)));
}

/** The line for workouts done without a variation. */
export const STANDARD = "Standard";
/** The one line when there are more variations than lines. */
export const ALL_VARIATIONS = "All variations";
/** At most this many variations get a line of their own (the chart palette's size). */
export const MAX_SERIES = 4;

export type ChartRow = { date: string; point: ProgressPoint; values: Record<string, number | null> };

/**
 * One chart row per workout, its value of `metric` under its variation's line,
 * so a lighter variation does not read as a step back. Past `MAX_SERIES`
 * variations, one line carries every workout.
 */
export function chartSeries(exercise: ExerciseProgress, metric: Metric) {
  const names = [...new Set(exercise.points.map((point) => point.variation ?? STANDARD))];
  const series = names.length <= MAX_SERIES ? names : [ALL_VARIATIONS];
  const lineOf = (point: ProgressPoint) => (series.length > 1 ? (point.variation ?? STANDARD) : series[0]);
  const rows: ChartRow[] = exercise.points.map((point) => ({
    date: point.date,
    point,
    values: { [lineOf(point)]: point[metric] },
  }));
  return { series, rows };
}
