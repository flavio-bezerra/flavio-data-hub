import { Link } from "react-router-dom";


export default function ConviteDePresenca({prazo,consulta,acao}:{prazo:string;consulta:boolean;acao:string}) {
  return <section id="presenca" aria-labelledby="presenca-titulo" className="presenca-secao">
    <div className="cartao-resposta">
      <p className="rotulo-herbario">Cartão-resposta</p>
      <h2 id="presenca-titulo" className="titulo-secao">{consulta?'Seu convite':'Esperamos você'}</h2>
      <p className="cartao-texto">{consulta?'Entre para consultar sua resposta e o comprovante da família.':'Uma pessoa pode ativar o convite pelo link privado e responder por toda a família quando souber quem poderá vir.'}</p>
      {prazo && <p className="mt-3">{prazo}</p>}
      <Link to="/meu-convite" className="acao-principal mt-4 inline-flex">{acao==='Meu convite'?'Acessar meu convite':acao}</Link>
    </div>
  </section>;
}
