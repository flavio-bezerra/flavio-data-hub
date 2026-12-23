import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from 'react';
import Privacidade from './pages/Privacidade';
import SaveTheDate from "./pages/SaveTheDate";
import NotFound from "./pages/NotFound";
import ConfirmacaoPresenca from "@/features/presenca/ConfirmacaoPresenca";
import MeuConvite from "@/features/presenca/MeuConvite";
const PainelDaOrganizacao=lazy(()=>import('@/features/administracao/PainelDaOrganizacao'));
const CentralDePendencias=lazy(()=>import('@/features/administracao/CentralDePendencias'));
const PainelDeConvidados=lazy(()=>import('@/features/administracao/PainelDeConvidados'));
import PosicaoDaPagina from "@/features/casamento/PosicaoDaPagina";
import FormularioDeAcesso from "@/features/autenticacao/FormularioDeAcesso";

import AssistenteDaFesta from "@/features/assistente/AssistenteDaFesta";
import Cabecalho from "@/features/casamento/Cabecalho";
import { Outlet, useLocation } from "react-router-dom";
const LayoutDaOrganizacao=lazy(()=>import('@/features/administracao/LayoutDaOrganizacao'));
const PainelDeConvites=lazy(()=>import('@/features/administracao/PainelDeConvites'));
const PainelDeLogistica=lazy(()=>import('@/features/administracao/PainelDeLogistica'));
const PainelDeMesas=lazy(()=>import('@/features/administracao/PainelDeMesas'));
const ConfiguracoesDePresenca=lazy(()=>import('@/features/administracao/ConfiguracoesDePresenca'));
function ChatPublico(){return useLocation().pathname.startsWith('/administracao')?null:<AssistenteDaFesta/>;}
const MemoriaDoAssistente=lazy(()=>import('@/features/administracao/MemoriaDoAssistente'));
const PainelDeEmails=lazy(()=>import('@/features/administracao/PainelDeEmails'));

const App = () => {
  const [referencia,guardar]=useState<string|null>(null);
  useEffect(()=>{
    if(!referencia)return;
    const limpar=()=>guardar(null);
    const timer=window.setTimeout(limpar,30*60*1000);
    window.addEventListener('pagehide',limpar);
    window.addEventListener('convite-sair',limpar);
    return ()=>{window.clearTimeout(timer);window.removeEventListener('pagehide',limpar);window.removeEventListener('convite-sair',limpar);};
  },[referencia]);
  return (
  <BrowserRouter>
    <PosicaoDaPagina />
    <Suspense fallback={<p role="status" className="p-8">Carregando organização…</p>}>
    <Routes>
      <Route path="/" element={<SaveTheDate />} />
      <Route path="/administracao" element={<LayoutDaOrganizacao/>}>
        <Route index element={<PainelDaOrganizacao/>}/>
        <Route path="pendencias" element={<CentralDePendencias/>}/>
        <Route path="convidados" element={<PainelDeConvidados/>}/>
        <Route path="convites" element={<PainelDeConvites/>}/>
        <Route path="emails" element={<PainelDeEmails/>}/>
        <Route path="mesas" element={<PainelDeMesas/>}/>
        <Route path="logistica" element={<PainelDeLogistica/>}/>
        <Route path="configuracoes" element={<ConfiguracoesDePresenca/>}/>
        <Route path="assistente" element={<MemoriaDoAssistente/>}/>
      </Route>
      <Route element={<><Cabecalho /><Outlet /></>}> 
      <Route path="/acesso" element={<FormularioDeAcesso />} />
      <Route path="/meu-convite" element={<MeuConvite referencia={referencia} guardar={guardar}/>} />
      <Route path="/privacidade" element={<Privacidade/>} />
      
      <Route path="/convite/:codigo" element={<ConfirmacaoPresenca />} />
      <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
    {(import.meta.env.VITE_ASSISTENTE_VISIVEL === 'true' || (import.meta.env.DEV && import.meta.env.MODE === 'convites-local')) && <ChatPublico />}

  </BrowserRouter>
  );
};

export default App;
