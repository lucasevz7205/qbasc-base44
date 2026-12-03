// Figura das práticas RF 1.2 (modelos end-to-end) e RF 1.3 (LLMs de áudio nativo).
// Cada estação mostra o objeto do assunto que a decisão do aluno põe na bancada: espectrograma
// log-Mel, quadros e símbolos alinhados, fita CTC, ponteiro de quadro do RNN-T, fichas do histórico,
// tela de legenda, acervo e destino de treino, codificador Conformer, portão de detecção de voz,
// fones de cotejo, microfone, vetores de áudio e folha de transcrição.
// A figura sai do mesmo modelo que corrige (controles e escolhas); não recebe gabarito: a marca de
// acerto ou erro só entra quando quem chama informa a correção. Funções puras, sem DOM.

export const CENA_MODELOS = 'modelos';

const esc = texto => String(texto).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = valor => Math.round(valor * 10) / 10;
const texto = (x, y, conteudo, classe = 'rfm-rotulo', ancora = 'middle') =>
  `<text x="${n(x)}" y="${n(y)}" text-anchor="${ancora}" class="${classe}">${esc(conteudo)}</text>`;

// Quebra um rótulo em até duas linhas, por palavras.
function linhas(rotulo, limite = 27) {
  const palavras = String(rotulo).split(' ');
  const saida = [''];
  for (const palavra of palavras) {
    const atual = saida.at(-1);
    if (atual && (atual + ' ' + palavra).length > limite && saida.length < 2) saida.push(palavra);
    else saida[saida.length - 1] = atual ? atual + ' ' + palavra : palavra;
  }
  return saida;
}

const LARGURA = 130; // área útil de cada peça
const rodape = rotulo => rotulo ? texto(LARGURA / 2, 60, rotulo) : '';

// Onda sonora: fala (rajadas), pausa (linha quase reta) ou ruído (serrilhado uniforme).
function tracoOnda(tipo, x0, x1, meio, amplitude) {
  const pontos = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    let a;
    if (tipo === 'pausa') a = 0.04 * Math.sin(i * 2.1);
    else if (tipo === 'ruido') a = 0.28 * Math.sin(i * 2.9) * (i % 2 ? 1 : -0.7);
    else a = Math.sin(i * 1.9) * Math.max(0, Math.sin(t * Math.PI * 3)) ** 1.5;
    pontos.push(`${n(x0 + (x1 - x0) * t)},${n(meio - a * amplitude)}`);
  }
  return `<polyline points="${pontos.join(' ')}" class="rfm-onda rfm-onda--${tipo}"/>`;
}

