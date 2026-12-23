import { useEffect, useState } from 'react';
import { z } from 'zod';
import { detalhesDoConvite, idDoConvite, pedirAoConvite } from './apiDeConvites';

const lista=z.object({groups:z.array(z.object({id:idDoConvite})),pending:z.boolean().optional()});
const viagens=z.object({seats:z.array(z.object({leg:z.string()}))});
const padrao={acao:'Meu convite',mesa:false,van:false,guia:false};

// O cabeçalho não retém nomes, números de mesa nem dados de contato.
export default function useAcaoDoConvite(csrf?:string){
  const [estado,mostrar]=useState<typeof padrao & {sessao:string}>();
  useEffect(()=>{
    if(!csrf){mostrar(undefined);return;}
    let ativo=true;
    const sessao=csrf;
    async function consultar(){
      const {groups,pending}=await pedirAoConvite('convites',sessao,{action:'mine'},lista);
      if(!ativo)return;
      if(pending||!groups.length)return mostrar({...padrao,sessao,acao:'Ativar convite'});
      if(groups.length!==1)return mostrar({...padrao,sessao,acao:'Meus convites'});
      const group_id=groups[0].id;
      const {group,guests}=await pedirAoConvite('convites',sessao,{action:'read',group_id},detalhesDoConvite);
      if(!ativo)return;
      if(!group.receipt){
        const fechado=group.deadline && Date.parse(group.deadline)<=Date.now();
        const parcial=guests.some(p=>p.attendance!=='pending');
        return mostrar({...padrao,sessao,acao:fechado?'Consultar convite':parcial?'Continuar resposta':'Confirmar presença'});
      }
      const presentes=guests.filter(p=>p.attendance==='yes');
      if(!presentes.length)return mostrar({...padrao,sessao,acao:'Consultar resposta'});
      const mesa=group.table_visible!==false && !!group.table_number;
      const falta=group.lodging_intent==='undecided'||(group.lodging_intent==='yes'&&!group.hotel_name)||presentes.some(p=>{
        const modo=p.arrival_override??group.arrival_mode;
        return modo==='undecided'||(modo==='van'&&(!p.van_stop||!p.van_leg));
      });
      const interessados=presentes.some(p=>(p.arrival_override??group.arrival_mode)==='van');
      const van=interessados && await pedirAoConvite('convites',sessao,{action:'family_news',group_id},viagens).then(r=>r.seats.length>0).catch(()=>false);
      if(ativo)mostrar({sessao,mesa,van,guia:true,acao:van?'Minha van':mesa?'Minha mesa':falta?'Completar dados':'Consultar convite'});
    }
    void consultar().catch(()=>{if(ativo)mostrar(undefined);});
    return ()=>{ativo=false;};
  },[csrf]);
  return estado && estado.sessao===csrf ? estado : padrao;
}
