import React from 'react';
import { DragDropContext, Draggable, Droppable, useKeyboardSensor, useMouseSensor, useTouchSensor } from '@hello-pangea/dnd';
import { Icon } from '@/components/qb/core/Icon';
import { Button } from '@/components/qb/core/Button';
import { TASK_FAMILIES, TaskCard, taskFamily } from '@/components/qb/planning/TaskCard';
import { NavForma, SELOS } from '@/components/qb/navegador/NavSelo';
import { movablePlanTask } from '@/lib/plan-task-target';

// Preserve the pressed pixel rather than offsetting the preview by the mouse drag threshold.
function useAnchoredMouseSensor(api) {
  const anchoredApi = React.useMemo(() => ({
    ...api,
    findClosestDraggableId(event) {
      const handle = event.target instanceof Element
        ? event.target.closest('[data-plan-drag-body]')?.querySelector('.qb-plan-task-grip')
        : null;
      return api.findClosestDraggableId(handle ? { target: handle } : event);
    },
    tryGetLock(id, stop, options) {
      const actions = api.tryGetLock(id, stop, options);
      const event = options?.sourceEvent;
      if (!actions || !event) return actions;
      const pressed = { x: event.clientX, y: event.clientY };
      return { ...actions, fluidLift(point) {
        const drag = actions.fluidLift(pressed);
        drag.move(point);
        return drag;
      } };
    },
  }), [api]);
  useMouseSensor(anchoredApi);
}

export const PLAN_DRAG_SENSORS = [useAnchoredMouseSensor, useKeyboardSensor, useTouchSensor];
const CALENDAR_SCROLL = { startFromPercentage: 0.12, maxScrollAtPercentage: 0.03, maxPixelScroll: 14 };

const STRENGTH_LEGEND = [['forte', 'Forte'], ['sem-sinal', 'Sem sinal claro'], ['fraco', 'Ponto fraco'], ['insuficiente', 'Amostra pequena']];

/** Legenda das cores por tipo de meta e dos selos de força no assunto. */
export function PlanLegend() {
  return (
    <div className="qb-plan-legend" role="group" aria-label="Legenda do calendário">
      <span className="qb-plan-legend__group">
        {TASK_FAMILIES.map(family => <span key={family.id} className="qb-plan-legend__item" data-family={family.id} title={family.hint}>
          <span className="qb-plan-legend__swatch" aria-hidden="true" />{family.label}
        </span>)}
      </span>
      <span className="qb-plan-legend__group" title="Taxa de acertos nas questões do assunto, com o mesmo critério do Navegador. Passe o cursor no selo da meta para ver a conta.">
        <span className="qb-plan-legend__title">Força no assunto</span>
        {STRENGTH_LEGEND.map(([sinal, label]) => <span key={sinal} className="qb-plan-legend__item" style={{ color: 'var(--state-' + SELOS[sinal].tom + ')' }}>
          <NavForma forma={SELOS[sinal].forma} size={9} />{label}
        </span>)}
      </span>
    </div>
  );
}

function CalendarTask({ task, selected, preview, onClick, item, dragging, showHandle, strength, dropEdge }) {
  const handle = item.dragHandleProps;
  return <div ref={item.innerRef} {...item.draggableProps}
    className={'qb-plan-task-wrap' + (showHandle ? ' qb-plan-task-wrap--movable' : '')} data-family={taskFamily(task.type)}
    data-plan-drag-body={handle ? '' : undefined} data-dragging={dragging.isDragging || undefined} data-drop-edge={dropEdge}>
    {showHandle && <span {...handle} className="qb-plan-task-grip" aria-label={handle ? 'Mover meta: ' + task.title : undefined}
      data-unavailable={!handle || undefined} aria-hidden={!handle || undefined}
      title={handle ? 'Arrastar para reordenar ou mudar o dia' : 'Finalize o ajuste atual para mover esta meta'}>
      <span className="qb-plan-task-grip__bar" aria-hidden="true" />
    </span>}
    <TaskCard task={task} compact selected={selected} preview={preview} strength={strength} onClick={onClick} />
  </div>;
}

