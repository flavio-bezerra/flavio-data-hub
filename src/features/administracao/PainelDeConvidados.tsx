import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { idDoConvite, pedirAoConvite } from '../presenca/apiDeConvites';
import ImportacaoDeConvites from './ImportacaoDeConvites';
import DetalheDoGrupo from './DetalheDoGrupo';
import ContatoDoConvite from './ContatoDoConvite';
import FiltrosDeConvidados from './FiltrosDeConvidados';
import AcoesDaSelecao from './AcoesDaSelecao';
import { filas, modos, useCaderno } from './caderno';

const retorno=z.object({ok:z.literal(true),group_id:idDoConvite,token:z.string().regex(/^[a-f0-9]{64}$/).nullable()});
const texto=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR').trim();
export default function PainelDeConvidados({acompanhamento=false}:{acompanhamento?:boolean}){
  const {familias,csrf,versao,atualizar,comunicar,busca,hotel,selecionadas,selecionar}=useCaderno();
  const [params,setParams]=useSearchParams();const [id,abrir]=useState<number>();
  const [codigo,guardar]=useState('');const [aviso,avisar]=useState('');const [erro,falha]=useState('');
  const [ocupado,aguardar]=useState(false);const [criar,setCriar]=useState(false);
  const origem=useRef<HTMLButtonElement|null>(null);const painel=useRef<HTMLDivElement>(null);
  const filtro=params.get('situacao')??'all';const mesa=params.get('mesa');const transporte=params.get('transporte');const ponto=params.get('ponto');
  const criterio=Object.prototype.hasOwnProperty.call(filas,filtro)?filas[filtro]:filas.all;
  const corresponde=(campo:string,valor:boolean)=>!params.get(campo)||params.get(campo)===(valor?'yes':'no');
  const filtradas=familias.filter(f=>criterio.atende(f)&&(!mesa||String(f.table_number??'none')===mesa)
    &&(!hotel||(f.lodging_intent==='yes'&&(f.hotel_name??'\u0000')===hotel))
    &&corresponde('email',f.has_email)&&corresponde('vinculo',!!f.responsible_account_id)&&corresponde('contato',!!f.whatsapp_contacted_at)
    &&(!transporte||f.presentes.some(p=>p.mode===transporte&&(!ponto||ponto==='all'||(p.van_stop??'none')===ponto)))
    &&(!busca||texto([f.id,f.label,f.external_id,f.responsible_name,...f.people.map(p=>p.display_name)].join(' ')).includes(texto(busca))));
  const paginas=Math.max(1,Math.ceil(filtradas.length/20));const pagina=Math.min(paginas,Math.max(1,Math.floor(Number(params.get('pagina'))||1)));
  const visiveis=filtradas.slice((pagina-1)*20,pagina*20);const grupo=familias.find(f=>f.id===id);
  const indice=filtradas.findIndex(f=>f.id===id);const marcadas=familias.filter(f=>selecionadas.includes(f.id));
  const paginaMarcada=visiveis.length>0&&visiveis.every(f=>selecionadas.includes(f.id));
  function mudarPagina(n:number){const p=new URLSearchParams(params);p.set('pagina',String(n));setParams(p,{replace:true});}
  function mudarFicha(n?:number){
    abrir(n);guardar('');avisar('');falha('');painel.current?.scrollTo(0,0);
    if(n){const pos=filtradas.findIndex(f=>f.id===n);if(pos>=0)mudarPagina(1+Math.floor(pos/20));}
  }
  async function alterar(body:object){
    if(ocupado)return;aguardar(true);falha('');avisar('');guardar('');
    try{
      const r=await pedirAoConvite('convites',csrf,body,retorno);
      abrir(r.group_id);guardar(r.token??'');avisar(r.token?'Link pronto. Copie agora, pois ele só aparece desta vez.':'Responsabilidade transferida. A família precisa responder novamente.');
      setCriar(false);atualizar();painel.current?.scrollTo(0,0);
    }catch(e){falha(e instanceof Error?e.message:'Operação indisponível.');}finally{aguardar(false);}
  }
  async function copiar(valor:string){try{await navigator.clipboard.writeText(valor);avisar('Copiado. O envio continua manual.');}catch{falha('Não foi possível copiar. Selecione o texto manualmente.');}}
  const link=`${location.origin}/meu-convite#codigo=${codigo}`;
  const feedback=<>{aviso&&<p role="status">{aviso}</p>}{erro&&<p role="alert">{erro}</p>}{codigo&&<section className="space-y-2 rounded border bg-white p-3">
    {([['Link',link],['Código',codigo]] as const).map(([nome,valor])=><div className="flex flex-wrap gap-2" key={nome}><input aria-label={nome} className="controle min-w-0 grow" readOnly value={valor} onFocus={e=>e.currentTarget.select()}/><Button variant="outline" onClick={()=>void copiar(valor)}>Copiar {nome.toLowerCase()}</Button></div>)}
    <Button variant="ghost" onClick={()=>{guardar('');avisar('');}}>Ocultar acesso</Button>
  </section>}</>;
  return <main>
    <div className="linha-titulo"><h1>{acompanhamento?'Convites':'Convidados'}</h1><Button onClick={()=>setCriar(!criar)}>{criar?'Cancelar':'+ Nova família'}</Button></div>
    {criar&&<form className="folha grid gap-3 p-4" onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);void alterar({action:'admin_create',recipient:data.get('recipient'),phone:data.get('phone'),label:String(data.get('label')).trim(),guests:String(data.get('guests')).split(/\r?\n/).map(n=>n.trim()).filter(Boolean)});}}>
      <label>Nome da família<input className="controle block w-full" name="label" required maxLength={160}/></label>
      <div className="grid gap-3 sm:grid-cols-2"><label>Quem recebe (opcional)<input className="controle block w-full" name="recipient" maxLength={160}/></label><label>WhatsApp com DDD (opcional)<input type="tel" className="controle block w-full" name="phone" maxLength={32}/></label></div>
      <label>Um convidado por linha<textarea className="controle block w-full" name="guests" required maxLength={16100}/></label><Button disabled={ocupado}>Criar família e gerar acesso</Button>
    </form>}
    {!grupo&&feedback}
    {acompanhamento&&<Button variant="outline" disabled={!filtradas.some(f=>filas.first.atende(f))} onClick={e=>{origem.current=e.currentTarget;mudarFicha(filtradas.find(f=>filas.first.atende(f))?.id);}}>Iniciar distribuição · {filtradas.filter(f=>filas.first.atende(f)).length} sem contato</Button>}
    <FiltrosDeConvidados acompanhamento={acompanhamento}/>
    {!!marcadas.length&&<AcoesDaSelecao grupos={marcadas} ocultas={marcadas.filter(f=>!filtradas.includes(f)).length} destino={params.get('destino')??''}/>}
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"><strong aria-live="polite">{filtradas.length} de {familias.length} famílias</strong>
      {!!visiveis.length&&<><button className="underline" onClick={()=>selecionar(paginaMarcada?selecionadas.filter(n=>!visiveis.some(f=>f.id===n)):[...new Set([...selecionadas,...visiveis.map(f=>f.id)])])}>{paginaMarcada?'Desmarcar página':'Selecionar página'}</button>
      {paginas>1&&<button className="underline" onClick={()=>selecionar(filtradas.map(f=>f.id))}>Selecionar todos ({filtradas.length})</button>}</>}
      {acompanhamento?<span>WhatsApp · registro manual ou por lote, sem confirmação de leitura</span>:<ImportacaoDeConvites csrf={csrf} aoImportar={atualizar}/>}
    </div>
    {!visiveis.length?<p className="folha p-5">{familias.length?'Nenhuma família corresponde aos filtros.':'Cadastre uma família ou importe a lista.'}</p>:<table className="familias"><caption className="sr-only">Convites por família</caption>
      <thead><tr><th aria-label="Seleção"/><th>Família</th><th>Acesso</th><th>Presença</th><th>WhatsApp</th><th>{acompanhamento?'E-mail':'Mesa'}</th><th>{acompanhamento?'Ação sugerida':'Transporte'}</th></tr></thead>
      <tbody>{visiveis.map(f=><tr key={f.id} data-marcada={selecionadas.includes(f.id)}>
        <td><label className="grid min-h-11 place-items-center"><input aria-label={`Selecionar ${f.label}`} type="checkbox" checked={selecionadas.includes(f.id)} onChange={e=>selecionar(e.target.checked?[...selecionadas,f.id]:selecionadas.filter(n=>n!==f.id))}/></label></td>
        <th scope="row"><button aria-haspopup="dialog" className="w-full text-left" onClick={e=>{origem.current=e.currentTarget;mudarFicha(f.id);}}>{f.label}<small>{f.external_id??`#${f.id}`} · {f.total} {f.total===1?'pessoa':'pessoas'}</small></button></th>
        <td>{f.responsible_account_id?'Vinculado':'Sem vínculo'}<small>{f.responsible_name}</small></td>
        <td><span className="selo" data-tom={f.confirmed?'verde':f.reconfirmar?'ocre':''}>{f.situacao}</span></td>
        <td>{f.whatsapp_contacted_at?new Date(f.whatsapp_contacted_at).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}):'Sem registro'}</td>
        <td>{acompanhamento?(f.has_email?'Com e-mail':'Sem e-mail'):f.table_number?`Mesa ${f.table_number} · ${f.table_visible?'divulgada':'privada'}`:'Sem mesa'}</td>
        <td>{acompanhamento?(f.needs_review?'Conferir envio':f.has_receipt?'Concluído':f.reconfirmar?'Reconfirmar':f.responsible_account_id?'Lembrar':f.whatsapp_contacted_at?'Acompanhar':'Convidar'):[...new Set(f.presentes.map(p=>modos[p.mode]))].join(' · ')||'—'}</td>
      </tr>)}</tbody></table>}
    <div className="flex flex-wrap items-center justify-end gap-3"><span className="mr-auto">Página {pagina} de {paginas}</span>{[-1,1].map(delta=><Button variant="outline" key={delta} disabled={delta<0?pagina===1:pagina===paginas} onClick={()=>{mudarPagina(pagina+delta);window.scrollTo(0,0);}}>{delta<0?'Anterior':'Próxima'}</Button>)}</div>
    <Sheet open={!!grupo} onOpenChange={v=>{if(!v&&!ocupado)mudarFicha();}}>{grupo&&<SheetContent ref={painel} className="painel-do-grupo w-full space-y-4 overflow-y-auto bg-white px-4 py-6 sm:max-w-xl sm:px-7" onCloseAutoFocus={e=>{e.preventDefault();if(origem.current?.isConnected)origem.current.focus({preventScroll:true});else document.querySelector<HTMLInputElement>('input[type=search]')?.focus();}}>
      <SheetTitle className="pr-9 font-display text-3xl">{grupo.label}</SheetTitle><SheetDescription>Convite {grupo.external_id??grupo.id} · {grupo.situacao}</SheetDescription>
      <div className="flex flex-wrap gap-2">{[-1,1].map(delta=><Button key={delta} variant="outline" disabled={ocupado||indice<0||!filtradas[indice+delta]} onClick={()=>mudarFicha(filtradas[indice+delta].id)}>{delta<0?'← Anterior':'Próxima →'}</Button>)}
        <Button disabled={!grupo.has_email} onClick={()=>comunicar({ids:[grupo.id],modelo:grupo.reconfirmar?'reconfirm':grupo.has_receipt?'message':'reminder'})}>Preparar e-mail</Button>
      </div>
      {!grupo.responsible_account_id&&<ContatoDoConvite key={grupo.id} grupo={grupo} link={codigo?link:''} copiar={copiar} ocupado={ocupado} gerar={()=>{if(window.confirm(`Gerar link para ${grupo.label}? O link anterior deixará de funcionar.`))void alterar({group_id:grupo.id,action:'admin_rotate'});}} proxima={async()=>{
        if(!window.confirm(`Você enviou o convite de ${grupo.label} pelo WhatsApp?`))return;
        aguardar(true);try{await pedirAoConvite('convites',csrf,{action:'admin_whatsapp_contact',group_id:grupo.id,contacted:true},z.object({ok:z.literal(true)}));const seguinte=filtradas.find(f=>f.id!==grupo.id&&filas.first.atende(f));mudarFicha(seguinte?.id);atualizar();if(!seguinte)avisar('Distribuição concluída neste filtro.');}catch(e){falha(e instanceof Error?e.message:'Confira o contato.');}finally{aguardar(false);}
      }}/>}
      {feedback}
      <DetalheDoGrupo key={`${grupo.id}:${versao}`} id={grupo.id} csrf={csrf} aoAlterar={atualizar}/>
      <section className="space-y-2 border-t pt-3"><strong>WhatsApp · {grupo.whatsapp_contacted_at?'contato registrado':'sem registro'}</strong>
        <div className="flex flex-wrap gap-2">{grupo.responsible_account_id&&!grupo.has_receipt&&<Button variant="outline" onClick={()=>void copiar(`Olá, ${grupo.label}! Podem ${grupo.reconfirmar?'reconfirmar':'responder'} pelo convite que enviamos? ${location.origin}/meu-convite. Com carinho, Victória e Flávio`)}>Copiar lembrete</Button>}
        <Button disabled={ocupado} variant="outline" onClick={async()=>{
          if(!window.confirm(`${grupo.whatsapp_contacted_at?'Desfazer':'Registrar'} contato manual de ${grupo.label}?`))return;
          aguardar(true);try{await pedirAoConvite('convites',csrf,{action:'admin_whatsapp_contact',group_id:grupo.id,contacted:!grupo.whatsapp_contacted_at},z.object({ok:z.literal(true)}));atualizar();avisar('Contato atualizado.');}catch(e){falha(e instanceof Error?e.message:'Erro no registro.');}finally{aguardar(false);}
        }}>{grupo.whatsapp_contacted_at?'Desfazer registro':'Registrar contato feito'}</Button></div>
      </section>
      <details hidden={!grupo.responsible_account_id} key={grupo.id}><summary>Transferir responsabilidade</summary>
        <form className="grid gap-3" onSubmit={e=>{e.preventDefault();const email=new FormData(e.currentTarget).get('email');if(window.confirm(`Confirmar alteração de acesso de ${grupo.label}?`))void alterar({group_id:grupo.id,action:grupo.responsible_account_id?'admin_transfer':'admin_rotate',email});}}>
          {grupo.responsible_account_id?<><p>A conta anterior perderá acesso. O comprovante será invalidado, a mesa ficará privada e as preferências serão apagadas.</p><label>E-mail da nova conta verificada<input type="email" required maxLength={254} name="email" className="controle block w-full"/></label></>:<p>O código e o link anteriores deixarão de funcionar.</p>}
          <Button disabled={ocupado}>{grupo.responsible_account_id?'Confirmar transferência':'Gerar acesso'}</Button>
        </form>
      </details>
    </SheetContent>}</Sheet>
  </main>;
}
