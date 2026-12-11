package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;
import java.time.Clock;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.common.ApiException;
import com.dolbaia.ledger.fitness.FitnessViews.ActiveWorkoutView;

/**
 * A workout from start to history. Every step is saved as it happens, so a
 * session survives a closed tab and resumes on any device.
 */
@Service
public class WorkoutService {

    public record Started(UUID id, boolean resumed) {}

    private final WorkoutPlanDayRepository days;
    private final ExerciseVariationRepository variations;
    private final WorkoutExerciseRepository history;
    private final WorkoutSessionRepository sessions;
    private final ActiveWorkoutRepository actives;
    private final ActiveWorkoutExerciseRepository activeExercises;
    private final ActiveWorkoutSetRepository activeSets;
    private final Clock clock;

    public WorkoutService(WorkoutPlanDayRepository days, ExerciseVariationRepository variations,
                          WorkoutExerciseRepository history, WorkoutSessionRepository sessions,
                          ActiveWorkoutRepository actives, ActiveWorkoutExerciseRepository activeExercises,
                          ActiveWorkoutSetRepository activeSets, Clock clock) {
        this.days = days;
        this.variations = variations;
        this.history = history;
        this.sessions = sessions;
        this.actives = actives;
        this.activeExercises = activeExercises;
        this.activeSets = activeSets;
        this.clock = clock;
    }

    /**
     * Opens a workout for a session. A session already in progress is resumed
     * rather than restarted. Each slot starts with the variation after the one
     * used last time, at that variation's (or the exercise's) target.
     */
    @Transactional
    public Started start(UUID planDayId) {
        Optional<ActiveWorkout> existing = actives.findByPlanDay_Id(planDayId);
        if (existing.isPresent()) return new Started(existing.get().getId(), true);

        WorkoutPlanDay day = days.findById(planDayId).orElse(null);
        if (day == null || day.getPlan().isArchived() || day.getPlanExercises().isEmpty()) {
            throw ApiException.badRequest("session_unavailable", "This workout session is no longer available.");
        }

        List<PlanExercise> slots = day.getPlanExercises();
        Map<UUID, UUID> lastVariationBySlot = new HashMap<>();
        for (WorkoutExercise logged : history.findWithVariationForSlots(slots.stream().map(PlanExercise::getId).toList())) {
            lastVariationBySlot.putIfAbsent(logged.getPlanExercise().getId(), logged.getVariation().getId());
        }

        ActiveWorkout active = new ActiveWorkout(day, clock.instant());
        for (int order = 0; order < slots.size(); order++) {
            PlanExercise slot = slots.get(order);
            Exercise exercise = slot.getExercise();
            ExerciseVariation variation = Rotation.pickNextVariation(exercise.activeVariations(),
                    lastVariationBySlot.get(slot.getId())).orElse(null);
            Target target = Target.resolve(exercise, variation, slot.getSetCount());

            ActiveWorkoutExercise entry = new ActiveWorkoutExercise(active, slot, exercise, order,
                    slot.getSupersetGroup());
            entry.target(variation, target);
            entry.seedSets(target.setCount());
            active.getExercises().add(entry);
        }
        return new Started(actives.save(active).getId(), false);
    }

    /** Every exercise's history as progress points; see {@link ExerciseProgress}. */
    @Transactional(readOnly = true)
    public List<ExerciseProgress> progress() {
        return ExerciseProgress.of(history.findAllPerformed());
    }

    @Transactional(readOnly = true)
    public ActiveWorkoutView view(UUID id) {
        return ActiveWorkoutView.of(actives.require(id));
    }

    @Transactional
    public void discard(UUID id) {
        actives.delete(actives.require(id));
    }

    /** Persists one set as it is entered. */
    @Transactional
    public void saveSet(UUID setId, BigDecimal weight, int reps, boolean completed) {
        activeSets.require(setId).log(weight, reps, completed);
    }

    /**
     * Switches which variation of the movement is performed. Unlogged sets
     * re-seed from the new target; the set count only changes while nothing
     * has been logged for the exercise.
     */
    @Transactional
    public ActiveWorkoutView selectVariation(UUID activeExerciseId, UUID variationId) {
        ActiveWorkoutExercise entry = activeExercises.require(activeExerciseId);
        if (entry.getWrappedUpAt() != null) {
            throw ApiException.conflict("exercise_finished", "This exercise is already finished for today.");
        }
        ExerciseVariation variation = variationId == null ? null
                : variations.findByIdAndExercise_IdAndArchivedFalse(variationId, entry.getExercise().getId())
                .orElseThrow(() -> ApiException.badRequest("variation_mismatch",
                        "Choose a variation that belongs to this exercise."));

        int planSetCount = entry.getPlanExercise() == null ? entry.getSets().size()
                : entry.getPlanExercise().getSetCount();
        Target target = Target.resolve(entry.getExercise(), variation, planSetCount);
        entry.target(variation, target);

        if (!entry.wasPerformed()) {
            entry.seedSets(target.setCount());
        } else {
            for (ActiveWorkoutSet set : entry.getSets()) {
                if (!set.isCompleted()) set.log(target.weight(), target.reps(), false);
            }
        }
        activeExercises.flush();
        return ActiveWorkoutView.of(entry.getActiveWorkout());
    }

    /**
     * The end-of-exercise step: how hard it felt and the targets the next
     * workout opens with. Unlogged sets may remain: closing early is how a
     * short session ends, and they are dropped when the workout is filed.
     */
    @Transactional
    public void wrapUp(UUID activeExerciseId, int perceivedEffort, BigDecimal nextWeight, int nextReps, int nextSets) {
        activeExercises.require(activeExerciseId).wrapUp(perceivedEffort, nextWeight, nextReps, nextSets, clock.instant());
    }

    @Transactional
    public void saveNote(UUID id, String note) {
        actives.require(id).setNote(note);
    }

    /**
     * Files the workout into history and applies each performed exercise's
     * next target to the variation performed, or the exercise. Unlogged sets
     * and untouched exercises are dropped.
     */
    @Transactional
    public UUID complete(UUID id) {
        ActiveWorkout active = actives.require(id);
        List<ActiveWorkoutExercise> performed = active.getExercises().stream()
                .filter(ActiveWorkoutExercise::wasPerformed)
                .toList();
        if (performed.isEmpty()) {
            throw ApiException.badRequest("nothing_logged", "Log at least one set before finishing this workout.");
        }
        for (ActiveWorkoutExercise entry : performed) {
            if (entry.getWrappedUpAt() == null || entry.getPerceivedEffort() == null || entry.getNextWeight() == null
                    || entry.getNextReps() == null || entry.getNextSets() == null) {
                throw ApiException.badRequest("exercise_not_rated",
                        "Rate each exercise you logged and set its next target before finishing.");
            }
        }

        // Dropping untouched exercises can strand one member of a superset; history
        // stores the pairing as performed, renumbered from 1.
        List<Integer> groups = Supersets.renumbered(performed);
        WorkoutSession session = new WorkoutSession(active.getPlanDay(), active.getStartedAt(), clock.instant(),
                active.getNote());
        for (int index = 0; index < performed.size(); index++) {
            ActiveWorkoutExercise entry = performed.get(index);
            session.getExercises().add(new WorkoutExercise(session, entry, groups.get(index)));
            HasTarget target = entry.getVariation() != null ? entry.getVariation() : entry.getExercise();
            target.applyNextTarget(entry.getNextWeight(), entry.getNextReps(), entry.getNextSets());
        }
        UUID sessionId = sessions.save(session).getId();
        actives.delete(active);
        return sessionId;
    }
}
