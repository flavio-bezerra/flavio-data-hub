import { randomUUID, timingSafeEqual } from 'node:crypto';
import { chamarOperacao } from '../banco/ponte-hostgator.js';
import { criarTransporteSmtp } from '../autenticacao/email.js';
import { montarComunicado } from '../autenticacao/modelo-de-comunicado.js';

// Configurar agendador somente após homologação coordenada da ponte e SMTP.
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const secret=process.env.CRON_SECRET;
  const received=Buffer.from(req.headers.authorization??'');
  const expected=Buffer.from(`Bearer ${secret}`);
  if(req.method!=='GET'||!secret||secret.length<32||received.length!==expected.length||!timingSafeEqual(received,expected))return res.status(403).end();
  if(process.env.EVENT_EMAIL_SEND_ENABLED!=='true'||process.env.EVENT_OUTBOX_ENABLED!=='true')return res.status(503).end();
  let smtp;
  try{
    const origin=new URL(process.env.APP_ORIGIN);
    if(origin.protocol!=='https:')return res.status(503).end();
    smtp=criarTransporteSmtp();
    const counts=await processarLote(smtp,origin.origin,p=>chamarOperacao('mail.worker','',p));
    return res.status(counts.unknown?503:200).json(counts);
  }catch{return res.status(503).end();}finally{smtp?.close();}
}

export async function processarLote(smtp,origin,operar){
  const counts={accepted:0,unknown:0,skipped:0};
  for(let i=0;i<5;i++){
    const dispatch_id=randomUUID();
    const {job,skipped}=await operar({op:'reserve',dispatch_id});
    if(skipped){counts.skipped++;continue;}
    if(!job)break;
    let status='unknown';
    try{
      const message=montarComunicado({template:'message',subject:job.subject,message:job.message},job,origin);
      const result=await smtp.sendMail({from:process.env.EMAIL_FROM,to:{name:'',address:job.email},...message});
      if(result.accepted?.length===1)status='accepted';
    }catch{ /* Resultado incerto: nunca repetir automaticamente. */ }
    await operar({op:'finish',dispatch_id,status});counts[status]++;
    if(status==='unknown')break;
  }
  return counts;
}
