// Objetos da estação de transcrição (RF 1.6 e RF 1.7): faixas que correm ao lado do monitor.
// Cada faixa tem duas fileiras: a VOZ (a onda sonora, uma barra por instante) e o TEXTO que o
// reconhecedor devolveu (uma plaquinha por instante, deslocada à direita pelo atraso). Assim o
// estilo de fala, o sotaque e a latência viram coisas que se enxergam na mesa, e não só frases na
// legenda. Tudo sai do estado já escolhido (ajustes, ordem, ativas), nunca do gabarito.
// Função pura: mesmo estado → mesmas faixas.

import { ramoDe } from './rf-legenda-util.mjs';

export const FAIXA_N = 46; // instantes por faixa
export const FALA = 30; // a fala ocupa os instantes 0..29; o resto é silêncio
const MINIMO = 0.12; // abaixo disso a barra é pausa

const vazio = () => Array.from({ length: FAIXA_N }, () => 0);
const nulos = () => Array.from({ length: FAIXA_N }, () => null);

// ---------- voz ----------

// Padrões de onda: cada estilo de fala tem a sua assinatura (regular, planejada, hesitante).
const PADROES = {
  lida: i => 0.55 + 0.08 * Math.sin(i * 1.1),
  preparada: i => 0.3 + 0.35 * Math.abs(Math.sin(i * 0.5)),
  espontanea: i => 0.18 + 0.6 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)),
  geral: i => 0.25 + 0.5 * Math.abs(Math.sin(i * 0.72)) * (0.55 + 0.45 * Math.sin(i * 0.31 + 0.4)),
  neutro: () => 0.22,
};
const PAUSAS = { lida: [], preparada: [10, 11, 21], espontanea: [5, 6, 14, 15, 23] };

/** Onda de uma fala de `fim` instantes (padrão `FALA`), com as pausas do estilo. */
export function voz(estilo = 'geral', { fim = FALA, pausas } = {}) {
  const padrao = PADROES[estilo] ?? PADROES.geral;
  const mudas = pausas ?? PAUSAS[estilo] ?? [];
  return vazio().map((_, i) => (i >= fim ? 0 : mudas.includes(i) ? 0.04 : Math.max(0.16, padrao(i))));
}

// ---------- texto ----------

/** Texto em fluxo: o instante i da voz aparece `atraso` instantes depois, no tom dado. */
export function textoEmFluxo(onda, atraso, tom = 'hi', { preencherPausas = false, tons = null } = {}) {
  const texto = nulos();
  onda.forEach((amplitude, i) => {
    const j = i + atraso;
    if (j >= FAIXA_N) return;
    if (amplitude > MINIMO || (preencherPausas && amplitude > 0 && i < FALA)) texto[j] = tons ? tons(i) : tom;
  });
  return texto;
}

/** Texto que só volta no fim do processamento: um bloco depois da fala (modo em lote). */
export function textoEmLote(tom = 'hi', atraso = 4) {
  return nulos().map((_, i) => (i >= FALA + atraso ? tom : null));
}

/** Texto devolvido em trechos: cada trecho de 10 instantes volta inteiro, depois de gravado. */
export function textoEmTrechos(onda, tom = 'hi', { trecho = 10, atraso = 4 } = {}) {
  const texto = nulos();
  for (let c = 0; c * trecho < FALA; c += 1) {
    const inicio = (c + 1) * trecho + atraso;
    for (let k = 0; k < trecho - 2; k += 1) if (inicio + k < FAIXA_N && onda[c * trecho + k] > MINIMO) texto[inicio + k] = tom;
  }
  return texto;
}

/** Marca erros (tom 'lo' em destaque) em `quantos` instantes espalhados do texto. */
export function comErros(texto, quantos) {
  const ocupados = texto.map((tom, i) => (tom ? i : -1)).filter(i => i >= 0);
  const marcado = [...texto];
  if (!ocupados.length || quantos <= 0) return marcado;
  for (let k = 0; k < quantos; k += 1) marcado[ocupados[Math.floor(((k + 0.5) * ocupados.length) / quantos)]] = 'erro';
  return marcado;
}

const faixa = (onda, texto, extra = {}) => ({ voz: onda, texto: texto ?? nulos(), cortes: [], ...extra });

// ---------- RF 1.6 ----------

const ESTILOS = ['lida', 'preparada', 'espontanea'];

