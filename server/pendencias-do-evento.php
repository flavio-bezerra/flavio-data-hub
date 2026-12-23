<?php
declare(strict_types=1);

function pendenciasDoEvento(PDO $db, int $actor, array $body): array {
    exigirAdministrador($db, $actor);
    $op = $body['op'] ?? 'list';
    if ($op === 'list') {
        $tasks = $db->query('SELECT id,title,owner_id,due_on,state,notes,revision FROM event_tasks ORDER BY id')->fetchAll();
        $admins = $db->query('SELECT a.id,a.display_name AS name FROM administrators m JOIN accounts a ON a.id=m.account_id ORDER BY a.display_name,a.id')->fetchAll();
        return ['ok'=>true, 'tasks'=>$tasks, 'admins'=>$admins];
    }
    $id = $body['id'] ?? null;
    $revision = $body['revision'] ?? null;
    $owner = $body['owner_id'] ?? null;
    $due = $body['due_on'] ?? null;
    $state = $body['state'] ?? '';
    $title = is_string($body['title'] ?? null) ? trim($body['title']) : '';
    $notes = $body['notes'] ?? null;
    $day = is_string($due) && preg_match('/^\d{4}-\d\d-\d\d$/D',$due) ? DateTimeImmutable::createFromFormat('!Y-m-d',$due) : false;
    if (!in_array($op,['create','update'],true) || $title === '' || mb_strlen($title)>120 || !is_string($notes) || mb_strlen($notes)>1000 ||
        !in_array($state,['open','doing','done','archived'],true) || !array_key_exists('owner_id',$body) || !array_key_exists('due_on',$body) ||
        ($owner!==null && (!is_int($owner)||$owner<1)) || ($due!==null && (!$day || $day->format('Y-m-d')!==$due || $due<'1000-01-01')) ||
        ($op==='update' && (!is_int($id)||$id<1||!is_int($revision)||$revision<0))) {
        throw new FalhaDeAcesso(422,'Confira título, responsável, prazo e situação.');
    }
    $db->beginTransaction();
    try {
        if ($owner!==null) {
            $check=$db->prepare('SELECT account_id FROM administrators WHERE account_id=? FOR UPDATE');
            $check->execute([$owner]);
            if (!$check->fetchColumn()) throw new FalhaDeAcesso(422,'Escolha alguém da administração atual.');
        }
        $values=[$title,$owner,$due,$state,trim($notes)];
        if ($op==='create') {
            $db->prepare('INSERT INTO event_tasks(title,owner_id,due_on,state,notes) VALUES (?,?,?,?,?)')->execute($values);
            $id=(int)$db->lastInsertId();
        } else {
            $stmt=$db->prepare('UPDATE event_tasks SET title=?,owner_id=?,due_on=?,state=?,notes=?,revision=revision+1 WHERE id=? AND revision=?');
            $stmt->execute([...$values,$id,$revision]);
            if (!$stmt->rowCount()) throw new FalhaDeAcesso(409,'A tarefa mudou. Recarregue a lista e compare antes de editar novamente.');
        }
        $db->prepare("INSERT INTO audit_events(actor_account_id,action,entity_type,entity_id) VALUES (?,?,'event_tasks',?)")->execute([$actor,'task_'.$op,$id]);
        $db->commit();
        return ['ok'=>true, 'id'=>$id];
    } catch(Throwable $error) {
        if($db->inTransaction()) $db->rollBack();
        throw $error;
    }
}
