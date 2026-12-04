// Geometria do astrolábio dos menus radiais, em marcação SVG pura (sem React), para poder ser
// conferida fora do app. Coordenadas com origem no centro; 0° = direita, -90° = topo.
const pol = (r, deg) => { const a = (deg * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
const f = n => Math.round(n * 100) / 100;
const ring = (cy, r1, r2) =>
  `M${f(-r1)} ${f(cy)}a${f(r1)} ${f(r1)} 0 1 0 ${f(2 * r1)} 0a${f(r1)} ${f(r1)} 0 1 0 ${f(-2 * r1)} 0Z` +
  `M${f(-r2)} ${f(cy)}a${f(r2)} ${f(r2)} 0 1 0 ${f(2 * r2)} 0a${f(r2)} ${f(r2)} 0 1 0 ${f(-2 * r2)} 0Z`;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// Régua contra-cambiada: dois braços com a aresta de leitura na mesma linha que passa pelo centro,
// cada um com o corpo de um lado dela. No centro os ombros formam um degrau de 98° com a aresta,
// o que dá à peça o perfil em "Z". O braço dianteiro (ponta) é o que indica a opção.
export function pointerMarkup({ hub, to }) {
  const w = 13, c = 17, tail = hub + 32;
  const s = w * Math.tan((8 * Math.PI) / 180);        // recuo do ombro para o ângulo de 98°
  const body = `M${to} 0L${to - 15} ${w}L${-c} ${w}L${f(-c - s)} 0L${-tail} 0L${-tail + 15} ${-w}L${c} ${-w}L${f(c + s)} 0Z`;
  let marks = '';
  for (let x = hub + 8, i = 0; x < to - 18; x += 5, i++) marks += `<line class="qb-radial__alidade-mark" x1="${x}" y1="0.8" x2="${x}" y2="${i % 5 === 0 ? 9.5 : 5}"/>`;
  for (let x = hub + 6; x < tail - 16; x += 5) marks += `<line class="qb-radial__alidade-mark" x1="${-x}" y1="-0.8" x2="${-x}" y2="-5"/>`;
  return `<path class="qb-radial__alidade-arm" d="${body}"/>` +
    `<line class="qb-radial__alidade-edge" x1="${-tail}" y1="0" x2="${to}" y2="0"/>` + marks +
    `<circle class="qb-radial__alidade-pin" r="10.5"/><circle class="qb-radial__alidade-mark" r="6.6" fill="none"/>` +
    `<path class="qb-radial__alidade-core" d="M-9 -1.9L7.5 -1L7.5 1L-9 1.9Z" transform="rotate(52) scale(1.3)"/><circle class="qb-radial__alidade-core" r="3"/>`;
}

// Face em três camadas, de baixo para cima: tímpano gravado (linhas finas), rete vazada (faixas
// cheias que encobrem o tímpano e umas às outras) e, na borda, o limbo da mater com as horas.
export function faceMarkup({ hub, band, outer, id }) {
  // Limbo: faixa das horas (24 casas com numerais) e, por dentro, a escala de graus.
  let limb = `<circle r="${outer}"/><circle r="${outer - 12}"/><circle r="${outer - 16.5}"/>`;
  let nums = '';
  for (let d = 0; d < 360; d += 2.5) {
    const [x1, y1] = pol(outer - 12, d), [x2, y2] = pol(outer - (d % 5 === 0 ? 16.5 : 14.4), d);
    limb += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
    if (d % 15 === 0) {
      const [a, b] = pol(outer, d), [p, q] = pol(outer - 12, d);
      limb += `<line x1="${f(a)}" y1="${f(b)}" x2="${f(p)}" y2="${f(q)}"/>`;
      const m = d + 7.5, [tx, ty] = pol(outer - 6, m);
      nums += `<text x="${f(tx)}" y="${f(ty)}" transform="rotate(${m + 90} ${f(tx)} ${f(ty)})">${ROMAN[((d / 15) + 6) % 12]}</text>`;
    }
  }

  // Tímpano: almucântaras em torno do zênite, arcos de azimute que passam por ele, trópicos e
  // equador concêntricos, e as linhas de horas desiguais abaixo do horizonte.
  const zen = -band * 0.36;
  let tymp = '';
  for (let i = 0; i < 13; i++) tymp += `<circle cy="${f(zen + i * band * 0.05)}" r="${f(band * (0.06 + i * 0.095))}"/>`;
  [0.18, 0.4, 0.68, 1.05, 1.6, 2.7].forEach(k => [-1, 1].forEach(sg => {
    tymp += `<circle cx="${f(sg * k * band)}" cy="${f(zen + band * 0.9)}" r="${f(Math.hypot(k * band, band * 0.9))}"/>`;
  }));
  tymp += `<circle r="${f(band * 0.44)}"/><circle r="${f(band * 0.68)}"/>`;
  [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].forEach(k => { tymp += `<path d="M${f(k * hub * 0.19)} ${f(hub * 0.6)}Q${f(k * band * 0.17)} ${f(band * 0.72)} ${f(k * band * 0.215)} ${f(band)}"/>`; });

  // Rete: aro externo, barras em cruz e, por cima de tudo, a eclíptica excêntrica com suas divisões.
  const re = band * 0.66, ey = -(band - re), ew = 13, rw = 11;
  let ecl = '';
  for (let d = 0; d < 360; d += 5) {
    const [x1, y1] = pol(re, d), [x2, y2] = pol(re - (d % 30 === 0 ? ew : d % 10 === 0 ? ew * 0.5 : ew * 0.28), d);
    ecl += `<line x1="${f(x1)}" y1="${f(y1 + ey)}" x2="${f(x2)}" y2="${f(y2 + ey)}"/>`;
    const [a, b] = pol(band - rw, d), [p, q] = pol(band - rw + (d % 15 === 0 ? 5 : 2.6), d);
    ecl += `<line x1="${f(a)}" y1="${f(b)}" x2="${f(p)}" y2="${f(q)}"/>`;
  }
  const flame = 'M0 0q6 -7 0 -15q10 4 7.5 15z';
  const stars = [[0.3, 24, 60], [0.42, 62, 215], [0.26, 118, 20], [0.4, 156, 190], [0.3, 203, 150], [0.24, 248, 300], [0.42, 292, 110], [0.28, 334, 260]]
    .map(([t, d, rot]) => { const [x, y] = pol(hub + (band - hub) * t, d); return `<path d="${flame}" transform="translate(${f(x)} ${f(y)}) rotate(${rot})"/>`; }).join('');

  return `<defs><clipPath id="${id}"><circle r="${band}"/></clipPath></defs>` +
    `<g class="qb-radial__face-limb">${limb}</g><g class="qb-radial__face-num">${nums}</g>` +
    `<g clip-path="url(#${id})"><g class="qb-radial__face-tympan">${tymp}</g>` +
    `<g class="qb-radial__face-rete">` +
    `<path d="${ring(0, band, band - rw)}"/>` +
    `<rect x="${-band + 6}" y="-4.5" width="${2 * band - 12}" height="9"/><rect x="-4.5" y="${-band + 6}" width="9" height="${2 * band - 12}"/>` +
    stars +
    `<path d="${ring(ey, re, re - ew)}"/><g class="qb-radial__face-cut">${ecl}</g>` +
    `</g></g>`;
}
