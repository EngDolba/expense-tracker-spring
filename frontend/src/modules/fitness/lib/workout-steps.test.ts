import { describe, expect, it } from "vitest";
import { buildWorkoutSteps, nextOpenStep, resumeCursor, workoutIsFinishable } from "@/modules/fitness/lib/workout-steps";

describe("resumeCursor", () => {
  it("returns the first unlogged set", () => {
    expect(
      resumeCursor([
        {
          wrappedUp: true,
          sets: [{ completed: true }, { completed: true }],
        },
        {
          wrappedUp: false,
          sets: [{ completed: true }, { completed: false }],
        },
      ]),
    ).toEqual({ exerciseIndex: 1, step: 1 });
  });

  it("returns the end-of-exercise step when every set is logged but unrated", () => {
    expect(
      resumeCursor([
        { wrappedUp: false, sets: [{ completed: true }, { completed: true }] },
        { wrappedUp: false, sets: [{ completed: false }] },
      ]),
    ).toEqual({ exerciseIndex: 0, step: 2 });
  });

  it("parks on the last exercise once everything is done", () => {
    expect(
      resumeCursor([{ wrappedUp: true, sets: [{ completed: true }] }]),
    ).toEqual({ exerciseIndex: 0, step: 1 });
  });

  it("skips the unlogged sets of an exercise that was closed early", () => {
    expect(
      resumeCursor([
        { wrappedUp: true, sets: [{ completed: true }, { completed: false }] },
        { wrappedUp: false, sets: [{ completed: false }] },
      ]),
    ).toEqual({ exerciseIndex: 1, step: 0 });
  });
});

describe("workoutIsFinishable", () => {
  it("requires at least one logged set", () => {
    expect(workoutIsFinishable([])).toBe(false);
    expect(
      workoutIsFinishable([{ wrappedUp: true, sets: [{ completed: false }] }]),
    ).toBe(false);
  });

  it("requires a wrap-up on every exercise that was logged", () => {
    expect(
      workoutIsFinishable([{ wrappedUp: false, sets: [{ completed: true }] }]),
    ).toBe(false);
    expect(
      workoutIsFinishable([
        { wrappedUp: true, sets: [{ completed: true }] },
        { wrappedUp: false, sets: [{ completed: true }] },
      ]),
    ).toBe(false);
    expect(
      workoutIsFinishable([{ wrappedUp: true, sets: [{ completed: true }] }]),
    ).toBe(true);
  });

  it("finishes early: partial sets count, untouched exercises are ignored", () => {
    expect(
      workoutIsFinishable([
        { wrappedUp: true, sets: [{ completed: true }, { completed: false }] },
      ]),
    ).toBe(true);
    expect(
      workoutIsFinishable([
        { wrappedUp: true, sets: [{ completed: true }] },
        { wrappedUp: false, sets: [{ completed: false }, { completed: false }] },
      ]),
    ).toBe(true);
  });
});

describe("buildWorkoutSteps", () => {
  it("runs a plain exercise set by set, then its wrap-up", () => {
    expect(buildWorkoutSteps([{ supersetGroup: null, sets: [1, 2] }])).toEqual([
      { exerciseIndex: 0, step: 0 },
      { exerciseIndex: 0, step: 1 },
      { exerciseIndex: 0, step: 2 },
    ]);
  });

  it("alternates the sets of a superset and rates its members afterwards", () => {
    expect(
      buildWorkoutSteps([
        { supersetGroup: 1, sets: [1, 2, 3] },
        { supersetGroup: 1, sets: [1, 2] },
        { supersetGroup: null, sets: [1] },
      ]),
    ).toEqual([
      { exerciseIndex: 0, step: 0 },
      { exerciseIndex: 1, step: 0 },
      { exerciseIndex: 0, step: 1 },
      { exerciseIndex: 1, step: 1 },
      { exerciseIndex: 0, step: 2 },
      { exerciseIndex: 0, step: 3 },
      { exerciseIndex: 1, step: 2 },
      { exerciseIndex: 2, step: 0 },
      { exerciseIndex: 2, step: 1 },
    ]);
  });
});

describe("resumeCursor inside a superset", () => {
  it("resumes on the partner set rather than the next set of the same exercise", () => {
    expect(
      resumeCursor([
        { supersetGroup: 1, wrappedUp: false, sets: [{ completed: true }, { completed: false }] },
        { supersetGroup: 1, wrappedUp: false, sets: [{ completed: false }, { completed: false }] },
      ]),
    ).toEqual({ exerciseIndex: 1, step: 0 });
  });

  it("moves to the second wrap-up once the first member of a pair is rated", () => {
    expect(
      resumeCursor([
        { supersetGroup: 1, wrappedUp: true, sets: [{ completed: true }] },
        { supersetGroup: 1, wrappedUp: false, sets: [{ completed: true }] },
      ]),
    ).toEqual({ exerciseIndex: 1, step: 1 });
  });
});

describe("nextOpenStep", () => {
  // A and B are a pair with three sets each; A was closed early after one set.
  const exercises = [
    {
      supersetGroup: 1,
      wrappedUp: true,
      sets: [{ completed: true }, { completed: false }, { completed: false }],
    },
    {
      supersetGroup: 1,
      wrappedUp: false,
      sets: [{ completed: true }, { completed: false }, { completed: false }],
    },
  ];
  // Steps: A1 B1 A2 B2 A3 B3 A-wrap B-wrap (indexes 0..7).
  const steps = buildWorkoutSteps(exercises);

  it("skips the abandoned sets of a partner that was closed early", () => {
    expect(nextOpenStep(exercises, steps, 1)).toEqual({ exerciseIndex: 1, step: 1 });
    expect(nextOpenStep(exercises, steps, 3)).toEqual({ exerciseIndex: 1, step: 2 });
  });

  it("skips the wrap-up of an exercise that is already rated", () => {
    expect(nextOpenStep(exercises, steps, 5)).toEqual({ exerciseIndex: 1, step: 3 });
  });

  it("returns null once nothing after the position is open", () => {
    expect(nextOpenStep(exercises, steps, 7)).toBeNull();
    const done = [{ supersetGroup: null, wrappedUp: true, sets: [{ completed: true }] }];
    expect(nextOpenStep(done, buildWorkoutSteps(done), -1)).toBeNull();
  });

  it("is what resumeCursor starts from", () => {
    expect(resumeCursor(exercises)).toEqual(nextOpenStep(exercises, steps, -1));
  });
});
