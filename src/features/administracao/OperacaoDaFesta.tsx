import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { idDoConvite,numeroDeConvites,pedirAoConvite,pontoVan } from '../presenca/apiDeConvites';
import { pontos,useCaderno } from './caderno';

const trecho=z.enum(['out','back']);
const lista=z.object({ok:z.literal(true),people:z.array(z.object({id:idDoConvite,display_name:z.string(),label:z.string(),table_number:idDoConvite.nullable(),checked_at:z.string().nullable(),mode:z.string(),van_leg:z.string().nullable(),van_stop:pontoVan.nullable(),confirmed:numeroDeConvites})),trips:z.array(z.object({id:idDoConvite,leg:trecho,stop_code:pontoVan,starts_at:z.string(),seats:idDoConvite,published:numeroDeConvites})),seats:z.array(z.object({trip_id:idDoConvite,guest_id:idDoConvite,leg:trecho}))});
const horario=(s:string)=>new Date(s.replace(' ','T')+'Z').toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});

export default function OperacaoDaFesta(){
  const {csrf}=useCaderno();
  const [dados,atualizar]=useState<z.output<typeof lista>>();
  const [erro,falha]=useState('');const [busy,aguardar]=useState(false);const [busca,buscar]=useState('');
  useEffect(()=>{let ativo=true;void pedirAoConvite('convites',csrf,{action:'admin_event'},lista).then(r=>{if(ativo)atualizar(r);}).catch(e=>{if(ativo)falha(e.message);});return ()=>{ativo=false;};},[csrf]);
  async function operar(op:string,params:object={}){
    if(busy)return;aguardar(true);falha('');
    try{atualizar(await pedirAoConvite('convites',csrf,{action:'admin_event',op,...params},lista));}
    catch(e){falha(e instanceof Error?e.message:'Confira a operação.');}finally{aguardar(false);}
  }
  const pessoas=dados?.people??[];
  const linhas=pessoas.filter(p=>`${p.display_name} ${p.label} ${p.table_number??''}`.toLowerCase().includes(busca.trim().toLowerCase()));
  function exportar(nome:string,rows:string[][]){
    const csv=rows.map(row=>row.map(x=>'"'+x.replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(';')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download=nome+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  return <section className="folha min-w-0 space-y-4 p-4"><div className="linha-titulo"><h2>Viagens e recepção</h2><Button disabled={busy} variant="outline" onClick={()=>void operar('list')}>Atualizar</Button></div>
    {erro&&<p role="alert">{erro}</p>}
    {dados&&<><details><summary className="cursor-pointer">Recepção · {pessoas.filter(p=>p.checked_at).length} chegadas registradas</summary>
      <label className="mt-3 block">Nome, família ou mesa<input className="controle block w-full" type="search" value={busca} onChange={e=>buscar(e.target.value)}/></label>
      <Button variant="outline" onClick={()=>exportar('recepcao',[['Nome','Mesa','Chegada'],...linhas.map(p=>[p.display_name,String(p.table_number??''),p.checked_at?horario(p.checked_at):''])])}>Exportar lista filtrada</Button>
      <div className="max-h-96 overflow-y-auto">{linhas.map(p=><div className="flex flex-wrap items-center justify-between gap-2 border-b py-2" key={p.id}><div><strong>{p.display_name}</strong> · {p.label}<p>Mesa {p.table_number??'a definir'} {p.checked_at&&`· chegou ${horario(p.checked_at)}`} {!p.confirmed&&'· revisar presença'}</p></div><Button variant="outline" disabled={busy} onClick={()=>{if(window.confirm(`${p.checked_at?'Desfazer':'Registrar'} chegada de ${p.display_name}?`))void operar(p.checked_at?'undo':'check',{guest_id:p.id});}}>{p.checked_at?'Desfazer':'Chegou'}</Button></div>)}</div></details>
    <details><summary className="cursor-pointer">Viagens da van · {dados.trips.length}</summary>
      <form className="my-3 grid gap-3 sm:grid-cols-2" onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);void operar('create',{leg:form.get('leg'),stop_code:form.get('stop'),seats:Number(form.get('seats')),starts_at:form.get('time')});}}>
        <label>Trecho<select name="leg" className="controle block w-full"><option value="out">Ida</option><option value="back">Volta</option></select></label><label>Ponto<select className="controle block w-full" name="stop">{Object.entries(pontos).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        <label>Saída (Brasília)<input className="controle block min-w-0 w-full" name="time" type="datetime-local" required/></label><label>Lugares<input className="controle block w-full" name="seats" type="number" min="1" max="200" required/></label><Button disabled={busy}>Criar viagem privada</Button>
      </form>
      {dados.trips.map(t=>{
        const ocupantes=pessoas.filter(p=>dados.seats.some(s=>s.trip_id===t.id&&s.guest_id===p.id));
        const disponiveis=pessoas.filter(p=>p.confirmed&&p.mode==='van'&&p.van_stop===t.stop_code&&(p.van_leg==='both'||p.van_leg===t.leg)&&!dados.seats.some(s=>s.guest_id===p.id&&s.leg===t.leg));
        const titulo=`${t.leg==='out'?'Ida':'Volta'} · ${pontos[t.stop_code]} · ${horario(t.starts_at)}`;
        return <article className="space-y-2 border-t py-4" key={t.id}><strong>{titulo}</strong><p>{ocupantes.length} de {t.seats} lugares · {t.published?'Divulgada':'Privada'}</p>
          {ocupantes.map(p=><p key={p.id}>{p.display_name} {!t.published&&<button className="min-h-11 underline" disabled={busy} onClick={()=>void operar('remove',{trip_id:t.id,guest_id:p.id})}>Retirar</button>}</p>)}
          {!t.published&&ocupantes.length<t.seats&&<form className="flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();void operar('add',{trip_id:t.id,guest_id:Number(new FormData(e.currentTarget).get('guest'))});}}><select name="guest" required className="controle max-w-full" aria-label={`Passageiro · ${titulo}`} defaultValue=""><option value="">Escolha entre {disponiveis.length} pessoas</option>{disponiveis.map(p=><option value={p.id} key={p.id}>{p.display_name} · {p.label}</option>)}</select><Button disabled={busy||!disponiveis.length}>Adicionar</Button></form>}
          <div className="flex flex-wrap gap-2"><Button disabled={busy||(!t.published&&!ocupantes.length)} variant="outline" onClick={()=>{if(window.confirm(`${t.published?'Ocultar':'Mostrar'} os lugares em Meu convite? Isso não envia e-mail.`))void operar(t.published?'hide':'publish',{trip_id:t.id});}}>{t.published?'Ocultar':'Divulgar lugares'}</Button><Button variant="outline" onClick={()=>exportar(`van-${t.id}`,[[titulo,'Passageiro'],...ocupantes.map(p=>[String(t.id),p.display_name])])}>Lista de embarque</Button></div>
        </article>;
      })}</details></>}
  </section>;
}
