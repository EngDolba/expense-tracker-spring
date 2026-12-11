package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;
import java.math.RoundingMode;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import com.dolbaia.ledger.common.BaseEntity;

@Entity
@Table(name = "workout_set")
public class WorkoutSet extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "workout_exercise_id", nullable = false)
    private WorkoutExercise workoutExercise;

    @Column(name = "set_number", nullable = false)
    private int setNumber;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal weight;

    @Column(nullable = false)
    private int reps;

    protected WorkoutSet() {}

    public WorkoutSet(WorkoutExercise workoutExercise, int setNumber, BigDecimal weight, int reps) {
        this.workoutExercise = workoutExercise;
        this.setNumber = setNumber;
        this.weight = weight;
        this.reps = reps;
    }

    public int getSetNumber() { return setNumber; }
    public BigDecimal getWeight() { return weight; }
    public int getReps() { return reps; }

    /** The load moved: weight x reps, zero for a zero-load set. */
    public BigDecimal volume() {
        return weight.multiply(BigDecimal.valueOf(reps));
    }

    /** Epley's estimate of the one-rep max this set shows: weight x (1 + reps / 30), to 0.1. */
    public BigDecimal estimatedMax() {
        return weight.multiply(BigDecimal.valueOf(30 + reps))
                .divide(BigDecimal.valueOf(30), 1, RoundingMode.HALF_UP);
    }
}
