<?php
declare(strict_types=1);

// Executada dentro da mesma transação do evento de domínio. Nunca chama o SMTP.
function eventoDoConvite(PDO $db,int $group,int $actor,string $category,?string $protocol=null):void {
    $q=$db->prepare('SELECT responsible_account_id FROM invitation_groups WHERE id=? AND revoked_at IS NULL');
    $q->execute([$group]);$owner=$q->fetchColumn();if(!$owner)return;
    $db->prepare("UPDATE event_outbox SET state='skipped' WHERE group_id=? AND campaign_id IS NULL AND state='queued' AND (owner_id<>? OR category IN ('review','receipt') OR ?='transfer')")->execute([$group,$owner,$category]);
    $key=$category.':'.($protocol??bin2hex(random_bytes(16)));
    $db->prepare('INSERT INTO event_outbox(group_id,owner_id,actor_id,category,event_key) VALUES(?,?,?,?,?)')->execute([$group,$owner,$actor,$category,$key]);
}

function elegivelParaCampanha(array $family,string $audience):bool {
    $answered=$family['registration_receipt']!==null;
    $going=$answered && $family['present']>0;
    return match($audience){
        'hotels'=>!$answered||$going,
        'pending'=>!$answered && $family['within_deadline'],
        'confirmed'=>$going,
        'lodging'=>$going && ($family['lodging_intent']==='undecided'||($family['lodging_intent']==='yes'&&!$family['hotel_name'])),
        'transport'=>$going && $family['missing_transport']>0,
        'van_details'=>$going && $family['missing_van']>0,
        'boarding'=>$going && $family['published_seats']>0,
        'attended'=>$going && $family['arrived']>0,
        default=>false
    };
}

function publicoDaJornada(PDO $db,?int $id=null):array {
    $q=$db->prepare("SELECT i.id,i.label,i.responsible_account_id,i.registration_receipt,i.lodging_intent,i.hotel_name,a.email,
      NOT EXISTS(SELECT 1 FROM event_settings WHERE id=1 AND response_deadline<UTC_TIMESTAMP()) AS within_deadline,
      (SELECT COUNT(*) FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance='yes') AS present,
      (SELECT COUNT(*) FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance='yes' AND COALESCE(g.arrival_override,i.arrival_mode)='undecided') AS missing_transport,
      (SELECT COUNT(*) FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance='yes' AND COALESCE(g.arrival_override,i.arrival_mode)='van' AND (g.van_stop IS NULL OR g.van_leg IS NULL)) AS missing_van,
      (SELECT COUNT(*) FROM event_passengers p JOIN guests g ON g.id=p.guest_id JOIN event_trips t ON t.id=p.trip_id WHERE g.invitation_group_id=i.id AND t.published=1) AS published_seats,
      (SELECT COUNT(*) FROM event_arrivals r JOIN guests g ON g.id=r.guest_id WHERE g.invitation_group_id=i.id) AS arrived
      FROM invitation_groups i JOIN accounts a ON a.id=i.responsible_account_id WHERE i.revoked_at IS NULL AND a.disabled_at IS NULL AND a.email_verified_at IS NOT NULL".($id?' AND i.id=? FOR UPDATE':' ORDER BY i.id'));
    $q->execute($id?[$id]:[]);return $q->fetchAll();
}

function campanhasDoEvento(PDO $db,int $actor,array $p):array {
    exigirAdministrador($db,$actor);
    $op=$p['op']??'list';
    $db->beginTransaction();
    try{
        if($op==='draft'){
            $subject=trim((string)($p['subject']??''));$message=trim((string)($p['message']??''));$due=$p['due']??'';
            $when=is_string($due)?DateTimeImmutable::createFromFormat('!Y-m-d\TH:i',$due,new DateTimeZone('America/Sao_Paulo')):false;
            if(!$when||$when->format('Y-m-d\TH:i')!==$due||!$subject||!$message||mb_strlen($subject)>140||mb_strlen($message)>3000||preg_match('/[\x00-\x1f\x7f]/',$subject)||preg_match('/(?:codigo|token)=|[a-f0-9]{64}/i',$subject.$message))throw new FalhaDeAcesso(422,'Confira a data e o texto. Use apenas informações gerais, sem códigos privados.');
            $audience=$p['audience']??'';$selected=$p['ids']??[];
            if(!is_string($audience)||!is_array($selected)||!array_is_list($selected)||!count($selected)||count($selected)>500)throw new FalhaDeAcesso(422,'Confira os destinatários.');
            $db->prepare('INSERT INTO event_campaigns(author_id,audience,subject,message,due_at) VALUES(?,?,?,?,?)')->execute([$actor,$audience,$subject,$message,gmdate('Y-m-d H:i:s',$when->getTimestamp())]);
            $id=(int)$db->lastInsertId();$saved=0;
            $ins=$db->prepare('INSERT INTO event_outbox(campaign_id,group_id,owner_id,actor_id,category,event_key) VALUES(?,?,?,?,?,?)');
            foreach(publicoDaJornada($db) as $row){
                if(in_array((int)$row['id'],$selected,true)&&elegivelParaCampanha($row,$audience)){
                    $ins->execute([$id,$row['id'],$row['responsible_account_id'],$actor,$audience,'campaign:'.$id]);$saved++;
                }
            }
            if($saved!==count($selected))throw new FalhaDeAcesso(409,'O público mudou ou o prazo encerrou. Atualize a lista.');
        }elseif($op!=='list'){
            $id=$p['id']??null;
            $sql=match($op){
                'approve'=>"UPDATE event_campaigns SET state='approved',approved_by=? WHERE id=? AND state IN ('draft','paused')",
                'pause'=>"UPDATE event_campaigns SET state='paused' WHERE id=? AND state='approved'",
                'close'=>"UPDATE event_campaigns SET state='closed' WHERE id=? AND state IN ('draft','paused')",
                default=>throw new FalhaDeAcesso(422,'Ação inválida.')};
            $q=$db->prepare($sql);$q->execute($op==='approve'?[$actor,$id]:[$id]);
            if(!$q->rowCount())throw new FalhaDeAcesso(409,'Atualize a campanha.');
            if($op==='close')$db->prepare("UPDATE event_outbox SET state='skipped' WHERE campaign_id=? AND state='queued'")->execute([$id]);
        }
        $db->commit();
    }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
    $campaigns=$db->query('SELECT id,audience,subject,message,due_at,state FROM event_campaigns ORDER BY id DESC')->fetchAll();
    $deliveries=$db->query('SELECT o.campaign_id,o.group_id,o.state,o.category,o.owner_id FROM event_outbox o ORDER BY o.id DESC')->fetchAll();
    $current=[];foreach(publicoDaJornada($db) as $f)$current[$f['id']]=$f;
    foreach($deliveries as &$entry){
        $row=$current[$entry['group_id']]??null;
        $entry['resolved']=$entry['state']==='accepted'&&in_array($entry['category'],['pending','transport','lodging','van_details'],true)&&$row&&$row['responsible_account_id']==$entry['owner_id']&&($entry['category']==='pending'?$row['registration_receipt']!==null:($row['registration_receipt']!==null&&$row['present']&&!elegivelParaCampanha($row,$entry['category'])));
        unset($entry['owner_id']);
    }
    foreach($campaigns as &$c)$c['due_at']=str_replace(' ','T',$c['due_at']).'Z';
    return ['ok'=>true,'campaigns'=>$campaigns,'deliveries'=>$deliveries];
}

require_once __DIR__.'/fila-do-evento.php';
