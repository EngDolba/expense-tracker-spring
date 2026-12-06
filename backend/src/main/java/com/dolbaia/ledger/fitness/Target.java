package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;

/** What a workout opens an exercise with: the weight and reps to aim for, and how many sets. */
public record Target(BigDecimal weight, int reps, int setCount) {

    /**
     * A selected variation wins over the parent exercise; the plan's set count
     * applies until a set count has been recorded for that exercise or variation.
     */
    static Target resolve(Exercise exercise, ExerciseVariation variation, int planSetCount) {
        HasTarget source = variation != null ? variation : exercise;
        return new Target(source.getRecommendedWeight(), source.getRecommendedReps(),
                source.getRecommendedSets() != null ? source.getRecommendedSets() : planSetCount);
    }
}
