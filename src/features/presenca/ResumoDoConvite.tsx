import { useEffect } from 'react';
import type { z } from 'zod';
import { casamento } from '../casamento/conteudo';
import { detalhesDoConvite, rotulosTransporte } from './apiDeConvites';

export default function ResumoDoConvite({dados,ids}:{dados:z.output<typeof detalhesDoConvite>;ids:number[]}){
  const {group,guests}=dados;
  const modos=new Set(guests.filter(p=>ids.includes(p.id)).map(p=>p.arrival_override??group.arrival_mode));
  const van=modos.has('van');
  useEffect(()=>{
    if(location.hash==='#mesa')document.getElementById('mesa')?.focus();
  },[]);
  return <div className="resumo-familiar">
    <p className="text-lg">{casamento.data} · {casamento.horario}</p>
    <h3>{ids.length===0?'Resposta registrada sem presenças':ids.length===1?'1 presença confirmada':`${ids.length} presenças confirmadas`}</h3>
    {!!ids.length && <dl>
      <div><dt>Hospedagem</dt><dd>{group.lodging_intent==='no'?'Sem hospedagem':group.lodging_intent==='yes'?group.hotel_name||'Hotel a definir':'A definir'}</dd></div>
      <div><dt>Transporte</dt><dd>{Array.from(modos,m=>rotulosTransporte[m]).join(' · ')}</dd></div>
      <div id="mesa" tabIndex={-1}><dt>Mesa</dt><dd>{group.table_visible===false?'Ainda não divulgada':group.table_number??'Ainda não divulgada'}</dd></div>
    </dl>}
    {van&&<p>O interesse na van não garante lugar. Confira os embarques divulgados nos avisos da família.</p>}
    <div className="flex flex-wrap gap-x-4"><a href="#comprovante-presenca" className="acao-secundaria">Ver comprovante</a>{!!ids.length&&<a href="#logistica" className="acao-secundaria">Hospedagem e transporte</a>}</div>
  </div>;
}
