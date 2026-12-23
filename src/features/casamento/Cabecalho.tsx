import Monograma from "./Monograma";
import { Link } from 'react-router-dom';
import { useRef, useState } from "react";
import { casamento, secoes } from "./conteudo";

export default function Cabecalho({acao='Meu convite'}:{acao?:string}) {
  const botao=useRef<HTMLButtonElement>(null);
  const [menuAberto, setMenuAberto] = useState(false);
  return (
    <header className="topo-casamento sticky top-0 z-40 border-b bg-background" onKeyDown={e=>{if(menuAberto&&e.key==='Escape'){setMenuAberto(false);botao.current?.focus();}}}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 md:px-8">
        <Link to="/#inicio" onClick={()=>setMenuAberto(false)} className="font-display text-2xl" aria-label={`${casamento.nomes} — início`}><Monograma className="w-16" /></Link>
        <nav aria-label="Navegação principal" className="hidden items-center gap-6 lg:flex">
          {secoes.map((secao) => <Link key={secao.id} to={`/#${secao.id}`} className="py-3 hover:underline">{secao.titulo}</Link>)}
          <Link to="/acesso" className="py-3 underline underline-offset-4">Minha conta</Link>
        </nav>
        <Link className="link-convite" to="/meu-convite" onClick={()=>setMenuAberto(false)}>{acao}</Link>
        <button type="button" ref={botao} onClick={() => setMenuAberto(!menuAberto)} aria-expanded={menuAberto} aria-controls="menu-celular" className="min-h-11 min-w-11 lg:hidden">{menuAberto ? "Fechar" : "Menu"}</button>
      </div>
      {menuAberto && <nav id="menu-celular" aria-label="Navegação no celular" className="grid border-t px-5 pb-4 lg:hidden">
        {secoes.map((secao) => <Link key={secao.id} to={`/#${secao.id}`} onClick={() => setMenuAberto(false)} className="py-3">{secao.titulo}</Link>)}
        <Link to="/acesso" onClick={() => setMenuAberto(false)} className="py-3 text-sm font-semibold underline underline-offset-4">Área do convidado</Link>
      </nav>}
    </header>
  );
}
