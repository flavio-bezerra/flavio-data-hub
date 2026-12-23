# Victória & Flávio — site de casamento

**011 local:** [guia digital e central de pendências](docs/guia-digital.md). As vans de ida e volta são gratuitas; horários a definir.

**Experiência 010:** [fases, guia do convidado e acesso privado](docs/fases-do-casamento.md). A fase é ajustada em Organização → Configurações e não altera a validade do convite.

Projeto React 18 + TypeScript + Vite 7 + Tailwind 3 + shadcn. O repositório Git conserva o nome histórico flavio-data-hub.

## Lista de convidados e distribuição

Para montar a lista de convidados, leia o [guia de decisão](agents/lista-de-convidados.md) e o [contrato CSV](docs/instrucoes-ia-lista.md). Copie o [modelo de cadastro](modelos/convidados/modelo-convidados.csv) para uma pasta privada. Confira os [exemplos fictícios](modelos/README.md). O repositório descreve as regras, não a relação de pessoas convidadas. A lista real, os contatos e os lotes ficam fora do Git.

Depois da revisão pelo casal, a organização importa uma linha por pessoa e gera um link por convite ao exportar. Consulte [distribuição em lote](docs/distribuicao-whatsapp.md) e [agente de envio](WHATSAPP_AGENT.md). O contrato de distribuição da 009 continua válido na 010; uma branch apenas de documentação pode anteceder a disponibilização do código. Confirme a versão instalada antes de importar dados.

## Desenvolvimento local
Use Node 22.12+ compatível com Vite 7. Instale as dependências com npm ci e inicie npm run dev -- --host 127.0.0.1. Antes da entrega execute npm run build, npm run lint e npx tsc --noEmit -p tsconfig.app.json.

Para visualizar na Kinea, execute visualizar-site-kinea.bat; na máquina pessoal, visualizar-site-pessoal.bat. Ambos abrem http://127.0.0.1:8080 e usam a própria pasta do projeto, independentemente do caminho do clone. visualizar-site.bat permanece como atalho para Kinea. Recomendado Node 24 LTS; Ctrl+C encerra. Instalam com npm ci quando Vite não está instalado; após atualizar package-lock.json, reinstale as dependências com npm ci usando o registry do seu ambiente. Na máquina pessoal a instalação usa registry.npmjs.org com TLS ativo, sem Python ou Artifactory; use um clone separado e não copie node_modules ou .local entre máquinas. Na primeira instalação corporativa, o script exporta certificados TLS confiáveis do Windows para .local/ e usa npm ci pelo Artifactory corporativo com cafile absoluto e strict-ssl=true, sem alterar configuração global ou lockfile. Python é necessário nessa primeira instalação. O launcher Python antigo de Databricks conflita com o PATH: use "C:\Program Files\Databricks\databricks.exe".

## Experiência atual
Em `/` o convidado encontra a festa e os presentes. Em `/acesso` entra na conta; em `/meu-convite` vincula a família, responde por pessoa e consulta o comprovante. `/administracao` organiza pendências, convites, comunicação, mesas, deslocamentos, assistente e prazo. O projeto inclui integrações com Google, Asaas, SMTP e OpenRouter. A existência do código não informa quais serviços estão ativos.

**Para desenvolver com dados fictícios:** use `npm run dev:convites` após instalar as dependências. Entre com `organizacao@example.test` ou `convidado@example.test` seguindo [o roteiro local](docs/validacao-local-e-producao.md). Cada reinicialização recria os exemplos. Rode `node dev/validar-convites-locais.mjs` para testar as regras em uma base separada.

**Para agentes:** leia [AGENTS](AGENTS.md) → [estado atual](docs/estado-atual.md) → [mapa por tarefa](docs/mapa-do-projeto.md). Para usar o painel veja [administração](docs/administracao.md).

## Estrutura
src/features/casamento/ contém conteúdo e seções. src/features/presentes/ contém o catálogo e a experiência de contribuição. src/features/presenca/ contém acesso e confirmação por convite. O código de portfólio foi removido; este projeto é exclusivamente o site de casamento. Uma cópia local dos componentes antigos fica em .local/legado-portfolio, fora do Git, bundle e publicação.

## Documentação e continuidade

O desenvolvimento é híbrido: clones independentes em computadores Kinea/pessoal, com limitações diferentes de rede e ferramentas, convergem no GitHub. Databricks é a rota alternativa de commit/push para o ambiente restrito, não requisito de todo computador. Antes de outra entrega, incorpore contribuições remotas preservando o trabalho local.

