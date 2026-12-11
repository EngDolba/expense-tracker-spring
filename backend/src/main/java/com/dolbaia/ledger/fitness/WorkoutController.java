package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.dolbaia.ledger.common.IdResponse;
import com.dolbaia.ledger.common.Ids;
import com.dolbaia.ledger.common.OkResponse;
import com.dolbaia.ledger.common.Text;
import com.dolbaia.ledger.fitness.FitnessViews.ActiveWorkoutView;
import com.dolbaia.ledger.fitness.TrainingLimits.Reps;
import com.dolbaia.ledger.fitness.TrainingLimits.SetCount;
import com.dolbaia.ledger.fitness.TrainingLimits.Weight;

/** The guided workout runner: start or resume, log sets, wrap up each exercise, file into history. */
@RestController
@RequestMapping("/api/fitness")
public class WorkoutController {

    public record StartForm(@NotBlank String planDayId) {}

    public record SetForm(@NotNull @Weight BigDecimal weight, @NotNull @Reps Integer reps,
                          @NotNull Boolean completed) {}

    public record VariationChoiceForm(String variationId) {}

    /** The end-of-exercise step; every field is entered by hand. Effort is 1-3. */
    public record WrapUpForm(
            @NotNull @Min(1) @Max(3) Integer perceivedEffort,
            @NotNull @Weight BigDecimal nextWeight,
            @NotNull @Reps Integer nextReps,
            @NotNull @SetCount Integer nextSets) {}

    public record NoteForm(@Size(max = 2000) String note) {}

    public record WorkoutResponse(ActiveWorkoutView workout) {}

    private final WorkoutService workouts;

    public WorkoutController(WorkoutService workouts) {
        this.workouts = workouts;
    }

    /** 201 with a new workout, or 200 with the one already in progress for that session. */
    @PostMapping("/workouts")
    ResponseEntity<WorkoutService.Started> start(@Valid @RequestBody StartForm form) {
        WorkoutService.Started started = workouts.start(Ids.required(form.planDayId()));
        return ResponseEntity.status(started.resumed() ? HttpStatus.OK : HttpStatus.CREATED).body(started);
    }

    @GetMapping("/progress")
    List<ExerciseProgress> progress() {
        return workouts.progress();
    }

    @GetMapping("/workouts/{id}")
    ActiveWorkoutView workout(@PathVariable UUID id) {
        return workouts.view(id);
    }

    @DeleteMapping("/workouts/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void discard(@PathVariable UUID id) {
        workouts.discard(id);
    }

    @PutMapping("/workouts/{id}/note")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void saveNote(@PathVariable UUID id, @Valid @RequestBody NoteForm form) {
        workouts.saveNote(id, Text.clean(form.note()));
    }

    /** Files the workout into history; returns the history entry's id. */
    @PostMapping("/workouts/{id}/complete")
    IdResponse complete(@PathVariable UUID id) {
        return new IdResponse(workouts.complete(id));
    }

    @PutMapping("/active-sets/{id}")
    OkResponse saveSet(@PathVariable UUID id, @Valid @RequestBody SetForm form) {
        workouts.saveSet(id, form.weight(), form.reps(), form.completed());
        return OkResponse.OK;
    }

    @PutMapping("/active-exercises/{id}/variation")
    WorkoutResponse selectVariation(@PathVariable UUID id, @RequestBody VariationChoiceForm form) {
        return new WorkoutResponse(workouts.selectVariation(id, Ids.optional(form.variationId())));
    }

    @PutMapping("/active-exercises/{id}/wrap-up")
    OkResponse wrapUp(@PathVariable UUID id, @Valid @RequestBody WrapUpForm form) {
        workouts.wrapUp(id, form.perceivedEffort(), form.nextWeight(), form.nextReps(), form.nextSets());
        return OkResponse.OK;
    }
}
