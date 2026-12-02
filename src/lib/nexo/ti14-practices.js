// Práticas visuais NEXO do TI 1.4 (OneDrive). Cada Tópico direto do Núcleo tem uma prática:
// exploração com exemplo resolvido, treino com caso inédito e correção por decisão.
// O gabarito é uma decisão sobre a matéria, não o uso dos controles. Cada prática cita
// cartões do kit canônico; o validador recusa a prática se uma citação não existir.
import ti14Mapa from '../../data/kits/ti/ti-1-4/mapa.json' with { type: 'json' };
import ti14Cartoes from '../../data/kits/ti/ti-1-4/cartoes.json' with { type: 'json' };

export const TI14_TOPIC_ID = 'ti-1-4';
export const TI14_KIT_ID = 'kit-arr-ti-1-msoffice-365-word-excel-powerpoint-e-one-2026-12-01-2';
export const TI14_SOURCE_FILE = 'OneDrive - Referências oficiais Microsoft 365.md';

const node = key => `${TI14_KIT_ID}-${key}`;

// ---------- Modelos físicos do instrumento (pura, sem interface) ----------

export const LINK_PEOPLE = Object.freeze([
  { id: 'consultora-1', nome: 'Consultora 1', externa: true, listada: true },
  { id: 'consultor-2', nome: 'Consultor 2', externa: true, listada: true },
  { id: 'consultor-3', nome: 'Consultor 3', externa: true, listada: true },
  { id: 'colega', nome: 'Colega da organização', externa: false, listada: false },
  { id: 'terceiro', nome: 'Pessoa com o endereço', externa: true, listada: false },
]);

// Escopo define quem pode usar o link; permissão define o que essa pessoa pode fazer.
export function acessoDoLink({ escopo, permissao }) {
  return LINK_PEOPLE.map(pessoa => {
    const abre = escopo === 'especificas' ? pessoa.listada
      : escopo === 'organizacao' ? !pessoa.externa
        : true;
    return { id: pessoa.id, nome: pessoa.nome, abre, edita: abre && permissao === 'editar' };
  });
}

// Um arquivo "sempre no dispositivo" abre sem rede e ocupa espaço local.
export const arquivoAbreSemRede = estado => estado === 'sempre';
export const arquivoOcupaEspaco = estado => estado === 'sempre';

// Efeito de cada ação sobre um arquivo sincronizado.
export function efeitoDaAcao(acao) {
  if (acao === 'liberar') return { local: false, nuvem: true };
  if (acao === 'excluir') return { local: false, nuvem: false };
  return { local: true, nuvem: true };
}

// ---------- Correção ----------

// Compara decisões com o gabarito. `answers` é um objeto {id: valor}.
export function gradeDecisions(decisions, answers) {
  const items = decisions.map(decision => {
    const chosen = answers?.[decision.id];
    const option = decision.options.find(o => o.value === chosen);
    const expected = decision.options.find(o => o.value === decision.expected);
    const ok = chosen === decision.expected;
    return {
      id: decision.id,
      ok,
      chosenLabel: option?.label ?? null,
      chosenWhy: option?.why ?? null,
      expectedLabel: expected.label,
      expectedWhy: expected.why,
      situacao: decision.situacao ?? null,
    };
  });
  const correct = items.filter(item => item.ok).length;
  return { total: decisions.length, correct, complete: items.every(item => item.chosenLabel !== null), allCorrect: correct === decisions.length, items };
}

// Compara, posição a posição, a ordem do aluno com a sequência exigida pelo caso.
export function gradeOrder(etapas, ordemCorreta, ordem) {
  const porId = new Map(etapas.map(etapa => [etapa.id, etapa]));
  const items = ordemCorreta.map((idCorreto, p) => {
    const colocada = porId.get(ordem[p]);
    const correta = porId.get(idCorreto);
    return {
      id: idCorreto,
      positionLabel: p + 1,
      ok: ordem[p] === idCorreto,
      chosenLabel: colocada.label,
      chosenWhy: colocada.why,
      expectedLabel: correta.label,
      expectedWhy: correta.why,
      expectedPosition: p + 1,
    };
  });
  return { total: items.length, correct: items.filter(i => i.ok).length, allCorrect: items.every(i => i.ok), items };
}

