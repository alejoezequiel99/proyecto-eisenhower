import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  GripVertical,
  Layers,
  Sofa,
  Trash2,
  ArrowRightLeft,
} from 'lucide-react';
import {
  CONTEXTS,
  DAYS_OF_WEEK,
  Q3_MODES,
  QUADRANTS,
  QUADRANT_ORDER,
  getQuadrantId,
} from '../data/eisenhowerConfig';

export default function TaskCard({
  task,
  quadrantId,
  onUpdate,
  onDelete,
  onEdit,
  onMoveToQuadrant,
  onSendToVault,
  draggable = false,
  onDragStart,
}) {
  const qId = quadrantId || getQuadrantId(task.urgent, task.important);
  const ctx = CONTEXTS.find((c) => c.id === task.context) || CONTEXTS[2];

  const handleCompleteNow = () => {
    const nextCompleted = !task.completed;
    onUpdate({
      ...task,
      completed: nextCompleted,
      status: nextCompleted ? 'Completada' : 'Pendiente',
    });
  };

  return (
    <article
      draggable={draggable}
      onDragStart={onDragStart}
      className={`group rounded-2xl border border-[#141311]/15 dark:border-slate-700/80 bg-white dark:bg-[#161B22] p-3.5 transition-colors hover:border-[#519AAB] dark:hover:border-[#519AAB] ${
        task.completed ? 'opacity-65' : ''
      }`}
    >
      <div className="flex items-start gap-2.5">
        {/* Drag handle (desktop) */}
        {draggable && (
          <span
            className="hidden sm:inline-flex mt-0.5 text-slate-400 cursor-grab active:cursor-grabbing"
            title="Arrastrar a otro cuadrante"
          >
            <GripVertical size={16} strokeWidth={1.5} />
          </span>
        )}

        {/* Main task body */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${ctx.badgeBg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${ctx.dot}`} />
              {ctx.label}
            </span>

            {task.weekDay && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <Calendar size={11} strokeWidth={1.5} />
                {task.weekDay}
              </span>
            )}

            {task.dueDate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                <Clock size={11} strokeWidth={1.5} />
                {task.dueDate}
              </span>
            )}

            {qId === 'q3' && task.q3Mode && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FDCC6F]/35 text-[#8A5408] dark:bg-[#F1A73A]/20 dark:text-[#FDCC6F]">
                <Layers size={11} strokeWidth={1.5} />
                {task.q3Mode}
              </span>
            )}
          </div>

          <h3
            className={`text-sm font-semibold text-[#141311] dark:text-slate-100 break-words ${
              task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 break-words">
              {task.description}
            </p>
          )}

          {task.tags?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {task.tags.map((tag, i) => (
                <span
                  key={i}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Quadrant-specific quick actions */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {qId === 'q1' && (
                <button
                  type="button"
                  onClick={handleCompleteNow}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border transition-colors ${
                    task.completed
                      ? 'border-emerald-500/40 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-[#F1A73A] bg-[#F1A73A]/15 text-[#9A610C] hover:bg-[#F1A73A] hover:text-white dark:text-[#FDCC6F]'
                  }`}
                >
                  <CheckCircle2 size={14} strokeWidth={1.5} />
                  {task.completed ? 'Completada' : 'Completar ya'}
                </button>
              )}

              {qId === 'q2' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    aria-label="Día de la semana"
                    value={task.weekDay || ''}
                    onChange={(e) => onUpdate({ ...task, weekDay: e.target.value })}
                    className="text-xs px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#519AAB]"
                  >
                    <option value="">Día...</option>
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    aria-label="Fecha de programación"
                    value={task.dueDate || ''}
                    onChange={(e) => onUpdate({ ...task, dueDate: e.target.value })}
                    className="text-xs px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#519AAB]"
                  />
                  <button
                    type="button"
                    onClick={handleCompleteNow}
                    className={`p-1.5 rounded-xl border transition-colors ${
                      task.completed
                        ? 'border-emerald-500/40 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#519AAB]'
                    }`}
                    title="Marcar completada"
                  >
                    <CheckCircle2 size={14} strokeWidth={1.5} />
                  </button>
                </div>
              )}

              {qId === 'q3' && (
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Modo o responsable"
                    value={task.q3Mode || 'Hacer en bloque'}
                    onChange={(e) => onUpdate({ ...task, q3Mode: e.target.value })}
                    className="text-xs px-2.5 py-1 rounded-xl border border-[#F1A73A]/60 bg-[#FDCC6F]/20 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#F1A73A]"
                  >
                    {Q3_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleCompleteNow}
                    className={`p-1.5 rounded-xl border transition-colors ${
                      task.completed
                        ? 'border-emerald-500/40 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-600'
                    }`}
                    title="Marcar completada"
                  >
                    <CheckCircle2 size={14} strokeWidth={1.5} />
                  </button>
                </div>
              )}

              {qId === 'q4' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {onSendToVault && (
                    <button
                      type="button"
                      onClick={() => onSendToVault(task)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border border-[#10C3C8] bg-[#10C3C8]/10 text-[#0E7478] hover:bg-[#10C3C8] hover:text-white dark:text-[#7CEBEF] transition-colors"
                      title="Guardar en Bóveda de ideas para tiempo libre"
                    >
                      <Sofa size={14} strokeWidth={1.5} />
                      A Bóveda
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(task.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium border border-[#F28B7D]/60 text-[#B43C2E] dark:text-[#F8B4AA] hover:bg-[#F28B7D]/15 transition-colors"
                  >
                    <Trash2 size={13} strokeWidth={1.5} />
                    Descartar
                  </button>
                </div>
              )}
            </div>

            {/* Utility actions: Move quadrant + Edit + Delete */}
            <div className="flex items-center gap-1">
              {onMoveToQuadrant && (
                <div className="relative inline-flex items-center">
                  <ArrowRightLeft
                    size={13}
                    strokeWidth={1.5}
                    className="text-slate-400 pointer-events-none mr-1"
                  />
                  <select
                    aria-label="Mover de cuadrante"
                    value={qId}
                    onChange={(e) => onMoveToQuadrant(task.id, e.target.value)}
                    className="text-[11px] px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-slate-600 dark:text-slate-300 focus:outline-none"
                    title="Mover a otro cuadrante"
                  >
                    {QUADRANT_ORDER.map((id) => (
                      <option key={id} value={id} className="dark:bg-slate-900">
                        {QUADRANTS[id].shortTitle}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(task)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#519AAB] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Editar tarea"
                  title="Editar"
                >
                  <Edit3 size={14} strokeWidth={1.5} />
                </button>
              )}

              {qId !== 'q4' && (
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  aria-label="Eliminar tarea"
                  title="Eliminar"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
