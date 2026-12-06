package com.dolbaia.ledger.fitness;

import java.util.Arrays;
import java.util.List;

/**
 * Superset grouping. Consecutive slots that share a group number are one
 * superset; the numbers are stored per slot but edited as links between
 * neighbours, then renumbered from 1.
 */
public final class Supersets {

    private Supersets() {}

    /** A plan slot or an exercise of an active workout. */
    public interface Slot {
        /** Null for a slot performed on its own. */
        Integer getSupersetGroup();
    }

    /** {@code links[i]} is true when slot i is performed together with slot i - 1. */
    public static boolean[] links(List<? extends Slot> slots) {
        boolean[] links = new boolean[slots.size()];
        for (int index = 1; index < slots.size(); index++) {
            Integer group = slots.get(index).getSupersetGroup();
            links[index] = group != null && group.equals(slots.get(index - 1).getSupersetGroup());
        }
        return links;
    }

    /** Links back to groups, renumbered from 1 in slot order; an unlinked slot has none. */
    public static List<Integer> groups(boolean[] links) {
        Integer[] groups = new Integer[links.length];
        int nextGroup = 1;
        for (int index = 1; index < links.length; index++) {
            if (!links[index]) continue;
            if (groups[index - 1] == null) groups[index - 1] = nextGroup++;
            groups[index] = groups[index - 1];
        }
        return Arrays.asList(groups);
    }

    /** The slots' groups renumbered from 1, with a group left with one member dissolved. */
    public static List<Integer> renumbered(List<? extends Slot> slots) {
        return groups(links(slots));
    }

    /**
     * Flips whether the slot at {@code index} is a superset with the one before
     * it. Linking into a pair extends it (a tri-set); unlinking a middle splits it.
     */
    public static List<Integer> toggleLink(List<? extends Slot> slots, int index) {
        if (index <= 0 || index >= slots.size()) {
            throw new IllegalArgumentException("Only a slot with another one above it can be paired.");
        }
        boolean[] links = links(slots);
        links[index] = !links[index];
        return groups(links);
    }
}
