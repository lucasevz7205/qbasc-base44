import mapa from '../../src/data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import { BRANCO as B, vincular, item } from './modelo.js';

function ficha(id, explicacao, visual, d0, d7) {
  return { id, explicacao, visual, d0, d7 };
}

export const fala = vincular(mapa, {
  titulo: 'RF 1.2 · Modelos de fala end-to-end',
  introducao: 'Compare como cada arquitetura passa dos quadros de áudio aos símbolos. Execute a redução de um caminho CTC e conecte as decisões de arquitetura, dados e revisão.',
  inicio: ['r1.3', 'r2.3', 'r3.1', 'r4.2', 'r5.1', 'r6.2'],
  nos: [
    ficha('r1.3', 'O áudio costuma ter mais quadros do que o texto tem símbolos. As famílias end-to-end diferem na forma de tratar essa relação. CTC reduz caminhos com brancos. O transdutor combina o áudio e o histórico de saídas. O decodificador com atenção consulta representações do áudio ao emitir texto.',
      [['CTC', 'Alinhamento por caminhos de símbolos e brancos.'], ['Transdutor', 'Brancos e condição sobre o que já foi emitido.'], ['Atenção', 'O decodificador consulta o áudio para emitir o próximo símbolo.']],
      item('Num reconhecedor end-to-end, a eliminação do HMM torna necessário que a transcrição contenha um símbolo para cada quadro de áudio.', 'E', 'F6', 'A relação entre quadros e símbolos continua sendo resolvida por mecanismos próprios de cada família.'),
      item('Ao comparar CTC, transdutor e codificador-decodificador com atenção, a forma como cada família relaciona quadros de áudio e símbolos é um critério pertinente de distinção.', 'C', 'V1', 'As três famílias oferecem soluções diferentes para o problema de alinhamento.')),
    ficha('r2.2', 'O branco é um rótulo técnico de quadro que não produz um símbolo textual. Pode separar ocorrências iguais e não deve ser interpretado como medição de silêncio.',
      [['Quadro', 'Admite um símbolo do alfabeto ou branco.'], ['Saída textual', 'O branco é descartado depois da fusão de repetições.']],
      item('Na saída por quadro de uma CTC, o rótulo em branco indica, por definição, que o áudio correspondente contém apenas silêncio.', 'E', 'F3', 'O branco é um símbolo técnico, que pode ocorrer sem silêncio acústico.'),
      item('O branco entre duas ocorrências consecutivas da mesma letra pode preservar as duas ocorrências após a redução de um caminho CTC.', 'C', 'V1', 'As letras não estão adjacentes na etapa de fusão e o branco sai depois.')),
    {
      ...ficha('r2.3', 'Primeiro, funda os tokens iguais que estão lado a lado no caminho. Depois, apague os brancos. Dois tokens iguais separados por um branco continuam separados durante a fusão e sobrevivem como duas ocorrências no texto.',
        [],
        item('Ao preparar a rotina de redução de caminhos CTC, uma equipe decide excluir todos os brancos antes de fundir os rótulos repetidos. A ordem proposta preserva letras dobradas separadas por branco.', 'E', 'F6', 'O branco precisa estar presente durante a fusão. Sem ele, rótulos iguais antes separados passam a ser adjacentes.'),
        item('Em um caminho CTC com a sequência M, M, branco, M, os dois primeiros rótulos são fundidos e o texto reduzido conserva dois Ms.', 'C', 'V1', 'A primeira dupla é fundida. O último M fica separado pelo branco durante a fusão.')),
      instrumento: 'ctc',
      exemplos: [['S', 'E', 'S', B, 'S', 'Ã', 'O'], ['S', 'E', 'S', 'S', 'Ã', 'O']],
    },
    ficha('r3.1', 'O codificador resume a evidência acústica. A rede de predição representa o histórico das emissões. A rede conjunta combina as duas entradas. Essas partes são treinadas juntas.',
      [['Codificador acústico', 'Áudio → representação acústica.'], ['Rede de predição', 'Símbolos já emitidos → contexto.'], ['Rede conjunta', 'Áudio e contexto → distribuição para a próxima emissão.']],
      item('No transdutor, a rede de predição representa o histórico de símbolos emitidos e fornece essa informação à rede conjunta.', 'C', 'V1', 'O contexto da saída chega à rede conjunta por meio da rede de predição.'),
      item('Como o transdutor tem codificador, rede de predição e rede conjunta, cada uma dessas partes precisa ser treinada isoladamente antes de compor o reconhecedor.', 'E', 'F6', 'A separação funcional das partes não exige seu treinamento isolado. O kit descreve treino conjunto.')),
    ficha('r3.2', 'O transdutor percorre o áudio por quadros e pode emitir branco. O histórico das emissões entra pela rede de predição, característica que o distingue da CTC pura e favorece aplicações com entrada contínua.',
      [['Entrada', 'O áudio pode chegar progressivamente.'], ['Próxima emissão', 'O transdutor usa representação acústica e histórico de saída.']],
      item('No transdutor, a emissão do próximo símbolo é condicionalmente independente do histórico de símbolos já emitidos, tal como na CTC pura.', 'E', 'F3', 'O transdutor usa o histórico via rede de predição. A hipótese de independência é da CTC pura, dado o áudio.'),
      item('O transdutor preserva o processamento por quadros e pode emitir rótulos em branco, embora use um histórico de símbolos que a CTC pura não consulta.', 'C', 'V1', 'O processamento por quadros e o branco são características compartilhadas. O histórico distingue os modelos.')),
    ficha('r4.2', 'No Whisper, a atenção fornece informação acústica enquanto o histórico textual condiciona o próximo token. O material descreve o processamento em janelas de 30 segundos e o uso de marcas de tempo previstas pelo modelo para avançar.',
      [['Áudio codificado', 'Informa a geração via atenção.'], ['Prefixo já produzido', 'Condiciona a emissão do próximo token.'], ['Marcas de tempo', 'Ajudam a avançar a janela.']],
      item('Ao gerar um novo token, o decodificador do Whisper leva em conta os tokens que já emitiu na sequência.', 'C', 'V1', 'O próximo token depende do prefixo emitido, característica da geração autorregressiva.'),
      item('No processamento em janelas descrito para o Whisper, as marcas de tempo são aplicadas apenas depois da transcrição e não participam do avanço da janela.', 'E', 'F2', 'O material indica que as marcas de tempo previstas pelo modelo são usadas para avançar a janela.')),
    ficha('r5.1', 'O Conformer combina convolução e autoatenção para captar padrões locais e dependências globais no áudio. Ele funciona como codificador e pode ser combinado com estratégias de saída diferentes.',
      [['Convolução', 'Capta padrões locais.'], ['Autoatenção', 'Capta relações mais distantes.'], ['Saída', 'Representação acústica para a família de emissão selecionada.']],
      item('O Conformer combina convolução e autoatenção para representar tanto características locais quanto relações de maior alcance.', 'C', 'V1', 'O material justifica a combinação justamente pela complementaridade entre os dois mecanismos.'),
      item('A adoção de um Conformer como codificador obriga que a saída do reconhecedor use a redução por CTC.', 'E', 'F2', 'O codificador pode alimentar diferentes famílias de saída e não obriga CTC.')),
    ficha('r5.2', 'O contraste do material é entre pré-treinar sem transcrições, como no wav2vec 2.0, e treinar com grande volume de pares de qualidade variável, como no Whisper. O ajuste transcrito do wav2vec 2.0 é uma etapa posterior.',
      [['wav2vec 2.0', 'Áudio não rotulado no pré-treino, depois ajuste com fala transcrita usando CTC.'], ['Whisper', 'Pares áudio–texto em larga escala com supervisão fraca.']],
      item('O treinamento supervisionado fracamente com grande volume de pares áudio–texto de qualidade variável é a estratégia descrita para o Whisper.', 'C', 'V1', 'O contraste é com o pré-treino em áudio sem transcrições do wav2vec 2.0.'),
      item('Como o pré-treino do wav2vec 2.0 usa áudio sem rótulos, o ajuste fino para reconhecimento descrito no material também dispensa transcrições.', 'E', 'F6', 'O ajuste posterior para produzir texto utiliza fala transcrita.')),
    ficha('r6.2', 'Quando o áudio oferece pouca evidência de fala, um decodificador autorregressivo pode se apoiar demais no prefixo que produziu. Daí podem surgir repetições em laço e palavras sem fala correspondente.',
      [['Áudio com pouca evidência', 'Silêncio, música ou ruído podem preceder saída indevida.'], ['Histórico textual', 'O prefixo condiciona o token seguinte e pode sustentar repetições.']],
      item('Em um decodificador autorregressivo, um prefixo textual já emitido pode influenciar novas emissões quando o áudio fornece pouca evidência.', 'C', 'V1', 'A geração pode apoiar-se excessivamente no contexto que ela mesma escreveu.'),
      item('Em uma transcrição produzida por decodificador com atenção, a fluência da frase é suficiente para descartar a hipótese de alucinação.', 'E', 'F7', 'Fluência do texto não comprova correspondência com o áudio.')),
    ficha('r6.3', 'A detecção de atividade de voz, a busca em feixe e o recuo de temperatura tratam pontos diferentes do processamento. Nenhuma defesa automática elimina o problema. Na revisão humana, confira o texto contra o áudio.',
      [['Antes da transcrição', 'A detecção de atividade de voz pode reduzir a entrada sem fala.'], ['Durante a decodificação', 'Busca em feixe e recuo de temperatura tratam problemas de geração.'], ['Depois', 'A revisão humana confronta hipótese e áudio.']],
      item('A detecção de atividade de voz pode reduzir a transcrição sobre trechos sem fala, mas sua adoção não elimina a necessidade de conferir o áudio nos casos duvidosos.', 'C', 'V1', 'O material apresenta a detecção como defesa parcial e a revisão como confronto com a fonte.'),
      item('O uso de busca em feixe visa reduzir laços de repetição, de modo que a técnica impede toda geração sem fala correspondente.', 'E', 'F7', 'Reduzir um modo de falha não elimina o conjunto das alucinações.')),
  ],
});
