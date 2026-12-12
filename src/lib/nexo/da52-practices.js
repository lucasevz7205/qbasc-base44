import { criarAtividades } from './kit-practice-engine.js';
import { recomendarParecer } from './da-parecer.js';

const topicId = 'da-5-2';
export const da52Practices = [
  {
    "nodeId": "r1",
    "title": "Uso regular do poder",
    "subnode": "r1.1",
    "cartoes": [
      "da-5-2-c01"
    ],
    "source": "Lei 9.784/1999, art. 2º, parágrafo único, VI",
    "law": "processo",
    "exemplo": {
      "caso": "Após laudo de risco em uma sala, a autoridade isola somente a sala atingida.",
      "trecho": "somente a sala atingida",
      "resumo": "O alcance da medida acompanha o risco constatado."
    },
    "treino": {
      "caso": "Um laudo localiza risco de queda na marquise leste. Com base na competência legal, a autoridade limita o isolamento à calçada sob a marquise.",
      "campos": [
        {
          "label": "Local onde surgiu o risco",
          "trecho": "marquise leste"
        },
        {
          "label": "Extensão concreta da medida",
          "trecho": "calçada sob a marquise"
        }
      ],
      "feedback": "O laudo delimita a área de risco. A barreira alcança apenas a zona exposta."
    }
  },
  {
    "nodeId": "r2",
    "title": "Abuso de poder: o gênero",
    "subnode": "r2.2",
    "cartoes": [
      "da-5-2-c04"
    ],
    "source": "Lei 4.717/1965, art. 2º, parágrafo único, a e e",
    "law": "acao",
    "exemplo": {
      "caso": "A chefia competente usa a escala para retaliar um depoente. A retaliação revela desvio de finalidade.",
      "trecho": "retaliar um depoente",
      "resumo": "A atribuição formal da chefia coexiste com um objetivo alheio à lei."
    },
    "treino": {
      "caso": "Dois expedientes são revisados. No primeiro, um auxiliar sem delegação assina matéria privativa do diretor. No segundo, o chefe competente declara agir para favorecer seu irmão.",
      "campos": [
        {
          "label": "Trecho que identifica o limite de competência violado",
          "trecho": "matéria privativa do diretor"
        },
        {
          "label": "Trecho que identifica a finalidade particular",
          "trecho": "favorecer seu irmão"
        }
      ],
      "feedback": "A reserva ao diretor delimita quem pode agir. O favorecimento revela para que o segundo agente agiu."
    }
  },
  {
    "nodeId": "r3",
    "title": "Excesso de poder",
    "subnode": "r3.1.1",
    "cartoes": [
      "da-5-2-c06"
    ],
    "source": "Lei 4.717/1965, art. 2º, parágrafo único, a",
    "law": "acao",
    "exemplo": {
      "caso": "A norma atribui ao colegiado a decisão final. Um relator decide sozinho, sem autorização.",
      "trecho": "decide sozinho",
      "resumo": "A decisão ultrapassa a competência individual do relator."
    },
    "treino": {
      "caso": "A competência exclusiva para cancelar o cadastro cabe à diretoria colegiada. Em decisão individual, a coordenadora de arquivo cancela o cadastro.",
      "campos": [
        {
          "label": "Titular legal da decisão",
          "trecho": "diretoria colegiada"
        },
        {
          "label": "Agente que praticou o ato",
          "trecho": "coordenadora de arquivo"
        }
      ],
      "feedback": "A divergência entre titular e signatária demonstra o excesso. A competência exclusiva também impede delegação."
    }
  },
  {
    "nodeId": "r4",
    "title": "Desvio de poder",
    "subnode": "r4.1",
    "cartoes": [
      "da-5-2-c10"
    ],
    "source": "Lei 4.717/1965, art. 2º, parágrafo único, e",
    "law": "acao",
    "exemplo": {
      "caso": "A chefia competente muda a lotação para punir denúncia, embora a lei preveja ajuste por necessidade de serviço.",
      "trecho": "punir denúncia",
      "resumo": "O fim efetivo diverge do fim legal da competência."
    },
    "treino": {
      "caso": "A autoridade competente pode remanejar equipes para equilibrar a carga de trabalho. Mensagem interna revela que a medida foi usada para silenciar uma testemunha.",
      "campos": [
        {
          "label": "Fim legal do remanejamento",
          "trecho": "equilibrar a carga de trabalho"
        },
        {
          "label": "Fim efetivamente perseguido",
          "trecho": "silenciar uma testemunha"
        }
      ],
      "feedback": "Comparar as finalidades expõe o desvio mesmo quando o signatário tem competência."
    }
  },
  {
    "nodeId": "r5",
    "title": "Omissão",
    "subnode": "r5.1",
    "cartoes": [
      "da-5-2-c16"
    ],
    "source": "Lei 9.784/1999, arts. 48 e 49",
    "law": "processo",
    "exemplo": {
      "caso": "Concluída a instrução, passam trinta dias sem decisão nem prorrogação expressamente motivada.",
      "trecho": "Concluída a instrução",
      "resumo": "A conclusão inicia o prazo da regra geral federal; a prorrogação requer motivação expressa."
    },
    "treino": {
      "caso": "Aplica-se a regra geral federal. A instrução foi encerrada em agosto. Passados quarenta dias, o processo segue sem decisão e não há prorrogação motivada.",
      "campos": [
        {
          "label": "Evento que iniciou o prazo",
          "trecho": "instrução foi encerrada"
        },
        {
          "label": "Condição ausente para prorrogar o prazo",
          "trecho": "prorrogação motivada"
        }
      ],
      "feedback": "O prazo começa ao fim da instrução. Sem a motivação exigida, a extensão não justifica o atraso."
    }
  },
  {
    "nodeId": "r6",
    "title": "Efeitos e controle",
    "subnode": "r6.3",
    "cartoes": [
      "da-5-2-c22"
    ],
    "source": "Lei 9.784/1999, arts. 53 e 55",
    "law": "processo",
    "exemplo": {
      "caso": "Identificado vício sanável, a Administração verifica se a correção lesaria o interesse público ou terceiros.",
      "trecho": "vício sanável",
      "resumo": "O caráter sanável é indispensável para cogitar convalidação."
    },
    "treino": {
      "caso": "Em processo federal, o parecer reconhece um defeito sanável. Antes de convalidar o ato, documenta ausência de lesão ao interesse público e ausência de prejuízo a terceiros.",
      "campos": [
        {
          "label": "Primeiro interesse protegido",
          "trecho": "interesse público"
        },
        {
          "label": "Pessoas protegidas contra prejuízo",
          "trecho": "terceiros"
        }
      ],
      "feedback": "O defeito deve ser sanável e a convalidação exige as duas salvaguardas."
    }
  },
  {
    "nodeId": "r7",
    "title": "Lei 13.869/2019",
    "subnode": "r7.2",
    "cartoes": [
      "da-5-2-c26"
    ],
    "source": "Lei 13.869/2019, art. 1º, §§ 1º e 2º",
    "law": "abuso",
    "exemplo": {
      "caso": "A autoridade e o revisor divergem na leitura do laudo. A divergência, por si, não configura abuso de autoridade.",
      "trecho": "divergem na leitura do laudo",
      "resumo": "A divergência na avaliação da prova é expressamente ressalvada."
    },
    "treino": {
      "caso": "Em dois autos há situações distintas. No primeiro, peritos divergem na avaliação da prova. No segundo, uma mensagem indica que o agente agiu para prejudicar a denunciante.",
      "campos": [
        {
          "label": "Circunstância que por si só não configura abuso",
          "trecho": "divergem na avaliação da prova"
        },
        {
          "label": "Indício da finalidade específica que ainda requer exame do tipo penal",
          "trecho": "prejudicar a denunciante"
        }
      ],
      "feedback": "Divergência probatória isolada é insuficiente. A finalidade específica deve acompanhar uma conduta tipificada."
    }
  }
];
export const da52Activities = () => criarAtividades({
  practices: da52Practices, topicId, subjectId: 'da', kitTitulo: 'Uso e abuso do poder',
});
export const recommendDa52Practice = activity => recomendarParecer(activity, topicId, da52Practices);