// ---------- Práticas ----------

const r1 = {
  nodeId: node('r1'),
  title: 'Compartilhamento e permissões',
  mecanica: 'acesso',
  cartoes: ['ti-1-4-c01', 'ti-1-4-c02', 'ti-1-4-c03', 'ti-1-4-c04', 'ti-1-4-c05', 'ti-1-4-c06', 'ti-1-4-c07', 'ti-1-4-c08'],
  exemplo: {
    caso: 'Ana criou um link de planilha em Pessoas específicas para Lia, com permissão de visualizar. Lia encaminhou o endereço a Rui, que trabalha na mesma organização, mas não está na lista.',
    passos: [
      { titulo: 'Escopo', acao: 'Observe o escopo Pessoas específicas.', estado: { escopo: 'especificas', permissao: 'ver' }, efeito: 'Só quem está na lista abre o link. Rui não abre, mesmo sendo da organização.', porque: 'O escopo define quem pode usar o link. O encaminhamento não o amplia.' },
      { titulo: 'Permissão', acao: 'Confira o nível de permissão Visualizar.', estado: { escopo: 'especificas', permissao: 'ver' }, efeito: 'Lia lê a planilha, mas não altera o conteúdo.', porque: 'O nível de permissão define as ações autorizadas. Visualizar não concede edição.' },
      { titulo: 'Edição', acao: 'Troque a permissão para Editar, mantendo o escopo.', estado: { escopo: 'especificas', permissao: 'editar' }, efeito: 'Lia passa a alterar a planilha, e o escopo continua restrito a ela.', porque: 'Escopo e permissão são decisões distintas. Mudar uma não muda a outra.' },
    ],
    resumo: 'Para decidir o acesso, responda duas perguntas: quem pode usar o link (escopo) e o que pode fazer (permissão).',
  },
  treino: {
    caso: 'Uma coordenadora precisa que três consultores externos, sem conta na organização, editem a planilha de orçamento. Os três serão os destinatários indicados. Ninguém mais deve abrir o link, e o acesso não pode ser aberto a quem apenas receber o endereço.',
    decisoes: [
      {
        id: 'escopo', label: 'Escopo do link', expected: 'especificas',
        options: [
          { value: 'especificas', label: 'Pessoas específicas', why: 'Correto: o uso fica limitado aos três consultores indicados. Encaminhar o endereço não amplia o acesso.' },
          { value: 'organizacao', label: 'Pessoas da organização', why: 'Errado: os consultores não têm conta na organização e ficariam sem acesso à planilha.' },
          { value: 'qualquer', label: 'Qualquer pessoa com o link', why: 'Errado: quem recebesse o endereço poderia abrir o orçamento, inclusive fora do grupo.' },
        ],
      },
      {
        id: 'permissao', label: 'Nível de permissão', expected: 'editar',
        options: [
          { value: 'editar', label: 'Editar', why: 'Correto: os consultores precisam alterar a planilha, e isso exige permissão de edição.' },
          { value: 'ver', label: 'Visualizar', why: 'Errado: com visualizar, eles leem o orçamento, mas não conseguem corrigi-lo.' },
        ],
      },
    ],
    consequencia: 'Acesso calculado sobre a configuração escolhida. Só as pessoas que o escopo autoriza aparecem como abertas.',
  },
};

