import Cabecalho from "@/features/casamento/Cabecalho";
import Abertura from "@/features/casamento/Abertura";
import NossaHistoria from "@/features/casamento/NossaHistoria";
import Evento from "@/features/casamento/Evento";
import Orientacoes from "@/features/casamento/Orientacoes";
import Rodape from "@/features/casamento/Rodape";
import Presentes from "@/features/presentes/Presentes";
import ConviteDePresenca from "@/features/presenca/ConviteDePresenca";

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { faseDoSite } from '@/features/casamento/fases';
import AtalhosDoCasamento from '@/features/casamento/AtalhosDoCasamento';
import ComoChegar from '@/features/casamento/ComoChegar';
import useSessaoDeAcesso from '@/features/autenticacao/SessaoDeAcesso';
import useAcaoDoConvite from '@/features/presenca/useAcaoDoConvite';
import { pedirAoConvite } from '@/features/presenca/apiDeConvites';

const publicacao=z.object({deadline:z.string().datetime().nullable(),phase:faseDoSite.default('save_date')});
export default function SaveTheDate() {
  const {session}=useSessaoDeAcesso();
  const csrf=session?.csrf;
  const {acao,mesa,van,guia}=useAcaoDoConvite(session?.account?csrf:undefined);
  const [dados,definir]=useState<z.output<typeof publicacao>>();
  const [agora,atualizar]=useState(Date.now);
  useEffect(()=>{
    if(!csrf)return;
    let ativo=true;
    void pedirAoConvite('convites',csrf,{action:'public_deadline'},publicacao).then(r=>{if(ativo)definir(r);}).catch(()=>{if(ativo)definir(undefined);});
    const timer=window.setInterval(()=>atualizar(Date.now()),30000);
    return ()=>{ativo=false;window.clearInterval(timer);};
  },[csrf]);
  const fase=dados?.phase??'save_date';
  const destaque=fase==='today'||fase==='thanks';
  const encerrado=!!dados?.deadline&&Date.parse(dados.deadline)<=agora;
  const prazo=dados?.deadline?`${encerrado?'Prazo encerrado em':'Até'} ${new Date(dados.deadline).toLocaleString('pt-BR',{dateStyle:'long',timeStyle:'short',timeZone:'America/Sao_Paulo'})} (SP)`:'';
  const rotulo=encerrado&&['Confirmar presença','Continuar resposta'].includes(acao)?'Consultar convite':acao;
  const atalhos=<AtalhosDoCasamento fase={fase} acao={rotulo} mesa={mesa} van={van} pessoal={guia}/>;
  return (
    <div className="convite-site">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4">Ir para o conteúdo</a>

      <Cabecalho acao={rotulo} />
      <main id="conteudo">
        {destaque && atalhos}
        <Abertura agradecimento={fase==='thanks'} />
        {!destaque && atalhos}
        <NossaHistoria />
        <Evento />
        <ConviteDePresenca prazo={prazo} consulta={encerrado||destaque} acao={rotulo}/>
        <ComoChegar/>
        <Orientacoes prazo={prazo}/>
        <Presentes />
      </main>
      <Rodape />
    </div>
  );
}
