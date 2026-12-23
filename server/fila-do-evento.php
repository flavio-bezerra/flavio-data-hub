<?php
declare(strict_types=1);

// Uma reserva por chamada. Um processo interrompido deixa a reserva para revisão humana.
function processarFilaDoEvento(PDO $db,array $p):array {
    $attempt=$p['dispatch_id']??'';
    if(!is_string($attempt)||!preg_match('/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/D',$attempt))throw new FalhaDeAcesso(422,'Tentativa inválida.');
    $db->beginTransaction();
    try{
        if(($p['op']??null)==='finish'&&in_array($p['status']??null,['accepted','unknown'],true)){
            $q=$db->prepare("UPDATE event_outbox SET state=? WHERE dispatch_id=? AND state='reserved'");$q->execute([$p['status'],$attempt]);
            if(!$q->rowCount())throw new FalhaDeAcesso(409,'Reserva encerrada ou indisponível.');
            $db->prepare("UPDATE family_communications SET outcome=? WHERE dispatch_id=? AND outcome='reserved'")->execute([$p['status'],$attempt]);
            $db->commit();return ['ok'=>true];
        }
        if(($p['op']??null)!=='reserve')throw new FalhaDeAcesso(422,'Ação inválida.');
        $item=$db->query("SELECT o.*,c.subject,c.message FROM event_outbox o LEFT JOIN event_campaigns c ON c.id=o.campaign_id
          WHERE o.state='queued' AND (o.campaign_id IS NULL OR (c.state='approved' AND c.due_at<=UTC_TIMESTAMP() AND NOT EXISTS(
            SELECT 1 FROM event_outbox x WHERE x.owner_id=o.owner_id AND x.campaign_id IS NOT NULL AND x.attempted_at>DATE_SUB(UTC_TIMESTAMP(),INTERVAL 24 HOUR))))
          ORDER BY o.campaign_id IS NOT NULL,o.id LIMIT 1 FOR UPDATE")->fetch();
        if(!$item){$db->commit();return ['ok'=>true,'job'=>null];}
        $row=publicoDaJornada($db,(int)$item['group_id'])[0]??null;
        $kind=$item['category'];$valid=$row && $row['responsible_account_id']==$item['owner_id'];
        if($valid)$valid=match($kind){
            'welcome'=>true,
            'review','transfer'=>!$row['registration_receipt'],
            'receipt'=>$item['event_key']==='receipt:'.$row['registration_receipt'],
            default=>$item['campaign_id']&&elegivelParaCampanha($row,$kind)
        };
        $job=null;
        if(!$valid)$db->prepare("UPDATE event_outbox SET state='skipped' WHERE id=?")->execute([$item['id']]);
        else{
            $db->prepare("UPDATE event_outbox SET state='reserved',attempted_at=UTC_TIMESTAMP(),dispatch_id=? WHERE id=?")->execute([$attempt,$item['id']]);
            $db->prepare("INSERT INTO family_communications(group_id,actor_id,kind,outcome,dispatch_id,created_at) VALUES(?,?,?,'reserved',?,UTC_TIMESTAMP())")->execute([$row['id'],$item['actor_id'],'auto_'.$kind,$attempt]);
            [$subject,$message]=match($kind){
                'welcome'=>['Seu convite está ativo','Que alegria ter vocês aqui! Quando souberem quem poderá vir, respondam em Meu convite. A ativação não confirma presença.'],
                'transfer'=>['Você agora responde por sua família','Entre com esta conta e confira as respostas da família.'],
                'review'=>['Confira novamente seu convite','Atualizamos o cadastro. Entre em Meu convite para revisar as respostas.'],
                'receipt'=>['Recebemos a resposta de vocês',$row['present']?'Obrigado por confirmar!':'Obrigado por avisar. Sentiremos a falta de vocês!'],
                default=>[$item['subject'],$item['message']]
            };
            if($kind==='receipt'){
                $q=$db->prepare('SELECT display_name,attendance FROM guests WHERE invitation_group_id=? ORDER BY id');$q->execute([$row['id']]);
                foreach($q as $guest)$message.="\n".$guest['display_name'].' · '.($guest['attendance']==='yes'?'Vai':'Não vai');
                $message.="\nProtocolo: ".$row['registration_receipt'];
            }
            $job=['label'=>$row['label'],'email'=>$row['email'],'subject'=>$subject,'message'=>$message,'logistics'=>in_array($kind,['lodging','transport','van_details','boarding'],true)];
        }
        if($item['campaign_id']){
            $q=$db->prepare("SELECT id FROM event_outbox WHERE campaign_id=? AND state='queued' LIMIT 1 FOR UPDATE");$q->execute([$item['campaign_id']]);
            if(!$q->fetchColumn())$db->prepare("UPDATE event_campaigns SET state='closed' WHERE id=?")->execute([$item['campaign_id']]);
        }
        $db->commit();return ['ok'=>true,'job'=>$job,'skipped'=>!$valid];
    }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
}
