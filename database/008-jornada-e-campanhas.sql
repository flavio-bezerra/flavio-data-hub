-- Aplicar em instalação existente após 007 e backup. Para instalação nova usar o consolidado.
CREATE TABLE IF NOT EXISTS invitation_contacts (
 group_id BIGINT UNSIGNED PRIMARY KEY, recipient VARCHAR(160) NOT NULL, phone VARCHAR(16) NOT NULL,
 revision INT UNSIGNED NOT NULL DEFAULT 1, FOREIGN KEY(group_id) REFERENCES invitation_groups(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS invitation_resume (
 account_id BIGINT UNSIGNED PRIMARY KEY, invite_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 expires_at DATETIME NOT NULL, FOREIGN KEY(account_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS event_campaigns (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, author_id BIGINT UNSIGNED NOT NULL,
 audience VARCHAR(32) NOT NULL, subject VARCHAR(140) NOT NULL, message TEXT NOT NULL,
 due_at DATETIME NOT NULL, state ENUM('draft','approved','paused','closed') NOT NULL DEFAULT 'draft',
 approved_by BIGINT UNSIGNED NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(author_id) REFERENCES accounts(id), FOREIGN KEY(approved_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS event_outbox (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, campaign_id BIGINT UNSIGNED NULL,
 group_id BIGINT UNSIGNED NOT NULL, owner_id BIGINT UNSIGNED NOT NULL, actor_id BIGINT UNSIGNED NOT NULL,
 category VARCHAR(32) NOT NULL, event_key VARCHAR(100) CHARACTER SET ascii NOT NULL,
 state ENUM('queued','reserved','accepted','unknown','skipped') NOT NULL DEFAULT 'queued',
 dispatch_id CHAR(36) CHARACTER SET ascii NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 attempted_at DATETIME NULL, UNIQUE KEY once_per_family(group_id,event_key), UNIQUE KEY event_attempt(dispatch_id),
 KEY pending_events(state,id), FOREIGN KEY(campaign_id) REFERENCES event_campaigns(id),
 FOREIGN KEY(group_id) REFERENCES invitation_groups(id), FOREIGN KEY(owner_id) REFERENCES accounts(id), FOREIGN KEY(actor_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS event_trips (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, leg ENUM('out','back') NOT NULL, stop_code ENUM('hotel1','hotel2') NOT NULL,
 starts_at DATETIME NOT NULL, seats SMALLINT UNSIGNED NOT NULL, published BOOLEAN DEFAULT FALSE NOT NULL,
 UNIQUE KEY unique_trip(leg,stop_code,starts_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS event_passengers (
 guest_id BIGINT UNSIGNED NOT NULL, leg ENUM('out','back') NOT NULL, trip_id BIGINT UNSIGNED NOT NULL,
 PRIMARY KEY(guest_id,leg), FOREIGN KEY(trip_id) REFERENCES event_trips(id), FOREIGN KEY(guest_id) REFERENCES guests(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS event_arrivals (
 guest_id BIGINT UNSIGNED PRIMARY KEY, checked_by BIGINT UNSIGNED NOT NULL, checked_at DATETIME NOT NULL,
 FOREIGN KEY(guest_id) REFERENCES guests(id), FOREIGN KEY(checked_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
