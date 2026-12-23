# Automação do casamento · versão 008

**Código local, desligado por padrão.** Criar um registro na fila não equivale a enviar. A configuração do agendador real, o consentimento de operação, a migração no provedor e a homologação de entrega são etapas externas. Nenhum job é instalado pelo frontend.

## Fronteiras

`server/campanhas.php` enfileira eventos dentro da mesma transação do vínculo, emissão de protocolo, alteração administrativa ou transferência. A chave única é família + evento. Uma nova resposta ganha novo protocolo; se o recibo anterior ainda estava na fila, fica superado. A recusa total recebe agradecimento, não lembrete. O endereço é resolvido pela conta atual verificada, não pelo contato do WhatsApp. O texto do recibo é construído na reserva. Conteúdo de campanha fica no banco: escreva só orientações gerais, sem tokens, listas de nomes, telefone, dados de saúde, números privados ou promessas de vagas.

`admin_campaigns` exige administrador. `draft` grava assunto, corpo, data de Brasília convertida em UTC e o conjunto explícito de famílias elegíveis. `approve` libera o processamento na data ou depois; `pause` interrompe novas reservas; `close` encerra rascunho ou pausada. A revisão de um rascunho é textual. Para testar a aparência, use envio manual a uma conta de teste autorizada. Os dois caminhos são independentes. Alterações exigem nova campanha e revisão dos que já receberam.

| Público | Condição conferida ao criar e ao reservar |
|---|---|
| pending | Sem recibo vigente e dentro do prazo |
| hotels | Sem resposta ou pelo menos um sim |
| confirmed | Recibo e pelo menos um sim |
| lodging | Confirmados, sem decisão ou hotel faltante |
| transport | Confirmados, alguém sem modo efetivo |
| van_details | Confirmados, passageiro sem ponto ou trecho |
| boarding | Confirmados, algum lugar divulgado |
| attended | Confirmados, família com chegada registrada |

A lista aprovada pode diminuir, nunca crescer. Destinatário alterado, conta indisponível ou tarefa já resolvida levam a `skipped`. A leitura da situação é feita na reserva, não durante o trânsito SMTP. Uma campanha por conta em janela de 24h; mensagens transacionais e lotes manuais são independentes. O horário é o início da elegibilidade, sem garantia de entrega pontual. A última reserva pode encerrar a campanha antes do aceite. A métrica de pendência mostra estado atual entre aceites, não uma atribuição causal ou linha do tempo de conversões.

## Operação controlada e falhas

`backend/api/fila.js` recebe GET de agendador autorizado com Bearer `CRON_SECRET` (mínimo 32 caracteres) e exige `EVENT_EMAIL_SEND_ENABLED=true`, `EVENT_OUTBOX_ENABLED=true`, `APP_ORIGIN` HTTPS e SMTP configurado. A ponte privada do evento processa `mail.worker` separado das ações abertas ao navegador. Um ciclo processa no máximo cinco itens, um por vez. Mantenha um único agendador, sem execuções sobrepostas, com duração suficiente para o provedor. Escolha a periodicidade conforme limites reais. O simulador não dispara o worker.

`queued → reserved → accepted | unknown`. Sem tentativa por falta de elegibilidade: `skipped`. `reserved` sem retorno pode significar falha antes ou depois do envio. Confira provedor por horário e destinatário, correlacione com o identificador de tentativa interno na ficha, não repita automaticamente. `unknown` encerra o ciclo, mas não pausa toda a fila. Bloqueie o worker para interrupção global. O aceite não comprova leitura. A central mostra até 12 avisos da própria família a partir da reserva, inclusive quando a entrega for incerta. Não é uma caixa de e-mails transacionais nem exibe envios manuais.

## Ordem de homologação

1. Em banco descartável, instale consolidado ou aplique 008 após 007; verifique tabelas, colunas e índices. Reúna a ponte completa, incluindo campanhas, fila, operação e schema sincronizado. Teste ambiente e versões antes de liberar tráfego.
2. Mantenha flags desativadas e valide vínculo, titularidade, prazos, transferência, invalidade do protocolo, aprovação e pausa com identidades fictícias. Em autorização separada, use SMTP de captura para verificar taxa de envio e conteúdo. Valide cenários concorrentes com dois operadores e falha entre reserva e confirmação.
3. **Antes de ligar o worker, revise toda a fila acumulada**, inclusive boas-vindas e comprovantes antigos. O desligamento interrompe processamento, não a gravação. Reconcilie pendências antigas em procedimento aprovado antes de habilitar. Defina retenção e descarte com o casal.
4. Em caso de incidente, desligue worker, pause campanhas e preserve histórico. Faça rollback coordenado dos executáveis compatíveis com o banco; mantenha os registros para reconciliação.
