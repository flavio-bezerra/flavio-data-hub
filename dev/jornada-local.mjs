// Simulador sem envio ou relógio de processamento. Exercita a gestão, não o SMTP.
export function jornadaLocal(grupos,falha){
  const campaigns=[],deliveries=[],trips=[],chegadas=new Map();let seats=[];
  function contato(g,b){
    if(b.revision!==undefined){
      if(b.revision!==(g.delivery?.revision??0))throw falha(409,'Contato alterado.');
      const phone=String(b.phone).replace(/[(). -]/g,'');const recipient=String(b.recipient??'').trim();
      if(!recipient||!/^([1-9]\d{9,10}|\+[1-9]\d{7,14})$/.test(phone))throw falha(422,'Confira nome e WhatsApp.');
      g.delivery={recipient,phone:phone.startsWith('+')?phone:'+55'+phone,revision:b.revision+1};
    }
    return g.delivery??{recipient:null,phone:null,revision:0};
  }
  function operar(b){
    const op=b.op??'list';
    const people=[...grupos.values()].flatMap(g=>g.guests.filter(p=>g.receipt&&p.attendance==='yes').map(p=>({id:p.id,display_name:p.display_name,group_id:g.id,label:g.label,table_number:g.table_number??null,mode:p.arrival_override??g.arrival_mode,van_leg:p.van_leg??null,van_stop:p.van_stop??null,confirmed:1,checked_at:chegadas.get(p.id)??null})));
    const cabe=(p,t)=>p&&t&&p.mode==='van'&&p.van_stop===t.stop_code&&['both',t.leg].includes(p.van_leg);
    seats=seats.filter(s=>cabe(people.find(p=>p.id===s.guest_id),trips.find(t=>t.id===s.trip_id)));
    if(b.action==='family_news')return {news:[],seats:seats.flatMap(s=>{const p=people.find(x=>x.id===s.guest_id),t=trips.find(x=>x.id===s.trip_id);return p.group_id===b.group_id&&t.published?[{...t,display_name:p.display_name}]:[];})};
    if(b.action==='admin_campaigns'){
      if(op==='draft'){
        if(!b.ids.length||b.ids.some(id=>!grupos.get(id)?.owner))throw falha(409,'Confira o público.');
        const id=campaigns.length+1;campaigns.unshift({id,subject:b.subject,message:b.message,audience:b.audience,due_at:new Date(b.due+':00-03:00').toISOString(),state:'draft'});
        for(const group_id of b.ids)deliveries.push({campaign_id:id,group_id,state:'queued',category:b.audience,resolved:false});
      }else if(op!=='list'){
        const c=campaigns.find(c=>c.id===b.id);if(!c||c.state==='closed'||(c.state==='approved')!==(op==='pause'))throw falha(409,'Atualize a campanha.');
        c.state={approve:'approved',pause:'paused',close:'closed'}[op];if(op==='close')for(const d of deliveries)if(d.campaign_id===c.id)d.state='skipped';
      }
      return {campaigns,deliveries};
    }
    if(op==='create')trips.push({id:trips.length+1,leg:b.leg,stop_code:b.stop_code,starts_at:new Date(b.starts_at+':00-03:00').toISOString().slice(0,19),seats:b.seats,published:0});
    else if(op!=='list'){
      const t=trips.find(t=>t.id===b.trip_id),p=people.find(p=>p.id===b.guest_id);
      if(['check','undo'].includes(op)&&p){p.checked_at=op==='check'?new Date().toISOString().slice(0,19):null;chegadas.set(p.id,p.checked_at);}
      else if(t&&['publish','hide'].includes(op))t.published=Number(op==='publish');
      else if(t&&!t.published&&p&&op==='remove')seats=seats.filter(s=>s.trip_id!==t.id||s.guest_id!==p.id);
      else if(cabe(p,t)&&!t.published&&op==='add'&&seats.filter(s=>s.trip_id===t.id).length<t.seats&&!seats.some(s=>s.guest_id===p.id&&s.leg===t.leg))seats.push({guest_id:p.id,leg:t.leg,trip_id:t.id});
      else throw falha(409,'Operação indisponível.');
    }
    return {people,trips,seats};
  }
  return {contato,operar};
}