const r2 = {
  nodeId: node('r2'),
  title: 'Arquivos Sob Demanda',
  mecanica: 'arquivos',
  cartoes: ['ti-1-4-c09', 'ti-1-4-c10', 'ti-1-4-c11', 'ti-1-4-c12', 'ti-1-4-c13', 'ti-1-4-c14', 'ti-1-4-c15'],
  exemplo: {
    caso: 'Mariana tem um relatório marcado como Somente online. No trajeto, sem internet, tenta abrir o arquivo e não consegue.',
    passos: [
      { titulo: 'Com rede', acao: 'Abra o arquivo com a rede disponível.', estado: { rede: true, estado: 'online' }, efeito: 'O conteúdo é baixado e o arquivo abre.', porque: 'No modo somente online, o conteúdo precisa vir pela rede para abrir.' },
      { titulo: 'Sem rede', acao: 'Desconecte a rede e tente abrir de novo.', estado: { rede: false, estado: 'online' }, efeito: 'O arquivo não abre, porque nada foi baixado para o dispositivo.', porque: 'Abrir sem conexão depende de os dados estarem no dispositivo.' },
      { titulo: 'Manter no dispositivo', acao: 'Mude o arquivo para Manter sempre no dispositivo.', estado: { rede: false, estado: 'sempre' }, efeito: 'Agora abre sem rede, mas passa a ocupar espaço no computador.', porque: 'A opção guarda os dados localmente. O custo é o espaço usado.' },
    ],
    resumo: 'Abrir sem rede é consequência de o conteúdo estar no dispositivo. O espaço ocupado é o custo dessa escolha.',
  },
  treino: {
    caso: 'Um assessor viaja amanhã para uma reunião sem internet, e o notebook tem pouco espaço livre. Ele precisa de três arquivos: A, o parecer que lerá no trajeto; B, uma tabela de consulta que só usará se houver internet no hotel; C, um anexo de revisão marcada para daqui a duas semanas, com internet disponível.',
    decisoes: [
      {
        id: 'A', label: 'Arquivo A, parecer do trajeto', expected: 'sempre', situacao: 'Lido sem internet',
        options: [
          { value: 'sempre', label: 'Manter sempre no dispositivo', why: 'Correto: é o único estado que mantém o parecer aberto sem rede. O espaço é aceito pela viagem.' },
          { value: 'online', label: 'Somente online', why: 'Errado: sem conexão no trajeto, o parecer não abriria. Esse estado exige rede para obter o conteúdo.' },
        ],
      },
      {
        id: 'B', label: 'Arquivo B, consulta com internet no hotel', expected: 'online', situacao: 'Depende da rede do hotel',
        options: [
          { value: 'online', label: 'Somente online', why: 'Correto: a consulta depende da rede do hotel, e o estado somente online não ocupa espaço do notebook.' },
          { value: 'sempre', label: 'Manter sempre no dispositivo', why: 'Desnecessário: ocuparia espaço escasso por um arquivo que o caso só consulta com internet.' },
        ],
      },
      {
        id: 'C', label: 'Arquivo C, revisão em duas semanas', expected: 'online', situacao: 'Usado com internet, daqui a duas semanas',
        options: [
          { value: 'online', label: 'Somente online', why: 'Correto: a revisão ocorre com internet, e manter o arquivo local só gastaria o espaço que falta.' },
          { value: 'sempre', label: 'Manter sempre no dispositivo', why: 'Errado para este caso: ocupa o espaço do notebook sem benefício antes da revisão.' },
        ],
      },
    ],
  },
};

