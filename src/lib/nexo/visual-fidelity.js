// Regra de verossimilhança da imagem com o conteúdo (NEXO · Laboratório Visual).
// A figura de um kit deve mostrar os objetos reais do assunto: no TI 1.4 (OneDrive), pastas,
// arquivos, nuvem, lixeira; no TI 1.1 (Word), página, faixa de opções, régua. Uma bancada de
// peças abstratas (botões, lâmpadas, caixas) que serviria a qualquer Tópico é "genérica": ela
// pode treinar, mas o kit não conta como pronto para o aluno enquanto a pendência não for sanada.
// Estados: `tematica` (figura toda do assunto), `parcial` (cena do assunto ao fundo, mecânica ainda com
// peças abstratas) e `generica`. Só `tematica` segue para o aluno.
// Este registro declara o estado de cada kit e é conferido por tests/nexo-visual-fidelity.test.mjs.

import { MASSA_FIDELITY } from './massa/index.js';

export const FIDELITY = Object.freeze({
  TEMATICA: 'tematica',
  PARCIAL: 'parcial',
  GENERICA: 'generica',
});

const kit = (status, detalhe) => Object.freeze({ status, ...detalhe });

// `objetosReais`: o que o aluno reconhece do assunto em cada figura.
// `pendencia`: o que falta para a figura ser verossímil (só para kits genéricos).
export const VISUAL_FIDELITY = Object.freeze({
  'ti-5-1': kit(FIDELITY.PARCIAL, { objetosReais: ["pedido","exemplo de entrada e saída","documento de referência"], pendencia: 'A bancada ainda representa os trechos por fichas genéricas.' }),
  'dc-2a': kit(FIDELITY.PARCIAL, { objetosReais: ["parecer","anotações constitucionais","categorias do Título I"], pendencia: 'A bancada usa fichas e ainda cobre apenas a classificação dos três róis.' }),
  'da-5-1': kit(FIDELITY.PARCIAL, { objetosReais: ["parecer","relato do processo","campos de fundamentação"], pendencia: 'O formulário ainda não destaca os trechos na peça administrativa.' }),
  'da-5-2': kit(FIDELITY.PARCIAL, { objetosReais: ["processo administrativo","parecer","campo de transcrição"], pendencia: 'A ficha de análise ainda precisa incorporar destaque visual sobre o documento.' }),
  // RF 1.2 e RF 1.3 (anatomy/rf-modelos-figura.mjs): cada estação mostra o objeto que a decisão põe
  // na bancada; a marca de acerto ou erro só entra depois de conferir.
  'rf-1-2': kit(FIDELITY.TEMATICA, {
    cena: 'modelos',
    objetosReais: ['espectrograma log-Mel, uma coluna por quadro', 'quadros ligados a símbolos (alinhamento)', 'módulos com perda separada ou conjunta',
      'fita CTC com colchetes de grupo, branco riscado e texto montado', 'régua de quadros do codificador com ponteiro', 'fichas do histórico de símbolos',
      'tela de legenda parcial ou retida', 'acervo de som com ou sem legendas e o destino do treino', 'codificador com convolução e autoatenção',
      'portão de detecção de voz', 'fones de cotejo com o áudio',
      // Práticas «Modelos de ASR pelo nome» (anatomy/rf-nomes-galeria.mjs, cena galeria-modelos).
      'placa com o nome de cada modelo de ASR e o esquema dele (estados do HMM, gaussianas, rede neural, três peças do transdutor, ouvinte e soletrador, janela de 30 s, onda mascarada)'],
  }),
  'rf-1-3': kit(FIDELITY.TEMATICA, {
    cena: 'modelos',
    objetosReais: ['microfone e gravação de origem', 'onda sonora', 'vetores do som codificado', 'folha de transcrição ou ata', 'módulo ASR e módulo LLM com o que devolvem',
      'fones de conferência por escuta', 'tela do registro', 'fichas de idioma e de modalidade'],
  }),
  'ti-1-4': kit(FIDELITY.TEMATICA, {
    objetosReais: ['pasta do OneDrive', 'arquivo', 'nuvem', 'marca de disponível', 'lixeira', 'histórico de versões',
      'disco local', 'janela de compartilhamento com link e pessoas', 'monitor com a área de trabalho do Windows',
      'Explorador de Arquivos com a coluna Status', 'barra de tarefas com a rede', 'conta e prazo da lixeira'],
  }),
  // A figura é a folha do próprio texto (anatomy/lg34-folha.mjs): formas de retomada numeradas, trechos de
  // apoio e o fio que liga cada forma ao apoio escolhido. O fio vai para trás, para a frente ou sai da
  // folha; a lacuna da elipse é um colchete vazio; o encaixe mostra a forma escolhida. ✓ e ✕ só depois de conferir.
  'lg-3-4': kit(FIDELITY.TEMATICA, {
    cena: 'folha',
    objetosReais: ['folha com o texto (ofício, ata, notícia, artigo de lei)', 'formas de retomada numeradas (pronome, demonstrativo, expressão definida)',
      'trechos de apoio (antecedente nominal, oração inteira, âncora)', 'fio da forma ao apoio, para trás, para a frente ou para fora da folha',
      'colchete da lacuna (elipse)', 'encaixe com a forma escolhida (mesma palavra, sinônimo, pronome, sigla, relativo)', 'margem da situação de quem escreve (exófora)'],
  }),
  // A figura inteira é a estação de transcrição; a legenda no monitor mostra a saída crua, a pontuação
  // e a capitalização conforme as decisões (rf15-legenda.mjs).
  'rf-1-5': kit(FIDELITY.TEMATICA, {
    cena: 'fala',
    objetosReais: ['microfone', 'onda sonora', 'monitor com a legenda transcrita, que muda com as decisões', 'luzes de estado da mesa'],
  }),
  // RF 1 (pipeline no tempo): a estação inteira; na frente, o trilho com o objeto real de cada etapa
  // (rf1-trilho.mjs), que acende no exemplo e fica verde ou vermelho depois de verificar; a tela
  // lista as etapas na ordem que está na mesa.
  'rf-1': kit(FIDELITY.TEMATICA, {
    cena: 'fala',
    objetosReais: ['microfone', 'pinos de amostra e régua de níveis (amostragem e quantização)', 'arquivo de áudio', 'janelas sobre a onda, espectrograma e filtros Mel',
      'pacotes de áudio, chip do codificador e tokens', 'tela com hipótese parcial, corte de segmento e resultado final',
      'vetores de voz, grupos, régua de fronteiras, turnos A/B e crachá do orador', 'teclas de pontuação, maiúsculas e «5º»',
      'fones do revisor, folha com borracha e livro do registro', 'tela de legenda com as etapas na ordem da mesa'],
  }),
  // As faixas da mesa (rf-faixas.mjs) mostram a voz e o texto devolvido: o estilo de fala muda a onda
  // (regular, planejada, hesitante), o sotaque e a taxa por grupo mudam os erros no texto, e o livro
  // de consulta (glossário, léxico) fica à mão no vocabulário.
  'rf-1-6': kit(FIDELITY.TEMATICA, {
    cena: 'fala',
    objetosReais: ['microfone','onda sonora com a assinatura do estilo de fala','texto devolvido, com os erros por grupo','livro de glossário e léxico','tela de legenda com texto transcrito'],
  }),
  // A latência é o atraso visível entre a faixa de voz e a faixa de texto; hipóteses parciais e
  // finais, cortes de segmento e blocos mudam o texto devolvido (rf-faixas.mjs).
  'rf-1-7': kit(FIDELITY.TEMATICA, {
    cena: 'fala',
    objetosReais: ['microfone','onda sonora','texto devolvido com atraso visível','cortes de segmento','tela de legenda com texto transcrito'],
  }),
  // RF 4.1 (rf41-bench.js): bancada de transcrição e guarda. Cada decisão muda uma peça real do fluxo de
  // registro: a base do rolo, a trava do conector, o servidor do fornecedor, o arquivo e a bandeja.
  'rf-4-1': kit(FIDELITY.TEMATICA, {
    cena: 'bancada-lgpd',
    objetosReais: ['rolo de áudio da audiência', 'módulo local de transcrição', 'conector externo com trava, anel de condições e tampa',
      'trilho de revisão com a ficha do pedido do titular', 'arquivo oficial com a barra de guarda', 'bandeja de cópias e rascunhos',
      'servidor do fornecedor com o ramal de treinamento'],
  }),
  // TI 7.1 (ti71-esteira.js): esteira do painel de manifestações. Cada decisão muda uma estação real do
  // tratamento de dados: as etiquetas de tipo, a escala, a junção, o painel e a ordem ETL/ELT.
  'ti-7-1': kit(FIDELITY.TEMATICA, {
    cena: 'esteira-dados',
    objetosReais: ['tabela de manifestações com etiquetas de tipo por coluna', 'estação de escala (mín–máx, escore z, faixas)',
      'estação de junção com a tabela de assuntos e a célula vazia', 'painel com métrica, indicador e KPI', 'ordem extrair, transformar e carregar'],
  }),
  // Cada destino, etapa ou saída da prática é um objeto do assunto no mostruário do fundo da bancada
  // (anatomy/kit-emblemas.mjs): povo, palácio, mapa, cetro, selo, castelo, lanças, escudo, balança…
  // O objeto fica verde ao acertar e vermelho ao errar; em ordenar, acompanha a sua etapa.
  'cp-9': kit(FIDELITY.TEMATICA, {
    cena: 'estado',
    objetosReais: ['povo (pessoas)','poder soberano (palácio com colunata)','território (mapa com fronteira e bandeira)','soberania (cetro)','legitimidade (selo)','castelo, lanças, escudo, balança, livro e pergaminho nos demais Tópicos'],
  }),
  // Idem para o CP 10: urna, coroa, congresso, palanque, tanque, ponte, diploma, mesa e livro.
  'cp-10': kit(FIDELITY.TEMATICA, {
    cena: 'brasil',
    objetosReais: ['Congresso Nacional','urna eleitoral','bandeira','coroa do Império','palanque do comício','tanque do regime militar','diploma recusado e ponte do apoio mútuo'],
  }),
  // LG 3.7 (seleção de inferência): cada destino, alvo ou saída é um objeto do assunto no mostruário
  // (kit-emblemas.mjs, tema `inferencia`); neutro antes de corrigir, verde ou carmesim depois; na
  // validação (r5), âncora, ponte, balança e selo acendem pelo mesmo modelo que corrige.
  'lg-3-7': kit(FIDELITY.TEMATICA, {
    cena: 'inferencia',
    objetosReais: ['folha do texto com o trecho grifado', 'leitor com o balão do que supõe', 'ponte do saber partilhado', 'âncora presa ao trecho de apoio',
      'balança que compara a força do item com a do texto', 'selo de conclusão autorizada', 'medidores de força (necessária, provável, apenas possível)',
      'escada dos cinco horizontes de compreensão', 'folha com tira acrescentada (extrapolação), folha cortada (redução) e folha riscada (contradição)'],
  }),
  // PL 2.1 (Comissões, RICD arts. 25 a 64): a sala de reunião de uma Comissão vista de cima
  // (anatomy/pl21-comissao-figura.mjs). Cada número que o aluno ajusta muda uma peça: o painel de
  // presença na Casa, as cadeiras ocupadas, as sessões contornadas e preenchidas, as fichas de prazo.
  // A segunda prática do Tópico (arts. 95 a 200) é o Plenário visto de cima
  // (anatomy/pl21-plenario-figura.mjs, cena `plenario`, objetos em `objetosDoPlenario`).
  'pl-2-1': kit(FIDELITY.TEMATICA, {
    cena: 'comissao',
    cenas: ['comissao', 'plenario'],
    objetosDoPlenario: ['painel eletrônico de presença', 'Mesa e hemiciclo com os assentos ocupados', 'tribuna com microfone e cronômetro do orador',
      'réguas de sessões do interstício, do adiamento, do parecer às emendas e da redação final', 'avulso com o carimbo do regime de tramitação',
      'folha do requerimento de urgência com as assinaturas', 'folha da Ordem do Dia'],
    objetosReais: ['painel de presença na Casa', 'mesa da Presidência com o Relator', 'bancada em ferradura, uma cadeira por membro',
      'calendário de sessões com o prazo da Comissão e a parte do Relator', 'avulso com o carimbo do regime de tramitação',
      'fichas de vista, avocação e recurso ao Plenário'],
  }),
  // A janela do Word reage ao estado: a guia aberta acende, o Modo de Leitura tira as ferramentas,
  // o Painel de Navegação e a página lado a lado aparecem, e a página mostra o arquivo, a foto,
  // o vídeo, o título ou a caixa Salvar como conforme as escolhas (kit-cenas.mjs).
  'ti-1-1': kit(FIDELITY.TEMATICA, {
    cena: 'word',
    objetosReais: ['janela do Word','guias da faixa de opções, a aberta acende','faixa de opções com grupos','régua','página com o objeto do assunto (arquivo, foto, vídeo, título, caixa Salvar como)','Painel de Navegação e páginas lado a lado'],
  }),
  // A figura é uma galé de composição (anatomy/lg35-bench.mjs): cada palavra do caso em tipos móveis,
  // cortada, acentuada, desmontada ou ligada ao par conforme a decisão do aluno.
  'lg-3-5': kit(FIDELITY.TEMATICA, {
    cena: 'palavra',
    objetosReais: ['palavra em tipos móveis, como chegou', 'palavra cortada em sílabas (ditongo e tritongo juntos, hiato separado)',
      'palavra escrita com ou sem acento gráfico', 'palavra desmontada em morfemas, com a peça em destaque',
      'par de palavras ligado pelo sinal da relação (igual, parecido, raiz, oposição, inclusão)', 'processo de formação e o corte da palavra depois de conferir'],
  }),
  // A figura é a folha do texto em leitura (anatomy/lg36-bench.mjs): o aluno carimba cada enunciado na
  // margem; o carimbo é neutro antes de conferir e ganha ✓ ou ✕ depois, quando o grifo marca a palavra
  // que aciona a leitura ("voltou a", "até", "retrocesso").
  'lg-3-6': kit(FIDELITY.TEMATICA, {
    cena: 'leitura',
    objetosReais: ['folha com o trecho em leitura (frase, diálogo, tiras do parecer)', 'enunciados com letra', 'carimbo de margem com a leitura dada a cada enunciado',
      'carimbos disponíveis (propósito, ato de fala, camada do sentido, limite do implícito, fato ou opinião, parte do parecer)', 'grifo na palavra que aciona a leitura', 'margem da folha'],
  }),
  // LG 3.8 (anatomy/lg38-bench.mjs): a figura é a folha com os períodos do próprio caso; a etiqueta de
  // função sai da margem de cada período conforme a decisão e só ganha ✓ ou ✕ depois de conferir.
  'lg-3-8': kit(FIDELITY.TEMATICA, {
    cena: 'paragrafo',
    objetosReais: ['folha com o parágrafo em análise, um período por linha', 'letra de cada período, a mesma da lista de comandos',
      'etiqueta de função na margem do período (núcleo, satélite, generaliza, restringe, discrimina, exemplifica, define, descreve, lista aberta ou fechada)',
      'posição de cada período no molde da resposta discursiva', 'marca de certo ou errado na etiqueta depois de conferir'],
  }),
  // LG 6.2 (anatomy/lg38-bench.mjs): a mesma folha do LG 3.8, um trecho por linha (passagem, reescrita,
  // operação de retextualização ou frase de ata); a etiqueta da margem recebe a relação ou o juízo escolhido
  // e só ganha ✓ ou ✕ depois de conferir.
  'lg-6-2': kit(FIDELITY.TEMATICA, {
    cena: 'paragrafo',
    objetosReais: ['folha com os trechos em análise, um por linha', 'letra de cada trecho, a mesma da lista de comandos',
      'etiqueta na margem do trecho (intertexto, forma de Genette, operação de Marcuschi, juízo da reescrita, destino do registro)',
      'ordem das frases da ata no caso do Regimento', 'marca de certo ou errado na etiqueta depois de conferir'],
  }),
  // A janela do PowerPoint no monitor muda com a resposta: número cortado do slide oculto, espaços
  // reservados, tema, Backstage e caixa Salvar como, monitores do público e do orador, fita de slides,
  // modos da guia Exibir e logomarca do Slide Mestre. As fichas pousam no lugar real da janela (ti13-bench.mjs).
  'ti-1-3': kit(FIDELITY.TEMATICA, {
    cena: 'powerpoint',
    objetosReais: ['janela do PowerPoint com a Barra de Ferramentas de Acesso Rápido', 'guias e Faixa de Opções com grupos e comandos', 'Painel de Slides com miniaturas numeradas e slide oculto',
      'slide com espaços reservados, tema e logomarca', 'Painel de Anotações e Barra de Status', 'Backstage da guia Arquivo e caixa Salvar como',
      'vão entre miniaturas (transição) e objetos do slide (animação)', 'monitores do público e do orador, com próximo slide, anotações e cronômetro',
      'fita de slides com o ponto de início e a apresentação personalizada', 'modos Normal, Estrutura de Tópicos, Classificação de Slides, Anotações e Leitura'],
  }),
});

