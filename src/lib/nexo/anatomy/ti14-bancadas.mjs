// Bancadas do TI 1.4 (r2 a r5), no kit Anatomy, com as telas reais do OneDrive no Windows:
// Explorador de Arquivos com a coluna Status, barra de tarefas com rede e disco, pasta local e pasta
// na nuvem lado a lado, Lixeira, Histórico de versões e os quatro passos da coautoria.
// Cada função recebe o mesmo estado que a correção usa e acende exatamente as peças que o modelo
// diz estarem ativas. Marca de ativo: a classe `ti14-lampada--on` (verde-patina).
// Funções puras: mesmo estado, mesmo SVG.

import { figureSvg } from './iso-kit.mjs';
import { arquivoOcupaEspaco, efeitoDaAcao } from '../ti14-practices.js';
import {
  C, ICONES, ON, P, R, T, curto, janela, monitor, nomeCurto,
} from './onedrive-parts.mjs';

const figura = (svg, width, height, label) => figureSvg({ width, height, label, body: svg });
const TIPOS = ['word', 'excel', 'pdf'];
const grupo = (dentro, aceso) => `<g class="od-arq${aceso ? ' ' + ON : ''}">${dentro}</g>`;

// Cabeçalho de colunas do Explorador.
const colunas = (w, xStatus) => R(0, 7.4, w, 6.4, 'od-cabecalho')
  + T(13, 12.1, 'Nome', { cls: 'od-t od-rotulo', size: 2.9 }) + T(xStatus, 12.1, 'Status', { cls: 'od-t od-rotulo', size: 2.9 });

// r2 · Arquivos Sob Demanda. O Explorador mostra cada arquivo com o ícone de status do OneDrive:
// nuvem azul (somente online) ou círculo verde cheio (sempre neste dispositivo). A barra de tarefas
// mostra a rede e o disco: cada arquivo mantido no dispositivo ocupa uma fatia do disco.
export function ti14FilesBench({ arquivos = [], rede = false }, { width = 520, height = 320 } = {}) {
  const lista = arquivos.slice(0, 3);
  const { pecas, tela } = monitor(width, height, { w: 156, h: 92 });
  const W = 148;

  let ui = colunas(W, 86);
  lista.forEach((item, i) => {
    const y = 15 + i * 11;
    const sempre = item.estado === 'sempre';
    const online = item.estado === 'online';
    const semAcesso = online && !rede;
    if (i) ui += P(`M3 ${y - 0.4}h${W - 6}`, 'od-divisoria od-divisoria--fina');
    ui += ICONES.arquivo(3.6, y + 1.2, 0.8, TIPOS[i % TIPOS.length], semAcesso ? 'od-apagado' : '');
    ui += T(13, y + 6.6, curto(item.nome ?? 'Arquivo ' + (item.id ?? i + 1), 38), { cls: semAcesso ? 'od-t od-suave' : 'od-t', size: 3.3 });
    if (sempre) ui += grupo(ICONES.sempre(86, y + 1.4, 0.74), true) + T(95.4, y + 6.6, 'Sempre neste dispositivo', { size: 3 });
    else if (online) ui += ICONES.nuvem(86, y + 1.4, 0.74) + T(95.4, y + 6.6, rede ? 'Somente online' : 'Somente online · não abre', { cls: 'od-t od-suave', size: 3 });
    else ui += ICONES.pendente(86, y + 1.4, 0.74) + T(95.4, y + 6.6, 'Sem decisão', { cls: 'od-t od-suave', size: 3 });
  });
  const explorador = janela({ x: 4, y: 3, w: W, d: 50, titulo: 'OneDrive › Viagem', icone: 'pasta' }, ui);

  // Barra de tarefas: disco local (cresce com os arquivos mantidos) e rede.
  const ocupando = lista.filter(item => arquivoOcupaEspaco(item.estado)).length;
  const usado = Math.min(0.97, 0.58 + ocupando * 0.12);
  let barra = ICONES.monitor(3.4, 9.6, 0.62) + T(11, 14.2, 'Disco Local (C:)', { size: 3.1 })
    + R(40, 10.4, 44, 5, 'od-disco', 1) + R(40, 10.4, 44 * 0.58, 5, 'od-disco-base', 1);
  for (let i = 0; i < ocupando; i += 1) barra += R(40 + 44 * (0.58 + i * 0.12) + 0.5, 10.4, 44 * 0.12 - 0.5, 5, 'od-disco-arquivo', 0.6);
  barra += T(40, 21.4, ocupando ? `${ocupando} arquivo(s) do OneDrive ocupando o disco` : 'Nenhum arquivo do OneDrive ocupando o disco', { cls: 'od-t od-suave', size: 2.7 });
  barra += T(86, 14.2, Math.round(usado * 100) + '%', { cls: 'od-t od-suave', size: 2.9 });
  const disco = janela({ x: 4, y: 56, w: 104, d: 26, titulo: 'Este computador', icone: 'monitor' }, barra);
  // Rede: no canto da barra de tarefas, como no Windows.
  const bandeja = `<g class="od-rede${rede ? ' ' + ON : ''}">${ICONES.wifi(116, 0.6, 0.52, rede)}</g>`
    + T(123, 4.3, rede ? 'Conectado' : 'Sem internet', { cls: rede ? 'od-t' : 'od-t od-suave', size: 3 });

  return figura(pecas + tela(explorador + disco, bandeja), width, height, `Bancada de arquivos: ${arquivos.length} arquivo(s), rede ${rede ? 'disponível' : 'indisponível'}`);
}

