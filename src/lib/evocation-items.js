// Itens a evocar no nó. Com "Ocultar ideia-chave" ligado, a prime vira o primeiro item:
// some do cartão e da linha até ser lembrada, e entra na conferência como as outras chaves.
export function evocationItems(prime, keywords, config) {
  const keys = (keywords || []).filter(Boolean);
  const p = String(prime || '').trim();
  if (!config?.enabled || !config.hidePrime || !p) return keys;
  return [p, ...keys.filter(k => k !== p)];
}

// O conceito já foi treinado quando há item ou cartão avaliado ligado ao nó.
export function wasTrained(node) {
  const perf = node?.performance;
  return (Number(perf?.questions?.evaluated) || 0) + (Number(perf?.flashcards?.evaluated) || 0) > 0;
}

// Em vez de esmaecer as chaves sozinho, o mapa sugere evocar o que já foi treinado.
// Só quando o campo de escrita está desligado e o nó tem algo a evocar (chaves ou prime).
export function suggestEvocation(node, { prime, keywords, config }) {
  if (config?.enabled && config.showWriter) return false;
  if (!String(prime || '').trim() && !(keywords || []).length) return false;
  return wasTrained(node);
}

// Configuração que liga o campo de escrita a partir da sugestão. Sem chaves, a prime é o que se evoca.
export function configToEvoke(config, keywords) {
  const base = config?.enabled ? config : { enabled: false, hideLabels: false, hideSummary: false, showWriter: false, hidePrime: false };
  return { ...base, enabled: true, showWriter: true, ...((keywords || []).length ? {} : { hidePrime: true }) };
}
