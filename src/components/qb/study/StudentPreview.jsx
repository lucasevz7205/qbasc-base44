import { PreviewMenu, PreviewArea } from './PreviewArea';
import { useEffect, useState } from 'react';
import { Button } from '@/components/qb/core/Button';
import { Panel } from '@/components/qb/core/Panel';
import { PageHeader } from '@/components/qb/navigation/PageHeader';
import { EditalContent } from '@/components/qb/screens/EditalScreen';
import { QuestionCard } from '@/components/qb/questions/QuestionCard';
import { Flashcard } from '@/components/qb/flashcards/Flashcard';

// This boundary receives a read capability and preview navigation only. It never mounts
// the learner providers, session controllers or mutation hooks.
export function StudentPreview({ request, read, navigate, close }) {
  const [editalTab, setEditalTab] = useState('lista');
  const [page, setPage] = useState(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    let current = true;
    read({ data: request }).then(value => { if (current) setPage(value); }, () => { if (current) fail(true); });
    return () => { current = false; };
  }, [request, read]);
  const openTopic = (screen, topic, index = 0) => navigate({ id: request.id, screen, topic, index });
  return <main className="qb-desktop-admin" style={{ maxWidth: 'var(--qb-admin-width, 1050px)', margin: '0 auto', display: 'grid', gap: 18, padding: '20px 16px 60px' }}>
    <Panel style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
      <div><strong>Ver como aluno · Somente leitura</strong>{page?.exam && <p>{page.exam}</p>}</div>
      <Button variant="secondary" onClick={close}>Sair para a lista de contas</Button>
    </Panel>
    {page && page.screen !== 'blocked' && <PreviewMenu page={page} go={screen => navigate({ id: request.id, screen })} />}
    {failed ? <p role="alert">Falha ao consultar a prévia ou acesso indisponível.</p> :
      !page ? <p role="status">Verificando acesso…</p> :
      page.screen === 'blocked' ? <PageHeader title={page.suspended ? 'Acesso suspenso' : 'Aguardando ativação'} /> :
      !['edital','questions','flashcards'].includes(page.screen) ? <PreviewArea page={page}
        go={screen => navigate({ id: request.id, screen })} openTopic={openTopic} /> :
      page.screen === 'edital' ? <EditalContent preview tab={editalTab} setTab={setEditalTab} edital={page.edital} go={(screen, { topicId }) => openTopic(screen, topicId)} /> : <>
        <Button variant="ghost" onClick={() => navigate({ id: request.id, screen: 'edital' })}>Voltar ao edital</Button>
        <PageHeader emblema={page.screen === 'questions' ? 'target' : 'layers'} overline={page.title}
          title={page.screen === 'questions' ? 'Questões' : 'Flashcards do kit central'} />
        {!page.content ? <Panel>Nenhum item disponível nesta prévia para o assunto.</Panel> :
          page.screen === 'questions' ? <QuestionCard readOnly {...page.content} /> :
            <Flashcard demo={false} deck={page.title} front={<span>{page.content.front}</span>} back={<span>{page.content.back}</span>} />}
        {page.total > 0 && <nav aria-label="Itens do assunto" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button variant="secondary" disabled={request.index === 0} onClick={() => openTopic(request.screen, request.topic, request.index - 1)}>Anterior</Button>
          <span>{request.index + 1} de {page.total}</span>
          <Button variant="secondary" disabled={request.index + 1 >= page.total} onClick={() => openTopic(request.screen, request.topic, request.index + 1)}>Próximo</Button>
        </nav>}
      </>}
    <p style={{ color: 'var(--text-muted)' }}>Prévia administrativa. Respostas, anotações, conversas e histórico individual permanecem protegidos.</p>
  </main>;
}