| Documento | Uso |
|---|---|
| [Desenvolvimento híbrido](docs/desenvolvimento-hibrido.md) | Ambientes, comandos, limitações, troca de máquina e passagem de trabalho |
| [Identidade e layout](docs/identidade-e-layout.md) | Paleta, tipografia, monograma, botânica e critérios visuais |
| [Arquitetura](docs/arquitetura.md) | Fronteiras e dependências do produto |
| [Ciclo do convite](docs/ciclo-de-vida-do-convite.md) | Decisões, efeitos e reconfirmação |
| [Entrega Databricks](docs/entrega-databricks.md) | Transporte, aplicação, publicação e recuperação |
| [Origem botânica](docs/origem-botanica.md) | Fonte, licença e formato dos assets |
| [Acervo e evolução do design](docs/acervo-e-evolucao-do-design.md) | Inventário de fotos, fontes, flores, texturas e skills; oportunidades e cuidados para o rebranding |

Agentes devem começar por AGENTS.md e pelos guias agents/ux.md, agents/regras-de-negocio.md e agents/publicacao.md.

## Publicação
O workflow .github/workflows/deploy.yml instala com npm ci, exige TypeScript, lint e build aprovados e publica dist/ via FTP na HostGator automaticamente após push na main, mantendo acionamento manual no GitHub Actions. Após FTP, scripts/verificar-publicacao.mjs confere HTML e status/MIME/hashes de JS/CSS; falha nessa etapa não desfaz o upload. O workflow pode sincronizar PHP e schema de instalação. Verifique separadamente a Vercel e as migrações incrementais. Simulação e site publicado são ambientes diferentes.

Fluxo: local -> pacote com manifesto -> bundle dev -> notebook de preparação da pasta Git -> commit/push pelo notebook (publicar_git, serverless ambiente 5+) -> publicação automática no GitHub Actions após push na main. Consulte docs/entrega-databricks.md. O bundle não cria jobs nem compute; bundle sync envia os arquivos. O notebook precisa de runtime com arquivos de workspace e Git CLI na pasta Git. Upload não comprova push.

## Próxima etapa
Antes de publicar o caderno, ensaie as migrações pendentes (007, 008, 009, 010 e 011) em sequência e a comunicação com destinatários controlados. Consulte o [manual da organização](docs/processos-da-organizacao.md) e a [fila de campanhas](docs/automacoes-e-campanhas.md), desligada por padrão. Veja [homologação](docs/homologacao-logistica-e-comunicados.md). Confira os contatos dos hotéis e os [pontos da van](docs/logistica.md). Cada publicação requer autorização própria.

## Agent Skills (Portáteis)

O projeto inclui **37 skills portáteis** em `.agent-skills/` para uso com **qualquer agente de IA**: OpenCode, Claude Code, Cursor, Windsurf, Codex, etc.

### Setup Rápido
```bash
# Instalar dependências de skills (uma vez)
npm run skills:install

# Sincronizar com OpenCode global (opcional)
npm run skills:sync

# Copiar/atualizar skills locais para .agent-skills/ (para usar em qualquer agente)
npm run skills:copy-to-agent
```

### Skills-Chave Incluídas

| Categoria | Skills |
|-----------|--------|
| **Direção Visual** | `frontend-design`, `design-taste-frontend`, `design-engineering`, `high-end-visual-design`, `stitch-design-taste`, `design-and-refine`, `agentic-design-engineering`, `gpt-taste`, `family-taste` |
| **Tipografia** | `better-typography` |
| **Cor/Paleta** | `better-colors` (OKLCH + Tailwind v4) |
| **Acessibilidade** | `alt-text`, `better-accessibility` (via npm), `web-design-guidelines` (via npm) |
| **Assets (Flores/Texturas)** | `image-to-code`, `unsplash-asset-images`, `aura-asset-images`, `prototype` |
| **Motion/Animação** | `design-motion-principles`, `animation-systems`, `gsap`, `gsap-scrolltrigger-storytelling` |
| **UI Polish** | `better-ui`, `beautiful-shadows`, `css-border-gradient`, `progressive-blur`, `container-lines`, `framed-grid-layout`, `corner-diagonals`, `company-logos` |
| **Testes/Performance** | `playwright`, `optimize-web-animations`, `stitched-full-page-capture` |
| **Deploy/SEO** | `netlify-deploy`, `seo-audit`, `landing-page`, `copywriting` |
| **Utilitários** | `write-a-skill`, `full-output-enforcement`, `redesign-existing-projects` |

### Como Usar
```bash
# Com OpenCode (usa skills globais em ~/.config/opencode/skills/)
opencode

# Com Claude Code (aponta para pasta local)
claude-code --skill-dir ./.agent-skills

# Com Cursor/Windsurf/Codex
# Configure skill directory nas settings da extensão
```

Cada skill tem seu `SKILL.md` com instruções de uso. Veja [.agent-skills/README.md](.agent-skills/README.md) para detalhes completos.
