import React from 'react';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { movablePlanTask } from '@/lib/plan-task-target';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';
import { TASK_TYPES } from '@/components/qb/planning/TaskCard';
import { PLAN_DRAG_SENSORS } from '@/components/qb/planning/WeekCalendar';

const field = { display: 'grid', gap: 5, minWidth: 0 };
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 };

export function WeeklyPlanEditor({ days, date, onDayChange, formatDay, dayTasks, onReorder, archived, subjects, busy, onSave, onArchive }) {
  const [selection, setSelection] = React.useState('');
  const editable = dayTasks.filter(movablePlanTask);
  const selected = editable.find(task => task.id === selection);
  return <>
    <div className="qb-plan-pickers">
      <label style={field}>Dia da semana
        <select className="qb-select" value={date} onChange={event => { setSelection(''); onDayChange(event.target.value); }} disabled={busy}>
          {days.map(day => <option key={day.date} value={day.date}>{formatDay(day.date)}</option>)}
        </select>
      </label>
      <label style={field}>Atividade
        <select className="qb-select" value={selected?.id || ''} onChange={event => setSelection(event.target.value)} disabled={busy}>
          <option value="">Nova atividade</option>
          {editable.map(task => <option key={task.id} value={task.id}>{task.title}{task.subject ? ' · ' + task.subject : ''} ({TASK_TYPES[task.type]?.label || task.type})</option>)}
        </select>
      </label>
    </div>
    {dayTasks.length > 1 && <details className="qb-plan-disclosure">
      <summary>Ordem das atividades ({dayTasks.length})</summary>
      <p>Arraste uma atividade ou use Subir e Descer. A ordem é salva a cada movimento.</p>
      <DragDropContext enableDefaultSensors={false} sensors={PLAN_DRAG_SENSORS}
        dragHandleUsageInstructions="Use espaço para pegar ou soltar a atividade, setas para mover e Escape para cancelar."
        onDragEnd={({ draggableId, source, destination }, { announce }) => {
          if (!destination || source.index === destination.index || busy) { announce('Posição mantida.'); return; }
          announce('Salvando a ordem das atividades.');
          void onReorder(date, draggableId, dayTasks[destination.index].id);
        }}>
        <Droppable droppableId={date}>
          {list => <ol ref={list.innerRef} {...list.droppableProps} className="qb-plan-order">
            {dayTasks.map((task, index) => <Draggable key={task.id} draggableId={task.id} index={index} isDragDisabled={busy}>
              {(item, snapshot) => <li ref={item.innerRef} {...item.draggableProps} value={index + 1} data-dragging={snapshot.isDragging || undefined}>
                <div className="qb-plan-order-row">
                  <span {...item.dragHandleProps} className="qb-plan-order-grip" aria-label={item.dragHandleProps ? 'Mover atividade: ' + task.title : undefined}>
                    <Icon name="menu" size={16} />
                    <span>{task.title}{task.raw?.horario && <time> · {task.raw.horario}</time>}{task.status === 'done' && ' · Concluída'}{task.auto && ' · Revisão automática'}</span>
                  </span>
                  <div className="qb-plan-order-actions">
                    <Button size="sm" variant="secondary" icon="chevron-up" aria-label={'Subir ' + task.title}
                      aria-disabled={busy || index === 0} onClick={() => { if (!busy && index > 0) onReorder(date, task.id, dayTasks[index - 1].id); }}>Subir</Button>
                    <Button size="sm" variant="secondary" icon="chevron-down" aria-label={'Descer ' + task.title}
                      aria-disabled={busy || index === dayTasks.length - 1} onClick={() => { if (!busy && index < dayTasks.length - 1) onReorder(date, task.id, dayTasks[index + 1].id); }}>Descer</Button>
                  </div>
                </div>
              </li>}
            </Draggable>)}
            {list.placeholder}
          </ol>}
        </Droppable>
      </DragDropContext>
    </details>}
    <TaskForm key={date + ':' + (selected?.id || 'new')} task={selected} date={date} days={days} formatDay={formatDay}
      subjects={subjects} busy={busy} onSave={async fields => {
        const saved = await onSave(selected, fields);
        if (saved) { onDayChange(fields.data); setSelection(saved); }
        return saved;
      }} onArchive={async () => { if (await onArchive(selected, true)) setSelection(''); }} />
    {archived.length > 0 && <details>
      <summary>Atividades arquivadas neste dia ({archived.length})</summary>
      <ul style={{ display: 'grid', gap: 8, paddingInlineStart: 20 }}>
        {archived.map(task => <li key={task.id}><div style={row}>
          <span>{task.title}</span><Button variant="secondary" size="sm" disabled={busy} onClick={() => onArchive(task, false)}>Restaurar</Button>
        </div></li>)}
      </ul>
    </details>}
  </>;
}

