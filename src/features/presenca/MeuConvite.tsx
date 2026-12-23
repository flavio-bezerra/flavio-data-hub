import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import FormularioDeAcesso from '@/features/autenticacao/FormularioDeAcesso';
import useSessaoDeAcesso from '@/features/autenticacao/SessaoDeAcesso';
import { detalhesDoConvite, grupoDoConvite, idDoConvite, pedirAoConvite } from './apiDeConvites';
import CadastroDaFamilia from './CadastroDaFamilia';
import CampoCodigoDoConvite from './CampoCodigoDoConvite';

const respostaSimples = z.object({ ok: z.literal(true) });
const lista = respostaSimples.extend({ groups: z.array(grupoDoConvite), pending: z.boolean().optional() });
const vinculacao = respostaSimples.extend({ group_id: idDoConvite });

import AvisosDaFamilia from './AvisosDaFamilia';
import BoasVindasDoConvite from './BoasVindasDoConvite';

export default function MeuConvite({referencia,guardar}:{referencia:string|null;guardar:(valor:string|null)=>void}) {
  const { session, loading } = useSessaoDeAcesso();
  const { hash, state } = useLocation();
  const grupoInicial = z.object({ groupId: idDoConvite }).safeParse(state).data?.groupId;
  const navegar = useNavigate();
  const recebido = new URLSearchParams(hash.slice(1)).get('codigo');
  const codigo = recebido ?? referencia;
  const invalido = codigo!==null && !/^[a-f0-9]{64}$/.test(codigo);
  const [aberto,abrir]=useState(false);
  useEffect(()=>{
    if(recebido===null)return;
    abrir(false);
    guardar(invalido?null:recebido);
    if(!invalido)navegar('/meu-convite',{replace:true});
  },[recebido,invalido,guardar,navegar]);
  useEffect(()=>{
    if(aberto){window.scrollTo(0,0);document.querySelector<HTMLElement>('main h1')?.focus();}
  },[aberto]);
  const conta = session?.account?.id;
  const csrf = session?.csrf;
  if (loading) return <main className="mx-auto max-w-xl px-5 py-16" role="status">Carregando acesso…</main>;
  if (!session) return <main className="mx-auto max-w-xl px-5 py-16"><p role="alert">Acesso indisponível no momento.</p><Link to="/acesso">Ir para acesso</Link></main>;
  if (invalido) return <main className="mx-auto max-w-xl space-y-4 px-5 py-16"><h1 className="font-display text-4xl">Link de convite inválido</h1><p>Reabra a mensagem mais recente ou peça um novo link a quem enviou o convite.</p><Link className="underline" replace to="/meu-convite">Voltar para Meu convite</Link> · <Link className="underline" to="/privacidade">Pedir ajuda</Link></main>;
  if (codigo && !aberto) return <BoasVindasDoConvite abrir={()=>abrir(true)}/>;
  if (!conta || !csrf) return <FormularioDeAcesso codigo={codigo} />;
  return <ConteudoDoConvite key={`${conta}:${csrf}:${codigo?'ativar':'consultar'}`} codigo={codigo} csrf={csrf} grupoInicial={grupoInicial} descartar={()=>guardar(null)} depoisDeVincular={groupId => {guardar(null);navegar('/meu-convite', { replace: true, state: { groupId } });}} />;
}