// r3 · Sincronização. Duas janelas da mesma pasta: no OneDrive (nuvem, ao fundo) e no computador
// (Explorador, à frente). Cada arquivo aparece onde o efeito da ação o deixa. Liberar espaço troca a
// cópia local pela nuvem azul; excluir tira o arquivo dos dois lados e o leva à Lixeira.
export function ti14SyncBench({ arquivos = [] }, { width = 520, height = 320 } = {}) {
  const lista = arquivos.slice(0, 3);
  const { pecas, tela } = monitor(width, height, { w: 160, h: 98 });
  const W = 126;
  const X = 30;
  const lugares = [
    { nome: 'nuvem', y: 2.4, titulo: 'OneDrive (nuvem) › Pareceres', icone: 'nuvem' },
    { nome: 'local', y: 47.4, titulo: 'Este computador › OneDrive › Pareceres', icone: 'pasta' },
  ];
  const janelas = lugares.map(lugar => {
    let ui = colunas(W, 70);
    lista.forEach((item, i) => {
      const y = 15 + i * 9.6;
      const efeito = efeitoDaAcao(item.acao);
      const nome = nomeCurto(item.nome ?? 'Arquivo ' + (item.id ?? i + 1), 30);
      const presente = lugar.nome === 'local' ? efeito.local : efeito.nuvem;
      const liberado = lugar.nome === 'local' && !efeito.local && efeito.nuvem;
      if (i) ui += P(`M3 ${y - 0.3}h${W - 6}`, 'od-divisoria od-divisoria--fina');
      if (presente) {
        ui += grupo(ICONES.arquivo(3.6, y + 0.8, 0.74, TIPOS[i % TIPOS.length]), true) + T(13, y + 5.9, nome, { size: 3.2 });
        ui += lugar.nome === 'local'
          ? ICONES.sempre(70, y + 1.2, 0.68) + T(78.6, y + 5.9, 'Neste dispositivo', { size: 2.9 })
          : ICONES.visto(70, y + 1.2, 0.68) + T(78.6, y + 5.9, 'Guardado na nuvem', { size: 2.9 });
      } else if (liberado) {
        // Liberar espaço: o nome continua na pasta, sem ocupar o disco.
        ui += ICONES.arquivo(3.6, y + 0.8, 0.74, TIPOS[i % TIPOS.length], 'od-apagado') + T(13, y + 5.9, nome, { cls: 'od-t od-suave', size: 3.2 });
        ui += ICONES.nuvem(70, y + 1.2, 0.68) + T(78.6, y + 5.9, 'Somente online', { cls: 'od-t od-suave', size: 2.9 });
      } else {
        ui += R(3.4, y + 0.9, W - 6.8, 7.4, 'od-vaga', 1) + T(13, y + 5.9, nome, { cls: 'od-t od-riscado', size: 3.2 })
          + ICONES.ausente(70, y + 1.2, 0.68) + T(78.6, y + 5.9, 'Excluído', { cls: 'od-t od-suave', size: 2.9 });
      }
    });
    return janela({ x: X, y: lugar.y, w: W, d: 43, titulo: lugar.titulo, icone: lugar.icone }, ui);
  });

  // Lixeira: recebe os arquivos excluídos.
  const excluidos = lista.filter(item => { const efeito = efeitoDaAcao(item.acao); return !efeito.local && !efeito.nuvem; }).length;
  const atalho = ICONES.lixeira(7.5, 6, 1.5, excluidos > 0)
    + T(15, 26, 'Lixeira', { size: 3.1, anchor: 'middle' })
    + T(15, 30.6, excluidos ? `${excluidos} item(ns)` : 'vazia', { cls: 'od-t od-suave', size: 2.8, anchor: 'middle' });

  return figura(pecas + tela(atalho + janelas.join('')), width, height, `Bancada de sincronização: ${arquivos.length} arquivo(s)`);
}

