import { useEffect, useState } from 'react';
import ExportacaoWhatsApp from './ExportacaoWhatsApp';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { idDoConvite, pedirAoConvite } from '../presenca/apiDeConvites';
import { useCaderno, type Familia } from './caderno';

const modelos={
  pending:['Falta responder','Vocês já sabem se poderão vir? Uma pessoa pode responder pela família em Meu convite.'],
  hotels:['Sugestões de hospedagem','Já estão planejando a viagem? Confira as opções de hospedagem antes de decidir.'],
  lodging:['Hospedagem a definir','Se já souberem onde vão ficar, contem para nós em Hospedagem e transporte.'],
  transport:['Transporte a definir','Como vocês pretendem chegar? A resposta nos ajuda a organizar os deslocamentos.'],
  van_details:['Ponto ou trecho da van','Contem para nós onde pretendem pegar a van e se precisam de ida, volta ou ambas. Isso ainda não reserva uma vaga.'],
  boarding:['Vagas divulgadas','Confira os lugares já confirmados e os horários da van em Meu convite.'],
  confirmed:['Presença confirmada','Que alegria saber que vocês vêm! Aqui estão as orientações para o grande dia.'],
  attended:['Agradecimento após a festa','Obrigada por celebrar com a gente. Foi muito especial ter vocês por perto!'],
};
const painel=z.object({ok:z.literal(true),campaigns:z.array(z.object({id:idDoConvite,subject:z.string(),message:z.string(),audience:z.string(),state:z.enum(['draft','approved','paused','closed']),due_at:z.string()})),deliveries:z.array(z.object({campaign_id:idDoConvite.nullable(),group_id:idDoConvite,state:z.enum(['accepted','queued','unknown','reserved','skipped']),category:z.string(),resolved:z.boolean()}))});
const situacao={draft:'Rascunho',approved:'Aprovada',paused:'Pausada',closed:'Encerrada',accepted:'Aceito pelo SMTP',queued:'Na fila',unknown:'Incerto',reserved:'Reservado',skipped:'Não enviado'};
const data=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'});