const PECAS = {
  // Espectrograma log-Mel: uma coluna por quadro, cinco faixas de frequência.
  espectro({ q = 12, ruido = false, rotulo }) {
    const largura = 120 / q;
    let svg = '';
    for (let i = 0; i < q; i++) for (let j = 0; j < 5; j++) {
      const encoberto = ruido && i >= q / 2;
      const opacidade = encoberto ? 0.3 + 0.1 * ((i * 7 + j * 3) % 3) : 0.15 + 0.8 * Math.abs(Math.sin(i * 1.7 + j * 2.3));
      svg += `<rect x="${n(5 + i * largura)}" y="${4 + j * 8}" width="${n(largura - 0.8)}" height="7.2" class="rfm-mel" opacity="${n(opacidade)}"/>`;
    }
    if (ruido) for (let k = 0; k < 6; k++) svg += `<path d="M${68 + k * 10} 44l10-40" class="rfm-chiado"/>`;
    return svg + rodape(rotulo ?? `${q} quadros${ruido ? ', trecho com ruído' : ''}`);
  },
  onda({ tipo = 'fala', rotulo }) {
    return `<path d="M5 26H125" class="rfm-eixo"/>` + tracoOnda(tipo, 5, 125, 26, 18) +
      rodape(rotulo ?? { fala: 'som da gravação', pausa: 'pausa sem fala', ruido: 'ruído da gravação' }[tipo]);
  },
  // Folha de texto (transcrição, ata, documento).
  pagina({ rotulo = 'texto', linhas: quantas = 4 }) {
    let svg = `<path d="M44 2H78L88 12V48H44Z" class="rfm-folha"/><path d="M78 2V12H88" class="rfm-traco"/>`;
    for (let i = 0; i < quantas; i++) svg += `<path d="M50 ${n(18 + i * (26 / quantas))}H${i % 2 ? 76 : 82}" class="rfm-traco"/>`;
    return svg + rodape(rotulo);
  },
  // Fichas de símbolo (tokens). «∅» é o branco e vem tracejado.
  fichas({ v, rotulo }) {
    const larguras = v.map(valor => 9 + String(valor).length * 5.4);
    const total = larguras.reduce((soma, valor) => soma + valor + 3, -3);
    let x = (LARGURA - total) / 2, svg = '';
    v.forEach((valor, i) => {
      svg += `<rect x="${n(x)}" y="14" width="${n(larguras[i])}" height="18" rx="4" class="rfm-ficha${valor === '∅' ? ' rfm-ficha--branco' : ''}"/>` +
        texto(x + larguras[i] / 2, 26.5, valor, 'rfm-letra');
      x += larguras[i] + 3;
    });
    return svg + rodape(rotulo);
  },
  // Tela de legenda: o texto que a decisão põe na saída.
  tela({ texto: conteudo = '', nota }) {
    return `<rect x="10" y="2" width="110" height="36" rx="4" class="rfm-tela"/><path d="M58 38V44M46 45H84" class="rfm-traco"/>` +
      texto(65, 23.5, conteudo || '· · ·', conteudo ? 'rfm-letra' : 'rfm-letra rfm-letra--vazia') + rodape(nota);
  },
  // Três módulos: ajustados em separado (uma perda cada) ou treinados por uma perda conjunta.
  modulos({ juntos }) {
    let svg = '';
    for (const x of [6, 51, 96]) {
      svg += `<rect x="${x}" y="8" width="28" height="18" rx="3" class="rfm-caixa"/>`;
      if (!juntos) svg += `<path d="M${x + 6} 30a8 6 0 0 0 16 0" class="rfm-laco"/><path d="M${x + 22} 30l-3 4m3-4 3 3" class="rfm-laco"/>`;
    }
    if (juntos) svg += `<path d="M34 17H51M79 17H96" class="rfm-traco"/><path d="M110 28V40H20V30" class="rfm-laco"/><path d="M20 30l-3 5m3-5 3 5" class="rfm-laco"/>`;
    return svg + rodape(juntos ? 'uma perda para tudo' : 'um ajuste por módulo');
  },
  // Quadros em cima, símbolos embaixo e as ligações entre eles.
  alinhamento({ q, s, um }) {
    const lq = 120 / q, ls = 120 / s;
    let svg = '';
    for (let i = 0; i < q; i++) {
      const alvo = um ? i : Math.floor(i * s / q);
      const ligado = alvo < s;
      svg += `<rect x="${n(5 + i * lq)}" y="3" width="${n(lq - 0.8)}" height="9" class="rfm-mel${ligado ? '' : ' rfm-mel--solto'}" opacity="${ligado ? 0.75 : 0.3}"/>`;
      if (ligado) svg += `<path d="M${n(5 + (i + 0.5) * lq)} 12L${n(5 + (alvo + 0.5) * ls)} 32" class="rfm-fio"/>`;
    }
    for (let j = 0; j < s; j++) svg += `<rect x="${n(5 + j * ls + ls / 2 - 8)}" y="32" width="16" height="13" rx="3" class="rfm-ficha"/>`;
    return svg + rodape(um ? `${s} quadros ligados, ${q - s} sem símbolo` : `${q} quadros para ${s} símbolos`);
  },
  // Régua de quadros do codificador com o ponteiro no quadro em uso.
  ponteiro({ q, de = q - 2, ate = q + 2 }) {
    const total = ate - de + 1, largura = 120 / total;
    let svg = '';
    for (let i = 0; i < total; i++) {
      const quadro = de + i, atual = quadro === q;
      svg += `<rect x="${n(5 + i * largura)}" y="16" width="${n(largura - 2)}" height="20" rx="2" class="rfm-caixa${atual ? ' rfm-caixa--atual' : ''}"/>` +
        texto(5 + i * largura + (largura - 2) / 2, 30, quadro, 'rfm-letra');
      if (atual) svg += `<path d="M${n(5 + i * largura + (largura - 2) / 2 - 5)} 4h10l-5 9z" class="rfm-seta"/>`;
    }
    return svg + rodape(`codificador no quadro ${q}`);
  },
  // Acervo (som, com ou sem texto) encaminhado a um destino de treino.
  rota({ comTexto = false, riscado = false, destino }) {
    let svg = `<rect x="2" y="8" width="44" height="32" rx="4" class="rfm-caixa"/>` + tracoOnda('fala', 6, comTexto || riscado ? 26 : 42, 24, 9);
    if (comTexto || riscado) svg += `<path d="M30 14h12M30 20h9M30 26h12M30 32h7" class="rfm-traco"/>`;
    if (riscado) svg += `<path d="M27 36L45 11" class="rfm-risco"/>`;
    svg += `<path d="M48 24H62" class="rfm-traco"/><path d="M62 24l-5-3v6z" class="rfm-seta"/><rect x="64" y="8" width="64" height="32" rx="4" class="rfm-caixa rfm-caixa--atual"/>`;
    const partes = linhas(destino, 13);
    partes.forEach((parte, i) => { svg += texto(96, (partes.length === 1 ? 27 : 21) + i * 10, parte, 'rfm-letra rfm-letra--menor'); });
    return svg + rodape(riscado ? 'texto retirado do acervo' : comTexto ? 'som com legendas' : 'som sem transcrição');
  },
  // Codificador: janelas vizinhas (convolução) e arcos entre pontos distantes (autoatenção).
  bloco({ partes }) {
    let svg = `<rect x="6" y="2" width="118" height="46" rx="5" class="rfm-caixa"/>`;
    for (let i = 0; i < 12; i++) svg += `<circle cx="${17 + i * 8.7}" cy="38" r="1.7" class="rfm-ponto"/>`;
    if (partes.includes('conv')) for (let i = 0; i < 4; i++) svg += `<path d="M${15 + i * 26} 33v-5h21v5" class="rfm-fio"/>`;
    if (partes.includes('atenção')) svg += `<path d="M17 24Q65 -4 113 24M34 24Q65 6 95 24" class="rfm-laco"/>`;
    return svg + rodape(partes.includes('atenção') ? 'convolução + autoatenção' : 'só convolução');
  },
  // Detecção de atividade de voz: só os trechos com fala passam para a decodificação.
  portao() {
    return tracoOnda('fala', 4, 56, 24, 14) + `<path d="M62 4V44M68 4V44" class="rfm-traco"/><path d="M58 24H72" class="rfm-traco"/>` +
      `<rect x="76" y="14" width="14" height="20" rx="2" class="rfm-caixa rfm-caixa--atual"/><rect x="94" y="14" width="10" height="20" rx="2" class="rfm-caixa rfm-caixa--vazia"/><rect x="108" y="14" width="16" height="20" rx="2" class="rfm-caixa rfm-caixa--atual"/>` +
      rodape('só trechos com voz seguem');
  },
  // Fones sobre a gravação: a hipótese é conferida no som de origem.
  fones({ rotulo = 'hipótese conferida no áudio' }) {
    return `<path d="M24 28V22a14 14 0 0 1 28 0v6" class="rfm-laco"/><rect x="19" y="26" width="9" height="15" rx="3" class="rfm-ficha"/><rect x="48" y="26" width="9" height="15" rx="3" class="rfm-ficha"/>` +
      tracoOnda('fala', 66, 124, 26, 13) + rodape(rotulo);
  },
  // Módulo com nome (ASR, LLM) e o que ele devolve.
  modulo({ nome, sai }) {
    return `<rect x="8" y="6" width="50" height="36" rx="5" class="rfm-caixa rfm-caixa--atual"/>` + texto(33, 28.5, nome, 'rfm-letra') +
      `<path d="M60 24H76" class="rfm-traco"/><path d="M76 24l-5-3v6z" class="rfm-seta"/><path d="M82 8H112L120 16V42H82Z" class="rfm-folha"/><path d="M88 22h24M88 28h18M88 34h24" class="rfm-traco"/>` +
      rodape(sai);
  },
  // Som codificado: a onda vira vetores, sem passar por texto.
  vetores({ rotulo = 'vetores do próprio som' }) {
    let svg = tracoOnda('fala', 4, 52, 24, 14) + `<path d="M56 24H66" class="rfm-traco"/><path d="M66 24l-5-3v6z" class="rfm-seta"/>`;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) svg += `<rect x="${72 + i * 10}" y="${6 + j * 9}" width="8" height="7" rx="1.5" class="rfm-mel" opacity="${n(0.2 + 0.75 * Math.abs(Math.sin(i * 2.1 + j * 1.3)))}"/>`;
    return svg + rodape(rotulo);
  },
  // Microfone e a gravação de origem.
  mic({ rotulo = 'gravação' }) {
    return `<rect x="20" y="2" width="14" height="24" rx="7" class="rfm-ficha"/><path d="M15 18a12 12 0 0 0 24 0M27 30v8M18 39h18M23 9h8M23 14h8" class="rfm-traco"/>` +
      tracoOnda('fala', 48, 124, 22, 13) + rodape(rotulo);
  },
  // Fita CTC: um quadro por casa, colchete por grupo unido, grupo retirado riscado e texto montado.
  fita({ quadros, grupos = null, retirados = [], saida = null }) {
    const largura = Math.min(18, 126 / quadros.length), x0 = (LARGURA - largura * quadros.length) / 2;
    let svg = '';
    quadros.forEach((simbolo, i) => {
      svg += `<rect x="${n(x0 + i * largura)}" y="2" width="${n(largura - 1.5)}" height="15" rx="2.5" class="rfm-ficha${simbolo === '∅' ? ' rfm-ficha--branco' : ''}"/>` +
        texto(x0 + i * largura + (largura - 1.5) / 2, 13, simbolo, 'rfm-letra rfm-letra--menor');
    });
    let inicio = 0;
    (grupos ?? []).forEach((tamanho, g) => {
      const a = x0 + inicio * largura, b = x0 + (inicio + tamanho) * largura - 1.5;
      svg += `<path d="M${n(a)} 20v4H${n(b)}v-4" class="rfm-fio"/>`;
      if (retirados.includes(g)) svg += `<path d="M${n(a)} 9.5H${n(b)}" class="rfm-risco"/>`;
      inicio += tamanho;
    });
    svg += `<path d="M65 27v6" class="rfm-traco"/><path d="M65 35l-3-5h6z" class="rfm-seta"/>`;
    if (saida === null) svg += `<rect x="40" y="36" width="50" height="14" rx="3" class="rfm-caixa rfm-caixa--vazia"/>`;
    else svg += `<rect x="${n(65 - (12 + saida.length * 6) / 2)}" y="36" width="${12 + saida.length * 6}" height="14" rx="3" class="rfm-caixa rfm-caixa--atual"/>` + texto(65, 46.5, saida || 'vazio', 'rfm-letra rfm-letra--menor');
    return svg + rodape(!grupos ? `${quadros.length} quadros da gravação` : saida === null ? 'grupos unidos; falta retirar' : 'texto montado');
  },
};

