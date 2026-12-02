import { useEffect, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  List,
  Moon,
  Plus,
  Smartphone,
  Sun,
  Upload,
} from 'lucide-react';
import {
  CONTEXTS,
  MAX_TASKS_PER_QUADRANT,
  QUADRANTS,
  formatMonthLabel,
  getCurrentMonthKey,
  getQuadrantId,
  normalizeTask,
  shiftMonth,
} from './data/eisenhowerConfig';
import { exportBackupJson, parseAndValidateBackupJson } from './utils/excelAndBackup';
import Matrix from './components/Matrix';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import ExpandedQuadrant from './components/ExpandedQuadrant';
import FocusModeView from './components/FocusModeView';

export default function App() {
  // Tema oscuro/claro persistido
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return (
      saved ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    );
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Tareas persistidas y normalizadas
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem('tasks');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.map(normalizeTask) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Bóveda de descanso (Cuadrante 4 - Ideas para tiempo libre)
  const [vaultItems, setVaultItems] = useState(() => {
    try {
      const raw = localStorage.getItem('eisenhower_vault');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('eisenhower_vault', JSON.stringify(vaultItems));
  }, [vaultItems]);

  // Mes activo (se renueva automáticamente cada mes con máximo 15 tareas/cuadrante)
  const [activeMonth, setActiveMonth] = useState(getCurrentMonthKey);
  const [activeContext, setActiveContext] = useState('all');
  const [showList, setShowList] = useState(false);
  const [expandedQuadrantId, setExpandedQuadrantId] = useState(null);
  const [focusMode, setFocusMode] = useState(false);

  // Modal crear/editar tarea
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Notificación discreta
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200);
  };

  // PWA install prompt
  const [installPrompt, setInstallPrompt] = useState(null);
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const fileInputRef = useRef(null);

  // Tareas del mes activo
  const monthTasks = useMemo(
    () => tasks.filter((t) => (t.monthKey || getCurrentMonthKey()) === activeMonth),
    [tasks, activeMonth]
  );

  const monthCountsByQuadrant = useMemo(() => {
    const counts = { q1: 0, q2: 0, q3: 0, q4: 0 };
    monthTasks.forEach((t) => {
      const qId = getQuadrantId(t.urgent, t.important);
      counts[qId] += 1;
    });
    return counts;
  }, [monthTasks]);

  // CRUD handlers con control de límite mensual (15 por cuadrante)
  const addTask = (task) => {
    const normalized = normalizeTask({ ...task, monthKey: task.monthKey || activeMonth });
    const qId = getQuadrantId(normalized.urgent, normalized.important);
    const currentInQ = tasks.filter(
      (t) =>
        (t.monthKey || getCurrentMonthKey()) === normalized.monthKey &&
        getQuadrantId(t.urgent, t.important) === qId
    ).length;

    if (currentInQ >= MAX_TASKS_PER_QUADRANT) {
      showToast(`Límite de ${MAX_TASKS_PER_QUADRANT} tareas alcanzado en ${QUADRANTS[qId].title}.`);
      return;
    }
    setTasks((prev) => [...prev, normalized]);
  };

  const updateTask = (updated) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? normalizeTask(updated) : t)));
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const moveToQuadrant = (taskId, targetQuadrantId) => {
    const targetQ = QUADRANTS[targetQuadrantId];
    if (!targetQ) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const currentQId = getQuadrantId(task.urgent, task.important);
    if (currentQId === targetQuadrantId) return;

    const targetMonth = task.monthKey || activeMonth;
    const targetCount = tasks.filter(
      (t) =>
        (t.monthKey || getCurrentMonthKey()) === targetMonth &&
        getQuadrantId(t.urgent, t.important) === targetQuadrantId
    ).length;

    if (targetCount >= MAX_TASKS_PER_QUADRANT) {
      showToast(
        `No se pudo mover: "${targetQ.title}" ya llegó a ${MAX_TASKS_PER_QUADRANT}/${MAX_TASKS_PER_QUADRANT} este mes.`
      );
      return;
    }

    updateTask({
      ...task,
      urgent: targetQ.urgent,
      important: targetQ.important,
    });
  };

  // Bóveda de descanso (Cuadrante 4)
  const sendToVault = (task) => {
    setVaultItems((prev) => [
      {
        id: uuidv4(),
        title: task.title,
        description: task.description || '',
        context: task.context || 'ocio',
        savedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    deleteTask(task.id);
    showToast('Guardada en la Bóveda de Descanso (Ideas para tiempo libre).');
  };

  const restoreFromVault = (item) => {
    const q4Count = monthCountsByQuadrant.q4;
    if (q4Count >= MAX_TASKS_PER_QUADRANT) {
      showToast(`Cuadrante 4 lleno (${MAX_TASKS_PER_QUADRANT}/15) este mes.`);
      return;
    }
    addTask({
      id: uuidv4(),
      title: item.title,
      description: item.description,
      context: item.context || 'ocio',
      urgent: false,
      important: false,
      monthKey: activeMonth,
    });
    setVaultItems((prev) => prev.filter((v) => v.id !== item.id));
  };

  const deleteFromVault = (id) => {
    setVaultItems((prev) => prev.filter((v) => v.id !== id));
  };

  // Respaldo JSON Importar
  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseAndValidateBackupJson(text);
      setTasks(imported.tasks);
      if (imported.vaultItems.length > 0) {
        setVaultItems(imported.vaultItems);
      }
      showToast(`Respaldo importado: ${imported.tasks.length} tareas.`);
    } catch (err) {
      showToast(err.message || 'No se pudo leer el archivo JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const expandedQuadrantTasks = useMemo(() => {
    if (!expandedQuadrantId) return [];
    return monthTasks.filter(
      (t) => getQuadrantId(t.urgent, t.important) === expandedQuadrantId
    );
  }, [monthTasks, expandedQuadrantId]);

  const q1FocusTasks = useMemo(
    () => monthTasks.filter((t) => getQuadrantId(t.urgent, t.important) === 'q1'),
    [monthTasks]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFCFA] dark:bg-[#0E131B] text-[#141311] dark:text-slate-100">
      {/* Header Mobile-First */}
      <header className="sticky top-0 z-30 border-b border-[#141311]/10 dark:border-slate-800 bg-white/90 dark:bg-[#161B22]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col gap-2.5">
          {/* Fila superior: Marca + Mes + Acciones */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="grid grid-cols-2 gap-0.5 w-7 h-7 p-1 rounded-xl border border-[#141311]/20 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 shrink-0">
                <span className="rounded-[2px] bg-[#F1A73A]" />
                <span className="rounded-[2px] bg-[#519AAB]" />
                <span className="rounded-[2px] bg-[#FDCC6F]" />
                <span className="rounded-[2px] bg-[#10C3C8]" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold tracking-tight leading-tight">
                  Matriz de Eisenhower
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  Toca cualquier cuadrante para abrirlo y gestionar tus tareas
                </p>
              </div>
            </div>

            {/* Selector de mes (renovación mensual de 15/cuadrante) */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FDFCFA] dark:bg-slate-900 px-1.5 py-1">
              <button
                type="button"
                onClick={() => setActiveMonth((m) => shiftMonth(m, -1))}
                className="p-1 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800"
                aria-label="Mes anterior"
              >
                <ChevronLeft size={15} strokeWidth={1.5} />
              </button>
              <span className="px-2 text-xs font-semibold min-w-[105px] text-center">
                {formatMonthLabel(activeMonth)}
              </span>
              <button
                type="button"
                onClick={() => setActiveMonth((m) => shiftMonth(m, 1))}
                className="p-1 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800"
                aria-label="Mes siguiente"
              >
                <ChevronRight size={15} strokeWidth={1.5} />
              </button>
            </div>

            {/* Botonera derecha */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141311] dark:bg-[#519AAB] text-white text-xs font-semibold hover:opacity-90 transition"
              >
                <Plus size={15} strokeWidth={1.5} />
                <span>Nueva</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFocusMode(false);
                  setShowList((s) => !s);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:border-[#519AAB] transition-colors"
                title={showList ? 'Ver Matriz 2x2' : 'Ver Lista completa'}
              >
                {showList ? (
                  <>
                    <LayoutGrid size={15} strokeWidth={1.5} />
                    <span className="hidden sm:inline">Matriz</span>
                  </>
                ) : (
                  <>
                    <List size={15} strokeWidth={1.5} />
                    <span className="hidden sm:inline">Lista</span>
                  </>
                )}
              </button>

              {/* Botones discretos de respaldo JSON */}
              <button
                type="button"
                onClick={() => exportBackupJson({ tasks, vaultItems })}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#519AAB]"
                title="Exportar respaldo (.json)"
                aria-label="Exportar respaldo JSON"
              >
                <Download size={15} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#519AAB]"
                title="Importar respaldo (.json)"
                aria-label="Importar respaldo JSON"
              >
                <Upload size={15} strokeWidth={1.5} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />

              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallApp}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#10C3C8] text-[#0E7478] dark:text-[#7CEBEF] text-xs font-medium"
                  title="Instalar como App"
                >
                  <Smartphone size={14} strokeWidth={1.5} />
                  <span className="hidden md:inline">Instalar</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#F1A73A]"
                aria-label="Cambiar modo oscuro/claro"
                title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              >
                {theme === 'dark' ? (
                  <Sun size={16} strokeWidth={1.5} className="text-[#FDCC6F]" />
                ) : (
                  <Moon size={16} strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>

          {/* Filtro rápido de contextos separados */}
          {!focusMode && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[11px] font-medium text-slate-400 shrink-0 mr-1">
                Contexto:
              </span>
              <button
                type="button"
                onClick={() => setActiveContext('all')}
                className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  activeContext === 'all'
                    ? 'bg-[#141311] text-white dark:bg-white dark:text-[#141311]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'
                }`}
              >
                Todos
              </button>
              {CONTEXTS.map((ctx) => {
                const isSelected = activeContext === ctx.id;
                return (
                  <button
                    key={ctx.id}
                    type="button"
                    onClick={() => setActiveContext(ctx.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#519AAB] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-white' : ctx.dot
                      }`}
                    />
                    {ctx.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-2.5 sm:px-6 py-3 sm:py-5">
        {focusMode ? (
          <FocusModeView
            tasks={q1FocusTasks}
            monthKey={activeMonth}
            onUpdateTask={updateTask}
            onExitFocus={() => setFocusMode(false)}
          />
        ) : showList ? (
          <TaskList
            tasks={monthTasks}
            monthKey={activeMonth}
            activeContext={activeContext}
            onUpdateTask={updateTask}
            onDeleteTask={deleteTask}
            onEditTask={(task) => {
              setEditingTask(task);
              setFormOpen(true);
            }}
            onMoveToQuadrant={moveToQuadrant}
            onSendToVault={sendToVault}
          />
        ) : (
          <Matrix
            tasks={monthTasks}
            vaultCount={vaultItems.length}
            activeContext={activeContext}
            onOpenQuadrant={(qId) => setExpandedQuadrantId(qId)}
            onMoveToQuadrant={moveToQuadrant}
            onActivateFocusMode={() => setFocusMode(true)}
          />
        )}
      </main>

      {/* Sector Expandido al apretar cualquier imagen/cuadrante */}
      {expandedQuadrantId && (
        <ExpandedQuadrant
          quadrantId={expandedQuadrantId}
          tasks={expandedQuadrantTasks}
          vaultItems={vaultItems}
          monthKey={activeMonth}
          initialContext={activeContext}
          onClose={() => setExpandedQuadrantId(null)}
          onAddTask={addTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onEditTask={(task) => {
            setEditingTask(task);
            setFormOpen(true);
          }}
          onMoveToQuadrant={moveToQuadrant}
          onSendToVault={sendToVault}
          onRestoreFromVault={restoreFromVault}
          onDeleteFromVault={deleteFromVault}
          onActivateFocusMode={() => setFocusMode(true)}
        />
      )}

      {/* Modal Crear / Editar */}
      <TaskForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSave={(payload, isEdit) => {
          if (isEdit) updateTask(payload);
          else addTask(payload);
        }}
        editingTask={editingTask}
        monthKey={activeMonth}
        monthCountsByQuadrant={monthCountsByQuadrant}
        defaultContext={activeContext}
      />

      {/* Toast discreto */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-2xl bg-[#141311] dark:bg-white text-white dark:text-[#141311] text-xs font-medium border border-white/15">
          {toast}
        </div>
      )}
    </div>
  );
}
