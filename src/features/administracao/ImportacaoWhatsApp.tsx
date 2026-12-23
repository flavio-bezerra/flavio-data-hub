import { useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { pedirAoConvite } from '../presenca/apiDeConvites';
import { useCaderno } from './caderno';
import { cabecalhoRetorno } from './MensagensWhatsApp';

const review=z.object({ok:z.literal(true),digest:z.string(),rows:z.array(z.object({label:z.string(),ref:z.string(),result:z.string(),same:z.boolean(),previous:z.string(),time:z.string().nullable()}))});
type Pedido={batch:string;entries:{ref:string;result:string;time:string}[];resolve?:boolean};
export default function ImportacaoWhatsApp({recarregar,manual}:{recarregar:()=>void;manual?:{batch:string;ref:string;incerto:boolean}}){
  const {csrf,atualizar}=useCaderno();
  const [previa,mostrar]=useState<{dados:z.output<typeof review>;pedido:Pedido}>();
  const [erro,falha]=useState('');const [aviso,avisar]=useState('');const [ocupado,esperar]=useState(false);
  async function conferir(entrada:File|Pedido){
    esperar(true);mostrar(undefined);falha('');avisar('');
    try{
      let pedido:Pedido;
      if(entrada instanceof File){
        if(entrada.size>20000)throw Error('Use um arquivo de retorno de até 20.000 bytes.');
        const linhas=new TextDecoder('utf-8',{fatal:true}).decode(await entrada.arrayBuffer()).split(/\r\n|\n|\r/).filter(s=>s.trim());
        const campos=(s:string)=>s.split(';').map(c=>c.trim().replace(/^"([^"]*)"$/,'$1'));
        if(linhas.length<2||linhas.length>101||campos(linhas[0]).join(';')!==cabecalhoRetorno.join(';'))throw Error('Use o retorno: '+cabecalhoRetorno.join(';'));
        const batch=campos(linhas[1])[0];
        const entries=linhas.slice(1).map(l=>{const c=campos(l);if(c.length!==4||c[0]!==batch)throw Error('Confira as quatro colunas e use um lote por arquivo.');return {ref:c[1],result:c[2],time:c[3]};});
        pedido={batch,entries};
      }else pedido=entrada;
      const dados=await pedirAoConvite('convites',csrf,{action:'admin_whatsapp_batch',op:'review',...pedido},review);
      mostrar({dados,pedido});
    }catch(e){falha(e instanceof Error?e.message:'Confira o retorno.');}finally{esperar(false);}
  }
  async function aplicar(){
    if(!previa||ocupado||!confirm('Registrar os resultados revisados? Um convite não enviado terá seu link invalidado se ainda estiver livre.'))return;
    esperar(true);falha('');try{
      const r=await pedirAoConvite('convites',csrf,{action:'admin_whatsapp_batch',op:'apply',...previa.pedido,digest:previa.dados.digest},z.object({ok:z.literal(true),changed:z.number()}));
      mostrar(undefined);avisar(`${r.changed} registro(s) atualizado(s).`);atualizar();recarregar();
    }catch(e){falha(e instanceof Error?e.message:'Revise a lista.');}finally{esperar(false);}
  }
  return <fieldset className="grid min-w-0 gap-2 text-sm" disabled={ocupado}>
    {manual?<div className="flex flex-wrap gap-2">{['ENVIADO','NAO_ENVIADO'].map(result=><Button key={result} variant="outline" onClick={()=>void conferir({batch:manual.batch,resolve:manual.incerto,entries:[{ref:manual.ref,result,time:result==='ENVIADO'?new Date().toISOString().slice(0,19)+'+00:00':''}]})}>{result==='ENVIADO'?'Confirmar envio agora':'Não enviado'}</Button>)}</div>:
      <label>Importar resultado do WhatsApp<input type="file" accept=".csv" className="block min-h-11 w-full py-2" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void conferir(f);}}/></label>}
    {previa&&<><p className="break-all">Lote {previa.pedido.batch} · horários UTC</p><ul className="max-h-56 overflow-auto">{previa.dados.rows.map(r=><li key={r.ref}>{r.label} · {r.ref} · {r.previous} → {r.result} {r.time} {r.same?'(sem alteração)':''}</li>)}</ul>
      <Button disabled={previa.dados.rows.every(r=>r.same)} onClick={()=>void aplicar()}>Aplicar resultados</Button><button onClick={()=>mostrar(undefined)} className="min-h-11 underline">Cancelar</button></>}
    {erro&&<p role="alert">{erro}</p>}{aviso&&<p role="status">{aviso}</p>}
  </fieldset>;
}
