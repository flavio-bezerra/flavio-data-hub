<?php
declare(strict_types=1);

// Fase editorial. Não participa da autorização, dos prazos nem dos disparos.
function administrarFaseDoCasamento(PDO $db, int $actor, array $body): array {
    exigirAdministrador($db, $actor);
    if ($body['action'] === 'admin_phase_read') {
        $row = $db->query('SELECT site_phase,phase_revision FROM event_settings WHERE id=1')->fetch();
        if (!$row) throw new FalhaDeAcesso(503, 'Configuração indisponível.');
        return ['ok'=>true, 'phase'=>$row['site_phase'], 'revision'=>(int)$row['phase_revision']];
    }
    $phase = $body['phase'] ?? null;
    $revision = $body['revision'] ?? null;
    if ($body['action'] !== 'admin_phase_update' || ($body['confirm'] ?? null) !== true ||
        !in_array($phase, ['save_date','invitations','planning','final','today','thanks'], true) || !is_int($revision) || $revision < 0) {
        throw new FalhaDeAcesso(422, 'Confira a fase e confirme a prévia.');
    }
    $db->beginTransaction();
    try {
        $update = $db->prepare('UPDATE event_settings SET site_phase=?,phase_revision=phase_revision+1 WHERE id=1 AND phase_revision=? AND site_phase<>?');
        $update->execute([$phase, $revision, $phase]);
        if ($update->rowCount() !== 1) throw new FalhaDeAcesso(409, 'A fase mudou. Recarregue a prévia.');
        $db->prepare("INSERT INTO audit_events(actor_account_id,action,entity_type,entity_id) VALUES (?,?,'event_settings',1)")->execute([$actor,'site_phase_'.$phase]);
        $db->commit();
        return ['ok'=>true, 'phase'=>$phase, 'revision'=>$revision+1];
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        throw $error;
    }
}
