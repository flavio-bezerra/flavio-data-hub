-- Somente após 006, backup e ensaio isolado. DDL MySQL não é transacional.
-- Um ponto por passageiro (embarque na ida / desembarque na volta).
ALTER TABLE guests
    ADD COLUMN van_stop ENUM('hotel1','hotel2') NULL,
    ADD COLUMN van_leg ENUM('out','back','both') NULL;

CREATE TABLE family_communications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    group_id BIGINT UNSIGNED NOT NULL,
    actor_id BIGINT UNSIGNED NOT NULL,
    kind VARCHAR(32) NOT NULL,
    outcome ENUM('recorded','undone','reserved','accepted','unknown','not_attempted') NOT NULL,
    dispatch_id CHAR(36) CHARACTER SET ascii NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY family_dispatch (dispatch_id,group_id),
    KEY family_timeline (group_id,id),
    FOREIGN KEY (group_id) REFERENCES invitation_groups(id),
    FOREIGN KEY (actor_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
