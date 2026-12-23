import { casamento } from '../casamento/conteudo';

export default function SalvarData({curto=false}:{curto?:boolean}={}){
  const inicio=new Date(casamento.dataIso).toISOString().replace(/[-:]/g,'').replace('.000','');
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
  const local=`${casamento.local} · ${casamento.endereco} · ${casamento.cidade}`.replace(/,/g, '\\,').replace(' · Jardim','\r\n  · Jardim');
  const titulo=`Casamento de ${casamento.nomes}`;
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//VF//Casamento//PT','BEGIN:VEVENT','UID:cerimonia-2027@casamento-flavio-victoria.com.br','DTSTAMP:'+stamp,'DTSTART:'+inicio,'SUMMARY:'+titulo,'LOCATION:'+local,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  return <a className="inline-flex min-h-11 items-center underline" download="casamento.ics" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`}>{curto?'Salvar a data':'Salvar a data no calendário (.ics)'}</a>;
}
