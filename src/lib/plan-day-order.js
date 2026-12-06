export const dayOrderId = date => 'qbasc-ordem-dia-' + date;

// A ordem pertence ao dia. Arquivar ou mover uma atividade não recria o cartão
// e atividades novas continuam na ordem de entrada, depois das já ordenadas.
export function applyDayOrders(tasks, planning) {
  const positions = new Map();
  for (const row of planning) {
    if (Array.isArray(row.taskIds)) {
      positions.set(row.id, new Map(row.taskIds.map((id, index) => [id, index])));
    }
  }
  if (!positions.size) return tasks;
  return [...tasks].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    const order = positions.get(dayOrderId(a.date));
    if (!order) return 0;
    return (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER);
  });
}

// O destino é um cartão, inclusive quando a coluna mostra só parte da lista.
export function moveWithinDay(tasks, id, targetId) {
  const ids = tasks.map(task => task.id);
  const from = ids.indexOf(id);
  const to = ids.indexOf(targetId);
  if (from < 0 || to < 0 || from === to) return null;
  ids.splice(from, 1);
  ids.splice(to, 0, id);
  return ids;
}