// r4 · Recursos. Três painéis do OneDrive: Histórico de versões, Lixeira e a conta (de onde vem o
// prazo de recuperação). Acende o painel escolhido em cada caso (uma peça por recurso).
const RECURSOS = ['historico', 'lixeira', 'limites'];
export function ti14ResourcesBench({ escolhas = {} }, { width = 520, height = 320 } = {}) {
  const escolhidos = new Set(Object.values(escolhas).filter(valor => RECURSOS.includes(valor)));
  const { pecas, tela } = monitor(width, height, { w: 160, h: 78 });
  const W = 50;
  const D = 66;
  const linha = (y, rotulo, acao, apagado) => P(`M3 ${y - 0.4}h${W - 6}`, 'od-divisoria od-divisoria--fina')
    + ICONES.arquivo(3, y + 1, 0.62, 'word', apagado ? 'od-apagado' : '') + T(10.4, y + 5.2, rotulo, { cls: apagado ? 'od-t od-suave' : 'od-t', size: 3 })
    + (acao ? R(W - 19, y + 1.2, 16, 5.6, 'od-botao-vazado', 1.2) + T(W - 11, y + 5.1, acao, { cls: 'od-t od-mini', size: 2.5, anchor: 'middle' }) : '');
  const consultado = on => (on ? ICONES.visto(W - 9, 9.4, 0.6) : '');

  const paineis = [
    {
      id: 'historico', titulo: 'Histórico de versões', icone: 'relogio',
      ui: on => T(4, 13.6, 'Parecer.docx', { cls: 'od-t od-rotulo', size: 2.9 }) + consultado(on)
        + linha(16, '3.0 · atual', '') + linha(25, '2.0 · ontem', 'Restaurar') + linha(34, '1.0', 'Restaurar')
        + T(4, 49, 'O arquivo continua', { cls: 'od-t od-suave', size: 2.7 }) + T(4, 53, 'na pasta: recupera a', { cls: 'od-t od-suave', size: 2.7 }) + T(4, 57, 'redação anterior.', { cls: 'od-t od-suave', size: 2.7 }),
    },
    {
      id: 'lixeira', titulo: 'Lixeira', icone: 'lixeira',
      ui: on => T(4, 13.6, 'Itens excluídos', { cls: 'od-t od-rotulo', size: 2.9 }) + consultado(on)
        + linha(16, 'Anexo.docx', 'Restaurar', true)
        + T(4, 49, 'Recupera o arquivo', { cls: 'od-t od-suave', size: 2.7 }) + T(4, 53, 'excluído, enquanto', { cls: 'od-t od-suave', size: 2.7 }) + T(4, 57, 'estiver disponível.', { cls: 'od-t od-suave', size: 2.7 }),
    },
    {
      id: 'limites', titulo: 'Limites da conta', icone: 'pessoa',
      ui: on => T(4, 13.6, 'Conta em uso', { cls: 'od-t od-rotulo', size: 2.9 }) + consultado(on)
        + P(`M3 15.6h${W - 6}`, 'od-divisoria od-divisoria--fina')
        + C(6, 20.4, 1.7, 'od-radio') + T(10.4, 21.5, 'Pessoal', { size: 3 })
        + C(6, 27.6, 1.7, 'od-radio') + T(10.4, 28.7, 'Trabalho ou escola', { size: 3 })
        + P(`M3 32.6h${W - 6}`, 'od-divisoria od-divisoria--fina')
        + T(4, 38.4, 'Prazo da lixeira', { cls: 'od-t od-rotulo', size: 2.9 }) + T(4, 43.4, 'depende da conta', { size: 3 })
        + T(4, 53, 'Não existe um prazo', { cls: 'od-t od-suave', size: 2.7 }) + T(4, 57, 'único para todas.', { cls: 'od-t od-suave', size: 2.7 }),
    },
  ];
  const janelas = paineis.map((painel, i) => {
    const on = escolhidos.has(painel.id);
    return janela({ x: 2.5 + i * (W + 2.5), y: 2.6, w: W, d: D, titulo: painel.titulo, icone: painel.icone, aceso: on, fechar: false }, painel.ui(on));
  });
  return figura(pecas + tela(janelas.join('')), width, height, `Bancada de recursos: ${escolhidos.size} recurso(s) escolhido(s)`);
}

