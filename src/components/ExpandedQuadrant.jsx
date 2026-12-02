import { useEffect, useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  FileSpreadsheet,
  LayoutGrid,
  Plus,
  RotateCcw,
  Sofa,
  Trash2,
} from 'lucide-react';
import {
  CONTEXTS,
  DAYS_OF_WEEK,
  MAX_TASKS_PER_QUADRANT,
  Q3_MODES,
  QUADRANTS,
  formatMonthLabel,
  getDayOrder,
} from '../data/eisenhowerConfig';
import TaskCard from './TaskCard';
import SpreadsheetView from './SpreadsheetView';

export default function ExpandedQuadrant({
  quadrantId,
  tasks,
  vaultItems,
  monthKey,
  initialContext = 'all',
  onClose,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onEditTask,
  onMoveToQuadrant,
  onSendToVault,
  onRestoreFromVault,
  onDeleteFromVault,
  onActivateFocusMode,
}) {
  const quadrant = QUADRANTS[quadrantId];
  const [selectedContext, setSelectedContext] = useState(initialContext || 'all');
  const [viewMode, setViewMode] = useState(quadrantId === 'q2' ? 'cards' : 'cards');
  const [showVault, setShowVault] = useState(false);

  // Quick creator inside the expanded quadrant
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [weekDay, setWeekDay] = useState('');
  const [q3Mode, setQ3Mode] = useState('Hacer en bloque');
  const [formContext, setFormContext] = useState(
    initialContext && initialContext !== 'all' ? initialContext : 'personal'
  );
  const [quotaError, setQuotaError] = useState('');

  useEffect(() => {
    if (selectedContext !== 'all') {
      setFormContext(selectedContext);
    }
  }, [selectedContext]);

  const monthCount = tasks.length;
  const isFull = monthCount >= MAX_TASKS_PER_QUADRANT;

  const contextCounts = useMemo(() => {
    const map = { all: tasks.length, laboral: 0, estudiantil: 0, personal: 0, ocio: 0 };
    tasks.forEach((t) => {
      if (map[t.context] !== undefined) map[t.context] += 1;
    });
    return map;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const list =
      selectedContext === 'all'
        ? tasks
        : tasks.filter((t) => t.context === selectedContext);

    if (quadrantId === 'q2') {
      return [...list].sort((a, b) => {
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return getDayOrder(a.weekDay) - getDayOrder(b.weekDay);
      });
    }
    return list;
  }, [tasks, selectedContext, quadrantId]);

  const handleQuickCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (isFull) {
      setQuotaError(
        `Alcanzaste el límite de ${MAX_TASKS_PER_QUADRANT} tareas en este cuadrante para ${formatMonthLabel(
          monthKey
        )}.`
      );
      return;
    }

    onAddTask({
      id: uuidv4(),
      title: title.trim().slice(0, 120),
      description: description.trim(),
      dueDate: dueDate || '',
      weekDay: weekDay || '',
      tags: [],
      context: formContext,
      urgent: quadrant.urgent,
      important: quadrant.important,
      status: 'Pendiente',
      completed: false,
      q3Mode: quadrantId === 'q3' ? q3Mode : 'Hacer en bloque',
      monthKey,
      createdAt: new Date().toISOString(),
    });

    setTitle('');
    setDescription('');
    setDueDate('');
    setWeekDay('');
    setQuotaError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141311]/45 dark:bg-black/70 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-5xl h-[94vh] sm:h-auto sm:max-h-[90vh] bg-[#FDFCFA] dark:bg-[#0E131B] rounded-t-3xl sm:rounded-3xl border border-[#141311]/20 dark:border-slate-700 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del sector expandido */}
        <header className="px-4 py-3.5 sm:px-6 sm:py-4 bg-white dark:bg-[#161B22] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#519AAB] text-slate-700 dark:text-slate-200 transition-colors shrink-0"
              aria-label="Volver a la matriz"
            >
              <ArrowLeft size={18} strokeWidth={1.5} />
            </button>

            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 p-1 shrink-0 overflow-hidden hidden xs:block sm:block">
              <img
                src={quadrant.image}
                alt={quadrant.imageAlt}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-[#141311] dark:text-white truncate">
                  {quadrant.title}
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${quadrant.pillClass}`}
                >
                  {monthCount} / {MAX_TASKS_PER_QUADRANT} · {formatMonthLabel(monthKey)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {quadrant.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {quadrantId === 'q1' && onActivateFocusMode && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onActivateFocusMode();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F1A73A] text-white text-xs font-semibold hover:opacity-90 transition"
              >
                <Clock size={14} strokeWidth={1.5} />
                Modo Enfoque
              </button>
            )}

            {quadrantId === 'q4' && (
              <button
                type="button"
                onClick={() => setShowVault((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#10C3C8] bg-[#10C3C8]/10 text-[#0E7478] dark:text-[#7CEBEF] text-xs font-semibold hover:bg-[#10C3C8]/20 transition"
              >
                <Sofa size={14} strokeWidth={1.5} />
                Bóveda ({vaultItems.length})
                {showVault ? (
                  <ChevronUp size={14} strokeWidth={1.5} />
                ) : (
                  <ChevronDown size={14} strokeWidth={1.5} />
                )}
              </button>
            )}
          </div>
        </header>

        {/* Barra de contextos separados + Selector de vista (Flat / Excel / Calendario) */}
        <div className="px-4 sm:px-6 py-3 bg-white/70 dark:bg-[#161B22]/70 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Contextos separados */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setSelectedContext('all')}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                selectedContext === 'all'
                  ? 'border-[#141311] bg-[#141311] text-white dark:border-white dark:bg-white dark:text-[#141311]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#519AAB]'
              }`}
            >
              Todos ({contextCounts.all})
            </button>
            {CONTEXTS.map((ctx) => {
              const active = selectedContext === ctx.id;
              return (
                <button
                  key={ctx.id}
                  type="button"
                  onClick={() => setSelectedContext(ctx.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    active
                      ? 'border-[#519AAB] bg-[#519AAB] text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#519AAB]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : ctx.dot}`}
                  />
                  {ctx.label} ({contextCounts[ctx.id]})
                </button>
              );
            })}
          </div>

          {/* Vista Tarjetas vs Hoja Excel vs Calendario */}
          <div className="inline-flex self-start rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100/70 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-[#161B22] text-[#141311] dark:text-white'
                  : 'text-slate-500'
              }`}
            >
              <LayoutGrid size={13} strokeWidth={1.5} />
              Tarjetas
            </button>
            <button
              type="button"
              onClick={() => setViewMode('excel')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                viewMode === 'excel'
                  ? 'bg-white dark:bg-[#161B22] text-[#141311] dark:text-white'
                  : 'text-slate-500'
              }`}
            >
              <FileSpreadsheet size={13} strokeWidth={1.5} />
              Hoja Excel
            </button>
            {quadrantId === 'q2' && (
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                  viewMode === 'calendar'
                    ? 'bg-white dark:bg-[#161B22] text-[#141311] dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                <Calendar size={13} strokeWidth={1.5} />
                Calendario
              </button>
            )}
          </div>
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Bóveda de descanso (solo Q4 cuando se abre) */}
          {quadrantId === 'q4' && showVault && (
            <div className="rounded-2xl border border-[#10C3C8]/60 bg-[#10C3C8]/5 dark:bg-[#10C3C8]/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sofa size={18} strokeWidth={1.5} className="text-[#10C3C8]" />
                  <div>
                    <h3 className="text-sm font-bold text-[#141311] dark:text-white">
                      Bóveda de Descanso · Ideas para tiempo libre
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Películas, juegos o hobbies guardados sin saturar tus pendientes.
                    </p>
                  </div>
                </div>
              </div>

              {vaultItems.length === 0 ? (
                <p className="text-xs text-slate-500 italic">
                  Aún no guardaste ideas aquí. Usa el botón &ldquo;A Bóveda&rdquo; en cualquier tarjeta.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {vaultItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161B22] p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{item.title}</p>
                        {item.description && (
                          <p className="text-[11px] text-slate-500 truncate">{item.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onRestoreFromVault(item)}
                          className="p-1.5 rounded-lg text-[#519AAB] hover:bg-[#519AAB]/10"
                          title="Devolver al Cuadrante 4"
                        >
                          <RotateCcw size={14} strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFromVault(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                          title="Eliminar de la bóveda"
                        >
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Formulario rápido para escribir tareas dentro del sector */}
          {viewMode !== 'excel' && (
            <form
              onSubmit={handleQuickCreate}
              className="rounded-2xl border border-[#141311]/15 dark:border-slate-700 bg-white dark:bg-[#161B22] p-3.5 sm:p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Agregar tarea en {quadrant.shortTitle}
                </span>
                <span className="text-[11px] text-slate-400">
                  Cupo mensual: {monthCount}/{MAX_TASKS_PER_QUADRANT}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  placeholder={
                    isFull
                      ? `Límite de ${MAX_TASKS_PER_QUADRANT} tareas alcanzado este mes`
                      : 'Escribe una tarea...'
                  }
                  disabled={isFull}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-sm focus:outline-none focus:border-[#519AAB] disabled:opacity-50"
                  required
                />

                <select
                  aria-label="Contexto"
                  disabled={isFull}
                  value={formContext}
                  onChange={(e) => setFormContext(e.target.value)}
                  className="sm:col-span-2 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-xs focus:outline-none focus:border-[#519AAB]"
                >
                  {CONTEXTS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>

                {quadrantId === 'q2' ? (
                  <>
                    <select
                      aria-label="Día de la semana"
                      disabled={isFull}
                      value={weekDay}
                      onChange={(e) => setWeekDay(e.target.value)}
                      className="sm:col-span-2 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-xs"
                    >
                      <option value="">Día semanal...</option>
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      disabled={isFull}
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="sm:col-span-2 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-xs"
                    />
                  </>
                ) : quadrantId === 'q3' ? (
                  <select
                    aria-label="Modo o responsable"
                    disabled={isFull}
                    value={q3Mode}
                    onChange={(e) => setQ3Mode(e.target.value)}
                    className="sm:col-span-4 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-xs"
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
                    disabled={isFull}
                    placeholder="Detalle opcional..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-xs focus:outline-none focus:border-[#519AAB]"
                  />
                )}

                <button
                  type="submit"
                  disabled={isFull}
                  className="sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#141311] dark:bg-[#519AAB] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-40 transition"
                  title="Añadir tarea"
                >
                  <Plus size={16} strokeWidth={1.5} />
                  <span className="sm:hidden">Añadir</span>
                </button>
              </div>

              {quotaError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{quotaError}</p>
              )}
            </form>
          )}

          {/* Contenido principal según vista */}
          {viewMode === 'excel' ? (
            <SpreadsheetView
              quadrantId={quadrantId}
              tasks={filteredTasks}
              allQuadrantMonthCount={monthCount}
              monthKey={monthKey}
              activeContext={selectedContext}
              onAddTask={onAddTask}
              onUpdateTask={onUpdateTask}
              onDeleteTask={onDeleteTask}
              onSendToVault={quadrantId === 'q4' ? onSendToVault : undefined}
            />
          ) : viewMode === 'calendar' && quadrantId === 'q2' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {DAYS_OF_WEEK.map((day) => {
                  const dayTasks = filteredTasks.filter((t) => t.weekDay === day);
                  return (
                    <div
                      key={day}
                      className="rounded-2xl border border-[#141311]/15 dark:border-slate-700 bg-white dark:bg-[#161B22] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                        <span className="text-xs font-bold text-[#519AAB]">{day}</span>
                        <span className="text-[11px] text-slate-400">{dayTasks.length}</span>
                      </div>
                      {dayTasks.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic py-2">Libre</p>
                      ) : (
                        <div className="space-y-2">
                          {dayTasks.map((t) => (
                            <TaskCard
                              key={t.id}
                              task={t}
                              quadrantId={quadrantId}
                              onUpdate={onUpdateTask}
                              onDelete={onDeleteTask}
                              onEdit={onEditTask}
                              onMoveToQuadrant={onMoveToQuadrant}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                {/* Sin día asignado */}
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-[#161B22]/60 p-3 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <span className="text-xs font-bold text-slate-500">Sin día asignado</span>
                    <span className="text-[11px] text-slate-400">
                      {filteredTasks.filter((t) => !t.weekDay).length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {filteredTasks
                      .filter((t) => !t.weekDay)
                      .map((t) => (
                        <TaskCard
                          key={t.id}
                          task={t}
                          quadrantId={quadrantId}
                          onUpdate={onUpdateTask}
                          onDelete={onDeleteTask}
                          onEdit={onEditTask}
                          onMoveToQuadrant={onMoveToQuadrant}
                        />
                      ))}
                  </div>
                </div>
              </div>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 py-10 px-4 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No hay tareas en este contexto para {formatMonthLabel(monthKey)}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTasks.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  quadrantId={quadrantId}
                  onUpdate={onUpdateTask}
                  onDelete={onDeleteTask}
                  onEdit={onEditTask}
                  onMoveToQuadrant={onMoveToQuadrant}
                  onSendToVault={quadrantId === 'q4' ? onSendToVault : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
