import { useSearchParams } from 'react-router-dom';
import { filas, modos, nomesDeHotel, pontos, useCaderno } from './caderno';

export default function FiltrosDeConvidados({acompanhamento}:{acompanhamento:boolean}){
  const [params,setParams]=useSearchParams();
  const {familias,busca,buscar,hotel,escolherHotel}=useCaderno();
  const status=params.get('situacao')??'all';
  const mudar=(nome:string,valor:string)=>{
    const p=new URLSearchParams(params);
    if(valor&&valor!=='all')p.set(nome,valor);else p.delete(nome);
    if(nome==='transporte'&&valor!=='van')p.delete('ponto');
    p.delete('pagina');setParams(p,{replace:true});
  };
  const rapidos=acompanhamento?['all','first','follow','remind','partial','review']:['all','whatsapp_pending','unclaimed','awaiting','partial','attending','unassigned'];
  const extras=['mesa','transporte','email','ponto','vinculo','contato'].filter(k=>params.has(k)).length+Number(!!hotel);
  return <section aria-label="Filtrar famílias" className="grid gap-3">
    <div className="flex flex-wrap gap-2"><input className="controle min-w-0 grow basis-full md:basis-52" type="search" aria-label="Buscar família ou integrante" placeholder="Família, integrante ou ID" value={busca} maxLength={160} onChange={e=>{buscar(e.target.value);mudar('pagina','');}}/>
      <select className="controle w-0 min-w-0 flex-1 md:w-auto md:flex-none" aria-label="Situação" value={status} onChange={e=>mudar('situacao',e.target.value)}>{Object.entries(filas).map(([k,v])=><option key={k} value={k}>{v.nome}</option>)}</select>
      <button className="underline" onClick={()=>{buscar('');escolherHotel('');setParams({}, {replace:true});}}>Limpar filtros</button>
    </div>
    <div className="hidden flex-wrap gap-1.5 md:flex">{rapidos.map(k=><button key={k} className="filtro" aria-pressed={status===k} onClick={()=>mudar('situacao',k)}>{filas[k].nome} {acompanhamento&&familias.filter(filas[k].atende).length}</button>)}</div>
    <details><summary>Mais filtros{extras?` · ${extras} em uso`:''}</summary>
      <div className="grid gap-3 py-2 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries({mesa:{nome:'Mesa',opcoes:{none:'Sem mesa',...Object.fromEntries(familias.flatMap(f=>f.table_number?[[String(f.table_number),`Mesa ${f.table_number}`]]:[]))}},transporte:{nome:'Transporte',opcoes:modos},email:{nome:'E-mail',opcoes:{yes:'Disponível',no:'Indisponível'}},vinculo:{nome:'Acesso',opcoes:{yes:'Vinculado',no:'Sem vínculo'}},contato:{nome:'WhatsApp',opcoes:{yes:'Com registro',no:'Sem registro'}}}).map(([k,v])=><label key={k}>{v.nome}<select className="controle block w-full" value={params.get(k)??''} onChange={e=>mudar(k,e.target.value)}><option value="">Todos</option>{Object.entries(v.opcoes).map(([chave,texto])=><option key={chave} value={chave}>{texto}</option>)}</select></label>)}
        <label>Hotel<select className="controle block w-full" value={hotel} onChange={e=>{escolherHotel(e.target.value);mudar('pagina','');}}><option value="">Todos</option><option value={'\u0000'}>Hotel a definir</option>{nomesDeHotel(familias).map(h=><option key={h}>{h}</option>)}</select></label>
        {params.get('transporte')==='van'&&<label>Ponto<select className="controle block w-full" value={params.get('ponto')??'all'} onChange={e=>mudar('ponto',e.target.value)}><option value="all">Todos</option><option value="none">A definir</option><option value="hotel1">{pontos.hotel1}</option><option value="hotel2">{pontos.hotel2}</option></select></label>}
      </div>
    </details>
  </section>;
}
