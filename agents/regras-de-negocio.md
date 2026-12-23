# Regras de presença e presentes

Para o comportamento vigente leia [estado](../docs/estado-atual.md), [vocabulário](../docs/dominio-e-glossario.md) e [transições](../docs/ciclo-de-vida-do-convite.md). O documento estrutura-e-regras registra o protótipo.

## Presença
Cada convite representa uma família/grupo. A resposta pertence a cada pessoa: pendente, vai ou não vai. Em produção, a API resolve um token aleatório de alta entropia e retorna somente as pessoas daquele convite. Valide pertencimento de cada pessoa no servidor e aplique limitação de tentativas. Acrescentar acompanhantes e regras de crianças dependem de aprovação.

Use o prazo de `event_settings`, apresentado em São Paulo. A confirmação é válida até ser substituída ou invalidada. Se todos recusarem, a família tem resposta concluída. Sem protocolo, as respostas antigas indicam reconfirmação e não entram nas contagens. Mudanças administrativas de integrantes e transferência invalidam; mesa, contato e logística preservam o comprovante.

## Organização

Conte lugares por pessoa com sim vigente, mensagens por família e trajetos por passageiro. Atribuição de mesa e divulgação são operações distintas. Hospedagem e van são intenções opcionais. Substitua o modo familiar pela exceção individual antes de segmentar. Consulte [logística](../docs/logistica.md) e [comunicação](../docs/comunicacao.md). O contato inicial de WhatsApp é registrado manualmente ou pelo retorno ENVIADO do [lote 009](../docs/distribuicao-whatsapp.md); aceite SMTP não comprova leitura. Para definir os núcleos que respondem juntos, consulte [lista de convidados](lista-de-convidados.md).

## Presentes
São presentes simbólicos, não entrega física. O casal aprova nomes e valores. O provedor cria checkout no servidor; preço vem do catálogo do servidor. Confirme pagamento por webhook validado e idempotente. Tela de retorno do checkout não comprova pagamento. Preserve a cotação de tarifas e o total antes da cobrança. Use os meios e condições efetivamente habilitados e homologados no Asaas.

## Simulação local
Use apenas dados fictícios. Em `dev:convites` o estado vive no processo de desenvolvimento e reinicia com ele. Trate os resultados como ensaios. Liste separadamente o que foi validado no servidor real com autorização.
