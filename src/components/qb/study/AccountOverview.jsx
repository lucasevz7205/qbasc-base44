import { Button } from '@/components/qb/core/Button';
import { Panel } from '@/components/qb/core/Panel';
import { PageHeader } from '@/components/qb/navigation/PageHeader';

const statusLabel = { active: 'Ativa', pending: 'Pendente', suspended: 'Suspensa', unknown: 'Desconhecido' };
const access = enabled => enabled ? 'Liberado' : 'Bloqueado';

export default function AccountOverview({ account, failed, close }) {
  const kits = new Map(account?.kits?.map(kit => [kit.id, kit]));
  return <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px', display: 'grid', gap: 16 }}>
    <PageHeader overline="Administração · Somente leitura" title="Ver conta"
      actions={<Button variant="secondary" onClick={close}>Voltar às contas</Button>} />
    {failed ? <Panel><p role="alert">Não foi possível consultar a conta selecionada.</p></Panel> :
      !account ? <Panel><p role="status">Consultando conta…</p></Panel> : <>
        <Panel style={{ display: 'grid', gap: 8 }}><h2 style={{ font: 'var(--type-h2)' }}>{account.name || 'Candidato'}</h2><p>Conta {statusLabel[account.status].toLowerCase()}</p>
          <p>Concurso · {account.exam || 'Sem concurso informado'}</p></Panel>
        <Panel style={{ display: 'grid', gap: 8 }}><h2 style={{ font: 'var(--type-h2)' }}>Permissões de acesso</h2><p>Espaço de estudo · {access(account.active)}</p>
          <p>Reformulação de questões · {access(account.reformulate)}</p>
          <p>Arquiteto · {access(account.architect)} ({account.architectAssigned ? 'atribuído' : 'sem atribuição'})</p></Panel>
        <Panel style={{ display: 'grid', gap: 8 }}><h2 style={{ font: 'var(--type-h2)' }}>Edital e kits por assunto</h2>
          {account.topics === null ? <p role="alert">Falha ao consultar o edital.</p> :
            account.topics.length === 0 ? <p>Nenhum assunto vinculado.</p> : <ul style={{ display: 'grid', gap: 12 }}>{account.topics.map(topic => {
              const kit = kits.get(topic.id);
              const counts = kit && (kit.maps || kit.cards || kit.questions)
                ? [kit.maps + ' mapas', kit.cards + ' cartões', kit.questions + ' questões'].join(' · ') : '';
              const availability = !kit || kit.central === null ? 'Sem kit central para este assunto' :
                !kit.central ? 'Kit central sem recursos efetivos após aplicar o conteúdo da conta' :
                account.active ? 'Kit central disponível' : 'Kit central vinculado · acesso bloqueado pelo status da conta';
              return <li key={topic.id}><strong>{topic.title}</strong> · {topic.subject}{topic.outside && ' · Fora do edital'}
                <p>{account.kits === null ? 'Falha ao consultar os recursos do kit.' :
                  availability + '.'}{account.kits !== null && counts && ' Recursos do assunto: ' + counts}</p></li>;
            })}</ul>}
        </Panel>
      </>}
  </main>;
}
