import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { convidados, filas, modos, nomesDeHotel, pontos, useCaderno } from './caderno';
import OperacaoDaFesta from './OperacaoDaFesta';
export default function PainelDeLogistica(){
  const {familias,escolherHotel,comunicar}=useCaderno();
  const presentes=familias.flatMap(f=>f.presentes);const vans=presentes.filter(p=>p.mode==='van');
  const hospedagem=familias.filter(filas.lodging.atende);
  const hoteis=[...nomesDeHotel(hospedagem),null];
  return <main><h1>Hotéis e transporte</h1><OperacaoDaFesta/><p>Intenções de pessoas com presença confirmada. Não são reservas.</p>
    <section className="folha"><div className="placar">{Object.entries(modos).map(([modo,nome])=><Link key={modo} to={`${convidados}?transporte=${modo}`}><b>{presentes.filter(p=>p.mode===modo).length}</b>{nome}</Link>)}</div></section>
    <section className="folha"><h2>Van · passageiros por trecho</h2>
      <div className="linha text-sm"><span>Ponto</span><div className="grid w-36 grid-cols-3 text-center"><b>Ida</b><b>Volta</b><b>A definir</b></div></div>
      {(['hotel1','hotel2','none','all'] as const).map(key=>{
        const pessoas=vans.filter(p=>key==='all'||(p.van_stop??'none')===key);
        return <Link key={key} className="linha" to={`${convidados}?transporte=van&ponto=${key}`}><span>{key==='all'?'Total':key==='none'?'A definir':pontos[key]}</span><div className="grid w-36 shrink-0 grid-cols-3 text-center">
          {['out','back','none'].map(t=><b key={t}>{pessoas.filter(p=>t==='none'?!p.van_leg:p.van_leg==='both'||p.van_leg===t).length}</b>)}
        </div></Link>;
      })}
      <div className="p-4"><Button disabled={!vans.length} onClick={()=>comunicar({ids:familias.filter(f=>f.presentes.some(p=>p.mode==='van')).map(f=>f.id),modelo:'van'})}>Preparar aviso da van</Button></div>
    </section>
    <section className="folha"><h2>Interesse em hospedagem</h2>
      {!hospedagem.length&&<p className="p-4">Ainda não há intenção de hospedagem registrada.</p>}
      {hoteis.map(nome=>{
        const grupos=hospedagem.filter(f=>f.hotel_name===nome);if(!grupos.length)return null;
        return <div key={JSON.stringify(nome)} className="linha flex-wrap"><Link className="grow underline" to={`${convidados}?situacao=lodging`} onClick={()=>escolherHotel(nome??'\u0000')}>{nome??'Hotel a definir'}</Link>
          <span>{grupos.length} famílias · {grupos.reduce((n,f)=>n+f.confirmed,0)} pessoas</span>
          <Button variant="outline" onClick={()=>comunicar({modelo:'hotel',ids:grupos.map(f=>f.id),hotel:nome??''})}>Preparar e-mail</Button></div>;
      })}
    </section></main>;
}
