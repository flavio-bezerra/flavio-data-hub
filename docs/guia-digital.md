# Guia da família e central da organização · 011

## Convidados

Em **Meu convite**, abra a família e, abaixo do resumo de uma resposta vigente com pelo menos uma presença, escolha **Meu guia do casamento**. Na reta final e no dia, a home também oferece o atalho para uma única família elegível. A versão pública do guia de orientações não é o documento privado.

Para preparar a cópia, o site consulta novamente a resposta e as viagens divulgadas. Se a resposta mudou, reabra o convite. Em caso de erro não se gera uma cópia incompleta. O cartão reúne família, total de presenças, data e hora, endereço, traje, mesa divulgada e passageiros de viagens divulgadas. Interesse na van gratuita não é reserva. Não há horários definidos pelo casal nesta etapa.

Salve todas as páginas em PNG antes de sair de casa. Em navegadores compatíveis, compartilhe diretamente os arquivos com a família. Para obter um PDF, abra a impressão e selecione a opção de salvar em PDF do dispositivo quando disponível. Desative cabeçalhos e rodapés da impressão. Só a cópia salva funciona offline. Contém nomes: mantenha-a privada e descarte versões antigas. Não encaminhe o acesso de ativação.

Antes do aviso da semana da festa, valide uma família de teste. Se um horário mudar, revise as alocações, divulgue os dados corretos e avise os afetados para **Atualizar guia** e salvar de novo. O site não altera cópias antigas nem envia alertas automaticamente.

## Organização → Pendências

São dois tipos de informação. As tarefas de planejamento são privadas, criadas ou editadas pela administração, com responsável opcional dentre os administradores, prazo opcional (data de Brasília), notas e situação. Há busca e filtros, inclusive de atrasadas. Arquive em vez de apagar. Os recortes operacionais de convidados são calculados a partir do caderno; resolva-os na origem. Não use notas para credenciais ou dados sensíveis.

A gratuidade está decidida. Horários, pontos exatos, capacidade e elegibilidade seguem em aberto. Concluir uma tarefa não divulga horários, não altera o site nem envia mensagens. As viagens são geridas em Hotéis e transporte. Se outra pessoa salvar antes, recarregue, copie suas notas e confira a versão atual antes de editar novamente.

## Instalação e teste

Banco existente em 010: ensaie a [migração 011](../database/011-pendencias-do-evento.sql) com backup prévio. Novo: use apenas o [consolidado](../database/criar-schema-do-evento.sql). Confira o [verificador](../database/verificar-migracoes-producao.sql), a ponte PHP e o [contrato](contratos-api.md). Dados do simulador desaparecem ao reiniciar. Produção, publicação e envios são decisões separadas.

Em ambiente fictício, teste convidado sem acesso à central, dois administradores disputando a edição, conclusão e reabertura. No guia, teste recusa integral e resposta invalidada sem guia, mesa privada, viagem privada, ida e volta distintas, família grande quebrada em páginas e alteração de logística. Confira a impressão isolada, o salvamento e a partilha no Android e no iPhone sem destinatários reais.
