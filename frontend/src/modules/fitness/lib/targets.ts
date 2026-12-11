/** How a target reads everywhere in the training UI: "60 kg x 8". */
export function formatTarget(weight: number, reps: number) {
  return `${weight} kg x ${reps}`;
}

/** The range the API accepts for a training number; the same limits on every form. */
export type NumberBounds = { min: number; max: number; integer?: boolean };

export const WEIGHT_BOUNDS: NumberBounds = { min: 0, max: 2_000 };
export const REPS_BOUNDS: NumberBounds = { min: 1, max: 200, integer: true };
export const SET_COUNT_BOUNDS: NumberBounds = { min: 1, max: 20, integer: true };

export function clampNumber(value: number, { min, max, integer }: NumberBounds) {
  const bounded = Math.min(max, Math.max(min, value));
  return integer ? Math.round(bounded) : bounded;
}

/** How hard an exercise felt, as the wrap-up step asks it (1-3). */
export const EFFORT_OPTIONS = [
  [1, "Easy"],
  [2, "Moderate"],
  [3, "Hard"],
] as const;

export const effortLabel = (effort: number) => EFFORT_OPTIONS.find(([value]) => value === effort)?.[1] ?? String(effort);
