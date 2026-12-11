export type SupersetSlot = {
  /** Consecutive slots sharing a group are one superset; null is a plain slot. */
  supersetGroup?: number | null;
};

export type SupersetBlock<T> = {
  /** null for a slot performed on its own, including a stranded group of one. */
  group: number | null;
  /** Position of the first member in the ordered list the block came from. */
  startIndex: number;
  members: T[];
};

/**
 * Splits an ordered list of slots into the blocks a session is performed in.
 * Consecutive slots that share a superset group form one block; every other
 * slot is a block on its own. A group left with a single member is not a
 * superset, so it comes back as a plain block.
 */
export function groupSupersets<T extends SupersetSlot>(slots: T[]): SupersetBlock<T>[] {
  const blocks: SupersetBlock<T>[] = [];
  for (const [index, slot] of slots.entries()) {
    const group = slot.supersetGroup ?? null;
    const last = blocks[blocks.length - 1];
    if (last && group !== null && last.group === group) {
      last.members.push(slot);
      continue;
    }
    blocks.push({ group, startIndex: index, members: [slot] });
  }
  return blocks.map((block) => (block.members.length > 1 ? block : { ...block, group: null }));
}

/** Letter used to label the members of a superset: A, B, C... (numbers past Z). */
export function supersetLetter(offset: number) {
  return offset < 26 ? String.fromCharCode(65 + offset) : String(offset + 1);
}

/** The block of `blocks` that contains the slot at `index`, if any. */
export function supersetBlockAt<T>(blocks: SupersetBlock<T>[], index: number) {
  return (
    blocks.find((block) => index >= block.startIndex && index < block.startIndex + block.members.length) ?? null
  );
}
