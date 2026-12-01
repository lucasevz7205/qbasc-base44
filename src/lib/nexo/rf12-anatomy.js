// Synthetic bench inputs. Recorded speech and live inference are not used.
const define = (skill, example, task, controls, result, reason) => ({
  skill, example, task, controls, result, reason,
});
export const RF12_BENCH = {
  r1: define('Distinguir preparo do áudio, treino conjunto e alinhamento.',
    ['12 quadros → 3 símbolos', 'A frente log-Mel prepara o sinal; uma perda conjunta liga a entrada longa à saída curta.'],
    'A gravação tem 18 quadros e a referência tem 4 símbolos. Configure o reconhecedor conforme o protótipo log-Mel do mapa, sem forçar uma letra por quadro.',
    [['Entrada', ['Espectrograma log-Mel', 'Transcrição pronta'], 0],
     ['Treino', ['Módulos ajustados em separado', 'Pares áudio–texto, perda conjunta'], 1],
     ['Relação', ['Alinhar 18 quadros a 4 símbolos', 'Uma letra por quadro'], 0]],
    ['18 quadros', 'treino conjunto', '4 símbolos'],
    'Extrair características não impede o treino conjunto. Os comprimentos são diferentes: o alinhamento liga quadros e símbolos sem exigir correspondência de um para um.'),
  r2: define('Reduzir uma trajetória CTC na ordem correta.',
    ['A · A · ∅ · A → A · ∅ · A → AA', 'Una somente repetições adjacentes e retire os brancos depois. O branco separa os dois grupos de A.'],
    'Monte o caminho CTC de outra gravação. Primeiro una grupos adjacentes; depois retire os grupos sem emissão.',
    [], [], 'Fundir antes de retirar preserva os símbolos iguais que tinham um branco entre si.'),
  r3: define('Prever como o branco muda o tempo e a legenda em RNN-T.',
    ['Quadro 3 · “a” emitido', 'Um símbolo é acrescentado à legenda e ao histórico, sem avançar automaticamente o quadro acústico.'],
    'Na transmissão, a legenda parcial é “mesa”, o codificador está no quadro 7 e a rede conjunta emite branco. Configure o painel para continuar o reconhecimento.',
    [['Quadro do codificador', ['Quadro 7', 'Quadro 8'], 1],
     ['Histórico da rede de predição', ['“mesa”', '“mesa” + branco'], 0],
     ['Entrega', ['Só no fim do áudio', 'Parcial: “mesa”'], 1]],
    ['quadro 8', '“mesa” mantido', 'parcial disponível'],
    'O branco avança o quadro sem alterar o histórico de símbolos. A rede conjunta usa o novo quadro e o mesmo histórico; pode entregar a hipótese parcial.'),
  r4: define('Separar evidência acústica de contexto no Whisper.',
    ['“pauta” clara · continuação com ruído', 'O prefixo já confirmado fica. Fluência não substitui evidência do áudio no trecho seguinte.'],
    'O trecho “projeto” foi conferido, mas o nome que segue está encoberto. O decodificador propõe um nome fluente. Configure os dois canais de evidência e a saída editorial.',
    [['Canal do codificador', ['Representação do áudio ruidoso', 'Nome sugerido pelo texto'], 0],
     ['Canal do decodificador', ['Ruído da gravação', 'Prefixo “projeto”'], 1],
     ['Registro', ['Publicar o nome sugerido', 'Preservar “projeto” e conferir o nome'], 1]],
    ['som insuficiente', 'prefixo válido', 'nome para revisão'],
    'A atenção consulta representações acústicas; os tokens anteriores também condicionam a geração. A hipótese fluente não confirma o nome.'),
  r5: define('Relacionar arquitetura e estratégia de dados sem confundi-las.',
    ['Gravações sem rótulo → pré-treino', 'wav2vec 2.0 aprende representações autossupervisionadas; para ASR, pode ser ajustado com dados transcritos.'],
    'A bancada tem um acervo só de fala, um acervo com legendas imperfeitas e um codificador que precisa de pistas locais e distantes. Encaminhe os três recursos.',
    [['Áudio sem transcrição', ['Treino fraco em pares', 'Pré-treino wav2vec 2.0'], 1],
     ['Áudio com legendas', ['Supervisão fraca em escala, estilo Whisper', 'Remover o texto para treinar como Whisper'], 0],
     ['Codificador', ['Só convolução', 'Convolução + autoatenção'], 1]],
    ['pré-treino', 'pares fracos', 'Conformer'],
    'Conformer é arquitetura: une convolução para padrões locais e atenção para dependências amplas. Os dois acervos sustentam formas diferentes de treinamento.'),
  r6: define('Intervir antes e depois da decodificação para lidar com alucinação.',
    ['Intervalo sem fala · legenda apareceu', 'Detecção de voz pode reduzir trechos sem fala; ouvir a fonte é o que permite verificar a hipótese.'],
    'O reconhecedor escreveu “encerrada a reunião” durante uma pausa; a gravação tem ruído, mas nenhuma fala correspondente. Prepare o próximo lote e decida o que registrar agora.',
    [['Antes de decodificar', ['Detecção de atividade de voz', 'Aumentar o tamanho do texto'], 0],
     ['Depois de decodificar', ['Só revisão gramatical', 'Cotejar hipóteses com a fonte'], 1],
     ['Saída desta pausa', ['Publicar a frase fluente', 'Não publicar sem evidência sonora'], 1]],
    ['segmentos de voz', 'áudio conferido', 'frase retida'],
    'A detecção de voz é preventiva, não uma prova de fidelidade. No caso descrito, falta evidência acústica para publicar a frase.'),
};

export function gradeRf12(panel, choices) {
  if (panel.controls.length === 0 || panel.controls.some(([, options], i) =>
    !Number.isInteger(choices[i]) || options[choices[i]] === undefined)) return null;
  const marks = panel.controls.map(([, , expected], i) => choices[i] === expected);
  return { marks, score: marks.filter(Boolean).length };
}

