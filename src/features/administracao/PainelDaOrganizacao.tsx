import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { pedirAoConvite } from '../presenca/apiDeConvites';
import { convidados, filas, useCaderno } from './caderno';
import PendenciasDaOrganizacao from './PendenciasDaOrganizacao';

export default function PainelDaOrganizacao(){
  const {familias,csrf,versao}=useCaderno();
  const [prazo,definirPrazo]=useState('Consultando…');
  useEffect(()=>{
    let ativo=true;
    void pedirAoConvite('convites',csrf,{action:'public_deadline'},z.object({deadline:z.string().datetime().nullable()})).then(({deadline})=>{
      if(ativo)definirPrazo(deadline?`${Date.parse(deadline)<=Date.now()?'Encerrado em':'Até'} ${new Date(deadline).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'})} · SP`:'Sem data limite');
    }).catch(()=>{if(ativo)definirPrazo('Prazo indisponível');});return ()=>{ativo=false;};
  },[csrf,versao]);
  const pessoas=familias.flatMap(f=>f.people);const presentes=familias.flatMap(f=>f.presentes);
  const completas=familias.filter(filas.complete.atende);
  const respostas=completas.reduce((n,f)=>n+f.total,0);
  const totais=[['Convidados',pessoas.length,'all'],['Vão à festa',presentes.length,'attending'],['Não vão',respostas-presentes.length,'refusal'],['Sem resposta vigente',pessoas.length-respostas,'awaiting']] as const;
  return <main>
    <div className="linha-titulo"><h1>Visão geral</h1><Link to="/administracao/configuracoes" className="text-sm underline underline-offset-4">Confirmações · {prazo}</Link></div>
    <section className="folha" aria-label="Presença por pessoa">
      <div className="placar">{totais.map(([nome,n,slug])=><Link key={slug} to={`${convidados}?situacao=${slug}`}><b>{n}</b>{nome}</Link>)}</div>
      <div className="p-5"><progress aria-label="Pessoas com resposta vigente" value={respostas} max={pessoas.length||1}/>
        <div className="flex flex-wrap justify-between gap-2 text-sm"><span>{pessoas.length?`${Math.round(100*respostas/pessoas.length)}% das pessoas com resposta`:'Nenhum convidado cadastrado'}</span><Link className="underline" to={`${convidados}?situacao=complete`}>{completas.length} de {familias.length} famílias responderam</Link></div>
      </div>
    </section>
    <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]"><PendenciasDaOrganizacao/>
      <section className="folha"><h2>Planejamento</h2>
        <Link className="linha" to="/administracao/pendencias"><span>Tarefas, responsáveis e prazos</span><b>Ver pendências →</b></Link>
        <Link className="linha" to="/administracao/mesas"><span>Mesas com presença</span><b>{new Set(familias.filter(f=>f.confirmed&&f.table_number).map(f=>f.table_number)).size}</b></Link>
        <Link className="linha" to="/administracao/logistica"><span>Interesse em hotel</span><b>{familias.filter(filas.lodging.atende).reduce((n,f)=>n+f.confirmed,0)} pessoas</b></Link>
        <Link className="linha" to="/administracao/logistica"><span>Interesse em van</span><b>{presentes.filter(p=>p.mode==='van').length} pessoas</b></Link>
        <Link className="linha" to="/administracao/convites"><span>Convites vinculados</span><b>{familias.length-familias.filter(filas.unclaimed.atende).length} de {familias.length}</b></Link>
        <Link className="linha" to={`${convidados}?situacao=no_email`}><span>Sem e-mail disponível</span><b>{familias.filter(filas.no_email.atende).length} famílias</b></Link>
      </section>
    </div>
  </main>;
}
