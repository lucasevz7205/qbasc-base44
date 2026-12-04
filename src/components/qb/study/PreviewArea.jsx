import { useState } from 'react';
import { CalendarNavigation } from '@/components/qb/planning/WeekCalendar';
import { HeroAscension } from '@/components/qb/brand/HeroAscension';
import { MainNav } from '@/components/qb/navigation/MainNav';
import { RadialNavigation } from '@/components/qb/navigation/RadialNavigation';
import { TrainingRadial } from '@/components/qb/navigation/TrainingRadial';
import { MindMapCanvas } from '@/components/qb/mindmap/MindMapCanvas';
import { StudyTopicPicker } from '@/components/qb/study/StudyTopicPicker';
import PerformanceLayout from '@/components/qb/performance/PerformanceLayout';
import { PageHeader } from '@/components/qb/navigation/PageHeader';
import { Tabs } from '@/components/qb/navigation/Tabs';
import { StatCard } from '@/components/qb/data/StatCard';
import { Panel } from '@/components/qb/core/Panel';
import { Button } from '@/components/qb/core/Button';
import { NAV } from '@/lib/qb-navigation';

const row = { display: 'flex', flexWrap: 'wrap', gap: 10 };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,200px),1fr))', gap: 12 };
const labels = { questions: 'Questões', flashcards: 'Flashcards', map: 'Mapa mental' };

export function PreviewMenu({ page, go }) {
  return <>
    <MainNav items={NAV()} activeId={page.screen} onNavigate={go} />
    <div style={row}>
      {page.architect && <Button variant="ghost" icon="astrolabe" onClick={() => go('architect')}>O Arquiteto</Button>}
      <Button variant="ghost" icon="timer" onClick={() => go('clock')}>Sessão de estudo</Button>
    </div>
  </>;
}

function Contents({ page, openTopic }) {
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState('map');
  const study = page.screen === 'study';
  const key = study ? format : 'questions';
  const subjects = page.edital.subjects.map(s => ({ ...s, topics: s.topics.filter(t => t.counts?.[key]) })).filter(s => s.topics.length);
  const counts = Object.fromEntries(subjects.flatMap(s => s.topics.map(t => [t.id,t.counts[key]])));
  return <>
    <PageHeader emblema={study ? 'book-open' : 'target'} overline={page.exam} title={study ? 'Estudo' : 'Treinar'} />
    {study && <Tabs label="Formato do kit" items={Object.entries(labels).map(([id,label]) => ({id,label}))} value={format} onChange={value => { setFormat(value); setTopic(''); }} />}
    <Panel>{subjects.length === 0 ? <p>Nenhum assunto com este recurso disponível.</p> : <StudyTopicPicker subjects={subjects} counts={counts} countLabel={[labels[key],labels[key]]} value={topic} onSelect={selection => setTopic(selection.topicId)} label="Assunto do edital" />}</Panel>
    {!study && <TrainingRadial subjects={subjects}
      topicMeta={(subject, item) => ({ meta: item ? item.counts.questions + ' questões' : subject.topics.length + ' assuntos', sub: 'Banco de questões' })}
      onSelectTopic={selection => setTopic(selection.topicId)} />}
    {topic && <Button onClick={() => openTopic(study ? format : 'questions', topic)}>Abrir {study ? labels[format] : 'questões'} do assunto</Button>}
  </>;
}

const protectedAreas = {
  plan: { title: 'Planejamento', icon: 'calendar-days', tabs: [
    ['hoje','Hoje','Tarefas do dia','Tempo de estudo'], ['semana','Semana','Calendário semanal','Metas da semana'], ['ciclos','Ciclos','Ordem do ciclo','Horas por matéria']] },
  simulado: { title: 'Simulado', icon: 'graduation-cap', tabs: [
    ['prep','Preparação','Prova objetiva','Prova discursiva'], ['hist','Histórico','Simulados concluídos','Resultados']] },
  architect: { title: 'Estúdio de aprendizagem ativa', icon: 'astrolabe', tabs: [
    ['socratico','Tutor Socrático','Conversa protegida'], ['feynman','Laboratório Feynman','Explicação e avaliação protegidas']] },
  clock: { title: 'Sessão de estudo', icon: 'timer', tabs: [['clock','Cronômetro','Cronômetro inativo','Registro de sessões protegido']] },
};

