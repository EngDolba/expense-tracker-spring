package com.dolbaia.ledger.category;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.common.ApiException;

@Service
public class CategoryService {

    public record CodeView(UUID id, String code, CategoryView category) {}

    public record CategoriesPage(List<CategoryView> categories, List<CodeView> codes) {}

    private final CategoryRepository categories;
    private final CategoryCodeRepository codes;

    public CategoryService(CategoryRepository categories, CategoryCodeRepository codes) {
        this.categories = categories;
        this.codes = codes;
    }

    /** The categories every form picks from: not archived, in tree order. */
    @Transactional(readOnly = true)
    public List<CategoryView> active() {
        return categories.findActive().stream().map(CategoryView::of).toList();
    }

    /** Every category, archived ones too: old entries still point at them. */
    @Transactional(readOnly = true)
    public List<CategoryView> all() {
        return categories.findAllOrdered().stream().map(CategoryView::of).toList();
    }

    @Transactional(readOnly = true)
    public CategoriesPage page() {
        return new CategoriesPage(active(), codes.findAllWithCategory().stream()
                .map(code -> new CodeView(code.getId(), code.getCode(), CategoryView.of(code.getCategory())))
                .toList());
    }

    @Transactional
    public CategoryView create(String name, UUID parentId) {
        Category parent = findOptional(parentId);
        int order = (int) categories.countSiblings(parentId);
        return CategoryView.of(categories.save(new Category(name, parent, order)));
    }

    /** Renames and/or moves a category; it may not move under itself or its own descendants. */
    @Transactional
    public CategoryView update(UUID id, String name, UUID parentId) {
        Category category = categories.require(id);
        List<CategoryTree.Node> all = categories.findAll().stream().map(c -> CategoryView.of(c).node()).toList();
        if (!CategoryTree.canMove(all, id, parentId)) {
            throw ApiException.badRequest("category_cycle",
                    "A category cannot be moved inside its own descendant.");
        }
        category.setName(name);
        category.setParent(findOptional(parentId));
        return CategoryView.of(category);
    }

    @Transactional
    public void archive(UUID id) {
        categories.require(id).setArchived(true);
    }

    /** The category for an optional id, or null. */
    public Category findOptional(UUID id) {
        return id == null ? null : categories.require(id);
    }

    /**
     * The category at {@code path} (names from the root down), creating each
     * missing level at the end of its siblings; null for an empty path.
     */
    @Transactional
    public Category findOrCreatePath(List<String> path) {
        Category current = null;
        for (String name : path) {
            Category parent = current;
            UUID parentId = parent == null ? null : parent.getId();
            current = categories.findChild(parentId, name).orElseGet(() ->
                    categories.saveAndFlush(new Category(name, parent, (int) categories.countSiblings(parentId))));
        }
        return current;
    }

    /** Points a workbook category code at a category, adding the code if it is new. */
    @Transactional
    public void mapCode(String code, Category category) {
        CategoryCode mapping = codes.findByCode(code).orElseGet(() -> new CategoryCode(code, category));
        mapping.setCategory(category);
        codes.save(mapping);
    }
}
