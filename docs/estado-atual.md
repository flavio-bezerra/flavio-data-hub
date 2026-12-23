# Estado do produto · experiência do convidado, 23/12/2026

**011 local:** [Guia e pendências privadas](guia-digital.md). Em base existente, ensaie a 011 após a 010. Vans gratuitas nos dois sentidos. Ainda faltam horários, pontos exatos, regras de utilização e capacidade. Valide impressão e compartilhamento em aparelhos reais.

**010:** [fases e jornada pública](fases-do-casamento.md). Para usar as fases, aplicar em homologação a sequência correspondente até 010, após 009, ou usar o consolidado em instalação nova. Mudança de fase manual. Homologação em dispositivos reais e publicação pendentes.

Esta página descreve a árvore de trabalho e a evidência local. Para saber o que atende usuários, compare o commit efetivamente implantado, a configuração de cada ambiente e o schema. Datas em documentos históricos identificam ensaios, não ativação de recursos.

| Área | Disponível no código | Evidência adicional exigida antes do uso real |
|---|---|---|
| Site | DellaTorres, 10/10/2027 às 13h30. Spinn Mairiporã e Graal Inn Mairiporã. Estacionamento pago no próprio local, sem publicar valores ou formas de pagamento. Manter o e-mail já cadastrado. | testar links e caixa de entrada; confirmar pontos exatos, horários e capacidade das vans |
| Conta e RSVP | login, vínculo explícito, revisão por pessoa, emissão de protocolo, edição antes do prazo | Google e sessões no ambiente correto, concorrência de vínculo/respostas, expiração e isolamento em MySQL |
| Administração | caderno por tarefa, filtros, seleção, CSV, acesso, mesa privada/divulgada, contato, ficha e histórico | versão 007 nas tabelas existentes, PHP e Node coordenados; validar com dois administradores |
| Comunicação | lote manual e, com a 008, [campanhas e avisos](automacoes-e-campanhas.md), fila e automações | homologar SMTP, revisar fila acumulada e configurar agendador. Desligado por padrão |
| Jornada 008 | [distribuição e ativação](jornada-do-convidado.md), retomada para conta nova, [van e recepção](operacao-do-casamento.md) | migração 008 após 007, ponte e Node coordenados, teste com dois navegadores e aparelho real |
| Assistente | painel de memória e contexto, chat com entrada de conta, provedor configurável | validar contexto autorizado e privacidade antes de ativar OpenRouter; chat local é simulado |
| Presentes | checkout integrado ao Asaas | verificar tarifas da conta, meios habilitados, sandbox, webhook e conciliação separadamente |

O simulador (`npm run dev:convites`) recria 61 famílias e 180 pessoas. A data de agosto é uma fixture; o prazo real é configurável, inclusive nulo. A família Exemplo 008 permite retomar um comprovante pelo perfil convidado. O envio real fica indisponível no simulador. Não extrapole a simulação para serviços externos.

## Cadastro e distribuição 009

Para montar a lista basta o [guia do agente](../agents/lista-de-convidados.md) e os [modelos fictícios](../modelos/README.md). A versão local com a 009 suporta contato no CSV inicial e [distribuição com retorno por lote](distribuicao-whatsapp.md). O ensaio local do simulador e do banco descartável não equivale a implantação. Confira a presença de `server/distribuicao-whatsapp.php` e da migração 009 na versão que for instalar; a branch de documentação pode chegar antes do código. Em banco já existente, ensaie a sequência 007 → 008 → 009 a partir da versão correspondente, com backup e conferência dos objetos. O site não automatiza o WhatsApp.

## Continuidade

Comece por [mapa](mapa-do-projeto.md), [regras](../agents/regras-de-negocio.md) e [testes](../agents/testes.md). Para preparar uma entrega, leia [banco](../agents/banco-de-dados.md) e [homologação](homologacao-logistica-e-comunicados.md). Atualize esta página quando mudar um fluxo ou quando houver nova evidência de integração, registrando escopo e ambiente, sem dados de convidados.