function CalendarPreview() {
  const [offset, setOffset] = useState(0);
  const [selected, select] = useState(null);
  const start = new Date();
  start.setDate(start.getDate() - (start.getDay() + 6) % 7 + offset * 7);
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
  });
  return <Panel><CalendarNavigation weekLabel={days[0] + ' – ' + days[6]} isCurrentWeek={!offset}
    onPrevWeek={() => setOffset(v => v - 1)} onNextWeek={() => setOffset(v => v + 1)} onToday={() => setOffset(0)} />
    <div style={row}>{days.map(d => <Button key={d} variant={selected === d ? 'primary' : 'secondary'} onClick={() => select(d)}>{d}</Button>)}</div>
    <p>{selected && days.includes(selected) ? selected + ' · ' : ''}Tarefas e metas pessoais protegidas.</p>
  </Panel>;
}

function ProtectedArea({ area, exam }) {
  const [tab, setTab] = useState(area.tabs[0][0]);
  const selected = area.tabs.find(([id]) => id === tab);
  return <>
    <PageHeader title={area.title} overline={exam} emblema={area.icon}
      actions={area.tabs.length > 1 && <Tabs label={area.title} value={tab} onChange={setTab} items={area.tabs.map(([id,label]) => ({id,label}))} />} />
     {tab === 'semana' && <CalendarPreview />}
    {tab === 'hist' && <Panel style={{ overflowX: 'auto' }}><table className="qb-table"><thead><tr>
      {['Data','Modalidade','Itens','C','E','B','Nota líquida','Tempo'].map(v => <th key={v}>{v}</th>)}
    </tr></thead><tbody><tr><td colSpan={8}>Resultados pessoais protegidos</td></tr></tbody></table></Panel>}
    <div style={grid}>{selected.slice(2).map(label => <StatCard key={label} icon="lock" label={label} value="—" detail="Protegido na prévia" />)}</div>
  </>;
}

export function PreviewArea({ page, go, openTopic }) {
  const [tab,setTab] = useState('diaria');
  const [selected,select] = useState(null);
  switch (page.screen) {
    case 'dashboard': return <>
      <HeroAscension scene="day" height={220} focal="right" eyebrow={page.exam} title="Sua preparação continua"
        quote={{ text: 'A memória é a mãe de toda a sabedoria', author: 'Ésquilo' }}>
        <Button onClick={() => go('plan')}>Ver o plano de hoje</Button>
        <Button variant="secondary" onClick={() => go('train')}>Abrir Treinar</Button>
      </HeroAscension>
      <div style={grid}><StatCard label="Tópicos do edital" value={page.total} onClick={() => go('edital')} />
        <StatCard label="Taxa de acertos" value="—" detail="Desempenho pessoal protegido" onClick={() => go('performance')} /></div>
      <Panel><RadialNavigation items={NAV().filter(i => i.id !== 'dashboard')} onSelect={go}
        center={{ label: 'Atalhos', overline: page.exam }} /></Panel>
    </>;
    case 'study': case 'train': return <Contents page={page} openTopic={openTopic} />;
    case 'performance': return <PerformanceLayout tab={tab} setTab={setTab}>{tab !== 'metodo' &&
      <Panel>Histórico, respostas e indicadores individuais protegidos nesta visualização.</Panel>}</PerformanceLayout>;
    case 'map': return <>
      <PageHeader emblema="network" overline={page.title} title="Mapa mental" />
      {page.nodes.length ? <MindMapCanvas nodes={page.nodes} selectedId={selected} onSelect={select} /> :
        <Panel>Não há mapa central que possa ser exibido sem incluir conteúdo particular neste assunto.</Panel>}
    </>;
    default: return <ProtectedArea area={protectedAreas[page.screen]} exam={page.exam} />;
  }
}
