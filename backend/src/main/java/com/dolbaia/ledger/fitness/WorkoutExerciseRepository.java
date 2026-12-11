package com.dolbaia.ledger.fitness;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface WorkoutExerciseRepository extends JpaRepository<WorkoutExercise, UUID> {

    /** Newest first: the first row per slot is the variation it was last performed with. */
    @Query("select w from WorkoutExercise w where w.planExercise.id in :slotIds and w.variation is not null"
            + " order by w.createdAt desc")
    List<WorkoutExercise> findWithVariationForSlots(Collection<UUID> slotIds);

    /** Every exercise filed into history, oldest workout first, with what its progress point needs. */
    @EntityGraph(attributePaths = {"workout", "exercise", "variation", "sets"})
    @Query("select w from WorkoutExercise w order by w.workout.completedAt, w.sortOrder")
    List<WorkoutExercise> findAllPerformed();
}
