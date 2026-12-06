package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** The JSON the fitness pages and the workout runner read; field names match the Next.js app. */
public final class FitnessViews {

    private FitnessViews() {}

    public record VariationView(UUID id, String name, String note, int order, BigDecimal recommendedWeight,
                                int recommendedReps, Integer recommendedSets) {

        static VariationView of(ExerciseVariation variation) {
            return new VariationView(variation.getId(), variation.getName(), variation.getNote(),
                    variation.getSortOrder(), variation.getRecommendedWeight(), variation.getRecommendedReps(),
                    variation.getRecommendedSets());
        }

        /** The exercise's variations that are not archived. */
        static List<VariationView> active(Exercise exercise) {
            return exercise.activeVariations().stream().map(VariationView::of).toList();
        }
    }

    public record ExerciseView(UUID id, String name, String muscleGroup, String note, BigDecimal recommendedWeight,
                               int recommendedReps, Integer recommendedSets, List<VariationView> variations) {

        static ExerciseView of(Exercise exercise) {
            return new ExerciseView(exercise.getId(), exercise.getName(), exercise.getMuscleGroup(),
                    exercise.getNote(), exercise.getRecommendedWeight(), exercise.getRecommendedReps(),
                    exercise.getRecommendedSets(), VariationView.active(exercise));
        }
    }

    public record SlotExercise(UUID id, String name, String muscleGroup, BigDecimal recommendedWeight,
                               int recommendedReps, Integer recommendedSets, List<VariationView> variations) {

        static SlotExercise of(Exercise exercise) {
            return new SlotExercise(exercise.getId(), exercise.getName(), exercise.getMuscleGroup(),
                    exercise.getRecommendedWeight(), exercise.getRecommendedReps(), exercise.getRecommendedSets(),
                    VariationView.active(exercise));
        }
    }

    public record SlotView(UUID id, int setCount, String note, Integer supersetGroup, Target target,
                           SlotExercise exercise) {

        static SlotView of(PlanExercise slot) {
            return new SlotView(slot.getId(), slot.getSetCount(), slot.getNote(), slot.getSupersetGroup(),
                    Target.resolve(slot.getExercise(), null, slot.getSetCount()), SlotExercise.of(slot.getExercise()));
        }
    }

    public record DayView(UUID id, String name, int order, List<SlotView> planExercises) {

        static DayView of(WorkoutPlanDay day) {
            return new DayView(day.getId(), day.getName(), day.getSortOrder(),
                    day.getPlanExercises().stream().map(SlotView::of).toList());
        }
    }

    public record PlanView(UUID id, String name, String description, int order, List<DayView> days) {

        static PlanView of(WorkoutPlan plan) {
            return new PlanView(plan.getId(), plan.getName(), plan.getDescription(), plan.getSortOrder(),
                    plan.getDays().stream().map(DayView::of).toList());
        }
    }

    public record ActiveSummary(UUID id, UUID planDayId, String planDayName, String planName, Instant startedAt,
                                int totalSets, int completedSets) {

        static ActiveSummary of(ActiveWorkout active) {
            int total = 0;
            int completed = 0;
            for (ActiveWorkoutExercise exercise : active.getExercises()) {
                total += exercise.getSets().size();
                completed += (int) exercise.getSets().stream().filter(ActiveWorkoutSet::isCompleted).count();
            }
            WorkoutPlanDay day = active.getPlanDay();
            return new ActiveSummary(active.getId(), day.getId(), day.getName(), day.getPlan().getName(),
                    active.getStartedAt(), total, completed);
        }
    }

    public record PlanDayRef(UUID id, String name, String planName) {

        static PlanDayRef of(WorkoutPlanDay day) {
            return new PlanDayRef(day.getId(), day.getName(), day.getPlan().getName());
        }
    }

    public record ExerciseRef(UUID id, String name) {

        static ExerciseRef of(Exercise exercise) {
            return new ExerciseRef(exercise.getId(), exercise.getName());
        }
    }

