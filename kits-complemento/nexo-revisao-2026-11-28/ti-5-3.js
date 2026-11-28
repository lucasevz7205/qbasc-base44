import mapa from '../../src/data/kits/ti/ti-5-3/mapa.json' with { type: 'json' };
import itens from '../../src/data/kits/ti/ti-5-3/itens.json' with { type: 'json' };
import cartoes from '../../src/data/kits/ti/ti-5-3/cartoes.json' with { type: 'json' };
import { KIT_PUZZLES, getKitPuzzleSource } from '../../src/lib/nexo/kit-visuals.js';
import { tiKitBoards } from './ti-associacoes.js';

const { board, nodeId } = tiKitBoards(mapa, cartoes);
const cycle = getKitPuzzleSource(mapa, KIT_PUZZLES.find(model => model.id === 'ti53-ciclo'));
const cycleBoards = cycle?.model.stages.map(stage => ({
  ...stage,
  id: cycle.model.id + '-' + stage.id,
  reviewTogether: true,
  topicNodeId: mapa.ramos[0].id,
  requiredNodes: Object.values(cycle.nodes),
})) ?? [];

const roots = mapa.ramos.map(root => ({ id: root.id, titulo: root.t, nos: root.f.map(node => node.id) }));

function transfer(id) {
  const item = itens.find(entry => entry.id === mapa.topico + '-' + id);
  return { ...item, enunciado: [item.contexto, item.comando, item.enunciado].filter(Boolean).join('\n\n'),
    explicacao: item.comentario, trechoDecisivo: item.evidencia };
}

function lesson(index, suffix, boards, d0, d7) {
  const root = mapa.ramos[index];
  const node = root.f.find(entry => entry.id === nodeId(suffix));
  return { id: node.id, titulo: root.t, referencia: node.x.src, explicacao: root.x.e, boards,
    d0: transfer(d0), d7: transfer(d7) };
}

