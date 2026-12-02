import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Save, X } from 'lucide-react';
import {
  CONTEXTS,
  DAYS_OF_WEEK,
  MAX_TASKS_PER_QUADRANT,
  Q3_MODES,
  QUADRANTS,
  formatMonthLabel,
  getQuadrantId,
} from '../data/eisenhowerConfig';

export default function TaskForm({
  isOpen,
  onClose,
  onSave,
  editingTask,
  monthKey,
  monthCountsByQuadrant,
  defaultContext = 'personal',
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [weekDay, setWeekDay] = useState('');
  const [tags, setTags] = useState('');
  const [context, setContext] = useState(defaultContext);
  const [urgent, setUrgent] = useState(true);
  const [important, setImportant] = useState(true);
  const [q3Mode, setQ3Mode] = useState('Hacer en bloque');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setDueDate(editingTask.dueDate || '');
      setWeekDay(editingTask.weekDay || '');
      setTags(Array.isArray(editingTask.tags) ? editingTask.tags.join(', ') : '');
      setContext(editingTask.context || 'personal');
      setUrgent(Boolean(editingTask.urgent));
      setImportant(Boolean(editingTask.important));
      setQ3Mode(editingTask.q3Mode || 'Hacer en bloque');
    } else {
      setTitle('');
      setDescription('');
      setDueDate('');
      setWeekDay('');
      setTags('');
      setContext(defaultContext !== 'all' ? defaultContext : 'personal');
      setUrgent(true);
      setImportant(true);
      setQ3Mode('Hacer en bloque');
    }
  }, [isOpen, editingTask, defaultContext]);

  if (!isOpen) return null;

  const targetQId = getQuadrantId(urgent, important);
  const targetQ = QUADRANTS[targetQId];
  const currentCount = monthCountsByQuadrant?.[targetQId] || 0;
  const sameQuadrantAsEdit =
    editingTask && getQuadrantId(editingTask.urgent, editingTask.important) === targetQId;
  const quotaExceeded = !sameQuadrantAsEdit && currentCount >= MAX_TASKS_PER_QUADRANT;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('El título es obligatorio.');
      return;
    }
    if (quotaExceeded) {
      setError(
        `El cuadrante "${targetQ.title}" ya tiene ${MAX_TASKS_PER_QUADRANT}/${MAX_TASKS_PER_QUADRANT} tareas en ${formatMonthLabel(
          monthKey
        )}.`
      );
      return;
    }

    const payload = {
      id: editingTask ? editingTask.id : uuidv4(),
      title: title.trim().slice(0, 120),
      description: description.trim(),
      dueDate: dueDate || '',
      weekDay: weekDay || '',
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      context,
      urgent,
      important,
      status: editingTask?.status || 'Pendiente',
      completed: editingTask?.completed || false,
      q3Mode,
      monthKey: editingTask?.monthKey || monthKey,
      createdAt: editingTask?.createdAt || new Date().toISOString(),
    };

    onSave(payload, Boolean(editingTask));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141311]/45 dark:bg-black/70 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#141311]/20 dark:border-slate-700 bg-[#FDFCFA] dark:bg-[#161B22] p-5 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#141311] dark:text-white">
              {editingTask ? 'Editar tarea' : 'Nueva tarea'}
            </h2>
            <p className="text-xs text-slate-500">
              {targetQ.title} · {currentCount}/{MAX_TASKS_PER_QUADRANT} en{' '}
              {formatMonthLabel(editingTask?.monthKey || monthKey)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#141311] dark:hover:text-white"
            aria-label="Cerrar"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Toggles booleanos Urgente / Importante */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setUrgent((v) => !v)}
            className={`px-3 py-2.5 rounded-2xl border text-left transition-colors ${
              urgent
                ? 'border-[#F1A73A] bg-[#F1A73A]/15 text-[#9A610C] dark:text-[#FDCC6F]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <span className="block text-[11px] uppercase tracking-wider opacity-75">
              ¿Es urgente?
            </span>
            <span className="text-sm font-bold">{urgent ? 'Sí · Urgente' : 'No urgente'}</span>
          </button>

          <button
            type="button"
            onClick={() => setImportant((v) => !v)}
            className={`px-3 py-2.5 rounded-2xl border text-left transition-colors ${
              important
                ? 'border-[#519AAB] bg-[#519AAB]/15 text-[#2D6978] dark:text-[#8CD2E2]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <span className="block text-[11px] uppercase tracking-wider opacity-75">
              ¿Es importante?
            </span>
            <span className="text-sm font-bold">
              {important ? 'Sí · Importante' : 'No importante'}
            </span>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Título *</label>
            <input
              type="text"
              maxLength={120}
              placeholder="Ej. Preparar entrega del proyecto"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-[#519AAB]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Descripción</label>
            <textarea
              rows={2}
              placeholder="Detalles, enlaces o notas..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-[#519AAB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Contexto</label>
              <select
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-[#519AAB]"
              >
                {CONTEXTS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Etiquetas (opcional)</label>
              <input
                type="text"
                placeholder="examen, factura, hogar"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-[#519AAB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Día de la semana</label>
              <select
                value={weekDay}
                onChange={(e) => setWeekDay(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="">Sin día asignado</option>
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Fecha de vencimiento</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
          </div>

          {targetQId === 'q3' && (
            <div>
              <label className="block text-xs font-semibold mb-1">
                Acción Cuadrante 3 (Posponer / Bloque / Asignar)
              </label>
              <select
                value={q3Mode}
                onChange={(e) => setQ3Mode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#F1A73A]/60 bg-white dark:bg-slate-900 text-sm"
              >
                {Q3_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {(error || quotaExceeded) && (
          <p className="text-xs text-rose-600 dark:text-rose-400">
            {error ||
              `Este cuadrante alcanzó el máximo de ${MAX_TASKS_PER_QUADRANT} tareas para este mes.`}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={quotaExceeded}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141311] dark:bg-[#519AAB] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-40"
          >
            {editingTask ? <Save size={14} strokeWidth={1.5} /> : <Plus size={14} strokeWidth={1.5} />}
            {editingTask ? 'Guardar cambios' : 'Crear tarea'}
          </button>
        </div>
      </form>
    </div>
  );
}
