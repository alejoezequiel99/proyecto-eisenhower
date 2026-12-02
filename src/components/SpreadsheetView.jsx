import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  Sofa,
  Trash2,
} from 'lucide-react';
import {
  CONTEXTS,
  DAYS_OF_WEEK,
  MAX_TASKS_PER_QUADRANT,
  Q3_MODES,
  QUADRANTS,
  TASK_STATUSES,
  validateTaskRow,
} from '../data/eisenhowerConfig';
import { exportQuadrantToExcel } from '../utils/excelAndBackup';

export default function SpreadsheetView({
  quadrantId,
  tasks,
  allQuadrantMonthCount,
  monthKey,
  activeContext,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onSendToVault,
}) {
  const quadrant = QUADRANTS[quadrantId];
  const isFull = allQuadrantMonthCount >= MAX_TASKS_PER_QUADRANT;

  const [newRow, setNewRow] = useState({
    title: '',
    context: activeContext !== 'all' ? activeContext : 'personal',
    status: 'Pendiente',
    weekDay: '',
    dueDate: '',
    q3Mode: 'Hacer en bloque',
    description: '',
  });
  const [newRowError, setNewRowError] = useState('');

  const handleCellChange = (task, field, value) => {
    const next = {
      ...task,
      [field]: value,
      completed: field === 'status' ? value === 'Completada' : task.completed,
    };
    onUpdateTask(next);
  };

  const handleAddRow = (e) => {
    e.preventDefault();
    if (isFull) {
      setNewRowError(`Límite mensual alcanzado (${MAX_TASKS_PER_QUADRANT}/${MAX_TASKS_PER_QUADRANT}).`);
      return;
    }
    const candidate = {
      id: uuidv4(),
      title: newRow.title.trim(),
      description: newRow.description.trim(),
      context: newRow.context,
      status: newRow.status,
      completed: newRow.status === 'Completada',
      weekDay: newRow.weekDay,
      dueDate: newRow.dueDate,
      q3Mode: newRow.q3Mode,
      urgent: quadrant.urgent,
      important: quadrant.important,
      tags: [],
      monthKey,
      createdAt: new Date().toISOString(),
    };
    const errors = validateTaskRow(candidate);
    if (Object.keys(errors).length > 0) {
      setNewRowError(Object.values(errors)[0]);
      return;
    }
    setNewRowError('');
    onAddTask(candidate);
    setNewRow((prev) => ({
      ...prev,
      title: '',
      dueDate: '',
      weekDay: '',
      description: '',
    }));
  };

  return (
    <div className="space-y-3">
      {/* Toolbar estilo Excel */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#141311]/15 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <FileSpreadsheet size={16} strokeWidth={1.5} className="text-[#519AAB]" />
          <span>
            Hoja validada · Máximo{' '}
            <strong className="text-[#141311] dark:text-white">
              {allQuadrantMonthCount}/{MAX_TASKS_PER_QUADRANT}
            </strong>{' '}
            filas este mes
          </span>
        </div>
        <button
          type="button"
          onClick={() => exportQuadrantToExcel({ quadrantId, tasks, monthKey })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[#519AAB] bg-[#519AAB]/10 text-[#2D6978] dark:text-[#8CD2E2] hover:bg-[#519AAB] hover:text-white transition-colors"
        >
          <FileSpreadsheet size={14} strokeWidth={1.5} />
          Exportar Excel (.xls)
        </button>
      </div>

      {/* Tabla tipo Excel con scroll horizontal limpio en móvil */}
      <div className="overflow-x-auto rounded-2xl border border-[#141311]/20 dark:border-slate-700 bg-white dark:bg-[#161B22]">
        <table className="w-full min-w-[760px] text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              <th className="py-2.5 px-2.5 font-semibold w-10 text-center border-r border-slate-200 dark:border-slate-700">
                #
              </th>
              <th className="py-2.5 px-3 font-semibold border-r border-slate-200 dark:border-slate-700">
                Tarea <span className="text-rose-500">*</span>
              </th>
              <th className="py-2.5 px-2.5 font-semibold w-32 border-r border-slate-200 dark:border-slate-700">
                Contexto (Lista)
              </th>
              <th className="py-2.5 px-2.5 font-semibold w-32 border-r border-slate-200 dark:border-slate-700">
                Estado (Lista)
              </th>
              <th className="py-2.5 px-2.5 font-semibold w-28 border-r border-slate-200 dark:border-slate-700">
                Día (Lista)
              </th>
              <th className="py-2.5 px-2.5 font-semibold w-36 border-r border-slate-200 dark:border-slate-700">
                Vencimiento
              </th>
              <th className="py-2.5 px-2.5 font-semibold w-40 border-r border-slate-200 dark:border-slate-700">
                {quadrantId === 'q3' ? 'Modo / Resp.' : 'Notas'}
              </th>
              <th className="py-2.5 px-2.5 font-semibold w-24 text-center">Acción</th>
            </tr>
          </thead>

          <tbody>
            {tasks.map((t, index) => {
              const rowErrors = validateTaskRow(t);
              return (
                <tr
                  key={t.id}
                  className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="py-1.5 px-2 text-center font-mono text-slate-400 border-r border-slate-100 dark:border-slate-800">
                    {index + 1}
                  </td>

                  {/* Celda Título */}
                  <td className="py-1 px-2 border-r border-slate-100 dark:border-slate-800">
                    <input
                      type="text"
                      value={t.title}
                      maxLength={120}
                      onChange={(e) => handleCellChange(t, 'title', e.target.value)}
                      className={`w-full px-2 py-1 rounded-lg bg-transparent focus:outline-none focus:bg-[#FDFCFA] dark:focus:bg-slate-900 border ${
                        rowErrors.title
                          ? 'border-rose-500 text-rose-600'
                          : 'border-transparent focus:border-[#519AAB]'
                      }`}
                      title={rowErrors.title || 'Máx. 120 caracteres'}
                    />
                  </td>

                  {/* Validación Contexto */}
                  <td className="py-1 px-2 border-r border-slate-100 dark:border-slate-800">
                    <select
                      value={t.context}
                      onChange={(e) => handleCellChange(t, 'context', e.target.value)}
                      className="w-full px-1.5 py-1 rounded-lg bg-transparent border border-slate-200/70 dark:border-slate-700 focus:outline-none focus:border-[#519AAB]"
                    >
                      {CONTEXTS.map((c) => (
                        <option key={c.id} value={c.id} className="dark:bg-slate-900">
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Validación Estado */}
                  <td className="py-1 px-2 border-r border-slate-100 dark:border-slate-800">
                    <select
                      value={t.status}
                      onChange={(e) => handleCellChange(t, 'status', e.target.value)}
                      className="w-full px-1.5 py-1 rounded-lg bg-transparent border border-slate-200/70 dark:border-slate-700 focus:outline-none focus:border-[#519AAB]"
                    >
                      {TASK_STATUSES.map((s) => (
                        <option key={s} value={s} className="dark:bg-slate-900">
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Validación Día */}
                  <td className="py-1 px-2 border-r border-slate-100 dark:border-slate-800">
                    <select
                      value={t.weekDay || ''}
                      onChange={(e) => handleCellChange(t, 'weekDay', e.target.value)}
                      className="w-full px-1.5 py-1 rounded-lg bg-transparent border border-slate-200/70 dark:border-slate-700 focus:outline-none focus:border-[#519AAB]"
                    >
                      <option value="" className="dark:bg-slate-900">
                        —
                      </option>
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d} value={d} className="dark:bg-slate-900">
                          {d}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Vencimiento */}
                  <td className="py-1 px-2 border-r border-slate-100 dark:border-slate-800">
                    <input
                      type="date"
                      value={t.dueDate || ''}
                      onChange={(e) => handleCellChange(t, 'dueDate', e.target.value)}
                      className="w-full px-1.5 py-1 rounded-lg bg-transparent border border-slate-200/70 dark:border-slate-700 focus:outline-none focus:border-[#519AAB]"
                    />
                  </td>

                  {/* Q3 Mode o Notas */}
                  <td className="py-1 px-2 border-r border-slate-100 dark:border-slate-800">
                    {quadrantId === 'q3' ? (
                      <select
                        value={t.q3Mode || 'Hacer en bloque'}
                        onChange={(e) => handleCellChange(t, 'q3Mode', e.target.value)}
                        className="w-full px-1.5 py-1 rounded-lg bg-transparent border border-slate-200/70 dark:border-slate-700 focus:outline-none focus:border-[#F1A73A]"
                      >
                        {Q3_MODES.map((m) => (
                          <option key={m} value={m} className="dark:bg-slate-900">
                            {m}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={t.description || ''}
                        placeholder="Nota..."
                        onChange={(e) => handleCellChange(t, 'description', e.target.value)}
                        className="w-full px-2 py-1 rounded-lg bg-transparent border border-transparent focus:border-[#519AAB] focus:outline-none"
                      />
                    )}
                  </td>

                  {/* Acciones */}
                  <td className="py-1 px-2">
                    <div className="flex items-center justify-center gap-1">
                      {quadrantId === 'q4' && onSendToVault ? (
                        <button
                          type="button"
                          onClick={() => onSendToVault(t)}
                          className="p-1 rounded-lg text-[#0E7478] dark:text-[#7CEBEF] hover:bg-[#10C3C8]/15"
                          title="Enviar a Bóveda"
                        >
                          <Sofa size={14} strokeWidth={1.5} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleCellChange(
                              t,
                              'status',
                              t.status === 'Completada' ? 'Pendiente' : 'Completada'
                            )
                          }
                          className={`p-1 rounded-lg ${
                            t.completed ? 'text-emerald-600' : 'text-slate-400 hover:text-emerald-600'
                          }`}
                          title="Completar"
                        >
                          <CheckCircle2 size={14} strokeWidth={1.5} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteTask(t.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600"
                        title="Eliminar"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* Fila de inserción rápida con validación */}
            {!isFull && (
              <tr className="bg-[#FDFCFA] dark:bg-slate-900/40">
                <td className="py-2 px-2 text-center font-mono text-[#519AAB] border-r border-slate-100 dark:border-slate-800">
                  +
                </td>
                <td className="py-1.5 px-2 border-r border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    form="sheet-quick-add"
                    placeholder="Nueva tarea en hoja..."
                    maxLength={120}
                    value={newRow.title}
                    onChange={(e) => setNewRow({ ...newRow, title: e.target.value })}
                    className="w-full px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#519AAB]"
                  />
                </td>
                <td className="py-1.5 px-2 border-r border-slate-100 dark:border-slate-800">
                  <select
                    form="sheet-quick-add"
                    value={newRow.context}
                    onChange={(e) => setNewRow({ ...newRow, context: e.target.value })}
                    className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  >
                    {CONTEXTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-1.5 px-2 border-r border-slate-100 dark:border-slate-800">
                  <select
                    form="sheet-quick-add"
                    value={newRow.status}
                    onChange={(e) => setNewRow({ ...newRow, status: e.target.value })}
                    className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  >
                    {TASK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-1.5 px-2 border-r border-slate-100 dark:border-slate-800">
                  <select
                    form="sheet-quick-add"
                    value={newRow.weekDay}
                    onChange={(e) => setNewRow({ ...newRow, weekDay: e.target.value })}
                    className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="">—</option>
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-1.5 px-2 border-r border-slate-100 dark:border-slate-800">
                  <input
                    type="date"
                    form="sheet-quick-add"
                    value={newRow.dueDate}
                    onChange={(e) => setNewRow({ ...newRow, dueDate: e.target.value })}
                    className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                </td>
                <td className="py-1.5 px-2 border-r border-slate-100 dark:border-slate-800">
                  {quadrantId === 'q3' ? (
                    <select
                      form="sheet-quick-add"
                      value={newRow.q3Mode}
                      onChange={(e) => setNewRow({ ...newRow, q3Mode: e.target.value })}
                      className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      {Q3_MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      form="sheet-quick-add"
                      placeholder="Notas..."
                      value={newRow.description}
                      onChange={(e) => setNewRow({ ...newRow, description: e.target.value })}
                      className="w-full px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    />
                  )}
                </td>
                <td className="py-1.5 px-2 text-center">
                  <form id="sheet-quick-add" onSubmit={handleAddRow}>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141311] dark:bg-[#519AAB] text-white text-xs font-medium hover:opacity-90"
                    >
                      <Plus size={13} strokeWidth={1.5} />
                      Añadir
                    </button>
                  </form>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {newRowError && (
        <p className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle size={14} strokeWidth={1.5} />
          {newRowError}
        </p>
      )}
    </div>
  );
}