function TaskForm({ task, date, days, formatDay, subjects, busy, onSave, onArchive }) {
  const [confirmArchive, setConfirmArchive] = React.useState(false);
  const [title, setTitle] = React.useState(task?.title || '');
  const [subject, setSubject] = React.useState(task?.subject || '');
  const [type, setType] = React.useState(task?.type || 'estudo');
  const [activityDate, setActivityDate] = React.useState(task?.date || date);
  const [minutes, setMinutes] = React.useState(task?.minutes ?? '');
  const [time, setTime] = React.useState(task?.raw?.horario || '');
  const subjectListId = React.useId();
  return <form style={{ display: 'grid', gap: 12 }} onSubmit={event => {
    event.preventDefault();
    if (title.trim()) void onSave({ titulo: title.trim(), materia: subject.trim(), tipo: type, data: activityDate, minutos: Number(minutes), horario: time });
  }}>
    <fieldset disabled={busy} className="qb-plan-fields">
      <label style={field}>Título
        <input className="qb-input" value={title} onChange={event => setTitle(event.target.value)} required maxLength={280} />
      </label>
      <label style={field}>Matéria
        <input className="qb-input" list={subjectListId} value={subject} onChange={event => setSubject(event.target.value)} maxLength={140} />
        <datalist id={subjectListId}>{subjects.map(name => <option key={name} value={name} />)}</datalist>
      </label>
      <label style={field}>Tipo
        <select className="qb-select" value={type} onChange={event => {
          const next = event.target.value;
          setType(next);
          if (next === 'discursiva' && !subject.trim()) setSubject('Discursiva');
        }}>
          {!TASK_TYPES[type] && <option value={type}>{type}</option>}
          {Object.entries(TASK_TYPES).map(([id, detail]) => <option key={id} value={id}>{detail.label}</option>)}
        </select>
      </label>
      <label style={field}>Data da atividade
        <select className="qb-select" value={activityDate} onChange={event => setActivityDate(event.target.value)}>
          {days.map(day => <option key={day.date} value={day.date}>{formatDay(day.date)}</option>)}
        </select>
      </label>
      <label style={field}>Duração em minutos
        <input className="qb-input" type="number" min={0} max={1440} value={minutes} onChange={event => setMinutes(event.target.value)} />
      </label>
      <label style={field}>Horário (opcional)
        <input className="qb-input" type="time" value={time} onChange={event => setTime(event.target.value)} />
      </label>
    </fieldset>
    <div style={row}>
      <Button type="submit" icon="check" disabled={busy || !title.trim()}>{task ? 'Salvar alterações' : 'Adicionar atividade'}</Button>
      {task && !confirmArchive && <Button variant="secondary" disabled={busy} onClick={() => setConfirmArchive(true)}>Arquivar atividade</Button>}
      {confirmArchive && <>
        <Button variant="secondary" disabled={busy} onClick={onArchive}>Confirmar arquivamento</Button>
        <Button variant="ghost" onClick={() => setConfirmArchive(false)}>Cancelar</Button>
      </>}
    </div>
  </form>;
}