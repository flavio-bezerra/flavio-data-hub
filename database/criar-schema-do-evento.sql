-- ============================================================
-- Cria o schema inicial do portal (migracoes 001-011), sem convidados.
--
-- USO SEGURO:
-- 1. Confirme que DATABASE() e exatamente o banco configurado em
--    /home2/hg8dcc78/casamento-private/database.php.
-- 2. Faça backup antes de executar.
-- 3. Execute apenas se o verificador indicar que as tabelas do portal estao
--    ausentes. Este script nao apaga tabelas nem dados existentes.
--
-- CREATE TABLE IF NOT EXISTS e INSERT IGNORE permitem repeticao quando as
-- tabelas ja possuem exatamente este schema. Eles NAO atualizam uma tabela
-- existente com colunas antigas; se houver instalacao parcial, pare e planeje
-- ALTERs especificos em vez de confiar no IF NOT EXISTS.
-- ============================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- 001 — presença, autenticação e administração
CREATE TABLE IF NOT EXISTS accounts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    display_name VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NULL,
    google_subject VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL,
    email_verified_at DATETIME NULL,
    session_version INT UNSIGNED NOT NULL DEFAULT 0,
    disabled_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY accounts_email_unique (email),
    UNIQUE KEY accounts_google_subject_unique (google_subject)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS administrators (
    account_id BIGINT UNSIGNED PRIMARY KEY,
    can_manage_administrators BOOLEAN NOT NULL DEFAULT FALSE,
    can_read_food_data BOOLEAN NOT NULL DEFAULT FALSE,
    granted_by BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id),
    FOREIGN KEY (granted_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS invitation_groups (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    label VARCHAR(160) NOT NULL,
    invitation_token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    responsible_account_id BIGINT UNSIGNED NULL,
    claimed_at DATETIME NULL,
    revoked_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    external_invitation_id VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NULL,
    import_fingerprint CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
    contact_phone VARCHAR(16) NULL,
    registration_receipt CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NULL,
    registration_confirmed_at DATETIME NULL,
    lodging_intent ENUM('undecided','no','yes') NOT NULL DEFAULT 'undecided',
    hotel_name VARCHAR(160) NULL,
    arrival_mode ENUM('undecided','car','app','van') NOT NULL DEFAULT 'undecided',
    table_number SMALLINT UNSIGNED NULL,
    table_visible BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_contacted_at DATETIME NULL,
    UNIQUE KEY invitation_token_hash_unique (invitation_token_hash),
    UNIQUE KEY invitation_external_unique (external_invitation_id),
    UNIQUE KEY invitation_receipt_unique (registration_receipt),
    INDEX idx_invitation_table (table_number),
    FOREIGN KEY (responsible_account_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS guests (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    invitation_group_id BIGINT UNSIGNED NOT NULL,
    display_name VARCHAR(160) NOT NULL,
    is_minor BOOLEAN NOT NULL DEFAULT FALSE,
    attendance ENUM('pending', 'yes', 'no') NOT NULL DEFAULT 'pending',
    revision INT UNSIGNED NOT NULL DEFAULT 0,
    updated_by BIGINT UNSIGNED NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    contact_phone VARCHAR(16) NULL,
    arrival_override ENUM('undecided','car','app','van') NULL,
    van_stop ENUM('hotel1','hotel2') NULL,
    van_leg ENUM('out','back','both') NULL,
    FOREIGN KEY (invitation_group_id) REFERENCES invitation_groups(id),
    FOREIGN KEY (updated_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS account_action_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    account_id BIGINT UNSIGNED NOT NULL,
    purpose ENUM('verify_email', 'reset_password') NOT NULL,
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    expires_at DATETIME NOT NULL,
    consumed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY account_action_token_unique (token_hash),
    FOREIGN KEY (account_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS food_authorizations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    guest_id BIGINT UNSIGNED NOT NULL,
    requested_by BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    purpose_version VARCHAR(40) NOT NULL,
    expires_at DATETIME NOT NULL,
    authorized_at DATETIME NULL,
    guardian_account_id BIGINT UNSIGNED NULL,
    withdrawn_at DATETIME NULL,
    consumed_at DATETIME NULL,
    UNIQUE KEY food_authorization_token_unique (token_hash),
    FOREIGN KEY (guest_id) REFERENCES guests(id),
    FOREIGN KEY (requested_by) REFERENCES accounts(id),
    FOREIGN KEY (guardian_account_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS guest_food_information (
    guest_id BIGINT UNSIGNED PRIMARY KEY,
    authorization_id BIGINT UNSIGNED NOT NULL,
    encrypted_payload MEDIUMBLOB NOT NULL,
    updated_by BIGINT UNSIGNED NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    delete_after DATETIME NOT NULL,
    FOREIGN KEY (guest_id) REFERENCES guests(id),
    FOREIGN KEY (authorization_id) REFERENCES food_authorizations(id),
    FOREIGN KEY (updated_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS event_settings (
    id TINYINT UNSIGNED PRIMARY KEY,
    event_at DATETIME NOT NULL,
    response_deadline DATETIME NULL,
    food_retention_days SMALLINT UNSIGNED NOT NULL DEFAULT 30,
    site_phase VARCHAR(24) NOT NULL DEFAULT 'save_date',
    phase_revision INT UNSIGNED NOT NULL DEFAULT 0,
    revision INT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS audit_events (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    actor_account_id BIGINT UNSIGNED NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(40) NOT NULL,
    entity_id BIGINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (actor_account_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS access_rate_limits (
    bucket_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    window_id BIGINT UNSIGNED NOT NULL,
    attempts INT UNSIGNED NOT NULL DEFAULT 0,
    PRIMARY KEY (bucket_hash, window_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 002 — contexto do evento e assistente
CREATE TABLE IF NOT EXISTS assistant_memory_versions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    behavior_text TEXT NOT NULL,
    knowledge_text TEXT NOT NULL,
    examples_text TEXT NOT NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS assistant_publication (
    id TINYINT UNSIGNED PRIMARY KEY,
    memory_version_id BIGINT UNSIGNED NULL,
    revision INT UNSIGNED NOT NULL DEFAULT 0,
    published_by BIGINT UNSIGNED NULL,
    published_at DATETIME NULL,
    FOREIGN KEY (memory_version_id) REFERENCES assistant_memory_versions(id),
    FOREIGN KEY (published_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS event_logistics_versions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    topic ENUM('event','hotel','van','table') NOT NULL,
    title VARCHAR(160) NOT NULL,
    details_text TEXT NOT NULL,
    link_url VARCHAR(1000) NULL,
    invitation_group_id BIGINT UNSIGNED NULL,
    guest_id BIGINT UNSIGNED NULL,
    published_at DATETIME NULL,
    created_by BIGINT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invitation_group_id) REFERENCES invitation_groups(id),
    FOREIGN KEY (guest_id) REFERENCES guests(id),
    FOREIGN KEY (created_by) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS assistant_account_usage (
    account_id BIGINT UNSIGNED NOT NULL,
    window_id BIGINT UNSIGNED NOT NULL,
    attempts INT UNSIGNED NOT NULL,
    PRIMARY KEY (account_id, window_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 003 — sessões e ponte
CREATE TABLE IF NOT EXISTS web_access_sessions (
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    account_id BIGINT UNSIGNED NULL,
    account_session_version INT UNSIGNED NULL,
    csrf_token CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    google_nonce CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME NULL,
    FOREIGN KEY (account_id) REFERENCES accounts(id),
    INDEX sessions_account (account_id),
    INDEX sessions_expiration (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 004 — importação de convites
CREATE TABLE IF NOT EXISTS invitation_import_stage (
    row_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_convite VARCHAR(80) NOT NULL,
    grupo_familia VARCHAR(160) NOT NULL,
    nome VARCHAR(160) NOT NULL,
    id_pessoa VARCHAR(80) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 005 — comunicados por e-mail
CREATE TABLE IF NOT EXISTS event_email_dispatches (
    dispatch_id CHAR(36) CHARACTER SET ascii PRIMARY KEY,
    actor_account_id BIGINT UNSIGNED NOT NULL,
    recipient_count SMALLINT UNSIGNED NOT NULL,
    state ENUM('reserved','completed','partial') NOT NULL DEFAULT 'reserved',
    accepted_count SMALLINT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (actor_account_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sementes tecnicas; nao insere contas, convidados ou dados pessoais.
CREATE TABLE IF NOT EXISTS family_communications (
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

INSERT IGNORE INTO event_settings (id, event_at, response_deadline, food_retention_days)
VALUES (1, '2027-10-10 16:30:00', NULL, 30);

INSERT IGNORE INTO assistant_publication (id)
VALUES (1);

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

-- 011 · Lista privada da organização
CREATE TABLE IF NOT EXISTS event_tasks (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(120) NOT NULL, owner_id BIGINT UNSIGNED NULL, due_on DATE NULL,
 state VARCHAR(16) NOT NULL DEFAULT 'open', notes VARCHAR(1000) NOT NULL DEFAULT '',
 revision INT UNSIGNED NOT NULL DEFAULT 0,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 KEY tasks_state_due(state,due_on), FOREIGN KEY(owner_id) REFERENCES accounts(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO event_tasks(id,title,state) VALUES
 (1,'Definir o custeio das vans pelo casal','done'),
 (2,'Confirmar horários, pontos de encontro e lotação das vans','open'),
 (3,'Definir quem poderá usar as vans','open'),
 (4,'Validar a entrada do espaço no mapa','open'),
 (5,'Definir orientações sobre crianças e acompanhantes','open'),
 (6,'Confirmar o horário de encerramento','open'),
 (7,'Conferir links de reserva dos dois hotéis','open'),
 (8,'Conferir o guia antes de avisar as famílias','open'),
 (9,'Organizar o álbum após a festa','open');

SELECT 'Schema inicial criado/verificado. Rode verificar-migracoes-producao.sql antes do deploy.' AS status;
