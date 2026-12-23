import { useEffect, useState } from 'react';
import { z } from 'zod';
import { pedirAoConvite, pontoVan } from './apiDeConvites';
import { hoteisIndicados } from '../casamento/conteudo';

const avisos=z.object({ok:z.literal(true),news:z.array(z.object({subject:z.string(),message:z.string()})),seats:z.array(z.object({display_name:z.string(),leg:z.enum(['out','back']),stop_code:pontoVan,starts_at:z.string()}))});
export default function AvisosDaFamilia({id,csrf}:{id:number;csrf:string}){
  const [dados,exibir]=useState<z.output<typeof avisos>>();
  const [erro,falha]=useState(false);
  const [versao,atualizar]=useState(0);
  useEffect(()=>{
    let ativo=true;
    function carregar(){exibir(undefined);falha(false);atualizar(n=>n+1);}
    window.addEventListener('logistica-salva',carregar);
    void pedirAoConvite('convites',csrf,{action:'family_news',group_id:id},avisos).then(r=>{if(ativo)exibir(r);}).catch(()=>{if(ativo)falha(true);});
    return ()=>{ativo=false;window.removeEventListener('logistica-salva',carregar);};
  },[id,csrf,versao]);
  useEffect(()=>{if(dados?.seats.length&&location.hash==='#viagem')document.getElementById('viagem')?.focus();},[dados]);
  if(erro)return <p role="alert">Não conseguimos consultar avisos e viagens. <button className="underline" onClick={()=>atualizar(n=>n+1)}>Tentar novamente</button></p>;
  if(!dados)return <p role="status">Consultando avisos…</p>;
  return <section aria-label="Avisos da família" className="space-y-2 break-words">
    {dados.seats.length>0&&<div id="viagem" tabIndex={-1} className="rounded border p-4"><h2 className="font-display text-2xl">Lugares confirmados na van</h2>{dados.seats.map((s,i)=><p key={i}>{s.display_name} · {s.leg==='out'?'Ida de':'Volta para'} {hoteisIndicados[s.stop_code==='hotel1'?0:1]?.nome??(s.stop_code==='hotel1'?'Hotel 1':'Hotel 2')} · {new Date(s.starts_at.replace(' ','T')+'Z').toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'})}</p>)}</div>}
    {dados.news.length>0&&<details className="rounded border p-4"><summary className="cursor-pointer">Recados para vocês ({dados.news.length})</summary>{dados.news.map((n,i)=><article className="mt-3 border-t pt-3" key={i}><strong>{n.subject}</strong><p className="whitespace-pre-wrap">{n.message}</p></article>)}</details>}
  </section>;
}
