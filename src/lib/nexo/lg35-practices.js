// Práticas visuais NEXO do LG 3.5 (grupos vocálicos, estrutura e formação de palavras, relações de
// forma e de sentido). Uma prática por Tópico direto do Núcleo (r1 a r6), com citações restritas
// aos cartões do próprio Tópico.
// Fonte: kit KIT-ARR-LG-3.5-grupos-vocalicos-e-estrutura-e-formacao-2026-12-03 da Central (mapa e
// cartões revisados). `lg35-fonte.json` guarda só o esqueleto do mapa e a fonte de cada cartão; o
// kit completo entra em src/data/kits pela importação, que é outra etapa.
// Campos que só a figura lê (anatomy/lg35-bench.mjs): `figura`, `vistas`, `par`, `partes`, `foco`
// e `revela` nos itens; `sinal`, `curto` e `molde` nos destinos. `revela` só aparece depois de conferir.
import fonte from './lg35-fonte.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const LG35_TOPIC_ID = 'lg-3-5';
export const LG35_SOURCE_PREFIXES = Object.freeze(['Etapa 12 · Cap. 3.5']);
const KIT_TITULO = 'LG 3.5 · A palavra: grupos vocálicos, estrutura, formação e relações';

const d = (value, label, desc, extra = {}) => ({ value, label, desc, ...extra });
const it = (id, label, expected, cartao, why, extra = {}) => ({ id, label, expected, cartao, why, ...extra });
const c = n => 'lg-3-5-c' + String(n).padStart(2, '0');

function pratica(p) {
  const usados = new Set([...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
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
    caso: 'Cinco palavras estão desmontadas na bancada, cada uma com uma peça em destaque. Dê a cada peça destacada o nome do morfema, pela função que ela cumpre. Cada nome serve a uma só peça.',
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
    caso: 'Cinco palavras chegam à bancada de montagem. Leve cada uma à bandeja do processo que a formou. Depois de conferir, a figura mostra de onde cada palavra veio.',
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
});

// ---------- r5 · Relações de forma ----------
const FORMA = [
  d('hom', 'Homônimas', 'Sentidos diferentes com a mesma grafia ou a mesma pronúncia.', { sinal: '=', molde: 'forma coincide' }),
  d('par', 'Parônimas', 'Formas semelhantes, mas não idênticas, na grafia ou na pronúncia.', { sinal: '≈', molde: 'forma só parecida' }),
  d('cog', 'Cognatas', 'Palavras da mesma família, com a mesma raiz.', { sinal: '√', molde: 'mesma raiz' }),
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
});

// ---------- r6 · Relações de sentido ----------
const SENTIDO = [
  d('sin', 'Sinonímia', 'Equivalência ou proximidade de sentido, que só vale no contexto.', { sinal: '=', molde: 'equivalência' }),
  d('ant', 'Antonímia', 'Oposição de sentido.', { sinal: '↔', molde: 'oposição' }),
  d('hip', 'Hiperonímia e hiponímia', 'Inclusão: o termo geral contém o específico.', { curto: 'Hiperonímia', sinal: '⊃', molde: 'inclusão: geral ⊃ específico' }),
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
      { titulo: 'Área de sentido', acao: 'Ligue «sessão / plenário» a Campo semântico.', resposta: { casa: 'sin', presente: 'ant', fruta: 'hip', sessao2: 'campo' }, efeito: 'A figura põe as duas lado a lado, na mesma área.', porque: 'O que une as duas é a área de sentido, como em sessão, plenário, quórum e votação.' },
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
});

export const LG35_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6]);

export const lg35Activities = () => criarAtividades({ practices: LG35_PRACTICES, topicId: LG35_TOPIC_ID, subjectId: fonte.materia, kitTitulo: KIT_TITULO });

export const recommendLg35Practice = criarValidador({
  topicId: LG35_TOPIC_ID, subjectId: fonte.materia, mapa: fonte, cartoes: fonte.cartoes,
  prefixosFonte: LG35_SOURCE_PREFIXES, rotulo: 'LG 3.5',
});
