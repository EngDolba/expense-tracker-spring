package com.dolbaia.ledger.fitness;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

/** Port of fitness.test.ts "resolveExerciseTarget", plus how a set's volume is counted. */
class TargetTest {

    static Exercise exercise(String weight, int reps, Integer sets) {
        Exercise exercise = new Exercise("Bench press");
        exercise.applyNextTarget(new BigDecimal(weight), reps, sets);
        return exercise;
    }

    @Test
    void usesThePlanSetCountUntilASetCountHasBeenRecorded() {
        assertThat(Target.resolve(exercise("60", 8, null), null, 3)).isEqualTo(new Target(new BigDecimal("60"), 8, 3));
    }

    @Test
    void prefersTheRecordedSetCountOverThePlanDefault() {
        assertThat(Target.resolve(exercise("60", 8, 4), null, 3).setCount()).isEqualTo(4);
    }

    @Test
    void letsASelectedVariationOverrideTheParentExercise() {
        Exercise exercise = exercise("60", 8, null);
        ExerciseVariation incline = new ExerciseVariation(exercise, "Incline", "", 0);
        incline.applyNextTarget(new BigDecimal("45"), 10, 2);

        assertThat(Target.resolve(exercise, incline, 3)).isEqualTo(new Target(new BigDecimal("45"), 10, 2));
    }

    @Test
    void volumeIsWeightTimesRepsIncludingZeroLoadSets() {
        assertThat(new WorkoutSet(null, 1, new BigDecimal("62.5"), 7).volume()).isEqualByComparingTo("437.5");
        assertThat(new WorkoutSet(null, 2, BigDecimal.ZERO, 10).volume()).isEqualByComparingTo("0");
    }
}
