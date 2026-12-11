import { describe, expect, it } from "vitest";
import { activeWorkoutFor, nextSession, trainingTotals } from "@/modules/fitness/lib/overview";
import type { CompletedWorkout, FitnessPage, PlanDay } from "@/modules/fitness/types";

const day = (id: string, name: string, exercises = 0): PlanDay => ({
  id,
  name,
  order: 0,
  planExercises: Array.from({ length: exercises }, (_, index) => ({
    id: `${id}-${index}`,
    setCount: 3,
    note: "",
    supersetGroup: null,
    target: { weight: 20, reps: 10, setCount: 3 },
    exercise: { id: `e${index}`, name: `Exercise ${index}`, muscleGroup: "", recommendedWeight: 20, recommendedReps: 10, recommendedSets: null, variations: [] },
  })),
});

const workout = (id: string, volume: number) => ({ id, volume }) as CompletedWorkout;

const data: FitnessPage = {
  exercises: [],
  plans: [
    { id: "p1", name: "Strength", description: "", order: 0, days: [day("d1", "Upper", 2), day("d2", "Lower", 3)] },
    { id: "p2", name: "Conditioning", description: "", order: 1, days: [day("d3", "Intervals")] },
  ],
  nextPlanDayId: "d2",
  activeWorkouts: [
    { id: "w9", planDayId: "d3", planDayName: "Intervals", planName: "Conditioning", startedAt: "", totalSets: 4, completedSets: 1 },
  ],
  workouts: [workout("w1", 1200.5), workout("w2", 800)],
};

describe("fitness overview", () => {
  it("names the session the rotation offers next, with its plan", () => {
    expect(nextSession(data)).toEqual({ id: "d2", name: "Lower", planName: "Strength", exerciseCount: 3 });
    expect(nextSession({ ...data, nextPlanDayId: null })).toBeUndefined();
  });

  it("finds the workout already in progress for a session", () => {
    expect(activeWorkoutFor(data, "d3")).toBe("w9");
    expect(activeWorkoutFor(data, "d1")).toBeUndefined();
  });

  it("totals sessions across plans and volume across workouts", () => {
    expect(trainingTotals(data)).toEqual({ exercises: 0, sessions: 3, workouts: 2, volume: 2000.5 });
  });
});
