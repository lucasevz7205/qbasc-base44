// Confere um `bateria.json` contra o `mapa.json` do mesmo diretório.
// Uso: node scripts/nexo/validar-bateria.mjs src/data/kits/rf/rf-1-5 [outro/diretório ...]
// Sai com código 1 se houver qualquer problema.
import console from 'node:console';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { nosInferiores, problemasDaBateria } from '../../src/lib/nexo/batteries.js';
import { ALL_PILOT_ACTIVITIES } from '../../src/lib/nexo/controlled-pilot.js';

const ler = arquivo => JSON.parse(fs.readFileSync(arquivo, 'utf8'));

// Todo texto com mais de seis palavras dentro de um objeto (atividades já publicadas do tópico).
export function textosDe(valor, saida = []) {
  if (typeof valor === 'string') { if (valor.trim().split(/\s+/).length > 6) saida.push(valor); }
  else if (Array.isArray(valor)) valor.forEach(item => textosDe(item, saida));
  else if (valor && typeof valor === 'object') Object.values(valor).forEach(item => textosDe(item, saida));
  return saida;
}

export function textosExistentesDoTopico(topicId, itens) {
  const doBanco = itens.flatMap(item => [item.contexto, item.enunciado].filter(Boolean));
  const dasAtividades = textosDe(ALL_PILOT_ACTIVITIES.filter(activity => activity.topicId === topicId)
    .map(({ revision, items, label }) => ({ label, items, revision: { ...revision, kit: undefined } })));
  return [...doBanco, ...dasAtividades];
}

export function conferirDiretorio(diretorio) {
  const mapa = ler(path.join(diretorio, 'mapa.json'));
  const bateria = ler(path.join(diretorio, 'bateria.json'));
  const itensPath = path.join(diretorio, 'itens.json');
  const itens = fs.existsSync(itensPath) ? ler(itensPath) : [];
  const problemas = problemasDaBateria({ mapa, bateria, textosExistentes: textosExistentesDoTopico(mapa.topico, itens) });
  const nos = mapa.ramos.reduce((soma, ramo) => soma + nosInferiores(ramo).length, 0);
  const cenarios = bateria.casos.filter(caso => caso.varianteDe).length;
  const bases = bateria.casos.length - cenarios;
  const certos = bateria.casos.filter(caso => !caso.varianteDe && caso.gabarito === 'C').length;
  return { topico: mapa.topico, nos, bases, cenarios, certos, problemas };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  let falhou = false;
  for (const diretorio of process.argv.slice(2)) {
    const r = conferirDiretorio(diretorio);
    console.log(`${r.topico}: ${r.nos} nós inferiores · ${r.bases} casos-base (${r.certos} C, ${r.bases - r.certos} E) · ${r.cenarios} cenários · ${r.problemas.length} problemas`);
    for (const problema of r.problemas) console.log('  - ' + problema);
    falhou ||= r.problemas.length > 0;
  }
  process.exit(falhou ? 1 : 0);
}
