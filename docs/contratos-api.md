# Contratos operacionais do caderno

**011 · `admin_tasks`** (convites, administrador): `op=list` por padrão retorna `tasks` e `admins` (id e nome). `op=create|update` recebe `title` obrigatório até 120 caracteres, `notes` até 1000, `due_on` (YYYY-MM-DD ou null), `owner_id` (administrador ou null) e `state` (open/doing/done/archived); atualização exige `id` e `revision`. Resposta de gravação: `ok` e `id`. Sem permissão 403; dados inválidos 422; conflito de revisão 409. O [guia privado](guia-digital.md) reutiliza `read` e `family_news`, sem endpoint de download público.

## Jornada 008 · ações de convites

Com sessão e CSRF, `mine` acrescenta `pending` à lista. `resume_claim` usa somente a conta da sessão; `claim` recebe o código original. O cadastro `register` aceita `invitation` opcional quando iniciado com o link. `family_news` recebe `group_id` e retorna `news` e `seats` do responsável atual. Ausência de vínculo: 404; retomada vencida: 409.

Para administrador: `admin_delivery_contact` lê por `group_id`; para gravar, enviar também `revision`, `recipient` e `phone` (revisão inicial zero, conflito 409). `admin_create` aceita o par opcional. `admin_campaigns` usa `op=list|draft|approve|pause|close`. Rascunho: `audience,ids,subject,message,due`; transições: `id`. Resposta: `campaigns,deliveries`. `admin_event` usa `op=list|create|publish|hide|add|remove|check|undo`. Viagem: `starts_at,leg,stop_code,seats`; alterações por `guest_id` e/ou `trip_id`. Resposta: `people,trips,seats`. Horários de entrada YYYY-MM-DDTHH:mm de Brasília; saída UTC. Erro 403 para convidado; 409 em disputa de alocação. A [fila](automacoes-e-campanhas.md) utiliza um serviço interno independente.

## Contratos anteriores mantidos

Esta referência cobre a superfície de convites. Para tipos completos consulte `src/features/presenca/apiDeConvites.ts`, `administracao/caderno.ts` e os schemas locais do editor de e-mails em `src/features/administracao`. O navegador faz POST JSON via `pedirAoConvite`, com sessão e CSRF. O servidor verifica novamente identidade e vínculo. Datas de leitura usam ISO UTC, números de ID são inteiros positivos; converta IDs numéricos recebidos como string na borda. Sucesso traz `ok:true`.

| `/api/convites.php` · action | Entrada principal | Saída ou efeito |
|---|---|---|
| `public_deadline` | sessão inclusive anônima | `deadline` UTC ou null e `phase` editorial; sem cadastro |
| `admin_phase_read` | administrador | `phase` e `revision` (distinta do prazo) |
| `admin_phase_update` | administrador; `confirm:true`, `revision` inteira e `phase` entre `save_date`, `invitations`, `planning`, `final`, `today`, `thanks` | fase e nova revisão; 403 sem permissão, 422 entrada inválida, 409 revisão antiga ou fase repetida. [Operação](fases-do-casamento.md) |
| `mine`, `claim`, `read` | conta; token no vínculo, `group_id` na leitura | grupos próprios, vínculo ou `group` e `guests` sem histórico administrativo |
| `logistics_save` | `group_id`, `lodging_intent`, `hotel_name`, `arrival_mode`, `overrides`, `trips` | substituição das preferências do responsável |
| `admin_roster` | administrador | `groups[]` com `people[]`, vínculo, situação de contato, `has_email`, `has_receipt`, `needs_review`, mesa e preferências |
| `admin_detail` | `group_id` | ficha completa e `history[]` com `kind`, `outcome`, `created_at` e ID de lote quando aplicável |
| `admin_list` | `search`, `after`, `status`, `table` | busca paginada e próximo cursor; difere da lista de 20 linhas do caderno |
| `admin_tables` | estado esperado em `families`, número e visibilidade de destino | até 250 famílias, uma transação |
| `admin_whatsapp_contact` | `group_id`, `contacted` booleano | marca ou desfaz e grava evento |
| `admin_deadline_read`, `admin_deadline_update` | revisão e data local ou nula para atualizar | configuração e nova revisão |
| `import_preview`, `import_apply` | CSV ou staging, `digest` na aplicação | prévia de conflitos ou quantidade criada |
| `admin_email_preview` | `template`, `audience`, `group_ids`, `hotel`, `subject`, `message`, `preview_group_id` opcional | `preview`, `recipients`, `excluded`, `skipped`, `fingerprint`, `enabled` |
| `admin_email_send` | mesma seleção e conteúdo, identificação da prévia, `offset`, `dispatch_id` novo por lote | `results` das tentativas e `next` ou null; veja [comunicação](comunicacao.md) |

Em `/api/confirmacoes.php`, envie `group_id`, contato e `responses` de todas as pessoas com id, revision, full_name e attendance. Leia o novo comprovante apenas após sucesso. `admin_email_prepare` e `admin_email_record` pertencem à comunicação interna entre Node e a ponte.

## Exemplo fictício: mover mantendo privada

```json
{"action":"admin_tables","families":[{"id":12,"number":null,"visible":false},{"id":19,"number":4,"visible":true}],"table_number":7,"table_visible":false}
```

O 19 deixa de ver a mesa antiga. Se a mesa anterior já tiver mudado, nenhuma das duas famílias deve ser atualizada. Para retirar, use `table_number:null` com `table_visible:false`.

## Recuperação

401: renovar sessão sem perder a intenção do usuário. 403: revisar papel ou vínculo. 409: atualizar dados e revisar o que mudou antes de confirmar outra vez. 422: corrigir o campo ou seleção. 429: respeitar limite. 503 ou perda de conexão: verificar o efeito antes de repetir uma escrita; no SMTP, reconciliar a tentativa. Falha de contrato não equivale a lista vazia.
