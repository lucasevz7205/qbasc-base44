import { instrucao, materialDoNo, rotas } from './roteiro.js';

// Each row links two authored pieces to a canonical branch or to the shared instruction.
const pecasPorNo = {
  'r6.1': [
    'Um laboratório precisa de um insumo que apenas uma empresa consegue fornecer.',
    'Prova idônea de que só um agente fornece o objeto. Preferência pela marca não serve como prova.',
  ],
  'r6.2': [
    'Uma prefeitura quer contratar, por intermédio de empresário, uma cantora reconhecida pelo público.',
    'Se houver intermediário, comprovar representação permanente e contínua, além do reconhecimento artístico.',
  ],
  'r6.3': [
    'O órgão precisa de um parecer técnico de alta complexidade e demonstra que não é viável comparar propostas para o objeto.',
    'Demonstrar a especialização reconhecida para o objeto e preservar a equipe que a fundamentou. Publicidade e divulgação ficam fora da hipótese.',
  ],
  'r6.4': [
    'Uma rede pública abre chamada para contratar, sob condições padronizadas, todas as clínicas que preencherem os requisitos.',
    'Admitir contratações paralelas nas condições padronizadas, sem selecionar um único vencedor para o objeto.',
  ],
  'r6.5': [
    'Uma unidade precisa de instalações acessíveis junto ao terminal. A vistoria aponta apenas um imóvel com a combinação necessária.',
    'Avaliar o imóvel, certificar a falta de imóvel público vago e adequado e justificar a singularidade e a vantagem.',
  ],
  'r7.1': [
    'Em 2026, a unidade pretende comprar mobiliário comum. O total anual de compras de mesma natureza, já incluída essa compra, fica em R$ 60 mil.',
    'Para compras e outros serviços, comparar o total aplicável da unidade no exercício ao limite de 2026 do inciso II. Em regra, o total deve ser inferior a R$ 65.492,11.',
  ],
  'r7.2': [
    'Após enquadrar uma compra nos limites dos incisos I ou II, a equipe decide abrir espaço para receber propostas adicionais.',
    'Nas dispensas por valor, publicar preferencialmente em sítio eletrônico oficial, com pelo menos três dias úteis quando adotado o aviso.',
  ],
  'r7.3': [
    'Um edital lançado e disputado há oito meses não recebeu proposta válida. O órgão pretende contratar mantendo todas as condições do edital.',
    'Verificar o resultado do certame, o prazo inferior a um ano e a manutenção integral das condições do edital.',
  ],
  'r7.4': [
    'Uma enchente compromete o abastecimento. A autarquia precisa recuperar agora as partes da rede necessárias para restabelecer o serviço.',
    'Demonstrar a urgência e limitar as parcelas de obras e serviços às que possam ser concluídas em até um ano da ocorrência.',
  ],
  'r7.5': [
    'Durante intervenção federal decretada, um órgão precisa enquadrar a contratação diretamente nessa hipótese institucional.',
    'Documentar a situação institucional que sustenta a hipótese, como intervenção federal, estado de defesa ou estado de sítio.',
  ],
  [instrucao]: [
    '',
    'Formalizar a demanda, justificar preço e escolha do contratado, colher a autorização competente e dar publicidade ao ato ou extrato.',
  ],
};

export const topicosDeTreino = rotas.filter(rota => rota.casos.length > 0);
export const etapasDeTreino = [
  {
    id: 'casos',
    titulo: 'Situações',
    instrucao: 'Selecione ou arraste cada situação até o ramo que ela exemplifica.',
    dica: 'Compare o que originou a contratação com a hipótese que cada ramo descreve.',
  },
  {
    id: 'requisitos',
    titulo: 'Requisitos',
    instrucao: 'Encaixe a prova, condição ou providência correspondente em cada ramo.',
    dica: 'Separe o que comprova a hipótese específica do que se exige para instruir qualquer contratação direta.',
  },
];

export function tabuleiroDaContratacao(topico, etapa) {
  const ids = etapa === 0 ? topico.casos : [...topico.casos, instrucao];
  const chave = id => id.replace('.', '-');
  const slots = ids.map(id => {
    const no = materialDoNo(id);
    const label = id === instrucao ? 'Instrução comum à dispensa e à inexigibilidade' : no.titulo;
    return { id: chave(id), label, expected: chave(id), explanation: `${label} (${no.dispositivo}). ${no.explicacao}` };
  });
  // Interleave the bank so its order does not mirror the map.
  const ordem = etapa === 0 ? [2, 4, 0, 1, 3] : [3, 5, 0, 4, 2, 1];
  const pieces = ordem.map(indice => {
    const id = ids[indice];
    return { id: chave(id), label: pecasPorNo[id][etapa] };
  });
  return {
    id: `da-10-1-${topico.id}-${etapasDeTreino[etapa].id}`,
    layout: 'ladder',
    instruction: etapasDeTreino[etapa].instrucao,
    reviewTogether: true,
    slots,
    pieces,
  };
}
