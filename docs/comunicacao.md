# Comunicação da família

Para o primeiro convite, escolha o contato manual ou a [distribuição por CSV da 009](distribuicao-whatsapp.md). `whatsapp_contacted_at` indica registro administrativo ou retorno ENVIADO do convite inicial. Marcar e desfazer preserva os eventos. Copiar ou exportar não marca contato. O site não envia pelo WhatsApp nem confirma entrega.

## Públicos de e-mail

Uma família ativa por mensagem, conta vinculada com e-mail verificado e habilitada. `selected` restringe aos IDs escolhidos; `eligible` avalia todas as famílias segundo o modelo; `test` usa uma família fictícia e o e-mail do administrador. Teste real também é envio externo. Nomes iguais não são IDs iguais. Duas famílias de um responsável podem gerar duas mensagens.

| Modelo | Critério adicional |
|---|---|
| `reminder` | sem protocolo, inclusive casos de reconfirmação |
| `reconfirm` | sem protocolo e alguma resposta anterior |
| `table` | presença vigente e mesa numerada divulgada |
| `guide` | presença vigente; só usar mesa visível |
| `hotel` | presença vigente e intenção sim; comparar hotel exato quando informado |
| `van` | ao menos um confirmado com modo efetivo van |
| `thanks` | presença vigente no público automático; seleção explícita permite agradecer outras famílias |
| `change`, `message` | seleção explícita ou teste; personalizado requer assunto |

## Da prévia ao histórico

1. O PHP calcula elegibilidade e exclusões. O Node renderiza assunto e HTML do exemplo e devolve a lista sem endereços, mais a identificação da prévia. Confira pelo menos um exemplo por variação antes da aprovação.
2. No envio, o servidor recalcula a prévia e rejeita divergências. Cada confirmação libera até cinco famílias. A ponte reserva o UUID em `event_email_dispatches` e as linhas de `family_communications` em transação antes do SMTP. O teste da organização não cria evento para uma família.
3. Cada mensagem vai separadamente. `accepted` significa aceite SMTP, não entrega ou leitura. Uma incerteza interrompe as tentativas do lote: `unknown` para a tentativa incerta, `not_attempted` para as restantes. Uma interrupção antes de gravar o resultado pode deixar `reserved`.
4. Diante de `unknown` ou `reserved`, consulte hora, UUID e registros do provedor. Reconcilie manualmente; uma nova seleção cria outra tentativa. O painel aponta a pendência, mas não oferece baixa manual nem deduplica campanhas independentes. Histórico antigo de lotes não permite reconstruir os destinatários.

Este editor continua manual e sem rastreamento de abertura. A aba [Campanhas e avisos](automacoes-e-campanhas.md) usa a fila separada da versão 008. Veja também o [calendário editorial](calendario-de-comunicacao.md). Para produção, siga [homologação](homologacao-logistica-e-comunicados.md). Ao criar um modelo, alinhe lista do editor, tipo Modelo, rótulo no histórico, regra PHP, validação e renderização Node, simulador, casos de inclusão e exclusão e guia acima.