const r3 = {
  nodeId: node('r3'),
  title: 'Sincronização e espaço local',
  mecanica: 'sincronizacao',
  cartoes: ['ti-1-4-c16', 'ti-1-4-c17', 'ti-1-4-c18', 'ti-1-4-c19', 'ti-1-4-c20'],
  exemplo: {
    caso: 'A pasta Projetos do OneDrive está sincronizada com o computador. O disco está cheio, e há um relatório antigo de 2024 que quase ninguém consulta.',
    passos: [
      { titulo: 'Liberar espaço', acao: 'Use Liberar espaço sobre o relatório de 2024.', estado: { acao: 'liberar' }, efeito: 'A cópia do computador sai, e o disco recupera espaço. O arquivo continua no OneDrive.', porque: 'Liberar espaço atua sobre o armazenamento do dispositivo, não sobre a nuvem.' },
      { titulo: 'Excluir', acao: 'Exclua o mesmo arquivo na pasta sincronizada.', estado: { acao: 'excluir' }, efeito: 'O arquivo sai do computador, e a exclusão pode ser propagada ao OneDrive.', porque: 'Na pasta sincronizada, excluir pode levar a exclusão à nuvem.' },
      { titulo: 'Comparação', acao: 'Compare os dois efeitos sobre o arquivo.', estado: { acao: 'liberar' }, efeito: 'As duas operações liberam o disco. Só a primeira mantém o arquivo disponível para quem usa a nuvem.', porque: 'Confundir as operações pode apagar um documento que outras pessoas ainda consultam.' },
    ],
    resumo: 'Liberar espaço devolve o disco e preserva a nuvem. Excluir na pasta sincronizada pode remover o arquivo dos dois lados.',
  },
  treino: {
    caso: 'Um servidor da equipe de comissões tem a pasta Pareceres sincronizada com o computador. Duas tarefas: A, o notebook está sem espaço, mas o parecer antigo precisa continuar disponível para a equipe na nuvem; B, o rascunho descartado foi substituído por outra versão, e ninguém mais precisa dele.',
    decisoes: [
      {
        id: 'A', label: 'Parecer antigo, espaço sem perder a nuvem', expected: 'liberar', situacao: 'Equipe precisa da nuvem',
        options: [
          { value: 'liberar', label: 'Liberar espaço', why: 'Correto: recupera o espaço local sem apagar o arquivo da nuvem.' },
          { value: 'excluir', label: 'Excluir na pasta sincronizada', why: 'Errado: a exclusão pode ser propagada ao OneDrive e tirar o parecer da equipe.' },
          { value: 'nada', label: 'Não fazer nada', why: 'Insuficiente: o disco continuaria cheio e a necessidade do notebook não seria atendida.' },
        ],
      },
      {
        id: 'B', label: 'Rascunho descartado, sair de vez', expected: 'excluir', situacao: 'Ninguém mais precisa dele',
        options: [
          { value: 'excluir', label: 'Excluir na pasta sincronizada', why: 'Correto: o rascunho deve sair dos dois lados, e a exclusão na pasta sincronizada é o que o remove da nuvem.' },
          { value: 'liberar', label: 'Liberar espaço', why: 'Errado: liberar espaço mantém o arquivo no OneDrive, onde continua disponível.' },
          { value: 'nada', label: 'Não fazer nada', why: 'Insuficiente: o rascunho continuaria ocupando espaço e a nuvem.' },
        ],
      },
    ],
  },
};

