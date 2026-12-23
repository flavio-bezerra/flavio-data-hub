<?php
declare(strict_types=1);
require_once dirname(__DIR__).'/autenticacao.php'; // FalhaDeAcesso; funções PHP de login legado não são chamadas.
require_once dirname(__DIR__).'/administracao.php';require_once dirname(__DIR__).'/convites.php';
require_once dirname(__DIR__).'/assistente/contexto-da-festa.php';
require_once dirname(__DIR__).'/assistente/administracao-memoria.php';require_once dirname(__DIR__).'/assistente/administracao-contexto.php';
require_once __DIR__.'/sessoes.php';require_once __DIR__.'/contas.php';
require_once __DIR__.'/garantir-schema.php';
require_once dirname(__DIR__).'/importacao-convites.php';
require_once dirname(__DIR__).'/prazo-de-presenca.php';
require_once dirname(__DIR__).'/fases-do-casamento.php';
require_once dirname(__DIR__).'/pendencias-do-evento.php';
require_once dirname(__DIR__).'/caderno.php';
require_once dirname(__DIR__).'/campanhas.php';
require_once dirname(__DIR__).'/distribuicao-whatsapp.php';
require_once dirname(__DIR__).'/operacao-da-festa.php';
require_once dirname(__DIR__).'/logistica-de-convites.php';
require_once dirname(__DIR__).'/comunicados.php';
function executarOperacoesDaPonte(string $private, string $environment='event'): never {
 try{
  if(strtolower(explode(';',$_SERVER['CONTENT_TYPE']??'')[0])!=='application/json')throw new FalhaDeAcesso(415,'Envie JSON.');
  $raw=file_get_contents('php://input',false,null,0,65537);if(strlen($raw)>65536)throw new FalhaDeAcesso(413,'Solicitação muito grande.');
  $body=json_decode($raw,true,32,JSON_THROW_ON_ERROR);if(!is_array($body)||array_is_list($body)||array_diff(array_keys($body),['operation','session_token','payload','client_bucket']))throw new FalhaDeAcesso(422,'Corpo inválido.');
  // Suporta o login por e-mail do backend e o login Google por convite do evento.
  $allowed=['mail.worker','session.read','session.create','session.rotate','session.revoke','rate.limit','account.google','account.google_invite','account.register','account.lookup','account.token','account.consume_token','chat.context','memory.dispatch','logistics.dispatch','invitation.dispatch','rsvp.save'];
  $operation=$body['operation']??null;$p=$body['payload']??null;$token=$body['session_token']??null;
  if(!in_array($operation,$allowed,true)||!is_array($p)||(!empty($p)&&array_is_list($p))||!is_string($token))throw new FalhaDeAcesso(422,'Operação inválida.');
  // Este gateway é exclusivo do evento. As credenciais vivem fora do Git em database.php.
  // account.google_invite bloqueado apenas no pilot; account.google e account.google_invite permitidos no event.
  if($operation==='account.google_invite'&&$environment==='pilot')throw new FalhaDeAcesso(503,'O acesso não está disponível no momento.');
  $config=require $private.'/database.php';$dsn=sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s',$config['host'],(int)$config['port'],$config['database'],$config['charset']);
  $db=new PDO($dsn,$config['username'],$config['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]);$db->exec("SET time_zone='+00:00'");garantirSchemaDoEvento($db);
  if($operation==='mail.worker'&&$environment!=='event')throw new FalhaDeAcesso(403,'Ambiente indisponível.');
  $result=despacharOperacao($db,$operation,$token,$p,$body['client_bucket']??'');
  echo json_encode($result,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
 }catch(FalhaDeAcesso $e){http_response_code($e->status);echo json_encode(['ok'=>false,'message'=>$e->getMessage()]);}
 catch(Throwable){http_response_code(503);echo json_encode(['ok'=>false,'message'=>'Operação indisponível.']);}exit;
}
function despacharOperacao(PDO $db,string $operation,string $token,array $p,string $bucket=''): array {
 if($operation==='mail.worker')return processarFilaDoEvento($db,$p);
 $session=carregarSessaoPersistida($db,$token);
 if($operation==='session.read')return ['ok'=>true,'session'=>$session];
  if($operation==='rate.limit'){
   if(($p['domain']??null)==='organizacao'){
     if(empty($session['account']['administrator']))throw new FalhaDeAcesso(403,'Acesso administrativo necessário.');
     $hash=hash('sha256','organizacao:'.$session['account']['id']);$window=intdiv(time(),900);
     $db->prepare('INSERT INTO access_rate_limits(bucket_hash,window_id,attempts) VALUES (?,?,1) ON DUPLICATE KEY UPDATE attempts=attempts+1')->execute([$hash,$window]);
     $q=$db->prepare('SELECT attempts FROM access_rate_limits WHERE bucket_hash=? AND window_id=?');$q->execute([$hash,$window]);
     if((int)$q->fetchColumn()>600)throw new FalhaDeAcesso(429,'Aguarde alguns minutos.');
     return ['ok'=>true];
   }
  $domain=$p['domain']??null;if(!is_string($domain)||!in_array($domain,['auth','chat','memoria','contexto','convites','confirmacoes'],true)||!preg_match('/^[a-f0-9]{64}$/D',$bucket))throw new FalhaDeAcesso(422,'Limite inválido.');
  $window=intdiv(time(),900);$hash=hash('sha256',$domain.':'.$bucket);$stmt=$db->prepare('INSERT INTO access_rate_limits(bucket_hash,window_id,attempts) VALUES (?,?,1) ON DUPLICATE KEY UPDATE attempts=attempts+1');$stmt->execute([$hash,$window]);$stmt=$db->prepare('SELECT attempts FROM access_rate_limits WHERE bucket_hash=? AND window_id=?');$stmt->execute([$hash,$window]);if((int)$stmt->fetchColumn()>30)throw new FalhaDeAcesso(429,'Muitas tentativas. Tente mais tarde.');
  if($domain==='chat'&&$session&&$session['account']){$id=$session['account']['id'];$window=intdiv(time(),3600);$stmt=$db->prepare('INSERT INTO assistant_account_usage(account_id,window_id,attempts) VALUES (?,?,1) ON DUPLICATE KEY UPDATE attempts=attempts+1');$stmt->execute([$id,$window]);$stmt=$db->prepare('SELECT attempts FROM assistant_account_usage WHERE account_id=? AND window_id=?');$stmt->execute([$id,$window]);if((int)$stmt->fetchColumn()>30)throw new FalhaDeAcesso(429,'Limite de mensagens atingido.');}
  return ['ok'=>true];
 }
 if($operation==='session.create'){inserirSessaoPersistida($db,$p);return ['ok'=>true,'session'=>carregarSessaoPersistida($db,$p['token'])];}
 if(!$session)throw new FalhaDeAcesso(401,'Sessão encerrada.');
 if(str_starts_with($operation,'account.'))return operacaoDeConta($db,$operation,$p);
 if($operation==='session.revoke'){$stmt=$db->prepare('UPDATE web_access_sessions SET revoked_at=UTC_TIMESTAMP() WHERE token_hash=?');$stmt->execute([hash('sha256',$token)]);return ['ok'=>true];}
 if($operation==='session.rotate'){
  if(!is_int($p['account_id']??null)||!is_int($p['session_version']??null))throw new FalhaDeAcesso(422,'Conta inválida.');
  $db->beginTransaction();try{
   $stmt=$db->prepare('SELECT token_hash FROM web_access_sessions WHERE token_hash=? AND revoked_at IS NULL AND expires_at>UTC_TIMESTAMP() FOR UPDATE');$stmt->execute([hash('sha256',$token)]);if(!$stmt->fetch())throw new FalhaDeAcesso(401,'Sessão encerrada.');
   $stmt=$db->prepare('SELECT id FROM accounts WHERE id=? AND session_version=? AND email_verified_at IS NOT NULL AND disabled_at IS NULL FOR UPDATE');$stmt->execute([$p['account_id'],$p['session_version']]);if(!$stmt->fetch())throw new FalhaDeAcesso(401,'Conta indisponível.');
   inserirSessaoPersistida($db,$p,$p['account_id'],$p['session_version']);$stmt=$db->prepare('UPDATE web_access_sessions SET revoked_at=UTC_TIMESTAMP() WHERE token_hash=?');$stmt->execute([hash('sha256',$token)]);$db->commit();return ['ok'=>true];
  }catch(Throwable $e){$db->rollBack();throw $e;}
 }
 if($operation==='invitation.dispatch'&&($p['action']??null)==='public_deadline'){
      $settings=$db->query('SELECT response_deadline,site_phase FROM event_settings WHERE id=1')->fetch();
      $value=$settings ? $settings['response_deadline'] : false;
      if($value===false)throw new FalhaDeAcesso(503,'Prazo indisponível.');
      return ['ok'=>true,'phase'=>$settings['site_phase'],'deadline'=>$value===null?null:str_replace(' ','T',$value).'Z'];
  }
  if(!$session['account'])throw new FalhaDeAcesso(401,'Entre na sua conta.');$id=$session['account']['id'];
 if($operation==='chat.context'){
  $preview=$p['preview_version']??null;if($preview!==null&&(!is_int($preview)||$preview<1))throw new FalhaDeAcesso(422,'Versão inválida.');
  return ['ok'=>true,'context'=>montarContextoDaFesta($db,$id,$preview)];
 }
 if($operation==='memory.dispatch')return administrarMemoria($db,$id,$p);
 if($operation==='logistics.dispatch')return administrarContexto($db,$id,$p);
  if($operation==='invitation.dispatch'){
   if(($p['action']??null)==='logistics_save')return salvarLogisticaDoConvite($db,$id,$p);
    if(($p['action']??null)==='admin_roster')return lerCaderno($db,$id);
    if(($p['action']??null)==='admin_tasks')return pendenciasDoEvento($db,$id,$p);
    if(($p['action']??null)==='resume_claim')return vincularConvite($db,$id,'',true);
    if(($p['action']??null)==='admin_delivery_contact')return administrarConvites($db,$id,$p);
    if(($p['action']??null)==='family_news')return avisosDoConvite($db,$id,$p);
    if(($p['action']??null)==='admin_campaigns')return campanhasDoEvento($db,$id,$p);
     if(($p['action']??null)==='admin_event')return operarFesta($db,$id,$p);
     if(in_array($p['action']??null,['admin_phase_read','admin_phase_update'],true))return administrarFaseDoCasamento($db,$id,$p);
     if(($p['action']??null)==='admin_whatsapp_batch')return distribuirWhatsApp($db,$id,$p);
   if(($p['action']??null)==='admin_tables')return alterarMesasEmLote($db,$id,$p);
   if(($p['action']??null)==='admin_table')return administrarMesaDoConvite($db,$id,$p);
   if(($p['action']??null)==='admin_logistics_summary')return resumirLogisticaDosConvites($db,$id);
   if(($p['action']??null)==='admin_email_prepare')return prepararComunicado($db,$id,$p);
   if(($p['action']??null)==='admin_email_record')return registrarEnvioDeComunicado($db,$id,$p);
  if(($p['action']??'')==='claim')return vincularConvite($db,$id,(string)($p['token']??''));
   if(($p['action']??'')==='read')return ['ok'=>true]+lerGrupo($db,$id,(int)($p['group_id']??0));
   if(($p['action']??'')==='mine')return listarMeusConvites($db,$id);
    if(in_array($p['action']??null,['import_preview','import_apply'],true))return importarConvites($db,$id,$p);
    if(in_array($p['action']??null,['admin_overview','admin_deadline_read','admin_deadline_update','admin_list','admin_create','admin_rotate','admin_transfer','admin_detail','admin_guest_add','admin_guest_remove','admin_guest_rename','admin_whatsapp_contact'],true))return administrarConvites($db,$id,$p);
  throw new FalhaDeAcesso(400,'Ação indisponível.');
 }
 if($operation==='rsvp.save')return salvarConfirmacao($db,$id,$p);
 throw new FalhaDeAcesso(400,'Operação indisponível.');
}
