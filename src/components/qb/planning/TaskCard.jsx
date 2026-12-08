import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import { NavForma, SELOS } from '@/components/qb/navegador/NavSelo';
import { describeStrength } from '@/lib/plan-task-strength';

// Família define a cor da meta; o tipo continua dizendo o que fazer.
export const TASK_FAMILIES = [
  { id: 'estudo', label: 'Estudo', hint: 'Teoria e leitura' },
  { id: 'revisao', label: 'Revisão', hint: 'Revisão e flashcards' },
  { id: 'exercicios', label: 'Exercícios', hint: 'Questões, simulado e discursiva' },
  { id: 'pratica', label: 'Prática NEXO', hint: 'Prática visual no NEXO: prever, testar e corrigir' },
];

export const TASK_TYPES = {
  estudo: { label: 'Estudo', icon: 'book-open', family: 'estudo' },
  mapa: { label: 'Mapa mental', icon: 'map', family: 'estudo' },
  tutor: { label: 'Tutor', icon: 'message-circle', family: 'estudo' },
  revisao: { label: 'Revisão', icon: 'repeat', family: 'revisao' },
  flashcards: { label: 'Flashcards', icon: 'layers', family: 'revisao' },
  feynman: { label: 'Laboratório Feynman', icon: 'brain', family: 'revisao' },
  questoes: { label: 'Questões', icon: 'target', family: 'exercicios' },
  simulado: { label: 'Simulado', icon: 'graduation-cap', family: 'exercicios' },
  discursiva: { label: 'Discursiva', icon: 'square-pen', family: 'exercicios' },
  pratica: { label: 'Prática NEXO', icon: 'network', family: 'pratica' },
};

export const taskFamily = type => (TASK_TYPES[type] || TASK_TYPES.estudo).family;

/** Selo de força no assunto: cor, forma e texto (nunca só cor), com a conta completa no title. */
export function TaskStrength({ strength, style }) {
  if (!strength) return null;
  const selo = SELOS[strength.sinal] || SELOS.insuficiente;
  const tone = 'var(--state-' + selo.tom + ')';
  const text = describeStrength(strength);
  return (
    <span className="qb-task__strength" title={text.detail}
      style={{ color: tone, background: 'var(--state-' + selo.tom + '-bg)', borderColor: 'color-mix(in srgb, ' + tone + ' 55%, transparent)', borderStyle: SELOS[strength.sinal] && strength.sinal !== 'insuficiente' ? 'solid' : 'dashed', ...style }}>
      <NavForma forma={selo.forma} size={9} />{text.short}
    </span>
  );
}

export default function TaskCard({ task, selected, onClick, preview, compact = false, style, strength }) {
  const t = TASK_TYPES[task.type] || TASK_TYPES.estudo;
  const done = task.status === 'done', late = task.status === 'late';
  const onSubject = strength?.scope === 'subject';
  return (
    <button className={'qb-task' + (done ? ' is-done' : '') + (late ? ' is-late' : '')} data-family={t.family} aria-pressed={!!selected} onClick={onClick} style={style}
      aria-label={t.label + ': ' + (task.topicNum ? task.topicNum + ' ' : '') + task.title + ', ' + task.subject + ', ' + task.minutes + ' minutos, ' + (done ? 'concluída' : late ? 'atrasada' : 'pendente') + (strength ? '. Força: ' + describeStrength(strength).detail : '')}>
      <span className="qb-task__type" style={{ display: 'flex', alignItems: 'center', gap: 6, font: '600 11px/1 var(--font-body)', letterSpacing: '.06em', textTransform: 'uppercase' }}>
        <Icon name={t.icon} size={13} />{t.label}
        {task.auto && <span title="Revisão automática — não é movida pelos ajustes" style={{ display: 'inline-flex', color: 'var(--text-muted)' }}><Icon name="lock" size={12} /></span>}
        <span style={{ marginLeft: 'auto', font: '500 11px/1 var(--font-mono)', color: 'var(--text-muted)', letterSpacing: 0, textTransform: 'none' }}>{task.minutes} min</span>
      </span>
      <span style={{ font: '500 ' + (compact ? 13 : 14) + 'px/1.3 var(--font-body)', color: 'var(--text-primary)', textDecoration: done ? 'line-through' : 'none' }}>
        {task.topicNum && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--qb-gold)', marginRight: 6 }}>{task.topicNum}</span>}{task.title}
        {strength && !onSubject && <>{' '}<TaskStrength strength={strength} /></>}
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', font: '400 12px/1.2 var(--font-body)', color: 'var(--text-muted)' }}>
        {task.subject}
        {onSubject && <TaskStrength strength={strength} />}
        {task.raw?.horario && <time dateTime={task.raw.horario}>{task.raw.horario}</time>}
        {done && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--state-correct)' }}><Icon name="circle-check" size={13} />Concluída</span>}
        {late && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--state-incorrect)' }}><Icon name="clock" size={13} />Atrasada</span>}
        {preview && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--qb-gold-bright)' }}><Icon name="calendar-clock" size={13} />{preview}</span>}
      </span>
    </button>
  );
}
export { TaskCard };