const r4 = {
  nodeId: node('r4'),
  title: 'Recuperação de arquivos e versões',
  mecanica: 'associacao',
  cartoes: ['ti-1-4-c21', 'ti-1-4-c22', 'ti-1-4-c23', 'ti-1-4-c24', 'ti-1-4-c25', 'ti-1-4-c26'],
  exemplo: {
    caso: 'Um parecer da pasta Comissões foi sobrescrito ontem por um colega, e o arquivo continua na pasta. Em outro caso, um anexo foi apagado.',
    passos: [
      { titulo: 'Conteúdo substituído', acao: 'O arquivo continua na pasta, mas o texto mudou. Abra Histórico de versões.', estado: { recurso: 'historico' }, efeito: 'A redação anterior aparece na lista e pode ser restaurada.', porque: 'O histórico recupera o conteúdo anterior de um arquivo que continua na pasta.' },
      { titulo: 'Arquivo excluído', acao: 'O anexo foi apagado. Procure-o na Lixeira.', estado: { recurso: 'lixeira' }, efeito: 'Enquanto estiver na Lixeira, o anexo pode ser restaurado.', porque: 'A lixeira recupera arquivos excluídos, enquanto permanecerem disponíveis.' },
      { titulo: 'Prazo', acao: 'Alguém cita um prazo de outra conta. Confira os limites da conta usada.', estado: { recurso: 'limites' }, efeito: 'O prazo aplicável depende da conta usada, e não de um valor universal.', porque: 'Um prazo observado em outro ambiente não vale automaticamente.' },
    ],
    resumo: 'Histórico de versões recupera a redação anterior. A lixeira recupera o arquivo excluído. O prazo depende da conta.',
  },
  treino: {
    caso: 'Três situações chegam à equipe no mesmo dia. Associe cada uma ao recurso que deve ser consultado primeiro.',
    decisoes: [
      {
        id: 'situacao1', label: 'Ofício sobrescrito por um colega', expected: 'historico', situacao: 'O arquivo continua na pasta',
        options: [
          { value: 'historico', label: 'Histórico de versões', why: 'Correto: o arquivo continua na pasta, e o histórico recupera a redação anterior.' },
          { value: 'lixeira', label: 'Lixeira', why: 'Errado: a lixeira trata de arquivos excluídos. Este arquivo não foi apagado.' },
          { value: 'limites', label: 'Limites da conta', why: 'Insuficiente: os limites informam o prazo, mas não restauram a redação anterior.' },
        ],
      },
      {
        id: 'situacao2', label: 'Anexo excluído há alguns dias', expected: 'lixeira', situacao: 'Arquivo apagado, ainda disponível',
        options: [
          { value: 'lixeira', label: 'Lixeira', why: 'Correto: o arquivo excluído pode ser restaurado enquanto estiver disponível na lixeira.' },
          { value: 'historico', label: 'Histórico de versões', why: 'Errado: o histórico recupera conteúdo anterior de um arquivo que continua na pasta, e este foi excluído.' },
          { value: 'limites', label: 'Limites da conta', why: 'Insuficiente: confirma o prazo, mas não recupera o anexo.' },
        ],
      },
      {
        id: 'situacao3', label: 'Prazo visto em outra conta', expected: 'limites', situacao: 'Pergunta se o prazo vale aqui',
        options: [
          { value: 'limites', label: 'Limites da conta', why: 'Correto: o prazo depende da conta usada. Antes de prometer, confira o limite desta conta.' },
          { value: 'lixeira', label: 'Lixeira', why: 'Insuficiente: a lixeira mostra o que está disponível, mas não diz qual prazo se aplica aqui.' },
          { value: 'historico', label: 'Histórico de versões', why: 'Errado: o histórico não define prazo de recuperação de arquivo excluído.' },
        ],
      },
    ],
  },
};

const r5 = {
  nodeId: node('r5'),
  title: 'Coautoria e salvamento',
  mecanica: 'ordem',
  cartoes: ['ti-1-4-c27', 'ti-1-4-c28', 'ti-1-4-c29', 'ti-1-4-c30', 'ti-1-4-c31', 'ti-1-4-c32', 'ti-1-4-c33', 'ti-1-4-c34', 'ti-1-4-c35'],
  exemplo: {
    caso: 'Três colegas precisam editar o mesmo parecer ao mesmo tempo. O arquivo está numa pasta local do computador de uma delas.',
    passos: [
      { titulo: 'Local', acao: 'Salve o arquivo no OneDrive ou no SharePoint.', estado: { etapa: 1 }, efeito: 'O arquivo passa a ter um lugar compartilhado onde a coautoria pode acontecer.', porque: 'A base da edição compartilhada é o arquivo salvo nesses locais.' },
      { titulo: 'Compatibilidade', acao: 'Confirme se o arquivo é compatível com edição compartilhada.', estado: { etapa: 2 }, efeito: 'O arquivo fica pronto para receber coautoria.', porque: 'Além do local, o próprio arquivo precisa ser compatível.' },
      { titulo: 'Permissão', acao: 'Conceda permissão de edição aos colegas.', estado: { etapa: 3 }, efeito: 'Cada um abre o mesmo arquivo e altera o mesmo conteúdo.', porque: 'Coautoria é a edição conjunta do mesmo arquivo, e alterar exige permissão de edição.' },
    ],
    resumo: 'Coautoria depende do local, da compatibilidade e da permissão. Sincronização e AutoSave não substituem esses passos.',
  },
  treino: {
    caso: 'Três servidores vão revisar um parecer ao mesmo tempo. O arquivo está numa pasta local e foi enviado por e-mail. Um dos colegas tem apenas permissão de leitura.',
    etapas: [
      { id: 'permissao', label: 'Dar permissão de edição aos colegas que alterarão o parecer', why: 'Sem o arquivo num local compartilhado, a permissão não cria coautoria. Ela vem depois do local.' },
      { id: 'local', label: 'Salvar o arquivo no OneDrive ou no SharePoint', why: 'Primeiro passo: a edição compartilhada começa num local compartilhado.' },
      { id: 'compativel', label: 'Confirmar a compatibilidade do arquivo com edição compartilhada', why: 'Depois do local: o arquivo precisa ser compatível, além de estar no lugar certo.' },
      { id: 'abrir', label: 'Os colegas abrem o mesmo arquivo compartilhado e editam', why: 'Último passo. O colega que só lê precisa da permissão de edição para alterar o parecer.' },
    ],
    ordemCorreta: ['local', 'compativel', 'permissao', 'abrir'],
    ordemInicial: ['permissao', 'abrir', 'local', 'compativel'],
  },
};