const pecaSvg = peca => {
  const [tipo, opcoes = {}] = peca;
  if (!PECAS[tipo]) throw new Error('peça desconhecida na figura RF: ' + tipo);
  return `<g data-peca="${tipo}">${PECAS[tipo](opcoes)}</g>`;
};

const W = 150, H = 108, VAO = 16;

// Uma estação da bancada: moldura, número, rótulo do controle, a peça e, depois de conferir, a marca.
function estacao({ rotulo, peca, marca, numero }, x) {
  const estado = marca === true ? ' rfm-est--ok' : marca === false ? ' rfm-est--erro' : peca ? ' rfm-est--posta' : ' rfm-est--vazia';
  let svg = `<g transform="translate(${x},4)" class="rfm-est${estado}" data-estacao="${numero ?? 'origem'}">` +
    `<rect width="${W}" height="${H}" rx="8" class="rfm-moldura"/>`;
  const partes = linhas(rotulo);
  if (numero) svg += `<circle cx="13" cy="13" r="7.5" class="rfm-numero"/>` + texto(13, 16, numero, 'rfm-letra rfm-letra--menor');
  partes.forEach((parte, i) => { svg += texto(numero ? 25 : 10, (partes.length === 1 ? 16 : 11) + i * 9.5, parte, 'rfm-titulo', 'start'); });
  svg += `<g transform="translate(10,36)">${peca ? pecaSvg(peca) : `<rect x="20" y="6" width="90" height="38" rx="6" class="rfm-caixa rfm-caixa--vazia"/>` + rodape('sem peça na bancada')}</g>`;
  if (marca === true) svg += `<circle cx="${W - 13}" cy="13" r="8" class="rfm-marca"/><path d="M${W - 17} 13l3 3 5-6" class="rfm-marca-traco"/>`;
  if (marca === false) svg += `<circle cx="${W - 13}" cy="13" r="8" class="rfm-marca"/><path d="M${W - 16.5} 9.5l7 7m0-7-7 7" class="rfm-marca-traco"/>`;
  return svg + '</g>';
}

