// Práticas visuais NEXO do TI 1.1 (Microsoft Word, Microsoft 365).
// O TI 1.1 é admin-only e aparece no Treinar (qb-real-model.js); este módulo não altera esse registro.
// Uma prática por Tópico direto do Núcleo, com citações restritas ao próprio Tópico.
import ti11Mapa from '../../data/kits/ti/ti-1-1/mapa.json' with { type: 'json' };
import ti11Cartoes from '../../data/kits/ti/ti-1-1/cartoes.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const TI11_TOPIC_ID = 'ti-1-1';
export const TI11_SOURCE_PREFIXES = Object.freeze(['11. MSOffice 365 (Word).pdf']);
const KIT_TITULO = 'TI 1.1 · Microsoft Word (Microsoft 365)';
const KIT = 'kit-arr-ti-1-msoffice-365-word-excel-powerpoint-e-one-2026-12-01';

const d = (value, label, desc) => ({ value, label, desc });
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });
const c = n => 'ti-1-c' + String(n).padStart(2, '0');

function pratica(p) {
  const usados = new Set([...(p.cartoesDoCaso ?? []), ...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  const { cartoesDoCaso: _caso, ...resto } = p;
  return Object.freeze({ ...resto, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- Tópico 1 · Word, interface e arquivos ----------
const r1 = pratica({
  nodeId: KIT + '-r1',
  title: 'Word, interface e arquivos',
  objetivo: 'Configurar formato, salvamento e inspeção de um arquivo conforme a necessidade.',
  exemplo: {
    caso: 'Um atalho de teclado é testado no painel do Word.',
    modelo: {
      mecanica: 'simular',
      controles: [{
        id: 'tecla', label: 'Tecla pressionada', expected: 'f12', cartao: c(6),
        why: 'Na configuração apresentada pela aula, F12 abre Salvar Como.',
        estados: [d('nenhuma', 'Nenhuma', 'Nenhum diálogo é aberto.'), d('f12', 'F12', 'Abre Salvar Como, na configuração da aula.')],
      }],
      saidas: [{ id: 'salvarcomo', label: 'Diálogo Salvar Como aberto', acende: r => r.tecla === 'f12' }],
    },
    passos: [
      { titulo: 'Repouso', acao: 'Deixe o teclado em repouso.', resposta: { tecla: 'nenhuma' }, efeito: 'Nenhuma lâmpada acesa.', porque: 'Sem atalho, nenhum diálogo se abre.' },
      { titulo: 'Atalho', acao: 'Gire o controle para F12.', resposta: { tecla: 'f12' }, efeito: 'Acende Salvar Como.', porque: 'É o atalho de Salvar Como na configuração da aula, útil para escolher outro nome ou formato.' },
    ],
    resumo: 'F12 leva direto ao Salvar Como, onde se escolhem nome, local e formato.',
  },
  treino: {
    mecanica: 'simular',
    caso: 'Uma servidora vai enviar um ofício a um órgão que usa outro editor de texto, sem perder negrito, fontes e recuos. Antes do envio, quer conferir se o arquivo leva metadados ocultos. Durante a edição, não quer perder trabalho se o computador travar. Ajuste os três controles.',
    controles: [
      {
        id: 'formato', label: 'Formato de gravação', expected: 'rtf', cartao: [c(7), c(4)],
        why: 'A aula indica o RTF para trocar documentos de texto preservando a formatação.',
        estados: [
          d('texto', 'Texto simples', 'Formato de editor simples, como o Bloco de Notas, que não guarda a formatação de um processador de texto.'),
          d('rtf', 'RTF', 'Formato indicado pela aula para trocar documentos preservando a formatação.'),
        ],
      },
      {
        id: 'autorecuperacao', label: 'AutoRecuperação', expected: 'ligada', cartao: c(5),
        why: 'Habilitada, a AutoRecuperação registra versões do documento em edição em intervalos configuráveis.',
        estados: [d('ligada', 'Ligada', 'Registra versões em intervalos configuráveis.'), d('desligada', 'Desligada', 'Nenhuma versão do documento em edição é registrada automaticamente.')],
      },
      {
        id: 'local', label: 'Onde inspecionar metadados ocultos', expected: 'backstage', cartao: [c(2), c(1)],
        why: 'O Backstage reúne operações como criar arquivos e inspecionar metadados ocultos.',
        estados: [
          d('faixa', 'Faixa de Opções', 'Organiza comandos de edição em guias e grupos; não é o modo descrito para inspecionar o arquivo.'),
          d('backstage', 'Backstage', 'Modo que reúne operações sobre o arquivo, como criar e inspecionar metadados ocultos.'),
        ],
      },
    ],
    saidas: [
      { id: 'formatacao', label: 'Formatação preservada na troca', acende: r => r.formato === 'rtf' },
      { id: 'versoes', label: 'Versões registradas em intervalos', acende: r => r.autorecuperacao === 'ligada' },
      { id: 'metadados', label: 'Metadados ocultos à vista', acende: r => r.local === 'backstage' },
    ],
  },
});

// ---------- Tópico 2 · Formatação de texto e objetos ----------
const r2 = pratica({
  nodeId: KIT + '-r2',
  title: 'Formatação de texto e objetos',
  objetivo: 'Ligar cada necessidade de formatação ao recurso ou local do Word que a atende.',
  exemplo: {
    caso: 'Uma foto é movida no documento com e sem as guias dinâmicas de alinhamento.',
    modelo: {
      mecanica: 'simular',
      controles: [{
        id: 'guias', label: 'Guias dinâmicas de alinhamento', expected: 'ligadas', cartao: [c(9), c(11)],
        why: 'As guias dinâmicas ajudam a alinhar a foto ao texto enquanto ela é movida.',
        estados: [d('desligadas', 'Desligadas', 'A foto é movida sem referência visual.'), d('ligadas', 'Ligadas', 'Linhas aparecem e mostram o alinhamento com o texto.')],
      }],
      saidas: [{ id: 'alinhada', label: 'Foto alinhada ao texto durante o movimento', acende: r => r.guias === 'ligadas' }],
    },
    passos: [
      { titulo: 'Sem guias', acao: 'Mova a foto com as guias desligadas.', resposta: { guias: 'desligadas' }, efeito: 'A lâmpada de alinhamento fica apagada.', porque: 'Sem referência visual, o alinhamento depende do olho.' },
      { titulo: 'Com guias', acao: 'Gire o controle para Ligadas e mova de novo.', resposta: { guias: 'ligadas' }, efeito: 'Acende o alinhamento com o texto.', porque: 'As guias dinâmicas mostram a posição da foto em relação ao texto.' },
    ],
    resumo: 'Guias dinâmicas são referência visual para posicionar fotos, gráficos e diagramas em relação ao texto.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Um colega pede ajuda com três dúvidas de formatação no Word. Ligue cada dúvida ao recurso ou local que a resolve. Cada resposta serve a uma só dúvida.',
    alvos: [
      d('opentype', 'OpenType', 'Tecnologia de fontes associada a ligaduras e conjuntos estilísticos.'),
      d('pincel', 'Pincel de Formatação', 'Comando de formatação situado junto a Colar e Recortar.'),
      d('area', 'Área de Transferência', 'Grupo da guia Página Inicial que reúne Colar, Recortar e o Pincel de Formatação.'),
    ],
    itens: [
      it('ligaduras', 'Quero usar ligaduras e conjuntos estilísticos numa fonte', 'opentype', c(10), 'A aula associa ligaduras e conjuntos estilísticos às fontes OpenType.'),
      it('comando', 'Qual comando de formatação fica no mesmo grupo de Colar e Recortar?', 'pincel', c(8), 'O Pincel de Formatação está no mesmo grupo de Colar e Recortar.'),
      it('grupo', 'Em que grupo da Página Inicial ficam Colar e Recortar?', 'area', c(12), 'Colar, Recortar e o Pincel ficam no grupo Área de Transferência.'),
    ],
  },
});

// ---------- Tópico 3 · Inserção e elementos da página ----------
const r3 = pratica({
  nodeId: KIT + '-r3',
  title: 'Inserção e elementos da página',
  objetivo: 'Escolher o recurso de inserção ou o elemento de página que atende cada necessidade.',
  exemplo: {
    caso: 'O painel mostra onde está o comando Equação e onde o leitor assiste a um vídeo online.',
    modelo: {
      mecanica: 'simular',
      controles: [
        {
          id: 'guia', label: 'Guia aberta', expected: 'inserir', cartao: c(14),
          why: 'A guia Inserir dá acesso ao comando Equação, caminho para a entrada manuscrita.',
          estados: [d('outra', 'Outra guia', 'O comando Equação não aparece.'), d('inserir', 'Inserir', 'Dá acesso ao comando Equação.')],
        },
        {
          id: 'video', label: 'Vídeo online', expected: 'incorporado', cartao: c(13),
          why: 'Incorporado pelo Word, o vídeo é assistido no próprio documento.',
          estados: [d('endereco', 'Só o endereço', 'O leitor precisa sair do documento.'), d('incorporado', 'Incorporado', 'O leitor assiste no próprio documento.')],
        },
      ],
      saidas: [
        { id: 'equacao', label: 'Comando Equação à vista', acende: r => r.guia === 'inserir' },
        { id: 'assiste', label: 'Vídeo assistido no documento', acende: r => r.video === 'incorporado' },
      ],
    },
    passos: [
      { titulo: 'Início', acao: 'Comece com outra guia e só o endereço do vídeo.', resposta: { guia: 'outra', video: 'endereco' }, efeito: 'As duas lâmpadas ficam apagadas.', porque: 'Nem o comando nem o vídeo estão disponíveis no documento.' },
      { titulo: 'Guia', acao: 'Gire a guia para Inserir.', resposta: { guia: 'inserir', video: 'endereco' }, efeito: 'Acende o comando Equação.', porque: 'Equação está na guia Inserir.' },
      { titulo: 'Vídeo', acao: 'Gire o vídeo para Incorporado.', resposta: { guia: 'inserir', video: 'incorporado' }, efeito: 'Acendem as duas lâmpadas.', porque: 'O vídeo incorporado é assistido no próprio documento.' },
    ],
    resumo: 'Inserir guarda os recursos que acrescentam elementos ao documento, inclusive Equação.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Uma assessoria prepara um relatório com cinco elementos. Classifique cada necessidade pelo recurso do Word que a atende.',
    categorias: [
      d('tinta', 'Equação à Tinta', 'Converte em texto uma fórmula desenhada à mão.'),
      d('smartart', 'SmartArt', 'Layouts de diagramas, inclusive com fotografias em formas e legendas.'),
      d('captura', 'Captura de tela', 'Incorpora a imagem do que está visível no monitor.'),
      d('cabecalho', 'Cabeçalho', 'Elemento de página na área acima do corpo do documento.'),
    ],
    itens: [
      it('formula', 'Fórmula de custos desenhada à mão que precisa virar texto', 'tinta', c(16), 'A Equação à Tinta converte a fórmula manuscrita em texto.'),
      it('organograma', 'Organograma com as fotos das chefias em formas, com legendas', 'smartart', c(15), 'O SmartArt oferece diagramas com fotografias em formas e legendas.'),
      it('sistema', 'Imagem do sistema exatamente como aparece no monitor', 'captura', c(17), 'A Captura de tela incorpora o que está visível no monitor.'),
      it('orgao', 'Nome do órgão acima do corpo de cada página', 'cabecalho', c(18), 'A área acima do corpo do documento é o cabeçalho.'),
      it('processo', 'Número do processo repetido no alto, fora do texto principal', 'cabecalho', c(18), 'Também ocupa a área acima do corpo: é cabeçalho.'),
    ],
  },
});

// ---------- Tópico 4 · Exibição, estrutura e navegação ----------
const r4 = pratica({
  nodeId: KIT + '-r4',
  title: 'Exibição, estrutura e navegação',
  objetivo: 'Configurar o modo de exibição e a navegação para uma tarefa de revisão.',
  exemplo: {
    caso: 'Na Estrutura de Tópicos, um nível com subtítulos é recolhido.',
    modelo: {
      mecanica: 'simular',
      controles: [
        {
          id: 'guia', label: 'Guia com Estrutura de Tópicos e Rascunho', expected: 'exibir', cartao: c(21),
          why: 'Os ícones de Estrutura de Tópicos e Rascunho ficam na guia Exibir.',
          estados: [d('outra', 'Outra guia', 'Os ícones não aparecem.'), d('exibir', 'Exibir', 'Mostra os ícones de Estrutura de Tópicos e Rascunho.')],
        },
        {
          id: 'nivel', label: 'Nível "Capítulo 2"', expected: 'recolhido', cartao: c(25),
          why: 'Ao recolher um nível com elementos subordinados, os títulos aninhados ficam ocultos.',
          estados: [d('expandido', 'Expandido', 'Os títulos aninhados aparecem.'), d('recolhido', 'Recolhido', 'Os títulos aninhados ficam ocultos.')],
        },
      ],
      saidas: [
        { id: 'icones', label: 'Ícones de estrutura à vista', acende: r => r.guia === 'exibir' },
        { id: 'aninhados', label: 'Títulos aninhados visíveis', acende: r => r.nivel === 'expandido' },
      ],
    },
    passos: [
      { titulo: 'Guia', acao: 'Abra a guia Exibir com o nível expandido.', resposta: { guia: 'exibir', nivel: 'expandido' }, efeito: 'Acendem os ícones e os títulos aninhados.', porque: 'A Estrutura de Tópicos está em Exibir, e o nível expandido mostra seus subtítulos.' },
      { titulo: 'Recolher', acao: 'Gire o nível para Recolhido.', resposta: { guia: 'exibir', nivel: 'recolhido' }, efeito: 'Apaga a lâmpada dos títulos aninhados.', porque: 'Recolher oculta os títulos subordinados ao nível.' },
    ],
    resumo: 'Recolher um nível esconde os títulos aninhados, sem apagá-los do documento.',
  },
  treino: {
    mecanica: 'simular',
    caso: 'Um revisor precisa conferir como o parecer sairá na impressora, saltar direto à seção Conclusão clicando no seu título e percorrer as páginas na horizontal, como num livro. Ajuste os três controles.',
    controles: [
      {
        id: 'modo', label: 'Modo de exibição', expected: 'impressao', cartao: [c(19), c(20), c(22)],
        why: 'O Layout de Impressão mostra como o documento ficará no papel.',
        estados: [
          d('web', 'Layout da Web', 'Mostra o documento como uma página da internet.'),
          d('leitura', 'Modo de Leitura', 'Retira da tela as ferramentas de edição e mantém tradução e pesquisa.'),
          d('impressao', 'Layout de Impressão', 'Mostra como o documento ficará no papel.'),
        ],
      },
      {
        id: 'painel', label: 'Painel de Navegação', expected: 'aberto', cartao: [c(26), c(23)],
        why: 'O Painel de Navegação permite ir direto a uma parte do documento clicando no título.',
        estados: [d('aberto', 'Aberto', 'Mostra os títulos e a pesquisa incremental.'), d('fechado', 'Fechado', 'Sem a lista de títulos para clicar.')],
      },
      {
        id: 'movimento', label: 'Movimento de página', expected: 'lado', cartao: c(24),
        why: 'O modo Lado a Lado percorre as páginas na horizontal, como em um livro.',
        estados: [d('vertical', 'Vertical', 'Rolagem de cima para baixo.'), d('lado', 'Lado a Lado', 'Percorre as páginas na horizontal.')],
      },
    ],
    saidas: [
      { id: 'papel', label: 'Prévia do papel', acende: r => r.modo === 'impressao' },
      { id: 'internet', label: 'Aparência de página da internet', acende: r => r.modo === 'web' },
      { id: 'semedicao', label: 'Ferramentas de edição fora da tela', acende: r => r.modo === 'leitura' },
      { id: 'salto', label: 'Salto pelo título', acende: r => r.painel === 'aberto' },
      { id: 'horizontal', label: 'Páginas em sequência horizontal', acende: r => r.movimento === 'lado' },
    ],
  },
});

// ---------- Tópico 5 · Revisão, comentários e tabelas ----------
const r5 = pratica({
  nodeId: KIT + '-r5',
  title: 'Revisão, comentários e tabelas',
  objetivo: 'Classificar o que cada recurso de revisão mostra ou preserva.',
  exemplo: {
    caso: 'Um efeito artístico é aplicado ao título, e a verificação ortográfica é observada.',
    modelo: {
      mecanica: 'simular',
      controles: [{
        id: 'efeito', label: 'Efeito artístico no título', expected: 'aplicado', cartao: c(30),
        why: 'No Word 2010, a verificação ortográfica continua disponível depois de aplicar efeitos artísticos.',
        estados: [d('sem', 'Sem efeito', 'Título com formatação comum.'), d('aplicado', 'Aplicado', 'Título com efeito artístico.')],
      }],
      saidas: [{ id: 'ortografia', label: 'Verificação ortográfica disponível', acende: () => true }],
    },
    passos: [
      { titulo: 'Antes', acao: 'Observe o título sem efeito.', resposta: { efeito: 'sem' }, efeito: 'A verificação ortográfica está acesa.', porque: 'Texto comum é verificado normalmente.' },
      { titulo: 'Depois', acao: 'Gire para Aplicado.', resposta: { efeito: 'aplicado' }, efeito: 'A lâmpada continua acesa.', porque: 'O efeito artístico não tira o texto da verificação.' },
    ],
    resumo: 'Efeito visual não muda a natureza do texto: ele continua sujeito à verificação.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Na revisão de um parecer, cinco situações aparecem na tela. Classifique cada uma pelo recurso de revisão a que se refere.',
    categorias: [
      d('simples', 'Marcação Simples', 'Modo de revisão do Word 2013 com visualização mais limpa e sinais nos locais editados.'),
      d('concluido', 'Comentário concluído', 'Registra que o assunto foi resolvido e mantém a conversa para consulta.'),
      d('textoalt', 'Texto alternativo da tabela', 'Título e resumo que o Word 2010 permite acrescentar a uma tabela.'),
    ],
    itens: [
      it('indicadores', 'Indicadores permanecem nos locais das alterações controladas', 'simples', c(29), 'Em Marcação Simples, os indicadores continuam visíveis nos locais alterados.'),
      it('limpa', 'A tela de revisão fica mais limpa', 'simples', c(27), 'A Marcação Simples oferece uma visualização mais limpa.'),
      it('resolvido', 'O assunto discutido já foi resolvido', 'concluido', c(28), 'Marcar como concluído registra que o assunto foi resolvido.'),
      it('conversa', 'A conversa continua disponível para consulta', 'concluido', c(32), 'Depois de concluído, o comentário mantém a conversa.'),
      it('resumo', 'Título e resumo descrevem a tabela', 'textoalt', c(31), 'Título e resumo são as informações do texto alternativo da tabela.'),
    ],
  },
});

export const TI11_PRACTICES = Object.freeze([r1, r2, r3, r4, r5]);

export const recommendTi11Practice = criarValidador({
  topicId: TI11_TOPIC_ID, subjectId: 'ti', mapa: ti11Mapa, cartoes: ti11Cartoes,
  prefixosFonte: TI11_SOURCE_PREFIXES, rotulo: 'TI 1.1',
});

export const ti11Activities = () => criarAtividades({
  practices: TI11_PRACTICES, topicId: TI11_TOPIC_ID, subjectId: 'ti', kitTitulo: KIT_TITULO,
});
