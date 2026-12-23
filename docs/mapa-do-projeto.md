# Mapa do projeto por tarefa

**011:** [Guia e tarefas](guia-digital.md) → `src/features/presenca/GuiaDoCasamento.tsx`, `CartaoDoCasamento.tsx`, `ExportarGuia.tsx`, `src/features/administracao/CentralDePendencias.tsx`, `server/pendencias-do-evento.php` e `dev/tarefas-locais.mjs`.

**Experiência 010:** [fases do casamento](fases-do-casamento.md) → `src/pages/SaveTheDate.tsx`, `casamento/AtalhosDoCasamento.tsx`, `presenca/BoasVindasDoConvite.tsx`, `administracao/FaseDoCasamento.tsx` e `server/fases-do-casamento.php`.

**Montar a lista:** [decisões de agrupamento](../agents/lista-de-convidados.md) → [formato de entrada](instrucoes-ia-lista.md) → [modelos](../modelos/README.md). **Distribuir:** [lotes 009](distribuicao-whatsapp.md) → [agente externo](../WHATSAPP_AGENT.md). São tarefas separadas.

Para distribuição de convites, verificação por e-mail, automações, campanhas, embarque e recepção, comece pelo [mapa da jornada 008](../agents/comunicacao.md) e pelo [manual da organização](processos-da-organizacao.md).

Pontos de entrada: `src/App.tsx` define as rotas; componentes ficam em `src/features/` (prefixo omitido abaixo). Para localizar chamadas, procure o literal de `action` no frontend, em `server/ponte/operacoes.php` e em `dev/convites-locais.mjs`. Confira primeiro [estado](estado-atual.md).

| Quero mudar… | Interface e regra | Outras superfícies a conferir |
|---|---|---|
| Conteúdo público | `casamento/conteudo.ts`, `Orientacoes.tsx` | [Identidade](identidade-e-layout.md); prazo é dinâmico, não texto do catálogo |
| Entrada e vínculo | `autenticacao/FormularioDeAcesso.tsx`, `SessaoDeAcesso.tsx`, `presenca/MeuConvite.tsx` | `backend/api/convites.js`, `server/convites.php`, [ciclo](ciclo-de-vida-do-convite.md) |
| Confirmação | `presenca/CadastroDaFamilia.tsx`, `ComprovanteDePresenca.tsx`, `apiDeConvites.ts` | `server/convites.php`, `server/prazo-de-presenca.php`, [contratos](contratos-api.md) |
| Indicador ou filtro | `administracao/caderno.ts`, `PainelDaOrganizacao.tsx`, `PendenciasDaOrganizacao.tsx`, `FiltrosDeConvidados.tsx`, `PainelDeConvidados.tsx` | `server/caderno.php`, `server/administracao.php`, [contagens](administracao.md) |
| Cadastro e acesso | `administracao/DetalheDoGrupo.tsx`, `ImportacaoDeConvites.tsx`, `PainelDeConvites.tsx` | `server/administracao.php`, `server/importacao-convites.php` e histórico |
| Mesa ou deslocamento | `presenca/HospedagemETransporte.tsx`, `administracao/PainelDeMesas.tsx`, `AcoesDaSelecao.tsx`, `PainelDeLogistica.tsx` | `server/logistica-de-convites.php`, `server/caderno.php`, `server/comunicados.php`, [logística](logistica.md) |
| E-mail | `administracao/PainelDeEmails.tsx`, `HistoricoDeComunicacao.tsx` | `backend/autenticacao/{comunicados,modelo-de-comunicado}.js`, `server/comunicados.php`, [comunicação](comunicacao.md) |
| IA | `assistente/AssistenteDaFesta.tsx`, `administracao/MemoriaDoAssistente.tsx`, `ContextoDaFesta.tsx` | `server/assistente/`, [assistente](assistente-da-festa.md); diferencie conteúdo editorial do cadastro |
| Persistência | `database/`, `server/ponte/garantir-schema.php` | [modelo](modelo-de-dados.md) e [guia de banco](../agents/banco-de-dados.md) |

## Como começar uma sessão com pouco contexto

Diga qual persona age e qual é o resultado observável. Escolha uma linha acima. Leia seu componente, seu contrato e o código que grava os dados. Escreva primeiro um contraexemplo com duas famílias fictícias. Registre plano por arquivo, impactos e validação antes de editar. Termine com um resumo das decisões que um próximo modelo precisará preservar. Veja [arquitetura](arquitetura.md), [decisões](decisoes-de-arquitetura.md) e [glossário](dominio-e-glossario.md).
