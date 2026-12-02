import q1Img from '../assets/q1.png';
import q2Img from '../assets/q2.png';
import q3Img from '../assets/q3.png';
import q4Img from '../assets/q4.png';

export const MAX_TASKS_PER_QUADRANT = 15;

export const CONTEXTS = [
  {
    id: 'laboral',
    label: 'Laboral',
    badgeBg: 'bg-[#519AAB]/15 text-[#2F6D7D] dark:bg-[#519AAB]/25 dark:text-[#8CD2E2]',
    border: 'border-[#519AAB]/40',
    dot: 'bg-[#519AAB]',
  },
  {
    id: 'estudiantil',
    label: 'Estudiantil',
    badgeBg: 'bg-[#F1A73A]/15 text-[#9A610C] dark:bg-[#F1A73A]/25 dark:text-[#FDCC6F]',
    border: 'border-[#F1A73A]/40',
    dot: 'bg-[#F1A73A]',
  },
  {
    id: 'personal',
    label: 'Personal',
    badgeBg: 'bg-[#F28B7D]/20 text-[#9B3D30] dark:bg-[#F28B7D]/25 dark:text-[#F8B4AA]',
    border: 'border-[#F28B7D]/40',
    dot: 'bg-[#F28B7D]',
  },
  {
    id: 'ocio',
    label: 'Ocio',
    badgeBg: 'bg-[#10C3C8]/15 text-[#0E7478] dark:bg-[#10C3C8]/25 dark:text-[#7CEBEF]',
    border: 'border-[#10C3C8]/40',
    dot: 'bg-[#10C3C8]',
  },
];

export const DAYS_OF_WEEK = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

export const TASK_STATUSES = ['Pendiente', 'En progreso', 'Completada'];

export const Q3_MODES = [
  'Hacer en bloque',
  'Posponer al finde',
  'Automatizar',
  'Yo',
  'Equipo',
];

export const QUADRANTS = {
  q1: {
    id: 'q1',
    title: 'Hacer Primero',
    shortTitle: 'Hacer',
    subtitle: 'Urgente e Importante · Ejecución inmediata',
    urgent: true,
    important: true,
    image: q1Img,
    imageAlt: 'Persona con lista de verificación y reloj (Hacer Primero)',
    accentHex: '#F1A73A',
    secondaryHex: '#519AAB',
    pillClass: 'bg-[#F1A73A]/15 text-[#9A610C] dark:bg-[#F1A73A]/20 dark:text-[#FDCC6F]',
    ringClass: 'hover:border-[#F1A73A] focus-visible:ring-[#F1A73A]',
    barClass: 'bg-[#F1A73A]',
    quickActionLabel: 'Completar ya',
  },
  q2: {
    id: 'q2',
    title: 'Programar',
    shortTitle: 'Programar',
    subtitle: 'Importante, No Urgente · Agenda y planificación',
    urgent: false,
    important: true,
    image: q2Img,
    imageAlt: 'Mujer señalando el calendario semanal (Programar)',
    accentHex: '#519AAB',
    secondaryHex: '#10C3C8',
    pillClass: 'bg-[#519AAB]/15 text-[#2D6978] dark:bg-[#519AAB]/25 dark:text-[#8CD2E2]',
    ringClass: 'hover:border-[#519AAB] focus-visible:ring-[#519AAB]',
    barClass: 'bg-[#519AAB]',
    quickActionLabel: 'Asignar día',
  },
  q3: {
    id: 'q3',
    title: 'Automatizar / Posponer',
    shortTitle: 'En bloque / Finde',
    subtitle: 'Urgente, No Importante · Hacer en bloque, posponer o delegar',
    urgent: true,
    important: false,
    image: q3Img,
    imageAlt: 'Organización en bloque y delegación de proyectos (Posponer / Automatizar)',
    accentHex: '#F1A73A',
    secondaryHex: '#FDCC6F',
    pillClass: 'bg-[#FDCC6F]/30 text-[#8B570B] dark:bg-[#F1A73A]/20 dark:text-[#FDCC6F]',
    ringClass: 'hover:border-[#F1A73A] focus-visible:ring-[#F1A73A]',
    barClass: 'bg-[#FDCC6F]',
    quickActionLabel: 'Modo / Responsable',
  },
  q4: {
    id: 'q4',
    title: 'Bóveda / Eliminar',
    shortTitle: 'Descanso / Bóveda',
    subtitle: 'Ni Urgente ni Importante · Ideas para tiempo libre o descartar',
    urgent: false,
    important: false,
    image: q4Img,
    imageAlt: 'Persona descansando en el sofá con control remoto y pochoclos (Bóveda de descanso)',
    accentHex: '#10C3C8',
    secondaryHex: '#F28B7D',
    pillClass: 'bg-[#10C3C8]/15 text-[#0E7478] dark:bg-[#10C3C8]/20 dark:text-[#7CEBEF]',
    ringClass: 'hover:border-[#10C3C8] focus-visible:ring-[#10C3C8]',
    barClass: 'bg-[#10C3C8]',
    quickActionLabel: 'Enviar a Bóveda',
  },
};

