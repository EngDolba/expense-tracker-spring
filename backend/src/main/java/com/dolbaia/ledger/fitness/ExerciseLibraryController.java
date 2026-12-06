package com.dolbaia.ledger.fitness;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.dolbaia.ledger.common.IdResponse;
import com.dolbaia.ledger.common.Ids;
import com.dolbaia.ledger.common.Text;
import com.dolbaia.ledger.fitness.ExerciseLibraryService.ExerciseDetails;
import com.dolbaia.ledger.fitness.ExerciseLibraryService.VariationDetails;
import com.dolbaia.ledger.fitness.TrainingLimits.Reps;
import com.dolbaia.ledger.fitness.TrainingLimits.SetCount;
import com.dolbaia.ledger.fitness.TrainingLimits.Weight;

/** The exercise library and each exercise's variations. A target left out starts at 0 kg x 10. */
@RestController
@RequestMapping("/api/fitness")
public class ExerciseLibraryController {

    public record ExerciseForm(
            @NotBlank @Size(max = 120) String name,
            @Size(max = 80) String muscleGroup,
            @Size(max = 2000) String note,
            @Weight BigDecimal recommendedWeight,
            @Reps Integer recommendedReps,
            @SetCount Integer recommendedSets) {}

    public record NewVariationForm(@NotBlank String exerciseId, @NotBlank @Size(max = 120) String name,
                                   @Size(max = 500) String note) {}

    public record VariationForm(
            @NotBlank @Size(max = 120) String name,
            @Size(max = 500) String note,
            @Weight BigDecimal recommendedWeight,
            @Reps Integer recommendedReps,
            @SetCount Integer recommendedSets) {}

    private final ExerciseLibraryService library;

    public ExerciseLibraryController(ExerciseLibraryService library) {
        this.library = library;
    }

    @PostMapping("/exercises")
    @ResponseStatus(HttpStatus.CREATED)
    IdResponse createExercise(@Valid @RequestBody ExerciseForm form) {
        return new IdResponse(library.createExercise(details(form)));
    }

    @PutMapping("/exercises/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void updateExercise(@PathVariable UUID id, @Valid @RequestBody ExerciseForm form) {
        library.updateExercise(id, details(form));
    }

    @PostMapping("/exercises/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void archiveExercise(@PathVariable UUID id) {
        library.archiveExercise(id);
    }

    @PostMapping("/variations")
    @ResponseStatus(HttpStatus.CREATED)
    IdResponse createVariation(@Valid @RequestBody NewVariationForm form) {
        return new IdResponse(library.createVariation(Ids.required(form.exerciseId()), form.name().trim(),
                Text.clean(form.note())));
    }

    @PutMapping("/variations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void updateVariation(@PathVariable UUID id, @Valid @RequestBody VariationForm form) {
        library.updateVariation(id, new VariationDetails(form.name().trim(), Text.clean(form.note()),
                weight(form.recommendedWeight()), reps(form.recommendedReps()), form.recommendedSets()));
    }

    @PostMapping("/variations/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void archiveVariation(@PathVariable UUID id) {
        library.archiveVariation(id);
    }

    private static ExerciseDetails details(ExerciseForm form) {
        return new ExerciseDetails(form.name().trim(), Text.clean(form.muscleGroup()), Text.clean(form.note()),
                weight(form.recommendedWeight()), reps(form.recommendedReps()), form.recommendedSets());
    }

    private static BigDecimal weight(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private static int reps(Integer value) {
        return value == null ? 10 : value;
    }
}
