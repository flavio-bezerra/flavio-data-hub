-- Após 010, com backup. Instalação nova usa apenas o consolidado.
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
