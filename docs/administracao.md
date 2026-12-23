# Caderno da organização

Em **Pendências**, acompanhe [tarefas, responsáveis e prazos](guia-digital.md) e os recortes automáticos de famílias. O planejamento é privado e não altera a publicação de informações.

Em Configurações, a [fase pública do site](fases-do-casamento.md) tem prévia e confirmação independentes do prazo de resposta. Confira também as contagens de uso por família.

Na versão 008, veja [distribuição e acompanhamento](processos-da-organizacao.md) em Convites, [campanhas](automacoes-e-campanhas.md) em Comunicação e [embarque e check-in](operacao-do-casamento.md) em Hotéis e transporte.

Comece por `/administracao`. O painel responde quantas pessoas vão à festa, quem precisa de atenção e o que falta planejar. A lista é uma fotografia do evento: use Atualizar lista para buscar mudanças de outra sessão. Um erro na atualização pode deixar os números anteriores na tela com aviso.

## Rotina sugerida

1. **Primeiro contato:** em Convites, filtre famílias sem vínculo, contato ou protocolo. Para [distribuir por lote na 009](distribuicao-whatsapp.md), use **Exportar para WhatsApp** sem gerar links individuais antes e depois importe os resultados. Como alternativa manual, abra a ficha, gere um acesso, envie pelo WhatsApp e só então marque o contato. Girar um código invalida o anterior.
2. **Contato sem vínculo:** confira com a família antes de gerar outro link. Para vinculadas sem resposta, selecione a página ou o resultado inteiro e prepare lembrete. Trate reconfirmações à parte. A seleção pode incluir linhas fora do filtro: revise nomes e quantidade.
3. **Ficha:** abra pelo nome, use anterior/próxima para percorrer o recorte. A ficha mostra integrantes, responsável, logística, mesa e eventos. Antes de alterar composição, leia [os efeitos](ciclo-de-vida-do-convite.md).
4. **Distribuição:** em Mesas, confira os confirmados por mesa e quem falta alocar. Use a capacidade simulada só para comparar cenários. Em Convidados, selecione famílias, revise a ocupação e confirme. A divulgação é uma escolha explícita. Veja [logística](logistica.md).
5. **Avisos:** abra Comunicação pelo recorte ou pela família. Confira modelo, exclusões, exemplo e próximo lote. Na pendência de conferência, consulte o histórico e confronte com o provedor. Veja [comunicação](comunicacao.md).

## Leitura dos indicadores

| Indicador | Regra | Unidade ao abrir |
|---|---|---|
| Convidados | soma dos integrantes de famílias ativas | famílias, inclusive as ainda vazias |
| Vão / não vão | sim / não com protocolo vigente | famílias com pelo menos um integrante correspondente |
| Sem resposta vigente | total menos sim e não vigentes | famílias sem protocolo |
| Progresso | (sim + não vigentes) / pessoas; trate denominador zero | famílias respondidas contam protocolos, inclusive recusas totais |
| Sem mesa / transporte indefinido | pessoas com sim vigente e condição indicada | famílias correspondentes, sem repetir irmãos |
| Conferir envio | algum evento reservado ou de resultado incerto | família; pode coincidir com outras pendências |

Exemplo da base local: 58 presentes + 47 ausentes + 75 sem resposta = 180. São 35 famílias respondidas em 61. Pendências são recortes de trabalho, não parcelas para somar. Em `?situacao=partial` há respostas sem protocolo. Em `?situacao=declined`, todos recusaram. Busca por nome, hotel e seleção ficam em memória. URL de lista não é um relatório com dados pessoais.

Para inserir por CSV, siga o [guia da lista](../agents/lista-de-convidados.md) e verifique a prévia antes de aplicar. **Exportar CSV** produz um resumo privado; **Exportar para WhatsApp** prepara mensagens. Nenhuma dessas saídas é um cadastro para reimportar. A configuração do prazo fica em Configurações; a memória editorial fica em Assistente IA.
