# Arquitetura e limites

```mermaid
flowchart TD
 UI[React e Vite] -->|modo convites-local| S[Simulador em memória]
 UI -->|site implantado| G[Entradas públicas PHP na HostGator]
 G --> N[API Node na Vercel]
 N -->|operações privadas| P[Ponte PHP e regras de domínio]
 P --> D[(MySQL do ambiente)]
 N -->|somente após aprovação| M[SMTP]
```

O desenho cobre o caminho de convites; pagamentos e IA têm contratos próprios. A interface pública e a área autenticada usam a mesma SPA e rotas diferentes. `LayoutDaOrganizacao` monta o caderno apenas para conta administrativa e reinicia seu estado quando muda a sessão. `caderno.ts` valida a fotografia e deriva contagens; o React não é a autoridade de permissão. Ficha e operações de escrita consultam o servidor.

`public/api/` recebe o navegador; `backend/api/convites.js` verifica a entrada, sessão e limite de uso, separa e-mails das demais ações e encaminha o domínio. `server/ponte/operacoes.php` despacha as ações. Cada função de domínio valida administração ou vínculo antes de ler ou escrever. O PHP executa transações; o Node interage com o SMTP fora delas. A fronteira deixa uma janela de resultado incerto, tratada em [comunicação](comunicacao.md).

## O que pode divergir

O Vite local substitui o caminho de rede por `dev/convites-locais.mjs`. O modo local valida UX e contrato simulado, não PDO, sessão real, entrega ou cobrança. No deploy, o workflow da HostGator e a Vercel têm ciclos independentes; schema novo é diferente de migração incremental. Consulte [decisões](decisoes-de-arquitetura.md), [contratos](contratos-api.md) e [modelo de dados](modelo-de-dados.md).
