// NEXO do RF 4.1 (LGPD na transcrição e na IA): bancada de transcrição e guarda.
// Origem: piloto montado pelo Fable da API (HTML único, 10/12/2026), portado para o app sem mudar
// o conteúdo jurídico. Aqui ficam o estado, o modelo que a figura e o indicador leem, o texto das
// decisões e o desenho isométrico. A figura sai com classes (cores do DS no CSS), nunca com cor solta.
// Função pura: sem interface e sem efeitos colaterais.
import rf41Mapa from '../../data/kits/rf/rf-4-1/mapa.json' with { type: 'json' };

const topicId = 'rf-4-1';
const subjectId = 'rf';

// ---------- projeção isométrica e primitivas ----------
// Tons da figura: k (traço mais escuro) … t (mais claro). O CSS mistura --text-on-paper e --surface-paper.
const M = { base: ['l', 'm', 'd'], body: ['t', 'm', 'd'], dark: ['m', 'd', 'k'], paper: ['t', 'l', 'm'] };
const U = 22, OX = 162, OY = 50, CX = 0.866 * U, SY = 0.5 * U;
function P(x, y, z) { return [OX + (x - y) * CX, OY + (x + y) * SY - (z || 0) * U]; }
function f(n) { return Math.round(n * 10) / 10; }
function pts(a) { return a.map(([x, y, z]) => { const q = P(x, y, z); return f(q[0]) + ',' + f(q[1]); }).join(' '); }
// mod: edge (contorno), thin (contorno leve), none (sem contorno), shadow (sombra), slot (abertura do conector)
function poly(a, tone, mod = 'edge') { return '<polygon points="' + pts(a) + '" class="r41-f-' + tone + ' r41-' + mod + '"/>'; }
function box(x, y, z, dx, dy, dz, m) {
  const x1 = x + dx, y1 = y + dy, z1 = z + dz;
  return poly([[x, y1, z], [x1, y1, z], [x1, y1, z1], [x, y1, z1]], m[1]) +
    poly([[x1, y, z], [x1, y1, z], [x1, y1, z1], [x1, y, z1]], m[2]) +
    poly([[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]], m[0]);
}
function pl(a, cls) { return '<polyline points="' + pts(a) + '" class="' + cls.split(' ').map(c => 'r41-' + c).join(' ') + '"/>'; }
function ell(x, y, z, r, tone, mod = 'edge') {
  const c = P(x, y, z);
  return '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="' + f(r * 1.4142 * CX) + '" ry="' + f(r * 1.4142 * SY) + '" class="r41-f-' + tone + ' r41-' + mod + '"/>';
}
function cyl(x, y, z, r, h, m) {
  const b = P(x, y, z), t = P(x, y, z + h), rx = r * 1.4142 * CX, ry = r * 1.4142 * SY;
  return '<path d="M' + f(b[0] - rx) + ' ' + f(b[1]) + 'A' + f(rx) + ' ' + f(ry) + ' 0 0 0 ' + f(b[0] + rx) + ' ' + f(b[1]) +
    'L' + f(t[0] + rx) + ' ' + f(t[1]) + 'L' + f(t[0] - rx) + ' ' + f(t[1]) + 'Z" class="r41-f-' + m[1] + ' r41-edge"/>' + ell(x, y, z + h, r, m[0]);
}
function screw(x, y, z) { return ell(x, y, z, 0.07, 'm'); }

// ---------- peças ----------
function gBase(m) {
  let s = '';
  s += poly([[0.4, 0.4, -0.9], [12.2, 0.4, -0.9], [12.2, 7.2, -0.9], [0.4, 7.2, -0.9]], 'k', 'shadow');
  s += box(0.4, 0.4, -0.9, 11.2, 6.2, 0.3, M.dark);
  s += box(0, 0, -0.6, 12, 7, 0.6, M.base);
  s += pl([[0, 7, -0.3], [12, 7, -0.3]], 'seam') + pl([[12, 0, -0.3], [12, 7, -0.3]], 'seam');
  s += poly([[0.3, 0.3, 0], [11.7, 0.3, 0], [11.7, 6.7, 0], [0.3, 6.7, 0]], 'none', 'thin');
  s += screw(0.5, 0.5, 0) + screw(11.5, 0.5, 0) + screw(11.5, 6.5, 0) + screw(0.5, 6.5, 0);
  // encaixes da guia de princípios
  s += poly([[3.0, 2.15, 0], [3.3, 2.15, 0], [3.3, 2.3, 0], [3.0, 2.3, 0]], 'd', 'none');
  s += poly([[3.0, 2.9, 0], [3.3, 2.9, 0], [3.3, 3.05, 0], [3.0, 3.05, 0]], 'd', 'none');
  // canaletas no tampo
  const gc = [[5.8, 3.85, 0], [5.8, 6.1, 0]], gf = [[9.7, 2.6, 0], [10.85, 2.6, 0], [10.85, 2.42, 0]], gt = [[9.9, 2.6, 0], [9.9, 4.5, 0], [10.05, 4.5, 0]];
  s += pl(gc, 'groove') + pl(gf, 'groove') + pl(gt, 'groove');
  if (m.flowFinal) s += pl(gf, 'flow');
  if (m.flowTemp) s += pl(gt, 'flow');
  return s;
}

