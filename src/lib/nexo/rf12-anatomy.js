// Synthetic bench inputs. Recorded speech and live inference are not used.
const define = (skill, example, task, controls, result, reason) => ({
  skill, example, task, controls, result, reason,
});
export const RF12_BENCH = {
  r1: define('Distinguir preparo do áudio, treino conjunto e alinhamento.',
    {
      "input": "Uma gravação curta da palavra “sim” vira 12 quadros, ou seja, 12 pequenas fatias de áudio.",
      "steps": [
        "Um espectrograma log-Mel transforma cada fatia em medidas de frequência. O resultado ainda é áudio representado em números, não texto.",
        "No treino, o reconhecedor recebe a gravação junto da transcrição “sim”. O erro na previsão ajusta o modelo para aproximá-la do texto de referência.",
        "O modelo aprende a relacionar 12 fatias às três letras. Várias fatias podem contribuir para a mesma letra."
      ],
      "why": "Preparar o áudio, treinar o modelo e alinhar áudio e texto são três coisas diferentes."
    },
    'A gravação tem 18 quadros e a referência tem 4 símbolos. Configure o reconhecedor conforme o protótipo log-Mel do mapa, sem forçar uma letra por quadro.',
    [['Entrada', ['Espectrograma log-Mel', 'Transcrição pronta'], 0],
     ['Treino', ['Módulos ajustados em separado', 'Pares áudio–texto, perda conjunta'], 1],
     ['Relação', ['Alinhar 18 quadros a 4 símbolos', 'Uma letra por quadro'], 0]],
    ['18 quadros', 'treino conjunto', '4 símbolos'],
    'Extrair características não impede o treino conjunto. Os comprimentos são diferentes: o alinhamento liga quadros e símbolos sem exigir correspondência de um para um.'),
  r2: define('Reduzir uma trajetória CTC na ordem correta.',
    {
      "input": "Em quatro quadros consecutivos, um caminho do CTC propôs A · A · ∅ · A. O símbolo ∅ significa que aquele quadro não emite letra.",
      "steps": [
        "Una os dois A vizinhos: A · A · ∅ · A vira A · ∅ · A. O último A fica separado porque há um ∅ no meio.",
        "Retire o ∅ só depois da união: A · ∅ · A vira AA."
      ],
      "why": "Se você apagar o ∅ primeiro, perde a separação e acaba com um único A. A ordem é o que preserva os dois grupos."
    },
    'Monte o caminho CTC de outra gravação. Primeiro una grupos adjacentes; depois retire os grupos sem emissão.',
    [], [], 'Fundir antes de retirar preserva os símbolos iguais que tinham um branco entre si.'),
  r3: define('Prever como o branco muda o tempo e a legenda em RNN-T.',
    {
      "input": "O RNN-T está no quadro 3 e já escreveu “mes”. Nesse quadro, emite a letra “a”.",
      "steps": [
        "Acrescente “a” ao texto e ao histórico que o modelo usa para decidir o próximo símbolo. Ambos passam a ser “mesa”.",
        "Continue no quadro 3. A emissão de uma letra não avança o áudio por si só.",
        "Quando o modelo emite um branco (∅), ele passa ao quadro 4 sem acrescentar nada a “mesa”."
      ],
      "why": "Letra muda o texto; branco avança o áudio sem mudar o texto."
    },
    'Na transmissão, a legenda parcial é “mesa”, o codificador está no quadro 7 e a rede conjunta emite branco. Configure o painel para continuar o reconhecimento.',
    [['Quadro do codificador', ['Quadro 7', 'Quadro 8'], 1],
     ['Histórico da rede de predição', ['“mesa”', '“mesa” + branco'], 0],
     ['Entrega', ['Só no fim do áudio', 'Parcial: “mesa”'], 1]],
    ['quadro 8', '“mesa” mantido', 'parcial disponível'],
    'O branco avança o quadro sem alterar o histórico de símbolos. A rede conjunta usa o novo quadro e o mesmo histórico; pode entregar a hipótese parcial.'),
  r4: define('Separar evidência acústica de contexto no Whisper.',
    {
      "input": "No áudio “a pauta [ruído]”, é possível ouvir “a pauta”, mas não a palavra seguinte.",
      "steps": [
        "O codificador representa o que chegou pelo áudio, inclusive o trecho encoberto pelo ruído.",
        "Ao prever a próxima palavra, o decodificador usa tanto essa representação quanto o texto que já escreveu. “Do dia” pode soar natural mesmo sem ter sido ouvido.",
        "Em uma transcrição revisada, mantenha “a pauta” e sinalize o trecho inaudível em vez de adivinhar."
      ],
      "why": "Uma continuação plausível pelo contexto não é prova de que foi falada."
    },
    'O trecho “projeto” foi conferido, mas o nome que segue está encoberto. O decodificador propõe um nome fluente. Configure os dois canais de evidência e a saída editorial.',
    [['Canal do codificador', ['Representação do áudio ruidoso', 'Nome sugerido pelo texto'], 0],
     ['Canal do decodificador', ['Ruído da gravação', 'Prefixo “projeto”'], 1],
     ['Registro', ['Publicar o nome sugerido', 'Preservar “projeto” e conferir o nome'], 1]],
    ['som insuficiente', 'prefixo válido', 'nome para revisão'],
    'A atenção consulta representações acústicas; os tokens anteriores também condicionam a geração. A hipótese fluente não confirma o nome.'),
  r5: define('Relacionar arquitetura e estratégia de dados sem confundi-las.',
    {
      "input": "Você tem gravações sem transcrição e quer aproveitar esse áudio para construir um reconhecedor.",
      "steps": [
        "No pré-treino com wav2vec 2.0, o modelo pratica representar o áudio usando o próprio sinal, sem precisar do texto da fala.",
        "Para aprender a transcrever, ajuste o modelo depois com gravações que tenham um texto de referência.",
        "Isso responde a ‘com quais dados e como treinar?’. A arquitetura responde a outra pergunta: ‘como o modelo é construído?’."
      ],
      "why": "Não confunda a estrutura do modelo com a estratégia usada para treiná-lo."
    },
    'A bancada tem um acervo só de fala, um acervo com legendas imperfeitas e um codificador que precisa de pistas locais e distantes. Encaminhe os três recursos.',
    [['Áudio sem transcrição', ['Treino fraco em pares', 'Pré-treino wav2vec 2.0'], 1],
     ['Áudio com legendas', ['Supervisão fraca em escala, estilo Whisper', 'Remover o texto para treinar como Whisper'], 0],
     ['Codificador', ['Só convolução', 'Convolução + autoatenção'], 1]],
    ['pré-treino', 'pares fracos', 'Conformer'],
    'Conformer é arquitetura: une convolução para padrões locais e atenção para dependências amplas. Os dois acervos sustentam formas diferentes de treinamento.'),
  r6: define('Intervir antes e depois da decodificação para lidar com alucinação.',
    {
      "input": "Num trecho com ruído de ventilador e sem fala, o reconhecedor escreveu “bom dia”.",
      "steps": [
        "Antes de transcrever, um detector de atividade de voz ajuda a separar trechos que parecem conter fala. Ele pode falhar.",
        "Depois de transcrever, compare “bom dia” com o som original. Neste exemplo, só há ruído, sem fala que sustente a frase.",
        "Não inclua “bom dia” na transcrição. Registre apenas o que o áudio permite confirmar."
      ],
      "why": "Detectar voz ajuda a prevenir. Conferir o áudio é o que permite descartar uma frase inventada."
    },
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

