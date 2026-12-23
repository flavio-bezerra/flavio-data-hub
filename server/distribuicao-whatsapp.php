<?php
declare(strict_types=1);

function exigirSemLoteWhatsApp(PDO $db,int $id):void {
    $q=$db->prepare('SELECT batch_id FROM whatsapp_distribution WHERE open_group=? FOR UPDATE');
    $q->execute([$id]);
    if($q->fetchColumn())throw new FalhaDeAcesso(409,'Concilie o lote de WhatsApp antes de alterar a distribuição.');
}

function distribuirWhatsApp(PDO $db,int $actor,array $p):array {
    exigirAdministrador($db,$actor);
    $op=$p['op']??'';
    if($op==='list'){
        $rows=$db->query('SELECT w.batch_id,w.invitation_ref,w.audience,w.result,w.created_at,w.occurred_at,i.label,i.responsible_account_id IS NOT NULL AS activated FROM whatsapp_distribution w JOIN invitation_groups i ON i.id=w.group_id ORDER BY w.created_at DESC,w.batch_id,w.group_id')->fetchAll();
        return ['ok'=>true,'rows'=>$rows];
    }
    $db->beginTransaction();
    try{
        if(in_array($op,['preview','issue'],true))$out=emitirLoteWhatsApp($db,$actor,$p);
        elseif(in_array($op,['review','apply'],true))$out=conciliarLoteWhatsApp($db,$actor,$p);
        else throw new FalhaDeAcesso(422,'Operação de lote inválida.');
        $db->commit();return ['ok'=>true]+$out;
    }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
}

function emitirLoteWhatsApp(PDO $db,int $actor,array $p):array {
    $ids=$p['ids']??null;$type=$p['audience']??'';
    if(!is_array($ids)||!array_is_list($ids)||!$ids||count($ids)>100||array_filter($ids,fn($v)=>!is_int($v)||$v<1)||count(array_unique($ids))!==count($ids)||!in_array($type,['invite','pending','hotels','lodging','transport','van_details','boarding','confirmed','attended'],true))throw new FalhaDeAcesso(422,'Selecione de 1 a 100 famílias e confira o público.');
    sort($ids);$marks=implode(',',array_fill(0,count($ids),'?'));
    $q=$db->prepare("SELECT i.id,i.label,i.external_invitation_id,i.invitation_token_hash,i.responsible_account_id,i.whatsapp_contacted_at,i.registration_receipt,c.phone,c.recipient,c.revision,w.batch_id FROM invitation_groups i LEFT JOIN invitation_contacts c ON c.group_id=i.id LEFT JOIN whatsapp_distribution w ON w.open_group=i.id WHERE i.revoked_at IS NULL AND i.id IN ($marks) ORDER BY i.id FOR UPDATE");
    $q->execute($ids);$families=$q->fetchAll();
    if(count($families)!==count($ids))throw new FalhaDeAcesso(409,'Atualize as famílias selecionadas.');
    $dupes=$db->query('SELECT phone FROM invitation_contacts c JOIN invitation_groups i ON i.id=c.group_id WHERE i.revoked_at IS NULL GROUP BY phone HAVING COUNT(*)>1')->fetchAll(PDO::FETCH_COLUMN);
    $eligible=[];if($type!=='invite')foreach(publicoDaJornada($db) as $row)if(elegivelParaCampanha($row,$type))$eligible[$row['id']]=true;
    $rows=[];$skip=[];
    foreach($families as $f){
        $id=(int)$f['id'];$phone=$f['phone']??'';
        $reason=match(true){
            $f['batch_id']!==null=>'Lote em aberto ou resultado incerto',
            $type==='invite'&&($f['responsible_account_id']||$f['whatsapp_contacted_at']||$f['registration_receipt'])=>'Já contatada, vinculada ou respondida',
            $type!=='invite'&&!isset($eligible[$id])=>'Fora do público atual',
            !$f['recipient']||!preg_match('/^\+[1-9]\d{7,14}$/D',$phone)||preg_match('/^\+55(?![1-9]\d{9,10}$)/D',$phone)=>'Revise nome e WhatsApp na ficha',
            in_array($phone,$dupes,true)=>'Número compartilhado entre famílias',
            preg_match('/^\s*[=+@-]|[\r\n\t]/u',$f['label'])||preg_match('/^\s*[=+@-]|[\r\n\t]/u',$f['recipient'])||str_starts_with($f['external_invitation_id']??'','-')=>'Revise os campos antes de exportar',
            default=>null};
        if($reason){$skip[]=['label'=>$f['label'],'reason'=>$reason];continue;}
        $rows[]=['id'=>$id,'ref'=>$f['external_invitation_id']??'G:'.$id,'label'=>$f['label'],'recipient'=>$f['recipient'],'phone'=>substr($phone,1)];
    }
    $digest=hash('sha256',json_encode([$type,$families,$rows,$skip],JSON_THROW_ON_ERROR));
    if($p['op']==='preview')return compact('digest','rows','skip');
    if(!$rows||($p['digest']??null)!==$digest||($p['confirm']??false)!==true)throw new FalhaDeAcesso(409,'Confira novamente os destinatários e a substituição dos links.');
    $batch=bin2hex(random_bytes(12));
    $insert=$db->prepare('INSERT INTO whatsapp_distribution(batch_id,group_id,invitation_ref,audience,created_by,created_at,open_group) VALUES (?,?,?,?,?,UTC_TIMESTAMP(),?)');
    $rotate=$db->prepare('UPDATE invitation_groups SET invitation_token_hash=? WHERE id=?');
    foreach($rows as &$r){
        $insert->execute([$batch,$r['id'],$r['ref'],$type,$actor,$r['id']]);
        if($type==='invite'){$r['token']=bin2hex(random_bytes(32));$rotate->execute([hash('sha256',$r['token']),$r['id']]);}
    }unset($r);
    return compact('batch','rows');
}

