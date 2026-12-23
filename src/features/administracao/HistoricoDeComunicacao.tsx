import type { z } from 'zod';
import type { detalhesDoConvite } from '../presenca/apiDeConvites';
const eventos:Record<string,string>={wa_ENVIADO:'WhatsApp · envio informado',wa_NAO_ENVIADO:'WhatsApp · não enviado',wa_INCERTO:'WhatsApp · conferir envio',wa_SEM_WHATSAPP:'WhatsApp · indisponível',wa_ERRO:'WhatsApp · falha',wa_NUMERO_INVALIDO:'WhatsApp · revisar número',whatsapp:'WhatsApp',claim_invitation:'Convite vinculado',confirm_registration:'Resposta registrada',admin_transfer:'Responsável alterado',admin_rotate:'Acesso renovado',admin_guest_add:'Integrante incluído',admin_guest_remove:'Integrante retirado',admin_guest_rename:'Nome corrigido',update_table:'Mesa atualizada',table:'E-mail · mesa',reminder:'E-mail · lembrete',reconfirm:'E-mail · reconfirmação',guide:'E-mail · guia',hotel:'E-mail · hotel',van:'E-mail · van',thanks:'E-mail · agradecimento',change:'E-mail · alteração',message:'E-mail personalizado'};
const resultados:Record<string,string>={recorded:'Registrado',undone:'Desfeito',reserved:'Sem retorno final · conferir lote',accepted:'Aceito pelo SMTP',unknown:'Resultado incerto · conferir lote',not_attempted:'Não tentado'};
export default function HistoricoDeComunicacao({eventosDaFamilia}:{eventosDaFamilia:z.output<typeof detalhesDoConvite>['history']}){
  return <details><summary>Histórico da família ({eventosDaFamilia?.length??0})</summary>
    {!eventosDaFamilia?.length&&<p>Não há registros individuais disponíveis.</p>}
    <ol className="divide-y text-sm">{eventosDaFamilia?.map((item,i)=><li key={i} className="py-2"><strong>{eventos[item.kind]??item.kind}</strong> · {resultados[item.outcome]??item.outcome}
      <time className="block" dateTime={item.created_at}>{new Date(item.created_at).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'})}</time>
      {item.dispatch_id&&<code className="break-all text-xs">Lote {item.dispatch_id}</code>}
    </li>)}</ol>
  </details>;
}
