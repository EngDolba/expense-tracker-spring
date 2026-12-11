import type { DateRange } from "@/lib/date-range";
import type { ExerciseProgress } from "@/modules/fitness/types";

/** A moment as its calendar day where the app is open ("2024-09-01"), not in UTC. */
export function localDay(moment: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`;
}

/** Each finished workout once, as its id and calendar day, oldest first. */
export type WorkoutDay = { workoutId: string; day: string };

/**
 * Every finished workout's day. Progress holds every workout an exercise was
 * performed in (the workout list stops at the latest fifty), so they are read
 * from its points.
 */
export function workoutDays(exercises: ExerciseProgress[]): WorkoutDay[] {
  const days = new Map<string, string>();
  for (const point of exercises.flatMap((exercise) => exercise.points)) {
    days.set(point.workoutId, localDay(new Date(point.date)));
  }
  return [...days].map(([workoutId, day]) => ({ workoutId, day })).sort((a, b) => a.day.localeCompare(b.day));
}

/** From the first workout to today, or just today before the first one. */
export function sinceFirstWorkout(workouts: WorkoutDay[], today: string): DateRange {
  return { from: workouts[0]?.day ?? today, to: today };
}

export type TrainingSummary = { workouts: number; trainedDays: number; totalDays: number };

const dayNumber = (day: string) =>
  Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))) / 86_400_000;

/** How many workouts fell in a range, on how many of its days (both ends included). */
export function trainingSummary(workouts: WorkoutDay[], range: DateRange): TrainingSummary {
  const inRange = workouts.filter(({ day }) => day >= range.from && day <= range.to);
  return {
    workouts: inRange.length,
    trainedDays: new Set(inRange.map(({ day }) => day)).size,
    totalDays: dayNumber(range.to) - dayNumber(range.from) + 1,
  };
}
