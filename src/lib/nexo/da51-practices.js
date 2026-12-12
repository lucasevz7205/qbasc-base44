import { criarAtividades } from './kit-practice-engine.js';
import { recomendarParecer } from './da-parecer.js';

const topicId = 'da-5-1';
export const da51Practices = [
  {
    "nodeId": "r1",
    "title": "Poder discricionário",
    "subnode": "r1.1",
    "cartoes": [
      "da-5-1-astra-c-r1.1"
    ],
    "source": "Lei 9.784/1999, art. 2º, parágrafo único, VI",
    "law": "processo",
    "exemplo": {
      "caso": "A lei admite escalonar vistorias. A direção começa pela ala com maior risco de incêndio.",
      "trecho": "maior risco de incêndio",
      "resumo": "A prioridade atende ao risco documentado dentro da margem legal."
    },
    "treino": {
      "caso": "A norma autoriza definir a frequência das vistorias segundo o risco. A chefia determina visitas semanais à ala com infiltração ativa e registra o risco de desabamento.",
      "campos": [
        {
          "label": "Frequência adotada",
          "trecho": "visitas semanais"
        },
        {
          "label": "Fato técnico que sustenta a escolha",
          "trecho": "risco de desabamento"
        }
      ],
      "feedback": "A frequência é a decisão. O risco documentado permite controlar a adequação da escolha."
    }
  },
  {
    "nodeId": "r2",
    "title": "Poder hierárquico",
    "subnode": "r2.1",
    "cartoes": [
      "da-5-1-astra-c-r2.1"
    ],
    "source": "Lei 9.784/1999, art. 15",
    "law": "processo",
    "exemplo": {
      "caso": "Durante uma enchente, a autoridade superior avoca temporariamente decisão de órgão subordinado e fundamenta a excepcionalidade.",
      "trecho": "temporariamente",
      "resumo": "A duração limitada integra os requisitos da avocação excepcional."
    },
    "treino": {
      "caso": "O diretor chama a si por cinco dias decisão não exclusiva da seção subordinada. A motivação registra a interdição emergencial da sede da seção.",
      "campos": [
        {
          "label": "Duração da avocação",
          "trecho": "cinco dias"
        },
        {
          "label": "Fato excepcional que a justifica",
          "trecho": "interdição emergencial da sede"
        }
      ],
      "feedback": "A duração afasta a transferência permanente. A interdição explica a excepcionalidade da intervenção."
    }
  },
  {
    "nodeId": "r3",
    "title": "Poder disciplinar",
    "subnode": "r3.1",
    "cartoes": [
      "da-5-1-astra-c-r3.1"
    ],
    "source": "Lei 8.112/1990, art. 143",
    "law": "servidor",
    "exemplo": {
      "caso": "A chefia recebe notícia de irregularidade funcional e instaura sindicância, assegurando ampla defesa.",
      "trecho": "instaura sindicância",
      "resumo": "A notícia exige apuração e preservação da defesa do acusado."
    },
    "treino": {
      "caso": "A diretoria toma ciência de possível adulteração de ponto por servidor. Determina a abertura de processo disciplinar e garante acesso aos autos para o exercício da defesa.",
      "campos": [
        {
          "label": "Medida de apuração determinada",
          "trecho": "abertura de processo disciplinar"
        },
        {
          "label": "Providência que viabiliza a defesa",
          "trecho": "acesso aos autos"
        }
      ],
      "feedback": "A instauração apura a conduta. A consulta aos autos permite conhecer e enfrentar os elementos da acusação."
    }
  },
  {
    "nodeId": "r4",
    "title": "Poder regulamentar",
    "subnode": "r4.1",
    "cartoes": [
      "da-5-1-astra-c-r4.1"
    ],
    "source": "Constituição Federal, art. 84, IV",
    "law": "cf",
    "exemplo": {
      "caso": "A lei cria um cadastro. Decreto presidencial disciplina o envio eletrônico dos dados previstos na lei.",
      "trecho": "envio eletrônico",
      "resumo": "A forma de envio concretiza o comando legislativo."
    },
    "treino": {
      "caso": "Uma lei federal exige registro de operadores. Para executá-la, o Presidente edita decreto que define o formato do formulário de registro e alega poder criar uma multa sem previsão legal.",
      "campos": [
        {
          "label": "Detalhe de execução do registro",
          "trecho": "formato do formulário"
        },
        {
          "label": "Inovação sancionatória pretendida",
          "trecho": "multa sem previsão legal"
        }
      ],
      "feedback": "O formulário executa a lei. O decreto de execução não pode criar por si a multa."
    }
  },
  {
    "nodeId": "r5",
    "title": "Poder de polícia",
    "subnode": "r5.1",
    "cartoes": [
      "da-5-1-astra-c-r5.1"
    ],
    "source": "Código Tributário Nacional, art. 78",
    "law": "ctn",
    "exemplo": {
      "caso": "Fiscalização sanitária restringe a venda de lote contaminado para proteger a saúde coletiva.",
      "trecho": "lote contaminado",
      "resumo": "O risco do produto fundamenta a restrição sobre atividade particular."
    },
    "treino": {
      "caso": "No exercício da competência sanitária prevista em lei, a vigilância suspende a venda de um lote. O laudo identifica contaminação bacteriana nas amostras da mercadoria.",
      "campos": [
        {
          "label": "Atividade privada que sofre a restrição",
          "trecho": "venda de um lote"
        },
        {
          "label": "Achado técnico que motiva a intervenção",
          "trecho": "contaminação bacteriana"
        }
      ],
      "feedback": "A venda é a atividade restringida. A contaminação documenta o interesse sanitário protegido."
    }
  }
];
export const da51Activities = () => criarAtividades({
  practices: da51Practices, topicId, subjectId: 'da', kitTitulo: 'Poderes administrativos',
});
export const recommendDa51Practice = activity => recomendarParecer(activity, topicId, da51Practices);