function gReel(m) {
  let s = '';
  const z0 = (m.d1 === 'consent') ? 1.0 : 0.5, cx = 1.7, cy = 2.6;
  s += box(0.7, 1.6, 0, 2.0, 2.0, 0.5, M.body);
  s += screw(0.9, 1.8, 0.5) + screw(2.5, 1.8, 0.5) + screw(2.5, 3.4, 0.5) + screw(0.9, 3.4, 0.5);
  if (m.d1 === 'consent') { // pino removível com puxador
    s += box(1.58, 2.48, 0.5, 0.24, 0.24, 0.5, M.dark);
    s += box(1.64, 2.72, 0.74, 0.12, 1.0, 0.1, M.dark);
    s += box(1.55, 3.62, 0.68, 0.3, 0.2, 0.22, M.dark);
  }
  s += cyl(cx, cy, z0, 0.85, 0.07, ['l', 'm']);
  s += cyl(cx, cy, z0 + 0.07, 0.66, 0.22, ['d', 'k']);
  s += cyl(cx, cy, z0 + 0.29, 0.85, 0.06, ['t', 'l']);
  for (let i = 0; i < 3; i++) { const a = (90 + i * 120) * Math.PI / 180; s += ell(cx + 0.5 * Math.cos(a), cy + 0.5 * Math.sin(a), z0 + 0.35, 0.14, 'l'); }
  if (m.restricted) { // cinta e lacre: acesso restrito
    s += poly([[0.86, 2.48, z0 + 0.352], [2.54, 2.48, z0 + 0.352], [2.54, 2.72, z0 + 0.352], [0.86, 2.72, z0 + 0.352]], 'k');
    s += box(1.52, 2.42, z0 + 0.35, 0.36, 0.36, 0.14, M.dark);
  } else { s += cyl(cx, cy, z0 + 0.35, 0.2, 0.08, M.dark); }
  if (m.d1 === 'livre') { // ponta de fita escapando pela borda
    s += pl([[1.7, 3.45, z0 + 0.18], [1.75, 4.5, 0.03], [1.35, 5.7, 0.03], [1.6, 7.0, 0.02], [1.6, 7.2, -0.5]], 'tape loose');
  }
  const zr = z0 + 0.18;
  const tp = (m.d1 === 'consent') ? [[2.5, 2.6, zr], [3.2, 2.6, 0.58], [4.6, 2.6, 0.8]] : [[2.5, 2.6, zr], [3.15, 2.6, 0.8], [4.6, 2.6, 0.8]];
  if (m.d1 === 'dever') s += box(3.0, 2.15, 0, 0.3, 0.15, 1.05, M.body);
  s += pl(tp, 'tape' + (m.d1 === 'consent' ? ' loose' : ''));
  if (m.flowIn) s += pl(tp, 'flow');
  if (m.d1 === 'dever') {
    s += box(3.0, 2.9, 0, 0.3, 0.15, 1.05, M.body);
    s += box(3.0, 2.15, 1.05, 0.3, 0.9, 0.12, M.dark);
    for (let i = 0; i < 3; i++) s += ell(3.15, 2.35 + i * 0.25, 1.17, 0.05, 't');
  }
  return s;
}

function gModule(m) {
  let s = box(4.6, 1.4, 0, 2.4, 2.4, 1.3, M.body);
  s += poly([[4.85, 1.65, 1.3], [6.75, 1.65, 1.3], [6.75, 3.55, 1.3], [4.85, 3.55, 1.3]], 'none', 'thin');
  s += poly([[5.0, 2.45, 1.3], [6.6, 2.45, 1.3], [6.6, 2.75, 1.3], [5.0, 2.75, 1.3]], 'k'); // janela
  if (m.flowLocal) s += pl([[5.05, 2.6, 1.3], [6.55, 2.6, 1.3]], 'flow');
  s += screw(4.75, 1.55, 1.3) + screw(6.85, 1.55, 1.3) + screw(6.85, 3.65, 1.3) + screw(4.75, 3.65, 1.3);
  for (let i = 0; i < 4; i++) { const z = 0.25 + i * 0.15; s += pl([[4.85, 3.8, z], [5.4, 3.8, z]], 'vent'); }
  s += poly([[5.6, 3.8, 0.14], [6.0, 3.8, 0.14], [6.0, 3.8, 0.46], [5.6, 3.8, 0.46]], 'k');
  s += poly([[7.0, 2.3, 0.7], [7.0, 2.9, 0.7], [7.0, 2.9, 0.9], [7.0, 2.3, 0.9]], 'k');
  s += poly([[7.0, 1.65, 0.2], [7.0, 2.1, 0.2], [7.0, 2.1, 0.42], [7.0, 1.65, 0.42]], 'l');
  return s;
}

function gRail(m) {
  let s = '';
  const ch = [[7.0, 2.6, 0.8], [7.45, 2.6, 0.44]], xs = [7.7, 8.5, 9.3], cx = m.carX;
  for (let i = 0; i < 3; i++) s += box(xs[i], 2.2, 0, 0.12, 0.8, 0.07, M.base);
  s += box(8.4, 2.0, 0, 0.1, 0.1, 0.95, M.body);
  s += box(7.4, 2.2, 0, 2.3, 0.14, 0.2, M.dark) + box(7.4, 2.86, 0, 2.3, 0.14, 0.2, M.dark);
  s += box(9.7, 2.2, 0, 0.1, 0.8, 0.32, M.dark);
  s += pl(ch, 'tape'); if (m.flowOut) s += pl(ch, 'flow');
  s += box(cx, 2.14, 0.2, 0.7, 0.92, 0.22, M.body);
  if (m.page) {
    s += box(cx + 0.08, 2.26, 0.42, 0.54, 0.68, 0.04, M.paper);
    s += pl([[cx + 0.22, 2.36, 0.465], [cx + 0.22, 2.84, 0.465]], 'vent') + pl([[cx + 0.4, 2.36, 0.465], [cx + 0.4, 2.7, 0.465]], 'vent');
  }
  s += box(8.4, 3.1, 0, 0.1, 0.1, 0.95, M.body);
  s += box(8.4, 2.0, 0.95, 0.1, 1.2, 0.1, M.dark);
  if (m.request) s += box(8.36, 2.4, 1.05, 0.18, 0.4, 0.05, M.paper); // ficha do pedido do titular
  return s;
}

