import assert from 'node:assert/strict';
import { processarLote } from '../backend/api/fila.js';
const job={email:'teste@example.test',label:'Família fictícia',subject:'Aviso',message:'Horário',logistics:true};
for(const scenario of ['accepted','unknown','throw','lost']){
  const calls=[];let sent=0;
  const smtp={async sendMail(data){sent++;assert.equal(data.to.address,job.email);assert.ok(data.text.includes('#logistica'));if(scenario==='throw')throw Error();return {accepted:scenario==='unknown'?[]:[job.email]};}};
  async function fake(p){calls.push(p);if(p.op==='finish'&&scenario==='lost')throw Error('Indisponível');return {job};}
  const task=processarLote(smtp,'https://example.test',fake);
  if(scenario==='lost')await assert.rejects(task);else await task;
  assert.equal(sent,scenario==='accepted'?5:1);
  assert.equal(calls[0].dispatch_id,calls[1].dispatch_id);
  assert.equal(calls[1].status,['throw','unknown'].includes(scenario)?'unknown':'accepted');
}
console.log('Fila OK · somente transporte em memória');
