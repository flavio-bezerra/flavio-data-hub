export function tarefasLocais(contas, falha) {
  const tasks = [
    'Definir o custeio das vans pelo casal', 'Confirmar horários, pontos de encontro e lotação das vans',
    'Definir quem poderá usar as vans', 'Validar a entrada do espaço no mapa',
    'Definir orientações sobre crianças e acompanhantes', 'Confirmar o horário de encerramento',
    'Conferir links de reserva dos dois hotéis', 'Conferir o guia antes de avisar as famílias', 'Organizar o álbum após a festa',
  ].map((title,i)=>({title,id:i+1,state:i?'open':'done',owner_id:null,due_on:null,notes:'',revision:0}));
  return ({op='list',id,title,owner_id,due_on,state,notes,revision})=>{
    const admins=[...contas.values()].filter(a=>a.administrator).map(({id,name})=>({id,name}));
    if(op==='list')return {tasks,admins};
    if(!['create','update'].includes(op)||typeof title!=='string'||!title.trim()||[...title].length>120||typeof notes!=='string'||[...notes].length>1000||
      !['open','doing','done','archived'].includes(state)||(owner_id!==null&&!admins.some(a=>a.id===owner_id))||
      (due_on!==null&&(typeof due_on!=='string'||!/^\d{4}-\d\d-\d\d$/.test(due_on)||due_on<'1000-01-01'||!Number.isFinite(Date.parse(due_on))||new Date(due_on).toISOString().slice(0,10)!==due_on))||
      (op==='update'&&(!Number.isInteger(id)||id<1||!Number.isInteger(revision)||revision<0)))throw falha(422,'Revise os dados da tarefa.');
    const fields={title:title.trim(),owner_id,due_on,state,notes:notes.trim()};
    if(op==='create'){tasks.push({...fields,id:tasks.length+1,revision:0});return {id:tasks.length};}
    const task=tasks.find(t=>t.id===id);
    if(!task||task.revision!==revision)throw falha(409,'A tarefa mudou. Recarregue a lista e compare antes de editar novamente.');
    Object.assign(task,fields,{revision:revision+1});return {id};
  };
}
