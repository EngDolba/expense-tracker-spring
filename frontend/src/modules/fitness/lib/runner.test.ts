import { describe, expect, it } from "vitest";
import { patchSet, runnerState } from "@/modules/fitness/lib/runner";
import { formatTarget } from "@/modules/fitness/lib/targets";
import type { ActiveExercise } from "@/modules/fitness/types";

function exercise(id: string, name: string, setCount: number, supersetGroup: number | null): ActiveExercise {
  return {
    id,
    order: 0,
    supersetGroup,
    exerciseId: `${id}-exercise`,
    name,
    muscleGroup: "",
    note: "",
    variationId: null,
    variations: [],
    targetWeight: 10,
    targetReps: 10,
    perceivedEffort: null,
    nextWeight: null,
    nextReps: null,
    nextSets: null,
    wrappedUp: false,
    sets: Array.from({ length: setCount }, (_, index) => ({
      id: `${id}-${index + 1}`,
      setNumber: index + 1,
      weight: 10,
      reps: 10,
      completed: false,
    })),
  };
}

const log = (exercises: ActiveExercise[], setId: string) => {
  const set = exercises.flatMap((entry) => entry.sets).find((candidate) => candidate.id === setId)!;
  return patchSet(exercises, { ...set, completed: true });
};

describe("runnerState", () => {
  const pair = [exercise("curl", "Curl", 2, 1), exercise("press", "Press", 2, 1), exercise("bug", "Dead Bug", 1, null)];

  it("tells a superset when to rest and when to go straight on", () => {
    expect(runnerState(pair, { exerciseIndex: 0, step: 0 }).supersetHint).toBe(
      "No rest yet: Press set 1 comes straight after this one.",
    );
    expect(runnerState(log(pair, "curl-1"), { exerciseIndex: 1, step: 0 }).supersetHint).toBe(
      "Rest after this set, then back to Curl for set 2.",
    );
    const lastRound = log(log(log(pair, "curl-1"), "press-1"), "curl-2");
    expect(runnerState(lastRound, { exerciseIndex: 1, step: 1 }).supersetHint).toBe(
      "Last round. Rest, then rate the paired exercises.",
    );
    expect(runnerState(pair, { exerciseIndex: 2, step: 0 }).supersetHint).toBeNull();
    expect(runnerState(pair, { exerciseIndex: 0, step: 2 }).supersetHint).toBeNull();
  });

  it("letters the current superset member and treats the last step as the wrap-up", () => {
    const state = runnerState(pair, { exerciseIndex: 1, step: 2 });
    expect(state.superset?.startIndex).toBe(0);
    expect(state.supersetLetterOffset).toBe(1);
    expect(state.set).toBeNull();
  });

  it("keeps the cursor in range when the set count shrinks", () => {
    expect(runnerState(pair, { exerciseIndex: 2, step: 5 }).step).toBe(1);
  });

  it("says what is left before the workout can be filed", () => {
    const at = { exerciseIndex: 0, step: 0 };
    expect(runnerState(pair, at).finishHint).toBe("Log at least one set to finish this workout.");
    expect(runnerState(log(pair, "curl-1"), at)).toMatchObject({
      completedSets: 1,
      totalSets: 5,
      canFinish: false,
      finishHint: "4 sets left to log. 1 exercise still needs a rating and next target.",
    });
    const rated = log(pair, "curl-1").map((entry) => (entry.id === "curl" ? { ...entry, wrappedUp: true } : entry));
    expect(runnerState(rated, at)).toMatchObject({
      canFinish: true,
      finishHint: "4 sets left to log. Finishing now saves only what you logged.",
    });
  });
});

describe("formatTarget", () => {
  it("formats a target the same way everywhere", () => {
    expect(formatTarget(62.5, 8)).toBe("62.5 kg x 8");
    expect(formatTarget(0, 12)).toBe("0 kg x 12");
  });
});
