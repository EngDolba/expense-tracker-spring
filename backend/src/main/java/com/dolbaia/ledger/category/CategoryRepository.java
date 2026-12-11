package com.dolbaia.ledger.category;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.ApiException;
import com.dolbaia.ledger.common.LedgerRepository;

public interface CategoryRepository extends LedgerRepository<Category> {

    @Query("select c from Category c where c.archived = false order by c.sortOrder, c.name")
    List<Category> findActive();

    @Query("select c from Category c order by c.sortOrder, c.name")
    List<Category> findAllOrdered();

    @Query("select max(c.sortOrder) from Category c where c.parent is null")
    Integer maxRootPosition();

    @Query("select max(c.sortOrder) from Category c where c.parent.id = :parentId")
    Integer maxChildPosition(UUID parentId);

    Optional<Category> findFirstByParentIsNullAndNameOrderByCreatedAt(String name);

    Optional<Category> findFirstByParent_IdAndNameOrderByCreatedAt(UUID parentId, String name);

    /**
     * The position a new or moved category takes under this parent (null: the
     * roots): after every sibling, archived or moved away ones included, so a
     * position, and the code built from it, is never given out twice.
     */
    default int nextPosition(UUID parentId) {
        Integer last = parentId == null ? maxRootPosition() : maxChildPosition(parentId);
        int next = last == null ? 0 : last + 1;
        if (next >= Category.MAX_SIBLINGS) {
            throw ApiException.badRequest("category_level_full",
                    "A level holds at most " + Category.MAX_SIBLINGS + " categories: its codes have two digits.");
        }
        return next;
    }

    default Optional<Category> findChild(UUID parentId, String name) {
        return parentId == null
                ? findFirstByParentIsNullAndNameOrderByCreatedAt(name)
                : findFirstByParent_IdAndNameOrderByCreatedAt(parentId, name);
    }

    default Category require(UUID id) {
        return require(id, "category_not_found", "The category no longer exists.");
    }
}
