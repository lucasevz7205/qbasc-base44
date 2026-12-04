// Figura das práticas do LG 3.5: uma galé de composição tipográfica vista de frente. Cada linha é
// uma palavra do caso, em tipos móveis: à esquerda como chegou, à direita como fica com a decisão
// do aluno (cortada em sílabas, escrita com ou sem acento, desmontada em morfemas, ou o par ligado
// pelo sinal da relação). Função pura do mesmo modelo que corrige (corrigir, no motor); a marca de
// certo ou errado e o campo `revela` só entram com `corrigido`.
// A vista é frontal, e não isométrica, de propósito: o que se lê aqui é a própria palavra, e a letra
// deitada num plano isométrico ficaria ilegível no tamanho condensado da regra do NEXO.
import { corrigir, destinosDo, siglasDo } from '../kit-practice-engine.js';

export const LG35_BENCH_LABEL = 'Galé de palavras do LG 3.5';
export const LG35_CENA = 'palavra';

const COR = Object.freeze({
  fundo: '#0e1a28', regua: '#344E70', tipo: '#173653', letra: '#F1E8D5', apagado: '#BDB19C',
  ouro: '#D0B386', certo: '#7CC4A4', errado: '#A92E3A', tinta: '#0b1420',
});
const LARGURA_PADRAO = 600;
const TOPO = 28;
const LINHA = 47;
const X_SIGLA = 12;
const X_PALAVRA = 42;
const PASSO = 9.7; // largura de uma letra da fonte monoespaçada a 16 px
const MONO = "ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace";
const SANS = "'Open Sans', system-ui, 'Segoe UI', Arial, sans-serif";

const esc = texto => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const larguraDe = texto => Math.round([...String(texto)].length * PASSO + 14);

// Um tipo móvel: corpo, filete de luz em cima e a ranhura do tipo embaixo. Devolve o SVG e a largura.
function tipo(x, y, texto, { borda = COR.regua, cheio = COR.tipo, letra = COR.letra, tracejado = false } = {}) {
  const w = larguraDe(texto);
  return {
    w,
    svg: `<g><rect x="${x}" y="${y}" width="${w}" height="26" rx="3" fill="${cheio}" stroke="${borda}" stroke-width="1.5"${tracejado ? ' stroke-dasharray="4 3"' : ''}/>`
      + (tracejado ? '' : `<path d="M${x + 3} ${y + 3.5}H${x + w - 3}" stroke="${COR.letra}" stroke-opacity=".18"/><path d="M${x + 3} ${y + 22.5}H${x + w - 3}" stroke="${COR.tinta}" stroke-opacity=".55"/>`)
      + `<text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-family="${MONO}" font-size="16" fill="${letra}">${esc(texto)}</text></g>`,
  };
}

const sinalSvg = (x, y, sinal, cor) => `<text x="${x + 12}" y="${y + 19}" text-anchor="middle" font-family="${SANS}" font-size="18" font-weight="700" fill="${cor}">${esc(sinal)}</text>`;

// Como a palavra fica com a decisão tomada. Sem decisão, um molde vazio.
function decisaoSvg(item, destino, x0, y, cor) {
  let x = x0;
  const pecas = [];
  if (!destino) {
    // Par ainda sem relação: as duas palavras lado a lado, sem sinal. Palavra sem decisão: molde vazio.
    const vazio = { borda: COR.regua, cheio: 'none', letra: COR.apagado, tracejado: true };
    if (!item.par) return { svg: tipo(x, y, '···', vazio).svg, w: larguraDe('···') };
    const a = tipo(x, y, item.par[0]);
    const b = tipo(x + a.w + 24, y, item.par[1]);
    return { svg: a.svg + b.svg, w: a.w + 24 + b.w };
  }
  const por = (texto, opcoes) => { const t = tipo(x, y, texto, { borda: cor, ...opcoes }); pecas.push(t.svg); x += t.w; };
  if (item.vistas?.[destino.value]) {
    // O hífen da vista separa sílabas; com `inteira` (prefixo e hífen) ele é da própria palavra.
    const vista = item.vistas[destino.value];
    for (const silaba of item.inteira ? [vista] : vista.split('-')) { por(silaba); x += 4; }
  } else if (item.partes) {
    item.partes.forEach((parte, i) => {
      if (i === item.foco) por(parte, { cheio: cor, letra: COR.tinta });
      else por(parte, { borda: COR.regua, letra: COR.apagado });
      x += 4;
    });
  } else if (item.par && destino.sinal) {
    por(item.par[0]);
    pecas.push(sinalSvg(x, y, destino.sinal, cor));
    x += 24;
    por(item.par[1]);
  } else {
    por(item.figura ?? item.label);
  }
  return { svg: pecas.join(''), w: x - x0 };
}

