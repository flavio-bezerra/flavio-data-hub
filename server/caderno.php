<?php
declare(strict_types=1);

// Um retrato por evento pequeno. Contatos, códigos e protocolos só na ficha autorizada.
function lerCaderno(PDO $db, int $actor): array {
    exigirAdministrador($db,$actor);
    $rows=$db->query("SELECT i.id,i.label,i.external_invitation_id AS external_id,
        i.responsible_account_id,a.display_name AS responsible_name,i.whatsapp_contacted_at,
        CASE WHEN a.email_verified_at IS NOT NULL AND a.disabled_at IS NULL THEN a.email END AS email,
        i.registration_receipt IS NOT NULL AS has_receipt,i.table_number,i.table_visible,
        i.lodging_intent,i.hotel_name,i.arrival_mode,g.display_name,g.attendance,
        COALESCE(g.arrival_override,i.arrival_mode) AS mode,g.van_leg,g.van_stop,
        EXISTS(SELECT 1 FROM family_communications c WHERE c.group_id=i.id AND c.outcome IN ('reserved','unknown')) AS needs_review
        FROM invitation_groups i LEFT JOIN accounts a ON a.id=i.responsible_account_id
        LEFT JOIN guests g ON g.invitation_group_id=i.id WHERE i.revoked_at IS NULL ORDER BY i.id,g.id");
    $groups=[];
    foreach($rows as $row){
        $id=(int)$row['id'];
        if(!isset($groups[$id])){
            $group=array_intersect_key($row,array_flip(['id','label','external_id','responsible_account_id','responsible_name','table_number','hotel_name','lodging_intent','arrival_mode']));
            foreach(['has_receipt','table_visible','needs_review'] as $key)$group[$key]=(bool)$row[$key];
            $group['has_email']=(bool)filter_var($row['email'],FILTER_VALIDATE_EMAIL);
            $group['whatsapp_contacted_at']=$row['whatsapp_contacted_at']===null?null:str_replace(' ','T',$row['whatsapp_contacted_at']).'Z';
            $groups[$id]=$group+['people'=>[]];
        }
        if($row['attendance']!==null)$groups[$id]['people'][]=array_intersect_key($row,array_flip(['display_name','attendance','mode','van_leg','van_stop']));
    }
    return ['ok'=>true,'groups'=>array_values($groups)];
}

function historicoDaFamilia(PDO $db,int $actor,int $id): array {
    exigirAdministrador($db,$actor);
    $q=$db->prepare("SELECT kind,outcome,dispatch_id,created_at FROM family_communications WHERE group_id=?
        UNION ALL SELECT action,'recorded',NULL,created_at FROM audit_events WHERE entity_type='invitation_group' AND entity_id=?
        AND action IN ('claim_invitation','confirm_registration','admin_transfer','admin_rotate','update_table','admin_guest_add','admin_guest_remove','admin_guest_rename')
        ORDER BY created_at DESC");
    $q->execute([$id,$id]);
    $events=$q->fetchAll(PDO::FETCH_ASSOC);
    foreach($events as &$event)$event['created_at']=str_replace(' ','T',$event['created_at']).'Z';
    return $events;
}

function alterarMesasEmLote(PDO $db,int $actor,array $body): array {
    exigirAdministrador($db,$actor);
    $rows=$body['families']??null;
    $table=$body['table_number']??null;
    $show=$body['table_visible']??null;
    if(!is_array($rows)||!array_is_list($rows)||!$rows||count($rows)>250||!array_key_exists('table_number',$body)||
        ($table!==null&&(!is_int($table)||$table<1||$table>999))||!is_bool($show)||($show&&$table===null))throw new FalhaDeAcesso(422,'Revise a mesa e a seleção (até 250 famílias).');
    $expected=[];
    foreach($rows as $f){
        $id=$f['id']??null;
        if(!is_int($id)||$id<1||isset($expected[$id])||!array_key_exists('number',$f)||!is_bool($f['visible']??null))throw new FalhaDeAcesso(422,'Seleção inválida.');
        $expected[$id]=$f;
    }
    ksort($expected);
    $db->beginTransaction();
    try{
        $lock=$db->prepare('SELECT table_number,table_visible FROM invitation_groups WHERE id=? AND revoked_at IS NULL FOR UPDATE');
        $save=$db->prepare('UPDATE invitation_groups SET table_number=?, table_visible=? WHERE id=?');
        $audit=$db->prepare("INSERT INTO audit_events(actor_account_id,action,entity_type,entity_id) VALUES (?,'update_table','invitation_group',?)");
        foreach($expected as $id=>$f){
            $lock->execute([$id]);$row=$lock->fetch();
            if(!$row||($row['table_number']===null?null:(int)$row['table_number'])!==$f['number']||(bool)$row['table_visible']!==$f['visible'])throw new FalhaDeAcesso(409,'Mesas alteradas. Atualize a lista e revise novamente.');
            $save->execute([$table,(int)$show,$id]);$audit->execute([$actor,$id]);
        }
        $db->commit();return ['ok'=>true];
    }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
}
