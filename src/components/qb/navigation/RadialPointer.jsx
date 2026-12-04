import React from 'react';

// Alidade dos menus radiais: a régua do astrolábio, presa ao pino central, gira até a opção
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

// hub: raio do disco central (dentro dele a régua fica esmaecida, para não cobrir o texto);
// to: distância do centro até a ponta da régua.
export function RadialPointer({ deg, on, hub, to }) {
  const L = to + 8;
  const tail = hub + 30;
  const half = x => 9 - (4.5 * x) / (to - 16);
  const ticks = [];
  for (let x = hub + 20; x < to - 18; x += 6) ticks.push(x);
  const arm = `M0 -9 L${to - 16} -4.5 L${to} 0 L${to - 16} 4.5 L0 9 L${-tail + 12} 5.5 L${-tail} 0 L${-tail + 12} -5.5 Z`;
  return (
    <span
      aria-hidden="true"
      className="qb-radial__alidade"
      data-on={on ? 'true' : 'false'}
      style={{ width: 2 * L, height: 2 * L, marginLeft: -L, marginTop: -L, '--ptr-angle': deg + 'deg', '--hub-r': hub + 'px' }}
    >
      <svg viewBox={`${-L} ${-L} ${2 * L} ${2 * L}`} width={2 * L} height={2 * L}>
        <path className="qb-radial__alidade-arm" d={arm} />
        <line className="qb-radial__alidade-mark" x1={-tail + 14} y1="0" x2={to - 18} y2="0" />
        {ticks.map((x, i) => (
          <line key={x} className="qb-radial__alidade-mark" x1={x} y1="0" x2={x} y2={-(half(x) - 1.2) * (i % 3 === 0 ? 1 : 0.55)} />
        ))}
        {/* Pínulas (miras) nas duas pontas da régua */}
        <rect className="qb-radial__alidade-vane" x={hub + 9} y="-11" width="4.5" height="22" rx="1" />
        <rect className="qb-radial__alidade-vane" x={-hub - 13.5} y="-10" width="4.5" height="20" rx="1" />
        <circle className="qb-radial__alidade-pin" r="13" />
        <circle className="qb-radial__alidade-mark" r="8.5" fill="none" />
        <circle className="qb-radial__alidade-core" r="3.4" />
      </svg>
    </span>
  );
}

export default RadialPointer;
