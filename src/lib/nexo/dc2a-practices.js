import { oficina } from './segunda-ti-dc-practice.js';
export const dc2aPractices = [oficina({id:'r7',titulo:'Fundamento, objetivo ou princípio internacional?',objetivo:'Distribuir anotações de um parecer conforme a função constitucional de cada norma.',fonte:'Constituição Federal, arts. 1º, 3º e 4º',mecanica:'classificar',
destinos:[['base','Fundamento','Base da República.'],['meta','Objetivo','Finalidade constitucional a perseguir.'],['externo','Relações internacionais','Diretriz das relações do Brasil no exterior.']],
exemplo:['Um parecer apresenta três razões constitucionais para iniciativas públicas.',['Cooperar com outros povos para o progresso humano','externo','A cooperação orienta a atuação externa pelo art. 4º, IX.'],['Proteger a cidadania','base','A cidadania integra os fundamentos no art. 1º, II.'],['Promover o desenvolvimento nacional','meta','O desenvolvimento aparece entre os objetivos do art. 3º, II.']],
desafio:['Revise as etiquetas de três anotações para um pronunciamento.',['Reduzir a desigualdade entre regiões','meta','A redução das desigualdades regionais é objetivo do art. 3º, III.'],['Preservar o pluralismo político','base','O pluralismo político é fundamento previsto no art. 1º, V.'],['Dar solução pacífica aos conflitos entre Estados','externo','A solução pacífica de conflitos rege as relações internacionais no art. 4º, VII.']]})];

import { criarAtividades, criarValidador } from './kit-practice-engine.js';
import mapa from '../../data/kits/dc/dc-2a/mapa.json' with { type: 'json' };
import cartoes from '../../data/kits/dc/dc-2a/cartoes.json' with { type: 'json' };
for (const p of dc2aPractices) {
  p.cartoes = cartoes.filter(c => c.no === p.nodeId || c.no.startsWith(p.nodeId + '.')).map(c => c.id);
  for (const modelo of [p.exemplo.modelo, p.treino]) {
    for (const item of modelo.itens) item.cartao = p.cartoes[0];
  }
}
export const dc2aActivities = () => criarAtividades({practices:dc2aPractices,topicId:'dc-2a',subjectId:'dc',kitTitulo:'Princípios fundamentais'});
export const recommendDc2aPractice = criarValidador({topicId:'dc-2a',subjectId:'dc',mapa,cartoes,prefixosFonte:['material/'],rotulo:'Princípios fundamentais'});
