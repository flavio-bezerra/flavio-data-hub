# Agente · schema e migrações

## Distinguir os caminhos

**Instalação nova:** `database/criar-schema-do-evento.sql` descreve a estrutura final. **Banco existente:** compare `database/verificar-migracoes-producao.sql` e `estadoDoSchemaDoEvento` em `server/ponte/garantir-schema.php`. `CREATE TABLE IF NOT EXISTS` não acrescenta colunas a tabelas existentes. Atualizar só o frontend ou o arquivo de criação não conclui o upgrade.

## Mudança da 008

Depois de validar a 007, ensaie `database/008-jornada-e-campanhas.sql` em uma base anterior isolada. Confira as sete tabelas descritas no [modelo](../docs/modelo-de-dados.md). Mantenha a ponte completa coordenada com o schema consolidado e o verificador. Condicione envio a revisão da fila, agendador autorizado e homologação; valide rollback de operações e preserve a base anterior para recuperação. DDL não é uma transação reversível.

## Mudança da 007

1. Confirme a versão do mecanismo, modo SQL, ambiente e sequência real. Exija aprovação própria para qualquer acesso operacional ou alteração externa. Use cópia descartável com dados fictícios e esquema até 006 para o ensaio. Confira se `guests` já tem os dois campos e se `family_communications` já existe. Em instalação parcial, reconcilie o que falta antes de planejar a execução.
2. Valide `database/007-acompanhamento-e-comunicacao.sql` uma vez na base anterior. Em outra base vazia valide o consolidado. Compare colunas, índices, chaves e valores padrão. Não reaplique o incremental sobre a instalação nova. Teste também que registros anteriores ficam com viagens nulas e sem histórico inventado.
3. Confira `admin_roster`, `admin_detail`, leitura privada, conflito no segundo item de um lote, logística com exceção, registro/desfazer WhatsApp, reserva e finalização do envio simulado. Teste sessão de outra família sem acesso e prazo encerrado.
4. Para implantação futura, exija backup com restauração verificada, janela de manutenção e sequência coordenada com a publicação. DDL pode efetuar commit implícito. Em falha, suspenda escritas e envios, preserve o diagnóstico e reconcilie o estado antes de retomar. Prefira reverter código compatível mantendo dados; restauração é decisão separada do operador.

Na próxima alteração, escolha o próximo número livre, alinhe incremental, consolidado, verificador e contrato e descreva o impacto no [modelo](../docs/modelo-de-dados.md).
