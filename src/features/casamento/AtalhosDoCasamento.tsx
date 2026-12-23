import { Link } from 'react-router-dom';
import SalvarData from '../presenca/SalvarData';
import { fases, type Fase } from './fases';

export default function AtalhosDoCasamento({fase, acao='Meu convite', mesa=false, van=false, pessoal=false}: {fase:Fase; acao?:string; mesa?:boolean; van?:boolean; pessoal?:boolean}) {
  const convite = <Link to="/meu-convite">{acao}</Link>;
  const rota = <a href="#como-chegar">Como chegar</a>;
  const guia = pessoal ? <Link to="/meu-convite#meu-guia">Meu guia</Link> : <a href="#orientacoes">Guia do convidado</a>;
  const traje = <a href="#traje">Traje</a>;
  return <div className="atalhos-casamento">
    {fases[fase].destaque && <p>{fases[fase].destaque}</p>}
    <nav aria-label="Atalhos da festa">
      {fase==='save_date' && <>{rota}<SalvarData curto/>{traje}</>}
      {fase==='invitations' && <>{convite}{rota}<SalvarData curto/></>}
      {fase==='planning' && <><a href="#hospedagem">Hospedagem</a><a href="#van">Van</a>{convite}</>}
      {fase==='final' && <>{guia}{rota}{convite}</>}
      {fase==='today' && <>{rota}{mesa && <Link to="/meu-convite#mesa">Minha mesa</Link>}{van && <Link to="/meu-convite#viagem">Minha van</Link>}{pessoal?guia:<Link to="/meu-convite">Meu convite</Link>}</>}
      {fase==='thanks' && <><a href="#historia">Nossas fotos</a><Link to="/meu-convite">Meu convite</Link></>}
    </nav>
  </div>;
}