// r5 · Ordem de coautoria. Um cartão por etapa, na ordem das posições, ligados por setas: salvar no
// OneDrive ou SharePoint, arquivo compatível, permissão de edição e as pessoas editando juntas.
// Acesos: as primeiras `ativas` posições.
const ETAPAS = {
  local: { rotulo: 'Local', nota: 'OneDrive ou SharePoint', arte: () => ICONES.nuvem(8, 12, 1.8) },
  compativel: { rotulo: 'Compatibilidade', nota: 'arquivo compatível', arte: () => ICONES.arquivo(9.5, 12, 1.7, 'word') },
  permissao: { rotulo: 'Permissão', nota: 'pode editar', arte: () => ICONES.lapis(8.5, 12, 1.8) },
  abrir: { rotulo: 'Edição conjunta', nota: 'mesmo arquivo', arte: () => ICONES.pessoa(4.5, 14, 1.3) + ICONES.pessoa(17.5, 14, 1.3) },
};
export function ti14OrderBench({ ordem = [], ativas = ordem.length }, { width = 520, height = 320 } = {}) {
  const lista = ordem.slice(0, 5);
  const W = 35;
  const D = 50;
  const passo = W + 5;
  const largura = Math.max(lista.length * passo + 3, 124);
  const { pecas, tela } = monitor(width, height, { w: largura, h: 66 });
  const x0 = (largura - (lista.length * passo - 5)) / 2;

  // Setas entre um cartão e o seguinte.
  let setas = '';
  lista.forEach((_, i) => {
    if (i === lista.length - 1) return;
    const xa = x0 + i * passo + W + 0.7;
    setas += P(`M${xa} 29.5h3.4m-1.5-1.6 1.5 1.6-1.5 1.6`, 'od-traco-forte');
  });

  const cartoes = lista.map((id, i) => {
    const on = i < ativas;
    const etapa = ETAPAS[id];
    const ui = C(W - 6, 13, 3.2, on ? 'od-ok-cheio' : 'od-radio') + T(W - 6, 14.2, String(i + 1), { cls: on ? 'od-t od-numero--on' : 'od-t', size: 3.2, anchor: 'middle' })
      + (etapa ? etapa.arte() + T(W / 2, 38, etapa.rotulo, { size: 3.3, anchor: 'middle' }) + T(W / 2, 43.4, etapa.nota, { cls: 'od-t od-suave', size: 2.6, anchor: 'middle' })
        : ICONES.arquivo(9.5, 12, 1.7, 'word') + T(W / 2, 38, curto(id, 16), { size: 3.3, anchor: 'middle' }));
    return janela({ x: x0 + i * passo, y: 4.5, w: W, d: D, titulo: 'Etapa ' + (i + 1), icone: '', aceso: on, fechar: false }, ui);
  });

  return figura(pecas + tela(setas + cartoes.join('')), width, height, `Bancada de ordem: ${Math.min(ativas, ordem.length)} de ${ordem.length} etapa(s) ativa(s)`);
}
