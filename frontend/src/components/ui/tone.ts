/**
 * The accent colours a component can take. Pastel fills always carry dark
 * text, in both themes. The class names are spelled out in full so Tailwind
 * can find them.
 */
export type Tone = "yellow" | "mint" | "coral" | "violet" | "sky" | "pink" | "neutral";

export const toneFill: Record<Tone, string> = {
  yellow: "bg-yellow text-on-accent",
  mint: "bg-mint text-on-accent",
  coral: "bg-coral text-on-accent",
  violet: "bg-violet text-on-accent",
  sky: "bg-sky text-on-accent",
  pink: "bg-pink text-on-accent",
  neutral: "bg-surface text-ink",
};

/** Quieter fills for large areas such as notices, which follow the theme. */
export const toneWash: Record<Tone, string> = {
  yellow: "bg-yellow-soft text-ink",
  mint: "bg-mint-soft text-ink",
  coral: "bg-coral-soft text-ink",
  violet: "bg-violet-soft text-ink",
  sky: "bg-sky-soft text-ink",
  pink: "bg-coral-soft text-ink",
  neutral: "bg-surface-sunk text-ink",
};