export const TI14_PRACTICES = Object.freeze([r1, r2, r3, r4, r5].map(p => Object.freeze(p)));

// ---------- Validador: a prática só é recomendada se o kit canônico a sustenta ----------

export function recommendTi14Practice(activity, { mapa = ti14Mapa, cartoes = ti14Cartoes } = {}) {
  const practice = activity?.revision?.anatomyPractice;
  if (!practice || activity.topicId !== TI14_TOPIC_ID || activity.subjectId !== 'ti') {
    return { status: 'review', reason: 'Prática visual não vinculada ao TI 1.4.' };
  }
  if (practice.nodeId !== activity.nodeId || mapa.topico !== TI14_TOPIC_ID) {
    return { status: 'review', reason: 'Confira o Tópico no mapa canônico do TI 1.4.' };
  }
  const ramo = mapa.ramos.find(item => item.id === practice.nodeId);
  if (!ramo) return { status: 'review', reason: 'Tópico ausente no mapa canônico do TI 1.4.' };
  // Os Ramos têm até três níveis (r1.1.1). Todo descendente do Tópico conta como seu.
  const childIds = new Set();
  const collect = item => (item.f || []).forEach(child => { childIds.add(child.id); collect(child); });
  collect(ramo);
  const byId = new Map(cartoes.map(card => [card.id, card]));
  const missing = practice.cartoes.filter(id => {
    const card = byId.get(id);
    return !card || (card.no !== practice.nodeId && !childIds.has(card.no)) || !String(card.fonte).startsWith(TI14_SOURCE_FILE);
  });
  if (missing.length) {
    return { status: 'review', reason: 'Citações sem cartão correspondente no Tópico: ' + missing.join(', ') + '.' };
  }
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: TI14_SOURCE_FILE + ' · ' + practice.title,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do kit TI 1.4 (OneDrive). O mapa salvo não foi alterado.',
    orientation: { nucleus: mapa.centro, topic: ramo.t },
  };
}

export function ti14Activities() {
  return TI14_PRACTICES.map(practice => ({
    subjectId: 'ti',
    topicId: TI14_TOPIC_ID,
    nodeId: practice.nodeId,
    modelId: 'revisao:' + TI14_TOPIC_ID + ':' + practice.nodeId,
    label: practice.title,
    revision: {
      kit: { titulo: 'TI 1.4 · MSOffice 365 (OneDrive)', materia: 'ti', topico: TI14_TOPIC_ID },
      lesson: { titulo: practice.title, referencia: TI14_SOURCE_FILE + ' · ' + practice.title, explicacao: practice.exemplo?.resumo ?? practice.title },
      anatomyPractice: practice,
    },
    items: [],
  }));
}
