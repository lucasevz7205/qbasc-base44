// Práticas visuais NEXO do LG 3.5 (grupos vocálicos, estrutura e formação de palavras, relações de
// forma e de sentido). Uma prática por Tópico direto do Núcleo (r1 a r6), com citações restritas
// aos cartões do próprio Tópico.
// Fonte: kit KIT-ARR-LG-3.5-grupos-vocalicos-e-estrutura-e-formacao-2026-12-03 da Central (mapa e
// cartões revisados). `lg35-fonte.json` guarda só o esqueleto do mapa e a fonte de cada cartão; o
// kit completo entra em src/data/kits pela importação, que é outra etapa.
// Campos que só a figura lê (anatomy/lg35-bench.mjs): `figura`, `vistas`, `par`, `partes`, `foco`
// e `revela` nos itens; `sinal`, `curto` e `molde` nos destinos. `revela` só aparece depois de conferir.
import fonte from './lg35-fonte.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador, exemplosDa, treinosDa } from './kit-practice-engine.js';

export const LG35_TOPIC_ID = 'lg-3-5';
export const LG35_SOURCE_PREFIXES = Object.freeze(['Etapa 12 · Cap. 3.5']);
const KIT_TITULO = 'LG 3.5 · A palavra: grupos vocálicos, estrutura, formação e relações';

const d = (value, label, desc, extra = {}) => ({ value, label, desc, ...extra });
const it = (id, label, expected, cartao, why, extra = {}) => ({ id, label, expected, cartao, why, ...extra });
const c = n => 'lg-3-5-c' + String(n).padStart(2, '0');

// Exemplos e casos acrescentados em 2026-12-04 a pedido do Lucas: criados pelo tutor, e não tirados
// de prova real. Cada um leva `origem`, que a prática mostra junto do caso.
const INEDITO = 'inédito Claude';

