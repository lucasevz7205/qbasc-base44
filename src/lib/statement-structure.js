// Estrutura de um enunciado Cebraspe: texto-base (um ou mais parágrafos) → comando → assertiva.
// A regra vale para todo item, qualquer que seja a forma como foi gravado:
//   - quebras de linha (\n ou \n\n) separam parágrafos;
//   - a frase de comando ("... julgue o item a seguir.") sempre vira bloco próprio, mesmo
//     quando vem na mesma linha do texto ou da assertiva;
//   - o que vem antes do comando é texto-base; o que vem depois é a assertiva.
// Nada do conteúdo é alterado: só a divisão em blocos.

const ABREV = /(?:^|\s)(?:art|arts|n|nº|n\.º|inc|incs|al|alín|p|pp|cap|dr|dra|sr|sra|ex|etc|v|vs|cf|obs|par|§)$/i;

// Início do comando: "julgue o(s) item(ns)". O fim da frase é achado por fimDaFrase.
const COMANDO = /\b[Jj]ulgue\s+(?:o|os)\s+(?:item|itens)\b/;

// Fim da frase: primeiro ponto final/!/? que não seja abreviatura nem número (9.784),
// ou dois-pontos no fim da linha. Sem terminador, a frase vai até o fim da linha.
function fimDaFrase(linha, desde) {
  for (let i = desde; i < linha.length; i++) {
    const c = linha[i];
    if (c === ':' && !linha.slice(i + 1).trim()) return i + 1;
    if (c !== '.' && c !== '!' && c !== '?') continue;
    if (c === '.' && /\d/.test(linha[i - 1] || '') && /\d/.test(linha[i + 1] || '')) continue;
    if (c === '.' && ABREV.test(linha.slice(0, i))) continue;
    if (c === '.' && /^º|^ª/.test(linha.slice(i + 1))) continue;
    return i + 1;
  }
  return linha.length;
}

// Início da frase onde está o comando: depois de ". " + maiúscula, ignorando abreviaturas.
function inicioDaFrase(linha, indice) {
  const re = /[.!?]\s+(?=[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ"“(])/g;
  let inicio = 0;
  let m;
  while ((m = re.exec(linha)) && m.index + m[0].length <= indice) {
    if (!ABREV.test(linha.slice(0, m.index))) inicio = m.index + m[0].length;
  }
  return inicio;
}

/** @returns {{ kind: 'texto' | 'comando' | 'assertiva', text: string }[]} */
export function splitStatement(raw) {
  const linhas = String(raw ?? '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const blocos = [];
  let viuComando = false;
  for (const linha of linhas) {
    const m = !viuComando ? COMANDO.exec(linha) : null;
    if (!m) {
      blocos.push({ kind: viuComando ? 'assertiva' : 'texto', text: linha });
      continue;
    }
    viuComando = true;
    const ini = inicioDaFrase(linha, m.index);
    const fim = fimDaFrase(linha, m.index + m[0].length);
    const antes = linha.slice(0, ini).trim();
    const comando = linha.slice(ini, fim).trim();
    const depois = linha.slice(fim).trim();
    if (antes) blocos.push({ kind: 'texto', text: antes });
    blocos.push({ kind: 'comando', text: comando });
    if (depois) blocos.push({ kind: 'assertiva', text: depois });
  }

  // Sem comando reconhecido: o último parágrafo é a assertiva; os anteriores, texto-base.
  if (!viuComando && blocos.length) blocos[blocos.length - 1].kind = 'assertiva';
  return blocos;
}