export const ti53 = {
  topico: mapa.topico,
  materia: mapa.materia,
  titulo: 'TI 5.3 · IA generativa',
  introducao: 'Monte relações entre funcionamento, arquiteturas, ferramentas, aplicações e riscos. A matriz Generativo × discriminativo está no piloto.',
  inicio: [nodeId('r1.1')],
  ramos: roots,
  // Generativo × discriminativo já é atendido pelo modelo ti53-gendisc.
  nos: [
    lesson(0, 'r1.1', [
      board('ti53-conceito', 'r1.1', 'Como surge o conteúdo novo', 'Ligue o que acontece no uso e no ajuste aos conceitos que explicam cada situação.', [
        ['conteudo', 'Dados sintéticos mantêm características estatísticas da base de treino e têm conteúdo próprio', 'c02', 'O modelo aprende padrões e pode gerar novas amostras.', 'Novidade do conteúdo'],
        ['variacao', 'O mesmo comando produz duas respostas plausíveis e diferentes', 'c03', 'O modelo pode produzir saídas diferentes ao amostrar a distribuição.', 'Geração probabilística'],
        ['ajuste', 'Uma base generalista é adaptada para um domínio sem começar o treino do zero', 'c06', 'O ajuste fino reaproveita os parâmetros da base.'],
        ['previsao', 'A cada etapa, o modelo de linguagem calcula as chances dos possíveis próximos elementos', 'c07', 'As probabilidades são condicionadas pelo contexto já disponível.'],
      ]),
      ...cycleBoards,
    ], 'q01', 'q07'),
    lesson(2, 'r3.1', [
      board('ti53-arquiteturas', 'r3.1', 'Arquitetura e mecanismo', 'Associe o mecanismo que produz cada comportamento à respectiva peça.', [
        ['atencao', 'Ponderar os tokens que mais ajudam a interpretar o contexto', 'c20', 'O Transformer usa atenção para relacionar elementos do contexto.'],
        ['autorregressao', 'Acrescentar um token e usar o texto atualizado para prever o seguinte', 'c21', 'A geração usa a própria saída anterior como parte da entrada.', 'Geração autorregressiva'],
        ['multimodal', 'Aproximar a representação de uma imagem da representação de sua descrição', 'c23', 'O espaço de representação compartilhado permite relacionar modalidades.', 'Espaço latente comum'],
        ['gan', 'Uma rede propõe amostras e outra aprende a distingui-las dos dados reais', 'c25', 'A competição entre as redes orienta a geração.', 'GAN · geradora e discriminadora'],
        ['vae', 'Converter dados em uma distribuição latente e gerar a partir de amostras desse espaço', 'c27', 'As duas redes codificam e decodificam a representação.', 'VAE · codificador e decodificador probabilísticos'],
        ['difusao', 'Construir uma imagem aos poucos, removendo perturbações de uma entrada aleatória', 'c29', 'A geração parte de ruído e aplica refinamento gradual.', 'Difusão · remoção gradual de ruído'],
      ]),
    ], 'q13', 'q14'),
    lesson(3, 'r4.1', [
      board('ti53-ferramentas', 'r4.1', 'Ferramentas e operações', 'Use o recorte da aula para montar a relação entre a necessidade, a ferramenta ou a operação.', [
        ['chatgpt', 'Assistente generalista para conversar, redigir e ajudar com código', 'r4.1.1', 'A aula destaca sua vocação generalista e o risco de alucinação.', 'ChatGPT'],
        ['copilot', 'Apoio à produtividade dentro de Word, Excel e Outlook', 'c32', 'O contexto vem dos aplicativos e arquivos do ecossistema de trabalho.', 'Microsoft Copilot'],
        ['gemini', 'Examinar materiais extensos em modalidades diferentes no ecossistema Google', 'c33', 'A aula destaca multimodalidade e contexto longo.', 'Google Gemini'],
        ['dalle', 'Criar uma imagem a partir de uma descrição escrita', 'r4.2.1', 'É a ferramenta de texto para imagem exemplificada na aula.', 'DALL·E'],
        ['inpainting', 'Preencher uma região selecionada dentro dos limites da imagem', 'c35', 'A edição atua dentro do quadro existente.'],
        ['outpainting', 'Estender a cena para além da moldura original', 'c36', 'A edição amplia os limites externos da cena.'],
      ]),
    ], 'q19', 'q20'),
    lesson(4, 'r5.1', [
      board('ti53-casos', 'r5.1', 'Do problema à tarefa', 'Encaixe o uso da IA no fluxo de trabalho que ele apoia. São situações fictícias.', [
        ['documentos', 'Um protocolo recebe centenas de requerimentos e precisa organizar a fila', 'c38', 'A triagem prepara os requerimentos para análise humana.', 'Classificar documentos e extrair informações'],
        ['controle', 'Uma equipe de fiscalização precisa destacar pagamentos com padrões incomuns', 'c40', 'Os desvios servem de pista para apuração.'],
        ['auditoria', 'Uma equipe já documentou seus achados e precisa apresentar uma síntese preliminar', 'c42', 'A equipe de auditoria revisa os documentos gerados.', 'Minuta e sumário executivo de auditoria'],
        ['direito', 'Uma busca de precedentes precisa localizar decisões que usam expressões equivalentes', 'c44', 'Relacionar sentidos permite localizar textos com sinônimos.', 'Pesquisa jurídica por análise semântica'],
        ['jornalismo', 'Uma redação recebe tabelas de placares e quer produzir boletins de rotina', 'c45', 'As tabelas fornecem os dados estruturados para a redação inicial.', 'Notícia automatizada de dados estruturados'],
      ]),
    ], 'q24', 'q23'),
    lesson(5, 'r6.1', [
      board('ti53-riscos', 'r6.1', 'Indício e risco', 'Associe cada indício de um uso fictício ao risco que ele revela.', [
        ['alucinacao', 'Uma bibliografia parece convincente e inclui um artigo inexistente', 'c47', 'Verossimilhança não garante que a referência exista.', 'Alucinação'],
        ['desatualizacao', 'O sistema ignora uma mudança ocorrida depois do conjunto temporal de treino', 'c48', 'O corte limita o que o modelo aprendeu durante o treino.', 'Desatualização'],
        ['deepfake', 'Um vídeo sintético convincente atribui a alguém uma fala que nunca ocorreu', 'c49', 'A marca d’água pode ajudar a identificar conteúdo gerado.', 'Desinformação por deepfake'],
        ['direitos', 'O conjunto de treino usa obras protegidas e uma aplicação reutiliza a voz de uma pessoa', 'c51', 'O problema pode envolver proteção da obra e da identidade da pessoa.', 'Direitos autorais e da personalidade'],
        ['vies', 'Um modelo de seleção perpetua a distribuição desigual de contratações anteriores', 'c52', 'Os padrões históricos podem reaparecer nas saídas.'],
      ]),
      board('ti53-governanca', 'r6.1', 'Princípios e supervisão humana', 'Monte o quadro ligando cada controle ao princípio FAT ou à forma de supervisão que ele implementa.', [
        ['justica', 'Examinar disparidades de resultado entre grupos', 'c55', 'A justiça busca evitar discriminação.'],
        ['responsabilidade', 'Atribuir responsabilidade por decisões e prever revisão', 'c54', 'Accountability identifica quem responde pela decisão.', 'Accountability'],
        ['transparencia', 'Documentar os critérios, dados de treino e limites do sistema', 'c54', 'Transparência permite compreender os critérios e as limitações.', 'Transparency'],
        ['validacao', 'A decisão espera a validação humana para produzir efeito', 'c56', 'A validação participa da decisão.', 'Human-in-the-loop'],
        ['vigilancia', 'A execução pode seguir sob vigilância humana constante', 'c57', 'A pessoa supervisiona um fluxo que pode operar autonomamente.', 'Human-on-the-loop'],
      ]),
    ], 'q26', 'q32'),
  ],
};
