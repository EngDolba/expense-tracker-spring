import { describe, expect, it } from "vitest";
import { ALL_VARIATIONS, chartSeries, latestFirst, metricsFor, movement, STANDARD } from "@/modules/fitness/lib/progress";
import type { ExerciseProgress, ProgressPoint } from "@/modules/fitness/types";

const point = (date: string, topWeight: number, topReps: number, variation: string | null = null): ProgressPoint => ({
  workoutId: date,
  date: `${date}T18:00:00Z`,
  variation,
  topWeight,
  topReps,
  estimatedMax: topWeight > 0 ? Math.round(topWeight * (1 + topReps / 30) * 10) / 10 : null,
  volume: topWeight * topReps,
  totalReps: topReps,
  sets: 1,
  perceivedEffort: 2,
});

const exercise = (name: string, points: ProgressPoint[]): ExerciseProgress => ({
  id: name,
  name,
  muscleGroup: "",
  archived: false,
  points,
});

const press = exercise("Press", [point("2024-09-01", 60, 8, "Flat"), point("2024-09-08", 62.5, 7, "Incline")]);
const pushUps = exercise("Push ups", [point("2024-09-02", 0, 7), point("2024-09-09", 0, 10)]);

describe("progress", () => {
  it("tracks loaded work by weight and bodyweight work by reps", () => {
    expect(metricsFor(press)[0]).toBe("topWeight");
    expect(metricsFor(pushUps)).toEqual(["topReps", "totalReps"]);
  });

  it("measures the headline change from the first workout to the latest", () => {
    expect(movement(press)).toMatchObject({ metric: "topWeight", first: 60, latest: 62.5, change: 2.5 });
    expect(movement(press).changeShare).toBeCloseTo(2.5 / 60);
    expect(movement(pushUps)).toMatchObject({ metric: "topReps", change: 3, lastDate: "2024-09-09T18:00:00Z" });
  });

  it("lists the most recently trained first", () => {
    expect(latestFirst([press, pushUps]).map((e) => e.name)).toEqual(["Push ups", "Press"]);
  });

  it("gives each variation its own line", () => {
    const { series, rows } = chartSeries(press, "estimatedMax");
    expect(series).toEqual(["Flat", "Incline"]);
    expect(rows.map((row) => row.values)).toEqual([{ Flat: 76 }, { Incline: 77.1 }]);
    expect(chartSeries(pushUps, "topReps").series).toEqual([STANDARD]);
  });

  it("folds into one line past four variations", () => {
    const many = exercise(
      "Row",
      ["A", "B", "C", "D", "E"].map((name, index) => point(`2024-09-0${index + 1}`, 40, 8, name)),
    );
    const { series, rows } = chartSeries(many, "topWeight");
    expect(series).toEqual([ALL_VARIATIONS]);
    expect(rows.every((row) => row.values[ALL_VARIATIONS] === 40)).toBe(true);
  });
});
