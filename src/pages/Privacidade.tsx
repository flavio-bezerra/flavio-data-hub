import { Link } from 'react-router-dom';
import { casamento } from '@/features/casamento/conteudo';

export default function Privacidade(){
  return <main className="mx-auto max-w-2xl space-y-5 px-6 py-12 text-lg leading-relaxed">
    <h1 className="font-display text-4xl text-primary">Privacidade e contato</h1>
    <p>Usamos os nomes e contatos para enviar o convite, conferir o acesso e falar com vocês sobre o casamento. Quem ativa o convite pode revisar os dados e responder pelas pessoas do mesmo grupo.</p>
    <h2 className="text-2xl">O que a organização consulta</h2>
    <p>Registramos o vínculo da conta, respostas, comprovantes e o histórico de comunicações. Hospedagem e transporte são opcionais. Usamos essas informações para planejar mesas, viagens e recepção. Os dados das famílias não fazem parte da página pública.</p>
    <p>Usamos cookies de sessão para manter o acesso. Ao conhecer a festa pelo link privado, a página mantém o código temporariamente na memória da aba. Não compartilhe esse link nem envie senhas por mensagem.</p>
    <h2 className="text-2xl">Serviços que usamos</h2>
    <p>O mapa incorporado é do Google. Login com Google, WhatsApp, e-mail, atendimento por IA e pagamentos podem envolver provedores externos. Se usar o assistente, escreva apenas o necessário para a dúvida. O pagamento de um presente é separado da confirmação de presença.</p>
    <h2 className="text-2xl">Precisa de ajuda?</h2>
    <p>Para recuperar o acesso, consultar, corrigir ou pedir a exclusão de dados, responda à pessoa que enviou o convite ou escreva para <a className="break-all underline" href={`mailto:${casamento.contato}`}>{casamento.contato}</a>.</p>
    <Link className="acao-secundaria" to="/">Voltar ao casamento</Link>
  </main>;
}
