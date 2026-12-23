-- Banco existente após 009 e backup. Aplicar uma única vez. Não altera prazo nem libera mesas/viagens.
ALTER TABLE event_settings
    ADD COLUMN site_phase VARCHAR(24) NOT NULL DEFAULT 'save_date',
    ADD COLUMN phase_revision INT UNSIGNED NOT NULL DEFAULT 0;
