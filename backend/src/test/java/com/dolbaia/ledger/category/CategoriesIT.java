package com.dolbaia.ledger.category;

import static com.dolbaia.ledger.support.Api.body;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import com.dolbaia.ledger.support.Api;
import com.dolbaia.ledger.support.DatabaseTest;

class CategoriesIT extends DatabaseTest {

    @Test
    void newCategoriesGoLastAmongTheirSiblings() throws Exception {
        Api api = api();
        String food = api.create("/api/categories", body("name", "Food"), "$.id");
        api.post("/api/categories", body("name", "Travel")).andExpect(jsonPath("$.order").value(1));
        api.post("/api/categories", body("name", "Dining", "parentId", food))
                .andExpect(jsonPath("$.order").value(0))
                .andExpect(jsonPath("$.parentId").value(food));
    }

    @Test
    void renamesAndMovesButNeverIntoADescendant() throws Exception {
        Api api = api();
        String food = api.create("/api/categories", body("name", "Food"), "$.id");
        String dining = api.create("/api/categories", body("name", "Dining", "parentId", food), "$.id");
        String lunch = api.create("/api/categories", body("name", "Lunch", "parentId", dining), "$.id");

        api.put("/api/categories/" + food, body("name", "Food", "parentId", lunch))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("category_cycle"));
        api.put("/api/categories/" + lunch, body("name", "Lunches", "parentId", ""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Lunches"))
                .andExpect(jsonPath("$.parentId").doesNotExist());
    }

    // A category's code is built from its position among its siblings, so a
    // position is never given out twice under one parent.
    @Test
    void aMovedCategoryTakesTheNextPositionAndItsOldOneIsNeverReused() throws Exception {
        Api api = api();
        String food = api.create("/api/categories", body("name", "Food"), "$.id");
        String home = api.create("/api/categories", body("name", "Home"), "$.id");
        api.post("/api/categories", body("name", "Lunch", "parentId", food));
        String snacks = api.create("/api/categories", body("name", "Snacks", "parentId", food), "$.id");
        api.post("/api/categories", body("name", "Market", "parentId", food));
        api.post("/api/categories", body("name", "Rent", "parentId", home));

        api.put("/api/categories/" + snacks, body("name", "Snacks", "parentId", home))
                .andExpect(jsonPath("$.order").value(1));
        api.post("/api/categories", body("name", "Dinner", "parentId", food)).andExpect(jsonPath("$.order").value(3));
        api.put("/api/categories/" + snacks, body("name", "Treats", "parentId", home))
                .andExpect(jsonPath("$.order").value(1));
    }

    @Test
    void aLevelHoldsAtMostNinetyNineCategories() throws Exception {
        Api api = api();
        for (int i = 0; i < 99; i++) jdbc.update("insert into category (id, name, sort_order) values (gen_random_uuid(), ?, ?)", "C" + i, i);
        api.post("/api/categories", body("name", "One too many"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("category_level_full"));
    }

    @Test
    void archivedCategoriesLeaveThePickers() throws Exception {
        Api api = api();
        String old = api.create("/api/categories", body("name", "Old"), "$.id");
        api.post("/api/categories/" + old + "/archive").andExpect(status().isNoContent());

        api.get("/api/categories")
                .andExpect(jsonPath("$.categories", hasSize(0)))
                .andExpect(jsonPath("$.codes").doesNotExist());
    }

    @Test
    void duplicateSiblingNamesConflict() throws Exception {
        Api api = api();
        String food = api.create("/api/categories", body("name", "Food"), "$.id");
        api.post("/api/categories", body("name", "Dining", "parentId", food)).andExpect(status().isCreated());
        api.post("/api/categories", body("name", "Dining", "parentId", food))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("conflict"));
    }
}
