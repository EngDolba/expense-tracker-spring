package com.dolbaia.ledger.common;

import java.util.UUID;

/** {"id": ...}: what a create returns when the client only needs the new record's id. */
public record IdResponse(UUID id) {}
