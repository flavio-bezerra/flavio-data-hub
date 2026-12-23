import { useOutletContext } from 'react-router-dom';
import { z } from 'zod';
import { grupoDoConvite, hospedagem, idDoConvite, pontoVan, transporte, trechoVan } from '../presenca/apiDeConvites';
import { hoteisIndicados } from '../casamento/conteudo';

export const pontos = { hotel1:hoteisIndicados[0]?.nome ?? 'Hotel 1', hotel2:hoteisIndicados[1]?.nome ?? 'Hotel 2' };
export const trechos = { out:'Só ida', back:'Só volta', both:'Ida e volta' };
export const modos = { undecided:'Indefinido', car:'Carro', app:'Aplicativo', van:'Van' };
export const caderno = z.object({ ok:z.literal(true), groups:z.array(grupoDoConvite.extend({
  responsible_account_id:idDoConvite.nullable(), responsible_name:z.string().nullable(), external_id:z.string().nullable(),
  has_receipt:z.boolean(), has_email:z.boolean(), needs_review:z.boolean(), whatsapp_contacted_at:z.string().datetime().nullable(),
  table_number:idDoConvite.nullable(), table_visible:z.boolean(), lodging_intent:hospedagem, hotel_name:z.string().nullable(), arrival_mode:transporte,
  people:z.array(z.object({display_name:z.string(), attendance:z.enum(['pending','yes','no']),mode:transporte,van_leg:trechoVan.nullish(),van_stop:pontoVan.nullish()})),
}).transform(row=>{
  // Sem protocolo, as respostas anteriores são apenas uma pista para reconfirmação.
  const presentes=row.has_receipt?row.people.filter(p=>p.attendance==='yes'):[];
  const reconfirmar=!row.has_receipt && row.people.some(p=>p.attendance!=='pending');
  const situacao=row.has_receipt ? presentes.length ? `${presentes.length} de ${row.people.length} vão` : 'Ninguém vai' : reconfirmar ? 'Reconfirmar' : 'Aguardando';
  return {...row,presentes,reconfirmar,situacao,confirmed:presentes.length,total:row.people.length};
})) });
export type Familia=z.output<typeof caderno>['groups'][number];
export type Modelo='reconfirm'|'reminder'|'table'|'van'|'hotel'|'message'|'guide'|'thanks'|'change';
export type Destino={ ids:number[]; modelo:Modelo; hotel?:string };
export type Caderno={csrf:string; familias:Familia[]; atualizar:()=>void; versao:number; destino?:Destino; comunicar:(destino:Destino)=>void; limparDestino:()=>void; hotel:string; escolherHotel:(nome:string)=>void; busca:string; buscar:(termo:string)=>void; selecionadas:number[]; selecionar:(ids:number[])=>void};
export const useCaderno=()=>useOutletContext<Caderno>();
export const filas:Record<string,{nome:string; atende:(f:Familia)=>boolean}>={
  all:{nome:'Todas',atende:()=>true},
  whatsapp_pending:{nome:'Sem contato e sem resposta',atende:f=>!f.whatsapp_contacted_at&&!f.has_receipt},
  unclaimed:{nome:'Sem vínculo',atende:f=>!f.responsible_account_id},
  awaiting:{nome:'Aguardando resposta',atende:f=>!f.has_receipt},
  partial:{nome:'Reconfirmar',atende:f=>f.reconfirmar},
  attending:{nome:'Com presença',atende:f=>f.confirmed>0},
  unassigned:{nome:'Presença sem mesa',atende:f=>f.confirmed>0&&!f.table_number},
  declined:{nome:'Ninguém vai',atende:f=>f.has_receipt&&!f.confirmed},
  complete:{nome:'Com comprovante',atende:f=>f.has_receipt},
  pending:{nome:'Sem resposta anterior',atende:f=>!f.has_receipt&&!f.reconfirmar},
  no_email:{nome:'Sem e-mail',atende:f=>!f.has_email},
  first:{nome:'Primeiro contato',atende:f=>!f.responsible_account_id&&!f.whatsapp_contacted_at&&!f.has_receipt},
  follow:{nome:'Contato sem vínculo',atende:f=>!f.responsible_account_id&&!!f.whatsapp_contacted_at&&!f.has_receipt},
  remind:{nome:'Vínculo sem resposta',atende:f=>!!f.responsible_account_id&&!f.has_receipt&&!f.reconfirmar},
  review:{nome:'Conferir envio',atende:f=>f.needs_review},
  refusal:{nome:'Com alguma recusa',atende:f=>f.has_receipt&&f.confirmed<f.total},
  lodging:{nome:'Interesse em hotel',atende:f=>f.confirmed>0&&f.lodging_intent==='yes'},
};
export const convidados='/administracao/convidados';
export const nomesDeHotel=(familias:Familia[])=>Array.from(new Set([...hoteisIndicados.map(h=>h.nome),...familias.flatMap(f=>f.hotel_name?[f.hotel_name]:[])])).sort((a,b)=>a.localeCompare(b,'pt-BR'));
