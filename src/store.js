// store.js — localStorage as primary source of truth, Firestore sync
import { queueSync } from './js/services/sync.js';
import { soloMio } from './persona-datos.js';

const KEYS = {
  rutinas: 'gym_rutinas',
  plan: 'gym_plan_v2',
  overrides: 'gym_day_overrides',
  sesiones: 'gym_sesiones',
  progresion: 'gym_ejercicio_progresion',
  theme: 'gym_theme',
  version: 'gym_version',
  filterLugar: 'gym_filter_lugar',
  activeUser: 'gym_active_user',
  lugares: 'gym_lugares',
  cambios: 'gym_cambios_rutina',
};

// El calendario de cada usuario lleva un sello con la ultima vez que cambio en
// ESTE dispositivo. La sincronizacion lo usa para fusionar `gym_day_overrides`
// por usuario en vez de reemplazarlo entero, que era lo que hacia que
// planificar en el iPad se llevara puesto lo que Nat habia planificado en el
// iPhone.
//
// Se sella acá, en el unico embudo de escritura, comparando contra lo que habia
// y marcando solo los usuarios cuyo sub-objeto cambio de verdad. Sellar a los
// dos en cada escritura haria que cualquier toque en el calendario de Lean
// volviera autoritativo el de Nat en este dispositivo, aunque estuviera viejo.
//
// La sincronizacion escribe el calendario con localStorage.setItem directo, no
// con store.set, asi que bajar datos no sella nada: un sello significa siempre
// una edicion hecha acá.
const KEY_OVERRIDES_TS = 'gym_day_overrides_ts';

// seedV2() lo baja mientras corre: ver el comentario allá.
let _sellarActivo = true;
export function setSellarOverrides(activo) { _sellarActivo = activo; }

function sellarOverrides(nuevo) {
  if (!_sellarActivo) return;
  try {
    const previo = JSON.parse(localStorage.getItem(KEYS.overrides) || '{}') || {};
    const sellos = JSON.parse(localStorage.getItem(KEY_OVERRIDES_TS) || '{}') || {};
    const ahora = new Date().toISOString();
    let cambio = false;
    for (const usuario of new Set([...Object.keys(previo), ...Object.keys(nuevo || {})])) {
      if (JSON.stringify(previo[usuario]) !== JSON.stringify((nuevo || {})[usuario])) {
        sellos[usuario] = ahora;
        cambio = true;
      }
    }
    if (cambio) localStorage.setItem(KEY_OVERRIDES_TS, JSON.stringify(sellos));
  } catch {}
}

