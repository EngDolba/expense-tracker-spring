package com.dolbaia.ledger.category;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface CategoryRepository extends LedgerRepository<Category> {

    @Query("select c from Category c where c.archived = false order by c.sortOrder, c.name")
    List<Category> findActive();

    @Query("select c from Category c order by c.sortOrder, c.name")
    List<Category> findAllOrdered();

    long countByParentIsNull();

    long countByParent_Id(UUID parentId);

    Optional<Category> findFirstByParentIsNullAndNameOrderByCreatedAt(String name);

    Optional<Category> findFirstByParent_IdAndNameOrderByCreatedAt(UUID parentId, String name);

    /** How many categories share this parent (null: the roots); a new one goes last. */
    default long countSiblings(UUID parentId) {
        return parentId == null ? countByParentIsNull() : countByParent_Id(parentId);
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
