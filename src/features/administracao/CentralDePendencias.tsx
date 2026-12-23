import { useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { idDoConvite, numeroDeConvites, pedirAoConvite } from '../presenca/apiDeConvites';
import { useCaderno } from './caderno';
import PendenciasDaOrganizacao from './PendenciasDaOrganizacao';

const situacoes = {open:'Pendente',doing:'Em andamento',done:'Concluída',archived:'Arquivada'};
const tarefa = z.object({id:idDoConvite,title:z.string(),owner_id:idDoConvite.nullable(),due_on:z.string().nullable(),notes:z.string(),state:z.enum(['open','doing','done','archived']),revision:numeroDeConvites});
const lista = z.object({ok:z.literal(true),tasks:z.array(tarefa),admins:z.array(z.object({id:idDoConvite,name:z.string()}))});
const filtros = {active:'Em aberto',late:'Atrasadas',done:'Concluídas',archived:'Arquivadas',all:'Todas'};
type Tarefa=z.output<typeof tarefa>;

export default function CentralDePendencias(){
  const {csrf,versao}=useCaderno();
  const [dados,mostrar]=useState<z.output<typeof lista>>();
  const [filtro,filtrar]=useState('active');
  const [responsavel,selecionar]=useState('');
  const [termo,buscar]=useState('');
  const [edicao,editar]=useState<Tarefa>();
  const [ocupado,salvar]=useState(false);
  const [erro,falhar]=useState('');
  const [aviso,avisar]=useState('');
  const [revisao,consultar]=useState(0);
  const titulo=useRef<HTMLInputElement>(null);
  const origem=useRef<HTMLButtonElement|null>(null);
  useEffect(()=>{
    let ativo=true;
    void pedirAoConvite('convites',csrf,{action:'admin_tasks'},lista).then(r=>{if(ativo){mostrar(r);falhar('');}}).catch((e:Error)=>{if(ativo)falhar(e.message);});
    return ()=>{ativo=false;};
  },[csrf,revisao,versao]);
  useEffect(()=>{ if(edicao)titulo.current?.focus();else origem.current?.focus(); },[edicao]);
  const hoje=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
  const tarefas=dados?.tasks??[];
  const abertas=tarefas.filter(t=>t.state==='open'||t.state==='doing');
  const atrasadas=abertas.filter(t=>t.due_on&&t.due_on<hoje);
  const concluidas=tarefas.filter(t=>t.state==='done').length;
  const visiveis=(filtro==='active'?abertas:filtro==='late'?atrasadas:tarefas.filter(t=>filtro==='all'||t.state===filtro))
    .filter(t=>(!responsavel||String(t.owner_id)===responsavel)&&`${t.title} ${t.notes}`.toLocaleLowerCase('pt-BR').includes(termo.trim().toLocaleLowerCase('pt-BR')))
    .sort((a,b)=>(a.due_on??'z').localeCompare(b.due_on??'z')||a.id-b.id);
  const mudou=edicao?.id && dados?.tasks.find(t=>t.id===edicao.id)?.revision!==edicao.revision;
  return <main>
    <div className="linha-titulo flex-wrap"><h1>Pendências</h1>
      <Button disabled={!!edicao||!dados||!!erro} onClick={e=>{origem.current=e.currentTarget;avisar('');editar({id:0,title:'',owner_id:null,state:'open',notes:'',due_on:null,revision:0});}}>Nova tarefa</Button>
    </div>
    {aviso&&<p role="status">{aviso}</p>}
    {erro&&<div role="alert">{erro} <button className="underline" onClick={()=>consultar(n=>n+1)}>Recarregar lista</button></div>}
    {!dados&&!erro&&<p role="status">Consultando tarefas…</p>}
    {dados&&<>
      {edicao&&<form className="folha grid gap-4 p-5" onSubmit={async e=>{
        e.preventDefault();if(ocupado||mudou)return;
        const form=new FormData(e.currentTarget);salvar(true);avisar('');falhar('');
        try{
          const state=form.get('state');
          await pedirAoConvite('convites',csrf,{action:'admin_tasks',...(edicao.id?{op:'update',id:edicao.id,revision:edicao.revision}:{op:'create'}),title:form.get('title'),state,owner_id:Number(form.get('owner'))||null,due_on:form.get('due')||null,notes:form.get('notes')},z.object({ok:z.literal(true),id:idDoConvite}));
          filtrar(state==='done'||state==='archived'?state:'active');selecionar('');buscar('');editar(undefined);avisar('Tarefa salva. Nenhum aviso foi enviado.');consultar(n=>n+1);
        }catch(e){falhar(e instanceof Error?e.message:'Não foi possível salvar.');}finally{salvar(false);}
      }}>
        <h2>{edicao.id?'Editar tarefa':'Nova tarefa'}</h2>
        <label>Tarefa<input ref={titulo} className="controle block w-full" name="title" maxLength={120} defaultValue={edicao.title} required pattern=".*\S.*"/></label>
        <div className="grid gap-3 md:grid-cols-3">
          <label>Responsável<select name="owner" className="controle block w-full" defaultValue={edicao.owner_id??''}><option value="">Sem responsável</option>{dados.admins.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
          <label>Prazo<input className="controle block w-full" type="date" min="1000-01-01" max="9999-12-31" name="due" defaultValue={edicao.due_on??''}/></label>
          <label>Situação<select className="controle block w-full" name="state" defaultValue={edicao.state}>{Object.entries(situacoes).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        </div>
        <label>Notas da organização<textarea name="notes" className="controle block w-full" rows={3} maxLength={1000} defaultValue={edicao.notes}/></label>
        {!!mudou&&<p role="alert">Outra pessoa atualizou a tarefa. Copie suas notas, cancele e abra a nova versão.</p>}
        <div className="flex flex-wrap gap-3"><Button disabled={ocupado||!!mudou}>{ocupado?'Salvando…':'Salvar tarefa'}</Button><Button type="button" variant="outline" disabled={ocupado} onClick={()=>{editar(undefined);falhar('');consultar(n=>n+1);}}>Cancelar</Button></div>
      </form>}
      <section className="folha">
        <div className="space-y-4 p-4"><h2>Planejamento do casal</h2>
          <p>{abertas.length} em aberto · {atrasadas.length} em atraso · {concluidas} {concluidas===1?'concluída':'concluídas'}</p>
          <div className="flex flex-wrap gap-2">{Object.entries(filtros).map(([k,v])=><button key={k} className="filtro" aria-pressed={filtro===k} onClick={()=>filtrar(k)}>{v}</button>)}</div>
          <div className="grid gap-3 sm:grid-cols-2"><input type="search" className="controle" aria-label="Buscar nas tarefas" placeholder="Buscar nas tarefas e notas" value={termo} onChange={e=>buscar(e.target.value)}/>
          <select className="controle" aria-label="Filtrar por responsável" value={responsavel} onChange={e=>selecionar(e.target.value)}><option value="">Todos os responsáveis</option><option value="null">Sem responsável</option>{dados.admins.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
        </div>
        {!visiveis.length&&<p className="p-4">Nenhuma tarefa neste filtro.</p>}
        {visiveis.map(t=><article key={t.id} className="linha"><div className="min-w-0 [overflow-wrap:anywhere]"><h3 className="font-semibold">{t.title}</h3>
          <p className="mt-1 text-sm">{situacoes[t.state]} · {dados.admins.find(a=>a.id===t.owner_id)?.name??(t.owner_id?'Reatribuir':'Sem responsável')} · <span className={atrasadas.includes(t)?'font-semibold text-destructive':''}>{atrasadas.includes(t)?'Atrasada · ':''}{t.due_on?.split('-').reverse().join('/')??'Sem prazo'}</span></p>
          {t.notes&&<p className="mt-1 whitespace-pre-wrap text-sm">{t.notes}</p>}</div>
          <button className="min-h-11 shrink-0 px-2 underline" aria-label={`Editar: ${t.title}`} disabled={!!edicao||!!erro} onClick={e=>{origem.current=e.currentTarget;avisar('');editar(t);}}>Editar</button>
        </article>)}
      </section>
    </>}
    <PendenciasDaOrganizacao/>
  </main>;
}
