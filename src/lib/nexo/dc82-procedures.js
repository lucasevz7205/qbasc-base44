import { DC_8_2_REVISAO } from '../kits/dc-8-2.js';

import { DC82_TOPIC } from './visual-revision-topics.js';

export { DC82_TOPIC };
export const DC82_SOURCE = 'https://www.congressonacional.leg.br/documents/59501/95383161/Regimento.pdf/933b504d-a653-4df5-9329-d4f38c42f64f';

const messageLimit = 48;
const kit = { titulo: 'DC 8.2 · Sessões solenes e matérias legislativas' };
const map = DC_8_2_REVISAO[0].mapa;
const step = (id, label, article, resolve, controls = []) => ({ id, label, article, resolve, controls });
const toggle = (id, label) => ({ id, label, kind: 'toggle' });
const number = (id, label, max, unit, limit) => ({ id, label, max, unit, limit, kind: 'number' });
const result = (label, detail, tone = 'active') => ({ label, detail, tone });
const fixed = (label, detail) => () => result(label, detail);

const archive = [
  ['72–84', 'PEC', 'Revogados', 'As etapas antigas dos arts. 72 a 84 não entram no percurso. O art. 85, caput, conserva a promulgação.'],
  ['85', 'PEC', 'Vigência parcial', 'O caput disciplina a promulgação. O parágrafo único foi revogado.'],
  ['86–88', 'Projeto de iniciativa do Presidente', 'Revogados', 'A Seção II inteira perdeu vigência. O recorte não oferece um rito substituto para esses projetos.'],
  ['89', 'Orçamento', 'Vigente', 'O recebimento e a leitura da Mensagem em sessão conjunta têm regra neste artigo.'],
  ['90', 'Orçamento', 'Vigência parcial', 'A Comissão Mista e a colaboração das permanentes continuam no caput e nos §§ 2º a 5º. O § 1º foi revogado.'],
  ['91–92', 'Orçamento', 'Revogados', 'Ambos os artigos estão revogados. O art. 93 seguinte conserva a regra de distribuição em avulsos eletrônicos.'],
  ['93', 'Orçamento', 'Vigente', 'A distribuição em avulsos eletrônicos tem prazo contado da leitura do projeto.'],
  ['94–98', 'Orçamento', 'Revogados', 'O intervalo não cria etapas vigentes. O art. 99 seguinte ainda rege a votação das emendas pendentes.'],
  ['99–100', 'Orçamento', 'Vigentes', 'O art. 99 rege a votação em grupo, ressalvados os destaques. O art. 100 prevê o encaminhamento quando falta parecer no prazo.'],
  ['101', 'Orçamento', 'Revogado', 'A revogação deste artigo não alcança os arts. 102 e 103.'],
  ['102–103', 'Orçamento', 'Vigentes', 'Os dois artigos indicam as normas subsidiárias para o orçamento anual e para projetos de orçamento plurianual de investimentos, respectivamente.'],
].map(([id, area, status, detail]) => ({ id, area, status, detail }));

