/** The label of the shortcut modifier key: ⌘ on Apple devices, Ctrl elsewhere. */
export const modifierKeyLabel =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