function faixas16(practice, modo, ajustes) {
  const ramo = ramoDe(practice);
  if (ramo === 'r1') {
    const conjunto = ajustes.conjunto;
    const estilos = { lida: ['lida'], misto: ['lida', 'espontanea'], catalogo: ['neutro', 'neutro'] }[conjunto] ?? ['neutro'];
    const tom = { revisada: 'hi', automatica: 'mid' }[ajustes.referencia];
    return estilos.map(estilo => {
      const onda = voz(estilo);
      return faixa(onda, tom && conjunto ? textoEmFluxo(onda, 2, tom, { preencherPausas: true }) : null);
    });
  }
  if (ramo === 'r2') {
    if (modo === 'exemplo') {
      const erros = ajustes.taxa === 'porregiao' ? [2, 5, 2] : ajustes.taxa === 'geral' ? [3] : [0];
      return erros.map((quantos, i) => {
        const onda = voz('geral', { pausas: [4 + i * 3] });
        return faixa(onda, ajustes.taxa ? comErros(textoEmFluxo(onda, 2, 'hi', { preencherPausas: true }), quantos) : null);
      });
    }
    // Treino: dois grupos de pronúncia; cada decisão muda o texto devolvido para o grupo.
    const ondaA = voz('geral', { pausas: [8, 9] });
    const ondaB = voz('geral', { pausas: [18] });
    const erroA = ajustes.grupoA ? (ajustes.grupoA === 'adaptar' ? 2 : 6) : 0;
    const textoA = ajustes.grupoA ? comErros(textoEmFluxo(ondaA, 2, 'hi', { preencherPausas: true }), erroA) : null;
    const textoB = !ajustes.grupoB || ajustes.grupoB === 'descartar' ? null : comErros(textoEmFluxo(ondaB, 2, 'hi', { preencherPausas: true }), 1);
    return [faixa(ondaA, textoA), faixa(ondaB, textoB)];
  }
  if (ramo === 'r3') {
    if (modo === 'exemplo') {
      const onda = voz(ESTILOS.includes(ajustes.trecho) ? ajustes.trecho : 'neutro');
      return [faixa(onda, ESTILOS.includes(ajustes.trecho) ? textoEmFluxo(onda, 2, 'hi') : null)];
    }
    return ['A', 'B', 'C'].map(id => {
      const onda = voz(ESTILOS.includes(ajustes[id]) ? ajustes[id] : 'neutro');
      return faixa(onda, ESTILOS.includes(ajustes[id]) ? textoEmFluxo(onda, 2, 'mid') : null, { rotulo: id });
    });
  }
  if (ramo === 'r6') {
    const corte = ajustes.corte ?? ajustes.resumo;
    const tons = { propria: ['mid', 'hi'], mesma: ['hi', 'hi'], nenhuma: ['lo', 'lo'] }[ajustes.preparo] ?? ['mid', 'mid'];
    const lotes = { geral: [3], grupos: [1, 5], fornecedor: [2, 2] }[corte] ?? [0];
    return lotes.map((quantos, i) => {
      const onda = voz('geral', { pausas: [6 + i * 5] });
      return faixa(onda, corte ? comErros(textoEmFluxo(onda, 2, tons[i] ?? 'hi', { preencherPausas: true }), quantos) : null);
    });
  }
  return [];
}

// ---------- RF 1.7 ----------

const TEXTO_DO_MODO = {
  streaming: onda => textoEmFluxo(onda, 2, 'hi', { preencherPausas: true }),
  quase: onda => textoEmTrechos(onda, 'hi'),
  lote: () => textoEmLote('hi'),
};

const ATRASO_DO_BLOCO = { pequeno: 2, medio: 6, grande: 12 };
// Blocos pequenos trocam o texto mais vezes (muitas hipóteses em 'mid'); grandes chegam fixos e tarde.
const TONS_DO_BLOCO = {
  pequeno: i => (i % 3 === 0 ? 'mid' : 'hi'),
  medio: i => (i % 6 === 0 ? 'mid' : 'hi'),
  grande: () => 'hi',
};

