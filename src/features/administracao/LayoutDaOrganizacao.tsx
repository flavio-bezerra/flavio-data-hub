import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import useSessaoDeAcesso from '../autenticacao/SessaoDeAcesso';
import { pedirAoConvite } from '../presenca/apiDeConvites';
import NavegacaoDaOrganizacao from './NavegacaoDaOrganizacao';
import { caderno, type Caderno, type Familia, type Destino } from './caderno';
import './organizacao.css';

export default function LayoutDaOrganizacao(){
  const {session,loading}=useSessaoDeAcesso();
  if(loading)return <main className="p-8" role="status">Verificando acesso…</main>;
  if(!session?.account?.administrator)return <main className="mx-auto max-w-lg space-y-4 p-8"><h1 className="text-3xl">Organização</h1><p>Entre com uma conta administrativa para continuar.</p><Link className="underline" to="/acesso">Minha conta</Link></main>;
  return <AreaPrivada key={`${session.account.id}:${session.csrf}`} csrf={session.csrf} local={!!session.fixture_login}/>;
}

function AreaPrivada({csrf,local}:{csrf:string;local:boolean}){
  const {pathname}=useLocation();const navegar=useNavigate();
  const [familias,setFamilias]=useState<Familia[]>();const [erro,setErro]=useState('');
  const [consulta,setConsulta]=useState(0);const [versao,setVersao]=useState(0);const [atualizando,setAtualizando]=useState(false);
  const [destino,setDestino]=useState<Destino>();const [hotel,escolherHotel]=useState('');const [busca,buscar]=useState('');
  const [selecionadas,selecionar]=useState<number[]>([]);
  const atualizar=()=>setConsulta(v=>v+1);
  useEffect(()=>{
    let ativo=true;setAtualizando(true);setErro('');
    void pedirAoConvite('convites',csrf,{action:'admin_roster'},caderno).then(({groups})=>{
      if(!ativo)return;
      setFamilias(groups);setVersao(n=>n+1);selecionar(ids=>ids.filter(id=>groups.some(f=>f.id===id)));
    }).catch((e:Error)=>{if(ativo)setErro(e.message);}).finally(()=>{if(ativo)setAtualizando(false);});
    return ()=>{ativo=false;};
  },[csrf,consulta,pathname]);
  useEffect(()=>{
    if(!pathname.endsWith('/emails'))setDestino(undefined);
    if(!/\/(convidados|convites|emails)$/.test(pathname)){buscar('');selecionar([]);}
    if(!/\/(convidados|convites|logistica|emails)$/.test(pathname))escolherHotel('');
  },[pathname]);
  return <div className="organizacao">
    <NavegacaoDaOrganizacao/>
    <div className="miolo">
      <div className="barra-caderno"><span>{local?'Simulação · Dados fictícios':'Victória & Flávio · Organização'}</span>
        <button disabled={atualizando} onClick={atualizar}><RefreshCw size={15}/>{atualizando?'Atualizando…':'Atualizar lista'}</button>
      </div>
      {erro&&<p role="alert">{erro} {familias?'Os dados exibidos podem estar desatualizados.':''} <button className="underline" onClick={atualizar}>Tentar novamente</button></p>}
      {!familias&&!erro&&<p role="status">Buscando famílias…</p>}
      {(familias||/\/(assistente|configuracoes)$/.test(pathname))&&<Outlet context={{csrf,familias:familias??[],versao,atualizar,destino,comunicar:d=>{setDestino(d);navegar('/administracao/emails');},limparDestino:()=>setDestino(undefined),hotel,escolherHotel,busca,buscar,selecionadas,selecionar} satisfies Caderno}/>}
    </div>
  </div>;
}
