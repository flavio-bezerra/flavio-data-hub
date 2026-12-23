import { useState } from 'react';
import ExportacaoWhatsApp from './ExportacaoWhatsApp';
import { Button } from '@/components/ui/button';
import { z } from 'zod';
import { pedirAoConvite } from '../presenca/apiDeConvites';
import { useCaderno, type Familia } from './caderno';

function exportar(grupos:Familia[]){
  const campos=[['Família','Convite','Pessoas','Confirmados','Resposta','Vínculo','WhatsApp','Mesa','Divulgação','Hotel','Transporte'],...grupos.map(f=>[f.label,f.external_id??f.id,f.total,f.confirmed,f.situacao,f.responsible_account_id?'Sim':'Não',f.whatsapp_contacted_at??'',f.table_number??'',f.table_visible?'Sim':'Não',f.hotel_name??'',f.presentes.map(p=>p.mode).join(', ')])];
  const csv=campos.map(linha=>linha.map(valor=>'"'+String(valor).replace(/[\r\n\t]/g,' ').replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='familias.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
export default function AcoesDaSelecao({grupos,ocultas,destino}:{grupos:Familia[];ocultas:number;destino:string}){
  const {csrf,familias,atualizar,comunicar,selecionar}=useCaderno();
  const [mesa,setMesa]=useState(destino);const [mostrar,divulgar]=useState(false);
  const [operacao,setOperacao]=useState<'mesa'|'csv'|'lote'|'lembretes'|''>(destino?'mesa':'');
  const [erro,setErro]=useState('');const [ocupado,aguardar]=useState(false);const [copiada,copiar]=useState<number>();
  const ids=grupos.map(f=>f.id);const pendentes=grupos.filter(f=>!f.has_receipt);
  const ocupacao=familias.filter(f=>f.table_number===Number(mesa)||ids.includes(f.id)).reduce((n,f)=>n+f.confirmed,0);
  const comunicarCom=(modelo:'message'|'reminder'|'reconfirm')=>comunicar({modelo,ids});
  return <section className="folha space-y-3 p-4" aria-label="Ações da seleção">
    <div className="flex flex-wrap items-center gap-3"><b>{ids.length} selecionada(s){ocultas?` · ${ocultas} fora do filtro`:''}</b><button disabled={ocupado} className="underline" onClick={()=>selecionar([])}>Limpar seleção</button></div>
    <fieldset disabled={ocupado} className="flex flex-wrap gap-2">
      <Button onClick={()=>comunicarCom('message')}>Preparar e-mail</Button>
      <Button variant="outline" disabled={!pendentes.length} onClick={()=>comunicarCom(pendentes.every(f=>f.reconfirmar)?'reconfirm':'reminder')}>Lembrar por e-mail</Button>
      <Button variant="outline" disabled={!pendentes.length} onClick={()=>setOperacao('lembretes')}>Copiar lembrete</Button>
      <Button onClick={()=>setOperacao('lote')}>Exportar para WhatsApp</Button>
      <Button variant="outline" onClick={()=>setOperacao('mesa')}>Atribuir mesa</Button>
      <Button variant="outline" onClick={()=>setOperacao('csv')}>Exportar CSV</Button>
    </fieldset>
    {operacao&&<div className="grid gap-3 border-t pt-3">
      {operacao==='lote'&&<ExportacaoWhatsApp key={ids.join()} ids={ids}/>}
      {operacao!=='lembretes'&&operacao!=='lote'&&<p className="max-h-28 overflow-auto text-sm">{grupos.map(f=>`${f.label} (${f.table_number?'mesa '+f.table_number:'sem mesa'}${f.table_visible?', divulgada':''})`).join(' · ')}</p>}
      {operacao==='lembretes'&&pendentes.map(f=><Button key={f.id} variant="outline" onClick={async()=>{try{await navigator.clipboard.writeText(`Olá, ${f.label}! ${f.reconfirmar?'Atualizamos seu convite. Poderiam confirmar novamente?':'Já sabem quem vai à festa?'} Abram o convite que enviamos ou acessem ${location.origin}/meu-convite. Com carinho, Victória e Flávio`);copiar(f.id);}catch{setErro('Não foi possível copiar.');}}}>{copiada===f.id?'Copiado · ':'Copiar lembrete · '}{f.label}</Button>)}
      {operacao==='csv'&&<><p>O arquivo contém dados pessoais. Salve apenas em local privado.</p><Button onClick={()=>{exportar(grupos);setOperacao('');}}>Confirmar download</Button></>}
      {operacao==='mesa'&&<form className="grid gap-2" onSubmit={async e=>{
        e.preventDefault();if(ocupado||!window.confirm(`Aplicar ${mesa?`mesa ${mesa} ${mostrar?'divulgada':'privada'}`:'remoção de mesa'} a ${ids.length} família(s), inclusive as fora do filtro?`))return;
        aguardar(true);setErro('');try{
          await pedirAoConvite('convites',csrf,{action:'admin_tables',table_number:mesa?Number(mesa):null,table_visible:mostrar,families:grupos.map(f=>({id:f.id,number:f.table_number,visible:f.table_visible}))},z.object({ok:z.literal(true)}));
          atualizar();selecionar([]);
        }catch(e){setErro(e instanceof Error?e.message:'Revise a seleção.');}finally{aguardar(false);}
      }}>
        <label>Mesa de destino <input type="number" className="controle w-28" min={1} max={999} value={mesa} onChange={e=>{setMesa(e.target.value);divulgar(false);}}/></label>
        <p>{mesa?`Ocupação prevista: ${ocupacao} pessoas. A visibilidade anterior será substituída.`:'Em branco: retirar as famílias das mesas atuais.'}</p>
        <label><input type="checkbox" disabled={!mesa} checked={mostrar} onChange={e=>divulgar(e.target.checked)}/> Divulgar em Meu convite e liberar para e-mail</label>
        <Button disabled={ocupado}>{mesa?`Aplicar mesa ${mesa} · ${mostrar?'divulgada':'privada'}`:'Retirar das mesas'}</Button>
      </form>}
      <button className="underline" disabled={ocupado} onClick={()=>setOperacao('')}>Cancelar</button>
    </div>}
    {erro&&<p role="alert">{erro}</p>}
  </section>;
}
