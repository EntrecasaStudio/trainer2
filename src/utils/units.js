// Unidad de peso (kg / lb).
//
// REGLA: todo lo que se guarda (sesiones, rutinas, sugerencias, sync) está en
// kg. La unidad elegida sólo cambia cómo se MUESTRA y cómo se interpreta lo
// que se tipea. Toda conversión pasa por este módulo, en un único paso
// kg ⇄ lb, para no convertir dos veces un valor ya convertido.
//
// Redondeo: en lb se muestra a 0,5 (nunca 44.09). Lo que se guarda al tipear
// lb es el kg EXACTO (lb × 0,45359237, sin redondear): así 45 lb vuelven a
// mostrarse 45 y no 44.9.

import { store } from '../store.js';

export const KG_POR_LB = 0.45359237;

export const INCREMENTOS = {
  kg: [1, 2.5, 5],
  lb: [2.5, 5, 10],
};
export const INCREMENTO_DEFAULT = { kg: 2.5, lb: 5 };

const keyDe = (usuario) => `gym_unidad_peso_${usuario}`;

function usuarioActivo() {
  try { return store.getActiveUser(); } catch { return 'lean'; }
}

// La preferencia es de cada persona: comparten dispositivos y no deben pisarse.
export function getUnidad(usuario) {
  try {
    const v = localStorage.getItem(keyDe(usuario || usuarioActivo()));
    return v === 'lb' ? 'lb' : 'kg';
  } catch { return 'kg'; }
}

export function setUnidad(unidad, usuario) {
  try { localStorage.setItem(keyDe(usuario || usuarioActivo()), unidad === 'lb' ? 'lb' : 'kg'); } catch {}
}

export function otraUnidad(unidad) { return unidad === 'lb' ? 'kg' : 'lb'; }

export function incrementos(unidad = getUnidad()) { return INCREMENTOS[unidad]; }

// Un incremento guardado de otra unidad no sirve: vuelve al default.
export function incrementoValido(v, unidad = getUnidad()) {
  return INCREMENTOS[unidad].includes(v) ? v : INCREMENTO_DEFAULT[unidad];
}

// ── Números ──────────────────────────────────

const recorta = (n, dec) => parseFloat(Number(n).toFixed(dec));

// kg guardados → número a mostrar en `unidad`.
export function toDisplay(kg, unidad = getUnidad()) {
  const v = Number(kg) || 0;
  if (unidad === 'lb') return Math.round((v / KG_POR_LB) * 2) / 2;
  return recorta(v, 2);
}

// Número tipeado en `unidad` → kg a guardar.
export function fromDisplay(valor, unidad = getUnidad()) {
  const v = Number(valor) || 0;
  if (unidad === 'lb') return v * KG_POR_LB;
  return recorta(v, 2);
}

// Texto del número sin ceros sobrantes: 45, 44.5, 2.5.
export function fmtNum(kg, unidad = getUnidad()) {
  return String(toDisplay(kg, unidad));
}

export function label(unidad = getUnidad()) { return unidad; }

// "45 lb" / "20 kg".
export function fmt(kg, unidad = getUnidad()) {
  return `${fmtNum(kg, unidad)} ${unidad}`;
}

// Equivalencia en la OTRA unidad, sólo informativa: "≈ 20.4 kg" / "≈ 44.1 lb".
export function equivalente(kg, unidad = getUnidad()) {
  const otra = otraUnidad(unidad);
  const v = Number(kg) || 0;
  if (v <= 0) return '';
  const n = otra === 'lb' ? recorta(v / KG_POR_LB, 1) : recorta(v, 1);
  return `≈ ${n} ${otra}`;
}

// "45 lb (≈ 20.4 kg)" — para sugerencias y resúmenes donde la equivalencia ayuda.
export function fmtConEquiv(kg, unidad = getUnidad()) {
  const eq = equivalente(kg, unidad);
  return eq ? `${fmt(kg, unidad)} (${eq})` : fmt(kg, unidad);
}

// Un incremento de progresión calculado en kg, expresado en algo que se pueda
// cargar en la unidad elegida: +2.5 kg → +5 lb (no +5.5). Múltiplos de 2.5 lb,
// mínimo 2.5, y hacia abajo si empata (más prudente).
export function incrementoDisplay(kgInc, unidad = getUnidad()) {
  if (unidad !== 'lb') return recorta(kgInc, 2);
  const lb = (Number(kgInc) || 0) / KG_POR_LB;
  return Math.max(2.5, Math.floor(lb / 2.5 + 0.5 - 1e-9) * 2.5);
}
