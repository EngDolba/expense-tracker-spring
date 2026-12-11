package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** How one exercise has moved: a point per workout it was performed in, oldest first. */
public record ExerciseProgress(UUID id, String name, String muscleGroup, boolean archived, List<Point> points) {

    /**
     * One workout's performance. The top set is the heaviest (most reps among
     * equals); {@code estimatedMax} is the best set's Epley estimate, null when
     * no weight was used.
     */
    public record Point(UUID workoutId, Instant date, String variation, BigDecimal topWeight, int topReps,
                        BigDecimal estimatedMax, BigDecimal volume, int totalReps, int sets, int perceivedEffort) {

        static Point of(WorkoutExercise entry) {
            List<WorkoutSet> sets = entry.getSets();
            WorkoutSet top = sets.stream()
                    .max(Comparator.comparing(WorkoutSet::getWeight).thenComparingInt(WorkoutSet::getReps))
                    .orElseThrow(() -> new IllegalStateException("A filed exercise has no sets: " + entry.getId()));
            return new Point(entry.getWorkout().getId(), entry.getWorkout().getCompletedAt(),
                    entry.getVariation() == null ? null : entry.getVariation().getName(),
                    top.getWeight(), top.getReps(),
                    top.getWeight().signum() == 0 ? null
                            : sets.stream().map(WorkoutSet::estimatedMax).max(Comparator.naturalOrder()).orElseThrow(),
                    sets.stream().map(WorkoutSet::volume).reduce(BigDecimal.ZERO, BigDecimal::add),
                    sets.stream().mapToInt(WorkoutSet::getReps).sum(), sets.size(), entry.getPerceivedEffort());
        }
    }

    /** Groups performed exercises (oldest first) by exercise, ordered by name. */
    static List<ExerciseProgress> of(List<WorkoutExercise> performed) {
        Map<UUID, List<WorkoutExercise>> byExercise = new LinkedHashMap<>();
        for (WorkoutExercise entry : performed) {
            byExercise.computeIfAbsent(entry.getExercise().getId(), id -> new ArrayList<>()).add(entry);
        }
        return byExercise.values().stream()
                .map(entries -> {
                    Exercise exercise = entries.getFirst().getExercise();
                    return new ExerciseProgress(exercise.getId(), exercise.getName(), exercise.getMuscleGroup(),
                            exercise.isArchived(), entries.stream().map(Point::of).toList());
                })
                .sorted(Comparator.comparing(ExerciseProgress::name, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }
}
