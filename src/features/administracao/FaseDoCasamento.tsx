import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { pedirAoConvite } from '../presenca/apiDeConvites';
import AtalhosDoCasamento from '../casamento/AtalhosDoCasamento';
import { faseDoSite, fases, type Fase } from '../casamento/fases';
import { useCaderno } from './caderno';

const configuracao=z.object({ok:z.literal(true),phase:faseDoSite,revision:z.number().int().nonnegative()});
export default function FaseDoCasamento(){
  const {csrf,familias}=useCaderno();
  const [atual,guardar]=useState<z.output<typeof configuracao>>();
  const [fase,escolher]=useState<Fase>('save_date');
  const [erro,falhar]=useState('');
  const [salvando,salvar]=useState(false);
  const [sucesso,avisar]=useState(false);
  const [tentativa,reler]=useState(0);
  useEffect(()=>{
    let ativo=true;
    void pedirAoConvite('convites',csrf,{action:'admin_phase_read'},configuracao).then(r=>{
      if(ativo){guardar(r);escolher(r.phase);}
    }).catch((e:Error)=>{if(ativo)falhar(e.message);});
    return ()=>{ativo=false;};
  },[csrf,tentativa]);
  const ativados=familias.filter(f=>f.responsible_account_id);
  return <section id="fase-do-site" className="my-5 space-y-4 rounded border bg-white p-5">
    <h2>Fase do casamento</h2>
    {erro && <div role="alert">{erro} <Button variant="outline" onClick={()=>{guardar(undefined);falhar('');reler(n=>n+1);}}>Recarregar fase</Button></div>}
    {!atual && !erro && <p role="status">Consultando fase…</p>}
    {atual && <>
      <p>Em uso: <strong>{fases[atual.phase].nome}</strong>. A mudança é manual e imediata para quem abrir a página. Não muda prazos, divulgações nem envios.</p>
      <label className="block">Prévia da página inicial<select id="seletor-fase" className="mt-1 block min-h-11 max-w-full rounded border p-2" disabled={salvando||!!erro} value={fase} onChange={e=>{escolher(faseDoSite.parse(e.target.value));avisar(false);}}>
        {faseDoSite.options.map(f=><option key={f} value={f}>{fases[f].nome}</option>)}
      </select></label>
      <div ref={node=>{node?.setAttribute('inert','');}} className="border-y py-2"><AtalhosDoCasamento fase={fase}/></div>
      <p className="sr-only" aria-live="polite">{fases[fase].destaque||'Como chegar, salvar a data e traje'}</p>
      <p className="text-sm">{fase==='today'||fase==='thanks'?'Destaque antes da aquarela.':'Atalhos logo após a aquarela.'} Prévia de visitante sem login. {fase==='today'&&'Confira a data antes de aplicar. Mesa e viagem aparecem somente para famílias autorizadas.'}</p>
      <div className="flex flex-wrap gap-3"><Button id="aplicar-fase" disabled={salvando||!!erro||atual.phase===fase} onClick={async()=>{
        salvar(true);avisar(false);
        try{
          const r=await pedirAoConvite('convites',csrf,{action:'admin_phase_update',phase:fase,revision:atual.revision,confirm:true},configuracao);
          guardar(r);avisar(true);
        }catch(e){falhar(e instanceof Error?e.message:'Não foi possível salvar.');}finally{salvar(false);}
      }}>{salvando?'Aplicando…':'Confirmar e aplicar fase'}</Button>
      <Button variant="outline" disabled={salvando||atual.phase===fase} onClick={()=>escolher(atual.phase)}>Cancelar prévia</Button></div>
      {sucesso && <p role="status">Fase aplicada.</p>}
    </>}
    {!!familias.length && <div className="border-t pt-3"><h3>Uso dos convites · famílias</h3><p>{familias.length} cadastradas · {ativados.length} com vínculo · {ativados.filter(f=>!f.has_receipt).length} com vínculo e sem resposta vigente · {familias.filter(f=>f.has_receipt).length} com resposta vigente.</p></div>}
  </section>;
}
