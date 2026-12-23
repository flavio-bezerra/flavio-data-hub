# Vocabulário do casamento

| Nome no produto | Representação | Interpretação operacional |
|---|---|---|
| Família ou grupo | `invitation_groups` | unidade de acesso, mesa e comunicação. Uma conta pode responder por mais de uma família. |
| Convidado ou integrante | `guests` | pessoa, não conta. É a unidade de presença e de ocupação. |
| Responsável | `responsible_account_id` | conta vinculada que responde pelo grupo. Contato manual não concede acesso. |
| Código e link | duas representações do mesmo acesso privado | a geração substitui o anterior. Copiar não significa enviar. O ID externo do CSV não é um código de acesso. |
| Comprovante vigente | `registration_receipt` com instante de confirmação | demonstra que a família concluiu a resposta. Pode registrar zero pessoas presentes. |
| Revisão | `revision` | valor de concorrência do cadastro, distinto do protocolo e da revisão do prazo. |
| Reconfirmar | sem comprovante e com algum integrante já respondido | inferência operacional. Uma família sem qualquer resposta remanescente aparece como aguardando. |
| Divulgação | `table_visible` | permissão para exibir uma mesa da família; não é envio de e-mail. |
| Trecho e ponto | `van_leg`, `van_stop` | intenção individual. O hotel de hospedagem não define o embarque. |
| Lote de e-mail manual | `dispatch_id` | identifica uma tentativa com até cinco destinatários; não identifica a campanha inteira. |
| Lote de WhatsApp | `id_lote` no CSV, `batch_id` na base | até 100 famílias; concilie por lote e convite. Exportação não é envio. |
| Contato WhatsApp | `whatsapp_contacted_at` | marcação manual ou ENVIADO do convite inicial. Não comprova entrega ou ativação. |

Exemplo: em uma família de quatro com duas respostas positivas e duas negativas e protocolo vigente, conte uma família respondida, duas pessoas presentes, duas recusas e no máximo um e-mail por aviso. Com o protocolo invalidado, conte quatro sem resposta vigente. Veja [transições](ciclo-de-vida-do-convite.md).