function conciliarLoteWhatsApp(PDO $db,int $actor,array $p):array {
    $batch=$p['batch']??null;$entries=$p['entries']??null;
    if(!is_string($batch)||!preg_match('/^[a-f0-9]{24}$/D',$batch)||!is_array($entries)||!array_is_list($entries)||!$entries||count($entries)>100)throw new FalhaDeAcesso(422,'Use um lote válido por arquivo.');
    $q=$db->prepare('SELECT w.*,i.label FROM whatsapp_distribution w JOIN invitation_groups i ON w.group_id=i.id WHERE w.batch_id=? ORDER BY w.group_id FOR UPDATE');
    $q->execute([$batch]);$byRef=array_column($q->fetchAll(),null,'invitation_ref');$rows=[];
    $allowed=['ENVIADO','NAO_ENVIADO','NUMERO_INVALIDO','SEM_WHATSAPP','ERRO','INCERTO'];
    foreach($entries as $e){
        $ref=$e['ref']??null;$result=$e['result']??null;$time=$e['time']??null;
        if(!is_string($ref)||!isset($byRef[$ref])||!in_array($result,$allowed,true)||!is_string($time))throw new FalhaDeAcesso(422,'Convite ausente, repetido ou inválido no lote.');
        $w=$byRef[$ref];unset($byRef[$ref]);$at=null;
        if($time!==''||$result==='ENVIADO'){
            $t=DateTimeImmutable::createFromFormat('!Y-m-d\TH:i:sP',$time);
            if(!$t||$t->format('Y-m-d\TH:i:sP')!==$time||$t->getTimestamp()>time()+300||$t->getTimestamp()<strtotime($w['created_at'].' UTC')-300)throw new FalhaDeAcesso(422,'Confira a data do envio e o fuso horário.');
            $at=gmdate('Y-m-d H:i:s',$t->getTimestamp());
        }
        $same=$result===$w['result'];
        if(!$same&&$w['result']!=='PENDENTE'&& !($w['result']==='INCERTO'&&($p['resolve']??false)===true&&in_array($result,['ENVIADO','NAO_ENVIADO'],true)))throw new FalhaDeAcesso(409,'Resultado já fechado ou incerto. Concilie os incertos individualmente.');
        $rows[]=['id'=>(int)$w['group_id'],'label'=>$w['label'],'ref'=>$ref,'result'=>$result,'previous'=>$w['result'],'time'=>$at,'same'=>$same,'audience'=>$w['audience']];
    }
    $digest=hash('sha256',json_encode([$batch,$rows],JSON_THROW_ON_ERROR));
    if($p['op']==='review')return compact('digest','rows');
    if(($p['digest']??null)!==$digest)throw new FalhaDeAcesso(409,'Atualize a prévia do retorno.');
    $changed=0;
    foreach($rows as $r){
        if($r['same'])continue;
        $id=$r['id'];$sent=$r['result']==='ENVIADO';$unknown=$r['result']==='INCERTO';
        $db->prepare('UPDATE whatsapp_distribution SET result=?,occurred_at=?,reviewed_by=?,open_group=? WHERE batch_id=? AND group_id=?')->execute([$r['result'],$r['time'],$actor,$unknown?$id:null,$batch,$id]);
        if($sent&&$r['audience']==='invite')$db->prepare('UPDATE invitation_groups SET whatsapp_contacted_at=COALESCE(whatsapp_contacted_at,?) WHERE id=?')->execute([$r['time'],$id]);
        if(!$sent&&!$unknown&&$r['audience']==='invite')$db->prepare('UPDATE invitation_groups SET invitation_token_hash=? WHERE id=? AND responsible_account_id IS NULL')->execute([hash('sha256',random_bytes(32)),$id]);
        $db->prepare('INSERT INTO family_communications(group_id,actor_id,kind,outcome,created_at) VALUES(?,?,?,?,COALESCE(?,UTC_TIMESTAMP()))')->execute([$id,$actor,'wa_'.$r['result'],$sent?'recorded':($unknown?'unknown':'not_attempted'),$r['time']]);
        if($r['previous']==='INCERTO')$db->prepare("UPDATE family_communications SET outcome='undone' WHERE group_id=? AND kind='wa_INCERTO' AND outcome='unknown'")->execute([$id]);
        $changed++;
    }
    return compact('changed');
}
