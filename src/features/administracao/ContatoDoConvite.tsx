import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { numeroDeConvites, pedirAoConvite } from '../presenca/apiDeConvites';
import { type Familia, useCaderno } from './caderno';
import { conviteInicial, personalizar } from './MensagensWhatsApp';

const contato=z.object({ok:z.literal(true),revision:numeroDeConvites,recipient:z.string().nullable(),phone:z.string().nullable()});
export default function ContatoDoConvite({grupo,link,gerar,copiar,ocupado,proxima}:{grupo:Familia;link:string;gerar:()=>void;copiar:(s:string)=>Promise<void>;ocupado:boolean;proxima:()=>void}){
  const {csrf}=useCaderno();
  const [dados,definir]=useState<z.output<typeof contato>>();
  const [edicao,editar]=useState(false);
  const [salvando,salvar]=useState(false);
  const [erro,falha]=useState('');
  const [simular,simulacao]=useState(false);
  const id=grupo.id;
  useEffect(()=>{
    let ativo=true;
    void pedirAoConvite('convites',csrf,{action:'admin_delivery_contact',group_id:id},contato).then(r=>{if(ativo)definir(r);}).catch(e=>{if(ativo)falha(e.message);});
    return ()=>{ativo=false;};
  },[id,csrf]);
  const texto=personalizar(conviteInicial,dados?.recipient||grupo.label,grupo.label,link);
  const local=import.meta.env.MODE==='convites-local'||location.protocol!=='https:';
  return <section className="folha space-y-3 p-4" aria-label="Distribuição do convite"><h2 className="text-xl">Convite pelo WhatsApp</h2>
    {erro&&<p role="alert">{erro}</p>}
    {dados && (edicao||!dados.phone?<form className="grid gap-2" onSubmit={async e=>{
      e.preventDefault();const data=new FormData(e.currentTarget);salvar(true);falha('');
      try{definir(await pedirAoConvite('convites',csrf,{action:'admin_delivery_contact',group_id:id,revision:dados.revision,recipient:data.get('recipient'),phone:data.get('phone')},contato));editar(false);}
      catch(e){falha(e instanceof Error?e.message:'Confira o contato.');}finally{salvar(false);}
    }}><label>Quem recebe o convite?<input required className="controle w-full" maxLength={160} name="recipient" defaultValue={dados.recipient??''}/></label><label>WhatsApp com DDD<input required className="controle w-full" maxLength={32} type="tel" name="phone" defaultValue={dados.phone??''}/></label><Button variant="outline" disabled={salvando}>Salvar contato</Button></form>:<p>{dados.recipient} · {dados.phone} <button className="underline" onClick={()=>editar(true)}>Corrigir</button></p>)}
    {!link?<Button disabled={ocupado} onClick={gerar}>Gerar link privado</Button>:<><textarea className="controle w-full" rows={6} aria-label="Mensagem do convite" readOnly value={texto}/><div className="flex flex-wrap gap-2"><Button onClick={()=>void copiar(texto)}>Copiar mensagem</Button>
      {dados?.phone&&!edicao&&<Button variant="outline" onClick={()=>{if(local){simulacao(true);return;}if(window.confirm(`Abrir conversa com ${dados.recipient} · ${dados.phone}? Cole a mensagem copiada e confira antes de enviar.`))window.open(`https://wa.me/${dados.phone.slice(1)}`,'_blank','noopener,noreferrer');}}>{local?'Simular WhatsApp':'Abrir WhatsApp'}</Button>}</div>
      {simular&&<p role="status">Simulação: nenhuma conversa aberta e nenhuma mensagem enviada.</p>}
      {!grupo.whatsapp_contacted_at&&<Button variant="outline" disabled={ocupado} onClick={proxima}>Registrar contato e avançar</Button>}
    </>}
    <p className="text-sm">Contato da organização, separado do telefone informado na confirmação. O envio é manual.</p>
  </section>;
}
