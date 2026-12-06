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
