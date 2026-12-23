import { useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { pedirAoConvite } from '../presenca/apiDeConvites';
import { useCaderno } from './caderno';
import { baixarCsv, conviteInicial, personalizar } from './MensagensWhatsApp';

const contato=z.object({recipient:z.string(),label:z.string(),phone:z.string(),ref:z.string()});
const previa=z.object({ok:z.literal(true),digest:z.string(),rows:z.array(contato),skip:z.array(z.object({label:z.string(),reason:z.string()}))});
const lote=z.object({ok:z.literal(true),batch:z.string(),rows:z.array(contato.extend({token:z.string().regex(/^[a-f0-9]{64}$/).optional()}))});
const simular=import.meta.env.MODE==='convites-local'||location.protocol!=='https:';
export default function ExportacaoWhatsApp({ids,publico='invite',mensagem}:{ids:number[];publico?:string;mensagem?:string}){
  const {csrf}=useCaderno();
  const [texto,editar]=useState(mensagem?`Oi, {nome}!\n\n${mensagem}\n\n{link}\n\nVictória & Flávio`:conviteInicial);
  const [dados,mostrar]=useState<z.output<typeof previa>>();
  const [arquivo,guardar]=useState<{nome:string;linhas:string[][]}>();
  const [erro,falha]=useState('');const [ocupado,aguardar]=useState(false);
  const inicial=publico==='invite';const modo=simular?'SIMULACAO':'ENVIO';
  const base=(simular?'https://casamento.example.invalid':location.origin)+'/meu-convite';
  const linkPublico=base+(['transport','lodging','van_details'].includes(publico)?'#logistica':'');
  const pedido={action:'admin_whatsapp_batch',audience:publico,ids};
  async function preparar(emitir:boolean){
    if(ocupado)return;
    falha('');aguardar(true);
    try{
      if(!dados||!emitir){mostrar(await pedirAoConvite('convites',csrf,{...pedido,op:'preview'},previa));return;}
      if(!/^\p{L}/u.test(texto)||texto.split('{link}').length!==2||/https?:|#codigo=|[{}]/i.test(texto.replace(/\{(nome|familia|link)\}/g,'')))throw Error('Comece com uma letra, use {link} uma vez e não cole URLs.');
      if(!confirm(`${modo} · ${dados.rows.length} famílias. ${inicial?'Os links privados anteriores dessas famílias serão invalidados. ':''}Gerar o arquivo agora?`))return;
      const r=await pedirAoConvite('convites',csrf,{...pedido,op:'issue',digest:dados.digest,confirm:true},lote);
      const linhas=[['id_lote','id_convite','telefone','nome','familia','link_convite','mensagem','modo'],...r.rows.map((f,i)=>{
        if(inicial&&!f.token)throw Error('Lote sem link. Confira o histórico antes de tentar novamente.');
        const link=inicial?base+'#codigo='+f.token:linkPublico;
        return [r.batch,f.ref,simular?'120255501'+String(i).padStart(2,'0'):f.phone,f.recipient,f.label,link,personalizar(texto,f.recipient,f.label,link),modo];
      })];
      const nome=`whatsapp-${modo}-${r.batch}`;guardar({nome,linhas});mostrar(undefined);baixarCsv(nome,linhas);
    }catch(e){falha(e instanceof Error?e.message:'Consulte os lotes antes de repetir.');}finally{aguardar(false);}
  }
  if(arquivo)return <div className="space-y-3 break-words"><p role="status">{modo} · {arquivo.linhas.length-1} mensagens. Nenhum envio registrado. Guarde o CSV em local privado. Só é possível baixar esta cópia enquanto a seleção permanecer aberta.</p><Button onClick={()=>baixarCsv(arquivo.nome,arquivo.linhas)}>Baixar a mesma cópia</Button> <Button variant="outline" onClick={()=>guardar(undefined)}>Fechar cópia</Button></div>;
  return <fieldset disabled={ocupado} className="grid min-w-0 gap-3 text-sm">
    <p>{modo} · {ids.length} selecionada(s). {simular?'Números fictícios e links inativos. ':''}{inicial?'A emissão substitui links anteriores. Não gere os links um a um.':'Sem código privado.'}</p>
    <label>Texto da mensagem<textarea className="controle block w-full" rows={6} maxLength={3000} value={texto} onChange={e=>editar(e.target.value)}/></label>
    <p>Campos: {'{nome}, {familia}, {link}'}. O link é obrigatório.</p>
    <Button variant="outline" disabled={!ids.length||ids.length>100} onClick={()=>void preparar(false)}>Revisar lote · até 100 famílias</Button>
    {dados&&<><strong>{dados.rows.length} aptas · {dados.skip.length} excluídas</strong>
      <div className="max-h-64 overflow-auto break-words">{dados.skip.map((f,i)=><p key={i}>{f.label} · {f.reason}</p>)}
        {dados.rows.map(f=><details key={f.ref}><summary className="cursor-pointer py-2">{f.label} · {f.recipient} · +{f.phone}</summary><p className="whitespace-pre-wrap">{personalizar(texto,f.recipient,f.label,inicial?'[link privado desta família]':linkPublico)}</p></details>)}
      </div><Button disabled={!dados.rows.length} onClick={()=>void preparar(true)}>{inicial?'Gerar links e baixar CSV':'Baixar CSV do público'}</Button></>}
    {erro&&<p role="alert">{erro}</p>}
  </fieldset>;
}
