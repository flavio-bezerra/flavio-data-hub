# Página inicial e Meu convite · versão 010

## Trocar a fase

Em **Organização → Configurações → Fase do casamento**, selecione uma opção e confira o destaque e os atalhos da prévia pública, que não são clicáveis. Cancele para manter a fase ou confirme para aplicar nas próximas aberturas da página. A mudança é manual, inclusive na virada do dia. Para desfazer, selecione a fase anterior e confirme. Se outra pessoa mudou a configuração, recarregue a fase e confira novamente. O controle do prazo é separado.

| Fase | Destaque |
|---|---|
| Save the date (inicial) | Como chegar, arquivo de calendário e traje abaixo da pintura |
| Convites abertos | Acesso, localização e calendário |
| Planejamento | Hospedagem, intenção de van e convite |
| Reta final | Guia, trajeto e convite |
| Dia do casamento | Horário e acesso ao mapa antes da pintura; mesa e van somente quando disponíveis para uma única família autorizada |
| Pós-casamento | Agradecimento antes da pintura, acesso às fotografias atuais e ao convite |

**Atenção:** a fase não abre nem fecha o RSVP, não publica mesa ou embarque e não envia mensagens. Em 10/10/2027, confira a fase e o prazo separadamente; retire “É hoje” após a festa. Uma recusa com comprovante vale como resposta. Os indicadores são famílias cadastradas, vinculadas, vinculadas sem resposta vigente e com resposta vigente, não visitas, entregas ou pessoas. Não há rastreamento individual de cliques.

## Link privado

Abrir o link válido em formato `#codigo=` leva às boas-vindas. O cliente retira o fragmento e preserva a referência temporária na memória da aplicação por até 30 minutos. “Conhecer a festa” e o retorno por “Meu convite” usam a mesma aba; recarregar, sair, fechar ou trocar de navegador pode exigir reabrir a mensagem original. A retomada de cadastro após verificação de e-mail é outro mecanismo, descrito em [jornada](jornada-do-convidado.md). A ativação pelo responsável é explícita e não confirma presença. Só o servidor valida vínculo e vigência. Se um código for substituído, use a última mensagem. Ajuda em `/privacidade` ou com o remetente.

## Instalação e conferência

Para banco existente até 009, após backup e ensaio, usar [010](../database/010-fases-do-casamento.sql) uma vez. Em instalação nova usar apenas o [consolidado](../database/criar-schema-do-evento.sql). Conferir [verificador](../database/verificar-migracoes-producao.sql) e a ponte. `event_settings.site_phase` começa em `save_date`; `phase_revision` em 0. O registro de auditoria usa `site_phase_` seguido da fase. A home consulta `public_deadline`; sem resposta usa navegação padrão e prazo neutro. Conferir contratos em [API](contratos-api.md).

O build Vite inclui somente as categorias de publicação em `vite.config.ts`. Os originais continuam no disco. Trate o servidor de desenvolvimento como privado. Confira se o FTP deixou arquivos antigos no destino e valide as diretivas Apache em homologação. Confira a imagem pública `/rebranding/compartilhamento.png` e o cache da prévia no WhatsApp. Não compartilhe um link privado com validadores de metadados.

## Antes de distribuir

Verifique a caixa de contato, a entrada do espaço em Maps e Waze, os dados dos hotéis, o texto pessoal do casal e eventuais fotos adicionais. Sem `coordenadasEntrada` em `conteudo.ts`, o Waze apenas pesquisa o endereço. Use celulares reais, inclusive navegador interno do WhatsApp, com família fictícia: sair da abertura para a festa, retornar, entrar e ativar, responder depois, conferir resumo e comprovante, corrigir logística e testar horário de embarque publicado. Teste também prazo encerrado, outra família, recusa integral, convite trocado e acesso por teclado. Homologar serviços e revisar publicação separadamente.
