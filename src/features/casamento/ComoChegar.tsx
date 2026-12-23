import { useState } from 'react';
import { Instagram } from 'lucide-react';
import SalvarData from '../presenca/SalvarData';
import { casamento } from './conteudo';

export default function ComoChegar(){
  const [aviso,avisar]=useState('');
  const endereco=`${casamento.endereco} · ${casamento.cidade}`;
  const waze=new URL('https://www.waze.com/ul');
  if(casamento.coordenadasEntrada){
    waze.searchParams.set('ll',casamento.coordenadasEntrada);
    waze.searchParams.set('navigate','yes');
  }else waze.searchParams.set('q',endereco.replace(/ · /g, ', '));
  return <section id="como-chegar" className="chegada-festa" aria-labelledby="titulo-mapa">
    <div>
      <h2 id="titulo-mapa" className="titulo-secao">Como chegar</h2>
      <h3 className="mt-3 text-2xl">{casamento.local}</h3>
      <p className="my-2 text-lg">{casamento.endereco}<br/>{casamento.cidade}</p>
      <div className="flex flex-wrap items-center justify-center gap-x-5">
        <a className="acao-principal" href={casamento.mapaUrl} target="_blank" rel="noopener noreferrer">Abrir no Google Maps</a>
        <a className="acao-secundaria" href={waze.toString()} target="_blank" rel="noopener noreferrer">{casamento.coordenadasEntrada?'Abrir no Waze':'Buscar no Waze'}</a>
        <button className="acao-secundaria" type="button" onClick={async()=>{
          try{await navigator.clipboard.writeText(endereco);avisar('Endereço copiado.');}
          catch{avisar('Selecione e copie o endereço acima.');}
        }}>Copiar endereço</button>
      </div>
      <p role="status">{aviso}</p>
      <SalvarData/>
    </div>
    <div className="programa-local">
      <iframe title={`Mapa de ${casamento.local}`} src={casamento.mapaEmbedUrl} loading="lazy" referrerPolicy="no-referrer" allowFullScreen />
      <a href={casamento.instagramUrl} target="_blank" rel="noopener noreferrer" className="programa-instagram" aria-label="Instagram do DellaTorres Eventos (abre em nova aba)"><Instagram size={23} strokeWidth={1.6} aria-hidden="true" /></a>
    </div>
  </section>;
}
