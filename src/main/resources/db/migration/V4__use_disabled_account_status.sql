UPDATE users
SET account_status = 'DISABLED'
WHERE account_status = 'DEACTIVATED';

ALTER TABLE users
    DROP CONSTRAINT ck_users_account_status;

ALTER TABLE users
    ADD CONSTRAINT ck_users_account_status CHECK (
        account_status IN ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DISABLED')
    );
