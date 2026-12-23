import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { convidados, filas, useCaderno } from './caderno';
export default function PendenciasDaOrganizacao(){
  const {familias}=useCaderno();
  const pendencias=['review','first','follow','partial','remind'].map(slug=>({nome:filas[slug].nome,n:familias.filter(filas[slug].atende).length,unidade:'famílias',url:`/administracao/convites?situacao=${slug}`}));
  pendencias.push({nome:'Distribuir mesas',unidade:'pessoas',n:familias.filter(filas.unassigned.atende).reduce((n,f)=>n+f.confirmed,0),url:`${convidados}?situacao=unassigned`},
    {nome:'Transporte indefinido',unidade:'pessoas',n:familias.flatMap(f=>f.presentes).filter(p=>p.mode==='undecided').length,url:`${convidados}?transporte=undecided`});
  return <section className="folha"><h2>O que precisa de atenção</h2>
    {pendencias.filter(p=>p.n>0).map(({nome,n,unidade,url})=><Link key={nome} className="linha" to={url}><span>{nome}</span><b>{n} {n===1?unidade.slice(0,-1):unidade}</b><ChevronRight size={16}/></Link>)}
    {!pendencias.some(p=>p.n)&&<Link className="linha" to={convidados}>{familias.length?'Tudo em dia. Ver famílias':'Comece cadastrando as famílias'} →</Link>}
  </section>;
}
