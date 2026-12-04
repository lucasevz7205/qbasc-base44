// Figura das práticas do LG 3.6 (compreensão interpretativa): a folha do texto em leitura, anotada.
// Objetos do assunto: a folha com o trecho lido, os enunciados com letra, o carimbo de margem que o
// aluno aplica a cada enunciado, os carimbos disponíveis ao lado e o grifo na palavra que aciona a
// leitura. A figura é plana (uma folha lida de frente) porque o que se lê é texto; desenhá-la em
// isometria tiraria a legibilidade sem acrescentar entendimento.
// Mesmo modelo, mesma imagem: o estado vem de modeloDaBancada, que chama corrigir. Antes de
// verificar, o carimbo é neutro e não há grifo; depois, cada carimbo recebe ✓ ou ✕ (ícone e cor).
import { modeloDaBancada, destinosDo, siglasDo } from '../kit-practice-engine.js';

export const LG36_CENA = 'leitura';
const W = 520;
const H = 325;
const FOLHA = { x: 8, y: 8, w: 380, h: 309 };
const TEXTO_X = 40;
const COLUNAS_ITEM = 38;
const COLUNAS_TRECHO = 56;

const esc = valor => String(valor).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Quebra por palavras em até `maximo` linhas; o que sobra vira reticências.
export function quebrar(texto, colunas, maximo = 2) {
  const linhas = [];
  let atual = '';
  for (const palavra of String(texto).split(/\s+/).filter(Boolean)) {
    const tentativa = atual ? atual + ' ' + palavra : palavra;
    if (tentativa.length <= colunas || !atual) atual = tentativa;
    else { linhas.push(atual); atual = palavra; }
  }
  if (atual) linhas.push(atual);
  if (linhas.length <= maximo) return linhas;
  const visiveis = linhas.slice(0, maximo);
  visiveis[maximo - 1] = visiveis[maximo - 1].slice(0, colunas - 1).trimEnd() + '…';
  return visiveis;
}

// Grifa a marca (palavra que aciona a leitura) dentro de uma linha já quebrada.
function comGrifo(linha, marcas) {
  let html = esc(linha);
  for (const marca of marcas) {
    const alvo = esc(marca);
    if (alvo && html.includes(alvo)) html = html.replace(alvo, '<tspan class="lg36-marca">' + alvo + '</tspan>');
  }
  return html;
}

const curto = destino => (destino.curto ?? destino.label).toUpperCase();

const CSS = `
.lg36 text{font-family:var(--font-serif,system-ui,sans-serif);fill:#1d2433}
.lg36 .lg36-mesa{fill:#18202e}
.lg36 .lg36-folha{fill:#f3ecdc;stroke:#c9bd9f;stroke-width:1}
.lg36 .lg36-dobra{fill:#d9cdb0;stroke:#c9bd9f;stroke-width:1}
.lg36 .lg36-sombra{fill:#000;opacity:.35}
.lg36 .lg36-pauta{stroke:#c9bd9f;stroke-width:1}
.lg36 .lg36-margem{stroke:#c98a8a;stroke-width:1}
.lg36 .lg36-titulo{font:700 9.5px var(--font-body,system-ui,sans-serif);letter-spacing:.09em;fill:#6b5a35}
.lg36 .lg36-trecho{font-size:12.5px;font-style:italic}
.lg36 .lg36-item{font-size:12.5px}
.lg36 .lg36-marca{font-weight:700;font-style:normal;fill:#8a3d00;text-decoration:underline}
.lg36 .lg36-letra-caixa{fill:#1d2433}
.lg36 .lg36-letra{font:700 11px var(--font-body,system-ui,sans-serif);fill:#f3ecdc;text-anchor:middle}
.lg36 .lg36-vaga{fill:none;stroke:#b3a584;stroke-width:1;stroke-dasharray:3 3}
.lg36 .lg36-carimbo rect{fill:none;stroke:#7a5c1e;stroke-width:1.6}
.lg36 .lg36-carimbo text{font:700 10.5px var(--font-body,system-ui,sans-serif);letter-spacing:.04em;fill:#7a5c1e;text-anchor:middle}
.lg36 .lg36-carimbo--ok rect{stroke:#1f7a55}
.lg36 .lg36-carimbo--ok text{fill:#1f7a55}
.lg36 .lg36-carimbo--erro rect{stroke:#a3263a;stroke-dasharray:5 2}
.lg36 .lg36-carimbo--erro text{fill:#a3263a}
.lg36 .lg36-selo--ok circle{fill:#1f7a55}
.lg36 .lg36-selo--erro circle{fill:#a3263a}
.lg36 .lg36-selo text{font:700 10px var(--font-body,system-ui,sans-serif);fill:#fff;text-anchor:middle}
.lg36 .lg36-cabo{fill:#3a2f1c;stroke:#7a5c1e;stroke-width:1}
.lg36 .lg36-base{fill:#243044;stroke:#c9a24a;stroke-width:1.2}
.lg36 .lg36-base-nome{font:700 10.5px var(--font-body,system-ui,sans-serif);letter-spacing:.03em;fill:#f3ecdc;text-anchor:middle}
.lg36 .lg36-ficha rect{fill:none;stroke:#c9a24a;stroke-width:1}
.lg36 .lg36-ficha text{font:700 9.5px var(--font-body,system-ui,sans-serif);fill:#c9a24a;text-anchor:middle}
.lg36 .lg36-ficha--ok rect{stroke:#4fc79a}.lg36 .lg36-ficha--ok text{fill:#4fc79a}
.lg36 .lg36-ficha--erro rect{stroke:#ff8a9a;stroke-dasharray:3 2}.lg36 .lg36-ficha--erro text{fill:#ff8a9a}
`;

