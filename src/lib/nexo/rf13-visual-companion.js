import map from '../../data/kits/rf/rf-1-3/mapa.json' with { type: 'json' };

// `peca`: objeto do assunto que a opção põe na figura (anatomy/rf-modelos-figura.mjs). Sem ela, a
// figura usa o sinal: som (onda) ou texto (folha). A peça descreve a opção, nunca o gabarito.
const option = (label, signal, effect, why, peca) => ({ label, signal, effect, why, ...(peca && { peca }) });
const control = (label, first, second) => ({ label, options: [first, second] });
const exercise = (prompt, controls, correct) => ({ prompt, controls, correct });

const content = {
  r1: {
    refs: ['r1.1', 'r1.2', 'r1.3', 'r1.4'],
    objective: 'Montar um caminho do microfone até um modelo capaz de seguir uma instrução nova.',
    example: exercise('Uma biblioteca pede um resumo escrito de uma explicação gravada, sem depender de uma transcrição pronta.', [
      control('Entrada do modelo',
        option('Vetores da gravação', 'audio', 'O codificador representa o som; o adaptador ajusta os vetores que chegam ao modelo.', 'A entrada não depende de texto intermediário.', ['vetores', {}]),
        option('Transcrição de outro sistema', 'text', 'O modelo final recebe palavras, não o som.', 'Uma transcrição intermediária caracteriza cascata.', ['modulo', { nome: 'ASR', sai: 'transcrição intermediária' }])),
      control('Módulo final',
        option('Reconhecedor especializado', 'text', 'O módulo devolve uma transcrição, não executa um pedido aberto de resumo.', 'ASR especializado e LLM de uso geral não são equivalentes.', ['modulo', { nome: 'ASR', sai: 'só a transcrição' }]),
        option('Decodificador de uso geral', 'text', 'O pedido condiciona um resumo escrito.', 'Áudio nativo não exige saída falada.', ['modulo', { nome: 'LLM', sai: 'resumo escrito' }])),
    ], [0, 1]),
    practice: exercise('A equipe de uma comissão tem o áudio de uma reunião e quer uma lista de decisões em resposta a perguntas ainda não previstas. Configure a bancada para trabalhar sobre o próprio som e entregar a lista por escrito.', [
      control('Cabo ligado à entrada',
        option('Palavras prontas de um ASR', 'text', 'O módulo recebe apenas a transcrição.', 'Nesse caminho, já existe uma etapa separada de reconhecimento.', ['modulo', { nome: 'ASR', sai: 'transcrição intermediária' }]),
        option('Representação de som codificada e ajustada', 'audio', 'O módulo recebe vetores derivados da própria gravação.', 'Codificador e adaptador transformam o som sem produzir uma transcrição obrigatória.', ['vetores', {}])),
      control('Módulo conectado à saída',
        option('LLM com instrução para listar decisões', 'text', 'O modelo recebe a instrução e produz uma lista escrita.', 'Seguir perguntas abertas exige o módulo de uso geral; o formato escrito não torna a entrada uma cascata.', ['modulo', { nome: 'LLM', sai: 'lista de decisões' }]),
        option('ASR dedicado à transcrição literal', 'text', 'A saída segue o reconhecimento literal.', 'Converter fala em palavras não equivale a responder perguntas abertas.', ['modulo', { nome: 'ASR', sai: 'transcrição literal' }])),
    ], [1, 0]),
  },
  r2: {
    refs: ['r2.1', 'r2.2', 'r2.4'],
    objective: 'Comutar entre texto auditável e som quando a evidência não existe no texto.',
    example: exercise('Um estúdio guarda o texto revisado de uma entrevista. Precisa indexar nomes escritos e localizar uma pausa longa não anotada.', [
      control('Canal para indexar os nomes',
        option('Documento revisado', 'text', 'Os nomes podem ser conferidos no documento.', 'A cascata permite preservar e auditar a etapa textual.', ['pagina', { rotulo: 'documento revisado' }]),
        option('Som sem documento de conferência', 'audio', 'O som está acessível, mas a trilha textual revisada não foi usada.', 'A tarefa pede nomes já confirmados no documento.', ['onda', { tipo: 'fala', rotulo: 'som, sem o documento' }])),
      control('Canal para localizar a pausa',
        option('Documento sem marcas de pausa', 'text', 'Não há duração de pausa para medir no documento.', 'O texto não contém todas as pistas do áudio.', ['pagina', { rotulo: 'texto sem pausas marcadas' }]),
        option('Gravação e escuta de conferência', 'audio', 'O intervalo fica disponível para conferir no som.', 'A gravação preserva a pista temporal.', ['fones', { rotulo: 'gravação conferida por escuta' }])),
    ], [0, 1]),
    practice: exercise('Uma sessão já tem transcrição conferida. Uma tarefa exige localizar o termo registrado “emenda substitutiva”; a outra exige localizar uma interrupção por aplausos omitida do texto. Ligue cada instrumento à sua fonte.', [
      control('Instrumento de busca pelo termo registrado',
        option('Som bruto, sem o documento revisado', 'audio', 'A busca perde a cópia conferida a ser citada.', 'O pedido é recuperar o termo conforme o documento já revisado.', ['onda', { tipo: 'fala', rotulo: 'som, sem o documento' }]),
        option('Transcrição, com acesso ao documento conferido', 'text', 'A busca encontra o termo e preserva a referência auditável.', 'Cascata textual atende ao objetivo lexical.', ['pagina', { rotulo: 'transcrição conferida' }])),
      control('Instrumento de busca pela interrupção',
        option('Gravação, seguida de verificação por escuta', 'audio', 'O ruído pode ser localizado e conferido no trecho original.', 'O evento é acústico e foi omitido da transcrição.', ['fones', { rotulo: 'gravação conferida por escuta' }]),
        option('Transcrição sem anotação de aplausos', 'text', 'O canal não contém o evento pedido.', 'A etapa textual não recupera fielmente um evento que descartou.', ['pagina', { rotulo: 'texto sem os aplausos' }])),
    ], [1, 0]),
  },
  r3: {
    refs: ['r3.1', 'r3.3', 'r3.4'],
    objective: 'Comparar palavras iguais com pistas acústicas diferentes, sem inventar intenção.',
    example: exercise('A frase “já terminou” aparece duas vezes; na segunda a voz sobe e há palmas no fundo.', [
      control('Entrada para comparar a entonação',
        option('Palavras transcritas nas duas frases', 'text', 'O texto coincide; a curva da voz continua indisponível.', 'Prosódia não é a mesma coisa que sequência de palavras.', ['fichas', { v: ['já', 'terminou'], rotulo: 'palavras iguais nas duas' }]),
        option('Trechos de áudio originais', 'audio', 'É possível comparar a curva de voz e ouvir as palmas.', 'Prosódia e som ambiente são pistas da gravação.', ['onda', { tipo: 'fala', rotulo: 'curva da voz e palmas' }])),
      control('Registro dessa evidência',
        option('Anotar a pista e verificar no trecho', 'audio', 'A anotação registra evidência acústica conferível.', 'A presença de uma pista não torna certa a intenção de quem falou.', ['fones', { rotulo: 'pista anotada e conferida' }]),
        option('Declarar com certeza a intenção de quem falou', 'text', 'O registro apresenta uma interpretação como fato.', 'O som pode sustentar a observação, não garantir a intenção.', ['tela', { texto: 'intenção: …', nota: 'intenção registrada como fato' }])),
    ], [1, 0]),
    practice: exercise('Em duas gravações aparece “está aprovado”. Em apenas uma, a frase tem entonação ascendente e, logo depois, ouve-se uma campainha. O texto foi normalizado sem pontos nem eventos. Programe a bancada para marcar o que está demonstrado.', [
      control('Pista que alimenta a comparação',
        option('Trechos do áudio com curva de voz e som ambiente', 'audio', 'A pista mostra a variação da voz e um evento sonoro distinto.', 'Uma observação é de prosódia; a outra é um som não verbal.', ['onda', { tipo: 'fala', rotulo: 'curva da voz e campainha' }]),
        option('Sequência textual normalizada', 'text', 'As palavras chegam iguais em ambos os trechos.', 'As pistas procuradas foram descartadas na normalização.', ['fichas', { v: ['está', 'aprovado'], rotulo: 'palavras iguais nas duas' }])),
      control('Saída editorial',
        option('“A campainha prova que a sessão foi encerrada”', 'text', 'A saída converte um som em conclusão institucional não demonstrada.', 'O som, por si só, não prova a causa ou o efeito jurídico.', ['tela', { texto: 'sessão encerrada', nota: 'conclusão no registro' }]),
        option('“Entonação ascendente; campainha depois da frase”', 'audio', 'O registro conserva apenas os sinais observados.', 'O áudio acrescenta pistas verificáveis sem transformar inferência em fato.', ['tela', { texto: '↗ voz · campainha', nota: 'sinais no registro' }])),
    ], [0, 1]),
  },
  r4: {
    refs: ['r4.1', 'r4.2', 'r4.3'],
    objective: 'Montar controles para proteger o registro literal e conferir marcas temporais.',
    example: exercise('O modelo preencheu um nome num trecho inaudível e não apresentou o instante exato da palavra.', [
      control('Tratamento do nome',
        option('Aprovar o preenchimento fluente', 'text', 'O nome não verificado entra no registro.', 'Um trecho inaudível não comprova a palavra inferida.', ['tela', { texto: 'nome preenchido', nota: 'nome entra no registro' }]),
        option('Sinalizar trecho incerto e voltar à gravação', 'audio', 'O registro não afirma um nome sem evidência.', 'A saída fluente pode ser alucinação.', ['fones', { rotulo: '[inaudível] volta à gravação' }])),
      control('Marcação temporal',
        option('Conferir com trilha ou alinhamento adequado', 'audio', 'A posição é controlada por evidência temporal.', 'Capacidade de entender áudio não garante marcas exatas por palavra.', ['alinhamento', { q: 12, s: 4, um: false }]),
        option('Aceitar como exato o tempo estimado pelo modelo', 'text', 'O tempo não passou por verificação.', 'A marca do gerador pode ser aproximada.', ['tela', { texto: '00:12,4', nota: 'tempo estimado pelo modelo' }])),
    ], [1, 0]),
    practice: exercise('Uma fala em espanhol saiu traduzida e um trecho abafado ganhou a frase “todos votaram”. O arquivo será usado como registro literal. Configure os dois pontos de controle antes de liberar o resultado.', [
      control('Controle do idioma',
        option('Preservar a fala em espanhol no registro literal', 'audio', 'O idioma original fica preservado; eventual tradução vai separada.', 'Traduzir silenciosamente altera o que foi dito.', ['tela', { texto: 'ES', nota: 'idioma da fala' }]),
        option('Aceitar a tradução como transcrição literal', 'text', 'A versão traduzida substitui a fala original.', 'Tradução e transcrição são modos diferentes.', ['tela', { texto: 'ES → PT', nota: 'tradução no lugar da fala' }])),
      control('Controle do trecho abafado',
        option('Liberar “todos votaram” porque a frase ficou natural', 'text', 'A bancada aprova uma frase sem apoio acústico demonstrado.', 'Fluência não oferece evidência de que algo foi dito.', ['tela', { texto: 'todos votaram', nota: 'frase liberada' }]),
        option('Marcar incerteza e conferir a gravação', 'audio', 'A frase não é publicada como fato sem confirmação.', 'O controle protege o registro contra alucinação.', ['fones', { rotulo: '[incerto] volta à gravação' }])),
    ], [0, 1]),
  },
  r5: {
    refs: ['r5.1', 'r5.2', 'r5.3'],
    objective: 'Classificar ferramentas pelo que fazem e distinguir modelo de serviço de hospedagem.',
    example: exercise('Um órgão roda um ASR especializado e um serviço de busca nas atas revisadas. O fornecedor do servidor foi trocado, mas o modelo de busca não.', [
      control('Módulo que recebe o áudio',
        option('Reconhecedor especializado', 'text', 'O som vira uma transcrição para conferência.', 'Entrada de áudio sozinha não torna a ferramenta um LLM de uso geral.', ['modulo', { nome: 'ASR', sai: 'transcrição a conferir' }]),
        option('LLM que responde a perguntas em áudio', 'audio', 'A descrição atribui uma capacidade não observada.', 'O módulo descrito apenas reconhece a fala.', ['modulo', { nome: 'LLM', sai: 'respostas a perguntas' }])),
      control('Efeito da troca de servidor',
        option('Religar o modelo como se agora recebesse áudio', 'audio', 'O novo rótulo não corresponde à entrada observada.', 'O servidor não altera sozinho o formato de entrada do modelo.', ['onda', { tipo: 'fala', rotulo: 'entrada religada: som' }]),
        option('Manter módulo e entrada textual', 'text', 'A busca continua sobre atas e o serviço de hospedagem é que muda.', 'Modelo, serviço e integração têm papéis distintos.', ['pagina', { rotulo: 'entrada: atas revisadas' }])),
    ], [0, 1]),
    practice: exercise('Em um piloto fictício, o módulo P é Whisper para transcrever o áudio. O módulo Q só recebe o texto conferido para listar deliberações. Amanhã Q muda de hospedagem, sem mudar o modelo nem a entrada. Identifique o perfil de P e refaça a conexão de Q.', [
      control('Placa para o módulo P',
        option('LLM de uso geral porque recebe som', 'audio', 'A placa atribui a P perguntas abertas que o caso não descreve.', 'Receber som não basta para classificar o decodificador como LLM geral.', ['modulo', { nome: 'LLM', sai: 'respostas a perguntas' }]),
        option('ASR especializado nesta etapa', 'text', 'P produz em texto a transcrição que seguirá para conferência.', 'O uso de Whisper no caso é reconhecimento especializado.', ['modulo', { nome: 'ASR', sai: 'transcrição a conferir' }])),
      control('Cabo de entrada em Q após a troca',
        option('Ata em texto, preservando o fluxo em cascata', 'text', 'Q continua lendo o texto revisado; só a hospedagem mudou.', 'Não foram introduzidas representações de áudio em Q.', ['pagina', { rotulo: 'entrada: ata conferida' }]),
        option('Vetores de áudio só porque mudou o servidor', 'audio', 'O cabo não corresponde ao dado recebido por Q.', 'Trocar servidor não converte uma integração textual em áudio nativo.', ['vetores', { rotulo: 'entrada: vetores de áudio' }])),
    ], [1, 0]),
  },
  r6: {
    refs: ['r6.1', 'r6.2', 'r6.3'],
    objective: 'Separar idioma, modalidade e rota de entrada no LLM.',
    example: exercise('Uma ferramenta recebe imagem e texto em um único idioma. Outra recebe apenas texto em três idiomas.', [
      control('Contagem de modalidades na primeira',
        option('Uma, porque só há um idioma', 'text', 'A contagem ignora que imagem e texto são tipos distintos de dado.', 'Idioma não é modalidade.', ['fichas', { v: ['imagem + texto'], rotulo: 'contada como 1 modalidade' }]),
        option('Duas, imagem e texto', 'audio', 'A placa conta dois formatos de entrada.', 'Pode haver multimodalidade sem cobertura multilíngue.', ['fichas', { v: ['imagem', 'texto'], rotulo: 'contadas como 2 modalidades' }])),
      control('Classificação da segunda',
        option('Multilíngue, com uma modalidade textual', 'text', 'A segunda ferramenta tem vários idiomas em um formato.', 'Ser multilíngue não significa receber imagem ou som.', ['fichas', { v: ['PT', 'EN', 'ES'], rotulo: '3 idiomas, 1 formato: texto' }]),
        option('Multimodal por ter três idiomas', 'audio', 'A contagem de línguas é confundida com a de formatos.', 'Os três idiomas chegam no mesmo tipo de dado.', ['fichas', { v: ['PT', 'EN', 'ES'], rotulo: '3 idiomas contados como formatos' }])),
    ], [1, 0]),
    practice: exercise('Uma solução transcreve áudio fora do LLM. Depois, um LLM que só recebe texto corrige transcrições em três idiomas. Um anúncio diz que os três idiomas provam “áudio nativo e multimodalidade”. Configure o diagnóstico.', [
      control('Sinal que realmente chega ao LLM',
        option('Texto entregue pelo ASR separado', 'text', 'O cabo carrega texto, não representações do som.', 'Nesse ponto, o LLM faz parte de uma cascata.', ['modulo', { nome: 'ASR', sai: 'texto que chega ao LLM' }]),
        option('Onda de áudio, porque a primeira peça recebe som', 'audio', 'A configuração presume que o sinal inicial passou intacto ao LLM.', 'É preciso inspecionar a entrada do LLM, não apenas a entrada do sistema.', ['onda', { tipo: 'fala', rotulo: 'som chegando ao LLM' }])),
      control('Placa de classificação das três línguas',
        option('Prova de três modalidades', 'audio', 'O diagnóstico conta idiomas como tipos de entrada.', 'As três línguas usam o mesmo formato textual.', ['fichas', { v: ['PT', 'EN', 'ES'], rotulo: '3 idiomas contados como formatos' }]),
        option('Cobertura multilíngue da etapa textual', 'text', 'As línguas variam e a modalidade continua textual.', 'Isso não comprova áudio nativo nem multimodalidade no LLM.', ['fichas', { v: ['PT', 'EN', 'ES'], rotulo: '3 idiomas, 1 formato: texto' }])),
    ], [0, 1]),
  },
};

