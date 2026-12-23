# Ciclo de vida do convite

A versão 008 acrescenta a [retomada de cadastro pelo link](jornada-do-convidado.md) e eventos na [fila](automacoes-e-campanhas.md). A conta verificada precisa ativar o convite explicitamente; presença é uma decisão posterior.

Trate vínculo, comunicação e resposta como eixos independentes. Ser administrador não substitui a vinculação em Meu convite. O servidor decide autorização e vigência.

```mermaid
flowchart TD
 A[Cadastro sem vínculo] -->|Ação explícita com convite válido| B[Vinculado]
 B -->|Respostas de todos e revisão| C{Protocolo emitido}
 C -->|Algum sim| D[Presença confirmada]
 C -->|Todos não| E[Recusa concluída]
 D -->|Mudança administrativa de composição| F[Sem protocolo vigente]
 E -->|Mudança administrativa de composição| F
 F -->|Nova resposta dentro do prazo| C
```

| Ação | Efeito | O que verificar |
|---|---|---|
| Gerar novo acesso antes do vínculo | invalida o código anterior | link e código novos representam o mesmo convite |
| Abrir link e entrar | continua faltando aceitar o vínculo | não atribuir o grupo ao abrir a URL |
| Confirmar ou substituir resposta | atualizar integrantes e protocolo de forma atômica | nome completo, revisão por pessoa e responsável atual; recusa total também recebe protocolo |
| Abrir edição | reler ficha e comparar protocolo e prazo | resposta anterior vale até salvar; diante de divergência, recarregar dados |
| Alterar nome pela organização, incluir ou remover pessoa | retirar validade do comprovante | não contar os valores antigos no painel, logística ou modelo de mesa |
| Transferir responsável | retirar acesso anterior e comprovante, limpar contatos/preferências e ocultar mesa | conferir novo vínculo e visibilidade na conta anterior e na nova |
| Registrar contato, atribuir mesa, mudar hotel ou van | manter protocolo | logística requer presença confirmada; contato não muda o RSVP |
| Atingir o prazo | impedir edição do RSVP; manter consulta e logística cabível | testar imediatamente antes, no instante e depois; data nula representa ausência de limite |

A tela pública consulta `public_deadline`. A configuração usa horário de São Paulo e o transporte da data nas leituras usa UTC. Se o prazo não estiver disponível, a home mostra orientação neutra. Teste a operação final no servidor mesmo se a tela ficou aberta durante a virada do prazo.