function marcaSvg(X_MARCA, y, ok) {
  const cor = ok ? COR.certo : COR.errado;
  const traco = ok ? `M${X_MARCA - 6} ${y + 13}l4 5 8-10` : `M${X_MARCA - 5} ${y + 8}l10 10m0-10l-10 10`;
  return `<g class="${ok ? 'lg35-ok' : 'lg35-erro'}"><circle cx="${X_MARCA}" cy="${y + 13}" r="12" fill="${cor}"/><path d="${traco}" fill="none" stroke="${ok ? COR.tinta : COR.letra}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo (classificar, comparar ou associar)
 * @param {object} resposta  decisões do aluno
 * @param {{ corrigido?: boolean, width?: number }} [opcoes]
 */
export function lg35Bench(modelo, resposta, { corrigido = false, width = LARGURA_PADRAO } = {}) {
  const destinos = new Map(destinosDo(modelo).map(destino => [destino.value, destino]));
  const siglas = siglasDo(modelo);
  const correcao = corrigir(modelo, resposta);
  const itens = modelo.itens ?? [];
  const altura = TOPO + itens.length * LINHA + 8;
  // A largura sai do conteúdo do caso (todas as decisões possíveis), e não da decisão do momento:
  // a figura fica o mais estreita que o texto permite e não muda de tamanho enquanto se decide.
  const pares = itens.length > 0 && itens.every(item => item.par);
  const X_DECISAO = pares ? X_PALAVRA : X_PALAVRA + Math.max(...itens.map(item => larguraDe(item.figura ?? item.label))) + 30;
  const X_SETA = X_DECISAO - 17;
  const escolhas = [null, ...destinos.values()];
  const maiorDecisao = Math.max(...itens.flatMap(item => escolhas.map(destino => decisaoSvg(item, destino, 0, 0, COR.ouro).w)));
  const maiorRodape = Math.max(...itens.flatMap(item => [...destinos.values()].flatMap(destino =>
    [destino.molde, item.revela].map(extra => ('Errado: ' + (destino.curto ?? destino.label) + (extra ? ' · ' + extra : '')).length)))) * 6.9;
  const LARGURA = Math.ceil(Math.max(X_DECISAO + maiorDecisao + 44, X_PALAVRA + maiorRodape + 10, X_DECISAO + 150));
  const X_MARCA = LARGURA - 24;
  const decididas = itens.filter(item => resposta?.[item.id] != null).length;

  const linhas = itens.map((item, n) => {
    const y0 = TOPO + n * LINHA;
    const y = y0 + 4;
    const destino = destinos.get(resposta?.[item.id]) ?? null;
    const ok = corrigido && destino ? correcao.items.find(linha => linha.id === item.id)?.ok ?? null : null;
    const cor = ok == null ? COR.ouro : ok ? COR.certo : COR.errado;
    const estado = !destino ? 'sem-decisao' : ok == null ? 'decidida' : ok ? 'certa' : 'errada';
    const nome = destino ? destino.curto ?? destino.label : 'sem decisão';
    const complemento = !destino ? '' : corrigido && item.revela ? item.revela : destino.molde ?? '';
    const rodape = destino && corrigido ? (ok ? 'Certo: ' : 'Errado: ') : '';
    return `<g data-item="${esc(item.id)}" data-estado="${estado}"${destino ? ` data-decisao="${esc(destino.value)}"` : ''}>`
      + `<path d="M6 ${y0 + LINHA - 0.5}H${LARGURA - 6}" stroke="${COR.regua}" stroke-opacity=".7"/>`
      + `<rect x="${X_SIGLA}" y="${y + 2}" width="22" height="22" rx="4" fill="none" stroke="${COR.ouro}"/>`
      + `<text x="${X_SIGLA + 11}" y="${y + 18}" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="700" fill="${COR.ouro}">${esc(siglas.get(item.id) ?? '')}</text>`
      + (pares ? '' : tipo(X_PALAVRA, y, item.figura ?? item.label).svg
        + `<path d="M${X_SETA} ${y + 7}l6 6-6 6" fill="none" stroke="${destino ? cor : COR.regua}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)
      + decisaoSvg(item, destino, X_DECISAO, y, cor).svg
      + (ok == null ? '' : marcaSvg(X_MARCA, y, ok))
      + `<text x="${X_PALAVRA}" y="${y + 39}" font-family="${SANS}" font-size="13" fill="${destino ? cor === COR.errado ? '#E58A93' : cor : COR.apagado}">`
      + `<tspan font-weight="700">${esc(rodape + nome)}</tspan>${complemento ? `<tspan fill="${COR.apagado}"> · ${esc(complemento)}</tspan>` : ''}</text>`
      + '</g>';
  }).join('');

  const parafuso = (x, y) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${COR.regua}"/><circle cx="${x}" cy="${y}" r=".8" fill="${COR.fundo}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGURA} ${altura}" width="${width}" height="${Math.round(altura * width / LARGURA)}" role="img" data-cena="${LG35_CENA}" data-corrigido="${corrigido ? 'sim' : 'nao'}">`
    + `<title>${esc(LG35_BENCH_LABEL)}: ${decididas} de ${itens.length} palavras com decisão</title>`
    + `<rect x="1" y="1" width="${LARGURA - 2}" height="${altura - 2}" rx="8" fill="${COR.fundo}" stroke="${COR.regua}" stroke-width="2"/>`
    + `<path d="M6 ${TOPO - 0.5}H${LARGURA - 6}" stroke="${COR.regua}"/>`
    + parafuso(9, 9) + parafuso(LARGURA - 9, 9) + parafuso(9, altura - 9) + parafuso(LARGURA - 9, altura - 9)
    + (pares ? '' : `<text x="${X_PALAVRA}" y="19" font-family="${SANS}" font-size="11" letter-spacing="1" fill="${COR.apagado}">CHEGOU</text>`)
    + `<text x="${X_DECISAO}" y="19" font-family="${SANS}" font-size="11" letter-spacing="1" fill="${COR.apagado}">${pares ? 'O PAR E A SUA DECISÃO' : 'COM A SUA DECISÃO'}</text>`
    + linhas
    + '</svg>';
}
