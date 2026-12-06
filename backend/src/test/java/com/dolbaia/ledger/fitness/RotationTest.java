package com.dolbaia.ledger.fitness;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import com.dolbaia.ledger.fitness.Rotation.PlanDayQueueItem;
import com.dolbaia.ledger.fitness.Rotation.VariationChoice;

/** Port of fitness.test.ts: which session and which variation come next. */
class RotationTest {

    record Day(String id, int planOrder, int dayOrder) implements PlanDayQueueItem {}

    record Variation(String id, String name, int order) implements VariationChoice {
        @Override public String getId() { return id; }
        @Override public String getName() { return name; }
        @Override public int getSortOrder() { return order; }
    }

    @Nested
    class NextPlanDay {
        final List<Day> planDays = List.of(new Day("legs", 1, 0), new Day("pull", 0, 1), new Day("push", 0, 0));

        @Test
        void startsWithTheFirstOrderedSessionWhenThereIsNoHistory() {
            assertThat(Rotation.nextPlanDay(planDays, null)).map(Day::id).contains("push");
        }

        @Test
        void movesForwardFromTheMostRecentlyCompletedSessionAndWraps() {
            assertThat(Rotation.nextPlanDay(planDays, "pull")).map(Day::id).contains("legs");
            assertThat(Rotation.nextPlanDay(planDays, "legs")).map(Day::id).contains("push");
        }

        @Test
        void startsOverWhenTheLastSessionIsNoLongerPlanned() {
            assertThat(Rotation.nextPlanDay(planDays, "archived")).map(Day::id).contains("push");
        }

        @Test
        void hasNothingToOfferWithoutSessions() {
            assertThat(Rotation.nextPlanDay(List.<Day>of(), null)).isEmpty();
        }
    }

    @Nested
    class PickNextVariation {
        final List<Variation> variations = List.of(new Variation("flat", "Flat", 0), new Variation("incline", "Incline", 1));

        @Test
        void returnsNothingWhenTheExerciseHasNoVariations() {
            assertThat(Rotation.pickNextVariation(List.<Variation>of(), null)).isEmpty();
        }

        @Test
        void startsWithTheFirstVariationWhenNothingWasLoggedBefore() {
            assertThat(Rotation.pickNextVariation(variations, null)).map(Variation::id).contains("flat");
        }

        @Test
        void alternatesToTheNextVariationAndWrapsAround() {
            assertThat(Rotation.pickNextVariation(variations, "flat")).map(Variation::id).contains("incline");
            assertThat(Rotation.pickNextVariation(variations, "incline")).map(Variation::id).contains("flat");
        }

        @Test
        void fallsBackToTheFirstVariationWhenTheLastOneWasArchivedAway() {
            assertThat(Rotation.pickNextVariation(variations, "decline")).map(Variation::id).contains("flat");
        }

        @Test
        void rotatesThroughThreeVariationsInDeclaredOrder() {
            List<Variation> three = List.of(new Variation("decline", "Decline", 2), variations.get(1), variations.get(0));
            assertThat(Rotation.pickNextVariation(three, "incline")).map(Variation::id).contains("decline");
            assertThat(Rotation.pickNextVariation(three, "decline")).map(Variation::id).contains("flat");
        }
    }
}
