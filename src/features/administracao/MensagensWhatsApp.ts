import { casamento } from '../casamento/conteudo';

export const conviteInicial=`Oi, {nome}! 🤍

Vamos nos casar no dia ${casamento.data}, em ${casamento.cidade}, e queremos muito celebrar com vocês!

Este é o link privado da sua família:
{link}

Uma pessoa pode ativar o convite usando Google ou e-mail e responder por todos. A presença pode ser confirmada mais tarde. Por favor, não encaminhe o link.

Com carinho,
Victória & Flávio`;

export function personalizar(texto:string,nome:string,familia:string,link:string){
  return texto.replace(/\{(nome|familia|link)\}/g,(_,campo:string)=>campo==='nome'?nome:campo==='familia'?familia:link);
}
export function baixarCsv(nome:string,linhas:string[][]){
  const csv=linhas.map(l=>l.map(v=>'"'+v.replace(/"/g,'""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  a.download=nome+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
export const cabecalhoRetorno=['id_lote','id_convite','resultado','data_hora'];
export const assuntos:Record<string,string>={invite:'Convite inicial',pending:'Presença pendente',hotels:'Hotéis',lodging:'Hospedagem',transport:'Transporte',van_details:'Detalhes da van',boarding:'Embarque',confirmed:'Confirmados',attended:'Agradecimento'};
