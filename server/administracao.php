<?php
declare(strict_types=1);
function exigirAdministrador(PDO $db,int $accountId,bool $manage=false,bool $food=false): array {
    $stmt=$db->prepare('SELECT can_manage_administrators,can_read_food_data FROM administrators WHERE account_id=?');$stmt->execute([$accountId]);$admin=$stmt->fetch();
    if(!$admin||($manage&&!$admin['can_manage_administrators'])||($food&&!$admin['can_read_food_data']))throw new FalhaDeAcesso(403,'Acesso administrativo não autorizado.');
    return $admin;
}

function administrarConvites(PDO $db,int $accountId,array $body): array {
    $action=$body['action'];
    if($action==='admin_overview') {
        exigirAdministrador($db,$accountId);
        $groups=$db->query('SELECT COUNT(*) AS total, COUNT(CASE WHEN responsible_account_id IS NULL THEN 1 END) AS unclaimed, COUNT(CASE WHEN registration_receipt IS NOT NULL THEN 1 END) AS complete FROM invitation_groups WHERE revoked_at IS NULL')->fetch();
        $confirmed=$db->query("SELECT COUNT(*) FROM guests g JOIN invitation_groups i ON i.id=g.invitation_group_id WHERE i.revoked_at IS NULL AND i.registration_receipt IS NOT NULL AND g.attendance='yes'")->fetchColumn();
        return ['ok'=>true,'total'=>(int)$groups['total'],'unclaimed'=>(int)$groups['unclaimed'],'awaiting'=>(int)$groups['total']-(int)$groups['complete'],'complete'=>(int)$groups['complete'],'confirmed'=>(int)$confirmed];
    }
    if($action==='admin_deadline_read'||$action==='admin_deadline_update')return administrarPrazoDePresenca($db,$accountId,$body);
    if($action==='admin_detail') {
        $id=$body['group_id']??null;
        if(!is_int($id)||$id<1)throw new FalhaDeAcesso(422,'Grupo inválido.');
        $detail=lerGrupo($db,$accountId,$id,true);
        return ['ok'=>true,'history'=>historicoDaFamilia($db,$accountId,$id)]+$detail;
    }
    if($action==='admin_delivery_contact') {
        exigirAdministrador($db,$accountId);
        $id=$body['group_id']??null;
        if(!is_int($id)||$id<1)throw new FalhaDeAcesso(422,'Confira a família.');
        $q=$db->prepare('SELECT c.recipient,c.phone,COALESCE(c.revision,0) AS revision FROM invitation_groups i LEFT JOIN invitation_contacts c ON c.group_id=i.id WHERE i.id=? AND i.revoked_at IS NULL');
        if(isset($body['revision'])){
            $name=nomeDoConvidado($body['recipient']??'',false);$phone=telefoneDoConvite($body['phone']??'');
            if(!$phone||!is_int($body['revision']))throw new FalhaDeAcesso(422,'Informe o WhatsApp com DDD.');
            $db->beginTransaction();
            try{
                $lock=$db->prepare('SELECT id FROM invitation_groups WHERE id=? AND revoked_at IS NULL FOR UPDATE');$lock->execute([$id]);
                if(!$lock->fetchColumn())throw new FalhaDeAcesso(404,'Convite indisponível.');
                exigirSemLoteWhatsApp($db,$id);
                $q->execute([$id]);$old=$q->fetch();
                if((int)$old['revision']!==$body['revision'])throw new FalhaDeAcesso(409,'Contato alterado. Reabra a ficha.');
                $db->prepare('INSERT INTO invitation_contacts(group_id,recipient,phone) VALUES (?,?,?) ON DUPLICATE KEY UPDATE recipient=VALUES(recipient),phone=VALUES(phone),revision=revision+1')->execute([$id,$name,$phone]);
                $db->commit();
            }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
        }
        $q->execute([$id]);$row=$q->fetch();if(!$row)throw new FalhaDeAcesso(404,'Convite indisponível.');
        return ['ok'=>true]+$row;
    }
    if($action==='admin_whatsapp_contact') {
        exigirAdministrador($db,$accountId);
        $id=$body['group_id']??null;$feito=$body['contacted']??null;
        if(!is_int($id)||$id<1||!is_bool($feito))throw new FalhaDeAcesso(422,'Contato inválido.');
        $db->beginTransaction();
        try {
            exigirSemLoteWhatsApp($db,$id);
            $stmt=$db->prepare('UPDATE invitation_groups SET whatsapp_contacted_at=IF(?,UTC_TIMESTAMP(),NULL) WHERE id=? AND revoked_at IS NULL AND (whatsapp_contacted_at IS NULL)=?');
            $stmt->execute([(int)$feito,$id,(int)$feito]);
            if($stmt->rowCount()!==1)throw new FalhaDeAcesso(409,'Atualize a lista para conferir o contato.');
            $stmt=$db->prepare("INSERT INTO family_communications(group_id,actor_id,kind,outcome,created_at) VALUES (?,?,'whatsapp',?,UTC_TIMESTAMP())");
            $stmt->execute([$id,$accountId,$feito?'recorded':'undone']);
            $db->commit();return ['ok'=>true];
        }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
    }
    if($action==='admin_list') {
        exigirAdministrador($db,$accountId);
        $after=$body['after']??0;
        if(!is_int($after)||$after<0)throw new FalhaDeAcesso(422,'Página inválida.');
        $search=$body['search']??'';$status=$body['status']??'all';
        if(!is_string($search)||mb_strlen($search)>160||!in_array($status,['all','pending','partial','complete','unclaimed','awaiting','no_email','whatsapp_pending'],true))throw new FalhaDeAcesso(422,'Filtro inválido.');
        $q='%'.strtr(trim($search),['!'=>'!!','%'=>'!%','_'=>'!_']).'%';
        $filter=match($status){
             'complete'=>' AND i.registration_receipt IS NOT NULL',
             'unclaimed'=>' AND i.responsible_account_id IS NULL',
             'no_email'=>' AND (a.email IS NULL OR a.email_verified_at IS NULL OR a.disabled_at IS NOT NULL)',
             'whatsapp_pending'=>' AND i.whatsapp_contacted_at IS NULL AND i.registration_receipt IS NULL',
             'awaiting'=>' AND i.registration_receipt IS NULL',
            'pending'=>" AND i.registration_receipt IS NULL AND NOT EXISTS(SELECT 1 FROM guests x WHERE x.invitation_group_id=i.id AND x.attendance<>'pending')",
            'partial'=>" AND i.registration_receipt IS NULL AND EXISTS(SELECT 1 FROM guests x WHERE x.invitation_group_id=i.id AND x.attendance<>'pending')",
            default=>'',
        };
        $mesa=$body['table']??'all';$params=[$after,$q,$q,$q,$q];
        if($mesa==='none')$filter.=' AND i.table_number IS NULL';
        elseif(is_int($mesa)&&$mesa>=1&&$mesa<=999){$filter.=' AND i.table_number=?';$params[]=$mesa;}
        elseif($mesa!=='all')throw new FalhaDeAcesso(422,'Mesa inválida.');
        $stmt=$db->prepare("SELECT i.id,i.label,i.table_number,i.whatsapp_contacted_at,i.external_invitation_id AS external_id,i.registration_receipt IS NOT NULL AS has_receipt,i.responsible_account_id,a.display_name AS responsible_name,
            (SELECT COUNT(*) FROM guests g WHERE g.invitation_group_id=i.id) AS total,
            IF(i.registration_receipt IS NULL,0,(SELECT COUNT(*) FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance='yes')) AS confirmed,
            IF(i.registration_receipt IS NULL,0,(SELECT COUNT(*) FROM guests g WHERE g.invitation_group_id=i.id AND g.attendance='no')) AS declined
            FROM invitation_groups i LEFT JOIN accounts a ON a.id=i.responsible_account_id
            WHERE i.revoked_at IS NULL AND i.id>? AND (i.label LIKE ? ESCAPE '!' OR i.external_invitation_id LIKE ? ESCAPE '!' OR CAST(i.id AS CHAR) LIKE ? ESCAPE '!' OR EXISTS(SELECT 1 FROM guests m WHERE m.invitation_group_id=i.id AND m.display_name LIKE ? ESCAPE '!'))".$filter.' ORDER BY i.id LIMIT 26');
        $stmt->execute($params);$groups=$stmt->fetchAll();
        foreach($groups as &$record)$record['has_receipt']=(bool)$record['has_receipt'];unset($record);
        $hasMore=count($groups)>25;if($hasMore)array_pop($groups);
        return ['ok'=>true,'groups'=>$groups,'next'=>$hasMore?(int)$groups[24]['id']:null];
    }
    $db->beginTransaction();
    try {
        exigirAdministrador($db,$accountId);
        $token=bin2hex(random_bytes(32));$hash=hash('sha256',$token);
        if($action==='admin_create') {
            $label=$body['label']??null;$guests=$body['guests']??null;
            if(!is_string($label)||trim($label)===''||mb_strlen(trim($label))>160||!is_array($guests)||!array_is_list($guests)||count($guests)<1||count($guests)>100)throw new FalhaDeAcesso(422,'Informe o grupo e entre 1 e 100 convidados.');
            foreach($guests as $name)if(!is_string($name)||trim($name)===''||mb_strlen(trim($name))>160)throw new FalhaDeAcesso(422,'Nome de convidado inválido.');
            $stmt=$db->prepare('INSERT INTO invitation_groups(label,invitation_token_hash) VALUES (?,?)');$stmt->execute([trim($label),$hash]);$groupId=(int)$db->lastInsertId();
            if(!empty($body['recipient'])||!empty($body['phone'])){
                $phone=telefoneDoConvite($body['phone']??'');if(!$phone)throw new FalhaDeAcesso(422,'Informe o telefone com DDD.');
                $db->prepare('INSERT INTO invitation_contacts(group_id,recipient,phone) VALUES (?,?,?)')->execute([$groupId,nomeDoConvidado($body['recipient']??'',false),$phone]);
            }
            $stmt=$db->prepare('INSERT INTO guests(invitation_group_id,display_name) VALUES (?,?)');
            foreach($guests as $name)$stmt->execute([$groupId,trim($name)]);
        } else {
            $groupId=$body['group_id']??null;
            if(!is_int($groupId)||$groupId<1)throw new FalhaDeAcesso(422,'Grupo inválido.');
            $stmt=$db->prepare('SELECT responsible_account_id FROM invitation_groups WHERE id=? AND revoked_at IS NULL FOR UPDATE');$stmt->execute([$groupId]);$group=$stmt->fetch();
            if(in_array($action,['admin_rotate','admin_transfer'],true))exigirSemLoteWhatsApp($db,$groupId);
            if(!$group)throw new FalhaDeAcesso(404,'Convite indisponível.');
            if(in_array($action,['admin_guest_add','admin_guest_remove','admin_guest_rename'],true)){
                if(($body['acknowledge']??null)!==true)throw new FalhaDeAcesso(422,'Confirme a alteração e a necessidade de reconfirmar a presença.');
                if($action==='admin_guest_add'||$action==='admin_guest_remove'){
                    $stmt=$db->prepare('SELECT COUNT(*) FROM guests WHERE invitation_group_id=?');$stmt->execute([$groupId]);$size=(int)$stmt->fetchColumn();
                    if($action==='admin_guest_add'&&$size>=100)throw new FalhaDeAcesso(422,'O grupo já tem 100 pessoas.');
                    if($action==='admin_guest_remove'&&$size<=1)throw new FalhaDeAcesso(422,'O grupo precisa manter pelo menos uma pessoa.');
                }
                if($action==='admin_guest_add'){
                    $name=nomeDoConvidado($body['name']??null,false);
                    $stmt=$db->prepare('INSERT INTO guests(invitation_group_id,display_name,updated_by) VALUES (?,?,?)');$stmt->execute([$groupId,$name,$accountId]);
                    $auditGuestId=(int)$db->lastInsertId();
                }else{
                    $guest=$body['guest_id']??null;$revision=$body['revision']??null;
                    if(!is_int($guest)||$guest<1||!is_int($revision)||$revision<0)throw new FalhaDeAcesso(422,'Convidado inválido.');
                    if($action==='admin_guest_rename'){
                        $name=nomeDoConvidado($body['name']??null,false);
                        $stmt=$db->prepare('UPDATE guests SET display_name=?,revision=revision+1,updated_by=?,updated_at=UTC_TIMESTAMP() WHERE id=? AND invitation_group_id=? AND revision=?');
                        $stmt->execute([$name,$accountId,$guest,$groupId,$revision]);
                    }else{
                        $stmt=$db->prepare('DELETE FROM guests WHERE id=? AND invitation_group_id=? AND revision=?');
                        try{$stmt->execute([$guest,$groupId,$revision]);}catch(PDOException $e){if($e->getCode()==='23000')throw new FalhaDeAcesso(409,'Convidado tem registros relacionados; a remoção exige revisão.');throw $e;}
                    }
                    if($stmt->rowCount()!==1)throw new FalhaDeAcesso(409,'O cadastro mudou. Recarregue o grupo.');
                    $auditGuestId=$guest;
                }
                $stmt=$db->prepare('UPDATE invitation_groups SET registration_receipt=NULL,registration_confirmed_at=NULL WHERE id=?');$stmt->execute([$groupId]);
                $stmt=$db->prepare("INSERT INTO audit_events(actor_account_id,action,entity_type,entity_id) VALUES (?,?,'guest',?)");$stmt->execute([$accountId,$action,$auditGuestId]);
                $token=null;
            } elseif($action==='admin_rotate') {
                if($group['responsible_account_id']!==null)throw new FalhaDeAcesso(409,'O convite já tem responsável.');
                $stmt=$db->prepare('UPDATE invitation_groups SET invitation_token_hash=? WHERE id=?');$stmt->execute([$hash,$groupId]);
            } else {
                $email=$body['email']??null;
                if(!is_string($email)||strlen($email)>254||!filter_var(trim($email),FILTER_VALIDATE_EMAIL))throw new FalhaDeAcesso(422,'Informe o e-mail de uma conta já verificada.');
                if($group['responsible_account_id']===null)throw new FalhaDeAcesso(409,'O convite ainda não tem responsável.');
                $stmt=$db->prepare('SELECT id FROM accounts WHERE email=? AND email_verified_at IS NOT NULL AND disabled_at IS NULL FOR UPDATE');$stmt->execute([strtolower(trim($email))]);$target=$stmt->fetchColumn();
                if(!$target)throw new FalhaDeAcesso(422,'Conta verificada não encontrada.');
                if((int)$target===(int)$group['responsible_account_id'])throw new FalhaDeAcesso(409,'Esta conta já é a responsável.');
                $stmt=$db->prepare('UPDATE invitation_groups SET responsible_account_id=?,invitation_token_hash=?,claimed_at=UTC_TIMESTAMP(),contact_phone=NULL,whatsapp_contacted_at=NULL,registration_receipt=NULL,registration_confirmed_at=NULL,lodging_intent=DEFAULT,hotel_name=NULL,arrival_mode=DEFAULT,table_visible=FALSE WHERE id=?');$stmt->execute([$target,$hash,$groupId]);
                 $db->prepare('UPDATE guests SET arrival_override=NULL,van_leg=NULL,van_stop=NULL WHERE invitation_group_id=?')->execute([$groupId]);
                $token=null;
            }
        }
        $stmt=$db->prepare("INSERT INTO audit_events(actor_account_id,action,entity_type,entity_id) VALUES (?,?,'invitation_group',?)");$stmt->execute([$accountId,$action,$groupId]);
        if($action==='admin_transfer')$db->prepare('DELETE FROM invitation_contacts WHERE group_id=?')->execute([$groupId]);
        if($action==='admin_transfer'||str_starts_with($action,'admin_guest_')){
            sincronizarPassageiros($db,$groupId);
            eventoDoConvite($db,$groupId,$accountId,$action==='admin_transfer'?'transfer':'review');
        }
        $db->commit();
        return ['ok'=>true,'group_id'=>$groupId,'token'=>$token];
    } catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
}
