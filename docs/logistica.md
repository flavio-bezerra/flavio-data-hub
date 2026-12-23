# Hospedagem, van e mesas

O casal custeia a ida e a volta entre os dois hotéis e a festa. Não publique horários até a definição das viagens. Valide quem poderá usar, capacidade e pontos exatos. Após divulgação, oriente a família a salvar o [guia atualizado](guia-digital.md).

A preferência coletada abaixo continua opcional e não reserva lugar. A partir da versão 008 existe uma [operação separada de viagens e recepção](operacao-do-casamento.md); apenas alocação em viagem divulgada aparece como vaga confirmada.

## O que a família informa

Após emitir comprovante com pelo menos um sim, a família pode preencher preferências opcionais, inclusive depois do prazo de presença. Hospedagem é familiar: `yes`, `no`, `undecided`. Nome livre se o hotel ainda não está na lista. Os dois hotéis indicados são conteúdo editorial em `src/features/casamento/conteudo.ts`. Mantenha os identificadores estáveis: `hotel1` = Spinn Mairiporã e `hotel2` = Graal Inn Mairiporã. Isso não determina a ordem de passagem das vans. O endereço de cada hotel não substitui a indicação exata do embarque. Alterar a ordem depois da coleta exige reconciliação dos dados.

O modo da pessoa é `arrival_override ?? arrival_mode`. Para cada passageiro de van, salve trecho `out` (ida), `back` (volta), `both` ou nulo, e ponto `hotel1`, `hotel2` ou nulo. O mesmo ponto vale para os dois sentidos. Ponto e hotel de hospedagem são independentes. O passageiro que vai e volta conta uma vez entre interessados e uma em cada sentido. Não some as colunas de trechos para dimensionar pessoas únicas.

Exemplo: três pessoas confirmadas, família de carro, Ana de van só na volta no segundo hotel. O painel soma duas pessoas de carro, um interesse de van, zero idas e uma volta no segundo hotel. Um familiar recusado nunca ocupa lugar. Salvar logística substitui o conjunto de exceções e viagens; envie o conjunto completo. Interesse não é reserva nem confirmação de embarque.

## O que a organização decide

A mesa pertence à família inteira. Atribua um número de 1 a 999 ou deixe em branco para retirar. `table_visible` determina divulgação por família: a mesma mesa pode estar divulgada para algumas e privada para outras. Alterar mesa ou visibilidade preserva o comprovante e não dispara aviso. A capacidade digitada é apenas uma simulação na tela; use a quantidade contratada quando conhecida.

Na alteração em lote, compare número e visibilidade anteriores de cada família. Se alguma mudou, reverta o lote e refaça a revisão. Ao orientar a IA sobre embarque, use só informações editoriais aprovadas; o cadastro de intenções não é catálogo público.
