-- Logins from a browser the owner signed in from before are limited per
-- device (the ledger-device cookie), so strangers cannot lock the owner out.
ALTER TABLE login_attempt ADD COLUMN device_id UUID;
CREATE INDEX login_attempt_device_idx ON login_attempt (device_id, attempted_at)
    WHERE device_id IS NOT NULL;

-- The retention prune filters on attempted_at alone; without this index it
-- read the whole table.
CREATE INDEX login_attempt_attempted_at_idx ON login_attempt (attempted_at);