export default function PainelDeCampanhas(){
  const {csrf,familias,selecionadas}=useCaderno();
  const [dados,exibir]=useState<z.output<typeof painel>>();
  const [tipo,trocar]=useState<keyof typeof modelos>('pending');
  const [fora,excluir]=useState<number[]>([]);
  const [recorte,limitar]=useState(!!selecionadas.length);
  const [ocupado,aguardar]=useState(false);
  const [erro,falha]=useState('');
  const [avisar,aviso]=useState('');
  const [presencas,marcar]=useState<{boarding:number[];attended:number[]}>({boarding:[],attended:[]});
  useEffect(()=>{
    let ativo=true;
    void pedirAoConvite('convites',csrf,{action:'admin_campaigns'},painel).then(r=>{if(ativo)exibir(r);}).catch(e=>{if(ativo)falha(e.message);});
    return ()=>{ativo=false;};
  },[csrf]);
  useEffect(()=>{
    if(tipo!=='attended'&&tipo!=='boarding')return;
    let ativo=true;
    const lista=z.object({people:z.array(z.object({id:idDoConvite,group_id:idDoConvite,checked_at:z.string().nullable()})),trips:z.array(z.object({id:idDoConvite,published:z.coerce.number()})),seats:z.array(z.object({guest_id:idDoConvite,trip_id:idDoConvite}))});
    void pedirAoConvite('convites',csrf,{action:'admin_event'},lista).then(r=>{if(ativo)marcar({attended:r.people.filter(p=>p.checked_at).map(p=>p.group_id),boarding:r.people.filter(p=>r.seats.some(s=>s.guest_id===p.id&&r.trips.some(t=>t.id===s.trip_id&&t.published))).map(p=>p.group_id)});}).catch(e=>{if(ativo)falha(e.message);});
    return ()=>{ativo=false;};
  },[tipo,csrf]);
  function atende(f:Familia){
    if(!f.has_email||!f.responsible_account_id||(recorte&&!selecionadas.includes(f.id)))return false;
    if(tipo==='pending')return !f.has_receipt;
    if(tipo==='hotels')return !f.has_receipt||f.confirmed>0;
    if(!f.confirmed)return false;
    if(tipo==='lodging')return f.lodging_intent==='undecided'||(f.lodging_intent==='yes'&&!f.hotel_name);
    if(tipo==='transport')return f.presentes.some(p=>p.mode==='undecided');
    if(tipo==='van_details')return f.presentes.some(p=>p.mode==='van'&&(!p.van_leg||!p.van_stop));
    return tipo==='confirmed'||presencas[tipo].includes(f.id);
  }
  const elegiveis=familias.filter(atende);const ids=elegiveis.filter(f=>!fora.includes(f.id)).map(f=>f.id);
  async function operar(op:string,params:object={}){
    if(ocupado)return;aguardar(true);falha('');aviso('');
    try{exibir(await pedirAoConvite('convites',csrf,{action:'admin_campaigns',op,...params},painel));aviso(op==='draft'?'Rascunho salvo. Confira o público e o texto antes de aprovar.':'Lista atualizada.');}
    catch(e){falha(e instanceof Error?e.message:'Não foi possível atualizar.');}finally{aguardar(false);}
  }
  const nome=(id:number)=>familias.find(f=>f.id===id)?.label??'Família indisponível';
  const eventos=dados?.deliveries.filter(d=>!d.campaign_id)??[];
  return <section className="grid min-w-0 gap-4"><div className="linha-titulo"><h2>Campanhas e avisos</h2><Button variant="outline" disabled={ocupado} onClick={()=>void operar('list')}>Atualizar</Button></div>
    <p>Somente campanhas aprovadas entram na programação. O processamento depende do serviço de envio. O aceite pelo servidor não comprova entrega.</p>
    <form className="folha grid min-w-0 gap-3 p-4" onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);void operar('draft',{audience:tipo,ids,subject:form.get('subject'),message:form.get('message'),due:form.get('due')});}}>
      <label>Público<select className="controle block w-full" value={tipo} onChange={e=>{trocar(e.target.value as keyof typeof modelos);excluir([]);}}>{Object.entries(modelos).map(([k,[v]])=><option key={k} value={k}>{v}</option>)}</select></label>
      {!!selecionadas.length&&<label><input type="checkbox" checked={recorte} onChange={e=>limitar(e.target.checked)}/> Apenas as famílias selecionadas em Convidados</label>}
      <details><summary className="cursor-pointer">Revisar destinatários · {ids.length} de {elegiveis.length} elegíveis</summary><div className="max-h-52 overflow-y-auto">{elegiveis.map(f=><label key={f.id} className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={!fora.includes(f.id)} onChange={e=>excluir(e.target.checked?fora.filter(i=>i!==f.id):[...fora,f.id])}/>{f.label}</label>)}</div></details>
      <label>Assunto<input className="controle block w-full" key={tipo+'assunto'} name="subject" required maxLength={140} defaultValue={modelos[tipo][0]}/></label>
      <label>Mensagem para todas as famílias do grupo<textarea key={tipo} className="controle block w-full" name="message" rows={4} required maxLength={3000} defaultValue={modelos[tipo][1]}/></label>
      <label>Enviar a partir de (Brasília)<input type="datetime-local" required className="controle block min-w-0 w-full" name="due"/></label>
      <Button disabled={ocupado||!ids.length}>Salvar rascunho · {ids.length}</Button>
    </form>
    <details className="folha min-w-0 p-4"><summary className="cursor-pointer min-h-11">Exportar este público para WhatsApp · {ids.length}</summary>
      <p className="mb-3 text-sm">Texto independente do e-mail. O CSV é imediato e não agenda uma campanha.</p>
      <ExportacaoWhatsApp key={tipo+ids.join()} ids={ids} publico={tipo} mensagem={modelos[tipo][1]}/>
    </details>
    {erro&&<p role="alert">{erro}</p>}{avisar&&<p role="status">{avisar}</p>}
    {dados?.campaigns.map(c=>{
      const lista=dados.deliveries.filter(d=>d.campaign_id===c.id);const revisar=lista.filter(d=>['unknown','reserved'].includes(d.state)).length;
      return <article key={c.id} className="folha min-w-0 space-y-2 break-words p-4"><strong>{c.subject} · {situacao[c.state]}</strong><p>{data.format(new Date(c.due_at))} · {lista.length} famílias · {lista.filter(d=>d.state==='accepted').length} aceites · {revisar} a conferir</p>
        {['pending','lodging','transport','van_details'].includes(c.audience)&&<p>Sem a pendência hoje entre os aceites: {lista.filter(d=>d.resolved).length}</p>}
        <details><summary className="cursor-pointer">Conferir mensagem e famílias</summary><p className="my-3 whitespace-pre-wrap">Olá, {nome(lista[0]?.group_id)}!{'\n'}{c.message}{'\n'}Com carinho, Victória & Flávio · Abrir meu convite</p>
          <div className="max-h-48 overflow-y-auto">{lista.map(d=><p key={d.group_id}>{nome(d.group_id)} · {situacao[d.state]}</p>)}</div>
          <div className="mt-3 flex flex-wrap gap-2">{(c.state==='approved'?['pause']:c.state==='closed'?[]:['approve','close']).map(op=><Button key={op} disabled={ocupado} variant={op==='approve'?'default':'outline'} onClick={()=>{if(window.confirm(`${op==='approve'?'Aprovar envio para até '+lista.length+' famílias a partir de '+data.format(new Date(c.due_at)):op==='pause'?'Pausar novas reservas':'Encerrar sem novos envios'}? Tentativas em curso não são canceladas.`))void operar(op,{id:c.id});}}>{op==='approve'?'Aprovar envio':op==='pause'?'Pausar':'Encerrar'}</Button>)}</div></details>
      </article>;
    })}
    <details><summary className="cursor-pointer">Mensagens automáticas · {eventos.length}</summary>{eventos.map((d,i)=><p key={i}>{nome(d.group_id)} · {({welcome:'Boas-vindas',receipt:'Resposta',review:'Revisão',transfer:'Transferência'} as Record<string,string>)[d.category]} · {situacao[d.state]}</p>)}</details>
  </section>;
}
