package com.dolbaia.ledger.fitness;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;

import com.dolbaia.ledger.category.CategoryTree;

/**
 * What comes next in a rotation: the session after the one completed last,
 * and the variation after the one used last time. Port of the Next.js app's
 * src/lib/fitness.ts.
 */
public final class Rotation {

    private Rotation() {}

    private static final Collator NAMES = Collator.getInstance(CategoryTree.GEORGIAN);

    public interface PlanDayQueueItem {
        Object id();
        int planOrder();
        int dayOrder();
    }

    /** Implemented by ExerciseVariation itself. */
    public interface VariationChoice {
        Object getId();
        String getName();
        int getSortOrder();
    }

    /**
     * The session after the one completed most recently, in plan then day
     * order and wrapping around; the first session when there is no (matching) history.
     */
    public static <T extends PlanDayQueueItem> Optional<T> nextPlanDay(List<T> planDays,
                                                                       Object lastCompletedPlanDayId) {
        return rotateAfter(planDays.stream()
                        .sorted(Comparator.comparingInt(PlanDayQueueItem::planOrder)
                                .thenComparingInt(PlanDayQueueItem::dayOrder))
                        .toList(),
                PlanDayQueueItem::id, lastCompletedPlanDayId);
    }

    /**
     * The variation to start an exercise with, given the one used last time.
     * Variations rotate in order, so alternating incline/flat needs no extra plan.
     */
    public static <T extends VariationChoice> Optional<T> pickNextVariation(List<T> variations,
                                                                          Object lastVariationId) {
        return rotateAfter(variations.stream()
                        .sorted(Comparator.comparingInt(VariationChoice::getSortOrder)
                                .thenComparing(VariationChoice::getName, NAMES::compare))
                        .toList(),
                VariationChoice::getId, lastVariationId);
    }

    /** The item after the one with {@code lastId}, wrapping around; the first when there is none. */
    private static <T> Optional<T> rotateAfter(List<T> ordered, Function<? super T, ?> id, Object lastId) {
        if (ordered.isEmpty()) return Optional.empty();
        if (lastId != null) {
            for (int index = 0; index < ordered.size(); index++) {
                if (Objects.equals(id.apply(ordered.get(index)), lastId)) {
                    return Optional.of(ordered.get((index + 1) % ordered.size()));
                }
            }
        }
        return Optional.of(ordered.getFirst());
    }
}
