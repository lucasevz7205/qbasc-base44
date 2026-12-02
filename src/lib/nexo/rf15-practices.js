// Práticas visuais NEXO do RF 1.5 · Pontuação automática e capitalização em transcrições.
// Cada Tópico direto (r1 a r6) tem exemplo resolvido, treino com caso inédito e correção por decisão.
// Mecânicas: classificar (decisões por caso) e ordenar (sequência do processo).
// Os cartões citados são do próprio Tópico; o validador recusa citação fora dele.
// Pendência: o `nodeId` do app usa o id canônico do kit, que não está no repositório. Confirmar antes do registro.

import rfMapa from '../../data/kits/rf/rf-1-5/mapa.json' with { type: 'json' };
import rfCartoes from '../../data/kits/rf/rf-1-5/cartoes.json' with { type: 'json' };
import { gradeDecisions, gradeOrder } from './ti14-practices.js';

export const RF15_TOPIC_ID = 'rf-1-5';
export const RF15_SOURCE_FILE = 'rf-1-5 · Pontuação automática e capitalização em transcrições';

const node = key => `${RF15_TOPIC_ID}-${key}`;

const r1 = {
  nodeId: node('r1'),
  title: 'Saída crua e pontuação',
  mecanica: 'classificar',
  cartoes: ['rf-1-5-c02', 'rf-1-5-c04'],
  exemplo: {
    situacao: 'O reconhecedor devolveu «vamos ao mercado» sem nenhum sinal.',
    passos: [
      { titulo: 'Olhar a saída', acao: 'Conferir se as palavras e a caixa já estão corretas.', efeito: 'As palavras estão certas; falta apenas o sinal de fim.', porque: 'A saída crua do reconhecedor clássico vem em minúsculas e sem pontuação.' },
      { titulo: 'Acrescentar o sinal', acao: 'Acrescentar o ponto final e manter a sequência.', efeito: 'Resulta em «vamos ao mercado.», com as mesmas palavras.', porque: 'A pontuação automática acrescenta sinais e preserva a sequência de palavras.' },
    ],
    resumo: 'Acrescentar sinais e ajustar maiúsculas não muda a sequência de palavras. Trocar uma forma por outra muda.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'A saída «você vem» passa a «você vem?», com a mesma sequência de palavras.',
        expected: 'preserva',
        options: [
          { value: 'preserva', label: 'Preserva as palavras', why: 'Só foi acrescentado o sinal de interrogação; a sequência e a caixa ficaram iguais.' },
          { value: 'troca', label: 'Troca palavras', why: 'Nenhuma palavra foi substituída; apenas um sinal foi acrescentado.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'A saída «senado federal» passa a «Senado Federal», só com ajuste de maiúsculas.',
        expected: 'preserva',
        options: [
          { value: 'preserva', label: 'Preserva as palavras', why: 'A caixa mudou, mas a sequência de palavras é a mesma.' },
          { value: 'troca', label: 'Troca palavras', why: 'Ajustar maiúsculas não troca palavras.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'A saída «você vem» passa a «você vêm?»: além do sinal, o verbo mudou de forma.',
        expected: 'troca',
        options: [
          { value: 'preserva', label: 'Preserva as palavras', why: 'O sinal foi acrescentado, mas uma palavra mudou; isso não é só formatação.' },
          { value: 'troca', label: 'Troca palavras', why: 'A forma do verbo mudou; a formatação só deveria acrescentar sinais e ajustar maiúsculas.' },
        ],
      },
    ],
  },
};

const r2 = {
  nodeId: node('r2'),
  title: 'Pistas e arranjos de pontuação',
  mecanica: 'classificar',
  cartoes: ['rf-1-5-c07', 'rf-1-5-c09', 'rf-1-5-c11'],
  exemplo: {
    situacao: 'Um trecho com «é isso» pode ser afirmação ou pergunta.',
    passos: [
      { titulo: 'Ler as palavras', acao: 'Observar a ordem das palavras reconhecidas.', efeito: 'A ordem não basta para decidir entre afirmação e pergunta.', porque: 'A pista lexical sozinha é ambígua para este tipo de enunciado.' },
      { titulo: 'Ouvir a entonação', acao: 'Verificar a subida de tom no fim do trecho.', efeito: 'A subida de tom indica pergunta.', porque: 'A prosódia do áudio complementa as palavras reconhecidas.' },
    ],
    resumo: 'Palavras e prosódia são fontes distintas. Juntas, ajudam mais do que cada uma isolada.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'O sistema percebe a palavra «não» logo antes de «espere». Qual fonte ajuda a decidir o sinal?',
        expected: 'lexical',
        options: [
          { value: 'lexical', label: 'Palavras reconhecidas e sua ordem', why: 'A sequência de palavras reconhecidas é a fonte lexical.' },
          { value: 'prosodia', label: 'Prosódia do áudio', why: 'O caso descreve palavras, não tom ou pausa.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Há uma subida de tom no fim do trecho, sem palavras de pergunta. Qual fonte ajuda a decidir?',
        expected: 'prosodia',
        options: [
          { value: 'lexical', label: 'Palavras reconhecidas e sua ordem', why: 'Sem palavra de pergunta, a ordem não mostra a diferença.' },
          { value: 'prosodia', label: 'Prosódia do áudio', why: 'A subida de tom é a pista prosódica que separa pergunta de afirmação.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'O orador para no meio da frase para procurar a próxima palavra. Isso indica fim de frase?',
        expected: 'nao',
        options: [
          { value: 'sim', label: 'Sim, é fim de frase', why: 'A pausa de hesitação ocorre no meio da frase, não marca o fim.' },
          { value: 'nao', label: 'Não, é hesitação', why: 'Pausa de hesitação não sinaliza fim de frase; é o orador procurando a palavra.' },
        ],
      },
    ],
  },
};

const r3 = {
  nodeId: node('r3'),
  title: 'Capitalização e normalização inversa',
  mecanica: 'classificar',
  cartoes: ['rf-1-c16', 'rf-1-c16-a', 'rf-1-5-c18', 'rf-1-5-c19', 'rf-1-5-c20'],
  exemplo: {
    situacao: 'Um trecho traz «dez por cento» na fala e «tudo bem» no início de uma frase.',
    passos: [
      { titulo: 'Converter a forma falada', acao: 'Trocar «dez por cento» por «10%».', efeito: 'A forma escrita padronizada aparece.', porque: 'A normalização inversa converte a forma falada para a escrita.' },
      { titulo: 'Ajustar a caixa', acao: 'Escrever «Tudo bem» com inicial maiúscula.', efeito: 'A caixa da primeira letra muda; as palavras não.', porque: 'A capitalização define a caixa, por regra no início da sentença.' },
    ],
    resumo: 'Caixa muda a letra. Normalização inversa troca a forma falada pela escrita.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Na ata, «senado federal» aparece inteiro em minúsculas e precisa virar «Senado Federal».',
        expected: 'caixa',
        options: [
          { value: 'caixa', label: 'Capitalização', why: 'Só a caixa das letras muda; a forma das palavras é a mesma.' },
          { value: 'itn', label: 'Normalização inversa', why: 'Nenhuma forma falada virou escrita.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'A fala «trezentos e vinte» aparece como «320».',
        expected: 'itn',
        options: [
          { value: 'caixa', label: 'Capitalização', why: 'Não há letras cuja caixa tenha mudado.' },
          { value: 'itn', label: 'Normalização inversa', why: 'A forma falada foi convertida para a escrita padronizada.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Uma frase começa com «hoje» e passa a começar com «Hoje».',
        expected: 'caixa',
        options: [
          { value: 'caixa', label: 'Capitalização', why: 'A inicial foi maiúscula, por regra de início de sentença.' },
          { value: 'itn', label: 'Normalização inversa', why: 'Não houve conversão de forma falada.' },
        ],
      },
    ],
  },
};

const r4 = {
  nodeId: node('r4'),
  title: 'Efeitos sobre texto e sentido',
  mecanica: 'classificar',
  cartoes: ['rf-1-5-c21', 'rf-1-5-c22', 'rf-1-5-c23', 'rf-1-5-c24'],
  exemplo: {
    situacao: 'Compare «Vou, depois» com «Vou depois», as mesmas palavras em ordem.',
    passos: [
      { titulo: 'Comparar as palavras', acao: 'Verificar se a sequência de palavras é a mesma nos dois textos.', efeito: 'A sequência é a mesma.', porque: 'Só a pontuação mudou.' },
      { titulo: 'Comparar o sentido', acao: 'Ler os dois textos como orientação para quem ouve.', efeito: 'A vírgula muda a ênfase, mas a orientação continua a mesma.', porque: 'Pontuação pode alterar o sentido; neste caso, não altera o essencial.' },
    ],
    resumo: 'Mesma sequência de palavras não garante mesmo sentido: a pontuação pode inverter a orientação.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: '«Não, espere.» e «Não espere.», com as mesmas palavras. A orientação ao ouvinte muda?',
        expected: 'muda',
        options: [
          { value: 'mesma', label: 'Mesma orientação', why: 'Sem a vírgula, a frase deixa de pedir espera e passa a orientar o contrário.' },
          { value: 'muda', label: 'Orientação muda', why: 'Retirar a vírgula inverte a orientação: «não espere» manda prosseguir.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: '«Vamos para casa.» e «Vamos para casa?», as mesmas palavras. O que muda no sentido?',
        expected: 'muda',
        options: [
          { value: 'mesma', label: 'Mesma afirmação', why: 'O sinal troca uma afirmação por uma pergunta.' },
          { value: 'muda', label: 'Afirmação vira pergunta', why: 'O sinal de interrogação muda o tipo de enunciado.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: '«Ele fala bem.» e «Ele fala bem!» com as mesmas palavras. A pontuação altera o sentido das palavras?',
        expected: 'mesma',
        options: [
          { value: 'mesma', label: 'Mesmo sentido das palavras', why: 'O ponto de exclamação dá ênfase, mas as palavras mantêm o mesmo significado.' },
          { value: 'muda', label: 'Sentido das palavras muda', why: 'A troca de sinal de fim não altera o significado das palavras.' },
        ],
      },
    ],
  },
};

const r5 = {
  nodeId: node('r5'),
  title: 'Avaliação da formatação',
  mecanica: 'classificar',
  cartoes: ['rf-1-5-c25', 'rf-1-5-c26', 'rf-1-5-c27', 'rf-1-5-c28'],
  exemplo: {
    situacao: 'Duas medições da mesma transcrição deram taxas diferentes.',
    passos: [
      { titulo: 'Conferir o tratamento', acao: 'Verificar se os textos foram normalizados antes da comparação.', efeito: 'Uma medição normalizou e a outra não.', porque: 'O tratamento antes da comparação muda a taxa.' },
      { titulo: 'Escolher a métrica', acao: 'Identificar se a métrica conta pontuação e caixa.', efeito: 'A métrica formatada conta; a normalizada não.', porque: 'As duas versões da taxa tratam a pontuação de formas diferentes.' },
    ],
    resumo: 'Antes de comparar duas taxas, confira se os textos foram normalizados e qual versão foi usada.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'A medição ignora diferenças de pontuação e de caixa. Qual versão da taxa é essa?',
        expected: 'normalizada',
        options: [
          { value: 'normalizada', label: 'WER normalizada', why: 'A versão normalizada ignora pontuação e caixa antes de contar.' },
          { value: 'formatada', label: 'WER formatada', why: 'A versão formatada contabiliza pontuação e caixa.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'A medição conta cada vírgula e cada maiúscula errada. Qual versão é essa?',
        expected: 'formatada',
        options: [
          { value: 'normalizada', label: 'WER normalizada', why: 'A normalizada não conta pontuação nem caixa.' },
          { value: 'formatada', label: 'WER formatada', why: 'A formatada conta as diferenças de pontuação e de caixa.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Duas WERs diferentes saíram da mesma transcrição e da mesma referência. Qual explicação é a mais provável?',
        expected: 'previa',
        options: [
          { value: 'previa', label: 'Tratamento diferente antes da comparação', why: 'Normalizar um dos textos antes da comparação explica a diferença.' },
          { value: 'sorte', label: 'Variação aleatória do sistema', why: 'A mesma entrada e a mesma referência dão a mesma taxa; a diferença vem do tratamento.' },
        ],
      },
    ],
  },
};

const r6 = {
  nodeId: node('r6'),
  title: 'Transcrição na Câmara dos Deputados',
  mecanica: 'ordenar',
  cartoes: ['rf-1-5-c31', 'rf-1-5-c32', 'rf-1-5-c34', 'rf-1-5-c35'],
  exemplo: {
    situacao: 'Organize a sequência de uma transcrição que vai ao registro oficial.',
    passos: [
      { titulo: 'Partir da saída automática', acao: 'Começar pelo texto gerado pelo reconhecedor.', efeito: 'Existe uma proposta automática.', porque: 'Nenhuma etapa humana começou ainda.' },
      { titulo: 'Confirmar antes da forma final', acao: 'Submeter a proposta à revisão humana.', efeito: 'A proposta passa a ter aprovação humana.', porque: 'A revisão é a etapa obrigatória antes da redação final.' },
    ],
    resumo: 'A saída automática é uma proposta. A revisão humana vem antes da redação final.',
  },
  treino: {
    etapas: [
      { id: 'saida', label: 'Saída automática do reconhecedor', why: 'O reconhecedor gera a proposta inicial, antes de qualquer revisão.' },
      { id: 'revisao', label: 'Revisão humana', why: 'A revisão humana é a etapa obrigatória depois da proposta automática.' },
      { id: 'redacao', label: 'Redação final pelos analistas de registro', why: 'A forma final é decidida pelos analistas, depois da revisão.' },
    ],
    ordemCorreta: ['saida', 'revisao', 'redacao'],
    ordemInicial: ['redacao', 'saida', 'revisao'],
  },
};

export const RF15_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6].map(p => Object.freeze(p)));

// Valida as citações contra o mapa canônico: o cartão precisa existir e pertencer ao Tópico.
export function recommendRf15Practice(activity, { mapa = rfMapa, cartoes = rfCartoes } = {}) {
  const practice = activity?.revision?.anatomyPractice;
  if (!practice || activity.topicId !== RF15_TOPIC_ID || activity.subjectId !== 'rf') {
    return { status: 'review', reason: 'Prática visual não vinculada ao RF 1.5.' };
  }
  const ramo = mapa.ramos.find(item => practice.nodeId === node(item.id));
  if (!ramo) return { status: 'review', reason: 'Tópico ausente no mapa canônico do RF 1.5.' };
  const childIds = new Set();
  const collect = item => (item.f || []).forEach(child => { childIds.add(child.id); collect(child); });
  collect(ramo);
  const byId = new Map(cartoes.map(card => [card.id, card]));
  const missing = practice.cartoes.filter(id => {
    const card = byId.get(id);
    return !card || (card.no !== ramo.id && !childIds.has(card.no));
  });
  if (missing.length) {
    return { status: 'review', reason: 'Citações sem cartão correspondente no Tópico: ' + missing.join(', ') + '.' };
  }
  return {
    status: 'recommended',
    reference: RF15_SOURCE_FILE + ' · ' + practice.title,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do kit RF 1.5. O mapa salvo não foi alterado.',
    orientation: { nucleus: mapa.centro, topic: ramo.t },
  };
}

export { gradeDecisions, gradeOrder };
