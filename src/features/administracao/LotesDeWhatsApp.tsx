import { useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { pedirAoConvite } from '../presenca/apiDeConvites';
import { useCaderno } from './caderno';
import { assuntos } from './MensagensWhatsApp';
import ImportacaoWhatsApp from './ImportacaoWhatsApp';

const lista=z.object({ok:z.literal(true),rows:z.array(z.object({batch_id:z.string(),invitation_ref:z.string(),label:z.string(),audience:z.string(),result:z.string(),created_at:z.string(),activated:z.coerce.number()}))});
export default function LotesDeWhatsApp(){
  const {csrf}=useCaderno();const [historico,mostrar]=useState<z.output<typeof lista>['rows']>([]);
  const [erro,falha]=useState('');const [ocupado,esperar]=useState(false);
  async function carregar(){
    esperar(true);falha('');try{mostrar((await pedirAoConvite('convites',csrf,{action:'admin_whatsapp_batch',op:'list'},lista)).rows);}
    catch(e){falha(e instanceof Error?e.message:'Lotes indisponíveis.');}finally{esperar(false);}
  }
  const lotes=new Map<string,typeof historico>();for(const row of historico){if(!lotes.has(row.batch_id))lotes.set(row.batch_id,[]);lotes.get(row.batch_id)?.push(row);}
  return <details className="folha mb-4 min-w-0 p-4" onToggle={e=>{if(e.target===e.currentTarget&&e.currentTarget.open)void carregar();}}>
    <summary className="min-h-11 cursor-pointer font-medium">Lotes de WhatsApp e retornos</summary>
    <div className="grid min-w-0 gap-3 break-words"><ImportacaoWhatsApp recarregar={carregar}/>
      <Button variant="outline" disabled={ocupado} onClick={()=>void carregar()}>Atualizar lotes</Button>
      {erro?<p role="alert">{erro}</p>:!ocupado&&!historico.length&&<p>Nenhum lote. Selecione famílias e use Exportar para WhatsApp.</p>}
      {Array.from(lotes,([batch,rows])=><details key={batch} className="min-w-0 border-t pt-3"><summary className="cursor-pointer">{assuntos[rows[0].audience]} · {rows[0].created_at} UTC<br/>{rows.length} famílias · {rows.filter(r=>r.result==='ENVIADO').length} envios · {rows.filter(r=>r.activated).length} vinculadas · {rows.filter(r=>r.result==='INCERTO').length} incertos · {rows.filter(r=>r.result==='PENDENTE').length} pendentes</summary>
        <p className="my-3 break-all text-sm">Lote {batch}</p>
        {rows.map(r=><div key={r.invitation_ref} className="border-t py-3 text-sm"><p>{r.label} · {r.invitation_ref} · {r.result}</p>
          {['PENDENTE','INCERTO'].includes(r.result)&&<details><summary className="cursor-pointer py-2 underline">Conferir manualmente</summary><p>Confira a conversa e interrompa o agente antes de decidir. A confirmação usa o horário atual.</p><ImportacaoWhatsApp manual={{batch,ref:r.invitation_ref,incerto:r.result==='INCERTO'}} recarregar={carregar}/></details>}</div>)}
      </details>)}
    </div></details>;
}
