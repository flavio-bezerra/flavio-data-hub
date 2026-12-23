# Tarefa: preparar a lista de convidados de Victória e Flávio

Organize apenas os dados que o casal fornecer. Entregue o arquivo `convidados.csv` para importação e, separadamente, um resumo com totais e dúvidas. Você cuida do cadastro, não do envio. O site cria os links depois. Use somente as fontes privadas autorizadas pelo casal, sem pesquisar contatos ou completar informações por suposição.

Para decidir quem responde junto, siga o [guia de cadastro](../agents/lista-de-convidados.md). Use o [modelo vazio](../modelos/convidados/modelo-convidados.csv) e o [exemplo fictício](../modelos/convidados/exemplo-convidados.csv). O arquivo privado de trabalho deve ficar fora da pasta de modelos e do Git.

## Formato exato

CSV UTF-8 (BOM opcional), separador ponto e vírgula, uma linha física por pessoa, sem linhas de título, comentários, fórmulas ou totais. Cabeçalho, nesta ordem:

```csv
id_convite;grupo_familia;nome;id_pessoa;responsavel_convite;whatsapp
```

| Campo | Instrução |
|---|---|
| id_convite | Gere um ID como FAM-0001 por convite. Repita nas linhas das pessoas que vão responder juntas. Preserve IDs em revisões. Pessoas com o mesmo sobrenome não necessariamente compartilham convite. |
| grupo_familia | Rótulo fornecido pelo casal, idêntico nas linhas do mesmo convite. Se faltar e a composição for explícita, use os nomes fornecidos, sem inferir parentesco. Até 160 caracteres. |
| nome | Uma pessoa convidada por linha, incluindo o responsável se também for convidado. Preserve grafia e acentos. Não acrescente acompanhantes, crianças ou cônjuges não informados. Até 160 caracteres. |
| id_pessoa | Gere um ID estável e único como P-0001 para cada pessoa, inclusive homônimos. Use só letras ASCII, números, ponto, hífen e sublinhado nos dois IDs, até 80 caracteres. |
| responsavel_convite | Nome de tratamento da pessoa indicada para receber a mensagem, por exemplo Ana. Não use o nome da família aqui. Preencha uma única vez, na primeira linha do convite, junto com o número. |
| whatsapp | Brasil: 55 + DDD + telefone, apenas dígitos, sem repetir o 55. Exterior: + e código do país e número. Não altere dígitos por suposição. Trate como texto, nunca como notação científica ou fórmula. |

Quando faltar destinatário ou telefone, deixe **ambos** os campos vazios e registre a pendência fora do CSV. As demais linhas do convite também terminam em `;;`. Contato faltante não impede o cadastro, mas impede a distribuição. Coloque campos que contêm `;` ou aspas entre aspas duplas e duplique aspas internas. Não use quebras de linha dentro dos campos. Não inclua e-mails, tokens, links, mensagens, observações pessoais ou dados de saúde.

## Revisão e entrega

Mantenha juntas as famílias. Limites por arquivo: até 250 pessoas e 16.384 bytes incluindo cabeçalho e BOM, até 100 pessoas no mesmo convite. Se necessário, divida em convidados-01.csv, convidados-02.csv etc., repetindo o cabeçalho, preservando IDs globais e sem separar um convite. Não misture exemplos fictícios com os dados reais.

Reabra os CSVs como texto e valide seis campos por linha, IDs únicos por pessoa, nome do grupo consistente e no máximo um contato por convite. Apresente totais de pessoas, convites, contatos completos e pendências. Destaque números repetidos entre famílias, nomes possivelmente duplicados e grupos ambíguos para revisão humana. Não mescle famílias ou descarte convidados por conta própria. Deixe registros com agrupamento incerto na lista de dúvidas até confirmação. Use o CSV de exemplo somente como referência de formato.