function ConteudoDoConvite({ codigo, csrf, grupoInicial, depoisDeVincular, descartar }: { codigo: string | null; csrf: string; grupoInicial?: number; depoisDeVincular: (id: number) => void; descartar:()=>void }) {
  const [grupos, setGrupos] = useState<z.output<typeof lista>['groups']>([]);
  const [pendente, retomar] = useState(false);
  const [responder, mostrarFormulario] = useState(!grupoInicial);
  const [selecionado, selecionar] = useState<number>();
  const [grupo, setGrupo] = useState<z.output<typeof detalhesDoConvite>>();
  const [ocupado, setOcupado] = useState(false);
  const [carregando, setCarregando] = useState(!codigo);
  const [erro, setErro] = useState('');
  const [atualizacao, setAtualizacao] = useState(0);
  useEffect(() => {
    if (codigo) return;
    let ativo = true;
    void pedirAoConvite('convites', csrf, { action: 'mine' }, lista).then(({ groups, pending }) => {
      if (ativo) { retomar(!!pending); setGrupos(groups); selecionar(groups.find(grupo => grupo.id === grupoInicial)?.id ?? groups[0]?.id); }
    }).catch((e: Error) => { if (ativo) setErro(e.message); }).finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, [codigo, csrf, grupoInicial]);
  useEffect(() => {
    if (!selecionado) return;
    let ativo = true;
    void pedirAoConvite('convites', csrf, { action: 'read', group_id: selecionado }, detalhesDoConvite).then(resultado => {
      if (ativo) setGrupo(resultado);
    }).catch((e: Error) => { if (ativo) setErro(e.message); });
    return () => { ativo = false; };
  }, [selecionado, csrf, atualizacao]);
  async function executar(acao: () => Promise<void>) {
    setOcupado(true); setErro('');
    try { await acao(); } catch (e) { setErro(e instanceof Error ? e.message : 'Não foi possível concluir.'); }
    finally { setOcupado(false); }
  }
  return <div className="papelaria-do-convite"><main className="folha-do-convite space-y-6">
    <Link className="inline-flex min-h-11 items-center underline underline-offset-4" to="/acesso">Minha conta</Link>
    <header className="cabecalho-da-folha"><img src="/monograma-vf.png" width="76" height="52" alt="" />
      <p className="rubrica-do-convite">Victória &amp; Flávio · Confirmação de presença</p>
      <h1 className="font-display text-primary">Meu convite</h1>
    </header>
    {erro && <div role="alert"><p className="text-destructive">{erro}</p>{(codigo||pendente)&&<p>Se o link foi substituído ou a retomada expirou, abra a mensagem mais recente. Se já ativou, entre na conta usada na ativação. <Link className="underline" to="/privacidade">Pedir ajuda</Link></p>}</div>}

    {codigo || pendente ? !codigo || /^[a-f0-9]{64}$/.test(codigo) ? <section className="etapa-do-convite space-y-4 p-4 sm:p-6">
      <h2 className="font-display text-3xl">{pendente?'Vamos retomar o convite?':'Ative o convite da sua família'}</h2>
      <p>Ao ativar, você passa a responder pela família. Usaremos o e-mail desta conta para os recados do casamento. Isso ainda não confirma a presença.</p>
      <Button disabled={ocupado} onClick={() => void executar(async () => { const resultado = await pedirAoConvite('convites', csrf, codigo ? { action: 'claim', token: codigo } : { action: 'resume_claim' }, vinculacao); retomar(false); mostrarFormulario(false); depoisDeVincular(resultado.group_id); })}>Ativar meu convite</Button>
      <Link to="/meu-convite" replace onClick={()=>{retomar(false);descartar();setErro('');}} className="ml-3 inline-flex min-h-11 items-center underline">Agora não</Link>
    </section> : <p role="alert">Código de convite inválido.</p> : <>
      {carregando && <p role="status">Buscando convites…</p>}
      {!carregando && !erro && grupos.length === 0 && <p>Ainda não encontramos um convite nesta conta. Abra novamente o link privado recebido no WhatsApp para continuar.</p>}
      
      {grupos.length > 1 && <label className="block">Escolha o convite <select className="block max-w-full rounded border p-2" value={selecionado} disabled={ocupado} onChange={e => { setGrupo(undefined); setErro(''); selecionar(Number(e.target.value)); }}>{grupos.map(item => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label>}
      {selecionado && !grupo && !erro && <p role="status">Buscando integrantes…</p>}
      {selecionado && !grupo && erro && <Button variant="outline" onClick={() => { setErro(''); setAtualizacao(atualizacao + 1); }}>Tentar novamente</Button>}
      {grupo && grupo.group.id === selecionado && !grupo.group.receipt && !responder && <section className="space-y-3 rounded border p-5"><h2 className="font-display text-3xl">Que alegria ter vocês aqui!</h2><strong>{grupo.group.label} · Convite ativo</strong><p className="break-words">Os recados do casamento vão para {grupo.group.responsible_email}. Quando souberem quem poderá vir, voltem a Meu convite.</p><div className="flex flex-wrap gap-3"><Button onClick={()=>mostrarFormulario(true)}>Responder agora</Button><Button asChild variant="outline"><Link to="/">Responder mais tarde</Link></Button></div></section>}
      {grupo && grupo.group.id === selecionado && (responder || grupo.group.receipt) && <CadastroDaFamilia key={`${grupo.group.id}:${atualizacao}`} dados={grupo} csrf={csrf} recarregar={() => { setGrupo(undefined); setErro(''); setAtualizacao(atualizacao + 1); }} />}
      {grupo && grupo.group.id === selecionado && <aside className="space-y-1 rounded border bg-white p-4"><h2 className="font-display text-2xl text-primary">Informações da festa</h2><p>A van é gratuita entre os dois hotéis indicados e o DellaTorres Eventos. Confira aqui os horários quando divulgarmos os lugares.</p><Link className="inline-flex min-h-11 items-center underline" to="/#hospedagem">Consultar hospedagem e transporte</Link></aside>}
      {grupo && grupo.group.id===selecionado && <AvisosDaFamilia key={selecionado} id={selecionado} csrf={csrf}/>}
      {!carregando && <CampoCodigoDoConvite key={grupos.length ? 'outro' : 'primeiro'} aberto={!grupos.length} titulo={grupos.length ? 'Vincular outro convite' : 'Informe o código do seu convite'} />}
    </>}
  </main></div>;
}
