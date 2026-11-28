import mapa from '../../src/data/kits/da-10-1/mapa.json' with { type: 'json' };
import itens from '../../src/data/kits/da-10-1/itens.json' with { type: 'json' };
import cartoes from '../../src/data/kits/da-10-1/cartoes.json' with { type: 'json' };

export const comparacao = 'kit-20261121t103807-2845-r5.2';
export const instrucao = 'r7.7';
export const rotas = [
  { id: 'r6', pergunta: 'A competição é inviável?', artigo: 74, casos: ['r6.1', 'r6.2', 'r6.3', 'r6.4', 'r6.5'] },
  { id: 'r7', pergunta: 'Há hipótese legal de dispensa?', artigo: 75, casos: ['r7.1', 'r7.2', 'r7.3', 'r7.4', 'r7.5'] },
  { id: instrucao, pergunta: 'Como instruir a contratação direta?', artigo: 72, casos: [] },
];

const lei = 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm';
const atualizacao = ['Decreto 12.807/2025 · valores de 2026', 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12807.htm'];
const stf = ['STF · ADI 6890', 'https://noticias.stf.jus.br/postsnoticias/empresas-contratadas-sem-licitacao-em-casos-emergenciais-so-podem-ser-recontratadas-dentro-de-um-ano-decide-stf/'];

const fichas = {
  [comparacao]: ['Arts. 72, 74 e 75',
    'Primeiro, identifique o fundamento. A inexigibilidade depende de competição inviável. A dispensa depende de uma hipótese legal que se aplique aos fatos. Toda contratação direta exige a instrução do art. 72.',
    [], ['da101-c10']],
  r6: ['Art. 74, caput',
    'A demonstração de inviabilidade de competição sustenta a inexigibilidade. Os incisos apresentam hipóteses expressas, sem esgotar as situações que podem satisfazer o caput.',
    ['da101-18'], ['da101-c11-a']],
  'r6.1': ['Art. 74, I e § 1º',
    'Comprove que o objeto só pode ser fornecido por produtor, empresa ou representante comercial exclusivo. Use prova idônea, como declaração do fabricante ou contrato de exclusividade. Preferência por marca não basta.',
    ['da101-50']],
  'r6.2': ['Art. 74, II e § 2º',
    'Verifique a consagração pela crítica especializada ou pela opinião pública. Se houver empresário intermediário, a representação exclusiva deve ser permanente e contínua no País ou em determinado Estado. Uma carta restrita ao evento ou local não basta.',
    ['da101-20']],
  'r6.3': ['Art. 74, III e §§ 3º e 4º',
    'Verifique o serviço técnico predominantemente intelectual previsto no inciso, a notória especialização ligada ao objeto e a inviabilidade de competição. A hipótese exclui publicidade e divulgação. A execução deve preservar os profissionais que fundamentaram a inexigibilidade.',
    ['da101-19'], ['da101-c12']],
  'r6.4': ['Art. 74, IV',
    'O dispositivo alcança objetos que possam ou devam ser contratados por credenciamento. A presença de vários prestadores aptos não muda esse fundamento legal.',
    ['da101-51']],
  'r6.5': ['Art. 74, V e § 5º',
    'Instalações e localização devem tornar necessária a escolha. Avalie o imóvel, certifique a inexistência de imóvel público vago e adequado e justifique a singularidade e a vantagem.',
    ['da101-52']],
  r7: ['Art. 75, caput',
    'Aplique o inciso específico à situação demonstrada. A existência de mercado, por si só, não afasta a dispensa. Os casos abaixo seguem os nós de contratação direta selecionados no mapa.',
    ['da101-21'], ['da101-c11-b']],
  'r7.1': ['Art. 75, I e II e §§ 1º e 7º',
    'Em 2026, os valores devem ser inferiores a R$ 130.984,20 para obras, serviços de engenharia ou manutenção de veículos automotores, e a R$ 65.492,11 para compras e outros serviços. Na aferição, observe os somatórios do exercício, da unidade gestora e de objetos de mesma natureza. Confira a exceção do § 7º para pequena manutenção de veículos próprios.',
    [], ['da101-c13'], [atualizacao]],
  'r7.2': ['Art. 75, § 3º',
    'Nas dispensas dos incisos I e II, o aviso prévio em sítio eletrônico oficial é preferencial. Quando adotado nos termos do dispositivo, fica disponível por pelo menos três dias úteis para receber propostas adicionais.',
    ['da101-54']],
  'r7.3': ['Art. 75, III, a e b',
    'A licitação deve ter ocorrido há menos de um ano, com manutenção das condições do edital. Confira se faltaram interessados ou propostas válidas, ou se os preços apresentados se enquadram na alínea b.',
    ['da101-23'], ['da101-c15']],
  'r7.4': ['Art. 75, VIII e § 6º',
    'Demonstre urgência e limite o objeto à resposta necessária. Conte o prazo de um ano a partir da ocorrência para as parcelas de obras ou serviços. O STF delimitou a vedação à recontratação na mesma situação ao que exceder um ano. A empresa pode participar de licitação substitutiva. Na continuidade de serviço público, observe os preços de mercado e tome providências para concluir o certame.',
    ['da101-22'], [], [stf]],
  'r7.5': ['Art. 75, VII',
    'Documente a hipótese legal específica, como guerra, estado de defesa, estado de sítio, intervenção federal ou grave perturbação da ordem. O inciso de emergência tem requisitos próprios.',
    ['da101-55']],
  [instrucao]: ['Art. 72, I a VIII e parágrafo único',
    'Formalize a demanda e reúna os documentos técnicos e pareceres cabíveis. Estime a despesa, comprove a compatibilidade orçamentária e a habilitação mínima. Registre a razão da escolha, justifique o preço e obtenha a autorização competente. Divulgue o ato autorizador ou o extrato em sítio eletrônico oficial.',
    ['da101-56']],
};

const originais = new Map(mapa.ramos.flatMap(ramo => [ramo, ...(ramo.f ?? [])]).map(no => [no.id, no]));

function selecionar(registros, ids) {
  return ids.map(id => {
    const registro = registros.find(candidato => candidato.id === id);
    if (!registro || registro.arquivadoPorDivisao) throw new Error('Material inexistente ou arquivado: ' + id);
    return registro;
  });
}

export function materialDoNo(id) {
  const no = originais.get(id);
  const ficha = fichas[id];
  if (!no || !ficha) return null;
  const [dispositivo, explicacao, idsItens = [], idsCartoes = [], materiais = []] = ficha;
  const artigo = dispositivo.match(/\d+/)[0];
  return {
    id,
    titulo: no.t,
    dispositivo,
    explicacao,
    fontes: [['Lei 14.133/2021 · texto consolidado', lei + '#art' + artigo], ...materiais],
    itens: selecionar(itens, idsItens),
    cartoes: selecionar(cartoes, idsCartoes),
  };
}
