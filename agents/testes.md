# Agente · validação reproduzível

Com dependências do projeto instaladas, na raiz:

```sh
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.app.json
node node_modules/eslint/bin/eslint.js .
node dev/validar-convites-locais.mjs
node node_modules/vite/bin/vite.js build
npm run dev:convites -- --port 8093
```

O último processo permanece ativo até encerrar. Abra `http://127.0.0.1:8093/acesso` com as [contas fictícias](../docs/validacao-local-e-producao.md). Reinicie a prévia para resetar. O teste Node usa uma base pequena própria. A prévia visual não é o mesmo conjunto do teste isolado.

| Cenário manual de regressão | Resultado observável |
|---|---|
| Organização → visão geral, base grande inicial | 61 famílias, 180 pessoas; 58 + 47 + 75 = 180; 35 protocolos |
| `/administracao/convites?situacao=partial` | seis famílias sem protocolo com resposta anterior; seleção → lembrete oferece reconfirmação |
| Alterar uma família com comprovante | protocolo deixa de valer; totais e elegibilidade acompanham |
| Selecionar página e depois todos; filtrar | página de 20 não equivale ao total; revisão indica seleção oculta |
| Mover duas famílias e alterar uma em outra sessão antes de confirmar | 409 sem mover a primeira; atualizar e revisar |
| Mesa privada → divulgada | protocolo preservado; mesa elegível só com divulgação e presença |
| Guia 011 | Verificar mesa e trecho divulgados no PNG, isolamento da impressão, várias páginas e limpeza ao salvar logística. Sem guia com recusa integral ou protocolo invalidado. |
| Pendências 011 | Acesso administrativo, responsável, filtro e prazo, conflito ao editar em duas sessões; convidado sem acesso. |
| Convidado → Meu convite → editar, recusar todos e salvar | emite protocolo com zero presentes; sem van nem lembrete |
| Transporte familiar carro e exceção van só na volta | um passageiro na volta e nenhum na ida; conferir filtro, ponto e público |
| Comunicação sem e-mail e prévia de teste | explicar exclusão, identificar exemplo e manter botão de envio inativo no simulador |

Em 320, 390, 430 e 1280 px confira menu, filtros, rolagem, ficha, teclado, foco ao fechar, prévia e edição. Guarde apenas evidência fictícia. Declare as rotas e cenários realmente exercitados. Chromium emulado não substitui iOS real.

Além da suíte local, use PHP 8.2+ com `php -l` nos arquivos alterados e [ensaio de banco](banco-de-dados.md). SMTP, Google, Asaas e OpenRouter exigem homologações separadas e autorização própria. Entregue sempre: resultado de cada comando, falhas preexistentes, pendências e escopo externo intacto.
