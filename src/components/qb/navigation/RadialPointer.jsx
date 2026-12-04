import React from 'react';

// Ponteiro seletor (alidade) dos menus radiais: gira do centro até a opção sob o cursor ou em foco.
// Os ângulos seguem a convenção dos nós: graus, 0 = direita, -90 = topo.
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

export function RadialPointer({ deg, on, from, to }) {
  return (
    <span
      aria-hidden="true"
      className="qb-radial__pointer"
      data-on={on ? 'true' : 'false'}
      style={{ '--ptr-angle': deg + 'deg', '--ptr-from': from + 'px', '--ptr-len': Math.max(0, to - from) + 'px' }}
    />
  );
}

// Escala graduada do astrolábio: traços a cada 10°, desenhados para dentro a partir do raio dado.
export function RadialTicks({ size, radius, depth = 7 }) {
  return <span aria-hidden="true" className="qb-radial__ticks" style={{ inset: size / 2 - radius, '--tick-depth': depth + 'px' }} />;
}

export default RadialPointer;
