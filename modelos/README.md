# Modelos para a organização

Para montar a lista, comece pelo [guia de decisão](../agents/lista-de-convidados.md) e pelo [formato obrigatório](../docs/instrucoes-ia-lista.md). Estes arquivos são referências públicas fictícias. Crie o arquivo de trabalho em uma pasta privada, por exemplo `.local/convidados/`, fora de `public/` e da pasta de modelos.

| Arquivo | Uso | Unidade |
|---|---|---|
| [Modelo vazio](convidados/modelo-convidados.csv) | Copiar o cabeçalho para a lista | Pessoa |
| [Exemplo de cadastro](convidados/exemplo-convidados.csv) | Três pessoas, dois convites, um contato completo, um pendente | Pessoa |
| [Saída simulada](whatsapp/exemplo-envio.csv) | Exemplo de mensagem com quebras de linha. O convite sem contato ficou de fora | Convite |
| [Retorno simulado](whatsapp/exemplo-retorno.csv) | Mesmo par de IDs, sem envio e sem horário | Convite no lote |

Use UTF-8 e `;`. Leia as mensagens com um parser CSV que entenda aspas e campos multilinha. O identificador do lote é fictício; para testar a importação do retorno, gere um lote no simulador e use os identificadores que ele fornecer. Não existe lote real associado a estes exemplos. `SIMULACAO` é apenas conferência, sem envio.

Procedimento: [distribuição](../docs/distribuicao-whatsapp.md) e [responsável pelo envio](../WHATSAPP_AGENT.md). O site não precisa dos arquivos desta pasta em tempo de execução.