const procedures = {
  r1: {
    initial: { presencas: 8, convite: false, cerimonia: 'recepcao' },
    steps: [
      step('mesa', 'Compor a Mesa', 'Art. 53, caput', ({ convite }) => result(
        convite ? 'Presidente do STF integra a Mesa' : 'Presidente do STF não integra a Mesa',
        'O Presidente da Câmara integra a Mesa. O ingresso do Presidente do STF depende de convite. Os lugares reservados destinam-se às autoridades especialmente convidadas.'),
      [toggle('convite', 'Presidente do STF recebeu convite')]),
      step('abrir', 'Abrir a sessão', 'Arts. 53, parágrafo único, e 54', () => result(
        'Sem mínimo de presença fixado pelo art. 53', 'Com a Mesa composta, o Presidente abre a sessão e declara sua finalidade. Não há expediente. O número simulado de congressistas não impede a sessão por quórum.'),
      [number('presencas', 'Congressistas presentes no cenário', 80, 'presentes')]),
      step('oradores', 'Passar a palavra', 'Art. 55', ({ cerimonia }) => cerimonia !== 'recepcao'
        ? result('A etapa de oradores é suprimida', 'A inauguração e a posse não têm oradores designados. A eventual palavra ao Presidente da República na posse decorre do art. 66.', 'branch')
        : result('Um Senador e um Deputado', 'As respectivas Casas os designam previamente, de preferência de partidos diferentes.'),
      [{ id: 'cerimonia', label: 'Cerimônia prevista', kind: 'situation', options: [
        ['recepcao', 'Recepção a Chefe de Estado'], ['inauguracao', 'Inauguração da sessão legislativa'],
        ['posse', 'Posse do Presidente e do Vice-Presidente'],
      ] }]),
      step('ordem', 'Conduzir a solenidade', 'Art. 56', fixed('Questão de ordem não é admitida', 'Essa vedação vale durante a sessão solene.')),
    ],
  },
  r2: {
    initial: { assiste: false },
    steps: [
      step('anuncio', 'Anunciar o enviado', 'Art. 57, caput', fixed('Mensagem chega à Mesa', 'Após a abertura, o Presidente proclama a inauguração e anuncia o enviado. Os diretores das duas Secretarias o conduzem à Mesa sem atravessar o plenário.')),
      step('diligencia', 'Encaminhar o enviado', 'Art. 57, parágrafo único', ({ assiste }) => assiste
        ? result('Porta → lugar reservado', 'Após a entrega, os diretores acompanham o enviado até a porta e, se ele quiser assistir, conduzem-no ao lugar previamente reservado.', 'branch')
        : result('Porta → saída', 'Entregue a Mensagem, o enviado se retira acompanhado até a porta pelos diretores.'),
      [toggle('assiste', 'O enviado quer assistir à sessão')]),
      step('leitura', 'Ler a Mensagem', 'Art. 58', fixed('Leitura pelo 1º Secretário', 'O Presidente manda ler a Mensagem e distribuir exemplares impressos aos congressistas, se houver.')),
      step('fim', 'Encerrar', 'Arts. 55, parágrafo único, e 59', fixed('Fim da sessão após a leitura', 'A inauguração não tem oradores. Concluída a leitura da Mensagem, a sessão se encerra.')),
    ],
  },
  r3: {
    initial: { palavra: false },
    steps: [
      step('receber', 'Receber os eleitos', 'Art. 60', fixed('5 Senadores + 5 Deputados', 'A comissão recebe os eleitos na entrada principal, conduz ambos ao Salão de Honra e, em seguida, a sessão é suspensa.')),
      step('mesa', 'Reabrir e conduzir à Mesa', 'Art. 61', fixed('Presidente à direita, Vice à esquerda', 'A mesma comissão conduz os eleitos ao plenário. As posições são relativas ao Presidente da Mesa. Espectadores e membros da Mesa ficam de pé.')),
      step('posse', 'Prestar os compromissos', 'Arts. 62 a 64', fixed('Primeiro o Presidente, depois o Vice', 'Cada compromisso antecede a respectiva proclamação de posse. Os presentes ficam de pé no ato. O compromisso do Presidente remete ao art. 78 da Constituição.')),
      step('termo', 'Ler e assinar o termo', 'Art. 65', fixed('1º Secretário lê o termo', 'Depois dos compromissos, o 1º Secretário lê o termo. Os empossados e os integrantes da Mesa o assinam.')),
      step('palavra', 'Palavra após a posse', 'Arts. 55, parágrafo único, e 66', ({ palavra }) => palavra
        ? result('Presidente dirige-se ao Congresso e à Nação', 'A palavra foi concedida ao Presidente empossado. Essa faculdade é distinta dos oradores designados, ausentes na posse.', 'branch')
        : result('A solenidade segue para o encerramento', 'A fala do Presidente empossado depende da concessão. A posse não tem oradores designados.'),
      [toggle('palavra', 'Foi concedida a palavra ao Presidente empossado')]),
      step('fim', 'Encerrar', 'Art. 67', fixed('A comissão conduz os empossados', 'A comissão de recepção acompanha Presidente e Vice até o local previamente designado.')),
    ],
  },
  r4: {
    initial: { visitante: false },
    steps: [
      step('receber', 'Receber o visitante', 'Art. 68', fixed('3 Senadores + 3 Deputados', 'A comissão recebe o visitante na entrada principal e o leva ao Salão de Honra. A sessão é suspensa em seguida.')),
      step('mesa', 'Reabrir e compor a Mesa', 'Art. 69, caput e § 1º', fixed('Visitante à direita do Presidente', 'A mesma comissão o introduz no plenário. Os presentes ficam de pé, com a exceção do Presidente prevista no § 1º.')),
      step('oradores', 'Passar a palavra', 'Arts. 55, caput, e 69, § 2º', fixed('Os oradores falam primeiro', 'Usam a palavra um Senador e um Deputado previamente designados pelas respectivas Casas.')),
      step('visitante', 'Verificar a fala do visitante', 'Art. 70', ({ visitante }) => visitante
        ? result('Visitante fala depois dos oradores', 'A vontade de falar acrescenta uma etapa depois dos oradores. A ordem entre as falas se mantém.', 'branch')
        : result('Prossegue para o encerramento', 'A fala do visitante é facultativa. Sua ausência não elimina a etapa anterior dos oradores.'),
      [toggle('visitante', 'O visitante quer usar a palavra')]),
      step('fim', 'Encerrar', 'Art. 71', fixed('A comissão acompanha o visitante', 'O visitante é levado ao lugar previamente designado. A sessão se encerra.')),
    ],
  },
  r5: {
    initial: { dispositivo: 'arts-72-84', segundoTurno: false },
    steps: [
      step('vigencia', 'Delimitar os arts. 72 a 85', 'Arts. 72 a 85', ({ dispositivo }) => {
        if (dispositivo === 'art-85-caput') return result('O caput do art. 85 está vigente', 'O caput rege a promulgação depois da aprovação em segundo turno. A tramitação constitucional da PEC é tratada pelo art. 60 da Constituição.');
        if (dispositivo === 'art-85-paragrafo') return result('O parágrafo único do art. 85 está revogado', 'A revogação do parágrafo único não alcança o caput, que conserva a regra da promulgação.', 'blocked');
        return result('Os arts. 72 a 84 estão revogados', 'Esses artigos não fornecem etapas vigentes para a tramitação. O art. 85, caput, regula a promulgação.', 'blocked');
      }, [{ id: 'dispositivo', label: 'Dispositivo do recorte', kind: 'situation', options: [
        ['arts-72-84', 'Arts. 72 a 84'],
        ['art-85-caput', 'Art. 85, caput'],
        ['art-85-paragrafo', 'Art. 85, parágrafo único'],
      ] }]),
      step('segundo-turno', 'Verificar a aprovação', 'Art. 85, caput', ({ segundoTurno }) => segundoTurno
        ? result('A promulgação está habilitada', 'O cenário já tem aprovação em segundo turno. O art. 85 passa a reger o ato seguinte.')
        : result('A promulgação ainda está bloqueada', 'A aprovação em segundo turno é a condição do art. 85. Os arts. 72 a 84 não fornecem um procedimento vigente para essa fase.', 'blocked'),
      [toggle('segundoTurno', 'A PEC foi aprovada em segundo turno')]),
      step('promulgar', 'Promulgar a emenda', 'Art. 85, caput e parágrafo único', ({ segundoTurno }) => segundoTurno
        ? result('Mesas da Câmara e do Senado promulgam', 'A promulgação ocorre em sessão conjunta solene e a emenda recebe o número de ordem. O parágrafo único do art. 85 está revogado.')
        : result('Aguardando a aprovação em segundo turno', 'Para liberar esta etapa, altere a condição na verificação de aprovação.', 'blocked')),
    ],
  },
  r6: {
    archive: archive.filter(entry => ['85', '86–88', '89'].includes(entry.id)),
    initialEntry: '86–88',
    instruction: 'Percorra o limite entre as seções. Ao entrar nos arts. 86 a 88, veja por que essa trilha termina.',
  },
  r7: {
    initial: { horas: 30, suplente: false, reuniao: false, votoContrario: false, eleicao: false, destaque: false, parecer: true },
    steps: [
      step('mensagem', 'Receber e ler a Mensagem', 'Art. 89', ({ horas }) => horas <= messageLimit
        ? result('Sessão dentro das 48 horas', 'O relógio começa na entrega da Mensagem ao Presidente do Senado. A leitura ocorre em sessão conjunta convocada para esse fim.')
        : result('Sessão fora do prazo do art. 89', 'O limite é de 48 horas da entrega. O artigo deste recorte não define uma consequência automática para o atraso.', 'blocked'),
      [number('horas', 'Horas desde a entrega até a sessão', 72, 'h', messageLimit)]),
      step('avulsos', 'Distribuir os avulsos', 'Art. 93', fixed('Até 5 dias após a leitura', 'A leitura do projeto aciona este prazo próprio. A distribuição é feita em avulsos eletrônicos.')),
      step('comissao', 'Trabalhar na Comissão Mista', 'Art. 90, caput e §§ 1º e 2º', ({ suplente }) => result(
        suplente ? 'O suplente pode participar' : 'O titular participa',
        'O suplente só participa se o titular estiver ausente ou impedido. A Comissão Mista aprecia o projeto com a colaboração das comissões permanentes. O § 1º está revogado.'),
      [toggle('suplente', 'O titular está ausente ou impedido')]),
      step('colaboracao', 'Encaminhar os pareceres', 'Art. 90, § 3º, I a VII', ({ reuniao }) => result(
        reuniao ? 'A reunião conjunta pode gerar parecer único' : 'As permanentes colaboram por sua matéria',
        'A permanente solicita o texto, recebe o recorte e o prazo da Mista, prepara o parecer e estudo comparativo e o encaminha como subsídio ao relator. O relator cita expressamente a posição recebida. Em reunião conjunta, a direção é alternada entre os respectivos presidentes. O inciso VII remete a uma resolução revogada. A simulação não atribui prazo numérico a essa remissão.',
        reuniao ? 'branch' : 'active'),
      [toggle('reuniao', 'Competências coincidem e as comissões aprovaram reunir-se')]),
      step('deliberacao', 'Deliberar na Comissão', 'Art. 90, §§ 4º e 5º', ({ votoContrario, eleicao }) => {
        if (eleicao) return result('Aplica-se a exceção da eleição', 'Na eleição de Presidente e Vice-Presidente da Comissão, não se aplicam a ordem e a regra de rejeição do § 4º.', 'branch');
        if (votoContrario) return result('Matéria rejeitada', 'A maioria contrária dos representantes de uma das Casas basta para acionar a rejeição. A deliberação começa pela representação da Câmara.', 'blocked');
        return result('A regra de rejeição do § 4º ainda não foi acionada', 'Na deliberação da matéria, começam os representantes da Câmara. A ausência de maioria contrária não confirma, por si só, a aprovação.');
      }, [toggle('votoContrario', 'Maioria contrária em uma das Casas'), toggle('eleicao', 'É eleição da Presidência e Vice-Presidência da Comissão')]),
      step('parecer', 'Verificar a entrega do parecer', 'Art. 100', ({ parecer }) => parecer
        ? result('A contingência do parecer oral não foi acionada', 'O parecer foi apresentado no prazo fixado. O caso excepcional do art. 100 pressupõe que a Comissão tenha deixado o prazo passar.')
        : result('Publicação das emendas → sessão conjunta → parecer oral', 'Após a publicação das emendas, o Presidente do Senado convoca a sessão conjunta e nela designa relator, que profere parecer oral. O art. 100 não quantifica o prazo fixado.', 'branch'),
      [toggle('parecer', 'A Comissão apresentou o parecer no prazo fixado')]),
      step('emendas', 'Votar as emendas pendentes', 'Art. 99', ({ destaque }) => destaque
        ? result('Emenda destacada segue fora dos grupos', 'Em plenário, as demais emendas pendentes permanecem agrupadas conforme o parecer favorável ou contrário.', 'branch')
        : result('Emendas pendentes seguem em dois grupos', 'O sentido do parecer separa os grupos favorável e contrário, ressalvados eventuais destaques.'),
      [toggle('destaque', 'A emenda em exame tem destaque')]),
      step('apoio', 'Consultar as regras subsidiárias', 'Arts. 102 e 103', fixed('A aplicação subsidiária é “no que couber”', 'Para o orçamento anual, valem também as normas regimentais dos demais projetos de lei. Para o orçamento plurianual de investimentos, o art. 103 remete à própria Seção III.')),
    ],
  },
  r8: {
    archive,
    initialEntry: '85',
    instruction: 'Abra um artigo ou intervalo para ver onde a revogação corta o percurso e quais disposições vizinhas continuam aplicáveis.',
  },
};

