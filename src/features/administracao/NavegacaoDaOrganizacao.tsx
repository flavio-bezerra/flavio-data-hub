import { Link, NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { House,Users,Mail,Send,Armchair,Bus,MessagesSquare,Settings,Menu,ArrowLeft,UserRound,ListChecks } from 'lucide-react';
const secoes=[['','Visão geral',House],['pendencias','Pendências',ListChecks],['convidados','Convidados',Users],['convites','Convites',Mail],['emails','Comunicação',Send],['mesas','Mesas',Armchair],['logistica','Hotéis e transporte',Bus],['assistente','Assistente IA',MessagesSquare],['configuracoes','Configurações',Settings]] as const;
export default function NavegacaoDaOrganizacao(){
  const [aberto,abrir]=useState(false);const {pathname}=useLocation();
  const titulo=secoes.find(([slug])=>pathname.endsWith('/'+slug))?.[1]??'Visão geral';
  return <aside className="indice" onKeyDown={e=>{if(e.key==='Escape')abrir(false);}}>
    <div><img alt="Victória e Flávio" src="/monograma-vf.png" width="72"/><strong>Organização</strong>
      <button className="lg:hidden" aria-controls="indice-organizacao" aria-expanded={aberto} aria-label={`Menu · ${titulo}`} onClick={()=>abrir(!aberto)}><Menu size={22}/></button>
    </div>
    <nav id="indice-organizacao" aria-label="Organização" className={aberto?'block':'hidden lg:block'} onClick={()=>abrir(false)}>
      {secoes.map(([slug,nome,Icone])=><NavLink end key={slug} to={slug?`/administracao/${slug}`:'/administracao'}><Icone aria-hidden size={18}/>{nome}</NavLink>)}
      <hr/><Link to="/acesso"><UserRound size={18}/>Minha conta</Link><Link to="/"><ArrowLeft size={18}/>Voltar ao site</Link>
    </nav>
  </aside>;
}
