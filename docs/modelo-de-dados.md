# Modelo de dados · recorte de convites

**011:** `event_tasks` persiste o planejamento interno: título, responsável opcional (`accounts.id`, SET NULL na exclusão), data, situação, notas, revisão e última atualização. Somente administrador atual pode ser atribuído. Auditoria de criação e atualização na mesma transação, sem notas no evento. Nove itens iniciais. O [guia digital](guia-digital.md) é gerado no aparelho, sem nova tabela de arquivos.

## Versão 008 · após 007

`invitation_contacts` (um contato inicial por grupo, revisão otimista) é separado de `contact_phone`. `invitation_resume` (uma retomada por conta) retém o resumo do código com validade de 30 minutos. O vínculo limpa o registro e novos cadastros com convite removem expirados. `event_campaigns` contém corpo, horário UTC, aprovação e estado. `event_outbox` permite vários eventos por família, com unicidade em (grupo, chave de evento) e tentativa; referências de conta e família são revalidadas. `event_trips` contém capacidade, divulgação e ponto por partida. `event_passengers` tem no máximo uma viagem por integrante e trecho. `event_arrivals` registra chegada por pessoa, independente do RSVP. Consulte [mensagens](automacoes-e-campanhas.md) e [operação](operacao-do-casamento.md).

## Base anterior

Fonte estrutural: `database/criar-schema-do-evento.sql`. Consulte o DDL para tipos, índices e restrições. Abaixo, relações de negócio, não uma cópia do esquema.

```mermaid
erDiagram
 accounts ||--o| administrators : recebe_papel
 accounts o|--o{ invitation_groups : responde
 invitation_groups ||--o{ guests : inclui
 invitation_groups ||--o{ family_communications : historico
 accounts ||--o{ family_communications : registra
 event_email_dispatches o|..o{ family_communications : correlacao_por_uuid
```

| Registro | Uso e invariantes |
|---|---|
| `accounts`, `administrators`, `web_access_sessions` | vínculo, autorização e sessão são verificações distintas. Uma conta verificada sem grupo não lê outra família. |
| `invitation_groups` | unidade de acesso; `external_invitation_id` é a referência de importação. `revoked_at` retira o grupo da fotografia. Protocolo/instante são anulados juntos. |
| `guests` | pessoa e revisão, resposta, exceção de deslocamento e preferências de van. `LEFT JOIN` preserva grupo sem integrante. |
| `event_settings` | prazo global de resposta; não inferir da data do evento. |
| `invitation_import_stage` | fonte opcional da importação revisada; não é a lista de convidados do painel. |
| `audit_events` | operações de domínio. A ficha combina uma seleção desses eventos com comunicações por família. |
| `event_email_dispatches` | um registro por UUID e contagem de aceites. |
| `family_communications` | evento por família, ator, tipo, resultado e instante. `dispatch_id` é nulo para WhatsApp; par lote/família único em e-mail. Correlação lógica com lote, não uma FK declarada. |
| `assistant_memory_versions`, `assistant_publication`, `event_logistics_versions` | memória e orientações editoriais. Não substituem a intenção informada por convidados. |

A 007 adiciona `guests.van_leg`, `guests.van_stop` e `family_communications`. Valores nulos em registros existentes significam informação ausente; não imputar hotel nem trecho. Confira [procedimento de banco](../agents/banco-de-dados.md). Os guias de agentes e as fixtures usam exemplos fictícios, nunca extratos de produção.
