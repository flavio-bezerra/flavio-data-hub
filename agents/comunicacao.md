# Guia de desenvolvimento · jornada e mensagens

009: [distribuição com CSV](../docs/distribuicao-whatsapp.md). Valide `server/importacao-convites.php`, `server/distribuicao-whatsapp.php`, `dev/whatsapp-local.mjs` e os componentes `ExportacaoWhatsApp`, `LotesDeWhatsApp`, `ImportacaoWhatsApp`. Faça testes só com dados fictícios. Confira formato legado e ampliado, reimportação, contato duplicado, lote aberto, bloqueio de rotação, prévia obsoleta, retorno parcial, idempotência e conciliação de incertos. O modo convites-local deve sempre usar SIMULACAO e .invalid.

Leia [jornada](../docs/jornada-do-convidado.md), [fila](../docs/automacoes-e-campanhas.md), [operação](../docs/operacao-do-casamento.md) e [envios manuais](../docs/comunicacao.md). Preserve três dimensões independentes: contato registrado, vínculo e protocolo vigente. O primeiro não prova os demais.

| Tarefa | Comece por | Cenário obrigatório |
|---|---|---|
| Link e destinatário | `ContatoDoConvite.tsx`, `PainelDeConvidados.tsx`, `server/administracao.php` | telefone separado do RSVP, revisão concorrente, troca de ficha sem código residual |
| Retomada | `FormularioDeAcesso.tsx`, `backend/api/auth.js`, `server/ponte/contas.php`, `MeuConvite.tsx`, `server/convites.php` | cadastro novo, verificação e login em outra aba, prazo de 30 min, link girado, mesmo vínculo repetido |
| Novo segmento | `PainelDeCampanhas.tsx`, `server/campanhas.php`, `server/fila-do-evento.php`, `dev/jornada-local.mjs` | antes/depois de responder, recusas, outra conta, exceção individual, público só diminui |
| Entrega | `backend/api/fila.js`, `backend/autenticacao/modelo-de-comunicado.js`, `server/ponte/operacoes.php` | flags desligadas, transporte fictício, timeout, reserva sem retorno e pausa |
| Lugares e entrada | `OperacaoDaFesta.tsx`, `AvisosDaFamilia.tsx`, `server/operacao-da-festa.php` | viagem privada, duplicidade por trecho, última vaga, mudança de rota, chegada separada do RSVP |

Toda regra de seleção é novamente aplicada em PHP. O simulador exercita a interação sem reproduzir o relógio, aprovação externa, envio ou concorrência do banco. Execute `node dev/validar-convites-locais.mjs` e `node dev/validar-fila.mjs` na raiz com dependências do site e backend disponíveis, TypeScript, lint e build. Valide SQL e PHP em instância descartável isolada e documente a diferença do provedor. Ao mudar schema, coordene incremental, consolidado, verificador e `server/ponte/garantir-schema.php`.

Use exemplos fictícios e somente dados pertinentes ao canal. A URL de e-mail aponta para Meu convite e opcionalmente a seção de logística. Mantenha o código inicial no fragmento do link privado e entregue a mensagem pela área de transferência com conferência humana. Registre tentativas com IDs internos, sem conteúdo privado em logs. Atualize os guias na mesma mudança.