export const QUADRANT_ORDER = ['q1', 'q2', 'q3', 'q4'];

export function getQuadrantId(urgent, important) {
  if (urgent && important) return 'q1';
  if (!urgent && important) return 'q2';
  if (urgent && !important) return 'q3';
  return 'q4';
}

export function getCurrentMonthKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function formatMonthLabel(monthKey) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '';
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTH_NAMES_ES[m - 1] || m} ${y}`;
}

export function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getDayOrder(weekDay) {
  const idx = DAYS_OF_WEEK.indexOf(weekDay);
  return idx === -1 ? 99 : idx;
}

export function normalizeTask(raw) {
  const monthKey =
    raw.monthKey && /^\d{4}-\d{2}$/.test(raw.monthKey)
      ? raw.monthKey
      : raw.dueDate && /^\d{4}-\d{2}/.test(raw.dueDate)
      ? raw.dueDate.slice(0, 7)
      : getCurrentMonthKey();

  const status = TASK_STATUSES.includes(raw.status)
    ? raw.status
    : raw.completed
    ? 'Completada'
    : 'Pendiente';

  const context = CONTEXTS.some((c) => c.id === raw.context) ? raw.context : 'personal';

  return {
    id: raw.id,
    title: String(raw.title || '').trim(),
    description: String(raw.description || '').trim(),
    dueDate: raw.dueDate || '',
    weekDay: DAYS_OF_WEEK.includes(raw.weekDay) ? raw.weekDay : '',
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    context,
    urgent: Boolean(raw.urgent),
    important: Boolean(raw.important),
    status,
    completed: status === 'Completada' || Boolean(raw.completed),
    q3Mode: raw.q3Mode || 'Hacer en bloque',
    assignee: raw.assignee || '',
    monthKey,
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

/**
 * Validación tipo Excel para celdas de la hoja de cálculo.
 */
export function validateTaskRow(task) {
  const errors = {};
  const title = (task.title || '').trim();
  if (!title) {
    errors.title = 'El título es obligatorio.';
  } else if (title.length > 120) {
    errors.title = 'Máximo 120 caracteres.';
  }

  if (!CONTEXTS.some((c) => c.id === task.context)) {
    errors.context = 'Selecciona: Laboral, Estudiantil, Personal u Ocio.';
  }

  if (!TASK_STATUSES.includes(task.status)) {
    errors.status = 'Estado inválido (Pendiente, En progreso, Completada).';
  }

  if (task.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
    errors.dueDate = 'Formato de fecha inválido (AAAA-MM-DD).';
  }

  if (task.weekDay && !DAYS_OF_WEEK.includes(task.weekDay)) {
    errors.weekDay = 'Día de la semana inválido.';
  }

  return errors;
}