function descrever(modelo, bancada) {
  const colocadas = bancada.destinos.flatMap(destino => destino.blocos.map(bloco => {
    const marca = bloco.ok == null ? '' : bloco.ok ? ' (correto)' : ' (errado)';
    return 'enunciado ' + bloco.sigla + ' com o carimbo ' + destino.label + marca;
  }));
  return 'Folha do texto em leitura com ' + modelo.itens.length + ' enunciados. '
    + (colocadas.length ? colocadas.join('; ') + '.' : 'Nenhum enunciado carimbado.')
    + (bancada.soltos.length ? ' Sem carimbo: ' + bancada.soltos.map(solto => solto.sigla).join(', ') + '.' : '');
}

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo (classificar ou comparar)
 * @param {object} resposta  destino escolhido por enunciado
 * @param {{ corrigido?: boolean, standalone?: boolean }} [opcoes]
 * @returns {string} SVG da folha anotada
 */
export function lg36Bench(modelo, resposta, { corrigido = false, standalone = false } = {}) {
  const bancada = modeloDaBancada(modelo, resposta, { corrigido });
  const destinos = destinosDo(modelo);
  const siglas = siglasDo(modelo);
  const porValor = new Map(destinos.map(destino => [destino.value, destino]));
  const okDe = new Map(bancada.destinos.flatMap(destino => destino.blocos.map(bloco => [bloco.id, bloco.ok])));
  const folha = modelo.folha ?? {};
  const marcasDoTrecho = corrigido ? folha.marcas ?? [] : [];
  const s = [];

  s.push('<rect class="lg36-mesa" x="0" y="0" width="' + W + '" height="' + H + '" rx="8"/>');
  s.push('<rect class="lg36-sombra" x="' + (FOLHA.x + 3) + '" y="' + (FOLHA.y + 4) + '" width="' + FOLHA.w + '" height="' + FOLHA.h + '" rx="2"/>');
  const fx = FOLHA.x + FOLHA.w;
  s.push('<path class="lg36-folha" d="M' + FOLHA.x + ' ' + FOLHA.y + 'H' + (fx - 16) + 'L' + fx + ' ' + (FOLHA.y + 16) + 'V' + (FOLHA.y + FOLHA.h) + 'H' + FOLHA.x + 'Z"/>');
  s.push('<path class="lg36-dobra" d="M' + (fx - 16) + ' ' + FOLHA.y + 'V' + (FOLHA.y + 16) + 'H' + fx + 'Z"/>');
  s.push('<line class="lg36-margem" x1="282" y1="' + (FOLHA.y + 30) + '" x2="282" y2="' + (FOLHA.y + FOLHA.h - 6) + '"/>');
  s.push('<text class="lg36-titulo" x="18" y="25">' + esc((folha.titulo ?? 'Texto em leitura').toUpperCase()) + '</text>');
  s.push('<text class="lg36-titulo" x="286" y="25">MARGEM</text>');
  s.push('<line class="lg36-pauta" x1="18" y1="30" x2="' + (fx - 10) + '" y2="30"/>');

  // Trecho lido (quando o caso tem um texto-base), em toda a largura da folha.
  let y = 34;
  const trecho = (folha.linhas ?? []).flatMap(linha => quebrar(linha, COLUNAS_TRECHO, 2));
  if (trecho.length) {
    trecho.forEach((linha, n) => {
      s.push('<text class="lg36-trecho" x="18" y="' + (y + 12 + n * 15) + '">' + comGrifo(linha, marcasDoTrecho) + '</text>');
    });
    y += trecho.length * 15 + 8;
    s.push('<line class="lg36-pauta" x1="18" y1="' + y + '" x2="' + (fx - 10) + '" y2="' + y + '"/>');
    y += 2;
  }

  // Enunciados com letra e, na margem, o carimbo aplicado.
  const passo = Math.min(56, (FOLHA.y + FOLHA.h - 4 - y) / modelo.itens.length);
  modelo.itens.forEach((item, n) => {
    const topo = y + n * passo;
    const meio = topo + passo / 2;
    const linhas = quebrar(item.label, COLUNAS_ITEM, 2);
    const base = meio - (linhas.length - 1) * 7 + 4;
    s.push('<g class="lg36-enunciado" data-item="' + esc(item.id) + '">');
    s.push('<rect class="lg36-letra-caixa" x="18" y="' + (meio - 8) + '" width="16" height="16" rx="3"/>');
    s.push('<text class="lg36-letra" x="26" y="' + (meio + 4) + '">' + esc(siglas.get(item.id)) + '</text>');
    linhas.forEach((linha, k) => {
      s.push('<text class="lg36-item" x="' + TEXTO_X + '" y="' + (base + k * 14) + '">' + comGrifo(linha, corrigido && item.marca ? [item.marca] : []) + '</text>');
    });
    const destino = porValor.get(resposta?.[item.id]);
    if (!destino) {
      s.push('<rect class="lg36-vaga" x="290" y="' + (meio - 10) + '" width="92" height="20" rx="3"/>');
    } else {
      const ok = okDe.get(item.id);
      const estado = ok == null ? '' : ok ? ' lg36-carimbo--ok' : ' lg36-carimbo--erro';
      s.push('<g class="lg36-carimbo' + estado + '" transform="rotate(-3 336 ' + meio + ')">'
        + '<rect x="290" y="' + (meio - 10) + '" width="92" height="20" rx="3"/>'
        + '<text x="336" y="' + (meio + 4) + '">' + esc(curto(destino)) + '</text></g>');
      if (ok != null) {
        s.push('<g class="lg36-selo lg36-selo--' + (ok ? 'ok' : 'erro') + '"><circle cx="279" cy="' + meio + '" r="7"/>'
          + '<text x="279" y="' + (meio + 3.5) + '">' + (ok ? '✓' : '✕') + '</text></g>');
      }
    }
    s.push('</g>');
    if (n < modelo.itens.length - 1) s.push('<line class="lg36-pauta" x1="18" y1="' + (topo + passo) + '" x2="' + (fx - 10) + '" y2="' + (topo + passo) + '"/>');
  });

  // Carimbos disponíveis, cada um com as letras dos enunciados que já marcou.
  const alto = (H - 16) / destinos.length;
  bancada.destinos.forEach((destino, n) => {
    const topo = 8 + n * alto;
    const baseY = topo + Math.min(14, alto * 0.24);
    s.push('<g class="lg36-carimbeira" data-destino="' + esc(destino.value) + '">');
    s.push('<rect class="lg36-cabo" x="444" y="' + topo + '" width="20" height="' + (baseY - topo + 2) + '" rx="4"/>');
    s.push('<rect class="lg36-base" x="398" y="' + baseY + '" width="112" height="20" rx="3"/>');
    s.push('<text class="lg36-base-nome" x="454" y="' + (baseY + 14) + '">' + esc(curto(porValor.get(destino.value))) + '</text>');
    destino.blocos.forEach((bloco, k) => {
      const x = 400 + k * 18;
      const estado = bloco.ok == null ? '' : bloco.ok ? ' lg36-ficha--ok' : ' lg36-ficha--erro';
      s.push('<g class="lg36-ficha' + estado + '"><rect x="' + x + '" y="' + (baseY + 24) + '" width="15" height="15" rx="3"/>'
        + '<text x="' + (x + 7.5) + '" y="' + (baseY + 35) + '">' + esc(bloco.sigla) + '</text></g>');
    });
    s.push('</g>');
  });

  return '<svg xmlns="http://www.w3.org/2000/svg" class="lg36" data-cena="' + LG36_CENA + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H
    + '" role="img" aria-label="' + esc(descrever(modelo, bancada)) + '">' + (standalone ? '<style>' + CSS + '</style>' : '') + s.join('') + '</svg>';
}

export const LG36_BENCH_CSS = CSS;
