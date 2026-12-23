# Agente · React e experiência

Comece por `src/App.tsx`, [mapa](../docs/mapa-do-projeto.md) e [UX](ux.md). Mantenha componentes por domínio. No caderno, `LayoutDaOrganizacao` controla consultas, seleção e passagem de público à comunicação; `caderno.ts` valida o retorno e concentra as regras de contagem. Cada nova visão deve usar a mesma base e ser alcançável por teclado, menu móvel e URL direta.

## Exemplo: criar um filtro de passageiros

1. Defina se a unidade é passageiro, trecho ou família. Use `f.presentes` para transporte: a lista deve coincidir com o indicador que a abriu.
2. Aplique condições de modo, trecho e ponto à **mesma pessoa**. Teste uma família com dois passageiros de pontos e sentidos diferentes. O cruzamento de atributos de pessoas distintas é falso positivo.
3. Conecte indicador, seletor e `PainelDeConvidados`. Preserve busca e seleção ao fechar a ficha, redefina página ao trocar o filtro. Use parâmetros de URL somente para categorias não pessoais. A seleção fora do filtro continua visível na revisão.
4. Teste entrada direta, atualização, resultado vazio, erro de rede, navegação anterior/próxima e restauração de foco. Abra um e-mail a partir do recorte e prove os IDs selecionados. Use [testes](testes.md).

Se houver novo campo, atualize contrato Zod, simulador e camada de gravação juntos. Rejeite retornos incompatíveis de forma explícita, com opção de recuperação. Preserve as cores e fontes públicas; estilos operacionais ficam em `organizacao.css` no domínio administrativo.
