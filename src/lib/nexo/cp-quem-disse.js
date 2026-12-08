// Quem disse o quê · Ciência Política (pedido do Lucas, 08/12/2026).
// Rodadas tese → autor. Cada encaixe reescreve o texto de cartões dos kits de CP e cita o cartão.
// Fail closed: a rodada só aparece se todo cartão citado existir e contiver a âncora literal.
import {validPuzzle} from './association-puzzle.js';
import cp0 from '../../data/kits/cp/cp-0/cartoes.json';
import cp1 from '../../data/kits/cp/cp-1/cartoes.json';
import cp3 from '../../data/kits/cp/cp-3/cartoes.json';
import cp4 from '../../data/kits/cp/cp-4/cartoes.json';
import cp6 from '../../data/kits/cp/cp-6/cartoes.json';
import cp9 from '../../data/kits/cp/cp-9/cartoes.json';
import cp10 from '../../data/kits/cp/cp-10/cartoes.json';

// slot: [peça (autor), tese, cartão, âncora literal, [[cartão extra, âncora], ...]]
const AUTHORS = {
  aristoteles:'Aristóteles', maquiavel:'Maquiavel', bodin:'Jean Bodin', montesquieu:'Montesquieu',
  hobbes:'Thomas Hobbes', locke:'John Locke', rousseau:'Rousseau', madison:'James Madison',
  constant:'Benjamin Constant', tocqueville:'Tocqueville', mill:'John Stuart Mill', burke:'Edmund Burke',
  marx:'Karl Marx', weber:'Max Weber', bobbio:'Norberto Bobbio', arendt:'Hannah Arendt',
  tilly:'Charles Tilly', elias:'Norbert Elias', panderson:'Perry Anderson', banderson:'Benedict Anderson',
  schumpeter:'Joseph Schumpeter', dahl:'Robert Dahl', wrightmills:'C. Wright Mills', habermas:'Jürgen Habermas',
  lijphart:'Arend Lijphart', linz:'Juan Linz', odonnell:"Guillermo O'Donnell", huntington:'Samuel Huntington',
  pitkin:'Hanna Pitkin', manin:'Bernard Manin', downs:'Anthony Downs', sartori:'Giovanni Sartori',
  michels:'Robert Michels', lipset:'Lipset e Rokkan', duverger:'Maurice Duverger', kirchheimer:'Otto Kirchheimer',
  panebianco:'Angelo Panebianco', katzmair:'Katz e Mair', abranches:'Sérgio Abranches', nunesleal:'Vítor Nunes Leal',
  faoro:'Raymundo Faoro', vianna:'Oliveira Vianna',
};
const ROUNDS = [
 {id:'formas',extra:'hobbes',titulo:'Formas de governo e soberania',contraste:'Classificar governos (Aristóteles, Montesquieu) não é o mesmo que fundar o poder (Maquiavel, Bodin).',
  slots:[
   ['aristoteles','Formas puras (monarquia, aristocracia, politeia) visam o bem comum; tirania, oligarquia e democracia, o interesse próprio','cp-1-c02','Puras (bem comum): monarquia, aristocracia e politeia'],
   ['montesquieu','Cada governo tem natureza (quem governa) e princípio: virtude na república, honra na monarquia, medo no despotismo','cp-1-c03-b','Monarquia: honra'],
   ['maquiavel','Os interesses do Estado ficam acima dos individuais: razão de Estado','cp-e01-c19','Razão de Estado'],
   ['bodin','A soberania é una e indivisível, permanente e absoluta','cp-e01-c23','una e indivisível, permanente e absoluta'],
  ]},
 {id:'contrato',extra:'montesquieu',titulo:'Contrato e controle do poder',contraste:'Poder absoluto (Hobbes), limitado (Locke), da vontade geral (Rousseau) e controlado por contrapesos (Madison).',
  slots:[
   ['hobbes','Estado de natureza é guerra de todos contra todos; renuncia-se à liberdade natural em troca de proteção','cp-e01-c31','Guerra de todos contra todos',[['cp-e00-c144','Proteção do Estado']]],
   ['locke','Vida, liberdade e propriedade são inalienáveis; diante de governo que não os protege, há direito de resistir','cp-e01-c41','Direito de resistir',[['cp-e01-c40','Vida']]],
   ['rousseau','A vontade geral expressa a soberania do povo, que se exerce por participação direta','cp-e01-c46','Vontade geral',[['cp-e01-c47','Participação direta dos cidadãos']]],
   ['madison','Quem governa são semelhantes, não anjos: o poder precisa de freios e contrapesos','cp-e03-c28','Por seus semelhantes',[['cp-e00-c156','Checks and balances']]],
  ]},
 {id:'liberdade',extra:'rousseau',titulo:'Liberdade, maioria e partidos',contraste:'Liberdade dos modernos (Constant), tirania da maioria (Tocqueville), limite ao prejuízo a outros (Mill) e partido unido por princípio (Burke).',
  slots:[
   ['constant','Liberdade dos antigos é soberania coletiva em praça pública; a dos modernos, proteção do indivíduo e representação','cp-1-c05','Liberdade dos modernos'],
   ['tocqueville','O grupo majoritário pode usar seu predomínio contra os menores: tirania da maioria','cp-1-c26','Tirania da maioria'],
   ['mill','Só se admite restringir uma conduta para prevenir prejuízo a outras pessoas','cp-1-c25','prevenir prejuízo a outras pessoas',[]],
   ['burke','Partido é grupo unido por um princípio com o qual todos concordam, para promover o interesse nacional','cp-6-c02','promover o interesse nacional'],
  ]},
 {id:'estado',extra:'hobbes',titulo:'O que é o Estado',contraste:'Classe (Marx) × instituição legítima (Weber) × definição ampliada (Bobbio) × poder como ação conjunta (Arendt).',
  slots:[
   ['marx','O Estado é instrumento da burguesia e se extingue com o comunismo','cp-e01-c50','Burguesia',[['cp-e01-c58','Extingue-se gradualmente']]],
   ['weber','O Estado reivindica, num território, o monopólio da violência física legítima','cp-e00-c84','Determinado território'],
   ['bobbio','Soberania e legitimidade se somam a povo, território e governo na definição de Estado','cp-e01-c105','Soberania'],
   ['arendt','Poder é a capacidade de agir em conjunto','cp-e00-c71','Capacidade de agir em conjunto'],
  ]},
 {id:'formacao',extra:'marx',titulo:'Como o Estado se formou',contraste:'Guerra e impostos, autocontrole, absolutismo feudal e comunidade imaginada: dois Anderson diferentes.',
  slots:[
   ['tilly','Preparar a guerra exigiu impostos; França e Inglaterra seguiram a coerção capitalizada','cp-9-c143','Coerção capitalizada',[['cp-9-c142','Impostos']]],
   ['elias','O monopólio da tributação se soma ao da força, e a pacificação interna aumenta o autocontrole','cp-9-c144','O da tributação',[['cp-9-c145','Aumento do autocontrole']]],
   ['panderson','O absolutismo reorganizou a dominação feudal e manteve a nobreza no poder','cp-9-c146','A dominação feudal',[['cp-9-c147','A nobreza feudal']]],
   ['banderson','Impressos em línguas vernáculas permitem a desconhecidos imaginar a mesma comunidade política','cp-9-c153','Impressos em línguas vernáculas'],
   ['weber','Outras associações só usam a força física com permissão do Estado','cp-9-c123','Com permissão do Estado'],
  ]},
 {id:'democracia',extra:'lijphart',titulo:'Democracia: elites, poliarquia e diálogo',contraste:'Método de elites (Schumpeter) × elite governante (Wright Mills) × poliarquia (Dahl) × comunicação (Habermas) × visibilidade (Bobbio).',
  slots:[
   ['schumpeter','Democracia é método em que elites disputam o poder de decidir pela luta competitiva por votos','cp-1-c07-a','luta competitiva pelos votos'],
   ['dahl','Mede-se a democratização por dois eixos: contestação pública e inclusividade','cp-1-c09','Contestação pública'],
   ['wrightmills','Autor de referência do elitismo: poder concentrado numa elite governante','cp-e00-c104','elite governante'],
   ['habermas','Ética do agir comunicativo: comunicação livre de violência e coação','cp-e02-c145','Ética do agir comunicativo',[['cp-e02-c146','Comunicação livre de violência e coação']]],
   ['bobbio','Democracia é o governo do poder visível, contra o segredo das autocracias','cp-1-c22-b','governo do poder visível'],
  ]},
 {id:'regimes',extra:'dahl',titulo:'Regimes, transições e modelos',contraste:'Totalitarismo (Arendt) × autoritarismo (Linz); terceira onda (Huntington); democracia delegativa (O’Donnell); majoritário × consensual (Lijphart).',
  slots:[
   ['arendt','O totalitarismo combina ideologia e terror apoiados em movimentos de massas','cp-1-c16-a','ideologia e terror'],
   ['linz','O autoritarismo tem pluralismo limitado e mentalidades genéricas, sem ideologia elaborada','cp-1-c17-a','pluralismo político limitado'],
   ['huntington','A terceira onda de democratização começou em 1974, com a Revolução dos Cravos','cp-1-c20-a','Revolução dos Cravos'],
   ['odonnell','Na democracia delegativa, o presidente eleito governa como entende, com fraca accountability horizontal','cp-1-c18','fraca accountability horizontal'],
   ['lijphart','O modelo majoritário concentra o poder na maioria; o consensual o partilha e dispersa','cp-1-c12','Consensual'],
  ]},
 {id:'representacao',extra:'burke',titulo:'Representação',contraste:'Dimensões (Pitkin), fases históricas (Manin), soberania irrepresentável (Rousseau) e controle dos eleitos (O’Donnell).',
  slots:[
   ['pitkin','A representação tem dimensões formalística, descritiva, simbólica e substantiva','cp-3-c14','Simbólica',[['cp-3-c09','Formalística'],['cp-e04-c08','Descritiva'],['cp-3-c11','Substantiva']]],
   ['manin','O governo representativo passou do parlamentarismo à democracia de partido e à democracia de público','cp-3-c21','Democracia de público'],
   ['rousseau','A soberania é irrepresentável: a vontade do povo não pode ser substituída pela de um representante','cp-9-c126','irrepresentabilidade da soberania'],
   ['odonnell','A representação é efetiva quando há mecanismos para controlar, fiscalizar e responsabilizar os eleitos','cp-e04-c116','fiscalizar'],
  ]},
 {id:'partidos',extra:'duverger',titulo:'O que é um partido',contraste:'Equipe eleitoral (Downs), poder dos líderes (Weber), definição mínima (Sartori), oligarquia (Michels), clivagens (Lipset e Rokkan).',
  slots:[
   ['downs','Partido é a equipe que busca controlar o governo pela vitória em eleições','cp-6-c01','Anthony Downs'],
   ['weber','O partido busca poder para seus líderes, dentro de uma organização','cp-6-c03','Para seus líderes'],
   ['sartori','Definição mínima: rótulo oficial, apresentação em eleições e capacidade de levar candidatos a cargos','cp-6-c04','Rótulo oficial'],
   ['michels','Lei de ferro da oligarquia','cp-6-c18','lei de ferro da oligarquia'],
   ['lipset','Quatro clivagens: centro × periferia, Estado × Igreja, campo × cidade, capital × trabalho','cp-6-c20','Capital × trabalho'],
  ]},
 {id:'modelos',extra:'michels',titulo:'Modelos e sistemas partidários',contraste:'Quadros e massa (Duverger), pega-tudo (Kirchheimer, 1966), profissional-eleitoral (Panebianco), cartel (Katz e Mair, 1995) e a tipologia de Sartori.',
  slots:[
   ['duverger','Partido de quadros tem base no comitê; o de massa, na seção','cp-6-c09','O comitê',[['cp-6-c09','Massa = Seção']]],
   ['kirchheimer','Partido pega-tudo (catch-all), 1966','cp-6-c12','1966'],
   ['panebianco','Partido profissional-eleitoral, oposto ao burocrático de massa','cp-6-c14','burocrático de massa'],
   ['katzmair','Partido cartel, 1995','cp-6-c16','1995'],
   ['sartori','Sistemas partidários classificados pelo número de partidos relevantes e pela distância ideológica','cp-6-c22','Distância ideológica'],
  ]},
 {id:'brasil',extra:'huntington',titulo:'Pensamento político brasileiro',contraste:'Coalizão (Abranches), coronelismo (Nunes Leal), estamento (Faoro), Estado forte (Vianna), rigidez presidencial (Linz) e autoritarismo burocrático (O’Donnell).',
  slots:[
   ['abranches','Cunhou a expressão presidencialismo de coalizão (1988)','cp-e03-c54','presidencialismo de coalizão'],
   ['nunesleal','Coronelismo, enxada e voto (1948): o coronelismo liga o poder local ao governo','cp-e05-c28','Coronelismo, enxada e voto'],
   ['faoro','Estamento burocrático: grupo de status que vive do Estado','cp-10-c51','Estamento burocrático'],
   ['vianna','Estado forte, contra o idealismo constitucional','cp-10-c54','Estado forte'],
   ['linz','Rigidez do presidencialismo em crises','cp-e03-c55','rigidez do presidencialismo'],
   ['odonnell','Autoritarismo burocrático, no quadro sobre o regime militar brasileiro','cp-10-c79','Autoritarismo burocrático'],
  ]},
];

