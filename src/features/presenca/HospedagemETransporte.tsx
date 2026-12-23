import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { hoteisIndicados } from '@/features/casamento/conteudo';
import { detalhesDoConvite, hospedagem, pedirAoConvite, rotulosTransporte, transporte } from './apiDeConvites';
const salvo = z.object({ ok: z.literal(true) });

export default function HospedagemETransporte({ dados, presentes, csrf, aoSalvar }: { dados: z.output<typeof detalhesDoConvite>; presentes: { id: number; full_name: string }[]; csrf: string; aoSalvar:(valor:z.output<typeof detalhesDoConvite>)=>void }) {
  const { group, guests } = dados;
  const [hotel, setHotel] = useState(group.hotel_name ?? '');
  const [escolha, setEscolha] = useState(() => hoteisIndicados.find(h=>h.nome===group.hotel_name)?.nome ?? (group.hotel_name?'other':''));
  const [intencao, setIntencao] = useState(group.lodging_intent);
  const [chegada, setChegada] = useState(group.arrival_mode);
  const [excecoes, setExcecoes] = useState(Object.fromEntries(guests.map(p => [p.id, p.arrival_override ?? ''])));
  const [viagens,editarViagens]=useState<Record<number,{leg:string;stop:string}>>(()=>Object.fromEntries(guests.map(p=>[p.id,{leg:p.van_leg??'',stop:p.van_stop??''}])));
  const passageiros=presentes.filter(p=>(excecoes[p.id]||chegada)==='van');
  const [ocupado, setOcupado] = useState(false);
  const [estado, setEstado] = useState<{ erro: boolean; texto: string }>();
  const campo = 'mt-1 block min-h-11 w-full rounded border bg-white p-2';
  useEffect(()=>{if(location.hash==='#logistica')document.getElementById('logistica')?.focus();},[]);
  const pendencias=[intencao==='undecided'?'hospedagem':intencao==='yes'&&!hotel.trim()?'nome do hotel':'',presentes.some(p=>(excecoes[p.id]||chegada)==='undecided')?'transporte':'',passageiros.some(p=>!viagens[p.id].leg||!viagens[p.id].stop)?'ponto ou trecho da van':''].filter(Boolean);
  return <details id="logistica" tabIndex={-1} className="scroll-mt-20 rounded border p-4" open>
    <summary className="cursor-pointer font-medium">Hospedagem e transporte <span className="text-sm text-muted-foreground">(opcional)</span></summary>
    <p className="mt-2 text-sm" aria-live="polite">{pendencias.length?`Quando souberem, contem para nós: ${pendencias.join(', ')}.`:'Os campos estão preenchidos. Salve se fez alterações.'} Alterar o ponto, o trecho ou o transporte pode liberar um lugar já reservado.</p>
    <p className="mt-2 text-sm">A van é gratuita na ida e na volta. Vamos divulgar os horários mais perto da festa. Informar interesse aqui não reserva hotel nem lugar na van.</p>
    <form className="mt-3 grid gap-3" onSubmit={async e => {
      e.preventDefault(); if (ocupado) return; setOcupado(true); setEstado(undefined);
      try {
        const trips=passageiros.map(p=>({guest_id:p.id,leg:viagens[p.id].leg||null,stop:viagens[p.id].stop||null}));
        const overrides = presentes.filter(p => excecoes[p.id]).map(p => ({ guest_id: p.id, mode: excecoes[p.id] }));
        await pedirAoConvite('convites', csrf, { action: 'logistics_save', group_id: group.id, lodging_intent: intencao, hotel_name: hoteisIndicados.length ? (escolha==='other'?hotel.trim():escolha) : hotel.trim(), arrival_mode: chegada, overrides, trips }, salvo);
        window.dispatchEvent(new Event('logistica-salva'));
        const atualizado=await pedirAoConvite('convites',csrf,{action:'read',group_id:group.id},detalhesDoConvite).catch(()=>null);
        if(!atualizado){setEstado({erro:true,texto:'Preferências salvas. Reabra o convite para atualizar o resumo.'});return;}
        aoSalvar(atualizado);
        setEstado({ erro: false, texto: 'Preferências salvas. Seu comprovante não mudou.' });
      } catch (e) { setEstado({ erro: true, texto: e instanceof Error ? e.message : 'Não foi possível salvar.' }); }
      finally { setOcupado(false); }
    }}>
      <div className="grid gap-3 sm:grid-cols-2"><label>Pretendem se hospedar?<select className={campo} value={intencao} onChange={e => setIntencao(hospedagem.parse(e.target.value))}><option value="undecided">Ainda não decidimos</option><option value="no">Não vamos nos hospedar</option><option value="yes">Pretendemos nos hospedar</option></select></label>
      <label>Como a família pretende chegar?<select className={campo} value={chegada} onChange={e => setChegada(transporte.parse(e.target.value))}>{transporte.options.map(m => <option key={m} value={m}>{rotulosTransporte[m]}</option>)}</select></label></div>
      {intencao === 'yes' && hoteisIndicados.length > 0 && <label>Onde pretendem se hospedar?<select className={campo} value={escolha} onChange={e=>setEscolha(e.target.value)}><option value="">Ainda não escolhemos</option>{hoteisIndicados.map(h=><option key={h.nome} value={h.nome}>{h.nome}</option>)}<option value="other">Outro hotel</option></select></label>}
      {intencao === 'yes' && (!hoteisIndicados.length || escolha==='other') && <label>Nome do hotel, se já souberem<input className={campo} maxLength={160} value={hotel} onChange={e => setHotel(e.target.value)}/></label>}
      {(presentes.length > 1||presentes.some(p=>excecoes[p.id])) && <details><summary className="min-h-11 cursor-pointer py-2">Alguém vai de outro jeito?</summary><div className="grid gap-3 sm:grid-cols-2">{presentes.map(p => <label key={p.id}>{p.full_name}<select className={campo} value={excecoes[p.id] ?? ''} onChange={e => setExcecoes({ ...excecoes, [p.id]: e.target.value as typeof excecoes[number] })}><option value="">Mesmo transporte da família</option>{transporte.options.map(m => <option key={m} value={m}>{rotulosTransporte[m]}</option>)}</select></label>)}</div></details>}
      {passageiros.length>0&&<section className="grid gap-3 border-t pt-3"><h3 className="text-xl">Quem pretende usar a van?</h3><p className="text-sm">O ponto pode ser diferente do hotel onde vocês vão ficar. Para a volta, indique onde prefere descer.</p>
        {passageiros.map(p=><fieldset className="grid min-w-0 gap-2 sm:grid-cols-2" key={p.id}><legend>{p.full_name}</legend>
          <label>Trecho<select className={campo} value={viagens[p.id].leg} onChange={e=>editarViagens({...viagens,[p.id]:{...viagens[p.id],leg:e.target.value}})}><option value="">A decidir</option><option value="both">Ida e volta</option><option value="out">Só ida</option><option value="back">Só volta</option></select></label>
          <label>Ponto da van<select className={campo} value={viagens[p.id].stop} onChange={e=>editarViagens({...viagens,[p.id]:{...viagens[p.id],stop:e.target.value}})}><option value="">A decidir</option><option value="hotel1">{hoteisIndicados[0]?.nome??'Hotel 1 · a divulgar'}</option><option value="hotel2">{hoteisIndicados[1]?.nome??'Hotel 2 · a divulgar'}</option></select></label>
        </fieldset>)}
      </section>}
      <Button className="justify-self-start" disabled={ocupado}>{ocupado ? 'Salvando…' : 'Salvar hospedagem e transporte'}</Button>
      {estado && <p role={estado.erro ? 'alert' : 'status'}>{estado.texto}</p>}
    </form>
  </details>;
}
