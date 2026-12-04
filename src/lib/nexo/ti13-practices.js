// Práticas visuais NEXO do TI 1.3 (Microsoft PowerPoint, Microsoft 365).
// Uma prática por Tópico direto do Núcleo (8), com citações restritas ao próprio Tópico.
// Fonte dos fatos: mapa e cartões aprovados do kit ti-1-3 (aula "5. MS-Powerpoint").
// Ficam de fora os pontos que o mapa marca como não verificados: Ctrl+A de Abrir, tecla E,
// vídeo incorporado x vinculado, F7/Shift+F7, "pasta de trabalho" e o comportamento de .ppsx/.pps.
//
// Cada modelo traz `figura`: o que a janela do PowerPoint desenha (anatomy/ti13-bench.mjs).
//   vista   → tela desenhada (normal, backstage, apresentador, palco, exibir, m365)
//   zonas   → em que lugar real da janela cai a ficha de cada destino
//   estado  → função pura da resposta para o estado da janela (simulações)
// A figura lê a mesma resposta que a correção; nada nela depende do gabarito antes de conferir.
import ti13Mapa from '../../data/kits/ti/ti-1-3/mapa.json' with { type: 'json' };
import ti13Cartoes from '../../data/kits/ti/ti-1-3/cartoes.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const TI13_TOPIC_ID = 'ti-1-3';
export const TI13_SOURCE_PREFIXES = Object.freeze(['5. MS-Powerpoint.txt']);
const KIT_TITULO = 'TI 1.3 · Microsoft PowerPoint (Microsoft 365)';

const d = (value, label, desc) => ({ value, label, desc });
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });
const c = n => 'ti-1-3-c' + String(n).padStart(2, '0');

