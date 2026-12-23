<?php
declare(strict_types=1);

function sincronizarPassageiros(PDO $db,int $group):void {
    $db->prepare("DELETE p FROM event_passengers p JOIN guests g ON p.guest_id=g.id JOIN invitation_groups i ON i.id=g.invitation_group_id JOIN event_trips t ON t.id=p.trip_id WHERE i.id=? AND (i.registration_receipt IS NULL OR g.attendance<>'yes' OR COALESCE(g.arrival_override,i.arrival_mode)<>'van' OR g.van_stop IS NULL OR g.van_stop<>t.stop_code OR g.van_leg IS NULL OR g.van_leg NOT IN ('both',t.leg))")->execute([$group]);
}

function avisosDoConvite(PDO $db,int $actor,array $p):array {
    $id=$p['group_id']??0;
    $check=$db->prepare('SELECT id FROM invitation_groups WHERE id=? AND responsible_account_id=? AND revoked_at IS NULL');$check->execute([$id,$actor]);
    if(!$check->fetchColumn())throw new FalhaDeAcesso(404,'Convite indisponível.');
    $q=$db->prepare("SELECT c.subject,c.message FROM event_outbox o JOIN event_campaigns c ON c.id=o.campaign_id JOIN invitation_groups i ON i.id=o.group_id WHERE o.group_id=? AND o.owner_id=? AND i.responsible_account_id=o.owner_id AND i.revoked_at IS NULL AND o.state IN ('accepted','unknown','reserved') ORDER BY o.id DESC LIMIT 12");
    $q->execute([$id,$actor]);$news=$q->fetchAll();
    $q=$db->prepare("SELECT g.display_name,t.leg,t.stop_code,t.starts_at FROM event_passengers p JOIN event_trips t ON t.id=p.trip_id JOIN guests g ON g.id=p.guest_id JOIN invitation_groups i ON i.id=g.invitation_group_id WHERE i.id=? AND i.responsible_account_id=? AND i.revoked_at IS NULL AND i.registration_receipt IS NOT NULL AND g.attendance='yes' AND t.published=1 ORDER BY t.starts_at");
    $q->execute([$id,$actor]);return ['ok'=>true,'news'=>$news,'seats'=>$q->fetchAll()];
}

function operarFesta(PDO $db,int $actor,array $p):array {
    exigirAdministrador($db,$actor);$op=$p['op']??'list';
    $db->beginTransaction();
    try{
        if($op==='create'){
            $date=$p['starts_at']??'';$when=is_string($date)?DateTimeImmutable::createFromFormat('!Y-m-d\TH:i',$date,new DateTimeZone('America/Sao_Paulo')):false;
            if(!$when||$when->format('Y-m-d\TH:i')!==$date||!in_array($p['leg']??null,['out','back'],true)||!in_array($p['stop_code']??null,['hotel1','hotel2'],true)||!is_int($p['seats']??null)||$p['seats']<1||$p['seats']>200)throw new FalhaDeAcesso(422,'Confira os dados da viagem.');
            $db->prepare('INSERT INTO event_trips(leg,stop_code,starts_at,seats) VALUES(?,?,?,?)')->execute([$p['leg'],$p['stop_code'],gmdate('Y-m-d H:i:s',$when->getTimestamp()),$p['seats']]);
        }elseif($op!=='list'){
            $guest=$p['guest_id']??0;$trip=$p['trip_id']??0;
            if(in_array($op,['add','remove','check','undo'],true)){
                $q=$db->prepare("SELECT g.van_stop,g.van_leg,COALESCE(g.arrival_override,i.arrival_mode) AS mode,(g.attendance='yes' AND i.registration_receipt IS NOT NULL) AS confirmed FROM guests g JOIN invitation_groups i ON g.invitation_group_id=i.id WHERE g.id=? AND i.revoked_at IS NULL FOR UPDATE");$q->execute([$guest]);$row=$q->fetch();
                if(!$row||(!$row['confirmed']&&$op!=='undo'))throw new FalhaDeAcesso(409,'Confira a presença.');
            }
            if($op==='check'||$op==='undo'){
                $q=$db->prepare($op==='check'?'INSERT INTO event_arrivals(guest_id,checked_by,checked_at) VALUES(?,?,UTC_TIMESTAMP())':'DELETE FROM event_arrivals WHERE guest_id=?');
                $q->execute($op==='check'?[$guest,$actor]:[$guest]);
            }else{
                $q=$db->prepare('SELECT * FROM event_trips WHERE id=? FOR UPDATE');$q->execute([$trip]);$t=$q->fetch();
                if(!$t)throw new FalhaDeAcesso(404,'Viagem indisponível.');
                if($op==='publish'||$op==='hide'){
                    $db->prepare('UPDATE event_trips SET published=? WHERE id=?')->execute([(int)($op==='publish'),$trip]);
                }elseif($t['published'])throw new FalhaDeAcesso(409,'Oculte a viagem antes de alterar passageiros.');
                elseif($op==='remove')$db->prepare('DELETE FROM event_passengers WHERE trip_id=? AND guest_id=?')->execute([$trip,$guest]);
                elseif($op==='add'){
                    $q=$db->prepare('SELECT guest_id FROM event_passengers WHERE trip_id=? FOR UPDATE');$q->execute([$trip]);
                    if(count($q->fetchAll())>=$t['seats']||$row['mode']!=='van'||$row['van_stop']!==$t['stop_code']||!in_array($row['van_leg'],['both',$t['leg']],true))throw new FalhaDeAcesso(409,'Sem lugar ou trecho incompatível.');
                    $db->prepare('INSERT INTO event_passengers(guest_id,leg,trip_id) VALUES(?,?,?)')->execute([$guest,$t['leg'],$trip]);
                }else throw new FalhaDeAcesso(422,'Ação inválida.');
            }
        }
        if($op!=='list')$db->prepare('INSERT INTO audit_events(actor_account_id,action,entity_type,entity_id) VALUES(?,?,?,?)')->execute([$actor,'event_'.$op,isset($guest)&&$guest?'guest':'trip',$guest??null?:($trip??$db->lastInsertId())]);
        $db->commit();
    }catch(Throwable $e){if($db->inTransaction())$db->rollBack();if($e instanceof PDOException && $e->getCode()==='23000')throw new FalhaDeAcesso(409,'Registro já existe. Atualize a lista.');throw $e;}
    $people=$db->query("SELECT g.id,g.display_name,i.id AS group_id,i.label,i.table_number,g.van_leg,g.van_stop,COALESCE(g.arrival_override,i.arrival_mode) AS mode,r.checked_at,(i.registration_receipt IS NOT NULL AND g.attendance='yes') AS confirmed FROM guests g JOIN invitation_groups i ON i.id=g.invitation_group_id LEFT JOIN event_arrivals r ON r.guest_id=g.id WHERE i.revoked_at IS NULL AND ((g.attendance='yes' AND i.registration_receipt IS NOT NULL) OR r.guest_id IS NOT NULL) ORDER BY g.display_name")->fetchAll();
    return ['ok'=>true,'people'=>$people,'trips'=>$db->query('SELECT * FROM event_trips ORDER BY starts_at')->fetchAll(),'seats'=>$db->query('SELECT * FROM event_passengers')->fetchAll()];
}
