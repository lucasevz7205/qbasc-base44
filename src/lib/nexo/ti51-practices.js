import { oficina } from './segunda-ti-dc-practice.js';

const fonte = "OpenAI, Prompt engineering e Evaluation best practices (developers.openai.com/api/docs/guides/).";
const casos = [
  [
    "Definir a tarefa",
    "Reconstruir um pedido verificável distinguindo operação, limite e público.",
    "classificar",
    [
      [
        "op",
        "Operação",
        "Indica o produto a gerar."
      ],
      [
        "lim",
        "Restrição",
        "Delimita o que se admite no produto."
      ],
      [
        "pub",
        "Público",
        "Identifica quem usará a resposta."
      ]
    ],
    [
      "Uma biblioteca precisa de um aviso de devolução.",
      [
        "Redija o aviso.",
        "op",
        "Redigir é a ação que entrega o aviso."
      ],
      [
        "Para leitores recém-inscritos.",
        "pub",
        "A experiência do leitor orienta a linguagem."
      ]
    ],
    [
      "Um gabinete prepara um extrato de reunião. Reconstrua as três partes do pedido.",
      [
        "Sem acrescentar decisões implícitas.",
        "lim",
        "A restrição delimita quais decisões podem entrar."
      ],
      [
        "Para a equipe que executará os encaminhamentos.",
        "pub",
        "A equipe é destinatária do extrato."
      ],
      [
        "Extraia os encargos aprovados na reunião.",
        "op",
        "Extrair encargos define um resultado conferível na ata."
      ]
    ]
  ],
  [
    "Fornecer contexto e exemplos",
    "Separar instruções, documentos de referência e demonstrações de entrada e saída.",
    "classificar",
    [
      [
        "i",
        "Instrução",
        "Comanda a tarefa atual."
      ],
      [
        "d",
        "Documento",
        "Traz os fatos do caso atual."
      ],
      [
        "e",
        "Demonstração",
        "Mostra como tratar outra entrada."
      ]
    ],
    [
      "Um catálogo usa etiquetas de assunto.",
      [
        "Atribua uma etiqueta por registro.",
        "i",
        "Esta regra se aplica aos registros novos."
      ],
      [
        "Exemplo anterior: «folha de ponto» → pessoal.",
        "e",
        "O par mostra o padrão num registro já tratado."
      ]
    ],
    [
      "Monte o contexto para triar pedidos de manutenção.",
      [
        "Pedido atual: «a luminária da sala 4 apagou».",
        "d",
        "O defeito e a sala são os fatos desta entrada."
      ],
      [
        "Exemplo anterior: «cano rachado» → hidráulica.",
        "e",
        "Esse par ensina o formato sem afirmar um defeito na sala 4."
      ],
      [
        "Classifique pelo serviço responsável.",
        "i",
        "O verbo define o critério a aplicar ao novo pedido."
      ]
    ]
  ],
  [
    "Especificar a saída",
    "Verificar estrutura e fidelidade de registros contra um documento.",
    "comparar",
    [
      [
        "forma",
        "Estrutura",
        "Examina nomes de campos e tipos combinados."
      ],
      [
        "fato",
        "Fidelidade",
        "Examina a correspondência com o texto de origem."
      ]
    ],
    [
      "Na ata, o prazo é sexta. O contrato exige campo prazo em texto.",
      [
        "A chave retornada foi data_final.",
        "forma",
        "O consumidor espera a chave prazo."
      ],
      [
        "O valor retornado foi segunda.",
        "fato",
        "O tipo texto é válido, mas o dia contradiz a ata."
      ]
    ],
    [
      "O ofício informa 3 vagas, sem indicar unidade. A saída exige vagas como inteiro e unidade como texto ou nulo. Distribua os achados.",
      [
        "Preencheu unidade com Norte por suposição.",
        "fato",
        "Norte é texto válido, mas o ofício não fornece essa unidade."
      ],
      [
        "Registrou vagas como a string “3”.",
        "forma",
        "O numeral entre aspas tem tipo texto."
      ],
      [
        "Registrou o inteiro 5 para vagas.",
        "fato",
        "O tipo inteiro atende ao contrato, mas o número diverge da fonte."
      ]
    ]
  ],
  [
    "Avaliar e revisar",
    "Distinguir evidência para ajustar o prompt de evidência para estimar seu desempenho posterior.",
    "comparar",
    [
      [
        "dev",
        "Desenvolvimento",
        "Casos examinados para diagnosticar e ajustar."
      ],
      [
        "teste",
        "Teste reservado",
        "Casos fora do ajuste, usados em avaliação independente."
      ]
    ],
    [
      "Uma equipe corrige confusões entre protocolos e datas.",
      [
        "Analisa dois falsos positivos e muda a instrução.",
        "dev",
        "Esses erros já orientaram a revisão."
      ],
      [
        "Mede a versão congelada em registros nunca examinados.",
        "teste",
        "A medição usa registros mantidos fora do ajuste."
      ]
    ],
    [
      "Duas versões resumem ofícios. Separe os documentos pelo papel efetivo no experimento.",
      [
        "Registro inicialmente reservado cuja resposta levou a mudar um exemplo.",
        "dev",
        "Ao orientar a mudança, esse registro passou a integrar o desenvolvimento."
      ],
      [
        "Amostra lacrada de ofícios reais, aberta após fixar versão e critérios.",
        "teste",
        "A separação permite medir em casos alheios ao ajuste."
      ],
      [
        "Ofícios escolhidos para investigar omissões recorrentes.",
        "dev",
        "O diagnóstico direciona a próxima versão."
      ]
    ]
  ]
];

export const ti51Practices = casos.map(([titulo, objetivo, mecanica, destinos, exemplo, desafio], n) => oficina({
  id: 'r' + (n + 1), titulo, objetivo, mecanica, destinos, exemplo, desafio, fonte,
}));


import { criarAtividades, criarValidador } from './kit-practice-engine.js';
import mapa from '../../data/kits/ti/ti-5-1/mapa.json' with { type: 'json' };
import cartoes from '../../data/kits/ti/ti-5-1/cartoes.json' with { type: 'json' };
for (const p of ti51Practices) {
  p.cartoes = cartoes.filter(c => c.no === p.nodeId || c.no.startsWith(p.nodeId + '.')).map(c => c.id);
  for (const modelo of [p.exemplo.modelo, p.treino]) {
    for (const item of modelo.itens) item.cartao = p.cartoes[0];
  }
}
export const ti51Activities = () => criarAtividades({practices:ti51Practices,topicId:'ti-5-1',subjectId:'ti',kitTitulo:'Engenharia de prompts'});
export const recommendTi51Practice = criarValidador({topicId:'ti-5-1',subjectId:'ti',mapa,cartoes,prefixosFonte:['OpenAI'],rotulo:'Engenharia de prompts'});