export function routeRf13(exercise, selection) {
  const routes = exercise.controls.map((control, index) => control.options[selection[index]] ?? null);
  if (routes.some(route => route === null)) return null;
  const matches = selection.map((value, index) => value === exercise.correct[index]);
  return { routes, matches, score: matches.filter(Boolean).length };
}

const kit = { titulo: 'RF 1.3 · LLMs multimodais de áudio nativo' };
export const RF13_VISUAL_ACTIVITIES = map.ramos.map(topic => {
  const { refs, objective, example, practice } = content[topic.id];
  const sources = refs.map(id => topic.f.find(node => node.id === id));
  if (!topic.x.src || sources.some(node => !node?.x?.src || !node.x.e)) throw Error('RF 1.3 sem fonte no mapa: ' + topic.id);
  return { subjectId: map.materia, topicId: map.topico, nodeId: topic.id, label: topic.t, items: [],
    revision: { kit, rf13Visual: { example, practice, objective, sources, id: topic.id },
      lesson: { titulo: topic.t, referencia: topic.x.src, explicacao: topic.x.e } } };
});

const nodeToTopic = new Map(map.ramos.flatMap(topic => [topic, ...topic.f].map(node => [node.id, topic.id])));
export const rf13VisualTopic = (nodeId, data) =>
  nodeToTopic.get(nodeId) ?? nodeToTopic.get(data?.concepts?.[nodeId]?.nexo?.rawId) ?? 'r1';

export function recommendRf13Visual(activity, subjects, effectiveSources) {
  const canonical = RF13_VISUAL_ACTIVITIES.find(entry => entry.nodeId === activity.nodeId);
  const inSyllabus = subjects.some(subject => subject.id === 'rf' && subject.topics.some(topic => topic.id === map.topico));
  if (!canonical || canonical.revision !== activity.revision || activity.subjectId !== 'rf' || activity.topicId !== map.topico || !inSyllabus) {
    return { status: 'review', reason: 'Treino RF 1.3 fora do edital ou sem vínculo curado.' };
  }
  const root = map.ramos.find(node => node.id === activity.nodeId);
  const matched = [root, ...canonical.revision.rf13Visual.sources].every(node =>
    effectiveSources.some(source => source.subjectId === map.materia && source.topicId === map.topico &&
      source.nodeId === node.id && source.central && source.reference === node.x.src && source.lines?.[0] === node.x.e));
  return { status: 'recommended', model: { title: root.t }, reference: root.x.src,
    orientation: { nucleus: map.centro, topic: root.t },
    ...(!matched && { reason: 'Treino do kit central RF 1.3. O mapa salvo não foi alterado.' }) };
}