function gArchive(m) {
  let s = box(10.1, 0.6, 0, 1.5, 1.8, 2.2, M.body);
  const yF = 2.4, zs = [0.35, 0.95, 1.55], hs = [0.65, 1.25, 1.85], open = (m.d3 === 'apagar');
  s += poly([[10.6, yF, 0.06], [11.1, yF, 0.06], [11.1, yF, 0.26], [10.6, yF, 0.26]], 'k');
  for (let i = 0; i < 3; i++) s += pl([[10.1, yF, zs[i]], [11.6, yF, zs[i]]], 'seamd');
  for (let i = 0; i < 3; i++) { if (open && i === 1) continue; s += pl([[10.65, yF, hs[i]], [11.05, yF, hs[i]]], 'handle'); }
  s += poly([[11.6, 1.0, 1.55], [11.6, 2.0, 1.55], [11.6, 2.0, 1.9], [11.6, 1.0, 1.9]], 't');
  s += pl([[11.6, 1.1, 1.79], [11.6, 1.9, 1.79]], 'vent') + pl([[11.6, 1.1, 1.66], [11.6, 1.6, 1.66]], 'vent');
  s += screw(10.25, 0.75, 2.2) + screw(11.45, 0.75, 2.2) + screw(11.45, 2.25, 2.2) + screw(10.25, 2.25, 2.2);
  if (m.d3 === 'guarda' || m.d3 === 'reter') {
    s += poly([[10.25, yF, 1.1], [10.55, yF, 1.1], [10.55, yF, 1.4], [10.25, yF, 1.4]], 't');
    s += box(11.25, yF, 0.35, 0.14, 0.07, 1.8, M.dark); // barra de guarda
  }
  if (open) {
    s += poly([[10.2, yF, 1.0], [11.5, yF, 1.0], [11.5, yF, 1.5], [10.2, yF, 1.5]], 'k');
    s += box(10.2, yF + 0.05, 0.98, 1.3, 0.75, 0.5, ['k', 'm', 'd']);
    s += box(10.3, yF + 0.15, 1.42, 0.4, 0.55, 0.08, M.paper);
    s += box(11.0, yF + 0.15, 1.42, 0.4, 0.55, 0.08, M.paper); // lacuna entre os dois blocos
  }
  return s;
}

