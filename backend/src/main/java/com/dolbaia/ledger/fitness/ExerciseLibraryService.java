package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The exercise library: movements, their variations, and the target each one's next workout starts from. */
@Service
public class ExerciseLibraryService {

    public record ExerciseDetails(String name, String muscleGroup, String note, BigDecimal recommendedWeight,
                                  int recommendedReps, Integer recommendedSets) {}

    public record VariationDetails(String name, String note, BigDecimal recommendedWeight, int recommendedReps,
                                   Integer recommendedSets) {}

    private final ExerciseRepository exercises;
    private final ExerciseVariationRepository variations;

    public ExerciseLibraryService(ExerciseRepository exercises, ExerciseVariationRepository variations) {
        this.exercises = exercises;
        this.variations = variations;
    }

    @Transactional
    public UUID createExercise(ExerciseDetails details) {
        Exercise exercise = new Exercise(details.name());
        apply(exercise, details);
        return exercises.save(exercise).getId();
    }

    @Transactional
    public void updateExercise(UUID id, ExerciseDetails details) {
        apply(exercises.require(id), details);
    }

    private static void apply(Exercise exercise, ExerciseDetails details) {
        exercise.setName(details.name());
        exercise.setMuscleGroup(details.muscleGroup());
        exercise.setNote(details.note());
        exercise.applyNextTarget(details.recommendedWeight(), details.recommendedReps(), details.recommendedSets());
    }

    @Transactional
    public void archiveExercise(UUID id) {
        exercises.require(id).setArchived(true);
    }

    /** A new variation starts from the parent's current target, so its first workout is not from zero. */
    @Transactional
    public UUID createVariation(UUID exerciseId, String name, String note) {
        Exercise exercise = exercises.require(exerciseId);
        ExerciseVariation variation = new ExerciseVariation(exercise, name, note,
                (int) variations.countByExercise_Id(exerciseId));
        variation.applyNextTarget(exercise.getRecommendedWeight(), exercise.getRecommendedReps(),
                exercise.getRecommendedSets());
        return variations.save(variation).getId();
    }

    @Transactional
    public void updateVariation(UUID id, VariationDetails details) {
        ExerciseVariation variation = variations.require(id);
        variation.setName(details.name());
        variation.setNote(details.note());
        variation.applyNextTarget(details.recommendedWeight(), details.recommendedReps(), details.recommendedSets());
    }

    @Transactional
    public void archiveVariation(UUID id) {
        variations.require(id).setArchived(true);
    }
}
