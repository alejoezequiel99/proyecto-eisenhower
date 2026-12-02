import { useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Layers,
  Maximize2,
  Sofa,
  Calendar,
} from 'lucide-react';
import {
  CONTEXTS,
  MAX_TASKS_PER_QUADRANT,
  QUADRANTS,
  QUADRANT_ORDER,
  getQuadrantId,
} from '../data/eisenhowerConfig';

export default function Matrix({
  tasks,
  vaultCount,
  activeContext,
  onOpenQuadrant,
  onMoveToQuadrant,
  onActivateFocusMode,
}) {
  const [dragOverId, setDragOverId] = useState(null);

  const getQuadrantTasks = (qId) =>
    tasks.filter((t) => {
      const id = getQuadrantId(t.urgent, t.important);
      if (id !== qId) return false;
      if (activeContext !== 'all' && t.context !== activeContext) return false;
      return true;
    });

  // Total de tareas del mes en el cuadrante (sin filtro de contexto, para respetar el cupo 15/15)
  const getQuadrantMonthTotal = (qId) =>
    tasks.filter((t) => getQuadrantId(t.urgent, t.important) === qId).length;

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDrop = (e, targetQuadrantId) => {
    e.preventDefault();
    setDragOverId(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onMoveToQuadrant(taskId, targetQuadrantId);
    }
  };

  return (
    <section
      aria-label="Matriz de Eisenhower 2x2"
      className="relative flex-1 flex flex-col justify-center rounded-3xl border border-[#141311]/15 dark:border-slate-800 bg-white dark:bg-[#111620] p-2.5 sm:p-5 overflow-hidden"
    >
      {/* Acentos orgánicos de esquina inspirados en Eisenhower-Matrix.jpg */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 100"
        className="pointer-events-none absolute -top-2 -left-2 w-28 sm:w-44 opacity-80 dark:opacity-35"
      >
        <path d="M0,0 L160,0 C110,45 55,15 0,55 Z" fill="#F28B7D" />
        <path
          d="M0,78 C55,48 125,85 185,10"
          fill="none"
          stroke="#F28B7D"
          strokeWidth="2.5"
          opacity="0.55"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 120"
        className="pointer-events-none absolute -top-2 -right-2 w-28 sm:w-44 opacity-85 dark:opacity-35"
      >
        <path
          d="M200,0 L45,0 C70,45 120,25 140,70 C155,105 185,95 200,85 Z"
          fill="#10C3C8"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 100"
        className="pointer-events-none absolute -bottom-2 -left-2 w-28 sm:w-44 opacity-85 dark:opacity-30"
      >
        <path d="M0,100 L150,100 C110,55 45,70 0,30 Z" fill="#FDCC6F" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 200"
        className="pointer-events-none absolute bottom-4 -right-2 w-14 sm:w-20 opacity-60 dark:opacity-25"
      >
        <path
          d="M110,10 C60,55 110,120 40,190"
          fill="none"
          stroke="#519AAB"
          strokeWidth="3"
        />
      </svg>

      {/* Etiqueta fija superior: IMPORTANTE */}
      <div className="relative z-10 flex justify-center pb-1.5 sm:pb-2">
        <span className="px-3 py-0.5 rounded-full bg-white/95 dark:bg-[#161B22] border border-[#141311]/15 dark:border-slate-700 text-xs sm:text-sm font-bold tracking-tight text-[#141311] dark:text-white">
          Importante
        </span>
      </div>

      {/* Zona central con etiquetas laterales + Grid 2x2 + ejes con flechas */}
      <div className="relative z-10 flex items-stretch gap-1 sm:gap-3 flex-1">
        {/* Etiqueta fija izquierda: URGENTE */}
        <div className="flex items-center justify-center shrink-0 w-6 sm:w-20">
          <span className=" -rotate-90 sm:rotate-0 whitespace-nowrap px-2 py-0.5 rounded-full bg-white/95 dark:bg-[#161B22] border border-[#141311]/15 dark:border-slate-700 text-[11px] sm:text-sm font-bold text-[#141311] dark:text-white">
            Urgente
          </span>
        </div>

        {/* Contenedor Grid 2x2 + Ejes cruzados con flechas */}
        <div className="relative flex-1 grid grid-cols-2 grid-rows-2 gap-3 sm:gap-6 p-1 sm:p-3">
          {/* Eje vertical central con flechas arriba y abajo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 flex flex-col items-center justify-between py-0.5 z-20"
          >
            <svg width="14" height="10" viewBox="0 0 14 10" className="text-[#141311] dark:text-slate-200">
              <path d="M7 1L13 8.5M7 1L1 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
            <div className="w-[2px] flex-1 bg-[#141311] dark:bg-slate-300/80" />
            <svg width="14" height="10" viewBox="0 0 14 10" className="text-[#141311] dark:text-slate-200">
              <path d="M7 9L13 1.5M7 9L1 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          {/* Eje horizontal central con flechas izquierda y derecha */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-between px-0.5 z-20"
          >
            <svg width="10" height="14" viewBox="0 0 10 14" className="text-[#141311] dark:text-slate-200">
              <path d="M1 7L8.5 1M1 7L8.5 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
            <div className="h-[2px] flex-1 bg-[#141311] dark:bg-slate-300/80" />
            <svg width="10" height="14" viewBox="0 0 10 14" className="text-[#141311] dark:text-slate-200">
              <path d="M9 7L1.5 1M9 7L1.5 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          {/* Los 4 Cuadrantes */}
          {QUADRANT_ORDER.map((qId) => {
            const q = QUADRANTS[qId];
            const list = getQuadrantTasks(qId);
            const monthTotal = getQuadrantMonthTotal(qId);
            const pendingCount = list.filter((t) => !t.completed).length;
            const previewTasks = list.slice(0, 3);
            const progressPct = Math.min(100, (monthTotal / MAX_TASKS_PER_QUADRANT) * 100);
            const isDragTarget = dragOverId === qId;

            return (
              <div
                key={qId}
                role="button"
                tabIndex={0}
                onClick={() => onOpenQuadrant(qId)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenQuadrant(qId);
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverId(qId);
                }}
                onDragLeave={() => setDragOverId(null)}
                onDrop={(e) => handleDrop(e, qId)}
                className={`group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border bg-[#FDFCFA]/95 dark:bg-[#161B22]/95 p-2.5 sm:p-4 text-left cursor-pointer transition-all focus:outline-none ${
                  isDragTarget
                    ? 'border-[#519AAB] ring-2 ring-[#519AAB]/40 scale-[1.01]'
                    : `border-[#141311]/12 dark:border-slate-700/80 ${q.ringClass}`
                }`}
              >
                {/* Cabecera del cuadrante */}
                <div className="flex items-start justify-between gap-1.5 mb-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-xs sm:text-base font-bold text-[#141311] dark:text-white truncate">
                        {q.title}
                      </h2>
                      <span
                        className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold ${q.pillClass}`}
                      >
                        {monthTotal}/{MAX_TASKS_PER_QUADRANT}
                      </span>
                    </div>
                    <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {pendingCount} pendiente{pendingCount !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {/* Acciones directas por cuadrante */}
                  <div className="flex items-center gap-1 shrink-0">
                    {qId === 'q1' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onActivateFocusMode();
                        }}
                        className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#F1A73A]/15 text-[#9A610C] dark:text-[#FDCC6F] text-[11px] font-semibold hover:bg-[#F1A73A] hover:text-white transition-colors"
                        title="Modo Enfoque (oculta los demás cuadrantes)"
                      >
                        <Maximize2 size={12} strokeWidth={1.5} />
                        Enfoque
                      </button>
                    )}
                    {qId === 'q4' && vaultCount > 0 && (
                      <span
                        className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#10C3C8]/15 text-[#0E7478] dark:text-[#7CEBEF] text-[11px] font-medium"
                        title="Ideas guardadas en la Bóveda de descanso"
                      >
                        <Sofa size={12} strokeWidth={1.5} />
                        {vaultCount}
                      </span>
                    )}
                    <span className="p-1 rounded-lg text-slate-400 group-hover:text-[#519AAB] transition-colors">
                      <ArrowUpRight size={15} strokeWidth={1.5} />
                    </span>
                  </div>
                </div>

                {/* Ilustración de la foto (clickeable para expandir el sector) */}
                <div className="flex flex-col lg:flex-row items-center gap-2.5 sm:gap-3 my-auto">
                  <div className="w-full max-w-[125px] sm:max-w-[165px] lg:w-36 aspect-[4/3] rounded-2xl bg-white border border-slate-200/80 dark:border-slate-700 p-1.5 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-[1.02] transition-transform">
                    <img
                      src={q.image}
                      alt={q.imageAlt}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Vista previa de tareas en escritorio / resumen compacto en móvil */}
                  <div className="w-full flex-1 min-w-0 space-y-1.5">
                    {previewTasks.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 px-2.5 py-2 text-[11px] text-slate-400 dark:text-slate-500 text-center sm:text-left">
                        Toca para abrir y escribir tareas
                      </div>
                    ) : (
                      <ul className="space-y-1">
                        {previewTasks.map((t) => {
                          const ctx = CONTEXTS.find((c) => c.id === t.context);
                          return (
                            <li
                              key={t.id}
                              draggable
                              onDragStart={(e) => {
                                e.stopPropagation();
                                handleDragStart(e, t.id);
                              }}
                              className={`flex items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 px-2 py-1 text-[11px] ${
                                t.completed ? 'opacity-55 line-through' : ''
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  ctx?.dot || 'bg-slate-400'
                                }`}
                              />
                              <span className="truncate flex-1 font-medium text-[#141311] dark:text-slate-200">
                                {t.title}
                              </span>
                              {qId === 'q1' && (
                                <Clock size={11} strokeWidth={1.5} className="text-[#F1A73A] shrink-0 hidden sm:inline" />
                              )}
                              {qId === 'q2' && t.weekDay && (
                                <span className="hidden md:inline-flex items-center gap-0.5 text-[10px] text-[#519AAB] shrink-0">
                                  <Calendar size={10} strokeWidth={1.5} />
                                  {t.weekDay.slice(0, 3)}
                                </span>
                              )}
                              {qId === 'q3' && t.q3Mode && (
                                <span className="hidden md:inline-flex items-center gap-0.5 text-[10px] text-amber-600 dark:text-amber-300 shrink-0">
                                  <Layers size={10} strokeWidth={1.5} />
                                </span>
                              )}
                            </li>
                          );
                        })}
                        {list.length > 3 && (
                          <li className="text-[10px] text-[#519AAB] font-medium pl-1">
                            + {list.length - 3} más en este sector...
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Barra de progreso mensual 0..15 */}
                <div className="mt-2.5 pt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${q.barClass}`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-slate-400 hidden sm:inline">
                    Abrir sector
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Etiqueta fija derecha: NO URGENTE */}
        <div className="flex items-center justify-center shrink-0 w-6 sm:w-20">
          <span className="rotate-90 sm:rotate-0 whitespace-nowrap px-2 py-0.5 rounded-full bg-white/95 dark:bg-[#161B22] border border-[#141311]/15 dark:border-slate-700 text-[11px] sm:text-sm font-bold text-[#141311] dark:text-white">
            No Urgente
          </span>
        </div>
      </div>

      {/* Etiqueta fija inferior: NO IMPORTANTE */}
      <div className="relative z-10 flex justify-center pt-1.5 sm:pt-2">
        <span className="px-3 py-0.5 rounded-full bg-white/95 dark:bg-[#161B22] border border-[#141311]/15 dark:border-slate-700 text-xs sm:text-sm font-bold tracking-tight text-[#141311] dark:text-white">
          No Importante
        </span>
      </div>
    </section>
  );
}
