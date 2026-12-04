import React from 'react';

// Régua dos menus radiais: como a régua de um astrolábio, presa ao pino central, gira até a opção
// sob o cursor ou em foco. Os ângulos seguem a convenção dos nós: graus, 0 = direita, -90 = topo.
export function useRadialPointer(resetKey) {
  const [state, setState] = React.useState({ deg: -90, on: false });
  const last = React.useRef(-90);

  React.useEffect(() => { setState(s => (s.on ? { ...s, on: false } : s)); }, [resetKey]);

  const point = React.useCallback((target) => {
    // Sempre pelo caminho mais curto, sem dar a volta inteira ao cruzar 360°.
    const delta = ((((target - last.current) + 180) % 360) + 360) % 360 - 180;
    last.current += delta;
    setState({ deg: last.current, on: true });
  }, []);
  const rest = React.useCallback(() => setState(s => (s.on ? { ...s, on: false } : s)), []);

  const bind = (deg) => ({
    onMouseEnter: () => point(deg),
    onFocus: () => point(deg),
    onMouseLeave: rest,
    onBlur: rest,
  });

  return { deg: state.deg, on: state.on, bind };
}

const pol = (r, deg) => { const a = (deg * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
const f = n => Math.round(n * 100) / 100;

// Régua de um braço só. A aresta de leitura (fiducial) é um raio exato: sai do centro e aponta
// para a opção; o corpo da régua fica todo de um lado dela, alargando até a ponta chanfrada.
// hub: raio do disco central (dentro dele a régua fica translúcida); to: alcance da aresta.
export function RadialPointer({ deg, on, hub, to }) {
  const L = to + 8;
  const w0 = 7, w1 = 12;
  const body = `M0 0 L${to} 0 L${to - 11} ${w1} L0 ${w0} Z`;
  const ticks = [];
  for (let x = hub + 8, i = 0; x < to - 14; x += 6, i++) ticks.push([x, i % 5 === 0 ? 6 : 3.2]);
  return (
    <span
      aria-hidden="true"
      className="qb-radial__alidade"
      data-on={on ? 'true' : 'false'}
      style={{ width: 2 * L, height: 2 * L, marginLeft: -L, marginTop: -L, '--ptr-angle': deg + 'deg', '--hub-r': hub + 'px' }}
    >
      <svg viewBox={`${-L} ${-L} ${2 * L} ${2 * L}`} width={2 * L} height={2 * L}>
        <path className="qb-radial__alidade-arm" d={body} />
        <line className="qb-radial__alidade-edge" x1="0" y1="0" x2={to} y2="0" />
        {ticks.map(([x, h]) => <line key={x} className="qb-radial__alidade-mark" x1={x} y1="0.6" x2={x} y2={h} />)}
        <circle className="qb-radial__alidade-pin" r="13" />
        <circle className="qb-radial__alidade-mark" r="8.5" fill="none" />
        {/* "Cavalo": a cunha que trava o pino */}
        <path className="qb-radial__alidade-core" d="M-11 -2.4 L9 -1.2 L9 1.2 L-11 2.4 Z" transform="rotate(38)" />
        <circle className="qb-radial__alidade-core" r="3.2" />
      </svg>
    </span>
  );
}

// Gravuras do astrolábio atrás do menu: limbo graduado na borda, tímpano (almucântaras, linhas
// de horas desiguais, meridiano e horizonte) e rete (eclíptica excêntrica e apontadores de estrela).
// outer: raio externo do limbo; band: raio até onde vão tímpano e rete; hub: raio do disco central.
export function AstrolabeFace({ size, hub, band, outer }) {
  const id = React.useId().replace(/:/g, '');
  const c = size / 2;
  const limb = [];
  for (let d = 0; d < 360; d += 5) {
    const len = d % 15 === 0 ? 9 : 4.5;
    const [x1, y1] = pol(outer, d), [x2, y2] = pol(outer - len, d);
    limb.push(<line key={d} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} />);
  }
  const re = band * 0.64;                 // eclíptica: círculo excêntrico tangente ao topo
  const ey = -(band - re);
  const zen = -band * 0.34;               // zênite das almucântaras
  const alm = [0.16, 0.36, 0.58, 0.84, 1.14].map((k, i) => ({ r: band * k, cy: zen + i * band * 0.11 }));
  const hours = [-3, -2, -1, 1, 2, 3].map(k => `M${f(k * hub * 0.3)} ${f(hub * 0.8)} Q${f(k * band * 0.3)} ${f(band * 0.78)} ${f(k * band * 0.37)} ${f(band)}`);
  const mid = (hub + band) / 2;
  const stars = [[mid, 22, 40], [mid + 6, 78, 200], [mid - 4, 152, 10], [mid + 4, 208, 150], [mid, 262, 300], [mid + 6, 322, 80]];
  const eclTicks = [];
  for (let d = 0; d < 360; d += 30) {
    const [x1, y1] = pol(re, d), [x2, y2] = pol(re - 5, d);
    eclTicks.push(<line key={d} x1={f(x1)} y1={f(y1 + ey)} x2={f(x2)} y2={f(y2 + ey)} />);
  }
  return (
    <svg aria-hidden="true" className="qb-radial__face" viewBox={`${-c} ${-c} ${size} ${size}`} width={size} height={size}>
      <defs><clipPath id={id}><circle r={band} /></clipPath></defs>
      <g className="qb-radial__face-limb">
        <circle r={outer - 9} />
        {limb}
      </g>
      <g clipPath={`url(#${id})`}>
        <g className="qb-radial__face-tympan">
          {alm.map((a, i) => <circle key={i} cy={f(a.cy)} r={f(a.r)} />)}
          {hours.map((d, i) => <path key={i} d={d} />)}
          <line x1={-band} y1="0" x2={band} y2="0" />
          <line x1="0" y1={-band} x2="0" y2={band} />
        </g>
        <g className="qb-radial__face-rete">
          <circle cy={f(ey)} r={f(re)} />
          <circle cy={f(ey)} r={f(re - 5)} />
          {eclTicks}
          <circle r={band - 4} />
          {stars.map(([r, d, rot], i) => {
            const [x, y] = pol(r, d);
            return <path key={i} className="qb-radial__face-star" d="M0 0 q5 -6 0 -12 q8 3 6 12 z" transform={`translate(${f(x)} ${f(y)}) rotate(${rot})`} />;
          })}
        </g>
      </g>
    </svg>
  );
}

export default RadialPointer;