export const store = {
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  set(key, value) {
    value = soloMio(key, value);
    if (key === KEYS.overrides) sellarOverrides(value);
    localStorage.setItem(key, JSON.stringify(value));
    this._notify(key, value);
    queueSync(key);
  },

  // Array helpers
  getAll(key) {
    return this.get(key) || [];
  },

  push(key, item) {
    const arr = this.getAll(key);
    arr.push(item);
    this.set(key, arr);
    return item;
  },

  update(key, id, updates) {
    const arr = this.getAll(key);
    const idx = arr.findIndex(item => item.id === id);
    if (idx === -1) return null;
    arr[idx] = { ...arr[idx], ...updates, updatedAt: new Date().toISOString() };
    this.set(key, arr);
    return arr[idx];
  },

  remove(key, id) {
    const arr = this.getAll(key);
    this.set(key, arr.filter(item => item.id !== id));
  },

  findById(key, id) {
    return this.getAll(key).find(item => item.id === id) || null;
  },

  // Object helpers (for plan, overrides, progresion)
  getObj(key) {
    return this.get(key) || {};
  },

  setObj(key, value) {
    this.set(key, value);
  },

  mergeObj(key, partial) {
    const obj = this.getObj(key);
    this.set(key, { ...obj, ...partial });
  },

  // Active user
  getActiveUser() {
    return this.get(KEYS.activeUser) || 'Lean';
  },

  setActiveUser(user) {
    this.set(KEYS.activeUser, user);
  },

  // Filter lugar
  // Default to where training actually happens. The old default was
  // ['SPORT_FITNESS','RIO','URUGUAY'] — left over from the gym era — and it
  // did not include CASA at all, so any device without a saved filter (a
  // fresh install, a reset, a new phone) hid every house routine and showed
  // the gym ones instead. This value is not synced, so it fell back to that
  // default on each such device.
  getFilterLugar() {
    return this.get(KEYS.filterLugar) || ['CASA', 'RIO'];
  },

  setFilterLugar(places) {
    this.set(KEYS.filterLugar, places);
  },

  // Progresion
  getProgresion(ejercicio, usuario, lugar) {
    const prog = this.getObj(KEYS.progresion);
    const userProg = prog[ejercicio]?.[usuario];
    if (!userProg) return null;
    if (lugar && userProg[lugar]) return userProg[lugar];
    // Old format: userProg has lastWeight directly
    if (userProg.lastWeight !== undefined) return userProg;
    // Fallback: return most recent from any lugar
    let best = null;
    for (const v of Object.values(userProg)) {
      if (v && typeof v === 'object' && v.lastWeight !== undefined) {
        if (!best || (v.lastDate || '') > (best.lastDate || '')) best = v;
      }
    }
    return best;
  },

  getProgresionAllLugares(ejercicio, usuario) {
    const prog = this.getObj(KEYS.progresion);
    const userProg = prog[ejercicio]?.[usuario];
    if (!userProg) return {};
    // Old format
    if (userProg.lastWeight !== undefined) return { SPORT_FITNESS: userProg };
    return userProg;
  },

  setProgresion(ejercicio, usuario, data, lugar) {
    const prog = this.getObj(KEYS.progresion);
    if (!prog[ejercicio]) prog[ejercicio] = {};
    const key = lugar || 'SPORT_FITNESS';
    // Migrate old format if needed
    if (prog[ejercicio][usuario]?.lastWeight !== undefined) {
      const old = prog[ejercicio][usuario];
      prog[ejercicio][usuario] = { SPORT_FITNESS: old };
    }
    if (!prog[ejercicio][usuario]) prog[ejercicio][usuario] = {};
    prog[ejercicio][usuario][key] = { ...data, lastDate: new Date().toISOString().slice(0, 10) };
    this.set(KEYS.progresion, prog);
  },

  // Sync queue
  markPendingSync(key, id) {
    this.update(key, id, { pendingSync: true });
  },

  getPendingSync(key) {
    return this.getAll(key).filter(item => item.pendingSync);
  },

  clearPendingSync(key, id) {
    this.update(key, id, { pendingSync: false });
  },

  // Listeners
  _listeners: {},

  on(key, fn) {
    if (!this._listeners[key]) this._listeners[key] = [];
    this._listeners[key].push(fn);
    return () => {
      this._listeners[key] = this._listeners[key].filter(f => f !== fn);
    };
  },

  _notify(key, value) {
    (this._listeners[key] || []).forEach(fn => fn(value));
  },

  // Version
  getVersion() {
    return this.get(KEYS.version);
  },

  setVersion(v) {
    this.set(KEYS.version, v);
  },

  KEYS,
};

// Lo que se guarda de una sesion, sin lo que nadie lee.
//
// Una sesion pesa ~4.2 KB y con ~200 de historia el documento de Firestore
// ronda los 900 KB, contra un limite duro de 1 MiB. Cuando lo cruce, TODAS las
// escrituras fallan.
//
// De los ejercicios de una sesion guardada, el resto de la app solo lee
// `nombre` y `seriesData` (y `chaleco`/`chalecoPeso`, que usa el precargado del
// proximo entrenamiento). `id`, `tipo`, `series`, `reps` y `usaPeso` no los lee
// nadie: `id` es un uuid de 36 caracteres por ejercicio, `series` es
// seriesData.length y `tipo`/`usaPeso` salen del catalogo por nombre. Son ~107
// de los ~257 bytes de cada ejercicio.
export function adelgazarSesion(sesion) {
  return {
    ...sesion,
    pendingSync: undefined,
    circuitos: (sesion.circuitos || []).map(c => ({
      id: c.id,
      numero: c.numero,
      nombre: c.nombre,
      completed: c.completed,
      ejercicios: (c.ejercicios || []).map(e => {
        // Las sesiones del backup viejo guardan `vueltas`, no `seriesData`. Si
        // se las adelgaza con este molde se quedan con seriesData vacio y se
        // pierde el historial entero: se devuelven intactas. Solo se toca lo
        // que tiene el formato actual.
        if (!Array.isArray(e.seriesData)) return e;
        const out = { nombre: e.nombre, seriesData: e.seriesData.map(s => {
          const v = { reps: s.reps, peso: s.peso, done: s.done };
          if (s.bandaSize) v.bandaSize = s.bandaSize;
          if (s.bandaNivel) v.bandaNivel = s.bandaNivel;
          return v;
        }) };
        if (e.chaleco) { out.chaleco = true; out.chalecoPeso = e.chalecoPeso || 0; }
        return out;
      }),
    })),
  };
}
