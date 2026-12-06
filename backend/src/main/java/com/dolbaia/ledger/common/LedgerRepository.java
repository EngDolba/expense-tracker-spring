package com.dolbaia.ledger.common;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.NoRepositoryBean;

/**
 * A repository keyed by UUID, with the one way the API turns a missing row
 * into a 404. Each repository wraps it in a {@code require(UUID)} that names
 * its table's not-found code and message.
 */
@NoRepositoryBean
public interface LedgerRepository<T> extends JpaRepository<T, UUID> {

    default T require(UUID id, String code, String message) {
        return findById(id).orElseThrow(() -> ApiException.notFound(code, message));
    }
}
