import { Link } from "react-router-dom";
import { hoteisIndicados, orientacoes } from "./conteudo";

export default function Orientacoes({prazo}:{prazo:string}) {
  return (
    <section id="orientacoes" aria-labelledby="orientacoes-titulo" className="orientacoes-notas">
      <div className="orientacoes-cabecalho">
        <h2 id="orientacoes-titulo" className="titulo-secao">Guia do convidado</h2>
      </div>
      <div className="orientacoes-lista orientacoes-guia">
        {orientacoes.map(({ id, titulo, destaque, paragrafos }) => (
          <article key={id} id={id}>
            <details>
              <summary><span>{titulo}</span><strong>{id==='familia'&&prazo?prazo:destaque}</strong></summary>
              {paragrafos.map(paragrafo => <p key={paragrafo}>{paragrafo}</p>)}
              {(id==='familia'||id==='van') && <Link className="acao-secundaria" to="/meu-convite">Meu convite</Link>}
            </details>
          </article>
        ))}
      </div>
      <div className="mx-auto w-full max-w-3xl bg-white p-5" id="hospedagem">
        <h3 className="font-display text-3xl text-primary">Hospedagem</h3>
        <p className="mt-2">Para quem quiser passar a noite em Mairiporã, recomendamos estes dois hotéis. As vans de ida e volta entre os hotéis e o DellaTorres Eventos serão por nossa conta.</p>
        <p className="mt-2">Para reservar, sugerimos usar o site ou o aplicativo da plataforma indicada para cada hotel.</p>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">
          {hoteisIndicados.map(hotel => (
            <li key={hotel.nome} className="flex min-w-0 flex-col items-start border-t pt-4">
              <h4 className="text-xl text-primary">{hotel.nome}</h4>
              <p className="mb-2 mt-1">{hotel.endereco}</p>
              <a className="mt-auto inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4" href={hotel.reserva} target="_blank" rel="noopener noreferrer">Reservar pelo {hotel.plataforma}<span className="sr-only">: {hotel.nome}</span></a>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={`https://wa.me/55${hotel.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">WhatsApp: {hotel.whatsapp}<span className="sr-only"> de {hotel.nome}</span></a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
