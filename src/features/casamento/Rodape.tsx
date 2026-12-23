import Monograma from "./Monograma";
import { Link } from 'react-router-dom';
import { casamento } from "./conteudo";

export default function Rodape() {
  return (
    <footer className="rodape-editorial px-5 py-14 text-center">
      <Monograma className="mx-auto mb-6 w-24" />
      <p className="rodape-nomes">{casamento.nomes}</p>
      <p className="rotulo-herbario mt-3">{casamento.data} · {casamento.cidade}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-x-5"><a href="#conteudo" className="acao-secundaria">Voltar ao início</a><Link className="acao-secundaria" to="/privacidade">Privacidade</Link><a className="acao-secundaria" href={`mailto:${casamento.contato}`}>Falar com a organização</a></div>
    </footer>
  );
}
