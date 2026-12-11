package com.dolbaia.ledger.category;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.common.ApiException;

@Service
public class CategoryService {

    /** The categories page. Codes are not stored: the app builds them from each category's position. */
    public record CategoriesPage(List<CategoryView> categories) {}

    private final CategoryRepository categories;

    public CategoryService(CategoryRepository categories) {
        this.categories = categories;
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
        return new CategoriesPage(active());
    }

    @Transactional
    public CategoryView create(String name, UUID parentId) {
        Category parent = findOptional(parentId);
        return CategoryView.of(categories.save(new Category(name, parent, categories.nextPosition(parentId))));
    }

    /**
     * Renames and/or moves a category; it may not move under itself or its own
     * descendants. A moved category goes last under its new parent.
     */
    @Transactional
    public CategoryView update(UUID id, String name, UUID parentId) {
        Category category = categories.require(id);
        List<CategoryTree.Node> all = categories.findAll().stream().map(c -> CategoryView.of(c).node()).toList();
        if (!CategoryTree.canMove(all, id, parentId)) {
            throw ApiException.badRequest("category_cycle",
                    "A category cannot be moved inside its own descendant.");
        }
        category.setName(name);
        if (!Objects.equals(category.getParentId(), parentId)) {
            category.setSortOrder(categories.nextPosition(parentId));
            category.setParent(findOptional(parentId));
        }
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
                    categories.saveAndFlush(new Category(name, parent, categories.nextPosition(parentId))));
        }
        return current;
    }
}
