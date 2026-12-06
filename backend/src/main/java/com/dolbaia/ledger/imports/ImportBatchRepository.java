package com.dolbaia.ledger.imports;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ImportBatchRepository extends LedgerRepository<ImportBatch> {

    Optional<ImportBatch> findByFileHash(String fileHash);

    @Query("select b from ImportBatch b order by b.createdAt desc")
    List<ImportBatch> findLatest(Limit limit);

    default ImportBatch require(UUID id) {
        return require(id, "import_not_found", "The import no longer exists.");
    }
}
