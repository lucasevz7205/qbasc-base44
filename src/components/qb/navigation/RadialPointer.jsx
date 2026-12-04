import React from 'react';
import { faceMarkup, pointerMarkup } from '@/components/qb/navigation/astrolabe-svg';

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

// A régua (ver pointerMarkup) fica translúcida dentro do disco central, de raio `hub`;
// `to` é o alcance da aresta de leitura a partir do centro.
// `veil`: opacidade da régua dentro do disco central (menor onde o centro tem muito texto).
export function RadialPointer({ deg, on, hub, to, veil = 0.62 }) {
  const L = to + 8;
  const markup = React.useMemo(() => ({ __html: pointerMarkup({ hub, to }) }), [hub, to]);
  return (
    <span
      aria-hidden="true"
      className="qb-radial__alidade"
      data-on={on ? 'true' : 'false'}
      style={{ width: 2 * L, height: 2 * L, marginLeft: -L, marginTop: -L, '--ptr-angle': deg + 'deg', '--hub-r': hub + 'px', '--hub-a': veil }}
    >
      <svg viewBox={`${-L} ${-L} ${2 * L} ${2 * L}`} width={2 * L} height={2 * L} dangerouslySetInnerHTML={markup} />
    </span>
  );
}

// Gravuras do astrolábio atrás do menu (ver faceMarkup). outer: raio externo do limbo;
// band: raio até onde vão tímpano e rete; hub: raio do disco central.
export function AstrolabeFace({ size, hub, band, outer }) {
  const id = 'qbface' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const c = size / 2;
  const markup = React.useMemo(() => ({ __html: faceMarkup({ hub, band, outer, id }) }), [hub, band, outer, id]);
  return <svg aria-hidden="true" className="qb-radial__face" viewBox={`${-c} ${-c} ${size} ${size}`} width={size} height={size} dangerouslySetInnerHTML={markup} />;
}

export default RadialPointer;
