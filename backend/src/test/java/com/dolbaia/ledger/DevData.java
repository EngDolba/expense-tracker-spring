package com.dolbaia.ledger;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import tools.jackson.databind.json.JsonMapper;

import com.dolbaia.ledger.budget.BudgetService;
import com.dolbaia.ledger.category.Category;
import com.dolbaia.ledger.category.CategoryService;
import com.dolbaia.ledger.fitness.ExerciseLibraryController.ExerciseForm;
import com.dolbaia.ledger.fitness.ExerciseLibraryService;
import com.dolbaia.ledger.fitness.ExerciseLibraryService.ExerciseDetails;
import com.dolbaia.ledger.fitness.WorkoutPlanService;
import com.dolbaia.ledger.imports.ImportService;

/**
 * What the dev server's database starts with, since it is a new, empty one on
 * every run:
 * <ul>
 *   <li>{@code dev-data/fitness.json}: the exercise library and training plan,
 *       copied from the live app on 2026-12-08;</li>
 *   <li>{@code dev-data/finance.json}: the category tree of the XLDR
 *       workbook's dictionary sheet, in its order (its old codes are kept
 *       only as a record: the app generates its own), and the food and overall budgets of the
 *       old Power BI report;</li>
 *   <li>{@code backend/local/ledger.xlsm}, if it is there: the owner's own
 *       workbook, every entry of it, imported as the Imports page would. The
 *       folder is git-ignored because the repository is public.</li>
 * </ul>
 * Edit the files to change them; {@code DevDataTest} checks them against the
 * API's own limits.
 */
final class DevData {

    static final String FITNESS = "/dev-data/fitness.json";
    static final String FINANCE = "/dev-data/finance.json";
    /** Relative to {@code backend/}, where the dev server runs. */
    static final Path LOCAL_WORKBOOK = Path.of("local", "ledger.xlsm");

    /** An empty budget path is the overall budget. */
    record Finance(List<Code> categories, List<BudgetLimit> budgets) {}

    record Code(String code, List<String> path) {}

    record BudgetLimit(List<String> path, BigDecimal monthlyAmount) {}

    record Fitness(List<ExerciseForm> exercises, List<Plan> plans) {}

    record Plan(String name, String description, List<Session> sessions) {}

    record Session(String name, List<Slot> exercises) {}

    /** One exercise of a session, by its library name. */
    record Slot(String exercise, int sets, String note, Boolean supersetWithPrevious) {
        boolean superset() {
            return Boolean.TRUE.equals(supersetWithPrevious);
        }
    }

    private DevData() {}

    static Fitness readFitness(JsonMapper json) {
        return read(json, FITNESS, Fitness.class);
    }

    static Finance readFinance(JsonMapper json) {
        return read(json, FINANCE, Finance.class);
    }

    private static <T> T read(JsonMapper json, String resource, Class<T> type) {
        try (InputStream in = DevData.class.getResourceAsStream(resource)) {
            if (in == null) throw new IllegalStateException(resource + " is not on the classpath");
            return json.readValue(in, type);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** Creates each code's category path and maps the code to it, as a workbook import would, then the budgets. */
    static void loadFinance(Finance finance, CategoryService categories, BudgetService budgets) {
        for (Code code : finance.categories()) {
            categories.findOrCreatePath(code.path());
        }
        for (BudgetLimit budget : finance.budgets()) {
            Category category = categories.findOrCreatePath(budget.path());
            budgets.set(category == null ? null : category.getId(), budget.monthlyAmount());
        }
    }

    /**
     * Stages and commits {@code workbook} through the import the Imports page
     * uses, so its entries land on the same categories, matched by name. Null when there is no
     * such file or the database already holds it.
     */
    static ImportService.BatchSummary loadWorkbook(Path workbook, ImportService imports) {
        if (!Files.isRegularFile(workbook)) return null;
        try {
            ImportService.Uploaded uploaded = imports.upload(Files.readAllBytes(workbook),
                    workbook.getFileName().toString());
            return uploaded.duplicate() ? null : imports.commit(uploaded.id());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** Creates the library, then each plan, its sessions and their slots in file order. */
    static void loadFitness(Fitness fitness, ExerciseLibraryService library, WorkoutPlanService plans) {
        Map<String, UUID> exerciseIds = new HashMap<>();
        for (ExerciseForm exercise : fitness.exercises()) {
            exerciseIds.put(exercise.name(), library.createExercise(new ExerciseDetails(exercise.name(),
                    exercise.muscleGroup(), exercise.note(), exercise.recommendedWeight(),
                    exercise.recommendedReps(), exercise.recommendedSets())));
        }
        for (Plan plan : fitness.plans()) {
            UUID planId = plans.createPlan(plan.name(), plan.description());
            for (Session session : plan.sessions()) {
                UUID dayId = plans.createDay(planId, session.name());
                for (Slot slot : session.exercises()) {
                    UUID exerciseId = exerciseIds.get(slot.exercise());
                    if (exerciseId == null) {
                        throw new IllegalStateException(slot.exercise() + " is not in the library of " + FITNESS);
                    }
                    plans.addSlot(dayId, exerciseId, slot.sets(), slot.note(), slot.superset());
                }
            }
        }
    }
}