export const DC82_ACTIVITIES = map.ramos.map(branch => {
  const nodeId = branch.t.split(' · ')[0].toLowerCase();
  const label = branch.t.replace(/^R[1-8] · /, '').replace(/^Cap\. I{2,3}, Seção [IV]+: /, '');
  return {
    subjectId: 'dc', topicId: DC82_TOPIC, nodeId, label,
    mapLabel: branch.t,
    items: [],
    revision: {
      kit,
      lesson: { titulo: label, referencia: branch.src },
      dc82Procedure: procedures[nodeId],
    },
  };
});

const cleanHeading = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const articleRange = value => cleanHeading(value).match(/\barts?\.?\s*(\d+)\s*(?:a|[-–—])\s*(\d+)/)?.slice(1).join('-');
const topicHeading = value => cleanHeading(value)
  .replace(/^r[1-8]\s*[·.:–—-]\s*/, '')
  .replace(/^cap\.\s*i{2,3}\s*,\s*secao\s+[iv]+\s*[:–—-]\s*/, '')
  .replace(/\barts?\.?\s*\d+\s*(?:a|[-–—])\s*\d+/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

export function dc82Orientation(data, activity) {
  if (!activity || activity.subjectId !== 'dc' || activity.topicId !== DC82_TOPIC) return null;
  const expectedRange = articleRange(activity.mapLabel);
  const expectedHeading = topicHeading(activity.mapLabel);
  const matches = (data.mindMaps ?? []).flatMap(entry => {
    if (entry.subjectId !== 'dc' || entry.topicId !== DC82_TOPIC) return [];
    const root = entry.nodes.find(node => node.id === entry.id && !node.parent);
    if (!root) return [];
    return entry.nodes.filter(node => {
      if (node.parent !== root.id) return false;
      const raw = cleanHeading(data.concepts?.[node.id]?.nexo?.rawId || node.label)
        .match(/^(?:(?:dc82|dc-8-2)[-:_])?(r[1-8])(?:$|\s*[·.:–—-])/)?.[1];
      const range = articleRange(node.label);
      if ((raw && raw !== activity.nodeId) || (range && expectedRange && range !== expectedRange)) return false;
      return raw === activity.nodeId || topicHeading(node.label) === expectedHeading;
    }).map(node => ({ nucleus: root.label, topic: node.label }));
  });
  return matches.length === 1 ? matches[0] : null;
}

export function recommendDc82Procedure(data, subjects, activity) {
  const available = activity.subjectId === 'dc' && activity.topicId === DC82_TOPIC &&
    subjects.some(subject => subject.id === 'dc' && subject.topics.some(topic => topic.id === DC82_TOPIC));
  if (!available) return { status: 'review', reason: 'DC 8.2 não está disponível no edital desta conta.' };
  const orientation = dc82Orientation(data, activity);
  const reason = orientation ? undefined : 'Percurso do kit de DC 8.2, com base no RCCN. O vínculo com o mapa desta conta não foi confirmado.';
  return { model: { title: activity.label }, orientation, reason };
}
