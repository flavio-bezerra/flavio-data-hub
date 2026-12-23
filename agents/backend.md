# Agente · operações e efeitos

Leia [contratos](../docs/contratos-api.md), [arquitetura](../docs/arquitetura.md) e o manipulador de domínio da ação. Trace navegador → entrada pública → Node → `server/ponte/operacoes.php` → função PHP → tabelas. Compare sempre com `dev/convites-locais.mjs`. O simulador é um dublê, não autorização de produção.

## Roteiro de mudança

- Declare quem pode chamar, quais registros a conta alcança, quais campos podem sair e o que acontece em repetição ou concorrência. Resolva o ator pela sessão; confira papel ou responsabilidade no servidor. Respostas de painel são privadas e retornam o mínimo necessário.
- Valide enums, limites, IDs, duplicações e pertencimento antes de concluir a gravação. Use parâmetros vinculados. Nas ações atômicas ordene travas, compare estado esperado, audite e reverta o conjunto inteiro em conflito. Documente a diferença entre dado nulo e campo omitido.
- Mostre erro acionável sem retornar a consulta, informações internas ou dados de outra família. Em transações externas, registre a intenção antes do efeito, e o resultado depois. Use o [guia de comunicação](../docs/comunicacao.md) para qualquer alteração em SMTP.
- Atualize o schema do cliente, a fixture e testes que provem um caso permitido, um negado e um concorrente. Separe resultado observado no simulador de evidência da ponte.

Exemplo: novo transporte exige revisão de colunas e enums, `salvarLogisticaDoConvite`, `lerGrupo`, `lerCaderno`, resumos, filtros de e-mail, edição e transferência. Registre também quem deve deixar de receber um aviso. Veja [banco](banco-de-dados.md).