const KIT_BY_FILE=[['cp-0',cp0],['cp-1',cp1],['cp-3',cp3],['cp-4',cp4],['cp-6',cp6],['cp-9',cp9],['cp-10',cp10]];

export function indexCards(kits=KIT_BY_FILE){
  const map=new Map();
  for(const [topic,cards] of kits)for(const card of cards||[])map.set(card.id,{...card,topic});
  return map;
}
const cardText=card=>[card.pergunta,...(card.resposta||[]),card.explicacao||''].join(' ');

export function buildQuemDisse(cards=indexCards()){
  const rounds=[],skipped=[];
  for(const round of ROUNDS){
    const refs=[];
    const ok=round.slots.every(([,, cardId,anchor,extra=[]])=>[[cardId,anchor],...extra].every(([id,a])=>{
      const card=cards.get(id);
      if(!card||!cardText(card).includes(a))return false;
      if(!refs.some(r=>r.id===id))refs.push({id,topic:card.topic,pergunta:card.pergunta,resposta:card.resposta,fonte:card.fonte});
      return true;
    }));
    const pieceIds=[...round.slots.map(s=>s[0]),...(round.extra?[round.extra]:[])];
    const puzzle={
      id:'cp-quem-disse-'+round.id,layout:'matrix',
      instruction:'Encaixe cada autor na tese que ele sustenta.'+(round.extra?' Sobra uma peça.':''),
      pieces:pieceIds.map(id=>({id,label:AUTHORS[id]})),
      slots:round.slots.map(([author,label,cardId],i)=>{
        const card=cards.get(cardId);
        return {id:'t'+(i+1),label,expected:author,
          explanation:AUTHORS[author]+'. Cartão '+cardId+(card?' ('+card.topic.toUpperCase()+')':'')+(card?': '+card.pergunta+' → '+(card.resposta||[]).join('; '):'')};
      }),
    };
    if(ok&&validPuzzle(puzzle))rounds.push({id:round.id,titulo:round.titulo,contraste:round.contraste,puzzle,refs});
    else skipped.push(round.id);
  }
  return {rounds,skipped};
}

export const QUEM_DISSE_AUTHORS=AUTHORS;
export const QUEM_DISSE_ROUNDS=ROUNDS;