/**
 * @param {{ estacoes: Array<{rotulo: string, peca: Array|null, marca?: boolean}>, origem?: {rotulo: string, peca: Array}, label: string }} cena
 * @returns {string} SVG completo; `marca` só existe depois da correção.
 */
export function figuraRfModelos({ estacoes, origem = null, label }) {
  const todas = [...(origem ? [{ ...origem, numero: null }] : []), ...estacoes.map((item, i) => ({ ...item, numero: i + 1 }))];
  const largura = todas.length * W + (todas.length - 1) * VAO + 8;
  let corpo = '';
  todas.forEach((item, i) => {
    const x = 4 + i * (W + VAO);
    if (i) corpo += `<path d="M${x - VAO + 2} ${4 + H / 2}H${x - 5}" class="rfm-traco"/><path d="M${x - 1} ${4 + H / 2}l-6-3.5v7z" class="rfm-seta"/>`;
    corpo += estacao(item, x);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${H + 8}" role="img" aria-label="${esc(label)}" class="rfm-figura" data-cena="${CENA_MODELOS}">${corpo}</svg>`;
}

// RF 1.2 · treino: cada controle é uma estação; a peça é a da opção escolhida.
export function rf12Figura(panel, choices = [], { corrigido = false, label } = {}) {
  return figuraRfModelos({
    label: label ?? 'Bancada RF 1.2: ' + panel.skill,
    estacoes: panel.controls.map(([rotulo, , esperado], i) => ({
      rotulo,
      peca: Number.isInteger(choices[i]) ? panel.figura[i][choices[i]] : null,
      ...(corrigido && Number.isInteger(choices[i]) && { marca: choices[i] === esperado }),
    })),
  });
}

// RF 1.2 · exemplo resolvido: as peças do caso do exemplo, que não é o caso do treino.
export function rf12ExemploFigura(panel) {
  return figuraRfModelos({
    label: 'Exemplo resolvido RF 1.2: ' + panel.example[0],
    estacoes: panel.exemploFigura.map(([rotulo, peca]) => ({ rotulo, peca })),
  });
}

// RF 1.2 · CTC: a fita de quadros reage às junções e retiradas do aluno.
export function rf12FitaCtc({ quadros, grupos = null, retirados = [], saida = null, label = 'Fita CTC' }) {
  return figuraRfModelos({
    label,
    estacoes: [
      { rotulo: 'Quadros da gravação', peca: ['fita', { quadros }] },
      { rotulo: 'Unir repetições vizinhas', peca: grupos ? ['fita', { quadros, grupos }] : null },
      { rotulo: 'Retirar os brancos', peca: grupos && saida !== null ? ['fita', { quadros, grupos, retirados, saida }] : null },
    ],
  });
}

const PECA_POR_SINAL = { audio: ['onda', { tipo: 'fala', rotulo: 'chega o som' }], text: ['pagina', { rotulo: 'chega o texto' }] };

// RF 1.3: a gravação à esquerda e uma estação por conexão; `result` vem de routeRf13 depois de conferir.
export function rf13Figura(exercise, selection = [], result = null, { label } = {}) {
  return figuraRfModelos({
    label: label ?? 'Bancada RF 1.3: ' + exercise.prompt,
    origem: { rotulo: 'Gravação de origem', peca: ['mic', {}] },
    estacoes: exercise.controls.map((control, i) => {
      const opcao = control.options[selection[i]] ?? null;
      return {
        rotulo: control.label,
        peca: opcao ? opcao.peca ?? PECA_POR_SINAL[opcao.signal] : null,
        ...(result && opcao && { marca: result.matches[i] }),
      };
    }),
  });
}

export const contarNoSvg = (svg, classe) => (svg.match(new RegExp(classe + '(?![\\w-])', 'g')) || []).length;
