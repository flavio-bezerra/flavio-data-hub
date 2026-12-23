import { Link } from 'react-router-dom';
import { casamento } from '../casamento/conteudo';

export default function BoasVindasDoConvite({abrir}:{abrir:()=>void}){
  return <main className="convite-boas-vindas">
    <div>
      <p className="assinatura-convite">{casamento.nomes}</p>
      <p className="data-convite">{casamento.data} · {casamento.horario}<br/>{casamento.local}<br/>{casamento.cidade}</p>
      <h1>Que bom ter você aqui!</h1>
      <p>Uma pessoa pode ativar o convite da família agora e confirmar a presença de todos mais tarde.</p>
      <button className="acao-principal" type="button" onClick={abrir}>Acessar meu convite</button>
      <Link className="acao-secundaria" to="/">Conhecer a festa</Link>
    </div>
  </main>;
}
