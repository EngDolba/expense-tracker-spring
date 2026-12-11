import { describe, expect, it } from "vitest";
import { localDay, sinceFirstWorkout, trainingSummary, workoutDays } from "@/modules/fitness/lib/training-days";
import type { ExerciseProgress } from "@/modules/fitness/types";

const at = (year: number, month: number, day: number, hour: number) => new Date(year, month - 1, day, hour).toISOString();

const exercise = (points: Array<[workoutId: string, date: string]>): ExerciseProgress => ({
  id: points.map(([id]) => id).join(),
  name: "Press",
  muscleGroup: "",
  archived: false,
  points: points.map(([workoutId, date]) => ({
    workoutId,
    date,
    variation: null,
    topWeight: 60,
    topReps: 8,
    estimatedMax: 76,
    volume: 480,
    totalReps: 8,
    sets: 1,
    perceivedEffort: 2,
  })),
});

const history = workoutDays([
  exercise([["a", at(2024, 9, 2, 9)], ["b", at(2024, 9, 2, 19)], ["c", at(2024, 9, 5, 18)]]),
  exercise([["a", at(2024, 9, 2, 9)], ["d", at(2024, 8, 20, 18)]]),
]);

describe("training days", () => {
  it("lists each workout once with its day, oldest first", () => {
    expect(history.map(({ day }) => day)).toEqual(["2024-08-20", "2024-09-02", "2024-09-02", "2024-09-05"]);
  });

  it("reads a workout's day where the app is open, not in UTC", () => {
    expect(localDay(new Date(2024, 8, 2, 0, 30))).toBe("2024-09-02");
  });

  it("counts workouts and the days they fell on between two dates, both included", () => {
    expect(trainingSummary(history, { from: "2024-09-01", to: "2024-09-30" })).toEqual({
      workouts: 3,
      trainedDays: 2,
      totalDays: 30,
    });
    expect(trainingSummary(history, { from: "2024-09-05", to: "2024-09-05" })).toEqual({
      workouts: 1,
      trainedDays: 1,
      totalDays: 1,
    });
  });

  it("starts at the first workout by default", () => {
    expect(sinceFirstWorkout(history, "2024-09-10")).toEqual({ from: "2024-08-20", to: "2024-09-10" });
    expect(sinceFirstWorkout([], "2024-09-10")).toEqual({ from: "2024-09-10", to: "2024-09-10" });
  });
});