function pratica(p) {
  const modelos = [...exemplosDa(p).map(exemplo => exemplo.modelo), ...treinosDa(p)];
  const usados = new Set(modelos.flatMap(cartoesDoModelo));
  return Object.freeze({ ...p, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- r1 · Grupos vocálicos ----------
const ENCONTROS = [
  d('dit', 'Ditongo', 'Vogal e semivogal na mesma sílaba, num só impulso de voz.'),
  d('tri', 'Tritongo', 'Semivogal, vogal e semivogal na mesma sílaba.'),
  d('hia', 'Hiato', 'Duas vogais em sílabas diferentes.'),
];
// A figura corta a palavra em sílabas como a decisão manda: juntas (ditongo, tritongo) ou separadas (hiato).
const silabas = (juntas, separadas) => ({ dit: juntas, tri: juntas, hia: separadas });

const r1 = pratica({
  nodeId: 'r1',
  title: 'Grupos vocálicos (encontros vocálicos)',
  objetivo: 'Classificar o encontro vocálico de uma palavra pela pronúncia e prever a divisão silábica que resulta.',
  exemplo: {
    caso: 'Três palavras de escrita parecida vão à régua de sílabas: «pais», «país» e «quais».',
    modelo: {
      mecanica: 'classificar',
      categorias: ENCONTROS,
      itens: [
        it('pais', 'pais', 'dit', c(3), 'Em «pais», a e i saem juntos, num só impulso: uma sílaba.', { vistas: silabas('pais', 'pa-is') }),
        it('pais2', 'país', 'hia', c(5), 'Em «país», a e i saem separados: pa-ís, duas sílabas. O acento avisa o leitor.', { vistas: silabas('país', 'pa-ís') }),
        it('quais', 'quais', 'tri', c(4), 'Em «quais», o u e o i são semivogais em volta da vogal a, tudo numa sílaba.', { vistas: silabas('quais', 'qu-a-is') }),
      ],
    },
    passos: [
      { titulo: 'pais', acao: 'Leve «pais» à bandeja Ditongo.', resposta: { pais: 'dit' }, efeito: 'A régua mantém «pais» num bloco só.', porque: 'Vogal e semivogal na mesma sílaba formam ditongo, e ditongo não se separa.' },
      { titulo: 'país', acao: 'Leve «país» à bandeja Hiato.', resposta: { pais: 'dit', pais2: 'hia' }, efeito: 'A régua corta «pa-ís» em dois blocos.', porque: 'No hiato, as duas vogais ficam em sílabas diferentes; por isso a palavra se separa ali.' },
      { titulo: 'quais', acao: 'Leve «quais» à bandeja Tritongo.', resposta: { pais: 'dit', pais2: 'hia', quais: 'tri' }, efeito: '«quais» fica inteira num bloco.', porque: 'Semivogal, vogal e semivogal na mesma sílaba formam tritongo, que também não se separa.' },
    ],
    resumo: 'Ditongo e tritongo ficam na mesma sílaba e não se separam; o hiato põe as vogais em sílabas diferentes. A classificação segue a pronúncia, não a escrita.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Cinco palavras chegam à régua de sílabas. Pela pronúncia, leve cada uma à bandeja do seu encontro vocálico; a régua corta a palavra como a sua decisão manda.',
    instrucao: 'Toque numa palavra e depois na bandeja.',
    categorias: ENCONTROS,
    itens: [
      it('reu', 'réu', 'dit', c(3), 'Em «réu», a semivogal u vem depois da vogal e fica na mesma sílaba.', { vistas: silabas('réu', 'ré-u') }),
      it('saguoes', 'saguões', 'tri', c(4), 'Em «saguões», a sílaba final junta semivogal, vogal e semivogal.', { vistas: silabas('sa-guões', 'sa-gu-ões') }),
      it('caatinga', 'caatinga', 'hia', c(5), 'Em «ca-a-tin-ga», as duas vogais a ficam em sílabas diferentes.', { vistas: silabas('caa-tin-ga', 'ca-a-tin-ga') }),
      it('quase', 'quase', 'dit', c(14), 'Em «quase», o u soa e vem antes da vogal, na mesma sílaba: ditongo crescente, e não dígrafo.', { vistas: silabas('qua-se', 'qu-a-se') }),
      it('saida', 'saída', 'hia', [c(5), c(16)], 'Em «sa-í-da», a e i ficam em sílabas diferentes; na divisão silábica, só o hiato se separa.', { vistas: silabas('saí-da', 'sa-í-da') }),
    ],
  },
  exemplosExtras: [
    {
      origem: INEDITO,
      caso: 'Três palavras vão à régua de sílabas para a divisão silábica: «céu», «Uruguai» e «lua».',
      modelo: {
        mecanica: 'classificar',
        categorias: ENCONTROS,
        itens: [
          it('ceu', 'céu', 'dit', c(3), 'Em «céu», a vogal e e a semivogal u saem num só impulso: uma sílaba, que não se separa.', { vistas: silabas('céu', 'cé-u') }),
          it('uruguai', 'Uruguai', 'tri', [c(4), c(17)], 'Em «U-ru-guai», a última sílaba junta semivogal, vogal e semivogal (u-a-i): tritongo, que não se separa.', { vistas: silabas('U-ru-guai', 'U-ru-gu-a-i') }),
          it('lua', 'lua', 'hia', [c(5), c(16)], 'Em «lu-a», u e a ficam em sílabas diferentes: hiato, o único encontro que a divisão silábica separa.', { vistas: silabas('lua', 'lu-a') }),
        ],
      },
      passos: [
        { titulo: 'céu', acao: 'Leve «céu» à bandeja Ditongo.', resposta: { ceu: 'dit' }, efeito: 'A régua mantém «céu» num bloco só.', porque: 'Vogal e semivogal na mesma sílaba formam ditongo; ditongo não se separa.' },
        { titulo: 'Uruguai', acao: 'Leve «Uruguai» à bandeja Tritongo.', resposta: { ceu: 'dit', uruguai: 'tri' }, efeito: 'A régua corta «U-ru-guai» e deixa «guai» inteiro.', porque: 'As sílabas U e ru se separam, mas o tritongo u-a-i fica na mesma sílaba.' },
        { titulo: 'lua', acao: 'Leve «lua» à bandeja Hiato.', resposta: { ceu: 'dit', uruguai: 'tri', lua: 'hia' }, efeito: 'A régua corta «lu-a» em dois blocos.', porque: 'No hiato, cada vogal é núcleo da sua sílaba; por isso a divisão passa entre elas.' },
      ],
      resumo: 'Na divisão silábica, ditongo e tritongo ficam inteiros (cé-u não existe; U-ru-guai mantém «guai»); só o hiato se separa (lu-a).',
    },
    {
      origem: INEDITO,
      caso: 'O ditongo também pode ser nasal. Três palavras vão à régua de sílabas: «mãe», «averiguou» e «moinho».',
      modelo: {
        mecanica: 'classificar',
        categorias: ENCONTROS,
        itens: [
          it('mae', 'mãe', 'dit', [c(3), c(7)], 'Em «mãe», vogal e semivogal saem juntas, com o ar também pelo nariz: ditongo nasal, numa sílaba só.', { vistas: silabas('mãe', 'mã-e') }),
          it('averiguou', 'averiguou', 'tri', c(4), 'Em «a-ve-ri-guou», a última sílaba junta semivogal, vogal e semivogal (u-o-u): tritongo.', { vistas: silabas('a-ve-ri-guou', 'a-ve-ri-gu-o-u') }),
          it('moinho', 'moinho', 'hia', c(5), 'Em «mo-i-nho», o e i ficam em sílabas diferentes: hiato.', { vistas: silabas('moi-nho', 'mo-i-nho') }),
        ],
      },
      passos: [
        { titulo: 'mãe', acao: 'Leve «mãe» à bandeja Ditongo.', resposta: { mae: 'dit' }, efeito: '«mãe» fica num bloco só.', porque: 'Ser nasal não muda o encontro: continua sendo vogal e semivogal na mesma sílaba. A ressonância (oral ou nasal) é outro critério, independente da ordem.' },
        { titulo: 'averiguou', acao: 'Leve «averiguou» à bandeja Tritongo.', resposta: { mae: 'dit', averiguou: 'tri' }, efeito: 'A régua deixa «guou» inteiro no fim.', porque: 'O u depois de g soa aqui; com o o e o u final, forma semivogal, vogal e semivogal na mesma sílaba.' },
        { titulo: 'moinho', acao: 'Leve «moinho» à bandeja Hiato.', resposta: { mae: 'dit', averiguou: 'tri', moinho: 'hia' }, efeito: 'A régua corta «mo-i-nho».', porque: 'O i é núcleo de sílaba própria: as duas vogais ficam separadas.' },
      ],
      resumo: 'Oral ou nasal, o ditongo continua numa sílaba só; o que decide o encontro é quantas vogais e semivogais cabem na mesma sílaba.',
    },
  ],
  treinosExtras: [
    {
      origem: INEDITO,
      mecanica: 'classificar',
      caso: 'Cinco palavras de uma ata vão à régua de sílabas. Pela pronúncia, leve cada uma à bandeja do seu encontro vocálico.',
      instrucao: 'Toque numa palavra e depois na bandeja.',
      categorias: ENCONTROS,
      itens: [
        it('heroi', 'herói', 'dit', c(3), 'Em «he-rói», a vogal o e a semivogal i ficam na mesma sílaba: ditongo (decrescente).', { vistas: silabas('he-rói', 'he-ró-i') }),
        it('agua', 'água', 'dit', [c(9), c(14)], 'Em «á-gua», o u depois de g soa e forma com o a um ditongo crescente, que não oscila com o hiato: á-gua, e não á-gu-a.', { vistas: silabas('á-gua', 'á-gu-a') }),
        it('iguais', 'iguais', 'tri', c(4), 'Em «i-guais», a última sílaba junta semivogal, vogal e semivogal (u-a-i): tritongo.', { vistas: silabas('i-guais', 'i-gu-a-is') }),
        it('coelho', 'coelho', 'hia', c(5), 'Em «co-e-lho», o e e ficam em sílabas diferentes: hiato.', { vistas: silabas('coe-lho', 'co-e-lho') }),
        it('juizes', 'juízes', 'hia', [c(5), c(16)], 'Em «ju-í-zes», u e i ficam em sílabas diferentes; o acento no i avisa o hiato.', { vistas: silabas('juí-zes', 'ju-í-zes') }),
      ],
    },
    {
      origem: INEDITO,
      mecanica: 'classificar',
      caso: 'Um revisor vai partir cinco palavras no fim da linha. Pela pronúncia, leve cada uma à bandeja do seu encontro vocálico.',
      instrucao: 'Toque numa palavra e depois na bandeja.',
      categorias: ENCONTROS,
      itens: [
        it('poeta', 'poeta', 'hia', [c(5), c(16)], 'Em «po-e-ta», o e e ficam em sílabas diferentes: hiato, que pode ser separado.', { vistas: silabas('poe-ta', 'po-e-ta') }),
        it('quaisquer', 'quaisquer', 'tri', c(4), 'Em «quais-quer», a primeira sílaba junta semivogal, vogal e semivogal (u-a-i): tritongo, que não se separa.', { vistas: silabas('quais-quer', 'qu-a-is-quer') }),
        it('muito', 'muito', 'dit', [c(3), c(7)], 'Em «mui-to», vogal e semivogal ficam na mesma sílaba: ditongo, nasal na pronúncia mesmo sem til.', { vistas: silabas('mui-to', 'mu-i-to') }),
        it('linguica', 'linguiça', 'dit', [c(9), c(14)], 'Em «lin-gui-ça», o u depois de g soa e forma ditongo crescente com o i; não é dígrafo, porque o u é pronunciado.', { vistas: silabas('lin-gui-ça', 'lin-gu-i-ça') }),
        it('bau', 'baú', 'hia', [c(5), c(16)], 'Em «ba-ú», a e u ficam em sílabas diferentes; o acento no u marca o hiato.', { vistas: silabas('baú', 'ba-ú') }),
      ],
    },
  ],
});

// ---------- r2 · Do encontro vocálico ao acento gráfico ----------
const ACENTO = [
  d('com', 'Com acento', 'A palavra recebe acento gráfico na vogal tônica do encontro.'),
  d('sem', 'Sem acento', 'A palavra se escreve sem acento gráfico no encontro vocálico.'),
];
const grafia = (com, sem) => ({ com, sem });

const r2 = pratica({
  nodeId: 'r2',
  title: 'Do encontro vocálico ao acento gráfico',
  objetivo: 'Decidir, pelo encontro vocálico e pela posição da sílaba tônica, se a palavra leva acento gráfico.',
  exemplo: {
    caso: 'Três palavras chegam em maiúsculas e sem acento: ANEIS, ASSEMBLEIA e SAIDA. A figura escreve cada uma como a decisão manda.',
    modelo: {
      mecanica: 'comparar',
      lados: ACENTO,
      itens: [
        it('aneis', 'ANEIS', 'com', c(18), 'Oxítona com ditongo aberto éi leva acento agudo: anéis.', { vistas: grafia('anéis', 'aneis') }),
        it('assembleia', 'ASSEMBLEIA', 'sem', c(19), 'Paroxítona com ditongo ei tônico não se acentua: assembleia.', { vistas: grafia('assembléia', 'assembleia') }),
        it('saida0', 'SAIDA', 'com', c(21), 'O i tônico em hiato leva acento, que sinaliza o hiato: saída.', { vistas: grafia('saída', 'saida') }),
      ],
    },
    passos: [
      { titulo: 'ANEIS', acao: 'Envie ANEIS para Com acento.', resposta: { aneis: 'com' }, efeito: 'A figura escreve «anéis».', porque: 'A tônica é a última sílaba e o ditongo é aberto: oxítona com éi, éu ou ói leva acento agudo.' },
      { titulo: 'ASSEMBLEIA', acao: 'Envie ASSEMBLEIA para Sem acento.', resposta: { aneis: 'com', assembleia: 'sem' }, efeito: 'A figura escreve «assembleia».', porque: 'A tônica é a penúltima sílaba: em paroxítona, os ditongos ei e oi tônicos não se acentuam.' },
      { titulo: 'SAIDA', acao: 'Envie SAIDA para Com acento.', resposta: { aneis: 'com', assembleia: 'sem', saida0: 'com' }, efeito: 'A figura escreve «saída».', porque: 'O i tônico não forma ditongo com o a: o acento marca o hiato.' },
    ],
    resumo: 'O acento registra se as vogais estão juntas ou separadas: marca o ditongo aberto na oxítona e o i ou u tônico em hiato; na paroxítona, ei e oi tônicos ficam sem acento.',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Cinco palavras chegam à revisão em maiúsculas e sem nenhum acento. Decida quais recebem acento gráfico no encontro vocálico; a figura escreve cada palavra como a sua decisão manda.',
    lados: ACENTO,
    itens: [
      it('chapeu', 'CHAPEU', 'com', c(18), 'Oxítona com ditongo aberto éu leva acento agudo: chapéu.', { vistas: grafia('chapéu', 'chapeu') }),
      it('jiboia', 'JIBOIA', 'sem', c(19), 'Paroxítona com ditongo oi tônico não se acentua: jiboia.', { vistas: grafia('jibóia', 'jiboia') }),
      it('rainha', 'RAINHA', 'sem', c(22), 'Há hiato, mas o i tônico é seguido de nh: rainha fica sem acento.', { vistas: grafia('raínha', 'rainha') }),
      it('tuiuiu', 'TUIUIU', 'com', c(23), 'Depois de ditongo, o u tônico em hiato se acentua na oxítona: tuiuiú.', { vistas: grafia('tuiuiú', 'tuiuiu') }),
      it('enjoo', 'ENJOO', 'sem', c(24), 'O hiato -oo deixou de receber acento circunflexo: enjoo.', { vistas: grafia('enjôo', 'enjoo') }),
    ],
  },
  exemplosExtras: [
    {
      origem: INEDITO,
      caso: 'Três palavras com i ou u tônico em hiato chegam em maiúsculas e sem acento: PIAUI, BAIUCA e JUIZ. A figura escreve cada uma como a decisão manda.',
      modelo: {
        mecanica: 'comparar',
        lados: ACENTO,
        itens: [
          it('piaui', 'PIAUI', 'com', c(23), 'O i tônico vem depois do ditongo au (Pi-au-í), e a palavra é oxítona: leva acento, Piauí.', { vistas: grafia('Piauí', 'Piaui') }),
          it('baiuca', 'BAIUCA', 'sem', c(23), 'O u tônico vem depois do ditongo ai, mas a palavra é paroxítona: fica sem acento, baiuca.', { vistas: grafia('baiúca', 'baiuca') }),
          it('juiz', 'JUIZ', 'sem', c(22), 'O i tônico está em hiato, mas é seguido de z na mesma sílaba (ju-iz): fica sem acento, juiz.', { vistas: grafia('juíz', 'juiz') }),
        ],
      },
      passos: [
        { titulo: 'PIAUI', acao: 'Envie PIAUI para Com acento.', resposta: { piaui: 'com' }, efeito: 'A figura escreve «Piauí».', porque: 'Depois de ditongo, o i ou u tônico em hiato só se acentua na oxítona. Pi-au-í termina na sílaba tônica.' },
        { titulo: 'BAIUCA', acao: 'Envie BAIUCA para Sem acento.', resposta: { piaui: 'com', baiuca: 'sem' }, efeito: 'A figura escreve «baiuca».', porque: 'A mesma situação na paroxítona (bai-u-ca) dispensa o acento: é a outra metade da regra.' },
        { titulo: 'JUIZ', acao: 'Envie JUIZ para Sem acento.', resposta: { piaui: 'com', baiuca: 'sem', juiz: 'sem' }, efeito: 'A figura escreve «juiz».', porque: 'O i tônico em hiato não leva acento quando, na mesma sílaba, vem seguido de l, m, n, r ou z, ou quando a sílaba seguinte começa por nh.' },
      ],
      resumo: 'O i ou u tônico em hiato leva acento, com duas saídas: seguido de nh, ou de l, m, n, r, z na mesma sílaba, fica sem; depois de ditongo, só a oxítona o acentua (Piauí × baiuca).',
    },
    {
      origem: INEDITO,
      caso: 'Três palavras chegam sem acento: HISTORIA, LEEM e HEROICO. Duas regras de 2009 estão em jogo; a figura escreve cada palavra como a decisão manda.',
      modelo: {
        mecanica: 'comparar',
        lados: ACENTO,
        itens: [
          it('historia', 'HISTORIA', 'com', c(25), 'A paroxítona terminada em ditongo crescente (-ria) leva acento: história.', { vistas: grafia('história', 'historia') }),
          it('leem', 'LEEM', 'sem', c(24), 'O hiato -eem perdeu o circunflexo com o Acordo: leem.', { vistas: grafia('lêem', 'leem') }),
          it('heroico', 'HEROICO', 'sem', c(19), 'Na paroxítona, o ditongo oi tônico não se acentua: heroico.', { vistas: grafia('heróico', 'heroico') }),
        ],
      },
      passos: [
        { titulo: 'HISTORIA', acao: 'Envie HISTORIA para Com acento.', resposta: { historia: 'com' }, efeito: 'A figura escreve «história».', porque: 'A tônica é a sílaba «tó», e a palavra termina em ditongo crescente: é a paroxítona que continua acentuada.' },
        { titulo: 'LEEM', acao: 'Envie LEEM para Sem acento.', resposta: { historia: 'com', leem: 'sem' }, efeito: 'A figura escreve «leem».', porque: 'Os hiatos -eem e -oo deixaram de receber o acento circunflexo com o Acordo.' },
        { titulo: 'HEROICO', acao: 'Envie HEROICO para Sem acento.', resposta: { historia: 'com', leem: 'sem', heroico: 'sem' }, efeito: 'A figura escreve «heroico».', porque: 'O ditongo aberto só se acentua na oxítona; na paroxítona, ei e oi tônicos ficam sem acento.' },
      ],
      resumo: 'O Acordo tirou o acento de leem e de heroico, mas manteve o da paroxítona terminada em ditongo crescente (história).',
    },
  ],
  treinosExtras: [
    {
      origem: INEDITO,
      mecanica: 'comparar',
      caso: 'Cinco palavras de um relatório chegam em maiúsculas e sem acento. Decida quais recebem acento gráfico; a figura escreve cada uma como você decidir.',
      lados: ACENTO,
      itens: [
        it('papeis', 'PAPEIS', 'com', c(18), 'Oxítona com ditongo aberto éi leva acento agudo: papéis.', { vistas: grafia('papéis', 'papeis') }),
        it('ideia', 'IDEIA', 'sem', c(19), 'Paroxítona com ditongo ei tônico não se acentua: ideia.', { vistas: grafia('idéia', 'ideia') }),
        it('heroi2', 'HEROI', 'com', c(18), 'Oxítona com ditongo aberto ói leva acento agudo: herói.', { vistas: grafia('herói', 'heroi') }),
        it('voo', 'VOO', 'sem', c(24), 'O hiato -oo deixou de receber acento circunflexo: voo.', { vistas: grafia('vôo', 'voo') }),
        it('viuva', 'VIUVA', 'com', c(21), 'O u tônico forma hiato com o i (vi-ú-va), sem nh nem consoante na mesma sílaba: leva acento, viúva.', { vistas: grafia('viúva', 'viuva') }),
      ],
    },
    {
      origem: INEDITO,
      mecanica: 'comparar',
      caso: 'Cinco palavras com encontro vocálico chegam sem acento. Decida quais recebem acento gráfico; a figura escreve cada uma como você decidir.',
      lados: ACENTO,
      itens: [
        it('feiura', 'FEIURA', 'sem', c(23), 'O u tônico vem depois do ditongo ei, e a palavra é paroxítona (fei-u-ra): fica sem acento, feiura.', { vistas: grafia('feiúra', 'feiura') }),
        it('teiu', 'TEIU', 'com', c(23), 'O u tônico vem depois do ditongo ei, e a palavra é oxítona (tei-ú): leva acento, teiú.', { vistas: grafia('teiú', 'teiu') }),
        it('creem', 'CREEM', 'sem', c(24), 'O hiato -eem deixou de receber acento circunflexo: creem.', { vistas: grafia('crêem', 'creem') }),
        it('agua2', 'AGUA', 'com', c(25), 'Paroxítona terminada em ditongo crescente (-gua) leva acento: água.', { vistas: grafia('água', 'agua') }),
        it('raiz', 'RAIZ', 'sem', c(22), 'O i tônico está em hiato, mas é seguido de z na mesma sílaba (ra-iz): fica sem acento, raiz.', { vistas: grafia('raíz', 'raiz') }),
      ],
    },
  ],
});

// ---------- r3 · Estrutura da palavra: morfemas ----------
const peca = (partes, foco) => ({ figura: partes.join(''), partes, foco });

const r3 = pratica({
  nodeId: 'r3',
  title: 'Estrutura da palavra: morfemas',
  objetivo: 'Desmontar a palavra em morfemas e dar a cada peça o seu nome, pela função que ela cumpre.',
  exemplo: {
    caso: 'A palavra «deslealdades» é desmontada em quatro peças.',
    modelo: {
      mecanica: 'associar',
      alvos: [
        d('pre', 'Prefixo', 'Afixo colocado antes do radical.'),
        d('rad', 'Radical', 'Núcleo de sentido da palavra.'),
        d('suf', 'Sufixo', 'Afixo colocado depois do radical.'),
        d('des', 'Desinência', 'Flexiona a mesma palavra, sem criar outra.'),
      ],
      itens: [
        it('des', 'des- em «deslealdades»', 'pre', c(32), 'des- vem antes do radical e traz a ideia de negação: é afixo, cria palavra nova.', peca(['des', 'leal', 'dade', 's'], 0)),
        it('leal', 'leal em «deslealdades»', 'rad', c(27), 'leal é o núcleo de sentido, a que as outras peças se prendem.', peca(['des', 'leal', 'dade', 's'], 1)),
        it('dade', '-dade em «deslealdades»', 'suf', c(27), '-dade vem depois do radical e forma substantivo a partir do adjetivo.', peca(['des', 'leal', 'dade', 's'], 2)),
        it('s', '-s em «deslealdades»', 'des', c(36), '-s só marca o plural: flexiona a mesma palavra.', peca(['des', 'leal', 'dade', 's'], 3)),
      ],
    },
    passos: [
      { titulo: 'Núcleo', acao: 'Ligue «leal» a Radical.', resposta: { leal: 'rad' }, efeito: 'A peça «leal» acende com o nome Radical.', porque: 'É o núcleo de sentido da palavra.' },
      { titulo: 'Afixos', acao: 'Ligue «des-» a Prefixo e «-dade» a Sufixo.', resposta: { leal: 'rad', des: 'pre', dade: 'suf' }, efeito: 'As peças de antes e de depois do radical recebem os nomes.', porque: 'Afixo cria palavra nova: desleal, lealdade. Antes do radical é prefixo; depois, sufixo.' },
      { titulo: 'Flexão', acao: 'Ligue «-s» a Desinência.', resposta: { leal: 'rad', des: 'pre', dade: 'suf', s: 'des' }, efeito: 'A última peça recebe o nome Desinência.', porque: 'O -s só põe a palavra no plural; não cria palavra nova.' },
    ],
    resumo: 'des- + leal + -dade + -s: afixos criam palavra nova; a desinência só flexiona a mesma palavra.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Cinco palavras estão desmontadas, cada uma com uma peça em destaque. Dê a cada peça destacada o nome do morfema, pela função que ela cumpre; cada nome serve a uma só peça.',
    instrucao: 'Toque numa peça e depois no nome do morfema.',
    alvos: [
      d('vt', 'Vogal temática', 'Liga o radical às desinências e, nos verbos, marca a conjugação.'),
      d('lig', 'Consoante de ligação', 'Entra só para facilitar a pronúncia, sem sentido próprio.'),
      d('dn', 'Desinência nominal', 'Flexiona o nome em gênero ou número.'),
      d('dv', 'Desinência verbal', 'Flexiona o verbo em modo, tempo, pessoa ou número.'),
      d('suf', 'Sufixo', 'Afixo colocado depois do radical, que cria palavra nova.'),
    ],
    itens: [
      it('e', '-e- em «com-e-r»', 'vt', c(39), 'O e de com-e-r é vogal temática: marca a conjugação e liga o radical às desinências.', peca(['com', 'e', 'r'], 1)),
      it('z', '-z- em «capin-z-al»', 'lig', c(40), 'O z de capin-z-al não tem sentido próprio: entra só para facilitar a pronúncia.', peca(['capin', 'z', 'al'], 1)),
      it('s2', '-s em «alun-a-s»', 'dn', [c(34), c(36)], 'O -s de alun-a-s marca o número de um nome: flexiona, não cria palavra nova.', peca(['alun', 'a', 's'], 2)),
      it('va', '-va em «and-a-va»', 'dv', c(35), 'O -va de and-a-va flexiona o verbo (modo e tempo).', peca(['and', 'a', 'va'], 2)),
      it('izar', '-izar em «civil-izar»', 'suf', c(33), '-izar vem depois do radical e cria palavra nova (civil → civilizar).', peca(['civil', 'izar'], 1)),
    ],
  },
  exemplosExtras: [
    {
      origem: INEDITO,
      caso: 'A palavra «desenvolvimentos» é desmontada em quatro peças. Uma delas não tem sentido próprio.',
      modelo: {
        mecanica: 'associar',
        alvos: [
          d('rad', 'Radical', 'Núcleo de sentido da palavra.'),
          d('lig', 'Vogal de ligação', 'Entra só para facilitar a pronúncia, sem sentido próprio.'),
          d('suf', 'Sufixo', 'Afixo colocado depois do radical, que cria palavra nova.'),
          d('des', 'Desinência', 'Flexiona a mesma palavra, sem criar outra.'),
        ],
        itens: [
          it('desenvolv', 'desenvolv- em «desenvolvimentos»', 'rad', c(31), 'desenvolv- é o segmento que concentra o sentido da palavra na língua atual: o radical.', peca(['desenvolv', 'i', 'mento', 's'], 0)),
          it('i', '-i- em «desenvolvimentos»', 'lig', c(40), 'O i de desenvolv-i-mento não traz sentido nem função de flexão: só liga as peças e facilita a pronúncia.', peca(['desenvolv', 'i', 'mento', 's'], 1)),
          it('mento', '-mento em «desenvolvimentos»', 'suf', [c(32), c(33)], '-mento vem depois do radical e forma substantivo a partir do verbo: cria palavra nova.', peca(['desenvolv', 'i', 'mento', 's'], 2)),
          it('s3', '-s em «desenvolvimentos»', 'des', c(36), '-s só marca o plural: flexiona a mesma palavra.', peca(['desenvolv', 'i', 'mento', 's'], 3)),
        ],
      },
      passos: [
        { titulo: 'Núcleo', acao: 'Ligue «desenvolv-» a Radical.', resposta: { desenvolv: 'rad' }, efeito: 'A peça «desenvolv» acende com o nome Radical.', porque: 'É o segmento que concentra o sentido, comum a desenvolver e desenvolvimento.' },
        { titulo: 'Afixo e flexão', acao: 'Ligue «-mento» a Sufixo e «-s» a Desinência.', resposta: { desenvolv: 'rad', mento: 'suf', s3: 'des' }, efeito: 'A peça depois do radical e a peça final recebem os nomes.', porque: '-mento cria palavra nova (o verbo vira substantivo); -s só põe a palavra no plural.' },
        { titulo: 'Ligação', acao: 'Ligue «-i-» a Vogal de ligação.', resposta: { desenvolv: 'rad', mento: 'suf', s3: 'des', i: 'lig' }, efeito: 'A peça do meio recebe o nome Vogal de ligação.', porque: 'Sobrou a peça sem sentido próprio, que só facilita a pronúncia entre radical e sufixo.' },
      ],
      resumo: 'desenvolv- + -i- + -mento + -s: radical, vogal de ligação, sufixo e desinência. A vogal de ligação é a peça que não cria nem flexiona: só liga.',
    },
    {
      origem: INEDITO,
      caso: 'Desmontar a palavra ajuda a deduzir o sentido. Três prefixos estão em destaque em «antessala», «antiaéreo» e «intempestivo».',
      modelo: {
        mecanica: 'associar',
        alvos: [
          d('anterior', 'Anterioridade', 'O prefixo indica o que vem antes.'),
          d('oposicao', 'Oposição', 'O prefixo indica o que é contra.'),
          d('negacao', 'Negação', 'O prefixo nega o sentido da base.'),
        ],
        itens: [
          it('ante', 'ante- em «antessala»', 'anterior', c(29), 'ante- indica anterioridade: a antessala é a sala que vem antes de outra.', { figura: 'antessala', partes: ['ante', 'ssala'], foco: 0 }),
          it('anti', 'anti- em «antiaéreo»', 'oposicao', c(29), 'anti- indica oposição: antiaéreo é o que age contra o ataque aéreo.', peca(['anti', 'aéreo'], 0)),
          it('in', 'in- em «intempestivo»', 'negacao', c(28), 'in- nega a base: tempestivo é o que vem no tempo devido, e intempestivo, o que vem fora do prazo.', peca(['in', 'tempestivo'], 0)),
        ],
      },
      passos: [
        { titulo: 'ante-', acao: 'Ligue «ante-» a Anterioridade.', resposta: { ante: 'anterior' }, efeito: 'O prefixo de «antessala» acende com o nome Anterioridade.', porque: 'ante- é o que vem antes: antessala, anteontem.' },
        { titulo: 'anti-', acao: 'Ligue «anti-» a Oposição.', resposta: { ante: 'anterior', anti: 'oposicao' }, efeito: 'O prefixo de «antiaéreo» acende com o nome Oposição.', porque: 'anti- é o que vai contra. Uma letra separa ante- de anti-, e o sentido muda por inteiro.' },
        { titulo: 'in-', acao: 'Ligue «in-» a Negação.', resposta: { ante: 'anterior', anti: 'oposicao', in: 'negacao' }, efeito: 'O prefixo de «intempestivo» acende com o nome Negação.', porque: 'Com in- negando tempestivo (no tempo devido), deduz-se o sentido: fora do prazo.' },
      ],
      resumo: 'O prefixo carrega sentido: ante- é anterioridade, anti- é oposição, in- é negação. Desmontar a palavra permite deduzir o sentido de uma palavra desconhecida.',
    },
  ],
  treinosExtras: [
    {
      origem: INEDITO,
      mecanica: 'associar',
      caso: 'Quatro palavras desmontadas, cada uma com uma peça em destaque. Dê a cada peça o nome do morfema; cada nome serve a uma só peça.',
      instrucao: 'Toque numa peça e depois no nome do morfema.',
      alvos: [
        d('rad', 'Radical', 'Núcleo de sentido da palavra, sem a vogal temática.'),
        d('tema', 'Tema', 'Radical já acrescido da vogal temática.'),
        d('dn', 'Desinência nominal', 'Flexiona o nome em gênero ou número.'),
        d('suf', 'Sufixo', 'Afixo colocado depois do radical, que cria palavra nova.'),
      ],
      itens: [
        it('vend', 'vend- em «vend-e-r»', 'rad', c(38), 'vend- é só o núcleo de sentido, sem a vogal temática: o radical.', peca(['vend', 'e', 'r'], 0)),
        it('vende', 'vende- em «vende-r»', 'tema', c(38), 'vende- é o radical vend- já acrescido da vogal temática e: o tema.', peca(['vende', 'r'], 0)),
        it('a', '-a em «deputad-a»', 'dn', c(34), 'O -a de deputad-a marca o gênero de um nome: flexiona, não cria palavra nova.', peca(['deputad', 'a'], 1)),
        it('mente', '-mente em «feliz-mente»', 'suf', c(33), '-mente vem depois da base e cria palavra nova, de outra classe (feliz → felizmente).', peca(['feliz', 'mente'], 1)),
      ],
    },
    {
      origem: INEDITO,
      mecanica: 'associar',
      caso: 'Quatro peças em destaque; duas são vogais sem sentido próprio, com papéis diferentes. Dê a cada peça o nome do morfema; cada nome serve a uma só.',
      instrucao: 'Toque numa peça e depois no nome do morfema.',
      alvos: [
        d('pre', 'Prefixo', 'Afixo colocado antes do radical, que cria palavra nova.'),
        d('dv', 'Desinência verbal', 'Flexiona o verbo em modo, tempo, pessoa ou número.'),
        d('vt', 'Vogal temática', 'Liga o radical às desinências e, nos verbos, marca a conjugação.'),
        d('lig', 'Vogal de ligação', 'Entra só para facilitar a pronúncia, sem sentido próprio.'),
      ],
      itens: [
        it('injusto', 'in- em «in-justo»', 'pre', c(32), 'in- vem antes do radical e cria palavra nova, de sentido negado (justo → injusto).', peca(['in', 'justo'], 0)),
        it('ra', '-ra em «fal-a-ra»', 'dv', c(35), 'O -ra de fal-a-ra flexiona o verbo em modo e tempo: desinência verbal.', peca(['fal', 'a', 'ra'], 2)),
        it('partir', '-i- em «part-i-r»', 'vt', [c(37), c(39)], 'O i de part-i-r é vogal temática: liga o radical à desinência e marca a terceira conjugação.', peca(['part', 'i', 'r'], 1)),
        it('gasometro', '-ô- em «gas-ô-metro»', 'lig', c(40), 'O o de gas-ô-metro não marca conjugação nem flexão: só liga as peças e facilita a pronúncia.', peca(['gas', 'ô', 'metro'], 1)),
      ],
    },
  ],
});

// ---------- r4 · Formação de palavras ----------
const r4 = pratica({
  nodeId: 'r4',
  title: 'Formação de palavras',
  objetivo: 'Reconhecer o processo que formou a palavra, contando radicais e vendo como os afixos entraram.',
  exemplo: {
    caso: 'Três palavras vão à bancada de montagem: «imoral», «casinha» e «guarda-chuva».',
    modelo: {
      mecanica: 'classificar',
      categorias: [
        d('der', 'Derivação', 'Um só radical, com afixo.', { molde: 'um radical + afixo' }),
        d('comp', 'Composição', 'Dois ou mais radicais.', { molde: 'radical + radical' }),
      ],
      itens: [
        it('imoral', 'imoral', 'der', c(41), '«imoral» tem um só radical (moral), com o prefixo i-.', { revela: 'i + moral' }),
        it('casinha', 'casinha', 'der', c(41), '«casinha» tem um só radical (cas-), com o sufixo -inha.', { revela: 'cas + inha' }),
        it('guardachuva', 'guarda-chuva', 'comp', [c(41), c(53)], '«guarda-chuva» junta dois radicais, conservados: composição por justaposição.', { revela: 'guarda + chuva' }),
      ],
    },
    passos: [
      { titulo: 'imoral', acao: 'Leve «imoral» à bandeja Derivação.', resposta: { imoral: 'der' }, efeito: 'A figura mostra o corte «i + moral».', porque: 'Há um só radical; o i- é prefixo.' },
      { titulo: 'casinha', acao: 'Leve «casinha» à bandeja Derivação.', resposta: { imoral: 'der', casinha: 'der' }, efeito: 'A figura mostra o corte «cas + inha».', porque: 'De novo um só radical, agora com sufixo.' },
      { titulo: 'guarda-chuva', acao: 'Leve «guarda-chuva» à bandeja Composição.', resposta: { imoral: 'der', casinha: 'der', guardachuva: 'comp' }, efeito: 'A figura mostra «guarda + chuva».', porque: 'São dois radicais: a palavra formada por composição tem dois ou mais.' },
    ],
    resumo: 'Conte os radicais: um radical com afixo é derivação; dois ou mais radicais é composição.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Cinco palavras chegam à bancada de montagem. Leve cada uma à bandeja do processo que a formou; depois de conferir, a figura mostra de onde ela veio.',
    instrucao: 'Toque numa palavra e depois na bandeja do processo.',
    categorias: [
      d('par', 'Derivação parassintética', 'Prefixo e sufixo entram ao mesmo tempo no radical.', { curto: 'Parassintética', molde: 'prefixo + radical + sufixo, juntos' }),
      d('reg', 'Derivação regressiva', 'Substantivo tirado de um verbo.', { curto: 'Regressiva', molde: 'verbo → substantivo' }),
      d('imp', 'Derivação imprópria', 'A palavra muda de classe sem mudar de forma.', { curto: 'Imprópria', molde: 'mesma forma, outra classe' }),
      d('agl', 'Composição por aglutinação', 'Dois radicais que se fundem.', { curto: 'Aglutinação', molde: 'radical + radical, fundidos' }),
    ],
    itens: [
      it('desalmado', 'desalmado', 'par', c(46), 'Em «desalmado», prefixo e sufixo entram ao mesmo tempo: tirando um deles, não sobra palavra existente.', { revela: 'não existem «desalma» nem «almado»' }),
      it('janta', 'janta', 'reg', c(48), '«janta» é substantivo tirado do verbo jantar.', { revela: 'jantar → janta' }),
      it('porque', 'o porquê', 'imp', c(49), 'Em «o porquê», a palavra vira substantivo sem mudar de forma (conversão).', { revela: 'muda a classe, não a forma' }),
      it('aguardente', 'aguardente', 'agl', c(52), 'Em «aguardente», os dois elementos se fundem, como em «planalto».', { revela: 'elementos fundidos' }),
      it('combate', 'combate', 'reg', c(48), '«combate» é substantivo tirado do verbo combater; a palavra nova é mais curta que a de origem.', { revela: 'combater → combate' }),
    ],
  },
  exemplosExtras: [
    {
      origem: INEDITO,
      caso: 'Três palavras com prefixo e sufixo: «entristecer», «deslealdade» e «infelizmente». O teste da parassíntese decide se entraram juntos.',
      modelo: {
        mecanica: 'classificar',
        categorias: [
          d('par', 'Derivação parassintética', 'Prefixo e sufixo entram ao mesmo tempo: sem um deles, não sobra palavra existente.', { curto: 'Parassintética', molde: 'prefixo + radical + sufixo, juntos' }),
          d('suc', 'Derivação prefixal e sufixal', 'Prefixo e sufixo entram em etapas: sem um deles, ainda sobra palavra existente.', { curto: 'Prefixal e sufixal', molde: 'afixos em etapas' }),
        ],
        itens: [
          it('entristecer', 'entristecer', 'par', c(46), 'Tirando o prefixo, sobraria «tristecer»; tirando o sufixo, «entriste». Nenhuma existe: parassintética.', { revela: 'não existem «entriste» nem «tristecer»' }),
          it('deslealdade', 'deslealdade', 'suc', c(47), 'Existem «desleal» e «lealdade»: os afixos entraram em etapas, e não ao mesmo tempo.', { revela: 'existem «desleal» e «lealdade»' }),
          it('infelizmente', 'infelizmente', 'suc', c(47), 'Existem «infeliz» e «felizmente»: os afixos entraram em etapas; não é parassintética.', { revela: 'existem «infeliz» e «felizmente»' }),
        ],
      },
      passos: [
        { titulo: 'entristecer', acao: 'Leve «entristecer» à bandeja Derivação parassintética.', resposta: { entristecer: 'par' }, efeito: 'A figura mostra que nem «entriste» nem «tristecer» existem.', porque: 'Teste: retire o prefixo e depois o sufixo. Se nenhuma das sobras existe, os dois entraram juntos.' },
        { titulo: 'deslealdade', acao: 'Leve «deslealdade» à bandeja Derivação prefixal e sufixal.', resposta: { entristecer: 'par', deslealdade: 'suc' }, efeito: 'A figura mostra «desleal» e «lealdade».', porque: 'As duas sobras existem: houve duas derivações, uma depois da outra.' },
        { titulo: 'infelizmente', acao: 'Leve «infelizmente» à bandeja Derivação prefixal e sufixal.', resposta: { entristecer: 'par', deslealdade: 'suc', infelizmente: 'suc' }, efeito: 'A figura mostra «infeliz» e «felizmente».', porque: 'Ter prefixo e sufixo não basta para a parassíntese: é preciso que os dois tenham entrado ao mesmo tempo.' },
      ],
      resumo: 'O teste da parassíntese: retire o prefixo, depois o sufixo. Se nenhuma sobra existe, é parassintética; se existem, é derivação prefixal e sufixal.',
    },
    {
      origem: INEDITO,
      caso: 'Quatro palavras vão à bancada: «foto», «Anvisa», «mãedrasta» e «automóvel». Cada uma ilustra um dos outros processos de formação.',
      modelo: {
        mecanica: 'classificar',
        categorias: [
          d('trunc', 'Truncamento', 'Supressão de parte da palavra-base.', { molde: 'parte da palavra cai' }),
          d('sigla', 'Siglagem', 'Combinação de iniciais ou de partes de um nome.', { molde: 'iniciais de um nome' }),
          d('cruz', 'Cruzamento vocabular', 'Fusão de duas palavras, com parte de cada uma.', { curto: 'Cruzamento', molde: 'parte de cada palavra' }),
          d('hib', 'Hibridismo', 'Elementos de línguas diferentes.', { molde: 'línguas diferentes' }),
        ],
        itens: [
          it('foto', 'foto', 'trunc', [c(55), c(56)], '«foto» é a palavra-base «fotografia» com parte suprimida. Há divergência: o material da UFMG chamaria formas assim de derivação regressiva.', { revela: 'fotografia → foto' }),
          it('anvisa', 'Anvisa', 'sigla', c(55), '«Anvisa» junta iniciais e partes do nome Agência Nacional de Vigilância Sanitária.', { revela: 'Agência Nacional de Vigilância Sanitária' }),
          it('maedrasta', 'mãedrasta', 'cruz', c(57), '«mãedrasta» funde parte de «mãe» com parte de «madrasta».', { revela: 'mãe + madrasta' }),
          it('automovel', 'automóvel', 'hib', c(58), '«automóvel» junta auto-, do grego, a móvel, do latim: elementos de línguas diferentes.', { revela: 'auto (grego) + móvel (latim)' }),
        ],
      },
      passos: [
        { titulo: 'foto', acao: 'Leve «foto» à bandeja Truncamento.', resposta: { foto: 'trunc' }, efeito: 'A figura mostra «fotografia → foto».', porque: 'Parte da palavra-base cai, sem que morfemas sejam encadeados. Há divergência de nome: outras fontes falam em abreviação ou em regressiva.' },
        { titulo: 'Anvisa', acao: 'Leve «Anvisa» à bandeja Siglagem.', resposta: { foto: 'trunc', anvisa: 'sigla' }, efeito: 'A figura mostra o nome por extenso.', porque: 'A sigla combina iniciais ou partes de um nome.' },
        { titulo: 'mãedrasta', acao: 'Leve «mãedrasta» à bandeja Cruzamento vocabular.', resposta: { foto: 'trunc', anvisa: 'sigla', maedrasta: 'cruz' }, efeito: 'A figura mostra «mãe + madrasta».', porque: 'O cruzamento funde duas palavras, aproveitando parte de cada uma.' },
        { titulo: 'automóvel', acao: 'Leve «automóvel» à bandeja Hibridismo.', resposta: { foto: 'trunc', anvisa: 'sigla', maedrasta: 'cruz', automovel: 'hib' }, efeito: 'A figura mostra a origem de cada elemento.', porque: 'O que caracteriza o híbrido é a mistura de línguas na mesma palavra.' },
      ],
      resumo: 'Truncamento, siglagem e cruzamento não encadeiam morfemas: cortam ou fundem palavras. O hibridismo junta elementos de línguas diferentes.',
    },
  ],
  treinosExtras: [
    {
      origem: INEDITO,
      mecanica: 'classificar',
      caso: 'Cinco palavras chegam à bancada. Conte os radicais e veja se conservam o som; leve cada palavra à bandeja do processo que a formou.',
      instrucao: 'Toque numa palavra e depois na bandeja do processo.',
      categorias: [
        d('just', 'Composição por justaposição', 'Dois radicais que se juntam sem perder som.', { curto: 'Justaposição', molde: 'radical + radical, inteiros' }),
        d('agl', 'Composição por aglutinação', 'Dois radicais que se fundem.', { curto: 'Aglutinação', molde: 'radical + radical, fundidos' }),
        d('pref', 'Derivação prefixal', 'Um só radical, com prefixo.', { curto: 'Prefixal', molde: 'prefixo + radical' }),
        d('suf', 'Derivação sufixal', 'Um só radical, com sufixo.', { curto: 'Sufixal', molde: 'radical + sufixo' }),
      ],
      itens: [
        it('passatempo', 'passatempo', 'just', [c(51), c(53)], '«passatempo» junta passa e tempo, que conservam o som: justaposição, mesmo escrita sem hífen.', { revela: 'passa + tempo, inteiros' }),
        it('girassol', 'girassol', 'just', [c(51), c(53)], '«girassol» junta gira e sol sem perda de som (o ss só mantém o som de s): justaposição.', { revela: 'gira + sol, inteiros' }),
        it('fidalgo', 'fidalgo', 'agl', [c(51), c(52)], '«fidalgo» vem de filho de algo, com os elementos fundidos e parte do som perdida: aglutinação.', { revela: 'filho + de + algo, fundidos' }),
        it('indeterminada', 'indeterminada', 'pref', c(42), '«indeterminada» é longa, mas tem um só radical; o in- é prefixo. Não é composição.', { revela: 'in + determinada' }),
        it('consequentemente', 'consequentemente', 'suf', c(44), '«consequentemente» é consequente + -mente: um radical com sufixo.', { revela: 'consequente + mente' }),
      ],
    },
    {
      origem: INEDITO,
      mecanica: 'classificar',
      caso: 'Cinco substantivos aparecem num discurso. Leve cada um à bandeja do processo que o formou; depois de conferir, a figura mostra de onde ele veio.',
      instrucao: 'Toque numa palavra e depois na bandeja do processo.',
      categorias: [
        d('reg', 'Derivação regressiva', 'Substantivo tirado de um verbo, com a terminação suprimida.', { curto: 'Regressiva', molde: 'verbo → substantivo mais curto' }),
        d('imp', 'Derivação imprópria', 'A palavra muda de classe sem mudar de forma.', { curto: 'Imprópria', molde: 'mesma forma, outra classe' }),
        d('suf2', 'Derivação sufixal', 'Um só radical, com sufixo.', { curto: 'Sufixal', molde: 'radical + sufixo' }),
      ],
      itens: [
        it('olhar', 'o olhar', 'imp', c(49), 'Em «o olhar», o verbo vira substantivo sem mudar de forma: conversão.', { revela: 'verbo olhar, agora substantivo' }),
        it('sim', 'um sim', 'imp', c(49), 'Em «um sim», o advérbio vira substantivo sem mudar de forma: conversão.', { revela: 'advérbio sim, agora substantivo' }),
        it('movimento', 'movimento', 'suf2', c(50), '«movimento» tem sufixo (mover + -mento): é derivação sufixal, não imprópria nem regressiva.', { revela: 'mover + mento' }),
        it('debate', 'debate', 'reg', c(48), '«debate» é substantivo tirado do verbo debater, com a terminação suprimida.', { revela: 'debater → debate' }),
        it('ataque', 'ataque', 'reg', c(48), '«ataque» é substantivo tirado do verbo atacar, com a terminação suprimida.', { revela: 'atacar → ataque' }),
      ],
    },
    {
      origem: INEDITO,
      mecanica: 'comparar',
      caso: 'Cinco palavras formadas por prefixo chegam com as partes separadas. Pelo item 9.1.2 do MRPR, decida se levam hífen; a figura escreve cada uma.',
      lados: [
        d('com', 'Com hífen', 'O prefixo se liga ao segundo elemento por hífen.'),
        d('sem', 'Sem hífen', 'O prefixo se junta ao segundo elemento numa só forma.'),
      ],
      itens: [
        it('microondas', 'micro + ondas', 'com', c(61), 'O prefixo termina na mesma vogal com que o segundo elemento começa (o-o): hífen, micro-ondas.', { vistas: { com: 'micro-ondas', sem: 'microondas' }, inteira: true }),
        it('antiinflamatorio', 'anti + inflamatório', 'com', c(61), 'O prefixo termina na mesma vogal com que o segundo elemento começa (i-i): hífen, anti-inflamatório.', { vistas: { com: 'anti-inflamatório', sem: 'antiinflamatório' }, inteira: true }),
        it('posoperatorio', 'pós + operatório', 'com', c(62), 'pós- é prefixo tônico acentuado, e operatório tem vida à parte: hífen, pós-operatório.', { vistas: { com: 'pós-operatório', sem: 'pósoperatório' }, inteira: true }),
        it('inumano', 'in + humano', 'sem', c(63), 'Com in-, o segundo elemento perde o h inicial e se junta sem hífen: inumano.', { vistas: { com: 'in-humano', sem: 'inumano' }, inteira: true }),
        it('coocupante', 'co + ocupante', 'sem', c(64), 'O prefixo co- aglutina-se, mesmo antes de o: coocupante, sem hífen.', { vistas: { com: 'co-ocupante', sem: 'coocupante' }, inteira: true }),
      ],
    },
  ],
});

// ---------- r5 · Relações de forma ----------
const FORMA = [
  d('hom', 'Homônimas', 'Sentidos diferentes com a mesma grafia ou a mesma pronúncia.', { sinal: '=', molde: 'forma coincide' }),
  d('par', 'Parônimas', 'Formas semelhantes, mas não idênticas, na grafia ou na pronúncia.', { sinal: '≈', molde: 'forma só parecida' }),
  d('cog', 'Cognatas', 'Palavras da mesma família, com a mesma raiz.', { sinal: '√', molde: 'mesma raiz' }),
];
// Contraste que a banca troca: homonímia (duas palavras) × polissemia (uma palavra, sentidos ligados).
const FORMA_POLI = [
  ...FORMA,
  d('poli', 'Polissemia', 'Uma só palavra com vários sentidos ligados entre si.', { sinal: '~', molde: 'uma palavra, sentidos ligados' }),
];
const par = (a, b) => ({ par: [a, b] });

const r5 = pratica({
  nodeId: 'r5',
  title: 'Relações de forma: homônimas, parônimas, cognatas',
  objetivo: 'Dizer se duas palavras coincidem na forma, só se parecem ou têm a mesma raiz.',
  exemplo: {
    caso: 'Três pares vão à mesa de cotejo: «sessão / cessão», «ratificar / retificar» e «terra / enterrar».',
    modelo: {
      mecanica: 'classificar',
      categorias: FORMA,
      itens: [
        it('sessao', 'sessão / cessão', 'hom', c(69), '«sessão» e «cessão» (ato de ceder) soam igual e se escrevem diferente: homônimas homófonas.', par('sessão', 'cessão')),
        it('ratificar', 'ratificar / retificar', 'par', c(82), '«ratificar» e «retificar» (corrigir) só se parecem na forma: parônimos.', par('ratificar', 'retificar')),
        it('terra', 'terra / enterrar', 'cog', c(78), '«terra» e «enterrar» têm a mesma raiz: são da mesma família.', par('terra', 'enterrar')),
      ],
    },
    passos: [
      { titulo: 'sessão / cessão', acao: 'Leve o par à bandeja Homônimas.', resposta: { sessao: 'hom' }, efeito: 'A figura liga as duas palavras com o sinal de igual.', porque: 'A pronúncia coincide; só a grafia muda. A dúvida é de letra.' },
      { titulo: 'ratificar / retificar', acao: 'Leve o par à bandeja Parônimas.', resposta: { sessao: 'hom', ratificar: 'par' }, efeito: 'A figura liga as duas com o sinal de aproximado.', porque: 'Nem a grafia nem a pronúncia coincidem: as formas só se parecem.' },
      { titulo: 'terra / enterrar', acao: 'Leve o par à bandeja Cognatas.', resposta: { sessao: 'hom', ratificar: 'par', terra: 'cog' }, efeito: 'A figura marca a raiz comum.', porque: 'O que une as duas é o parentesco de raiz, e não a semelhança de som.' },
    ],
    resumo: 'Homônimas coincidem (na grafia ou na pronúncia), parônimas só se parecem e cognatas têm a mesma raiz.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Cinco pares de palavras vão à mesa de cotejo. Leve cada par à bandeja da relação de forma que une as duas palavras.',
    instrucao: 'Toque num par e depois na bandeja.',
    categorias: FORMA,
    itens: [
      it('acento', 'acento / assento', 'hom', c(68), '«acento» e «assento» soam igual e se escrevem diferente: homófonas.', par('acento', 'assento')),
      it('deferir', 'deferir / diferir', 'par', c(72), '«deferir» (atender) e «diferir» só se parecem na forma: par de parônimos do MRPR.', par('deferir', 'diferir')),
      it('ler', 'ler / leitor', 'cog', c(79), '«ler» e «leitor» são da mesma família de palavras.', par('ler', 'leitor')),
      it('mandado', 'mandado / mandato', 'par', c(76), '«mandado» e «mandato» (delegação) só se parecem na forma: parônimos.', par('mandado', 'mandato')),
      it('descricao', 'descrição / descrever', 'cog', c(83), '«descrição» e «descrever» têm a mesma raiz; parônimo de «descrição» seria «discrição».', par('descrição', 'descrever')),
    ],
  },
  exemplosExtras: [
    {
      origem: INEDITO,
      caso: 'Três pares vão à mesa de cotejo, e um deles é de uma palavra só: «manga», «Plenário» e «eminente / iminente».',
      modelo: {
        mecanica: 'classificar',
        categorias: FORMA_POLI,
        itens: [
          it('manga', 'manga (fruta) / manga (de camisa)', 'hom', c(66), 'Mesma grafia, mesma pronúncia e sentidos sem ligação: duas palavras, homônimas perfeitas. O contexto resolve.', par('manga (fruta)', 'manga (camisa)')),
          it('plenario', 'Plenário (órgão) / plenário (espaço)', 'poli', [c(84), c(85)], 'O órgão colegiado e o espaço físico onde ele se reúne têm ligação perceptível: é uma só palavra com dois sentidos.', par('Plenário (órgão)', 'plenário (espaço)')),
          it('eminente', 'eminente / iminente', 'par', c(74), '«eminente» (ilustre) e «iminente» (prestes a acontecer) só se parecem na forma: parônimos.', par('eminente', 'iminente')),
        ],
      },
      passos: [
        { titulo: 'manga', acao: 'Leve o par à bandeja Homônimas.', resposta: { manga: 'hom' }, efeito: 'A figura liga as duas formas com o sinal de igual.', porque: 'A forma coincide por inteiro, e os sentidos não têm ligação: são palavras diferentes.' },
        { titulo: 'Plenário', acao: 'Leve o par à bandeja Polissemia.', resposta: { manga: 'hom', plenario: 'poli' }, efeito: 'A figura marca uma só palavra com dois sentidos.', porque: 'Os sentidos têm ligação perceptível: o órgão e o lugar onde ele se reúne. A fronteira com a homonímia é discutida.' },
        { titulo: 'eminente', acao: 'Leve o par à bandeja Parônimas.', resposta: { manga: 'hom', plenario: 'poli', eminente: 'par' }, efeito: 'A figura liga as duas com o sinal de aproximado.', porque: 'Uma letra muda: a forma só se parece, e trocar uma pela outra muda o sentido.' },
      ],
      resumo: 'Forma idêntica com sentidos sem ligação: homônimas. Forma idêntica com sentidos ligados: uma palavra polissêmica. Forma só parecida: parônimas.',
    },
    {
      origem: INEDITO,
      caso: 'Três pares vão à mesa de cotejo: «apelo (pedido) / apelo (verbo)», «infligir / infringir» e «emoção / emotion», este último entre duas línguas.',
      modelo: {
        mecanica: 'classificar',
        categorias: FORMA,
        itens: [
          it('apelo', 'apelo (pedido) / apelo (verbo)', 'hom', c(67), 'Mesma grafia, pronúncia diferente (o e é aberto no verbo): homógrafas de pronúncia diferente, um tipo de homônimas.', par('apelo (subst.)', 'apelo (verbo)')),
          it('infligir', 'infligir / infringir', 'par', c(75), '«infligir» (aplicar pena) e «infringir» (transgredir) só se parecem na forma: parônimos.', par('infligir', 'infringir')),
          it('emocao', 'emoção / emotion', 'cog', c(78), '«emoção» e o inglês «emotion» têm ligação de origem, a mesma raiz: cognatos entre línguas.', par('emoção', 'emotion')),
        ],
      },
      passos: [
        { titulo: 'apelo', acao: 'Leve o par à bandeja Homônimas.', resposta: { apelo: 'hom' }, efeito: 'A figura liga as duas formas com o sinal de igual.', porque: 'Basta coincidir a grafia ou a pronúncia: aqui coincide a grafia, e só o timbre do e muda.' },
        { titulo: 'infligir', acao: 'Leve o par à bandeja Parônimas.', resposta: { apelo: 'hom', infligir: 'par' }, efeito: 'A figura liga as duas com o sinal de aproximado.', porque: 'Nem a grafia nem a pronúncia coincidem: as formas só se parecem.' },
        { titulo: 'emoção', acao: 'Leve o par à bandeja Cognatas.', resposta: { apelo: 'hom', infligir: 'par', emocao: 'cog' }, efeito: 'A figura marca a raiz comum.', porque: 'A cognação é parentesco de raiz, e vale também entre línguas.' },
      ],
      resumo: 'Homônimas coincidem na grafia ou na pronúncia (apelo e apelo); parônimas só se parecem; cognatas têm a mesma raiz, inclusive entre línguas.',
    },
  ],
  treinosExtras: [
    {
      origem: INEDITO,
      mecanica: 'classificar',
      caso: 'Cinco pares de palavras de um relatório vão à mesa de cotejo. Leve cada par à bandeja da relação de forma que une as duas palavras.',
      instrucao: 'Toque num par e depois na bandeja.',
      categorias: FORMA,
      itens: [
        it('emenda', 'emenda / ementa', 'par', c(73), '«emenda» e «ementa» (súmula do objeto de uma lei) só se parecem na forma: parônimos do MRPR.', par('emenda', 'ementa')),
        it('conserto', 'conserto / concerto', 'hom', c(68), '«conserto» (reparo) e «concerto» (apresentação musical) soam igual e se escrevem diferente: homófonas.', par('conserto', 'concerto')),
        it('pedra', 'pedra / pedreira', 'cog', c(79), '«pedra» e «pedreira» são da mesma família: o radical pedr- é comum às duas.', par('pedra', 'pedreira')),
        it('vultoso', 'vultoso / vultuoso', 'par', c(70), '«vultoso» (volumoso, de grande vulto) e «vultuoso» (inchado, congestionado) só se parecem na forma: parônimos.', par('vultoso', 'vultuoso')),
        it('sao', 'são (santo) / são (sadio)', 'hom', c(66), 'Mesma grafia e mesma pronúncia, sentidos sem ligação: homônimas perfeitas.', par('são (santo)', 'são (sadio)')),
      ],
    },
    {
      origem: INEDITO,
      mecanica: 'classificar',
      caso: 'Cinco pares vão à mesa de cotejo, e nem todos são de duas palavras. Leve cada par à bandeja da relação que une as duas formas.',
      instrucao: 'Toque num par e depois na bandeja.',
      categorias: FORMA_POLI,
      itens: [
        it('trafego', 'tráfego / tráfico', 'par', c(70), '«tráfego» (trânsito) e «tráfico» (comércio, em geral ilícito) só se parecem na forma: parônimos.', par('tráfego', 'tráfico')),
        it('rio', 'rio (curso de água) / rio (verbo rir)', 'hom', c(66), 'Mesma grafia e mesma pronúncia, sentidos sem ligação: duas palavras, homônimas perfeitas.', par('rio (água)', 'rio (rir)')),
        it('boca', 'boca (da pessoa) / boca (do túnel)', 'poli', c(85), 'A abertura do túnel lembra a boca da pessoa: os sentidos têm ligação perceptível, é uma só palavra polissêmica.', par('boca (pessoa)', 'boca (túnel)')),
        it('mar', 'mar / marinho', 'cog', c(79), '«mar» e «marinho» são da mesma família de palavras: mesma raiz.', par('mar', 'marinho')),
        it('cela', 'cela / sela', 'hom', c(68), '«cela» (cômodo de prisão) e «sela» (assento do cavaleiro) soam igual e se escrevem diferente: homófonas.', par('cela', 'sela')),
      ],
    },
  ],
});

// ---------- r6 · Relações de sentido ----------
const SENTIDO = [
  d('sin', 'Sinonímia', 'Equivalência ou proximidade de sentido, que só vale no contexto.', { sinal: '=', molde: 'equivalência' }),
  d('ant', 'Antonímia', 'Oposição de sentido.', { sinal: '↔', molde: 'oposição' }),
  d('hip', 'Hiperonímia e hiponímia', 'Inclusão: o termo geral contém o específico.', { curto: 'Hiperonímia', sinal: '⊃', molde: 'inclusão: geral ⊃ específico' }),
  d('campo', 'Campo semântico', 'Palavras ligadas por uma mesma área de sentido.', { sinal: '·', molde: 'mesma área de sentido' }),
];
// Os três tipos de antônimos (r6.2) e a escala de relações que a banca troca (r6.1, r6.3, r6.4).
const ANTONIMOS = [
  d('comp', 'Complementares', 'Negar um termo é afirmar o outro, sem meio-termo.', { sinal: '≠', molde: 'sem meio-termo' }),
  d('grad', 'Graduais', 'Há graus intermediários entre os dois termos.', { sinal: '…', molde: 'há graus no meio' }),
  d('rec', 'Recíprocos', 'Um termo supõe o outro, de pontos de vista inversos.', { sinal: '↔', molde: 'pontos de vista inversos' }),
];
const HIERARQUIA = [
  d('sin', 'Sinonímia', 'Equivalência ou proximidade de sentido, que só vale no contexto.', { sinal: '=', molde: 'equivalência' }),
  d('hip', 'Hiperonímia e hiponímia', 'Inclusão: o termo geral contém o específico.', { curto: 'Hiperonímia', sinal: '⊃', molde: 'inclusão: geral ⊃ específico' }),
  d('cohip', 'Co-hiponímia', 'Dois termos específicos sob o mesmo termo geral, sem que um contenha o outro.', { sinal: '∥', molde: 'mesmo termo geral, lado a lado' }),
  d('campo', 'Campo semântico', 'Palavras ligadas por uma mesma área de sentido.', { sinal: '·', molde: 'mesma área de sentido' }),
];

const r6 = pratica({
  nodeId: 'r6',
  title: 'Relações de sentido entre palavras',
  objetivo: 'Distinguir equivalência, oposição, inclusão e simples pertença à mesma área de sentido.',
  exemplo: {
    caso: 'Quatro pares vão à mesa de sentidos: «casa / lar», «presente / ausente», «fruta / pera» e «sessão / plenário».',
    modelo: {
      mecanica: 'associar',
      alvos: SENTIDO,
      itens: [
        it('casa', 'casa / lar', 'sin', c(89), '«casa» e «lar» são quase sinônimos: equivalem no sentido e diferem no valor afetivo.', par('casa', 'lar')),
        it('presente', 'presente / ausente', 'ant', c(96), '«presente» e «ausente» se opõem: negar um é afirmar o outro (complementares).', par('presente', 'ausente')),
        it('fruta', 'fruta / pera', 'hip', c(100), '«fruta» é o termo geral que contém «pera»: toda pera é fruta, não o inverso.', par('fruta', 'pera')),
        it('sessao2', 'sessão / plenário', 'campo', c(107), '«sessão» e «plenário» estão no conjunto de palavras ligadas por uma mesma área de sentido (sessão, plenário, quórum, votação).', par('sessão', 'plenário')),
      ],
    },
    passos: [
      { titulo: 'Equivalência', acao: 'Ligue «casa / lar» a Sinonímia.', resposta: { casa: 'sin' }, efeito: 'A figura põe o sinal de igual entre as duas.', porque: 'Os sentidos se equivalem; a diferença é de valor afetivo.' },
      { titulo: 'Oposição', acao: 'Ligue «presente / ausente» a Antonímia.', resposta: { casa: 'sin', presente: 'ant' }, efeito: 'A figura põe a seta de dois lados.', porque: 'Os sentidos se opõem.' },
      { titulo: 'Inclusão', acao: 'Ligue «fruta / pera» a Hiperonímia e hiponímia.', resposta: { casa: 'sin', presente: 'ant', fruta: 'hip' }, efeito: 'A figura mostra o geral contendo o específico.', porque: 'A relação é de inclusão, e não de equivalência: por isso o hiperônimo não é sinônimo do hipônimo.' },
      { titulo: 'Área de sentido', acao: 'Ligue «sessão / plenário» a Campo semântico.', resposta: { casa: 'sin', presente: 'ant', fruta: 'hip', sessao2: 'campo' }, efeito: 'A figura põe as duas lado a lado, na mesma área.', porque: 'O que une as duas é só a área de sentido, a atividade legislativa: não há equivalência, oposição nem inclusão.' },
    ],
    resumo: 'Sinonímia é equivalência, antonímia é oposição, hiperonímia e hiponímia são inclusão, e o campo semântico só reúne palavras da mesma área de sentido.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Quatro pares de palavras vão à mesa de sentidos. Ligue cada par à relação mais específica que une as duas palavras. Cada relação serve a um só par.',
    instrucao: 'Toque num par e depois na relação de sentido.',
    alvos: SENTIDO,
    itens: [
      it('falecer', 'falecer / morrer', 'sin', c(88), '«falecer» e «morrer» são quase sinônimos: equivalem no sentido e diferem no registro.', par('falecer', 'morrer')),
      it('comprar', 'comprar / vender', 'ant', c(98), '«comprar» e «vender» são antônimos recíprocos: um supõe o outro, de pontos de vista inversos.', par('comprar', 'vender')),
      it('documento', 'documento / memorando', 'hip', c(103), '«memorando», como «ofício», é hipônimo de «documento»: o termo geral contém o específico.', par('documento', 'memorando')),
      it('quorum', 'quórum / votação', 'campo', c(107), '«quórum» e «votação» estão no conjunto de palavras ligadas por uma mesma área de sentido (sessão, plenário, quórum, votação).', par('quórum', 'votação')),
    ],
  },
  exemplosExtras: [
    {
      origem: INEDITO,
      caso: 'Antonímia não é uma coisa só. Três pares de opostos vão à mesa de sentidos: «vivo / morto», «alto / baixo» e «dar / receber».',
      modelo: {
        mecanica: 'associar',
        alvos: ANTONIMOS,
        itens: [
          it('vivo', 'vivo / morto', 'comp', c(96), 'Negar um é afirmar o outro: quem não está vivo está morto. Antônimos complementares.', par('vivo', 'morto')),
          it('alto', 'alto / baixo', 'grad', c(97), 'Entre alto e baixo há graus: «não alto» não quer dizer necessariamente «baixo». Antônimos graduais.', par('alto', 'baixo')),
          it('dar', 'dar / receber', 'rec', [c(95), c(98)], 'Um supõe o outro, de pontos de vista inversos: se alguém dá, alguém recebe. Antônimos recíprocos.', par('dar', 'receber')),
        ],
      },
      passos: [
        { titulo: 'vivo / morto', acao: 'Ligue o par a Complementares.', resposta: { vivo: 'comp' }, efeito: 'A figura põe o sinal de diferente entre os dois.', porque: 'Não há meio-termo: negar um termo é afirmar o outro.' },
        { titulo: 'alto / baixo', acao: 'Ligue o par a Graduais.', resposta: { vivo: 'comp', alto: 'grad' }, efeito: 'A figura põe reticências entre os dois: há graus no meio.', porque: 'Há graus intermediários. É a pegadinha da prova: «não foi alto» não autoriza concluir «foi baixo».' },
        { titulo: 'dar / receber', acao: 'Ligue o par a Recíprocos.', resposta: { vivo: 'comp', alto: 'grad', dar: 'rec' }, efeito: 'A figura põe a seta de dois lados.', porque: 'É o mesmo fato visto pelos dois participantes: um termo supõe o outro.' },
      ],
      resumo: 'Complementares não têm meio-termo; graduais têm graus intermediários; recíprocos descrevem o mesmo fato de pontos de vista inversos.',
    },
    {
      origem: INEDITO,
      caso: 'Quatro pares, da relação mais forte à mais fraca: «comprido / longo», «expediente / ofício», «ofício / carta» e «povo / nação».',
      modelo: {
        mecanica: 'associar',
        alvos: HIERARQUIA,
        itens: [
          it('comprido', 'comprido / longo', 'sin', c(90), '«comprido» e «longo» são quase sinônimos: diferem na combinação (comprido para objeto, longo para tempo).', par('comprido', 'longo')),
          it('expediente', 'expediente / ofício', 'hip', c(102), '«expediente» é o termo geral que contém «ofício»: hiperônimo e hipônimo.', par('expediente', 'ofício')),
          it('carta', 'ofício / carta', 'cohip', c(103), '«ofício» e «carta» são hipônimos do mesmo hiperônimo, documento: co-hipônimos. Um não contém o outro.', par('ofício', 'carta')),
          it('povo', 'povo / nação', 'campo', c(110), '«povo» e «nação» estão no mesmo campo semântico; sinônimos só seriam se houvesse equivalência de sentido.', par('povo', 'nação')),
        ],
      },
      passos: [
        { titulo: 'Equivalência', acao: 'Ligue «comprido / longo» a Sinonímia.', resposta: { comprido: 'sin' }, efeito: 'A figura põe o sinal de igual entre os dois.', porque: 'Os sentidos se equivalem; a diferença está nas palavras com que cada um se combina.' },
        { titulo: 'Inclusão', acao: 'Ligue «expediente / ofício» a Hiperonímia e hiponímia.', resposta: { comprido: 'sin', expediente: 'hip' }, efeito: 'A figura mostra o geral contendo o específico.', porque: 'Todo ofício é expediente; nem todo expediente é ofício. A relação é assimétrica.' },
        { titulo: 'Lado a lado', acao: 'Ligue «ofício / carta» a Co-hiponímia.', resposta: { comprido: 'sin', expediente: 'hip', carta: 'cohip' }, efeito: 'A figura põe os dois no mesmo nível, abaixo do mesmo termo geral.', porque: 'Os dois cabem no mesmo termo geral, mas nenhum contém o outro: são irmãos, e não geral e específico.' },
        { titulo: 'Área de sentido', acao: 'Ligue «povo / nação» a Campo semântico.', resposta: { comprido: 'sin', expediente: 'hip', carta: 'cohip', povo: 'campo' }, efeito: 'A figura põe os dois na mesma área.', porque: 'Pertencer à mesma área de sentido é menos exigente que a sinonímia, que pede equivalência.' },
      ],
      resumo: 'Do mais forte ao mais fraco: sinonímia (equivalência), hiperonímia (inclusão), co-hiponímia (mesmo termo geral, sem inclusão) e campo semântico (só a mesma área).',
    },
  ],
  treinosExtras: [
    {
      origem: INEDITO,
      mecanica: 'associar',
      caso: 'Quatro pares de palavras vão à mesa de sentidos. Ligue cada par à relação mais específica que une as duas palavras. Cada relação serve a um só par.',
      instrucao: 'Toque num par e depois na relação de sentido.',
      alvos: SENTIDO,
      itens: [
        it('comecar', 'começar / iniciar', 'sin', [c(86), c(87)], '«começar» e «iniciar» têm a mesma referência e sentidos equivalentes: sinônimos, a confirmar pela substituição na frase.', par('começar', 'iniciar')),
        it('quente', 'quente / frio', 'ant', [c(95), c(97)], '«quente» e «frio» se opõem, com graus intermediários (morno): antônimos graduais.', par('quente', 'frio')),
        it('veiculo', 'veículo / carro', 'hip', [c(101), c(106)], '«veículo» é o termo geral que contém «carro»: todo carro é veículo, não o inverso. Por isso não são sinônimos.', par('veículo', 'carro')),
        it('urna', 'urna / eleitor', 'campo', c(107), '«urna» e «eleitor» não se equivalem nem se incluem: só pertencem à mesma área de sentido, a eleição.', par('urna', 'eleitor')),
      ],
    },
    {
      origem: INEDITO,
      mecanica: 'associar',
      caso: 'Quatro pares do vocabulário legislativo. Ligue cada par à relação mais específica que une as duas palavras; cada relação serve a um só par.',
      instrucao: 'Toque num par e depois na relação de sentido.',
      alvos: HIERARQUIA,
      itens: [
        it('adiar', 'adiar / postergar', 'sin', [c(87), c(91)], '«adiar» e «postergar» se equivalem: a troca na frase mantém o sentido e a correção. Sinônimos.', par('adiar', 'postergar')),
        it('parlamentar', 'parlamentar / deputado', 'hip', [c(99), c(101)], '«parlamentar» é o termo geral que contém «deputado»: todo deputado é parlamentar, nem todo parlamentar é deputado.', par('parlamentar', 'deputado')),
        it('senador', 'deputado / senador', 'cohip', c(103), '«deputado» e «senador» são hipônimos do mesmo hiperônimo, parlamentar: co-hipônimos. Nenhum contém o outro.', par('deputado', 'senador')),
        it('pauta', 'pauta / relator', 'campo', c(107), '«pauta» e «relator» não se equivalem nem se incluem: só pertencem à mesma área de sentido, a atividade legislativa.', par('pauta', 'relator')),
      ],
    },
  ],
});

export const LG35_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6]);

export const lg35Activities = () => criarAtividades({ practices: LG35_PRACTICES, topicId: LG35_TOPIC_ID, subjectId: fonte.materia, kitTitulo: KIT_TITULO });

export const recommendLg35Practice = criarValidador({
  topicId: LG35_TOPIC_ID, subjectId: fonte.materia, mapa: fonte, cartoes: fonte.cartoes,
  prefixosFonte: LG35_SOURCE_PREFIXES, rotulo: 'LG 3.5',
});