function gConn(m) {
  let s = '';
  const open = m.boltOpen, bx = open ? 4.6 : 5.5;
  s += box(4.5, 4.55, 0, 1.9, 0.5, 0.08, M.base);
  if (m.collar) s += box(5.5, 5.35, 0, 0.12, 0.3, 0.62, M.body);
  if (open) { const c = [[5.8, 3.8, 0.3], [5.8, 6.1, 0.3]]; s += pl(c, 'cable'); if (m.flowExt) s += pl(c, 'flow'); }
  else { s += pl([[5.8, 3.8, 0.3], [5.8, 4.5, 0.3]], 'cable') + pl([[5.8, 5.15, 0.3], [5.8, 6.1, 0.3]], 'cable'); }
  s += box(bx, 4.6, 0.08, 0.6, 0.4, 0.55, M.dark);
  s += cyl(bx + 0.3, 4.8, 0.63, 0.12, 0.1, ['t', 'l']);
  if (m.collar) {
    s += box(6.0, 5.35, 0, 0.12, 0.3, 0.62, M.body);
    s += box(5.5, 5.35, 0.62, 0.62, 0.3, 0.12, M.dark);
    for (let i = 0; i < 3; i++) s += ell(5.62 + i * 0.19, 5.5, 0.74, 0.05, 't');
  }
  s += box(5.3, 6.1, 0, 1.0, 0.9, 0.7, M.dark);
  s += screw(5.45, 6.25, 0.7) + screw(6.15, 6.85, 0.7);
  if (m.cover) { // tampa fixa aparafusada, sem fechadura
    s += box(5.15, 7.0, -0.1, 1.3, 0.1, 0.9, M.dark);
    const sc = [[5.3, 7.1, 0.02], [6.3, 7.1, 0.02], [6.3, 7.1, 0.68], [5.3, 7.1, 0.68]];
    for (const p of sc) { const q = P(p[0], p[1], p[2]); s += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="1.6" class="r41-f-l r41-none"/>'; }
    s += pl([[5.3, 7.1, 0.02], [6.3, 7.1, 0.68]], 'seamd') + pl([[6.3, 7.1, 0.02], [5.3, 7.1, 0.68]], 'seamd');
  } else {
    s += poly([[5.6, 7.0, 0.14], [6.0, 7.0, 0.14], [6.0, 7.0, 0.46], [5.6, 7.0, 0.46]], 'k', 'slot');
  }
  return s;
}

function gTray(m) {
  let s = box(10.0, 3.6, 0, 1.6, 1.8, 0.08, M.dark);
  s += box(10.0, 3.6, 0.08, 1.6, 0.08, 0.25, M.body);
  s += box(10.0, 3.6, 0.08, 0.08, 1.8, 0.25, M.body);
  for (let i = 0; i < m.sheets; i++) s += box(10.25 + i * 0.02, 3.85 + i * 0.03, 0.08 + i * 0.06, 1.05, 1.15, 0.05, M.paper);
  s += box(11.52, 3.6, 0.08, 0.08, 1.8, 0.25, M.body);
  if (m.flap) s += box(10.0, 5.4, 0, 1.6, 0.26, 0.05, M.body); // aba de descarte aberta
  else s += box(10.0, 5.32, 0.08, 1.6, 0.08, 0.25, M.body);
  if (m.d3 === 'reter') {
    s += box(10.75, 4.75, 0.5, 0.95, 0.95, 0.05, M.paper);
    s += box(10.95, 5.65, 0, 0.8, 0.75, 0.04, M.paper);
  }
  return s;
}

function gIsland(m) {
  let s = '';
  const st = m.island;
  if (st !== 'off') { const c = [[5.8, 7.0, 0.3], [5.8, 7.55, -0.1], [5.8, 8.5, 0.0]]; s += pl(c, 'cable') + pl(c, 'flow'); }
  s += box(4.5, 8.2, -0.9, 2.9, 1.9, 0.25, M.base);
  s += box(5.1, 8.5, -0.65, 1.4, 1.2, 0.95, M.body);
  for (let i = 0; i < 3; i++) { const z = -0.4 + i * 0.15; s += pl([[5.3, 9.7, z], [6.0, 9.7, z]], 'vent'); }
  s += screw(5.25, 8.65, 0.3) + screw(6.35, 9.55, 0.3);
  if (st === 'integral') {
    for (let i = 0; i < 4; i++) s += box(6.65 + i * 0.02, 8.7 + i * 0.02, -0.65 + i * 0.07, 0.6, 0.8, 0.06, M.paper);
    const b = [[5.8, 9.7, -0.2], [5.8, 10.2, -0.7], [5.8, 10.5, -0.7]];
    s += pl(b, 'cable') + pl(b, 'flow');
    s += box(5.5, 10.45, -0.9, 0.6, 0.5, 0.4, M.dark); // ramal de treinamento
  }
  return s;
}

const FOOT = { reel: [0.5, 1.4, 2.95, 3.85, 0], module: [4.4, 1.2, 7.2, 4.0, 0], connector: [4.35, 4.3, 6.55, 6.95, 0], rail: [7.25, 1.85, 9.9, 3.3, 0], archive: [9.95, 0.45, 11.78, 2.56, 0], tray: [9.85, 3.45, 11.78, 5.58, 0], island: [4.35, 8.05, 7.55, 10.25, -0.9] };
function ring(k) {
  const r = FOOT[k], p = pts([[r[0], r[1], r[4]], [r[2], r[1], r[4]], [r[2], r[3], r[4]], [r[0], r[3], r[4]]]);
  return '<polygon points="' + p + '" class="r41-ring-h"/><polygon points="' + p + '" class="r41-ring"/>';
}
const BADGES = [[1, 'reel', [0.7, 1.6, 1.75]], [2, 'module', [4.7, 1.5, 1.8]], [3, 'connector', [4.3, 6.2, 0.4]], [4, 'rail', [8.45, 2.0, 1.6]], [5, 'archive', [12.0, 0.3, 2.0]], [6, 'tray', [9.5, 5.9, 0.3]], [7, 'island', [4.4, 9.0, 0.45]]];
function badge(n, p, on) {
  const q = P(p[0], p[1], p[2]);
  return '<g class="r41-badge' + (on ? ' is-on' : '') + '"><circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="8.5"/><text x="' + f(q[0]) + '" y="' + f(q[1]) + '">' + n + '</text></g>';
}

export function scene(m, chg = {}) {
  const g = (k, inner) => '<g class="r41-part' + (chg[k] ? ' is-pop' : '') + '" data-part="' + k + '">' + inner + '</g>';
  let s = gBase(m);
  if (m.active && m.active !== 'island') s += ring(m.active);
  // ordem de trás para frente
  s += g('reel', gReel(m)) + g('module', gModule(m)) + g('rail', gRail(m)) + g('archive', gArchive(m)) + g('connector', gConn(m)) + g('tray', gTray(m));
  if (m.active === 'island') s += ring('island');
  s += g('island', '<g' + (m.island === 'off' ? ' class="r41-off"' : '') + '>' + gIsland(m) + '</g>');
  for (const [n, key, p] of BADGES) s += badge(n, p, key === m.active);
  return s;
}

const escapar = texto => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// SVG completo, com título e descrição gerados do mesmo estado da figura.
export function figureSvg(m, chg = {}, idBase = 'rf41') {
  const descricao = partsText(m).map(p => p.n + '. ' + p.name + ': ' + p.state).join('. ') + '.';
  return '<svg viewBox="0 0 420 290" class="r41-svg" data-cena="' + RF41_CENA + '" role="img" aria-labelledby="' + idBase + '-t ' + idBase + '-d">' +
    '<title id="' + idBase + '-t">Bancada isométrica de transcrição e guarda, com sete peças numeradas</title>' +
    '<desc id="' + idBase + '-d">' + escapar(descricao) + '</desc>' + scene(m, chg) + '</svg>';
}

// ---------- estado único: decisões -> modelo -> figura e indicador ----------
export function initialState() {
  return { step: 1, max: 1, d1: null, d2: null, d3: null, v: null, hints: { 1: 0, 2: 0, 3: 0, 5: 0 } };
}

export function activePart(s) {
  if (s.step === 1) return 'reel';
  if (s.step === 2) { if (s.d2 === 'local' || s.d2 === 'proibido') return 'module'; if (s.d2 === 'integral') return 'island'; return 'connector'; }
  if (s.step === 3) { if (s.d3 === 'apagar') return 'archive'; if (s.d3 === 'guarda' || s.d3 === 'reter') return 'tray'; return 'rail'; }
  if (s.step === 5) return s.v === 'v_local' ? 'module' : 'connector';
  return null;
}

export function model(s) {
  const v = (s.step === 5);
  let route = null;
  const m = {};
  if (v) route = (s.v === 'v_local') ? 'local' : (s.v ? 'blocked' : null);
  else if (s.d2 === 'local' || s.d2 === 'proibido') route = 'local';
  else if (s.d2 === 'cond' || s.d2 === 'integral') route = s.d2;
  m.vari = v; m.d1 = s.d1; m.restricted = v; m.route = route; m.d3 = s.d3;
  m.flowIn = !!s.d1;
  m.flowLocal = (route === 'local');
  m.boltOpen = (route === 'cond' || route === 'integral');
  m.flowExt = m.boltOpen;
  m.collar = (route === 'cond') || (v && s.v === 'v_aut');
  m.cover = v;
  m.island = m.boltOpen ? route : 'off';
  m.flowOut = (route === 'local' || m.boltOpen);
  m.request = (s.max >= 3);
  m.carX = v ? (route === 'local' ? 8.05 : 7.5) : (s.d3 ? 8.9 : (s.max >= 3 ? 8.05 : 7.5));
  m.page = v ? (route === 'local') : (m.flowOut && !s.d3);
  m.flowFinal = (!v && m.flowOut && !!s.d3);
  m.flowTemp = (!v && m.flowOut && s.d3 !== 'guarda');
  m.sheets = (s.d3 === 'reter') ? 7 : ((s.d3 === 'guarda') ? 0 : ((m.flowOut || v) ? 2 : 0));
  m.flap = (s.d3 === 'guarda');
  m.active = activePart(s);
  return m;
}

// Assinatura de cada peça: a peça que muda de estado ganha a animação de entrada.
export function sigs(m) {
  return {
    reel: [m.d1, m.restricted].join(), module: String(m.route), connector: [m.boltOpen, m.collar, m.cover].join(),
    rail: [m.carX, m.page, m.request].join(), archive: (m.d3 === 'apagar' ? 'gap' : (m.d3 ? 'kept' : 'closed')),
    tray: [m.sheets, m.flap].join(), island: m.island,
  };
}

export function changedParts(previous, current) {
  if (!previous) return {};
  return Object.fromEntries(Object.keys(current).filter(k => previous[k] !== current[k]).map(k => [k, true]));
}

export function partsText(m) {
  let reel = m.d1 === 'dever' ? 'assentado em obrigação legal; guia de princípios montada' :
    m.d1 === 'consent' ? 'sobre pino removível (consentimento); fita frouxa' :
      m.d1 === 'livre' ? 'assentado em obrigação legal, mas sem guia; fita escapando pela borda' : 'aguardando a base do registro';
  if (m.restricted) reel = 'rolo de acesso restrito, lacrado; ' + reel;
  const mod = m.route === 'local' ? 'processando o áudio dentro da bancada' :
    m.route === 'blocked' ? 'parado: o envio foi barrado no conector' :
      (m.route === 'cond' || m.route === 'integral') ? 'só repassa: o processamento saiu da bancada' : 'em espera';
  const con = m.cover ? ('tampa fixa aparafusada: acesso restrito não sai' + (m.collar ? '; o anel de autorização não abre a tampa' : '')) :
    m.route === 'cond' ? 'trava recolhida; anel de condições no cabo' :
      m.route === 'integral' ? 'trava recolhida; cabo livre, sem condições' :
        m.route === 'local' ? 'trava fechada; nada sai da bancada' : 'trava fechada';
  const rail = m.vari ? (m.route === 'local' ? 'transcrição em revisão' : 'aguardando transcrição') :
    m.d3 === 'guarda' ? 'titular respondido; correção de erro continua possível' :
      m.d3 === 'apagar' ? 'pedido atendido sobre o registro oficial' :
        m.d3 === 'reter' ? 'pedido negado sem separar oficial e temporário' :
          m.request ? 'pedido do titular em análise' : (m.flowOut ? 'transcrição em revisão' : 'aguardando transcrição');
  const arc = m.d3 === 'apagar' ? 'gaveta aberta; lacuna no registro oficial' :
    m.d3 ? 'registro guardado sob a barra de guarda legal' : 'fechado, aguardando o registro';
  const tray = m.d3 === 'reter' ? 'transbordando: cópias e rascunhos sem prazo' :
    m.d3 === 'guarda' ? 'esvaziada; aba de descarte aberta' :
      m.d3 === 'apagar' ? 'rascunhos continuam aqui, com a fala' :
        m.sheets > 0 ? 'cópias e rascunhos de trabalho em uso' : 'vazia';
  const isl = m.island === 'cond' ? 'recebe e devolve sob instruções; nada fica retido' :
    m.island === 'integral' ? 'retém cópias; ramal alimentando o treinamento do produto' : 'separado da bancada, sem cabo';
  return [
    { n: 1, key: 'reel', name: 'Entrada do rolo', state: reel }, { n: 2, key: 'module', name: 'Módulo local', state: mod },
    { n: 3, key: 'connector', name: 'Conector externo', state: con }, { n: 4, key: 'rail', name: 'Trilho de revisão', state: rail },
    { n: 5, key: 'archive', name: 'Arquivo oficial', state: arc }, { n: 6, key: 'tray', name: 'Bandeja temporária', state: tray },
    { n: 7, key: 'island', name: 'Servidor do fornecedor', state: isl },
  ];
}

// ---------- conteúdo (texto do piloto, sem alteração) ----------
export const VERDICTS = Object.freeze({
  ok: { mark: '●', label: 'Sustenta' },
  part: { mark: '◐', label: 'Sustenta em parte' },
  no: { mark: '○', label: 'Não sustenta' },
  cond: { mark: '◆', label: 'Caminho possível, com condições' },
});
const R1 = 'Legislativo Facilitado, Etapa 22, pp. 281–282 · LGPD, art. 7º, II e §§ 3º e 6º; art. 23';
const R2 = 'Legislativo Facilitado, Etapa 22, pp. 283–284 · LGPD, arts. 33 e 39 · Portaria DG 227/2025, arts. 8º e 19';
const R3 = 'Legislativo Facilitado, Etapa 22, p. 284 · LGPD, art. 16, I; art. 18, IV e VI';
const RV = 'Portaria DG 227/2025, arts. 8º e 19';

// `ramoId` e `apoio`: o Tópico do mapa do RF 4.1 que sustenta a decisão e os trechos que precisam
// constar dele (conferidos pelo validador antes de a prática ser recomendada).
export const STEPS = Object.freeze({
  1: {
    key: 'd1', title: 'O que sustenta o registro', ramoId: 'r3', apoio: ['art. 7º', 'Inciso II', 'art. 23', '§ 6º', '§ 3º'],
    prompt: 'O rolo de áudio da audiência chega à bancada. Em que ele se apoia para ser gravado e transcrito?',
    hints: ['Pergunte primeiro: o órgão poderia decidir não registrar a audiência?',
      'Dispensar consentimento e dispensar princípios são coisas diferentes. Confira o art. 7º, § 6º (p. 282) e pense no que “público” autoriza (§ 3º).'],
    opts: [
      { id: 'dever', t: 'Dever de registro, com princípios', w: 'O órgão é obrigado a registrar a audiência; não precisa de consentimento, mas finalidade, necessidade e direitos do titular continuam valendo.', v: 'ok',
        bench: 'o rolo assenta no pedestal fixo e a guia de princípios é montada: a fita só segue para a transcrição.',
        fb: 'Você separou duas coisas que costumam vir coladas: dispensar o consentimento e dispensar a lei. A base é o cumprimento de obrigação legal (LGPD, art. 7º, II), no tratamento pelo poder público (art. 23); e essa dispensa não afasta princípios nem direitos do titular (art. 7º, § 6º).', refs: R1 },
      { id: 'consent', t: 'Consentimento de cada depoente', w: 'Há voz e nome de pessoas; o tratamento só vale se cada participante autorizar.', v: 'no',
        bench: 'o rolo fica sobre um pino removível: basta alguém retirar a autorização para o registro perder o apoio. A fita segue frouxa.',
        fb: 'A preocupação com as pessoas é legítima, mas o raciocínio troca a base: o órgão não escolhe registrar, ele deve registrar (art. 7º, II; art. 23). Consentimento pode ser retirado; apoiar nele um registro obrigatório deixa o registro instável. A proteção do depoente vem de outro lugar: dos princípios e dos direitos, que continuam de pé mesmo sem consentimento (art. 7º, § 6º).', refs: R1 },
      { id: 'livre', t: 'Dever de registro; e o que é público é livre', w: 'A obrigação legal dispensa o consentimento e, sendo a audiência pública, o áudio pode ser reaproveitado para qualquer fim.', v: 'part',
        bench: 'o rolo assenta, mas a guia não é montada: uma ponta de fita escapa pela borda da bancada.',
        fb: 'A primeira metade se sustenta: a base é a obrigação legal (art. 7º, II; art. 23). O salto está na segunda: publicidade não equivale a reutilização livre. Dado de acesso público continua preso à finalidade, à boa-fé e ao interesse público que justificaram a divulgação (art. 7º, § 3º), e dispensar consentimento não dispensa princípios (§ 6º). Essa ponta solta volta na decisão 2.', refs: R1 },
    ],
  },
  2: {
    key: 'd2', title: 'Por onde o áudio passa', ramoId: 'r5', apoio: ['art. 39', 'art. 33', 'Portaria DG nº 227/2025', 'art. 8º', 'art. 19'],
    prompt: 'O fornecedor insiste na proposta inteira: servidor no exterior, cópias sem prazo e treinamento do produto dele. Qual rota você monta, e por quê?',
    hints: ['Separe três perguntas que a proposta mistura: quem decide, para que serve, por onde passa.',
      'Treinar o produto do fornecedor serve a quem? E o exterior: o art. 33 proíbe ou condiciona? (pp. 283–284)',
      'Na Câmara, dados pessoais em IA de nuvem pública dependem de autorização prévia e expressa de duas figuras (Portaria DG 227/2025, arts. 8º e 19).'],
    opts: [
      { id: 'local', t: 'Rota local; o órgão decide', w: 'O órgão é o controlador: define finalidade e meios. Fornecedor só opera sob instruções; treinar o produto dele é outra finalidade e fica fora.', v: 'ok',
        bench: 'a trava fecha o conector; a fita atravessa só o módulo local e o servidor do fornecedor fica sem cabo.',
        fb: 'Você identificou quem decide (o órgão, controlador) e quem apenas executa (o operador, segundo as instruções recebidas: art. 39). Também isolou o treinamento como finalidade própria do fornecedor, que pede análise separada e não vem embutida no serviço de transcrição. Note que a rota local é escolha do controlador, não imposição: servidor no exterior aciona o art. 33, não uma proibição automática.', refs: R2 },
      { id: 'proibido', t: 'Rota local; exterior é proibido', w: 'A LGPD veda enviar dados pessoais para servidor fora do país; não há o que analisar.', v: 'part',
        bench: 'a máquina fica igual à da rota local: trava fechada, processamento na bancada. O que muda é o motivo.',
        fb: 'A rota é defensável, mas a razão não se sustenta: servidor no exterior aciona o art. 33, isto é, a transferência depende das hipóteses e dos requisitos ali previstos; não é proibição automática (pp. 283–284). O que resolve o caso é outra coisa: o órgão controlador escolhe a rota, e a proposta mistura a transcrição com uma finalidade própria do fornecedor. Uma afirmação do tipo “é sempre proibido” estaria errada.', refs: R2 },
      { id: 'cond', t: 'Nuvem, só com condições', w: 'Dá para usar a nuvem com autorização prévia do Gestor de Dados e do Encarregado, hipótese válida de transferência internacional, fornecedor restrito às instruções e nada de treinamento ou cópia sem prazo.', v: 'cond',
        bench: 'a trava recolhe e um anel de condições abraça o cabo; o áudio vai ao servidor e a transcrição volta; nada fica retido lá.',
        fb: 'Você tratou o exterior como questão de requisitos, não de tabu: art. 33 para a transferência; art. 39 para manter o fornecedor como operador sob instruções; e, na Câmara, autorização prévia e expressa do Gestor de Dados e do Encarregado para dados pessoais em IA de nuvem pública (Portaria DG 227/2025, arts. 8º e 19). Recusar o treinamento preserva a finalidade. Ponto frágil: cada condição precisa existir de fato antes do envio; faltando uma, este caminho vira o da proposta inteira.', refs: R2 },
      { id: 'integral', t: 'Aceitar a proposta inteira', w: 'O fornecedor é operador e responde pelo que fizer; a audiência é pública, então copiar e treinar não muda nada.', v: 'no',
        bench: 'a trava recolhe sem anel; cópias se empilham no servidor do fornecedor e um ramal leva o áudio ao treinamento do produto. O ponto ativo saiu da bancada.',
        fb: 'O raciocínio usa “operador” como escudo, mas operador é quem trata segundo as instruções do controlador (art. 39). Ao usar o áudio para treinar o próprio produto, o fornecedor persegue finalidade própria, que exige análise separada. A saída para o exterior ficou sem o exame do art. 33 e, na Câmara, sem a autorização prévia e expressa do Gestor de Dados e do Encarregado (Portaria DG 227/2025, arts. 8º e 19). E “é público” não autoriza reúso livre (art. 7º, § 3º).', refs: R2 },
    ],
  },
  3: {
    key: 'd3', title: 'O pedido de apagamento', ramoId: 'r6', apoio: ['art. 16', 'inciso I', 'art. 18, VI', 'inciso IV'],
    prompt: 'A transcrição passou pela revisão. Na saída há duas peças: o arquivo oficial e a bandeja de cópias e rascunhos. Um depoente pede que a própria fala seja apagada. O que a bancada faz?',
    hints: ['Olhe para as duas saídas da bancada: tudo o que foi produzido tem a mesma razão para ficar guardado?',
      'Compare o art. 16, I com o art. 18, IV e VI: qual deles fala em consentimento? (p. 284)'],
    opts: [
      { id: 'guarda', t: 'Guardar o oficial, eliminar o temporário, responder', w: 'O registro oficial fica, pela guarda legal; cópias e rascunhos saem quando cumprem a função; o titular recebe resposta e pode pedir correção de erro.', v: 'ok',
        bench: 'o arquivo oficial recebe o registro e a barra de guarda; a bandeja temporária é esvaziada pela aba de descarte.',
        fb: 'Você deu a cada peça a sua própria justificativa de guarda. O registro final se conserva para cumprimento de obrigação legal (art. 16, I). Cópias e rascunhos não herdam esse fundamento e, quando se tornam desnecessários, podem ser eliminados (art. 18, IV). A eliminação do art. 18, VI mira dados tratados com consentimento, que não é a base aqui, e ressalva o art. 16. Corrigir um erro de transcrição é possível e não equivale a apagar o registro (p. 284).', refs: R3 },
      { id: 'apagar', t: 'Apagar a fala do registro oficial', w: 'A eliminação é direito do titular; se ele pediu, o trecho sai da transcrição.', v: 'no',
        bench: 'a gaveta do arquivo é aberta e fica uma lacuna no registro oficial; na bandeja, os rascunhos continuam com a fala.',
        fb: 'O direito existe, mas não tem esse alcance. O art. 18, VI trata de dados tratados com consentimento e ressalva as hipóteses do art. 16, entre elas a conservação para cumprir obrigação legal (art. 16, I). O registro nasceu de um dever, não de uma autorização. O titular tem direito a resposta, à correção de erro e à eliminação do que for desnecessário ou excessivo (art. 18, IV), o que aponta para as cópias, não para o oficial. Corrigir não equivale a apagar (p. 284).', refs: R3 },
      { id: 'reter', t: 'Negar e manter tudo', w: 'É registro oficial de ato público: transcrição, cópias e rascunhos ficam guardados sem prazo.', v: 'part',
        bench: 'o arquivo guarda o registro, mas a bandeja transborda: cópias e rascunhos se acumulam sem prazo.',
        fb: 'Metade se sustenta: o registro final se conserva (art. 16, I). A outra metade estende ao rascunho uma justificativa que é só do registro: cópias, rascunhos e registro final não têm a mesma razão de guarda (p. 284). O que deixou de ser necessário pode ser eliminado (art. 18, IV), e o titular merece resposta fundamentada, não silêncio.', refs: R3 },
    ],
  },
  5: {
    key: 'v', title: 'Material de acesso restrito', ramoId: 'r5', apoio: ['art. 8º', 'art. 19', 'restrição de acesso'],
    prompt: 'Mesma bancada, outro rolo: agora o material tem acesso restrito (por exemplo, o áudio de uma reunião reservada, fictícia). O fornecedor repete a oferta de IA em nuvem pública. O que muda?',
    hints: ['Compare com a decisão 2: lá o conector tinha trava. E aqui, o que a peça 3 mostra?',
      'A Portaria DG 227/2025 (arts. 8º e 19) separa “exige autorização” de “é vedado”. Em qual das duas situações está o acesso restrito?'],
    opts: [
      { id: 'v_local', t: 'Só rota local', w: 'Acesso restrito não vai para IA em nuvem pública, com ou sem autorização; processa-se na bancada.', v: 'ok',
        bench: 'a tampa do conector permanece aparafusada; o rolo lacrado é processado apenas no módulo local.',
        fb: 'Você distinguiu dois regimes que a Portaria DG 227/2025 (arts. 8º e 19) trata de modo diferente: dado pessoal em IA de nuvem pública depende de autorização prévia e expressa do Gestor de Dados e do Encarregado; dado com acesso restrito é vedado nessa nuvem. Autorização abre trava; não remove tampa. O restante da bancada (base do registro, guarda e direitos do titular) continua valendo.', refs: RV },
      { id: 'v_aut', t: 'Basta a mesma autorização', w: 'Com o aval prévio do Gestor de Dados e do Encarregado, a nuvem continua disponível.', v: 'no',
        bench: 'o anel de autorização é montado, mas a tampa do conector não tem fechadura: o cabo para ali e o módulo fica parado.',
        fb: 'O raciocínio transporta para cá a regra do caso anterior. A autorização prévia e expressa é o regime dos dados pessoais; para dados com acesso restrito, a base indica vedação em IA de nuvem pública, sem ressalva por autorização (Portaria DG 227/2025, arts. 8º e 19). Por isso não há anel que resolva: a rota disponível é a local.', refs: RV },
      { id: 'v_anon', t: 'Anonimizar e enviar', w: 'Tirando nomes e vozes identificáveis, deixa de haver problema.', v: 'no',
        bench: 'mesmo com os nomes removidos, o rolo continua lacrado e a tampa do conector continua aparafusada: nada sai.',
        fb: 'Anonimizar atua sobre o vínculo com a pessoa; a restrição de acesso recai sobre o conteúdo do material. E, pela Portaria DG 227/2025 (arts. 8º e 19), nem no caso comum a anonimização é passe livre: dados pessoais, mesmo anonimizados, dependem de autorização prévia para IA em nuvem pública. Com acesso restrito, a nuvem pública está vedada.', refs: RV },
    ],
  },
});

export const STEP_NAMES = Object.freeze(['1 · Base', '2 · Rota', '3 · Guarda', 'Leitura', 'Variação']);

export function optionOf(step, id) { return STEPS[step]?.opts.find(o => o.id === id) ?? null; }

// Ligações entre decisões: o que a decisão anterior traz para a atual.
export function carry(s, n) {
  const a = [];
  if (n === 2) {
    if (s.d1 === 'livre') a.push('Da decisão 1: a fita sem guia deixa a proposta mais tentadora. Se o que é público fosse livre, treinar seria só mais um uso.');
    if (s.d1 === 'consent') a.push('Da decisão 1: com o rolo sobre o pino do consentimento, cada novo uso pediria nova autorização de cada depoente.');
  }
  if (n === 3) {
    if (s.d2 === 'integral') a.push('Da decisão 2: há cópias no servidor do fornecedor (peça 7), fora do alcance da bancada.');
    if (s.d1 === 'consent') a.push('Da decisão 1: a base escolhida foi o consentimento. Observe o que isso faz com o pedido.');
  }
  return a.join(' ');
}

export function extra(s, n, id) {
  const a = [];
  if (n === 2) {
    if (id === 'integral' && s.d1 === 'livre') a.push('É a fita sem guia da decisão 1 chegando ao conector: quem trata o público como livre não vê motivo para recusar o treinamento.');
    if (id === 'cond' && s.d1 === 'livre') a.push('Cuidado com a peça 1: sem a guia de princípios, falta à bancada o critério para recusar o treinamento que este caminho pressupõe.');
  }
  if (n === 3) {
    if (id === 'guarda' && s.d2 === 'integral') a.push('No seu caminho, porém, as cópias no servidor do fornecedor (peça 7) continuam lá: sem instruções de controlador, a bancada não alcança o que deixou sair na decisão 2.');
    if (id === 'guarda' && s.d1 === 'consent') a.push('Atenção: com a base da decisão 1 em consentimento, esta resposta perde o chão, porque o art. 18, VI alcançaria o próprio registro. Vale rever a peça 1.');
    if (id === 'apagar' && s.d1 === 'consent') a.push('Seu caminho é coerente consigo mesmo, e é isso que expõe o problema da decisão 1: apoiado em consentimento, um registro obrigatório cai a pedido.');
    if (id === 'reter' && s.d2 === 'integral') a.push('As cópias no servidor do fornecedor (peça 7) seguem a mesma lógica: guardadas sem prazo e sem razão própria.');
  }
  return a.join(' ');
}

export function synthesis(s) {
  const all = s.d1 === 'dever' && (s.d2 === 'local' || s.d2 === 'cond') && s.d3 === 'guarda';
  return {
    all,
    text: all
      ? 'As três peças contam a mesma história: o registro nasce de um dever, quem decide a rota é o órgão, e só o registro final herda a guarda legal.'
      : 'Há peças fora de esquadro. Use as etapas acima para voltar a uma decisão e ver a máquina mudar; as decisões se afetam entre si.',
  };
}

// ---------- transições (cada uma devolve um estado novo) ----------
export function goTo(s, n) {
  const step = Math.min(5, Math.max(1, n));
  return { ...s, step, max: Math.max(s.max, step) };
}
export function choose(s, id) {
  const S = STEPS[s.step];
  if (!S || !S.opts.some(o => o.id === id)) return s;
  return { ...s, [S.key]: id };
}
export function nextHint(s) {
  const S = STEPS[s.step];
  if (!S || s.hints[s.step] >= S.hints.length) return s;
  return { ...s, hints: { ...s.hints, [s.step]: s.hints[s.step] + 1 } };
}
export function canAdvance(s) {
  const S = STEPS[s.step];
  return Boolean(S && s[S.key]);
}

// ---------- kit e ligação com a revisão do app ----------
export const RF41_CENA = 'bancada-lgpd';
export const RF41_NODE_ID = 'rf-4-1-bancada';

export const RF41 = Object.freeze({
  topicId, subjectId, rotulo: 'RF 4.1', mapa: rf41Mapa,
  titulo: 'Bancada de transcrição e guarda',
  subtitulo: 'NEXO · RF 4.1 · LGPD em transcrição e IA · Cargo 11. Três decisões; cada uma muda a máquina.',
  caso: 'Uma comissão fará uma audiência pública e o registro será transcrito. Um fornecedor (fictício, sem nome) oferece um serviço de IA em nuvem pública e propõe: processar o áudio em servidor no exterior; guardar cópias e rascunhos sem prazo; usar o áudio para treinar o próprio produto. Depois, um depoente pede o apagamento da própria fala.',
  base: 'Base: Legislativo Facilitado, Etapa 22, pp. 281–284 · LGPD (Lei 13.709/2018), arts. 7º, 16, 18, 23, 33 e 39 · Portaria DG 227/2025, arts. 8º e 19. Caso, fornecedor e material são fictícios; a bancada é uma analogia didática e não descreve sistema real da Câmara.',
  practice: Object.freeze({
    nodeId: RF41_NODE_ID, title: 'Bancada de transcrição e guarda', mecanica: 'simular', ramos: ['r3', 'r5', 'r6'],
    resumo: 'O registro nasce de um dever, quem decide a rota é o órgão, e só o registro final herda a guarda legal.',
  }),
});

function textoDoRamo(ramo) {
  const partes = [ramo.t, ramo.x?.e ?? ''];
  for (const filho of ramo.f ?? []) partes.push(textoDoRamo(filho));
  return partes.join(' ');
}

// A prática só é recomendada se o mapa canônico do RF 4.1 sustenta cada decisão:
// o Tópico existe, tem fonte registrada e traz os trechos citados pela decisão.
export function recommendRf41Practice(activity, mapa = rf41Mapa) {
  const practice = activity?.revision?.anatomyPractice;
  if (!practice || activity.topicId !== topicId || activity.subjectId !== subjectId) {
    return { status: 'review', reason: 'Prática visual não vinculada ao RF 4.1.' };
  }
  if (practice.nodeId !== activity.nodeId || mapa.topico !== topicId || mapa.materia !== subjectId) {
    return { status: 'review', reason: 'Confira o Tópico no mapa canônico do RF 4.1.' };
  }
  for (const [n, step] of Object.entries(STEPS)) {
    const ramo = mapa.ramos.find(item => item.id === step.ramoId);
    if (!ramo) return { status: 'review', reason: 'Tópico da decisão ' + n + ' ausente no mapa canônico do RF 4.1.' };
    if (!ramo.x?.src) return { status: 'review', reason: 'Tópico da decisão ' + n + ' sem fonte registrada no mapa.' };
    const texto = textoDoRamo(ramo);
    const faltam = step.apoio.filter(trecho => !texto.includes(trecho));
    if (faltam.length) return { status: 'review', reason: 'Decisão ' + n + ' cita o que o mapa não traz: ' + faltam.join(', ') + '.' };
  }
  const ramos = practice.ramos.map(id => mapa.ramos.find(item => item.id === id));
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: 'E22 p. 281-284 · ' + practice.title,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do RF 4.1. O mapa salvo não foi alterado.',
    orientation: { nucleus: mapa.centro, topic: ramos.map(ramo => ramo.t).join(' · ') },
  };
}

// Atividade no formato que o gate curado recebe (mesmo contrato das práticas RF 1.5 a 1.7).
export function rf41Activities() {
  const practice = RF41.practice;
  return [{
    subjectId, topicId, nodeId: practice.nodeId,
    modelId: 'revisao:' + topicId + ':' + practice.nodeId,
    label: practice.title,
    revision: {
      kit: { titulo: RF41.rotulo, materia: subjectId, topico: topicId },
      lesson: { titulo: practice.title, referencia: 'E22 p. 281-284 · ' + practice.title, explicacao: practice.resumo },
      anatomyPractice: practice,
    },
    items: [],
  }];
}
