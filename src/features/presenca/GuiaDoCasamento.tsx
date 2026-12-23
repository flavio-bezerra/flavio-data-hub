import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { casamento, hoteisIndicados, orientacoes } from '../casamento/conteudo';
import { detalhesDoConvite, pedirAoConvite, pontoVan } from './apiDeConvites';
import CartaoDoCasamento from './CartaoDoCasamento';

const viagens = z.object({ok:z.literal(true),seats:z.array(z.object({display_name:z.string(),leg:z.enum(['back','out']),stop_code:pontoVan,starts_at:z.string()}))});
const horaLocal = new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});

export default function GuiaDoCasamento({id,csrf,protocolo}:{id:number;csrf:string;protocolo:string}){
  const {hash}=useLocation();
  const botao=useRef<HTMLButtonElement>(null);
  const [consulta,abrir]=useState(0);
  const [erro,avisar]=useState('');
  const [guia,mostrar]=useState<{familia:string;linhas:string[];gerado:string}>();
  useEffect(()=>{
    function limpar(){abrir(0);mostrar(undefined);avisar('');}
    window.addEventListener('logistica-salva',limpar);
    if(hash==='#meu-guia'){botao.current?.focus();abrir(1);}
    return ()=>window.removeEventListener('logistica-salva',limpar);
  },[hash]);
  useEffect(()=>{
    if(!consulta)return;
    let ativo=true;
    async function carregar(){
      const [{group,guests},{seats}]=await Promise.all([
        pedirAoConvite('convites',csrf,{action:'read',group_id:id},detalhesDoConvite),
        pedirAoConvite('convites',csrf,{action:'family_news',group_id:id},viagens),
      ]);
      if(!ativo)return;
      const presentes=guests.filter(p=>p.attendance==='yes');
      if(group.id!==id||group.receipt?.protocol!==protocolo||!presentes.length)throw Error('A resposta mudou. Reabra Meu convite antes de gerar o guia.');
      const linhas=[`${casamento.data} · ${casamento.horario}`,casamento.local,casamento.endereco,casamento.cidade,
        `Traje: ${orientacoes.find(item=>item.id==='traje')?.destaque}`,
        `${presentes.length} ${presentes.length===1?'presença confirmada':'presenças confirmadas'}${group.table_number&&group.table_visible!==false?' · Mesa '+group.table_number:''}`];
      if(seats.length){
        linhas.push('Van gratuita · lugares confirmados');
        for(const s of seats.sort((a,b)=>a.starts_at.localeCompare(b.starts_at))){
          const hotel=hoteisIndicados[s.stop_code==='hotel1'?0:1].nome;
          const hora=horaLocal.format(new Date(s.starts_at.replace(' ','T')+'Z'));
          linhas.push(`${s.display_name}\n${s.leg==='out'?'Ida de '+hotel:'Volta do '+casamento.local+' para '+hotel} · ${hora}`);
        }
      }else if(presentes.some(p=>(p.arrival_override??group.arrival_mode)==='van')){
        linhas.push('Van gratuita · sem lugares divulgados para esta família. Consulte Meu convite.');
      }
      mostrar({familia:group.label,linhas,gerado:horaLocal.format(new Date())});
    }
    void carregar().catch(e=>{if(ativo)avisar(e instanceof Error?e.message:'Não conseguimos consultar o guia.');});
    return ()=>{ativo=false;};
  },[consulta,csrf,id,protocolo]);
  return <section id="meu-guia" className="scroll-mt-28 space-y-3">
    <Button type="button" ref={botao} className="min-h-11" aria-expanded={!!consulta} onClick={()=>{mostrar(undefined);avisar('');abrir(consulta?0:1);}}>{consulta?'Fechar guia':'Meu guia do casamento'}</Button>
    {!!consulta&&<>
      {!erro&&!guia&&<p role="status">Conferindo os dados da família…</p>}
      {erro&&<p role="alert">{erro}</p>}
      {guia&&<CartaoDoCasamento {...guia}/>}
      {(erro||guia)&&<button type="button" className="min-h-11 underline" onClick={()=>{avisar('');mostrar(undefined);abrir(n=>n+1);}}>Atualizar guia</button>}
    </>}
  </section>;
}
