import { z } from 'zod';
import { casamento } from './conteudo';

export const faseDoSite = z.enum(['save_date','invitations','planning','final','today','thanks']);
export type Fase = z.infer<typeof faseDoSite>;
export const fases = {
  save_date: { nome: 'Save the date', destaque: '' },
  invitations: { nome: 'Convites abertos', destaque: 'Já recebeu o convite da família?' },
  planning: { nome: 'Planejamento', destaque: 'Vamos combinar a chegada?' },
  final: { nome: 'Reta final', destaque: 'Falta pouco! Confira os detalhes da festa.' },
  today: { nome: 'Dia do casamento', destaque: `É hoje! Às ${casamento.horario} · ${casamento.local}` },
  thanks: { nome: 'Pós-casamento', destaque: 'Obrigado por fazerem parte da nossa história!' },
} satisfies Record<Fase,{nome:string;destaque:string}>;
