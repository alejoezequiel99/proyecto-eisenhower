import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { CONTEXTS, QUADRANTS, formatMonthLabel } from '../data/eisenhowerConfig';

export default function FocusModeView({
  tasks,
  monthKey,
  onUpdateTask,
  onExitFocus,
}) {
  const q1 = QUADRANTS.q1;
  const [now, setNow] = useState(() => new Date());
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const pending = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="flex-1 flex flex-col gap-5 max-w-4xl w-full mx-auto py-2">
      {/* Banner superior Modo Enfoque */}
      <div className="rounded-3xl border border-[#F1A73A]/60 bg-white dark:bg-[#161B22] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-slate-200 p-1 shrink-0 overflow-hidden">
            <img
              src={q1.image}
              alt={q1.imageAlt}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F1A73A]/20 text-[#9A610C] dark:text-[#FDCC6F] mb-1">
              <Clock size={13} strokeWidth={1.5} />
              Modo Enfoque · Cuadrante 1
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#141311] dark:text-white">
              Hacer Primero ({formatMonthLabel(monthKey)})
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Los otros 3 cuadrantes están ocultos para eliminar distracciones.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExitFocus}
          className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2 rounded-2xl border border-[#141311]/20 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 text-sm font-medium hover:border-[#519AAB] transition-colors"
        >
          <Minimize2 size={16} strokeWidth={1.5} />
          Salir del Modo Enfoque
        </button>
      </div>

      {/* Reloj en vivo + Temporizador de enfoque */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#141311]/15 dark:border-slate-700 bg-white dark:bg-[#161B22] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Hora actual</p>
            <p className="text-3xl font-bold tabular-nums text-[#141311] dark:text-white mt-0.5">
              {now.toLocaleTimeString('es-AR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#519AAB]/15 text-[#519AAB] flex items-center justify-center">
            <Clock size={24} strokeWidth={1.5} />
          </div>
        </div>

        <div className="rounded-2xl border border-[#141311]/15 dark:border-slate-700 bg-white dark:bg-[#161B22] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Bloque de enfoque</p>
            <p className="text-3xl font-bold tabular-nums text-[#F1A73A] mt-0.5">
              {mins}:{secs}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141311] dark:bg-[#F1A73A] text-white dark:text-[#141311] text-xs font-semibold hover:opacity-90"
            >
              {running ? <Pause size={14} strokeWidth={1.5} /> : <Play size={14} strokeWidth={1.5} />}
              {running ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(25 * 60);
              }}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#519AAB]"
              title="Reiniciar 25 min"
            >
              <RotateCcw size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Lista de urgentes */}
      <div className="rounded-3xl border border-[#141311]/15 dark:border-slate-700 bg-white dark:bg-[#161B22] p-4 sm:p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">
            Pendientes urgentes ({pending.length})
          </h3>
          <span className="text-xs text-slate-500">
            Completadas: {completed.length}
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No tienes tareas urgentes pendientes este mes. ¡Buen trabajo!
          </div>
        ) : (
          <div className="space-y-2.5">
            {pending.map((task) => {
              const ctx = CONTEXTS.find((c) => c.id === task.context) || CONTEXTS[2];
              return (
                <div
                  key={task.id}
                  className="rounded-2xl border border-[#141311]/15 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FDFCFA] dark:bg-slate-900/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${ctx.badgeBg}`}>
                        {ctx.label}
                      </span>
                      {task.dueDate && (
                        <span className="text-xs text-slate-500">{task.dueDate}</span>
                      )}
                    </div>
                    <p className="font-semibold text-base text-[#141311] dark:text-white">
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTask({ ...task, completed: true, status: 'Completada' })
                    }
                    className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F1A73A] text-white text-xs font-semibold hover:opacity-90 transition"
                  >
                    <CheckCircle2 size={15} strokeWidth={1.5} />
                    Completar ya
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
