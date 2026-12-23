<?php
declare(strict_types=1);

function prepararComunicado(PDO $db,int $actor,array $body): array {
    exigirAdministrador($db,$actor);
    $template=$body['template']??null;$audience=$body['audience']??null;$ids=$body['group_ids']??[];
    if(!in_array($template,['table','reminder','reconfirm','hotel','van','guide','thanks','message','change'],true)||!in_array($audience,['test','selected','eligible'],true)||!is_array($ids)||!array_is_list($ids)||count($ids)>1000||(in_array($template,['message','change'],true)&&$audience==='eligible'))throw new FalhaDeAcesso(422,'Seleção de e-mail inválida.');
    foreach($ids as $id)if(!is_int($id)||$id<1)throw new FalhaDeAcesso(422,'Família inválida.');
    if($audience==='test'){
        $stmt=$db->prepare('SELECT email FROM accounts WHERE id=? AND email_verified_at IS NOT NULL AND disabled_at IS NULL');$stmt->execute([$actor]);$email=$stmt->fetchColumn();
        if(!$email)throw new FalhaDeAcesso(422,'A conta administrativa precisa de um e-mail verificado.');
        return ['ok'=>true,'skipped'=>0,'recipients'=>[['group_id'=>0,'label'=>'Família Exemplo','table_number'=>12,'email'=>$email]]];
    }
    $confirmed=" AND i.registration_receipt IS NOT NULL AND EXISTS(SELECT 1 FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance='yes')";
    $filter=$template==='table'?' AND i.table_number IS NOT NULL AND i.table_visible=1 AND i.registration_receipt IS NOT NULL AND EXISTS(SELECT 1 FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance=\'yes\')':($template==='reminder'?' AND i.registration_receipt IS NULL':'');
    if($template==='reconfirm')$filter=" AND i.registration_receipt IS NULL AND EXISTS(SELECT 1 FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance<>'pending')";
    if(in_array($template,['guide','hotel','van'],true)||($template==='thanks'&&$audience==='eligible'))$filter=$confirmed;
    if($template==='hotel')$filter.=" AND i.lodging_intent='yes'";
    if($template==='van')$filter.=" AND EXISTS(SELECT 1 FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance='yes' AND COALESCE(g.arrival_override,i.arrival_mode)='van')";
    $hotel=$body['hotel']??'';
    if(!is_string($hotel)||mb_strlen($hotel)>160)throw new FalhaDeAcesso(422,'Hotel inválido.');
    $where='';$params=[];
    if($template==='hotel'&&$hotel!==''){$filter.=' AND BINARY i.hotel_name=?';$params[]=$hotel;}
    if($audience==='selected'){
        if(!$ids)throw new FalhaDeAcesso(422,'Selecione as famílias.');
        $where=' AND i.id IN ('.implode(',',array_fill(0,count($ids),'?')).')';
        array_push($params,...$ids);
    }
    $stmt=$db->prepare("SELECT i.id AS group_id,i.label,CASE WHEN i.table_visible=1 THEN i.table_number ELSE NULL END AS table_number,
        a.email,(1=1 $filter) AS matches_model,i.responsible_account_id FROM invitation_groups i
        LEFT JOIN accounts a ON a.id=i.responsible_account_id AND a.email_verified_at IS NOT NULL AND a.disabled_at IS NULL
        WHERE i.revoked_at IS NULL $where ORDER BY i.id");
    $stmt->execute($params);$recipients=[];$excluded=[];
    foreach($stmt as $row){
        $id=(int)$row['group_id'];
        if(!$row['matches_model']||!filter_var($row['email'],FILTER_VALIDATE_EMAIL)){
            $excluded[]=['label'=>$row['label'],'reason'=>!$row['matches_model']?'Fora dos critérios do modelo':'Sem e-mail verificado'];continue;
        }
        $row['group_id']=$id;$row['table_number']=$row['table_number']===null?null:(int)$row['table_number'];$recipients[]=$row;
    }
    if($audience==='selected'&&count($recipients)+count($excluded)!==count(array_unique($ids)))throw new FalhaDeAcesso(409,'Seleção alterada. Atualize as famílias.');
    return ['ok'=>true,'recipients'=>$recipients,'skipped'=>count($excluded),'excluded'=>$excluded];
}

function registrarEnvioDeComunicado(PDO $db,int $actor,array $body): array {
    exigirAdministrador($db,$actor);
    $id=$body['dispatch_id']??null;$count=$body['count']??null;$phase=$body['phase']??null;
    if(!is_string($id)||!preg_match('/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/D',$id)||!is_int($count)||$count<0||$count>10)throw new FalhaDeAcesso(422,'Lote inválido.');
    $entries=$body['entries']??null;$kind=$body['template']??null;
    if(!is_array($entries)||!array_is_list($entries)||!$entries||count($entries)>5||!is_string($kind)||!preg_match('/^[a-z]{1,32}$/D',$kind))throw new FalhaDeAcesso(422,'Histórico inválido.');
    $db->beginTransaction();
    try {
    if($phase==='reserve'&&$count===count($entries)){
        try{$db->prepare('INSERT INTO event_email_dispatches(dispatch_id,actor_account_id,recipient_count) VALUES (?,?,?)')->execute([$id,$actor,$count]);}
        catch(PDOException $e){if($e->getCode()==='23000')throw new FalhaDeAcesso(409,'Este lote já foi registrado. Consulte o resultado antes de repetir.');throw $e;}
    }elseif($phase==='finish'){
        $finish=$db->prepare("UPDATE event_email_dispatches SET state=IF(recipient_count=?,'completed','partial'),accepted_count=? WHERE dispatch_id=? AND actor_account_id=? AND state='reserved' AND recipient_count=?");
        $finish->execute([$count,$count,$id,$actor,count($entries)]);
        if($finish->rowCount()!==1)throw new FalhaDeAcesso(409,'Lote já encerrado ou divergente.');
    }else throw new FalhaDeAcesso(422,'Lote inválido.');
    $reserve=$db->prepare("INSERT INTO family_communications(group_id,actor_id,kind,outcome,dispatch_id,created_at) VALUES (?,?,?,'reserved',?,UTC_TIMESTAMP())");
    $update=$db->prepare("UPDATE family_communications SET outcome=? WHERE group_id=? AND actor_id=? AND kind=? AND dispatch_id=? AND outcome='reserved'");
    foreach($entries as $entry){
        $group=$entry['group_id']??null;
        if($group===0&&count($entries)===1)continue; // teste para o próprio administrador
        if(!is_int($group)||$group<1)throw new FalhaDeAcesso(422,'Família inválida.');
        if($phase==='reserve')$reserve->execute([$group,$actor,$kind,$id]);
        else{
            $status=$entry['status']??null;
            if(!in_array($status,['accepted','unknown','not_attempted'],true))throw new FalhaDeAcesso(422,'Resultado inválido.');
            $update->execute([$status,$group,$actor,$kind,$id]);
            if($update->rowCount()!==1)throw new FalhaDeAcesso(409,'Destinatário divergente.');
        }
    }
    $db->commit();return ['ok'=>true];
    }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
}
