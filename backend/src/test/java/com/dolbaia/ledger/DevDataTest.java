package com.dolbaia.ledger;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import jakarta.validation.Validation;
import jakarta.validation.Validator;

import tools.jackson.databind.json.JsonMapper;

import org.junit.jupiter.api.Test;

import com.dolbaia.ledger.DevData.BudgetLimit;
import com.dolbaia.ledger.DevData.Code;
import com.dolbaia.ledger.DevData.Finance;
import com.dolbaia.ledger.DevData.Fitness;
import com.dolbaia.ledger.DevData.Plan;
import com.dolbaia.ledger.DevData.Session;
import com.dolbaia.ledger.DevData.Slot;
import com.dolbaia.ledger.budget.BudgetController.BudgetForm;
import com.dolbaia.ledger.category.CategoryController.CategoryForm;
import com.dolbaia.ledger.fitness.ExerciseLibraryController.ExerciseForm;
import com.dolbaia.ledger.fitness.WorkoutPlanController.DayForm;
import com.dolbaia.ledger.fitness.WorkoutPlanController.PlanForm;
import com.dolbaia.ledger.fitness.WorkoutPlanController.SlotForm;

/** The dev server's starting data would be accepted by the API as it stands. */
class DevDataTest {

    final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();
    final Fitness fitness = DevData.readFitness(JsonMapper.builder().build());

    @Test
    void everyExerciseIsAValidLibraryEntryWithAUniqueName() {
        assertThat(fitness.exercises()).isNotEmpty();
        for (ExerciseForm exercise : fitness.exercises()) {
            assertThat(validator.validate(exercise)).as(exercise.name()).isEmpty();
            assertThat(exercise.recommendedReps()).as(exercise.name()).isNotNull();
        }
        assertThat(fitness.exercises().stream().map(ExerciseForm::name).distinct())
                .hasSameSizeAs(fitness.exercises());
    }

    @Test
    void everySlotNamesALibraryExerciseAndPassesThePlanForms() {
        Set<String> library = fitness.exercises().stream().map(ExerciseForm::name).collect(Collectors.toSet());
        assertThat(fitness.plans()).isNotEmpty();
        for (Plan plan : fitness.plans()) {
            assertThat(validator.validate(new PlanForm(plan.name(), plan.description()))).as(plan.name()).isEmpty();
            for (Session session : plan.sessions()) {
                assertThat(validator.validate(new DayForm("plan", session.name()))).as(session.name()).isEmpty();
                assertThat(session.exercises()).as(session.name()).isNotEmpty();
                assertThat(session.exercises().getFirst().superset())
                        .as("the first exercise of %s has nothing above it to pair with", session.name()).isFalse();
                for (Slot slot : session.exercises()) {
                    assertThat(library).as(session.name()).contains(slot.exercise());
                    assertThat(validator.validate(new SlotForm("day", "exercise", slot.sets(), slot.note(),
                            slot.supersetWithPrevious()))).as(slot.exercise()).isEmpty();
                }
            }
        }
    }

    final Finance finance = DevData.readFinance(JsonMapper.builder().build());

    @Test
    void everyCodeIsUniqueAndNamesAValidCategoryPath() {
        assertThat(finance.categories()).isNotEmpty();
        for (Code code : finance.categories()) {
            assertThat(code.code()).isNotBlank();
            assertThat(code.path()).as(code.code()).isNotEmpty();
            for (String name : code.path()) {
                assertThat(validator.validate(new CategoryForm(name, null))).as(code.code()).isEmpty();
            }
        }
        assertThat(finance.categories().stream().map(Code::code).distinct()).hasSameSizeAs(finance.categories());
    }

    @Test
    void everyBudgetIsValidAndOnACategoryTheCodesCreate() {
        Set<List<String>> paths = finance.categories().stream()
                .flatMap(code -> IntStream.rangeClosed(1, code.path().size()).mapToObj(n -> code.path().subList(0, n)))
                .collect(Collectors.toSet());
        for (BudgetLimit budget : finance.budgets()) {
            assertThat(validator.validate(new BudgetForm(null, budget.monthlyAmount()))).as(budget.path().toString())
                    .isEmpty();
            if (!budget.path().isEmpty()) assertThat(paths).contains(budget.path());
        }
        assertThat(finance.budgets().stream().map(BudgetLimit::path).distinct()).hasSameSizeAs(finance.budgets());
    }
}