export function fidelityOf(topicId) {
  // Kits da produção em massa (massa/kit-massa.js): a folha do LG 3.8 com os trechos do próprio caso.
  return VISUAL_FIDELITY[topicId] ?? MASSA_FIDELITY[topicId] ?? null;
}

// Um kit só é entregue ao aluno quando a figura for temática (regra para os próximos kits).
export function kitProntoParaAluno(topicId) {
  return fidelityOf(topicId)?.status === FIDELITY.TEMATICA;
}

// Erros de forma do registro: tema precisa de objetos reais; genérico, de pendência dita.
export function validateFidelity(registry = VISUAL_FIDELITY) {
  const errors = [];
  for (const [topicId, entry] of Object.entries(registry)) {
    if (!Object.values(FIDELITY).includes(entry.status)) errors.push(`${topicId}: status inválido`);
    if ([FIDELITY.TEMATICA, FIDELITY.PARCIAL].includes(entry.status) && (entry.objetosReais?.length ?? 0) < 3) {
      errors.push(`${topicId}: kit temático ou parcial lista ao menos 3 objetos reais do assunto`);
    }
    if (entry.status !== FIDELITY.TEMATICA && !entry.pendencia?.trim()) {
      errors.push(`${topicId}: kit parcial ou genérico declara a pendência`);
    }
  }
  return errors;
}
