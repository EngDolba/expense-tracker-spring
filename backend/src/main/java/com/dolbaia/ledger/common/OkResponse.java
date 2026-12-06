package com.dolbaia.ledger.common;

/** {"ok": true}: an update that has nothing else to report. */
public record OkResponse(boolean ok) {

    public static final OkResponse OK = new OkResponse(true);
}