    public record HistorySet(UUID id, int setNumber, BigDecimal weight, int reps) {

        static HistorySet of(WorkoutSet set) {
            return new HistorySet(set.getId(), set.getSetNumber(), set.getWeight(), set.getReps());
        }
    }

    public record HistoryExercise(UUID id, int order, Integer supersetGroup, BigDecimal targetWeight, int targetReps,
                                  int perceivedEffort, ExerciseRef exercise, String variationName,
                                  List<HistorySet> sets) {

        static HistoryExercise of(WorkoutExercise entry) {
            return new HistoryExercise(entry.getId(), entry.getSortOrder(), entry.getSupersetGroup(),
                    entry.getTargetWeight(), entry.getTargetReps(), entry.getPerceivedEffort(),
                    ExerciseRef.of(entry.getExercise()),
                    entry.getVariation() == null ? null : entry.getVariation().getName(),
                    entry.getSets().stream().map(HistorySet::of).toList());
        }
    }

    /** A finished workout; {@code volume} is the load moved over every logged set. */
    public record WorkoutView(UUID id, String note, Instant startedAt, Instant completedAt, PlanDayRef planDay,
                              BigDecimal volume, List<HistoryExercise> exercises) {

        static WorkoutView of(WorkoutSession session) {
            BigDecimal volume = session.getExercises().stream()
                    .flatMap(entry -> entry.getSets().stream())
                    .map(WorkoutSet::volume)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            return new WorkoutView(session.getId(), session.getNote(), session.getStartedAt(),
                    session.getCompletedAt(), PlanDayRef.of(session.getPlanDay()), volume,
                    session.getExercises().stream().map(HistoryExercise::of).toList());
        }
    }

    public record FitnessPage(List<ExerciseView> exercises, List<PlanView> plans, UUID nextPlanDayId,
                              List<ActiveSummary> activeWorkouts, List<WorkoutView> workouts) {}

    public record ActiveSet(UUID id, int setNumber, BigDecimal weight, int reps, boolean completed) {

        static ActiveSet of(ActiveWorkoutSet set) {
            return new ActiveSet(set.getId(), set.getSetNumber(), set.getWeight(), set.getReps(), set.isCompleted());
        }
    }

    public record ActiveExercise(UUID id, int order, Integer supersetGroup, UUID exerciseId, String name,
                                 String muscleGroup, String note, UUID variationId, List<VariationView> variations,
                                 BigDecimal targetWeight, int targetReps, Integer perceivedEffort,
                                 BigDecimal nextWeight, Integer nextReps, Integer nextSets, boolean wrappedUp,
                                 List<ActiveSet> sets) {

        static ActiveExercise of(ActiveWorkoutExercise entry) {
            Exercise exercise = entry.getExercise();
            return new ActiveExercise(entry.getId(), entry.getSortOrder(), entry.getSupersetGroup(),
                    exercise.getId(), exercise.getName(), exercise.getMuscleGroup(), exercise.getNote(),
                    entry.getVariation() == null ? null : entry.getVariation().getId(), VariationView.active(exercise),
                    entry.getTargetWeight(), entry.getTargetReps(), entry.getPerceivedEffort(), entry.getNextWeight(),
                    entry.getNextReps(), entry.getNextSets(), entry.getWrappedUpAt() != null,
                    entry.getSets().stream().map(ActiveSet::of).toList());
        }
    }

    /** Everything the runner needs to resume a started workout on any device. */
    public record ActiveWorkoutView(UUID id, UUID planDayId, String planDayName, String planName, Instant startedAt,
                                    String note, List<ActiveExercise> exercises) {

        static ActiveWorkoutView of(ActiveWorkout active) {
            WorkoutPlanDay day = active.getPlanDay();
            return new ActiveWorkoutView(active.getId(), day.getId(), day.getName(), day.getPlan().getName(),
                    active.getStartedAt(), active.getNote(),
                    active.getExercises().stream().map(ActiveExercise::of).toList());
        }
    }
}
