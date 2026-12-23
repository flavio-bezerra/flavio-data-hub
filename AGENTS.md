# Victória & Flávio — orientações do projeto

**Sua tarefa é montar a lista de convidados?** Leia [o guia de decisão](agents/lista-de-convidados.md), [o contrato CSV](docs/instrucoes-ia-lista.md) e [os modelos](modelos/README.md). Peça ao casal os dados privados e a versão anterior, se houver. Entregue a lista e as dúvidas em particular, sem alterar o repositório. Para distribuição autorizada de um lote já emitido, use [o guia de envio](WHATSAPP_AGENT.md). Para desenvolvimento, siga abaixo.

Comece por [estado atual](docs/estado-atual.md) e [mapa por tarefa](docs/mapa-do-projeto.md). Siga o guia de domínio indicado e [regras](agents/regras-de-negocio.md). Use docs/desenvolvimento-hibrido.md na troca de máquina. Notas de protótipo e testes datados são histórico, não especificações. Em divergência, identifique o comportamento executável, explique a diferença e confirme a intenção com o casal.

| Mudança | Leitura de apoio | Prova mínima |
|---|---|---|
| Interface | agents/frontend.md, agents/ux.md, docs/identidade-e-layout.md | celular, teclado, erro e recuperação |
| Convite e painel | docs/ciclo-de-vida-do-convite.md, docs/administracao.md | confirmado, recusado e invalidado |
| API, SQL, envio | agents/backend.md, agents/banco-de-dados.md, docs/contratos-api.md | permissões, concorrência, simulação e plano de ensaio |
| Jornada 008 e campanhas | [agente de comunicação](agents/comunicacao.md), [manual](docs/processos-da-organizacao.md) | ativação sem RSVP, retomada, fila sem SMTP, van e check-in |
| Distribuição 009 | [CSV de entrada](docs/instrucoes-ia-lista.md), [contrato de lote](docs/distribuicao-whatsapp.md), [agente de envio](WHATSAPP_AGENT.md) | separar cadastro por pessoa de emissão por família e retorno por lote |
| Experiência 010 | [Fases e jornada pública](docs/fases-do-casamento.md) | prévia, conflito, retorno ao convite, sigilo e build sem originais |
| Guia e pendências 011 | [Guia digital e central](docs/guia-digital.md) | resposta vigente, visibilidade, impressão isolada, permissão e conflito entre administradores |
| Entrega | agents/testes.md, agents/publicacao.md | separar executado, pendente e alteração externa |

Ao mudar uma regra, atualize o guia de domínio e um cenário de regressão na mesma entrega. Descreva nas notas finais o que ficou apenas local.

## Fluxo de trabalho
Inspecione os arquivos necessários e apresente um plano com caminhos exatos. Aguarde autorização textual antes de editar. Preserve mudanças de outras pessoas. Valide build, TypeScript, lint e experiência móvel antes da entrega. Registre separadamente verificações aprovadas, falhas existentes e pendências.

## Organização
Use React/TypeScript/Vite e organização por domínio em src/features/. Cada componente tem seu próprio arquivo. Centralize fatos do casamento em src/features/casamento/conteudo.ts. Use componentes shadcn existentes e tokens semânticos de Tailwind. O portfólio foi removido por autorização; a cópia .local/legado-portfolio é local e ignorada.

## Produto
A identidade é a do convite clássico de Victória & Flávio, não uma identidade corporativa. Preserve Jardim em aquarela aprovado, Sloop Script Three + EB Garamond local, monograma original/fotos reais e paleta azul (névoa/ardósia), verde (eucalipto/tinta), branco papel e marrom claro (linho) conforme docs/identidade-e-layout.md. Dados confirmados: 10/10/2027, 13h30 (alterado de 14h em 10/11/2026), DellaTorres Eventos, Mairiporã/SP, recepção no mesmo local.

## Dados e ambientes
Desenvolva com convidados fictícios. Identifique claramente demonstrações, pagamentos desabilitados e conteúdo pendente. Dados reais de famílias e credenciais ficam no backend, fora do bundle público e do Git. Produção exige autorização por convite no servidor e pagamento confirmado pelo provedor.

## Publicação
Leia agents/publicacao.md. O workflow de FTP publica automaticamente após push na main e mantém workflow_dispatch. Cada push autorizado na main é também autorização de publicação da versão enviada. Use Git direto quando permitido no ambiente; Databricks é a alternativa validada para ambientes restritos. Nessa alternativa, entregue o projeto completo via bundle isolado e prepare a pasta Git com notebooks/preparar-pasta-git.py; use acao=publicar_git no notebook para commit/push autorizado, em serverless ambiente 5+, com credenciais gerenciadas pelo Databricks. Leia docs/entrega-databricks.md. A aprovação visual e os testes locais antecedem a publicação na HostGator. Registre separadamente upload do bundle, aplicação na pasta Git e push confirmado.

## Acabamento da página pública
Seis pinturas próprias, controles opacos, V & F original e fotos reais. Consulte docs/origem-botanica.md. Herbário e fontes antigas são históricos. A área de organização tem navegação e densidade próprias.

Artes mobile vigentes: seis recomposições em V aberto para cima, branco central profundo e aquarela nas laterais, sem blur/desvanecimento ou corte horizontal. Ver docs/identidade-e-layout.md.
