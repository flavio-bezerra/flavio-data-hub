import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { convidados, useCaderno } from './caderno';
export default function PainelDeMesas(){
  const {familias,comunicar,buscar,escolherHotel,selecionar}=useCaderno();
  const [limite,setLimite]=useState('');const navegar=useNavigate();
  const mesas=[null,...Array.from(new Set(familias.flatMap(f=>f.table_number?[f.table_number]:[]))).sort((a,b)=>a-b)];
  return <main><div className="linha-titulo"><h1>Mesas</h1><Link className="atalho" to={convidados}>Distribuir famílias →</Link></div>
    <label className="flex flex-wrap items-center gap-3">Simular lugares por mesa<input type="number" min={1} max={999} placeholder="Opcional" className="controle w-32" value={limite} onChange={e=>setLimite(e.target.value)}/></label>
    <div className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">{mesas.map(mesa=>{
      const grupos=familias.filter(f=>f.table_number===mesa);const ocupacao=grupos.reduce((n,f)=>n+f.confirmed,0);
      const publicadas=grupos.filter(f=>f.table_visible);const destinatarios=publicadas.filter(f=>f.confirmed);
      return <section className="folha" key={mesa??'none'}><h2>{mesa?`Mesa ${mesa}`:'Sem mesa'}</h2><div className="grid gap-3 p-4">
        <p><strong>{ocupacao} {mesa?'lugares ocupados':'pessoas a distribuir'}</strong> · {grupos.filter(f=>f.confirmed).length} famílias com presença</p>
        {mesa&&<p>{publicadas.length===0?'Privada':publicadas.length===grupos.length?'Divulgada':`Divulgada para ${publicadas.length} famílias`}</p>}
        {mesa&&Number(limite)>0&&ocupacao>Number(limite)&&<p role="alert">{ocupacao-Number(limite)} acima da capacidade simulada</p>}
        {!!grupos.length&&<details><summary>Todas as famílias ({grupos.length})</summary>{grupos.map(f=><div key={f.id} className="border-t py-2"><strong>{f.label}</strong> · {f.situacao}{mesa?(f.table_visible?' · divulgada':' · privada'):''}<p className="text-sm">{f.presentes.map(p=>p.display_name).join(', ')}</p></div>)}</details>}
        <div className="flex flex-wrap gap-2"><Link className="atalho" to={`${convidados}?mesa=${mesa??'none'}`}>Ver ou mover</Link>
        {mesa&&<Button variant="outline" onClick={()=>{buscar('');escolherHotel('');selecionar([]);navegar(`${convidados}?destino=${mesa}`);}}>Adicionar famílias</Button>}
        {!!destinatarios.length&&<Button variant="outline" onClick={()=>comunicar({ids:destinatarios.map(f=>f.id),modelo:'table'})}>Preparar aviso</Button>}</div>
      </div></section>;
    })}</div></main>;
}
