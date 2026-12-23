import {createHash} from 'node:crypto';

export function lotesLocais(grupos,falha,token,jornada,limite){
  const enviados=[];
  const aberto=id=>enviados.some(r=>r.id===id&&['PENDENTE','INCERTO'].includes(r.result));
  const resumo=dados=>createHash('sha256').update(JSON.stringify(dados)).digest('hex');
  function operar(b){
    if(b.op==='list')return {rows:enviados.map(r=>({...r,activated:Number(!!grupos.get(r.id).owner)}))};
    if(['preview','issue'].includes(b.op)){
      if(!Array.isArray(b.ids)||!b.ids.length||b.ids.length>100||new Set(b.ids).size!==b.ids.length)throw falha(422,'Confira a seleção.');
      const rows=[],skip=[],origem=[];const audience=b.audience;
      const {people,trips,seats}=jornada.operar({action:'admin_event',op:'list'});
      for(const id of b.ids){
        const g=grupos.get(id);if(!g)throw falha(409,'Atualize a lista.');
        const contato=g.delivery;const presentes=people.filter(x=>x.group_id===id);
        const apta=audience==='invite'?!g.owner&&!g.whatsapp_contacted_at&&!g.receipt:!!g.owner&&({
          pending:!g.receipt&&(!limite()||Date.parse(limite())>Date.now()),hotels:!g.receipt||presentes.length,
          confirmed:presentes.length,lodging:presentes.length&&(g.lodging_intent==='undecided'||(g.lodging_intent==='yes'&&!g.hotel_name)),
          transport:presentes.some(p=>p.mode==='undecided'),van_details:presentes.some(p=>p.mode==='van'&&(!p.van_leg||!p.van_stop)),
          attended:presentes.some(p=>p.checked_at),boarding:presentes.some(p=>seats.some(s=>s.guest_id===p.id&&trips.some(t=>t.id===s.trip_id&&t.published)))
        })[audience];
        const reason=aberto(id)?'Lote em aberto ou resultado incerto':!apta?'Fora do público atual':!contato?.phone?'Revise nome e WhatsApp na ficha':[...grupos.values()].some(x=>x.id!==id&&x.delivery?.phone===contato.phone)?'Número compartilhado entre famílias':/^\s*[=+@-]/.test(g.label)||/^\s*[=+@-]/.test(contato.recipient)||g.external_id?.startsWith('-')?'Revise os campos antes de exportar':'';
        origem.push([id,g.code,contato]);
        if(reason)skip.push({label:g.label,reason});else rows.push({id,ref:g.external_id??`G:${id}`,label:g.label,recipient:contato.recipient,phone:contato.phone.slice(1)});
      }
      const digest=resumo([origem,audience,rows,skip]);if(b.op==='preview')return {digest,rows,skip};
      if(!rows.length||!b.confirm||digest!==b.digest)throw falha(409,'Atualize o lote.');
      const batch=token().slice(0,24);const created_at=new Date().toISOString().slice(0,19).replace('T',' ');
      for(const r of rows){
        if(audience==='invite')r.token=grupos.get(r.id).code=token();
        enviados.unshift({batch_id:batch,id:r.id,invitation_ref:r.ref,label:r.label,result:'PENDENTE',created_at,audience});
      }return {batch,rows};
    }
    if(!['review','apply'].includes(b.op)||!Array.isArray(b.entries)||!b.entries.length||b.entries.length>100||new Set(b.entries.map(e=>e.ref)).size!==b.entries.length)throw falha(422,'Confira o lote.');
    const rows=b.entries.map(({ref,result,time})=>{
      const w=enviados.find(r=>r.batch_id===b.batch&&r.invitation_ref===ref);
      if(!w||!['ENVIADO','NAO_ENVIADO','SEM_WHATSAPP','NUMERO_INVALIDO','ERRO','INCERTO'].includes(result))throw falha(422,'Confira o resultado e o lote.');
      if((result==='ENVIADO'||time)&&(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/.test(time)||!Number.isFinite(Date.parse(time))||Date.parse(time)>Date.now()+300000||Date.parse(time)<Date.parse(w.created_at.replace(' ','T')+'Z')-300000))throw falha(422,'Confira a data do envio e o fuso horário.');
      const same=result===w.result;
      if(!same&&w.result!=='PENDENTE'&&!(w.result==='INCERTO'&&b.resolve&&['ENVIADO','NAO_ENVIADO'].includes(result)))throw falha(409,'Resultado já fechado ou incerto.');
      return {id:w.id,ref,label:w.label,result,previous:w.result,time:time?new Date(time).toISOString().slice(0,19):null,same};
    });
    const digest=resumo([b.batch,rows]);if(b.op==='review')return {digest,rows};
    if(b.digest!==digest)throw falha(409,'Atualize a prévia.');
    let changed=0;
    for(const r of rows.filter(x=>!x.same)){
      const w=enviados.find(x=>x.batch_id===b.batch&&x.id===r.id);w.result=r.result;changed++;
      const g=grupos.get(r.id),sent=r.result==='ENVIADO',unknown=r.result==='INCERTO',created_at=r.time?r.time+'Z':new Date().toISOString();
      if(sent&&w.audience==='invite')g.whatsapp_contacted_at??=created_at;
      if(!sent&&!unknown&&!g.owner&&w.audience==='invite')g.code=token();
      if(r.previous==='INCERTO')for(const h of g.history??[])if(h.kind==='wa_INCERTO')h.outcome='undone';
      (g.history??=[]).unshift({kind:'wa_'+r.result,outcome:sent?'recorded':unknown?'unknown':'not_attempted',created_at});
    }return {changed};
  }
  return {operar,aberto};
}