export default function WeekCalendar({ days = [], today, selectedDate, onSelectDay, selectedTaskId, onSelectTask, previews = {}, maxVisible = 4, weekLabel, onPrevWeek, onNextWeek, onToday, isCurrentWeek = true, style, onMove, busy = false, formatDay, strengths, onReorder }) {
  const [openDays, setOpenDays] = React.useState([]);
  const [dropTarget, setDropTarget] = React.useState(null);
  const [shortDesktop, setShortDesktop] = React.useState(false);
  React.useEffect(() => {
    const media = window.matchMedia('(min-width: 64rem) and (max-height: 50rem)');
    const update = () => setShortDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const previewCount = shortDesktop ? 0 : maxVisible;
  function visibleTasks(day) {
    if (openDays.includes(day.date)) return day.tasks;
    const visible = day.tasks.slice(0, previewCount);
    const selected = day.tasks.findIndex(task => task.id === selectedTaskId);
    if (previewCount && selected >= previewCount) visible[visible.length - 1] = day.tasks[selected];
    return visible;
  }
  return (
    <section aria-label="Calendário semanal" style={{ display: 'flex', flexDirection: 'column', gap: 12, ...style }}>
      <CalendarNavigation {...{ weekLabel, onPrevWeek, onNextWeek, onToday, isCurrentWeek }} />
      <small style={{ color: 'var(--text-secondary)' }}>Arraste o cartão para reordenar no dia ou mudar a data. Metas concluídas e revisões automáticas mantêm a data.</small>
      <PlanLegend />
      <DragDropContext enableDefaultSensors={false} sensors={PLAN_DRAG_SENSORS} autoScrollerOptions={CALENDAR_SCROLL}
        dragHandleUsageInstructions="Use espaço para pegar ou soltar a meta, setas para mover e Escape para cancelar."
        onDragStart={(_, { announce }) => announce('Meta selecionada para mover.')}
        onDragUpdate={({ source, destination }, { announce }) => {
          setDropTarget(destination?.droppableId === source.droppableId && destination.index !== source.index
            ? { date: destination.droppableId, index: destination.index, edge: destination.index < source.index ? 'before' : 'after' }
            : null);
          if (destination) announce('Destino: ' + (formatDay?.(destination.droppableId) || destination.droppableId) + ', posição ' + (destination.index + 1));
        }}
        onDragEnd={({ draggableId, source, destination }, { announce }) => {
          setDropTarget(null);
          if (!destination || busy) { announce('Posição mantida.'); return; }
          const day = days.find(item => item.date === source.droppableId);
          if (!day) return;
          if (source.droppableId === destination.droppableId) {
            const target = visibleTasks(day)[destination.index];
            if (!target || target.id === draggableId) { announce('Posição mantida.'); return; }
            if (!openDays.includes(day.date) && day.tasks.indexOf(target) >= previewCount) {
              setOpenDays(open => [...open, day.date]);
            }
            announce('Salvando a ordem das atividades.');
            void onReorder?.(day.date, draggableId, target.id);
            return;
          }
          if (!movablePlanTask(day.tasks.find(task => task.id === draggableId))) {
            announce('Esta atividade só pode ser reordenada no próprio dia.');
            return;
          }
          announce('Salvando a nova data.');
          void onMove?.(draggableId, destination.droppableId, source.droppableId);
        }}>
        <div className="qb-plan-week-grid">
          {days.map(d => {
            const done = d.tasks.filter(t => t.status === 'done').length;
            const mins = d.tasks.reduce((a, t) => a + t.minutes, 0);
            const open = openDays.includes(d.date);
            const vis = visibleTasks(d);
            const isToday = d.date === today, isSel = d.date === selectedDate;
            return (
              <Droppable key={d.date} droppableId={d.date} isDropDisabled={busy || (!onMove && !onReorder)}>
                {(provided, snapshot) => <div ref={provided.innerRef} {...provided.droppableProps} data-plan-day={d.date}
                  className={'qb-day' + (isToday ? ' is-today' : '') + (isSel && !isToday ? ' is-selected' : '') + (snapshot.isDraggingOver ? ' qb-plan-drop-target' : '')}>
                  <button className="qb-day__head" onClick={() => onSelectDay?.(d.date)} aria-pressed={isSel} aria-label={d.weekday + ' ' + d.dayNum + ', ' + done + ' de ' + d.tasks.length + ' tarefas concluídas'}>
                    <span className="qb-overline">{d.weekday}{isToday ? ' · hoje' : ''}</span>
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ font: '600 22px/1 var(--font-body)', color: isToday ? 'var(--qb-gold-bright)' : 'var(--text-primary)' }}>{d.dayNum}</span>
                      <span style={{ font: '400 12px/1 var(--font-body)', color: 'var(--text-muted)' }}>{done}/{d.tasks.length} · {Math.round(mins / 6) / 10} h</span>
                    </span>
                    <span aria-hidden="true" style={{ height: 3, borderRadius: 999, background: 'var(--state-progress-track)', overflow: 'hidden', marginTop: 4 }}><span style={{ display: 'block', height: '100%', width: (d.tasks.length ? (done / d.tasks.length) * 100 : 0) + '%', background: 'var(--state-correct)' }} /></span>
                  </button>
                  {d.tasks.length === 0 && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)', padding: '4px' }}>Sem tarefas</span>}
                  {vis.map((t, index) => {
                    const canDrag = !!onReorder || (!!onMove && movablePlanTask(t));
                    return <Draggable key={t.id} draggableId={t.id} index={index} isDragDisabled={!canDrag || busy} disableInteractiveElementBlocking>
                      {(item, dragging) => <CalendarTask task={t} selected={t.id === selectedTaskId} preview={previews[t.id]} strength={strengths?.get(t.id)}
                        item={item} dragging={dragging} showHandle={canDrag} onClick={() => onSelectTask?.(t)}
                        dropEdge={dropTarget?.date === d.date && dropTarget.index === index ? dropTarget.edge : undefined} />}
                    </Draggable>;
                  })}
                  {provided.placeholder}
                  {d.tasks.length > previewCount && (
                    <button className="qb-linkbtn" aria-expanded={open} aria-label={(open ? 'Mostrar menos tarefas de ' : 'Ver todas as tarefas de ') + (formatDay?.(d.date) || d.date)} style={{ fontSize: 13, padding: '2px 4px' }} onClick={() => setOpenDays(o => open ? o.filter(x => x !== d.date) : [...o, d.date])}>
                      <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} />{open ? 'Mostrar menos' : (previewCount ? '+ ' : 'Ver ') + (d.tasks.length - previewCount) + ' tarefas'}
                    </button>
                  )}
                  {d.autoReviews ? <span style={{ font: '400 11px/1.3 var(--font-body)', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="lock" size={12} />{d.autoReviews} revisões automáticas</span> : null}
                </div>}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </section>
  );
}
export { WeekCalendar };

export function CalendarNavigation({ weekLabel, onPrevWeek, onNextWeek, onToday, isCurrentWeek }) {
  return (<div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="ghost" size="sm" icon="chevron-left" onClick={onPrevWeek} aria-label="Semana anterior">Anterior</Button>
        <span style={{ font: '600 15px/1.2 var(--font-body)', color: 'var(--text-primary)', minWidth: 160, textAlign: 'center' }} aria-live="polite">{weekLabel}</span>
        <Button variant="ghost" size="sm" iconRight="chevron-right" onClick={onNextWeek} aria-label="Próxima semana">Próxima</Button>
        {!isCurrentWeek && <Button variant="secondary" size="sm" icon="calendar" onClick={onToday}>Semana atual</Button>}
      </div>);
}