function faixas17(practice, modo, ajustes, { ativas = 0, ordem, bloco }) {
  const ramo = ramoDe(practice);
  const onda = voz('geral', { pausas: [] });
  if (ramo === 'r1') {
    if (modo === 'exemplo') return [faixa(onda, TEXTO_DO_MODO[ajustes.uso]?.(onda) ?? null)];
    return ['A', 'B', 'C'].map(id => faixa(onda, TEXTO_DO_MODO[ajustes[id]]?.(onda) ?? null, { rotulo: id }));
  }
  if (ramo === 'r2') {
    const tons = { parcial: 'lo', revisao: 'mid', final: 'hi' };
    if (modo === 'exemplo') {
      const tom = [null, 'lo', 'mid', 'hi'][Math.max(0, Math.min(3, ativas))];
      return [faixa(onda, tom ? textoEmFluxo(onda, 2, tom, { preencherPausas: true }) : null)];
    }
    const sequencia = ordem?.length ? ordem : bloco.ordemInicial ?? bloco.etapas.map(e => e.id);
    const texto = nulos();
    sequencia.forEach((id, k) => {
      for (let i = 0; i < 10; i += 1) if (2 + k * 10 + i < FAIXA_N) texto[2 + k * 10 + i] = tons[id] ?? 'mid';
    });
    return [faixa(onda, texto)];
  }
  if (ramo === 'r3') {
    const pausa = [14, 15];
    const ondaPlenario = voz('geral', { pausas: pausa });
    const curtoParte = intervalo => intervalo === 'curto';
    const textoComCorte = (ondaFala, intervalo, criterio) => {
      if (!intervalo) return { texto: null, cortes: [] };
      const parte = curtoParte(intervalo) && criterio !== 'ritmo';
      return {
        texto: textoEmFluxo(ondaFala, 2, 'hi', { preencherPausas: !parte }),
        cortes: parte ? [15] : [],
      };
    };
    if (modo === 'exemplo') {
      const t = textoComCorte(ondaPlenario, ajustes.intervalo, ajustes.criterio);
      return [faixa(ondaPlenario, t.texto, { cortes: t.cortes })];
    }
    const ondaComando = voz('geral', { fim: 10, pausas: [] });
    const atrasoFim = { curto: 1, medio: 3, longo: 7 };
    const plenario = textoComCorte(ondaPlenario, ajustes.plenario, 'silencio');
    // O comando só é entregue depois do silêncio que fecha o segmento: o intervalo escolhido é o atraso.
    const comando = ajustes.comando ? textoEmFluxo(ondaComando, 10 + atrasoFim[ajustes.comando], 'hi') : null;
    return [faixa(ondaPlenario, plenario.texto, { cortes: plenario.cortes }), faixa(ondaComando, comando)];
  }
  if (ramo === 'r4') {
    const doBloco = bloco => (ATRASO_DO_BLOCO[bloco] === undefined ? null
      : textoEmFluxo(onda, ATRASO_DO_BLOCO[bloco], 'hi', { preencherPausas: true, tons: TONS_DO_BLOCO[bloco] }));
    if (modo === 'exemplo') return [faixa(onda, doBloco(ajustes.bloco))];
    return [faixa(onda, doBloco(ajustes.legenda), { rotulo: 'L' }), faixa(onda, doBloco(ajustes.registro), { rotulo: 'R' })];
  }
  if (ramo === 'r5') {
    // Troca em streaming: o áudio sobe enquanto o texto desce; os últimos trechos voltam como «não final».
    return [faixa(onda, textoEmFluxo(onda, 2, 'hi', { tons: i => (i >= 22 ? 'mid' : 'hi') }))];
  }
  if (ramo === 'r6') {
    const legenda = {
      todas: textoEmFluxo(onda, 2, 'hi', { tons: i => (i % 3 === 0 ? 'mid' : 'hi') }),
      estavel: textoEmFluxo(onda, 5, 'hi'),
      espera: textoEmTrechos(onda, 'hi'),
    }[ajustes.legenda] ?? null;
    const registro = { quase: textoEmTrechos(onda, 'hi'), streaming: textoEmFluxo(onda, 2, 'hi'), arquivo: textoEmLote('hi') }[ajustes.registro] ?? null;
    return [faixa(onda, legenda, { rotulo: 'L' }), faixa(onda, registro, { rotulo: 'R' })];
  }
  return [];
}

// ---------- livro (glossário e léxico) ----------

function livro16(practice, modo, ajustes, { ativas = 0, ordem, bloco }) {
  const ramo = ramoDe(practice);
  if (ramo === 'r5') {
    const etapas = modo === 'exemplo' ? ativas : (ordem?.length ?? bloco?.etapas?.length ?? 0);
    return { rotulo: 'Glossário', linhas: Math.max(0, Math.min(4, etapas)) };
  }
  if (ramo === 'r4') return { rotulo: 'Léxico', linhas: Object.values(ajustes).filter(Boolean).length };
  return null;
}

/**
 * @param {'rf16'|'rf17'} kit
 * @param {object} practice
 * @param {{ modo?: string, ajustes?: object, ativas?: number, ordem?: string[] }} estado
 * @returns {{ faixas: object[], livro: object|null }}
 */
export function objetosRf(kit, practice, { modo = 'treino', ajustes = {}, ativas = 0, ordem } = {}) {
  const bloco = modo === 'exemplo' ? practice.exemplo : practice.treino;
  const ctx = { ativas, ordem, bloco };
  if (kit === 'rf17') return { faixas: faixas17(practice, modo, ajustes, ctx), livro: null };
  return { faixas: faixas16(practice, modo, ajustes, ctx), livro: livro16(practice, modo, ajustes, ctx) };
}
