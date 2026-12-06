package com.dolbaia.ledger.fitness;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;

/** Port of fitness.test.ts: superset links and groups. */
class SupersetsTest {

    record Slot(Integer group) implements Supersets.Slot {
        @Override public Integer getSupersetGroup() { return group; }
    }

    static List<Slot> slots(Integer... groups) {
        return Arrays.stream(groups).map(Slot::new).toList();
    }

    static List<Integer> groups(Integer... values) {
        return Arrays.asList(values);
    }

    @Test
    void roundTripsGroupsThroughThePerSlotLinks() {
        List<Slot> slots = slots(null, 1, 1, null);
        assertThat(Supersets.links(slots)).containsExactly(false, false, true, false);
        assertThat(Supersets.renumbered(slots)).isEqualTo(groups(null, 1, 1, null));
    }

    @Test
    void renumbersFromOneAndDissolvesAGroupLeftWithOneMember() {
        assertThat(Supersets.renumbered(slots(3, 3, null, 1))).isEqualTo(groups(1, 1, null, null));
        assertThat(Supersets.renumbered(slots(1, 2))).isEqualTo(groups(null, null));
    }

    @Test
    void renumbersFromOneAndIgnoresALinkOnTheFirstSlot() {
        assertThat(Supersets.groups(new boolean[] {false, false, false, true, true}))
                .isEqualTo(groups(null, null, 1, 1, 1));
        assertThat(Supersets.groups(new boolean[] {true, false})).isEqualTo(groups(null, null));
        assertThat(Supersets.groups(new boolean[] {false, true, false, true})).isEqualTo(groups(1, 1, 2, 2));
    }

    @Test
    void togglesAPairOnAndOffAndExtendsAPairIntoATriSet() {
        assertThat(Supersets.toggleLink(slots(null, null, null), 1)).isEqualTo(groups(1, 1, null));
        List<Slot> paired = slots(1, 1, null);
        assertThat(Supersets.toggleLink(paired, 2)).isEqualTo(groups(1, 1, 1));
        assertThat(Supersets.toggleLink(paired, 1)).isEqualTo(groups(null, null, null));
        assertThatThrownBy(() -> Supersets.toggleLink(paired, 0)).isInstanceOf(IllegalArgumentException.class);
    }
}
