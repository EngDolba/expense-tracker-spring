package com.dolbaia.ledger.fitness;

import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.dolbaia.ledger.common.IdResponse;
import com.dolbaia.ledger.common.Ids;
import com.dolbaia.ledger.common.Text;
import com.dolbaia.ledger.fitness.FitnessViews.FitnessPage;
import com.dolbaia.ledger.fitness.TrainingLimits.SetCount;

/** The training page, and plans with their sessions and exercise slots. */
@RestController
@RequestMapping("/api/fitness")
public class WorkoutPlanController {

    public record PlanForm(@NotBlank @Size(max = 120) String name, @Size(max = 500) String description) {}

    public record DayForm(@NotBlank String planId, @NotBlank @Size(max = 120) String name) {}

    public record SlotForm(@NotBlank String planDayId, @NotBlank String exerciseId, @SetCount Integer setCount,
                           @Size(max = 500) String note, Boolean supersetWithPrevious) {}

    private final WorkoutPlanService plans;

    public WorkoutPlanController(WorkoutPlanService plans) {
        this.plans = plans;
    }

    @GetMapping
    FitnessPage page() {
        return plans.page();
    }

    @PostMapping("/plans")
    @ResponseStatus(HttpStatus.CREATED)
    IdResponse createPlan(@Valid @RequestBody PlanForm form) {
        return new IdResponse(plans.createPlan(form.name().trim(), Text.clean(form.description())));
    }

    @PostMapping("/plans/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void archivePlan(@PathVariable UUID id) {
        plans.archivePlan(id);
    }

    @PostMapping("/days")
    @ResponseStatus(HttpStatus.CREATED)
    IdResponse createDay(@Valid @RequestBody DayForm form) {
        return new IdResponse(plans.createDay(Ids.required(form.planId()), form.name().trim()));
    }

    @PostMapping("/plan-exercises")
    @ResponseStatus(HttpStatus.CREATED)
    IdResponse addSlot(@Valid @RequestBody SlotForm form) {
        return new IdResponse(plans.addSlot(Ids.required(form.planDayId()), Ids.required(form.exerciseId()),
                form.setCount() == null ? 3 : form.setCount(), Text.clean(form.note()),
                Boolean.TRUE.equals(form.supersetWithPrevious())));
    }

    @PostMapping("/plan-exercises/{id}/superset")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void toggleSuperset(@PathVariable UUID id) {
        plans.toggleSuperset(id);
    }

    @DeleteMapping("/plan-exercises/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removeSlot(@PathVariable UUID id) {
        plans.removeSlot(id);
    }
}
