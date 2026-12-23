-- 009: após 008 e backup. O código original só passa pela resposta de emissão.
CREATE TABLE IF NOT EXISTS whatsapp_distribution (
 batch_id CHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 group_id BIGINT UNSIGNED NOT NULL, invitation_ref VARCHAR(82) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 audience VARCHAR(32) NOT NULL, created_by BIGINT UNSIGNED NOT NULL, created_at DATETIME NOT NULL,
 result VARCHAR(20) NOT NULL DEFAULT 'PENDENTE', occurred_at DATETIME NULL, reviewed_by BIGINT UNSIGNED NULL,
 open_group BIGINT UNSIGNED NULL,
 PRIMARY KEY(batch_id,group_id), UNIQUE KEY wa_reference(batch_id,invitation_ref), UNIQUE KEY wa_open(open_group),
 KEY wa_group(group_id,created_at), FOREIGN KEY(group_id) REFERENCES invitation_groups(id),
 FOREIGN KEY(created_by) REFERENCES accounts(id), FOREIGN KEY(reviewed_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
