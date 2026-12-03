// Bancada do TI 1.4 · Compartilhamento e permissões, desenhada como a caixa Compartilhar do OneDrive:
// configurações do link (para quem o link funciona), permissão (editar ou visualizar), botão Copiar link
// e a lista de pessoas, cada uma com dois selos (abre, edita). Cada selo acende exatamente quando o
// modelo de acesso (acessoDoLink) diz que a pessoa abre ou edita.
// Função pura: mesmo estado → mesmo SVG.

import { figureSvg } from './iso-kit.mjs';
import { LINK_PEOPLE } from '../ti14-practices.js';
import { C, ICONES, OFF, ON, P, R, T, janela, monitor } from './onedrive-parts.mjs';

const ESCOPOS = ['especificas', 'organizacao', 'qualquer'];
const PERMISSOES = ['ver', 'editar'];
// Rótulos iguais aos das opções da prática (fonte do kit). A interface da Microsoft pode usar outros nomes.
const ROTULO_ESCOPO = { especificas: 'Pessoas específicas', organizacao: 'Pessoas da organização', qualquer: 'Qualquer pessoa com o link' };
const ROTULO_PERMISSAO = { editar: 'Editar', ver: 'Visualizar' };
const CADASTRO = new Map(LINK_PEOPLE.map(pessoa => [pessoa.id, pessoa]));

const W = 142;
const D = 94;

// Opção de escolha única: botão de rádio, rótulo e realce na linha escolhida.
function opcao(x, y, largura, rotulo, escolhida, marca) {
  return (escolhida ? R(x, y, largura, 7, 'od-escolhida', 1.2) : '')
    + C(x + 4, y + 3.5, 1.9, escolhida ? 'od-radio od-radio--on' : 'od-radio')
    + (escolhida ? C(x + 4, y + 3.5, 0.9, 'od-ponto-ativo') : '')
    + (marca ? ICONES[marca](x + 8, y + 1.1, 0.48) : '')
    + T(x + (marca ? 14.4 : 8.4), y + 4.8, rotulo, { cls: escolhida ? 'od-t' : 'od-t od-suave', size: 3.2 });
}

// Selo de acesso de uma pessoa: aceso com visto, ou apagado com traço.
function selo(x, y, aceso) {
  return aceso
    ? `<g class="od-selo ${ON}" data-lit="">${C(x, y, 2.9, 'od-ok-cheio')}${P(`M${x - 1.5} ${y + 0.1}l1.1 1.1 1.9-2.2`, 'od-ok-visto')}</g>`
    : `<g class="od-selo ${OFF}">${C(x, y, 2.9, 'od-pendente')}${P(`M${x - 1.3} ${y}h2.6`, 'od-traco')}</g>`;
}

function etiquetaDe(x, y, texto, cls) {
  const largura = texto.length * 1.5 + 3;
  return { svg: R(x, y - 2.9, largura, 4.2, cls, 1) + T(x + largura / 2, y + 0.2, texto, { cls: 'od-t od-mini', size: 2.5, anchor: 'middle' }), largura };
}

/**
 * @param {{ escopo: string|null, permissao: string|null }} estado
 * @param {Array<{ id: string, nome?: string, abre: boolean, edita: boolean }>} pessoas  saída de acessoDoLink
 * @param {{ width?: number, height?: number, label?: string }} [opcoes]
 * @returns {string} SVG completo, pronto para inserir em um contêiner
 */
export function ti14SharingBench({ escopo, permissao }, pessoas, { width = 520, height = 340, label } = {}) {
  // Estado sem escolha (null): nenhuma opção marcada e selos apagados.
  if (escopo !== null && !ESCOPOS.includes(escopo)) throw new Error('escopo inválido: ' + escopo);
  if (permissao !== null && !PERMISSOES.includes(permissao)) throw new Error('permissão inválida: ' + permissao);

  const { pecas, tela, w: larguraTela } = monitor(width, height, { w: 158, h: D + 10 });
  let ui = '';

  // Configurações do link: para quem o link funciona.
  ui += T(4, 12.6, 'Para quem o link funciona', { cls: 'od-t od-rotulo', size: 2.9 });
  ESCOPOS.forEach((valor, i) => { ui += opcao(3, 14.6 + i * 7.6, 70, ROTULO_ESCOPO[valor], escopo === valor); });

  // Permissão do link e botão Copiar link.
  ui += T(80, 12.6, 'O que a pessoa pode fazer', { cls: 'od-t od-rotulo', size: 2.9 });
  ui += opcao(79, 14.6, 58, ROTULO_PERMISSAO.editar, permissao === 'editar', 'lapis');
  ui += opcao(79, 22.2, 58, ROTULO_PERMISSAO.ver, permissao === 'ver', 'olho');
  ui += R(79, 30.6, 58, 6.4, 'od-botao', 1.4) + T(108, 35, 'Copiar link', { cls: 'od-t od-botao-texto', size: 3.1, anchor: 'middle' });

  // Lista de pessoas: quem abre e quem edita com esta configuração.
  ui += P(`M3 40.4h${W - 6}`, 'od-divisoria');
  ui += T(4, 45.6, 'Quem tenta usar o link', { cls: 'od-t od-rotulo', size: 2.9 });
  ui += T(113, 45.6, 'Abre', { cls: 'od-t od-rotulo', size: 2.9, anchor: 'middle' });
  ui += T(130, 45.6, 'Edita', { cls: 'od-t od-rotulo', size: 2.9, anchor: 'middle' });
  const passo = Math.min(9.2, (D - 48) / Math.max(pessoas.length, 1));
  pessoas.forEach((pessoa, i) => {
    const y = 47.4 + i * passo;
    const meio = y + passo / 2;
    const cadastro = CADASTRO.get(pessoa.id) ?? {};
    const nome = pessoa.nome ?? cadastro.nome ?? pessoa.id;
    if (i) ui += P(`M3 ${y}h${W - 6}`, 'od-divisoria od-divisoria--fina');
    ui += ICONES.pessoa(4, meio - 3.2, 0.64) + T(12.6, meio + 1.2, nome, { size: 3.2 });
    let x = 14 + nome.length * 1.78;
    for (const [mostra, texto, cls] of [[cadastro.listada, 'Destinatário', 'od-tag od-tag--lista'], [cadastro.externa, 'Externo', 'od-tag od-tag--externo']]) {
      if (!mostra) continue;
      const tag = etiquetaDe(x, meio + 0.9, texto, cls);
      ui += tag.svg;
      x += tag.largura + 1.6;
    }
    ui += selo(113, meio, Boolean(pessoa.abre)) + selo(130, meio, Boolean(pessoa.edita));
  });

  const caixa = janela({ x: (larguraTela - W) / 2, y: 1.8, w: W, d: D, titulo: 'Compartilhar “Orçamento.xlsx”', icone: 'nuvem' }, ui);
  const rotulo = label ?? `Bancada de compartilhamento: escopo ${escopo ?? 'sem escolha'}, permissão ${permissao ?? 'sem escolha'}`;
  return figureSvg({ width, height, label: rotulo, body: pecas + tela(caixa) });
}

// Selos acesos por configuração, para conferência de testes.
export function lampadasAcesas(pessoas) {
  return pessoas.reduce((total, pessoa) => total + Number(Boolean(pessoa.abre)) + Number(Boolean(pessoa.edita)), 0);
}

export { ESCOPOS, PERMISSOES };
