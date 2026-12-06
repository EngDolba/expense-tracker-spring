package com.dolbaia.ledger.fitness;

import java.util.List;
import java.util.UUID;
import java.util.function.Function;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.common.ApiException;
import com.dolbaia.ledger.fitness.FitnessViews.ActiveSummary;
import com.dolbaia.ledger.fitness.FitnessViews.ExerciseView;
import com.dolbaia.ledger.fitness.FitnessViews.FitnessPage;
import com.dolbaia.ledger.fitness.FitnessViews.PlanView;
import com.dolbaia.ledger.fitness.FitnessViews.WorkoutView;

/**
 * Training plans: their sessions (days) and the exercise slots of each, and
 * the training page with the session that is up next. Not part of any ledger.
 */
@Service
public class WorkoutPlanService {

    static final int HISTORY_SIZE = 50;

    record QueueDay(UUID id, int planOrder, int dayOrder) implements Rotation.PlanDayQueueItem {}

    private final ExerciseRepository exercises;
    private final WorkoutPlanRepository plans;
    private final WorkoutPlanDayRepository days;
    private final PlanExerciseRepository slots;
    private final WorkoutSessionRepository sessions;
    private final ActiveWorkoutRepository actives;

    public WorkoutPlanService(ExerciseRepository exercises, WorkoutPlanRepository plans, WorkoutPlanDayRepository days,
                              PlanExerciseRepository slots, WorkoutSessionRepository sessions,
                              ActiveWorkoutRepository actives) {
        this.exercises = exercises;
        this.plans = plans;
        this.days = days;
        this.slots = slots;
        this.sessions = sessions;
        this.actives = actives;
    }

    /** The library, the active plans, the next session, workouts in progress and the latest history. */
    @Transactional(readOnly = true)
    public FitnessPage page() {
        List<WorkoutPlan> activePlans = plans.findActive();
        List<WorkoutSession> history = sessions.findLatest(Limit.of(HISTORY_SIZE));

        List<QueueDay> queue = activePlans.stream()
                .flatMap(plan -> plan.getDays().stream()
                        .map(day -> new QueueDay(day.getId(), plan.getSortOrder(), day.getSortOrder())))
                .toList();
        UUID lastCompleted = history.isEmpty() ? null : history.getFirst().getPlanDay().getId();
        UUID next = Rotation.nextPlanDay(queue, lastCompleted).map(QueueDay::id).orElse(null);

        return new FitnessPage(
                exercises.findActive().stream().map(ExerciseView::of).toList(),
                activePlans.stream().map(PlanView::of).toList(),
                next,
                actives.findAllLatestFirst().stream().map(ActiveSummary::of).toList(),
                history.stream().map(WorkoutView::of).toList());
    }

    @Transactional
    public UUID createPlan(String name, String description) {
        return plans.save(new WorkoutPlan(name, description, (int) plans.count())).getId();
    }

    @Transactional
    public void archivePlan(UUID id) {
        plans.require(id).setArchived(true);
    }

    @Transactional
    public UUID createDay(UUID planId, String name) {
        WorkoutPlan plan = plans.require(planId);
        return days.save(new WorkoutPlanDay(plan, name, (int) days.countByPlan_Id(planId))).getId();
    }

    /**
     * Adds an exercise as the last slot of a session, optionally as a superset
     * with the slot above it.
     */
    @Transactional
    public UUID addSlot(UUID planDayId, UUID exerciseId, int setCount, String note, boolean supersetWithPrevious) {
        WorkoutPlanDay day = days.require(planDayId);
        Exercise exercise = exercises.findByIdAndArchivedFalse(exerciseId)
                .orElseThrow(() -> ApiException.badRequest("exercise_not_available",
                        "Choose an active exercise from the library."));
        // Removing a slot leaves a gap, so "next after the highest" keeps a new slot last.
        int order = slots.maxOrder(planDayId) + 1;
        PlanExercise slot = slots.saveAndFlush(new PlanExercise(day, exercise, order, setCount, note));
        if (supersetWithPrevious && order > 0) {
            relink(planDayId, ordered -> Supersets.toggleLink(ordered, indexOf(ordered, slot.getId())));
        }
        return slot.getId();
    }

    /** Pairs a slot with the one above it as a superset, or splits them again. */
    @Transactional
    public void toggleSuperset(UUID slotId) {
        PlanExercise slot = slots.require(slotId);
        relink(slot.getPlanDay().getId(), ordered -> {
            int index = indexOf(ordered, slotId);
            if (index <= 0) {
                throw ApiException.badRequest("nothing_to_pair",
                        "The first exercise of a session has nothing above it to pair with.");
            }
            return Supersets.toggleLink(ordered, index);
        });
    }

    /** Removes a slot; a superset left with one member stops being one, the rest are renumbered. */
    @Transactional
    public void removeSlot(UUID slotId) {
        PlanExercise slot = slots.require(slotId);
        UUID planDayId = slot.getPlanDay().getId();
        slots.delete(slot);
        slots.flush();
        relink(planDayId, Supersets::renumbered);
    }

    /** Re-derives the superset group of every slot of a session from {@code edit}. */
    private void relink(UUID planDayId, Function<List<PlanExercise>, List<Integer>> edit) {
        List<PlanExercise> ordered = slots.findForDay(planDayId);
        List<Integer> groups = edit.apply(ordered);
        for (int index = 0; index < ordered.size(); index++) ordered.get(index).setSupersetGroup(groups.get(index));
    }

    private static int indexOf(List<PlanExercise> ordered, UUID id) {
        for (int index = 0; index < ordered.size(); index++) if (ordered.get(index).getId().equals(id)) return index;
        return -1;
    }
}
