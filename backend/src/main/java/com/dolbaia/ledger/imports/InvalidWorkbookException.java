package com.dolbaia.ledger.imports;

import org.springframework.http.HttpStatus;

import com.dolbaia.ledger.common.ApiException;

/** A workbook that cannot be imported: 400 invalid_workbook, with a message shown to the user. */
public class InvalidWorkbookException extends ApiException {

    public InvalidWorkbookException(String message) {
        super(HttpStatus.BAD_REQUEST, "invalid_workbook", message);
    }
}
