import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  QUADRANTS,
  QUADRANT_ORDER,
  formatMonthLabel,
  getQuadrantId,
} from '../data/eisenhowerConfig';
import TaskCard from './TaskCard';

export default function TaskList({
  tasks,
  monthKey,
  activeContext,
  onUpdateTask,
  onDeleteTask,
  onEditTask,
  onMoveToQuadrant,
  onSendToVault,
}) {
  const [query, setQuery] = useState('');
  const [quadrantFilter, setQuadrantFilter] = useState('all');

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (activeContext !== 'all' && t.context !== activeContext) return false;
      const qId = getQuadrantId(t.urgent, t.important);
      if (quadrantFilter !== 'all' && qId !== quadrantFilter) return false;
      if (query.trim()) {
        const needle = query.toLowerCase();
        const matchTitle = t.title.toLowerCase().includes(needle);
        const matchDesc = (t.description || '').toLowerCase().includes(needle);
        const matchTag = (t.tags || []).some((tag) => tag.toLowerCase().includes(needle));
        if (!matchTitle && !matchDesc && !matchTag) return false;
      }
      return true;
    });
  }, [tasks, activeContext, quadrantFilter, query]);

  return (
    <section className="flex-1 rounded-3xl border border-[#141311]/15 dark:border-slate-800 bg-white dark:bg-[#161B22] p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#141311] dark:text-white">
            Vista de Lista · {formatMonthLabel(monthKey)}
          </h2>
          <p className="text-xs text-slate-500">
            {filtered.length} tarea{filtered.length !== 1 ? 's' : ''} visible
            {filtered.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search
              size={14}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Buscar tarea o etiqueta..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-xs focus:outline-none focus:border-[#519AAB]"
            />
          </div>

          <select
            value={quadrantFilter}
            onChange={(e) => setQuadrantFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-xs"
          >
            <option value="all">Todos los cuadrantes</option>
            {QUADRANT_ORDER.map((qId) => (
              <option key={qId} value={qId}>
                {QUADRANTS[qId].title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 py-12 text-center text-sm text-slate-500">
          No hay tareas que coincidan con este filtro en {formatMonthLabel(monthKey)}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((task) => {
            const qId = getQuadrantId(task.urgent, task.important);
            return (
              <TaskCard
                key={task.id}
                task={task}
                quadrantId={qId}
                onUpdate={onUpdateTask}
                onDelete={onDeleteTask}
                onEdit={onEditTask}
                onMoveToQuadrant={onMoveToQuadrant}
                onSendToVault={qId === 'q4' ? onSendToVault : undefined}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
