import { WEEKDAY_FULL, MONTH_NAMES } from './calendar.js';
import { getLugar } from '../lugares.js';

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function formatDateLong(date) {
  const d = new Date(date);
  const dow = d.getDay();
  const isoDow = dow === 0 ? 6 : dow - 1;
  const day = d.getDate();
  const month = MONTH_NAMES[d.getMonth()];
  return `${WEEKDAY_FULL[isoDow]} ${day} ${month}`;
}

export function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm ? `${h}h ${rm}m` : `${h}h`;
}

// El color ya no viene de una clase fija por lugar sino del registro, así que
// un lugar creado desde la app tiene su badge sin tocar el CSS. `style` se pone
// en el mismo elemento que `cls`; .badge-lugar lee --badge-color de ahí.
export function getLugarBadge(lugar) {
  const l = getLugar(lugar);
  if (!l) return { text: '', cls: '', style: '', color: 'var(--color-text-muted)' };
  return {
    text: l.badge,
    cls: 'badge-lugar',
    style: `--badge-color:${l.color};`,
    color: l.color,
  };
}

export function getCircuitColor(nombre) {
  const n = (nombre || '').toLowerCase();
  if (n.includes('pierna') || n.includes('core')) return 'var(--color-tag-piernas)';
  if (n.includes('pecho')) return 'var(--color-tag-pecho)';
  if (n.includes('espalda')) return 'var(--color-tag-espalda)';
  if (n.includes('brazo')) return 'var(--color-tag-brazos)';
  if (n.includes('glúteo') || n.includes('gluteo')) return 'var(--color-tag-gluteos)';
  if (n.includes('hombro')) return 'var(--color-tag-hombros)';
  if (n.includes('hiit')) return 'var(--color-tag-hiit)';
  return 'var(--color-tag-core)';
}

export function getGrupoColor(grupo) {
  const GRUPO_COLORS = {
    'Piernas': 'var(--color-tag-piernas)',
    'Core': 'var(--color-tag-core)',
    'Pecho': 'var(--color-tag-pecho)',
    'Espalda': 'var(--color-tag-espalda)',
    'Brazos': 'var(--color-tag-brazos)',
    'Glúteos': 'var(--color-tag-gluteos)',
    'Hombros': 'var(--color-tag-hombros)',
    'HIIT': 'var(--color-tag-hiit)',
  };
  return GRUPO_COLORS[grupo] || 'var(--color-tag-core)';
}

export function formatSetsReps(ej) {
  if (ej.tipo === 'hiit' && ej.duracion) {
    return `${ej.series?.length || ej.series || 1}×${ej.duracion}s`;
  }
  // v2: series=number, reps=string  |  v1: series=array[{reps,pesoKg}], repsObjetivo=number
  const numSeries = Array.isArray(ej.series) ? ej.series.length : (ej.series || 0);
  const reps = ej.reps || ej.repsObjetivo || (Array.isArray(ej.series) && ej.series[0]?.reps);
  if (!numSeries && !reps) return '';
  if (!numSeries) return `${reps} rep`;
  if (!reps) return `${numSeries}s`;
  return `${numSeries}×${reps}`;
}

// Los campos de peso usan type="text" y no type="number" a propósito. Con
// type="number" iOS en español muestra el teclado decimal con COMA, pero el
// estándar HTML sólo admite el punto, así que Safari descarta la coma y el
// decimal no se puede escribir. Peor: parseFloat('2,5') devuelve 2, o sea que
// si la coma llegara a pasar se guardaría un valor equivocado sin avisar.
// Con type="text" + inputmode="decimal" sale el mismo teclado y acepta las dos.
export function parseDecimal(valor) {
  const n = parseFloat(String(valor ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

// Cada cuenta es de una persona, así que el "— Lean" del final del nombre no
// dice nada. Sólo se saca al mostrar: guardado sigue, porque las migraciones
// encuentran las rutinas por nombre completo.
export function sinPersona(nombre) {
  return (nombre || '').replace(/ — (Lean|Nat)$/, '');
}