function pratica(p) {
  const usados = new Set([...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  return Object.freeze({ ...p, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- Tópico 1 · Conceitos e Microsoft 365 ----------
const r1 = pratica({
  nodeId: 'r1',
  title: 'Conceitos e Microsoft 365',
  objetivo: 'Descrever o que o Microsoft 365 muda no trabalho com a apresentação: nuvem, ritmo das novidades e coautoria.',
  exemplo: {
    caso: 'Uma servidora digita o título de um slide no PowerPoint, o editor de apresentações da suíte.',
    modelo: {
      mecanica: 'simular',
      figura: { vista: 'm365', semMarcas: true, estado: r => ({ palavraErrada: r.digitacao === 'errada' }) },
      controles: [{
        id: 'digitacao', label: 'Palavra digitada no título', expected: 'errada', cartao: [c(3), c(2)],
        why: 'Como as demais ferramentas de escritório, o PowerPoint tem Corretor Ortográfico.',
        estados: [d('certa', 'Grafia correta', 'Nada é marcado no texto do slide.'), d('errada', 'Grafia errada', 'O Corretor Ortográfico marca a palavra.')],
      }],
      saidas: [{ id: 'marcada', label: 'Palavra marcada pelo Corretor Ortográfico', acende: r => r.digitacao === 'errada' }],
    },
    passos: [
      { titulo: 'Grafia correta', acao: 'Digite o título sem erro.', resposta: { digitacao: 'certa' }, efeito: 'O título aparece limpo no slide.', porque: 'Sem erro de grafia, o corretor não tem o que marcar.' },
      { titulo: 'Grafia errada', acao: 'Gire o controle para a grafia errada.', resposta: { digitacao: 'errada' }, efeito: 'A palavra errada fica sublinhada no slide.', porque: 'O PowerPoint trabalha com texto nos slides e, como as demais ferramentas de escritório, tem Corretor Ortográfico.' },
    ],
    resumo: 'O PowerPoint é o editor de apresentações da suíte e tem Corretor Ortográfico.',
  },
  treino: {
    mecanica: 'simular',
    figura: {
      vista: 'm365',
      estado: r => ({ coautoria: r.equipe ?? null, calendario: r.ritmo ?? null, base: r.base ?? null }),
    },
    caso: 'Três servidores preparam a mesma apresentação e querem editá-la no mesmo momento, sem trocar cópias. Um deles pergunta em que a suíte se apoia e com que frequência chegam novidades. Ajuste os três controles para descrever o Microsoft 365 segundo a aula.',
    controles: [
      {
        id: 'equipe', label: 'Trabalho da equipe no arquivo', expected: 'coautoria', cartao: c(1),
        why: 'Com a coautoria em tempo real, várias pessoas trabalham no mesmo documento ao mesmo tempo, e todos são notificados quando o arquivo é atualizado.',
        estados: [
          d('copias', 'Cópias enviadas por e-mail', 'Cada pessoa edita a sua cópia, e alguém precisa juntar as versões depois.'),
          d('coautoria', 'Coautoria em tempo real', 'Todos trabalham no mesmo documento ao mesmo tempo e são notificados das atualizações.'),
        ],
      },
      {
        id: 'ritmo', label: 'Ritmo das novidades', expected: 'mensal', cartao: c(4),
        why: 'Segundo a aula, desde janeiro de 2019 as atualizações são mensais. O pacote de novidades a cada três anos era o ritmo antigo.',
        estados: [
          d('trienal', 'Um pacote a cada três anos', 'Era o ritmo antigo, anterior às atualizações mensais.'),
          d('mensal', 'Atualizações mensais', 'Ritmo que a aula atribui ao período desde janeiro de 2019.'),
        ],
      },
      {
        id: 'base', label: 'Em que a suíte se apoia', expected: 'nuvem', cartao: c(1),
        why: 'O Microsoft 365 substituiu o pacote Office e é uma suíte de escritório baseada em nuvem.',
        estados: [
          d('local', 'Só no computador local', 'Não descreve o Microsoft 365, que a aula apresenta como baseado em nuvem.'),
          d('nuvem', 'Na nuvem', 'O Microsoft 365 é a suíte baseada em nuvem que substituiu o pacote Office.'),
        ],
      },
    ],
    saidas: [
      { id: 'juntos', label: 'Três pessoas no mesmo arquivo ao mesmo tempo', acende: r => r.equipe === 'coautoria' },
      { id: 'mensal', label: 'Novidades todo mês', acende: r => r.ritmo === 'mensal' },
      { id: 'nuvem', label: 'Suíte baseada em nuvem', acende: r => r.base === 'nuvem' },
    ],
  },
});

// ---------- Tópico 2 · Interface gráfica ----------
const r2 = pratica({
  nodeId: 'r2',
  title: 'Interface gráfica',
  objetivo: 'Ligar cada necessidade à área da janela do PowerPoint que a atende.',
  exemplo: {
    caso: 'O slide 3 traz um quadro que não será mostrado nesta reunião, mas ainda vai ser atualizado.',
    modelo: {
      mecanica: 'simular',
      figura: { vista: 'normal', guia: 'inicio', semMarcas: true, atual: 3, estado: r => ({ ocultos: r.ocultar === 'sim' ? [3] : [] }) },
      controles: [{
        id: 'ocultar', label: 'Ocultar Slide na miniatura 3', expected: 'sim', cartao: [c(17), c(97)],
        why: 'O slide oculto não é exibido na apresentação, mas continua no arquivo e pode ser modificado no modo de edição.',
        estados: [d('nao', 'Desligado', 'O slide 3 é exibido normalmente.'), d('sim', 'Ligado', 'O número do slide 3 fica cortado, e ele não é exibido na apresentação.')],
      }],
      saidas: [
        { id: 'exibido', label: 'Slide 3 exibido na apresentação', acende: r => r.ocultar !== 'sim' },
        { id: 'editavel', label: 'Slide 3 editável no modo de edição', acende: () => true },
      ],
    },
    passos: [
      { titulo: 'Antes', acao: 'Observe a miniatura 3 no painel da esquerda.', resposta: { ocultar: 'nao' }, efeito: 'O número 3 aparece sem corte. O slide será exibido.', porque: 'Slides sem a numeração cortada entram na apresentação.' },
      { titulo: 'Ocultar', acao: 'Clique com o botão direito na miniatura 3 e escolha Ocultar Slide.', resposta: { ocultar: 'sim' }, efeito: 'O número 3 fica cortado. A lâmpada de exibição apaga, e a de edição continua acesa.', porque: 'Ocultar não é excluir: o slide deixa de ser exibido, mas continua no arquivo e editável.' },
    ],
    resumo: 'O slide oculto tem a numeração cortada, não é exibido na apresentação e continua editável.',
  },
  treino: {
    mecanica: 'associar',
    figura: { vista: 'normal', guia: 'inicio', rotulos: true, zonas: { qat: 'qat', faixa: 'faixa', slides: 'painel', notas: 'notas', status: 'status' } },
    caso: 'Um colega que nunca usou o PowerPoint descreve cinco necessidades. Ligue cada uma à área da janela que a atende. Cada área serve a uma só necessidade.',
    alvos: [
      d('qat', 'Barra de Ferramentas de Acesso Rápido', 'Fica no canto superior esquerdo, reúne comandos de uso frequente e aceita novos comandos.'),
      d('faixa', 'Faixa de Opções', 'Fica na parte superior e agrupa as funcionalidades em guias, grupos e comandos.'),
      d('slides', 'Painel de Slides', 'Mostra as miniaturas dos slides, à esquerda no modo Normal.'),
      d('notas', 'Painel de Anotações', 'É a caixa abaixo do slide, para as anotações do orador.'),
      d('status', 'Barra de Status', 'Fica na região mais inferior da janela.'),
    ],
    itens: [
      it('pontos', 'Guardar o que pretende dizer ao apresentar o slide, sem que o público veja', 'notas', [c(7), c(14)], 'As anotações do orador ficam na caixa abaixo do slide e, na apresentação, aparecem só no monitor de quem apresenta.'),
      it('duplicar', 'Duplicar ou ocultar um slide com o botão direito do mouse', 'slides', [c(16), c(8)], 'O menu de contexto da miniatura oferece duplicar, excluir e ocultar slides.'),
      it('numero', 'Conferir o número do slide atual e o total de slides', 'status', [c(18), c(9)], 'À esquerda, a barra da região mais inferior mostra o número do slide atual e o total.'),
      it('frequente', 'Deixar a Verificação Ortográfica a um clique, junto de Salvar, Desfazer e Refazer', 'qat', [c(5), c(10)], 'A barra do canto superior esquerdo é personalizável: a seta ao lado do Refazer adiciona comandos.'),
      it('comando', 'Chegar ao comando Colar passando pela guia e pelo grupo em que ele fica', 'faixa', [c(6), c(11), c(12)], 'Guias contêm grupos, e grupos contêm comandos: Página Inicial, Área de Transferência, Colar.'),
    ],
  },
});

// ---------- Tópico 3 · Guia Arquivo e formatos ----------
const r3 = pratica({
  nodeId: 'r3',
  title: 'Guia Arquivo e formatos',
  objetivo: 'Escolher o comando do Backstage e a extensão de arquivo que cada tarefa pede.',
  exemplo: {
    caso: 'Uma apresentação institucional, com logomarca e estilos, será gravada pelo Salvar Como (F12).',
    modelo: {
      mecanica: 'simular',
      figura: { vista: 'backstage', semMarcas: true, estado: r => ({ salvarComo: r.tipo ?? null }) },
      controles: [{
        id: 'tipo', label: 'Tipo escolhido em Salvar Como', expected: 'potx', cartao: [c(22), c(24), c(25), c(26)],
        why: 'A extensão .potx salva o arquivo como modelo, com layout predefinido para reaproveitar. A extensão padrão de edição é .pptx.',
        estados: [d('pptx', 'Apresentação (.pptx)', 'Grava uma apresentação comum, na extensão padrão.'), d('potx', 'Modelo (.potx)', 'Grava o arquivo como modelo, com layout predefinido.')],
      }],
      saidas: [
        { id: 'padrao', label: 'Arquivo na extensão padrão', acende: r => r.tipo === 'pptx' },
        { id: 'modelo', label: 'Arquivo gravado como modelo', acende: r => r.tipo === 'potx' },
      ],
    },
    passos: [
      { titulo: 'Padrão', acao: 'Abra Salvar Como (F12) e mantenha o tipo Apresentação.', resposta: { tipo: 'pptx' }, efeito: 'O arquivo sai como Institucional.pptx.', porque: '.pptx é a extensão que o PowerPoint usa quando o usuário não escolhe outra.' },
      { titulo: 'Modelo', acao: 'Troque o tipo para Modelo.', resposta: { tipo: 'potx' }, efeito: 'O arquivo sai como Institucional.potx.', porque: 'Modelos têm extensão .potx ou .potm e já trazem layout predefinido para reaproveitar.' },
    ],
    resumo: '.pptx é a extensão padrão de edição. .potx (ou .potm) grava o arquivo como modelo.',
  },
  treino: {
    mecanica: 'classificar',
    figura: { vista: 'backstage', zonas: { info: 'info', novo: 'novo', imprimir: 'imprimir', compartilhar: 'compartilhar', exportar: 'exportar' } },
    caso: 'Na guia Arquivo, uma servidora tem seis tarefas a fazer com o arquivo. Coloque cada tarefa no comando do Backstage que a realiza. Um comando pode receber mais de uma tarefa.',
    categorias: [
      d('info', 'Informações', 'Mostra as Propriedades do arquivo, que são os metadados.'),
      d('novo', 'Novo', 'Cria uma apresentação em branco ou a partir de modelos pré-fabricados.'),
      d('imprimir', 'Imprimir', 'Imprime a apresentação inteira, slides específicos ou uma seleção, com cópias, impressora e lados do papel.'),
      d('compartilhar', 'Compartilhar', 'Faz upload da apresentação no OneDrive ou a envia como anexo de e-mail.'),
      d('exportar', 'Exportar', 'Gera a apresentação em PDF ou XPS.'),
    ],
    itens: [
      it('autor', 'Ler o autor e a data de modificação da apresentação', 'info', c(23), 'Autor e datas são metadados, mostrados na seção Propriedades do menu Informações.'),
      it('pdf', 'Gerar a apresentação em PDF', 'exportar', c(29), 'PDF e XPS vêm de Exportar.'),
      it('anexo', 'Enviar a apresentação como anexo de e-mail', 'compartilhar', c(21), 'Compartilhar envia a apresentação como anexo de e-mail ou faz upload no OneDrive.'),
      it('modelo', 'Começar por um modelo pré-fabricado', 'novo', [c(20), c(26)], 'O comando Novo apresenta modelos pré-fabricados, além da Apresentação em Branco.'),
      it('papel', 'Passar para o papel só alguns slides, nos dois lados da folha', 'imprimir', [c(28), c(20)], 'Imprimir (Ctrl+P) aceita slides específicos e a impressão em ambos os lados do papel.'),
      it('onedrive', 'Fazer upload da apresentação no OneDrive', 'compartilhar', c(21), 'O upload no OneDrive está em Compartilhar, não em Exportar.'),
    ],
  },
});

// ---------- Tópico 4 · Página Inicial e Revisão ----------
const r4 = pratica({
  nodeId: 'r4',
  title: 'Página Inicial e Revisão',
  objetivo: 'Ligar cada pedido de edição ao comando da Página Inicial ou da Revisão que o atende.',
  exemplo: {
    caso: 'No slide 2, os espaços reservados de título e de conteúdo foram arrastados e redimensionados.',
    modelo: {
      mecanica: 'simular',
      figura: { vista: 'normal', guia: 'inicio', semMarcas: true, atual: 2, estado: r => ({ espacos: r.comando ?? 'nenhum', comandoAceso: r.comando === 'nenhum' ? null : r.comando }) },
      controles: [{
        id: 'comando', label: 'Comando do grupo Slides', expected: 'redefinir', cartao: [c(36), c(33)],
        why: 'Redefinir restabelece posição, tamanho e formatação dos espaços reservados. Layout muda a disposição do slide.',
        estados: [
          d('nenhum', 'Nenhum', 'Os espaços reservados continuam fora do lugar.'),
          d('layout', 'Layout: Slide de Título', 'A disposição do slide muda para outra opção predefinida.'),
          d('redefinir', 'Redefinir', 'Posição, tamanho e formatação dos espaços reservados voltam ao padrão.'),
        ],
      }],
      saidas: [
        { id: 'disposicao', label: 'Disposição do slide trocada', acende: r => r.comando === 'layout' },
        { id: 'padrao', label: 'Espaços reservados de volta ao padrão', acende: r => r.comando === 'redefinir' },
      ],
    },
    passos: [
      { titulo: 'Fora do lugar', acao: 'Observe o slide 2 sem acionar comando.', resposta: { comando: 'nenhum' }, efeito: 'Título e conteúdo estão tortos e com tamanhos alterados.', porque: 'Os espaços reservados foram movidos à mão.' },
      { titulo: 'Layout', acao: 'Escolha Layout e a opção Slide de Título.', resposta: { comando: 'layout' }, efeito: 'O slide passa a ter título e subtítulo centralizados.', porque: 'Layout altera a disposição do slide, com opções predefinidas.' },
      { titulo: 'Redefinir', acao: 'Volte e acione Redefinir.', resposta: { comando: 'redefinir' }, efeito: 'Título e conteúdo voltam à posição e ao tamanho padrão, na mesma disposição.', porque: 'Redefinir restabelece posição, tamanho e formatação dos espaços reservados, sem trocar o layout.' },
    ],
    resumo: 'Layout muda a disposição do slide. Redefinir devolve os espaços reservados ao padrão.',
  },
  treino: {
    mecanica: 'associar',
    figura: { vista: 'normal', guia: 'inicio', extra: 'comparar', zonas: { pincel: 'cmd:pincel', secao: 'cmd:secao', centralizar: 'cmd:centralizar', organizar: 'cmd:organizar', comparar: 'cmd:comparar' } },
    caso: 'Cinco pedidos chegam enquanto você edita uma apresentação. Ligue cada pedido ao comando que o atende. Cada comando serve a um só pedido.',
    alvos: [
      d('pincel', 'Pincel de Formatação', 'Copia a formatação de uma seleção e a aplica no destino. Não copia o conteúdo.'),
      d('secao', 'Seção', 'Comando do grupo Slides que organiza os slides em seções.'),
      d('centralizar', 'Centralizar', 'Comando do grupo Parágrafo, com o atalho Ctrl+E.'),
      d('organizar', 'Organizar', 'Comando do grupo Desenho que altera ordem, posição e rotação dos objetos e permite agrupá-los.'),
      d('comparar', 'Comparar', 'Comando da guia Revisão que compara e combina outra apresentação com a atual.'),
    ],
    itens: [
      it('formato', 'Dar ao título do slide 5 a mesma aparência do título do slide 1, sem levar o texto', 'pincel', [c(37), c(40)], 'O Pincel de Formatação copia a formatação, não o conteúdo. Com clique duplo, aplica em vários lugares.'),
      it('blocos', 'Dividir os 40 slides em blocos por assunto', 'secao', c(34), 'O comando Seção, do grupo Slides, organiza os slides em seções.'),
      it('meio', 'Pôr o título no meio da linha com Ctrl+E', 'centralizar', [c(38), c(32)], 'Na versão em português, Ctrl+E centraliza o parágrafo.'),
      it('juntas', 'Fazer três formas se moverem como um único objeto', 'organizar', c(41), 'Organizar, no grupo Desenho, permite agrupar objetos para tratá-los como um só.'),
      it('versoes', 'Juntar a versão do colega à sua e aceitar ou rejeitar cada mudança', 'comparar', [c(31), c(42)], 'O PowerPoint não tem Controlar Alterações. A guia Revisão oferece Comparar, que compara e combina apresentações.'),
    ],
  },
});

// ---------- Tópico 5 · Inserir e Design ----------
const r5 = pratica({
  nodeId: 'r5',
  title: 'Inserir e Design',
  objetivo: 'Separar o que se insere no slide do que é aparência geral da apresentação.',
  exemplo: {
    caso: 'Uma apresentação de quatro slides está sem tema. Na guia Design, escolhe-se um tema e depois uma variante.',
    modelo: {
      mecanica: 'simular',
      figura: { vista: 'normal', guia: 'design', semMarcas: true, atual: 1, estado: r => ({ tema: r.design ?? 'sem', comandoAceso: r.design === 'tema' ? 'temas' : r.design === 'variante' ? 'variantes' : null }) },
      controles: [{
        id: 'design', label: 'Escolha na guia Design', expected: 'variante', cartao: [c(44), c(54), c(53)],
        why: 'O tema dá aparência constante com um conjunto de cores, fontes e efeitos. A variante personaliza o design atual.',
        estados: [
          d('sem', 'Sem tema', 'Os slides ficam sem um conjunto comum de cores, fontes e efeitos.'),
          d('tema', 'Tema aplicado', 'Todos os slides passam a usar o mesmo conjunto de cores, fontes e efeitos.'),
          d('variante', 'Variante do tema', 'A aparência do design atual é personalizada, por exemplo com outra paleta de cores.'),
        ],
      }],
      saidas: [
        { id: 'constante', label: 'Aparência constante em todos os slides', acende: r => r.design === 'tema' || r.design === 'variante' },
        { id: 'paleta', label: 'Paleta do design personalizada', acende: r => r.design === 'variante' },
      ],
    },
    passos: [
      { titulo: 'Sem tema', acao: 'Observe as quatro miniaturas sem tema.', resposta: { design: 'sem' }, efeito: 'Os slides estão em branco, sem faixa de cor.', porque: 'Nenhum conjunto de cores, fontes e efeitos foi aplicado.' },
      { titulo: 'Tema', acao: 'Escolha um tema no grupo Temas.', resposta: { design: 'tema' }, efeito: 'As quatro miniaturas e o slide ganham a mesma faixa e a mesma cor.', porque: 'Cada tema usa um conjunto de cores, fontes e efeitos para criar aparência constante.' },
      { titulo: 'Variante', acao: 'Escolha uma opção no grupo Variantes.', resposta: { design: 'variante' }, efeito: 'A cor da faixa muda em todos os slides. O desenho continua o mesmo.', porque: 'Variantes personalizam a aparência do design atual, como paletas de cores diferentes.' },
    ],
    resumo: 'Tema é o conjunto de cores, fontes e efeitos da apresentação. Variante ajusta o design atual.',
  },
  treino: {
    mecanica: 'comparar',
    figura: { vista: 'duasGuias', zonas: { inserir: 'bandeja:inserir', design: 'bandeja:design' } },
    caso: 'Seis tarefas chegam para a mesma apresentação. Envie cada uma à guia em que o comando está.',
    lados: [
      d('inserir', 'Guia Inserir', 'Acrescenta objetos ao slide, nos grupos Ilustrações, Links, Texto e Mídia, entre outros.'),
      d('design', 'Guia Design', 'Controla a aparência geral da apresentação, nos grupos Temas, Variantes, Personalizar e Designer.'),
    ],
    itens: [
      it('smartart', 'Pôr no slide um fluxograma SmartArt novo', 'inserir', [c(47), c(46)], 'SmartArt fica no grupo Ilustrações, da guia que acrescenta objetos ao slide.'),
      it('tamanho', 'Mudar os slides de 4:3 para widescreen 16:9', 'design', c(55), 'Tamanho do Slide fica no grupo Personalizar, da guia que controla a aparência geral.'),
      it('link', 'Ligar um texto a uma página da Web com Ctrl+K', 'inserir', c(49), 'Link (Ctrl+K) fica no grupo Links, da guia que acrescenta objetos ao slide.'),
      it('cores', 'Trocar o conjunto de cores, fontes e efeitos de toda a apresentação', 'design', [c(54), c(44)], 'Esse conjunto é o tema, escolhido na guia que controla a aparência geral.'),
      it('trilha', 'Acrescentar uma trilha sonora só aos slides 3 a 6', 'inserir', [c(51), c(45)], 'Áudio fica no grupo Mídia, e a trilha pode abranger apenas uma parte da apresentação.'),
      it('paleta', 'Escolher outra paleta de cores para o desenho já aplicado', 'design', c(53), 'Variantes é um dos grupos da guia de aparência geral, ao lado de Temas, Personalizar e Designer.'),
    ],
  },
});

// ---------- Tópico 6 · Transições e Animações ----------
const LADOS_R6 = [
  d('transicao', 'Transição', 'Ocorre quando o usuário move de um slide para outro.'),
  d('animacao', 'Animação', 'Ocorre em objetos (texto, imagem etc.) dentro de um mesmo slide.'),
];
const ZONAS_R6 = { transicao: 'entre', animacao: 'objetos' };
const r6 = pratica({
  nodeId: 'r6',
  title: 'Transições e Animações',
  objetivo: 'Distinguir o efeito da passagem entre slides do efeito aplicado a um objeto dentro do slide.',
  exemplo: {
    caso: 'Uma apresentação tem dois efeitos: um no título do slide 2 e outro na troca do slide 2 pelo 3.',
    modelo: {
      mecanica: 'comparar',
      figura: { vista: 'palco', rotulos: true, zonas: ZONAS_R6 },
      lados: LADOS_R6,
      itens: [
        it('titulo', 'Título que surge ao clicar, dentro do slide 2', 'animacao', [c(59), c(56)], 'O efeito age sobre um objeto dentro de um mesmo slide.'),
        it('troca', 'Efeito ao mudar do slide 2 para o slide 3', 'transicao', c(57), 'O efeito ocorre na passagem de um slide para outro.'),
      ],
    },
    passos: [
      { titulo: 'Dentro do slide', acao: 'Envie a ficha A, o título que surge ao clicar.', resposta: { titulo: 'animacao' }, efeito: 'A ficha A pousa sobre os objetos do slide.', porque: 'O título é um objeto dentro de um mesmo slide. Efeito em objeto é animação.' },
      { titulo: 'Entre slides', acao: 'Envie a ficha B, o efeito da troca do slide 2 pelo 3.', resposta: { titulo: 'animacao', troca: 'transicao' }, efeito: 'A ficha B pousa no vão entre as miniaturas 2 e 3.', porque: 'A transição ocorre quando se move de um slide para outro.' },
    ],
    resumo: 'Transição ocorre na passagem de um slide para outro. Animação atua em objetos dentro de um mesmo slide.',
  },
  treino: {
    mecanica: 'comparar',
    figura: { vista: 'palco', zonas: ZONAS_R6 },
    caso: 'Uma colega descreve seis efeitos que quer na apresentação e não sabe em qual guia configurar cada um. Envie cada efeito ao recurso que o produz.',
    lados: LADOS_R6,
    itens: [
      it('som', 'Som que toca enquanto um slide dá lugar ao outro', 'transicao', c(60), 'No grupo Intervalo da guia Transições, Som escolhe o que toca durante a passagem.'),
      it('trajeto', 'Imagem que percorre uma trajetória no slide', 'animacao', c(65), 'Caminho da Animação move o objeto por uma trajetória, dentro do slide.'),
      it('segundos', 'Slide que avança sozinho após 5 segundos', 'transicao', [c(62), c(95)], 'Avançar Slide, no grupo Intervalo da guia Transições, pode ser ao clicar ou após um número de segundos.'),
      it('cor', 'Texto que muda de cor para chamar a atenção', 'animacao', c(64), 'Ênfase é um dos quatro tipos de efeito aplicados a objetos.'),
      it('repetir', 'Repetir em outras duas imagens o efeito de entrada já aplicado à primeira', 'animacao', [c(67), c(63)], 'O Pincel de Animação copia o efeito de um objeto para outros.'),
      it('chegada', 'Efeito escolhido para a chegada do slide 4, vindo do slide 3', 'transicao', c(61), 'Transição para este Slide escolhe o efeito entre este slide e o anterior.'),
    ],
  },
});

// ---------- Tópico 7 · Apresentação de Slides ----------
const r7 = pratica({
  nodeId: 'r7',
  title: 'Apresentação de Slides',
  objetivo: 'Escolher como iniciar, para quem exibir e o que o orador vê durante a apresentação.',
  exemplo: {
    caso: 'Uma palestrante liga o notebook a um projetor e usa o Modo de Exibição do Apresentador.',
    modelo: {
      mecanica: 'simular',
      figura: { vista: 'apresentador', semMarcas: true, estado: r => ({ orador: r.modo === 'ligado' }) },
      controles: [{
        id: 'modo', label: 'Modo de Exibição do Apresentador', expected: 'ligado', cartao: [c(72), c(79)],
        why: 'O modo mostra o slide em tela inteira em um monitor e, no outro, a visão do orador, com próximo slide, anotações e cronômetro.',
        estados: [
          d('desligado', 'Desligado', 'O orador fica sem a visão separada com anotações e próximo slide.'),
          d('ligado', 'Ligado', 'Um monitor mostra o slide em tela inteira, e o outro, a visão do orador.'),
        ],
      }],
      saidas: [
        { id: 'proximo', label: 'Orador vê anotações e próximo slide', acende: r => r.modo === 'ligado' },
        { id: 'cronometro', label: 'Orador vê o cronômetro', acende: r => r.modo === 'ligado' },
        { id: 'publico', label: 'Público vê as anotações', acende: () => false },
      ],
    },
    passos: [
      { titulo: 'Desligado', acao: 'Observe os dois monitores com o modo desligado.', resposta: { modo: 'desligado' }, efeito: 'O projetor mostra o slide. O notebook não traz a visão do orador.', porque: 'Sem o modo, não há a visão separada para quem apresenta.' },
      { titulo: 'Ligado', acao: 'Ligue o Modo de Exibição do Apresentador.', resposta: { modo: 'ligado' }, efeito: 'O projetor segue só com o slide. O notebook mostra próximo slide, anotações e cronômetro. A lâmpada do público continua apagada.', porque: 'O público vê só o slide. As anotações aparecem apenas no monitor do orador.' },
    ],
    resumo: 'No Modo de Exibição do Apresentador, o público vê o slide, e o orador vê anotações, próximo slide e cronômetro.',
  },
  treino: {
    mecanica: 'simular',
    figura: {
      vista: 'fita', atual: 7, partes: { inicio: 'fita' },
      estado: r => ({ inicio: r.inicio ?? null, ensaio: r.ensaio ?? null, versao: r.versao ?? null }),
    },
    caso: 'Depois do intervalo, um analista vai retomar a palestra no slide 7, onde parou. Ele tem um único monitor e quer experimentar a visão do orador antes do evento. À tarde, mostrará à diretoria só alguns slides, e a equipe técnica seguirá vendo a versão completa do mesmo arquivo. Ajuste os três controles.',
    controles: [
      {
        id: 'inicio', label: 'Atalho para retomar a palestra', expected: 'shiftf5', cartao: [c(74), c(69)],
        why: 'Shift+F5 inicia a apresentação do slide atual, o 7. F5 voltaria ao primeiro slide.',
        estados: [
          d('f5', 'F5', 'Inicia a apresentação a partir do primeiro slide (Do Começo).'),
          d('shiftf5', 'Shift+F5', 'Inicia a apresentação diretamente do slide atual.'),
        ],
      },
      {
        id: 'ensaio', label: 'Atalho para o teste com um monitor', expected: 'altf5', cartao: c(78),
        why: 'Com um único monitor, Alt+F5 permite experimentar o Modo de Exibição do Apresentador.',
        estados: [
          d('ctrlf5', 'Ctrl+F5', 'Apresenta online com o serviço de apresentação padrão.'),
          d('altf5', 'Alt+F5', 'Permite experimentar o Modo de Exibição do Apresentador com um único monitor.'),
        ],
      },
      {
        id: 'versao', label: 'Recurso para a sessão da diretoria', expected: 'personalizada', cartao: [c(70), c(75)],
        why: 'A Apresentação de Slides Personalizada mostra apenas os slides escolhidos e adapta a apresentação a públicos diferentes. Os demais slides continuam no arquivo.',
        estados: [
          d('ocultar', 'Ocultar Slide', 'Oculta o slide atual, que deixa de ser mostrado durante a apresentação.'),
          d('personalizada', 'Apresentação de Slides Personalizada', 'Mostra apenas os slides escolhidos, para adaptar a apresentação a públicos diferentes.'),
        ],
      },
    ],
    saidas: [
      { id: 'retoma', label: 'Apresentação começa no slide 7', acende: r => r.inicio === 'shiftf5' },
      { id: 'orador', label: 'Visão do orador testada com um monitor', acende: r => r.ensaio === 'altf5' },
      { id: 'publicos', label: 'Diretoria vê só os slides escolhidos', acende: r => r.versao === 'personalizada' },
    ],
  },
});

// ---------- Tópico 8 · Guia Exibir: modos e mestres ----------
const r8 = pratica({
  nodeId: 'r8',
  title: 'Guia Exibir: modos e mestres',
  objetivo: 'Escolher o modo de exibição ou o mestre que resolve cada necessidade.',
  exemplo: {
    caso: 'A mesma apresentação é vista em três modos do grupo Modos de Exibição, na guia Exibir.',
    modelo: {
      mecanica: 'simular',
      figura: { vista: 'exibir', semMarcas: true, estado: r => ({ modo: r.modo ?? 'normal' }) },
      controles: [{
        id: 'modo', label: 'Modo de exibição escolhido', expected: 'anotacoes', cartao: [c(84), c(86)],
        why: 'O modo Anotações mostra como a apresentação ficará impressa com as anotações do orador.',
        estados: [
          d('normal', 'Normal', 'Edita a apresentação e navega com miniaturas.'),
          d('topicos', 'Estrutura de Tópicos', 'Edita e alterna entre slides pelo painel de tópicos.'),
          d('anotacoes', 'Anotações', 'Mostra como a apresentação ficará impressa com as anotações do orador.'),
        ],
      }],
      saidas: [
        { id: 'miniaturas', label: 'Miniaturas dos slides à esquerda', acende: r => r.modo === 'normal' },
        { id: 'texto', label: 'Slides em tópicos de texto', acende: r => r.modo === 'topicos' },
        { id: 'pagina', label: 'Página com slide e anotações', acende: r => r.modo === 'anotacoes' },
      ],
    },
    passos: [
      { titulo: 'Normal', acao: 'Deixe o modo Normal.', resposta: { modo: 'normal' }, efeito: 'A janela mostra as miniaturas à esquerda e o slide em edição.', porque: 'O modo Normal permite editar a apresentação e navegar com miniaturas.' },
      { titulo: 'Tópicos', acao: 'Gire para Estrutura de Tópicos.', resposta: { modo: 'topicos' }, efeito: 'O painel da esquerda troca as miniaturas pelo texto dos slides.', porque: 'Nesse modo se edita pelo painel de tópicos, e dá para colar ali a estrutura de tópicos do Word.' },
      { titulo: 'Anotações', acao: 'Gire para Anotações.', resposta: { modo: 'anotacoes' }, efeito: 'Aparece uma página com o slide em cima e as anotações embaixo.', porque: 'O modo Anotações mostra como a apresentação sairá impressa com as anotações do orador.' },
    ],
    resumo: 'Normal navega com miniaturas, Estrutura de Tópicos edita pelo texto e Anotações mostra a página impressa com as notas.',
  },
  treino: {
    mecanica: 'simular',
    figura: {
      vista: 'exibir', partes: { conferir: 'reproducao' },
      estado: r => ({ modo: r.ordem ?? 'normal', logo: r.logo ?? null, reproducao: r.conferir ?? null }),
    },
    caso: 'A Coordenação faz três pedidos para uma apresentação: a logomarca da Casa deve aparecer em todos os slides; a ordem será revista com todos os slides à vista de uma vez; e os efeitos serão conferidos dentro da janela do PowerPoint, sem tela cheia. Ajuste os três controles.',
    controles: [
      {
        id: 'logo', label: 'Onde inserir a logomarca', expected: 'mestre', cartao: [c(90), c(81)],
        why: 'Uma forma ou logomarca inserida no Slide Mestre aparece automaticamente em todos os slides.',
        estados: [
          d('slide1', 'No slide 1, em modo Normal', 'A logomarca fica só no slide em que foi inserida.'),
          d('mestre', 'No Slide Mestre', 'A logomarca aparece automaticamente em todos os slides.'),
        ],
      },
      {
        id: 'ordem', label: 'Modo para rever a ordem', expected: 'classificacao', cartao: c(85),
        why: 'Classificação de Slides exibe miniaturas de todos os slides para facilitar a reorganização.',
        estados: [
          d('topicos', 'Estrutura de Tópicos', 'Edita e alterna entre slides pelo texto dos tópicos.'),
          d('classificacao', 'Classificação de Slides', 'Exibe miniaturas de todos os slides para facilitar a reorganização.'),
        ],
      },
      {
        id: 'conferir', label: 'Modo para conferir os efeitos', expected: 'leitura', cartao: [c(87), c(88)],
        why: 'O Modo de Exibição de Leitura reproduz animações e transições na janela do PowerPoint, sem tela cheia.',
        estados: [
          d('apresentacao', 'Apresentação de Slides', 'Exibe a apresentação em tela cheia.'),
          d('leitura', 'Exibição de Leitura', 'Reproduz a apresentação na janela do PowerPoint, com animações e transições.'),
        ],
      },
    ],
    saidas: [
      { id: 'todos', label: 'Logomarca em todos os slides', acende: r => r.logo === 'mestre' },
      { id: 'grade', label: 'Todos os slides em miniatura', acende: r => r.ordem === 'classificacao' },
      { id: 'janela', label: 'Efeitos reproduzidos dentro da janela', acende: r => r.conferir === 'leitura' },
    ],
  },
});

export const TI13_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6, r7, r8]);

export const recommendTi13Practice = criarValidador({
  topicId: TI13_TOPIC_ID, subjectId: 'ti', mapa: ti13Mapa, cartoes: ti13Cartoes,
  prefixosFonte: TI13_SOURCE_PREFIXES, rotulo: 'TI 1.3',
});

export const ti13Activities = () => criarAtividades({
  practices: TI13_PRACTICES, topicId: TI13_TOPIC_ID, subjectId: 'ti', kitTitulo: KIT_TITULO,
});
