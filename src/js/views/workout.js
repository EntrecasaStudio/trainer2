import { store, adelgazarSesion } from '../../store.js';
import { registrarCambios } from '../../cambios.js';
import { router } from '../../router.js';
import { inferUsaPeso } from '../../utils/inferUsaPeso.js';
import { parseDecimal, getGrupoColor, sinPersona } from '../../utils/format.js';
import { formatTimer } from '../../utils/format.js';
import {
  getUnidad, setUnidad, otraUnidad, incrementos, incrementoValido, INCREMENTO_DEFAULT,
  toDisplay, fromDisplay, fmt, fmtNum, equivalente, fmtConEquiv, incrementoDisplay,
} from '../../utils/units.js';
import { formatDateISO } from '../../utils/calendar.js';
import { showToast, showToastAction } from '../components/toast.js';
import { botonPersona } from '../components/persona.js';
import { miniFigura, montarFiguras } from '../components/mini-figura.js';
import { openEjercicioInfo } from './ejercicios.js';
import { EJERCICIOS_CATALOGO, GRUPOS_MUSCULARES, searchEjercicios, coincideBusqueda } from '../../ejercicios-catalogo.js';

// Patterns where the chaleco doesn't add real load (handheld weight isolated
// movements) or isn't advisable (axial load on spinal mobility drills).
const NO_CHALECO_PATTERNS = [
  'press militar', 'arnold press', 'vuelos laterales', 'vuelo lateral inclinado',
  'pájaros', 'pajaros',
  // Aislamiento con la carga en las manos: el chaleco cuelga del torso y no lo
  // levanta el músculo que trabaja, así que suma peso a la columna sin sumar
  // estímulo. Cubre las elevaciones de hombro adelante, con disco y los
  // encogimientos.
  'elevaciones de hombro',
  'patada de tríceps', 'patada de triceps',
  // Acostado con la carga en las manos: el chaleco sólo te aprieta contra el
  // piso o el banco, no lo levanta el músculo que trabaja. Distinto de las
  // planchas o los espinales, donde el torso con el chaleco ES lo que se
  // sostiene o se eleva, y ahí sí suma.
  'pullover', 'aperturas', 'press de banca',
  // 'extensión de tríceps' no alcanzaba: el ejercicio se llama "Extensión de
  // triceps sobre cabeza", con acento en extensión pero no en triceps, y
  // ninguna de las dos variantes que había coincidía.
  'extensión de triceps',
  // Resistencia que da la banda o el peso en la pierna: el chaleco va al
  // torso y no cambia el torque del ejercicio.
  'pallof', 'abducción', 'abduccion', 'hip abduction',
  // De pie rotando un disco: la resistencia es el disco.
  'rotación con disco', 'rotacion con disco', 'oscilaciones laterales',
  // Movilidad y recuperación: carga axial donde justamente no se busca.
  'movilidad', 'cat-cow', 'cat cow', 'yoga',
  // Los puentes de glúteo van con 'hip thrust', que ya estaba: mismo patrón.
  'empuje de cadera',
  'bíceps curl', 'curl bayesiano',
  'extensión de tríceps', 'extension de triceps',
  'hollow body',
  'remo',
  'swing',
  'arranque',
  'clean',
  'levantamiento turco',
  'hip thrust',
  'rotación torácica', 'rotacion toracica',
  'rotación de hombros', 'rotacion de hombros', 'movilidad de hombros',
  'abs complex',
  '90/90', 'mobility',
  'dead bug',
  'crunch',
  'floor press',
  'french press',
  'toe touch',
  'banda',
];
// Excepciones al patrón 'banda': en estos la banda es un accesorio y lo que
// se sostiene arriba es la cadera con el torso, así que el chaleco sí carga.
const CHALECO_OVERRIDE = ['bíceps curl en trx', 'remo alto en trx', 'sentadilla con remo en trx', 'swing a sentadilla goblet',
  'marcha en puente de glúteos', 'puente de glúteo con banda'];
function chalecoApplies(nombre) {
  const n = (nombre || '').toLowerCase();
  if (CHALECO_OVERRIDE.some(p => n.includes(p))) return true;
  return !NO_CHALECO_PATTERNS.some(p => n.includes(p));
}

// Default kettlebell weight when no progression data exists yet
function defaultKettlebellWeight(nombre, usuario) {
  const n = (nombre || '').toLowerCase();
  if (!n.includes('kettlebell')) return null;
  if (n.includes('suave')) return null; // recovery exercises stay at 0
  return usuario === 'Lean' ? 12 : 8;
}

// BC Strength miniband exercises — track per-series size (Sm/Lg) + level (1-3)
const BANDA_MINI_PATTERNS = [
  'banda lateral walk', 'loop band',
];
function bandaAplica(nombre) {
  const n = (nombre || '').toLowerCase();
  return BANDA_MINI_PATTERNS.some(p => n.includes(p));
}
// Pick the most recent banda values for this exercise/user from past sesiones
function lastBandaValues(nombre, usuario) {
  try {
    const sesiones = store.getAll(store.KEYS.sesiones) || [];
    for (let i = sesiones.length - 1; i >= 0; i--) {
      const s = sesiones[i];
      if (s.usuario !== usuario) continue;
      for (const c of (s.circuitos || [])) {
        for (const e of (c.ejercicios || [])) {
          if (e.nombre !== nombre) continue;
          const sr = (e.seriesData || []).find(x => x.bandaSize || x.bandaNivel);
          if (sr) return { size: sr.bandaSize || 'sm', nivel: sr.bandaNivel || 1 };
        }
      }
    }
  } catch {}
  return null;
}

// Chaleco state from the MOST RECENT session that included this exercise.
// Returns 0 when the vest was off there, so turning it off is remembered —
// previously it kept scanning back for a session where the vest was ON, which
// made the vest reappear forever once it had been used a single time.
// Sorted by date: sesiones merge across devices, so array order isn't chronological.
function lastChalecoPeso(nombre, usuario) {
  try {
    const sesiones = store.getAll(store.KEYS.sesiones) || [];
    const sorted = [...sesiones].sort((a, b) =>
      (b.fecha || '').localeCompare(a.fecha || '') ||
      (b.startTime || '').localeCompare(a.startTime || '')
    );
    for (const s of sorted) {
      if (s.usuario !== usuario) continue;
      for (const c of (s.circuitos || [])) {
        for (const e of (c.ejercicios || [])) {
          if (e.nombre !== nombre) continue;
          return e.chaleco ? (e.chalecoPeso || 0) : 0;
        }
      }
    }
  } catch {}
  return null;
}

// Pick the peso from the most recent session where this exercise was done
// (prefers same lugar, falls back to any lugar).
function lastPesoValue(nombre, usuario, lugar) {
  try {
    const sesiones = store.getAll(store.KEYS.sesiones) || [];
    const sorted = [...sesiones].sort((a, b) =>
      (b.fecha || '').localeCompare(a.fecha || '') ||
      (b.startTime || '').localeCompare(a.startTime || '')
    );
    const findIn = (matchLugar) => {
      for (const s of sorted) {
        if (s.usuario !== usuario) continue;
        if (matchLugar && s.lugar !== lugar) continue;
        for (const c of (s.circuitos || [])) {
          for (const e of (c.ejercicios || [])) {
            if (e.nombre !== nombre) continue;
            const series = e.seriesData || [];
            // Most recent session where the exercise was actually performed —
            // return that weight INCLUDING 0 (bodyweight), so a peso-0 session
            // is remembered instead of sticking to an old non-zero value.
            const doneSerie = series.find(x => x.done);
            if (doneSerie) return doneSerie.peso || 0;
          }
        }
      }
      return null;
    };
    return findIn(true) ?? findIn(false);
  } catch {
    return null;
  }
}

// Pick the reps from the most recent session where this exercise was done
// (prefers same lugar, falls back to any lugar). Only counts series marked done.
function lastRepsValue(nombre, usuario, lugar) {
  try {
    const sesiones = store.getAll(store.KEYS.sesiones) || [];
    const sorted = [...sesiones].sort((a, b) =>
      (b.fecha || '').localeCompare(a.fecha || '') ||
      (b.startTime || '').localeCompare(a.startTime || '')
    );
    const findIn = (matchLugar) => {
      for (const s of sorted) {
        if (s.usuario !== usuario) continue;
        if (matchLugar && s.lugar !== lugar) continue;
        for (const c of (s.circuitos || [])) {
          for (const e of (c.ejercicios || [])) {
            if (e.nombre !== nombre) continue;
            const series = e.seriesData || [];
            if (series.length > 0 && typeof series[0].reps === 'number' && series[0].reps > 0) {
              return series[0].reps;
            }
          }
        }
      }
      return null;
    };
    return findIn(true) ?? findIn(false);
  } catch {
    return null;
  }
}

// ── SVG icons ────────────────────────────────────────────────────────────────
const SVG_CHECK = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

// ── Auto-derive muscle groups from exercises ────────────────────────────────
function getCircuitGrupos(circ) {
  const freq = new Map();
  for (const ej of circ.ejercicios) {
    const cat = EJERCICIOS_CATALOGO.find(c => c.nombre === ej.nombre);
    if (cat?.grupo) freq.set(cat.grupo, (freq.get(cat.grupo) || 0) + 1);
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g);
}

const TAG_CLASS = {
  Core: 'tag-core', Piernas: 'tag-piernas', Pecho: 'tag-pecho',
  Espalda: 'tag-espalda', Brazos: 'tag-brazos', 'Glúteos': 'tag-gluteos',
  Hombros: 'tag-hombros', Cardio: 'tag-cardio', HIIT: 'tag-hiit',
};

// ── Persistent workout state (survives navigation + page reload) ─────────────
let workoutState = null;
let finishedSummary = null;
let timerInterval = null;
let elapsedSeconds = 0;
let activeCircuitIdx = 0;
let incremento = 2.5;
// Unidad en que se muestra el peso. Lo guardado siempre está en kg.
const unidadActual = () => getUnidad(workoutState?.usuario);
let expandedExercises = new Set();
let editMode = false;

const WS_KEY = 'gym_active_workout';

function persistWorkout() {
  // Never clear a persisted workout just because it isn't loaded in memory yet
  // (right after a reload workoutState is null; a visibilitychange/beforeunload
  // in that window used to wipe the saved workout). finishWorkout() and the
  // discard path remove WS_KEY explicitly — those are the only ways it clears.
  if (!workoutState) return;
  localStorage.setItem(WS_KEY, JSON.stringify({
    workoutState, elapsedSeconds, activeCircuitIdx, incremento,
    savedAt: Date.now(),
  }));
}

function restoreWorkout() {
  try {
    const raw = localStorage.getItem(WS_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    // Discard sessions older than 6 hours
    if (data.savedAt && Date.now() - data.savedAt > 6 * 60 * 60 * 1000) {
      localStorage.removeItem(WS_KEY);
      return false;
    }
    workoutState = data.workoutState;
    // Si el catálogo pasó a permitir peso en un ejercicio (p. ej. Curl bayesiano
    // con polea), la copia guardada no lo sabe: se habilita el campo. Nunca se
    // oculta uno que ya estaba.
    for (const c of workoutState?.circuitos || []) {
      for (const e of c.ejercicios || []) {
        if (e.usaPeso === false && inferUsaPeso(e.nombre)) e.usaPeso = true;
      }
    }
    elapsedSeconds = getElapsedSeconds();
    activeCircuitIdx = data.activeCircuitIdx || 0;
    incremento = data.incremento || 2.5;
    return true;
  } catch { return false; }
}

window.addEventListener('beforeunload', () => { persistWorkout(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    persistWorkout();
  } else if (workoutState) {
    // Screen turned back on — resync timer from startTime
    elapsedSeconds = getElapsedSeconds();
    const el = document.getElementById('workout-timer');
    if (el) el.textContent = formatTimer(elapsedSeconds);
  }
});

export function hasActiveWorkout() { return workoutState !== null; }

// Force-save the in-progress workout (used before an intentional reload, e.g.
// applying an app update — iOS often doesn't fire beforeunload reliably).
export function saveActiveWorkout() { persistWorkout(); }

export function resumeWorkout(container) {
  if (workoutState) renderWorkout(container);
}

// Firma de los ejercicios de una rutina: sirve para saber si la rutina cambió
// desde que se armó el entreno en curso.
function firmaRutina(rutina) {
  return (rutina?.circuitos || []).map(c => (c.ejercicios || []).map(e => e.nombre).join('|')).join('||');
}

// Un entreno guardado es una COPIA de la rutina al momento de abrirla. Si la
// rutina se modificó después (un ajuste de la app, una edición) y todavía no se
// hizo ninguna serie, la copia está desactualizada: en el teléfono se veía el
// ejercicio viejo aunque la vista previa mostrara el nuevo. Si ya hay series
// hechas no se toca: no se pierde lo que se cargó.
function entrenoDesactualizado(rutina) {
  if (!workoutState || !rutina) return false;
  const empezo = workoutState.circuitos.some(c => c.completed ||
    c.ejercicios.some(e => (e.seriesData || []).some(sd => sd.done)));
  if (empezo) return false;
  const actual = firmaRutina(rutina);
  if (workoutState.rutinaSig != null) return workoutState.rutinaSig !== actual;
  // Entrenos guardados antes de que existiera la firma: se comparan los nombres.
  const copia = workoutState.circuitos.map(c => c.ejercicios.map(e => e.nombre).join('|')).join('||');
  return copia !== actual;
}

export function mountWorkout(container, params) {
  let [rutinaId, fecha] = params;

  if (finishedSummary) {
    renderSummary(container);
    return;
  }

  // Si hay un entreno sin empezar y la rutina cambió, se arma de nuevo con la
  // rutina actual, conservando el reloj que ya corría.
  let reloj = null;
  if (!workoutState) restoreWorkout();
  if (workoutState && (!rutinaId || workoutState.rutinaId === rutinaId)) {
    const vigente = store.findById(store.KEYS.rutinas, workoutState.rutinaId);
    if (entrenoDesactualizado(vigente)) {
      reloj = {
        startTime: workoutState.startTime,
        accumSeconds: workoutState.accumSeconds,
        segmentStart: workoutState.segmentStart,
        fecha: workoutState.fecha,
      };
      workoutState = null;
      try { localStorage.removeItem(WS_KEY); } catch {}
      rutinaId = vigente.id;
    }
  }

  if (workoutState && workoutState.rutinaId === rutinaId) {
    renderWorkout(container);
    return;
  }

  if (!workoutState && restoreWorkout()) {
    if (!rutinaId || workoutState.rutinaId === rutinaId) {
      renderWorkout(container);
      return;
    }
  }

  const rutina = store.findById(store.KEYS.rutinas, rutinaId);
  if (!rutina) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-text">Rutina no encontrada</div></div>`;
    return;
  }

  const usuario = store.getActiveUser();
  elapsedSeconds = 0;
  activeCircuitIdx = 0;
  incremento = 2.5;
  editMode = false;
  expandedExercises = new Set();

  workoutState = {
    rutinaId: rutina.id,
    rutinaNombre: rutina.nombre,
    rutinaNumero: rutina.numero,
    rutinaSig: firmaRutina(rutina),
    lugar: rutina.lugar || 'SPORT_FITNESS',
    usuario,
    fecha: fecha || reloj?.fecha || formatDateISO(new Date()),
    startTime: reloj?.startTime ?? new Date().toISOString(),
    accumSeconds: reloj?.accumSeconds ?? 0,          // banked active seconds from previous segments
    segmentStart: reloj ? reloj.segmentStart : Date.now(), // ms when current active segment began; null = paused
    circuitos: rutina.circuitos.map(c => ({
      id: c.id,
      nombre: c.nombre || (Array.isArray(c.grupoMuscular) ? c.grupoMuscular.join(' · ') : (typeof c.grupoMuscular === 'string' ? c.grupoMuscular : 'Circuito')),
      completed: false,
      ejercicios: c.ejercicios.map(e => ({
        id: e.id,
        nombre: e.nombre,
        tipo: e.tipo || 'fuerza',
        series: e.series || 2,
        reps: e.reps || e.repsObjetivo || '8-12',
        duracion: e.duracion,
        descanso: e.descanso,
        usaPeso: inferUsaPeso(e.nombre),
        seriesData: Array.from({ length: e.series || 2 }, () => ({
          reps: typeof (e.reps || e.repsObjetivo) === 'number' ? (e.reps || e.repsObjetivo) : parseRepsDefault(e.reps || e.repsObjetivo),
          peso: 0,
          done: false,
        })),
      })),
    })),
  };

  // Pre-fill weights from progression (lugar-aware)
  const lugar = workoutState.lugar;
  workoutState.circuitos.forEach(c => {
    c.ejercicios.forEach(e => {
      if (e.usaPeso) {
        const prog = store.getProgresion(e.nombre, usuario, lugar);
        const sessionPeso = lastPesoValue(e.nombre, usuario, lugar);
        const prefillPeso = sessionPeso ?? prog?.lastWeight ?? defaultKettlebellWeight(e.nombre, usuario) ?? 0;
        if (prefillPeso > 0) {
          e.seriesData.forEach(s => { s.peso = prefillPeso; });
        }
        e._lastWeight = prefillPeso || undefined;
        if (prog) {
          const count = prog.consecutiveComplete ?? (prog.completedAllReps ? 1 : 0);
          const cat = EJERCICIOS_CATALOGO.find(c => c.nombre === e.nombre);
          const smartInc = cat?.tipo === 'maquina' ? 2.5 : 1;
          if (count >= 2) {
            e._suggestion = (prog.lastWeight || prefillPeso) + smartInc;
            e._sugInc = smartInc;
          } else if (count === 1) {
            e._progressCount = 1;
          }
        }
      }
      // Pre-fill banda size/nivel from last session for miniband exercises
      if (bandaAplica(e.nombre)) {
        const last = lastBandaValues(e.nombre, usuario) || { size: 'sm', nivel: 1 };
        e.seriesData.forEach(s => {
          if (s.bandaSize == null) s.bandaSize = last.size;
          if (s.bandaNivel == null) s.bandaNivel = last.nivel;
        });
      }
      // Pre-fill reps from last session (overrides template if user progressed)
      const lastReps = lastRepsValue(e.nombre, usuario, lugar);
      if (lastReps != null) {
        e.seriesData.forEach(s => { s.reps = lastReps; });
      }
      // Pre-fill chaleco from last session if it was used
      const cat2 = EJERCICIOS_CATALOGO.find(c => c.nombre === e.nombre);
      if (cat2?.tipo === 'funcional' && chalecoApplies(e.nombre)) {
        const lastCP = lastChalecoPeso(e.nombre, usuario);
        if (lastCP) {
          e.chaleco = true;
          e.chalecoPeso = lastCP;
        }
      }
    });
  });

  if (reloj) elapsedSeconds = getElapsedSeconds();
  persistWorkout();
  renderWorkout(container);
}

function prefillExercise(e) {
  const usuario = workoutState.usuario;
  const lugar = workoutState.lugar;
  if (e.usaPeso) {
    const prog = store.getProgresion(e.nombre, usuario, lugar);
    if (prog) {
      e.seriesData.forEach(s => { s.peso = prog.lastWeight || 0; });
    } else {
      const kbDefault = defaultKettlebellWeight(e.nombre, usuario);
      if (kbDefault != null) e.seriesData.forEach(s => { s.peso = kbDefault; });
    }
  }
  if (bandaAplica(e.nombre)) {
    const last = lastBandaValues(e.nombre, usuario) || { size: 'sm', nivel: 1 };
    e.seriesData.forEach(s => {
      if (s.bandaSize == null) s.bandaSize = last.size;
      if (s.bandaNivel == null) s.bandaNivel = last.nivel;
    });
  }
  const lastReps = lastRepsValue(e.nombre, usuario, lugar);
  if (lastReps != null) e.seriesData.forEach(s => { s.reps = lastReps; });
}

function parseRepsDefault(reps) {
  if (!reps) return 8;
  if (typeof reps === 'number') return reps;
  const n = parseInt(reps);
  return isNaN(n) ? 8 : n;
}

// ── Main render ──────────────────────────────────────────────────────────────
function renderWorkout(container) {
  if (!workoutState) return;
  startTimer(container);
  incremento = incrementoValido(incremento, unidadActual());

  const c = workoutState.circuitos[activeCircuitIdx];

  container.innerHTML = `
    ${/* La persona, acá. Es la unica pantalla que escribe en el historial y
         era la unica sin ninguna señal de quien esta entrenando: la barra de
         navegacion esta oculta y el unico rastro era el sufijo del nombre de
         la rutina ("Casa Press A — Lean"), a 12,8px, al final de un texto con
         ellipsis a 220px. Va como indicador y no como boton: `usuario` quedo
         congelado al arrancar y cambiarlo ahora no reatribuiria la sesion. */''}
    <div class="workout-top-bar">
      ${botonPersona({ readonly: true, usuario: workoutState.usuario })}
      <div class="workout-top-left">
        <div class="workout-routine-name">${sinPersona(workoutState.rutinaNombre)}</div>
        <div id="workout-timer" class="workout-timer-sm">${formatTimer(elapsedSeconds)}</div>
      </div>
      <button class="btn btn-secondary btn-sm" id="btn-unidad" title="Cambiar unidad de peso" aria-label="Unidad de peso: ${unidadActual()}. Tocar para cambiar a ${otraUnidad(unidadActual())}">${unidadActual()} <i class="ph ph-arrows-left-right" style="font-size:12px;"></i></button>
      <button class="btn btn-secondary btn-sm" id="btn-salir">Salir</button>
    </div>

    <div class="circuit-tabs-wrap">
      <div class="circuit-tabs-bar">
        ${workoutState.circuitos.map((circ, i) => `
          <button class="circuit-tab ${i === activeCircuitIdx ? 'active' : ''} ${circ.completed ? 'done' : ''}"
                  data-idx="${i}">
            ${circ.completed ? SVG_CHECK : i + 1}
            ${editMode && workoutState.circuitos.length > 1 ? `<span class="circuit-tab-remove" data-remove-ci="${i}">×</span>` : ''}
          </button>
        `).join('')}
        ${editMode ? `<button class="circuit-tab-add" id="btn-add-circuit" title="Agregar circuito"><i class="ph ph-plus"></i></button>` : ''}
        <button class="circuit-tab-edit ${editMode ? 'edit-active' : ''}" id="btn-toggle-edit" title="Editar">
          <i class="ph ph-pencil-simple"></i>
        </button>
      </div>
      <div class="circuit-progress-bar">
        <div class="circuit-progress-fill" style="width:${getOverallProgress()}%"></div>
      </div>
    </div>

    <div class="workout-circuit-label">
      <span class="circuit-label-text" style="color:${getCircuitColor(c.nombre)}">${c.nombre}</span>
      ${c.completed ? `<span class="circuit-done-check">${SVG_CHECK}</span>` : ''}
      <div class="circuit-grupo-tags">
        ${getCircuitGrupos(c).map(g => `<span class="tag tag-sm ${TAG_CLASS[g] || ''}">${g}</span>`).join('')}
      </div>
    </div>

    <div id="exercises-container">
      ${c.ejercicios.map((e, ei) => renderExerciseCard(e, activeCircuitIdx, ei)).join('')}
      ${editMode ? `<button class="btn-add-ej" data-ci="${activeCircuitIdx}"><i class="ph ph-plus" style="font-size:14px;"></i> Ejercicio</button>` : ''}
    </div>

    <div class="incremento-bar">
      <span style="font-size:var(--text-xs);color:var(--color-text-muted);margin-right:var(--space-sm);">Incremento:</span>
      ${incrementos(unidadActual()).map(v => `
        <button class="incremento-btn ${incremento === v ? 'active' : ''}" data-inc="${v}">${v}${unidadActual()}</button>
      `).join('')}
    </div>

    <div class="circuit-nav-row">
      <button class="btn btn-secondary" id="btn-prev-circuit" ${activeCircuitIdx === 0 ? 'disabled' : ''}>
        <i class="ph ph-arrow-left"></i> Anterior
      </button>
      ${activeCircuitIdx < workoutState.circuitos.length - 1
        ? `<button class="btn btn-primary" id="btn-next-circuit">
             Siguiente <i class="ph ph-arrow-right"></i>
           </button>`
        : // NO va btn-primary: este botón ocupa el MISMO slot que "Siguiente"
          // en todos los circuitos anteriores, y con el mismo estilo primario
          // el pulgar que viene de tocar "Siguiente" cuatro veces cae acá. El
          // recoloreo solo no alcanzaba. Contorno en vez de relleno, que se
          // distingue de un golpe de vista sin dejar de ser el botón de acción.
          `<button class="btn btn-finalizar" id="btn-finish-workout">
             <i class="ph ph-flag-checkered"></i> Finalizar
           </button>`
      }
    </div>
  `;

  bindEvents(container);
}

// El long-press no se ve. Se avisa una sola vez, la primera vez que alguien
// deja un ejercicio a medias desde el chip, que es justo el momento en que la
// pista es útil. Después nunca más.
const PISTA_KEY = 'gym_pista_mantener_apretado';
function pistaMantenerApretado() {
  try {
    if (localStorage.getItem(PISTA_KEY)) return;
    localStorage.setItem(PISTA_KEY, '1');
    showToast('Mantené apretado para marcar todas');
  } catch { /* sin localStorage no hay pista, y no pasa nada */ }
}

// En HIIT el botón marca TODO de una, como antes del ciclo. El ciclo sirve para
// un circuito de fuerza, que se recorre por rondas con 45-90 s de descanso entre
// una y otra: ahí hay tiempo de registrar la ronda. En HIIT el descanso es de
// 10-30 segundos o ninguno, así que no se marca sobre la marcha sino todo junto
// al final, y cuatro toques para eso es puro estorbo.
//
// Se detecta por el NOMBRE del circuito, no por la cantidad de series. Hay
// circuitos mixtos —"CORE+CARDIO" en Río tiene Ab wheel 3x, Hollow body 3x y
// Pasadas de velocidad 4x— donde sí hay descanso y el ciclo es lo que
// corresponde. Es además la misma prueba que ya usa getCircuitColor().
function esCircuitoHiit(circ) {
  return /hiit/i.test(circ?.nombre || '');
}

// El texto describe lo que hará el PRÓXIMO toque, no el estado actual: el
// estado ya lo dice el contador. Lo usan el render y la actualización en sitio,
// así que vive acá para que no se desincronicen.
function checkAllLabels(nombre, hechas, total, hiit) {
  if (hiit) {
    return hechas >= total
      ? { aria: `Desmarcar las ${total} series de ${nombre}`, title: 'Desmarcar todas' }
      : { aria: `Marcar las ${total} series de ${nombre}`, title: `Marcar las ${total} series` };
  }
  return hechas >= total
    ? { aria: `Borrar las ${total} series marcadas de ${nombre}`, title: 'Borrar todas' }
    : { aria: `Marcar la serie ${hechas + 1} de ${total} de ${nombre}`, title: `Marcar la serie ${hechas + 1}` };
}

// La rutina dice '30s' o '20m' y acá sólo queda el número: sin la unidad, una
// plancha de 30 segundos se leía "30 rep".
function unidadReps(e) {
  const u = String(e.reps ?? '').trim().match(/^\d+\s*(s|seg|min|m)$/i)?.[1]?.toLowerCase();
  return u === 'seg' || u === 's' ? 's' : u || 'rep';
}

// ── Exercise card (v1-style: collapsed summary+check, expanded steppers) ────
function renderExerciseCard(e, ci, ei) {
  const key = `${ci}-${ei}`;
  const isExpanded = expandedExercises.has(key);
  const totalSeries = e.seriesData.length;
  const doneCount = e.seriesData.filter(s => s.done).length;
  const allDone = doneCount === totalSeries;
  const circ = workoutState.circuitos[ci];
  const canRemove = editMode && circ.ejercicios.length > 1;

  const chalecoExtra = e.chaleco ? (e.chalecoPeso || 0) : 0;
  // Green = active, matching .chaleco-toggle-btn.active / .check-all-btn.all-done.
  // Only the icon is tinted: the text already breaks out the vest as "(+8 🛡)".
  const chalecoIcon = `<i class="ph ph-shield-plus" style="font-size:13px;vertical-align:-1px;color:#4ade80;"></i>`;
  const summaryParts = [`${totalSeries} series`];
  if (e.seriesData[0]) summaryParts.push(`${e.seriesData[0].reps} ${unidadReps(e)}`);
  if (e.usaPeso && e.seriesData[0]) {
    const effective = (e.seriesData[0].peso || 0) + chalecoExtra;
    summaryParts.push(`${fmt(effective)}${chalecoExtra ? ` (+${fmtNum(chalecoExtra)}${chalecoIcon})` : ''}`);
  } else if (chalecoExtra) {
    summaryParts.push(`${fmt(chalecoExtra)} ${chalecoIcon}`);
  }
  // El progreso NO va acá: lo dice el contador del botón "hacer todo", donde se
  // lee de un vistazo. Repetirlo en esta línea le robaba lugar a series/reps/kg.
  const summaryText = summaryParts.join(' · ');

  // En modo edición manda el orden (arrastrar, cambiar, quitar): sin figura.
  const figura = editMode ? '' : miniFigura(e.nombre, 'exercise-figura');

  return `
    <div class="exercise-card ${isExpanded ? 'expanded' : ''} ${allDone ? 'all-done' : ''} ${figura ? 'con-figura' : ''}" data-ci="${ci}" data-ei="${ei}">
      ${figura}
      <div class="exercise-card-header" data-expand-key="${key}">
        <div class="exercise-name-group">
          ${editMode ? `<i class="ph ph-dots-six-vertical drag-handle" style="font-size:20px;color:var(--color-text-muted);cursor:grab;touch-action:none;flex-shrink:0;"></i>` : ''}
          <div class="exercise-card-name">${e.nombre}</div>
          <button class="btn-icon info-btn" data-nombre="${e.nombre}" title="Info">
            <i class="ph ph-info" style="font-size:20px;color:var(--color-text-muted);"></i>
          </button>
        </div>
        <div style="display:flex;align-items:center;gap:4px;">
          ${editMode ? `
            <button class="btn-icon edit-action-btn" data-action="replace-exercise" data-ci="${ci}" data-ei="${ei}" title="Reemplazar">
              <i class="ph ph-swap" style="font-size:18px;color:var(--color-text-muted);"></i>
            </button>
            ${canRemove ? `
            <button class="btn-icon edit-action-btn" data-action="remove-exercise" data-ci="${ci}" data-ei="${ei}" title="Quitar">
              <i class="ph ph-trash" style="font-size:18px;color:var(--color-danger);"></i>
            </button>` : ''}
          ` : ''}
        </div>
      </div>

      <div class="exercise-collapse-wrap ${isExpanded ? '' : 'show'}" data-summary-key="${key}">
        <div class="exercise-collapse-inner">
          <div class="exercise-summary">
            <span>${summaryText}</span>
            <button class="check-all-btn ${allDone ? 'all-done' : (doneCount > 0 ? 'partial' : '')}"
                    data-ci="${ci}" data-ei="${ei}"
                    aria-label="${checkAllLabels(e.nombre, doneCount, totalSeries, esCircuitoHiit(circ)).aria}"
                    title="${checkAllLabels(e.nombre, doneCount, totalSeries, esCircuitoHiit(circ)).title}">
              <i class="${allDone ? 'ph-fill' : 'ph'} ph-check-circle" style="font-size:22px;"></i>
              <span class="check-all-count">${doneCount}/${totalSeries}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="exercise-collapse-wrap ${isExpanded ? 'show' : ''}" data-body-key="${key}">
        <div class="exercise-collapse-inner">
          <div class="exercise-body">
        ${(() => {
          const cat = EJERCICIOS_CATALOGO.find(c => c.nombre === e.nombre);
          const isFuncional = cat?.tipo === 'funcional';
          return isFuncional && chalecoApplies(e.nombre) ? `
        <div class="peso-toggle-row">
          <button class="chaleco-toggle-btn ${e.chaleco ? 'active' : ''}" data-ci="${ci}" data-ei="${ei}" title="Chaleco">
            <i class="${e.chaleco ? 'ph-fill' : 'ph'} ph-check-circle" style="font-size:20px;"></i>
            <i class="ph ph-shield-plus" style="font-size:14px;"></i> Chaleco
          </button>
          ${e.chaleco ? `
          <div class="chaleco-peso-input" style="display:flex;align-items:center;gap:4px;margin-left:var(--space-sm);">
            <input type="text" class="stepper-input chaleco-peso-field" data-ci="${ci}" data-ei="${ei}" value="${toDisplay(e.chalecoPeso || 0)}" data-shown="${toDisplay(e.chalecoPeso || 0)}" inputmode="decimal" style="width:60px;text-align:center;">
            <span style="font-size:var(--text-xs);color:var(--color-text-muted);">${unidadActual()}</span>
          </div>` : ''}
        </div>` : '';
        })()}
        ${e._suggestion ? `
          <div class="suggestion-banner">
            <i class="ph ph-trend-up"></i> +${incrementoDisplay(e._sugInc)} ${unidadActual()} sugerido (→ ${fmtConEquiv(e._suggestion)})
          </div>` : e._progressCount === 1 ? `
          <div class="suggestion-banner suggestion-banner--progress">
            <i class="ph ph-timer"></i> 1/2 sesiones — mantener peso
          </div>` : ''}

        <div class="vuelta-headers">
          <span>${{ s: 'Segundos', min: 'Minutos', m: 'Metros' }[unidadReps(e)] || 'Reps'}</span>
          ${e.usaPeso ? `<span>Peso (${unidadActual()})</span>` : ''}
          <span class="vuelta-header-right"></span>
        </div>

        ${(() => {
          const showBanda = bandaAplica(e.nombre);
          return e.seriesData.map((s, si) => `
          <div class="vuelta-row ${s.done ? 'vuelta-done' : ''}">
            <div class="vuelta-left">
              <div class="vuelta-group">
                <div class="stepper stepper-sm">
                  <button class="stepper-btn" data-action="dec" data-field="reps" data-ci="${ci}" data-ei="${ei}" data-si="${si}">−</button>
                  <input type="number" class="stepper-input" data-field="reps" data-ci="${ci}" data-ei="${ei}" data-si="${si}" value="${s.reps}" inputmode="numeric">
                  <button class="stepper-btn" data-action="inc" data-field="reps" data-ci="${ci}" data-ei="${ei}" data-si="${si}">+</button>
                </div>
              </div>
              ${e.usaPeso ? `
              <div class="vuelta-group">
                <div class="stepper stepper-sm">
                  <button class="stepper-btn" data-action="dec" data-field="peso" data-ci="${ci}" data-ei="${ei}" data-si="${si}">−</button>
                  <input type="text" class="stepper-input" data-field="peso" data-ci="${ci}" data-ei="${ei}" data-si="${si}" value="${toDisplay(s.peso)}" data-shown="${toDisplay(s.peso)}" inputmode="decimal">
                  <button class="stepper-btn" data-action="inc" data-field="peso" data-ci="${ci}" data-ei="${ei}" data-si="${si}">+</button>
                </div>
                <div class="peso-eq">${equivalente(s.peso)}</div>
              </div>` : ''}
              ${showBanda ? `
              <div class="banda-selector">
                <button class="banda-size-btn" data-ci="${ci}" data-ei="${ei}" data-si="${si}" title="Tamaño">${(s.bandaSize || 'sm') === 'lg' ? 'Lg' : 'Sm'}</button>
                <div class="banda-level-group">
                  ${[1,2,3].map(n => `<button class="banda-level-btn ${(s.bandaNivel || 1) === n ? 'active' : ''}" data-ci="${ci}" data-ei="${ei}" data-si="${si}" data-nivel="${n}">${n}</button>`).join('')}
                </div>
              </div>` : ''}
            </div>
            <div class="vuelta-right">
              <span class="vuelta-label">S${si + 1}</span>
              <button class="vuelta-check" data-ci="${ci}" data-ei="${ei}" data-si="${si}">
                <i class="${s.done ? 'ph-fill' : 'ph'} ph-check-circle" style="font-size:22px;"></i>
              </button>
              ${totalSeries > 1 ? `
              <button class="vuelta-remove" data-ci="${ci}" data-ei="${ei}" data-si="${si}" title="Quitar serie">
                <i class="ph ph-x" style="font-size:14px;"></i>
              </button>` : ''}
            </div>
          </div>
        `).join('');
        })()}

        <button class="add-serie-btn" data-ci="${ci}" data-ei="${ei}">
          <i class="ph ph-plus"></i> Serie
        </button>
          </div>
        </div>
      </div>
    </div>
  `;
}


// ── Event binding (delegated where possible) ────────────────────────────────
function bindEvents(container) {
  container.querySelector('#btn-salir')?.addEventListener('click', () => showExitDialog(container));
  container.querySelector('#btn-unidad')?.addEventListener('click', () => {
    // Primero se confirma lo que se estaba tipeando, en la unidad vieja.
    document.activeElement?.blur?.();
    const nueva = otraUnidad(unidadActual());
    setUnidad(nueva, workoutState.usuario);
    incremento = INCREMENTO_DEFAULT[nueva];
    persistWorkout();
    renderWorkout(container);
    showToast(nueva === 'lb' ? 'Pesos en lb (se guardan en kg)' : 'Pesos en kg');
  });

  container.querySelectorAll('.circuit-tab[data-idx]').forEach(tab => {
    tab.addEventListener('click', (e) => {
      if (e.target.closest('.circuit-tab-remove')) return;
      const newIdx = parseInt(tab.dataset.idx);
      container.style.setProperty('--slide-from', newIdx > activeCircuitIdx ? '30px' : '-30px');
      activeCircuitIdx = newIdx;
      renderWorkout(container);
    });
  });

  // Toggle edit mode
  container.querySelector('#btn-toggle-edit')?.addEventListener('click', () => {
    editMode = !editMode;
    renderWorkout(container);
  });

  // Add circuit (edit mode)
  container.querySelector('#btn-add-circuit')?.addEventListener('click', () => {
    const newCircuit = {
      id: crypto.randomUUID(),
      nombre: `CIRCUITO ${workoutState.circuitos.length + 1}`,
      completed: false,
      ejercicios: [{
        id: crypto.randomUUID(),
        nombre: 'Nuevo ejercicio',
        tipo: 'fuerza',
        series: 2,
        reps: '8-12',
        usaPeso: false,
        seriesData: [{ reps: 8, peso: 0, done: false }, { reps: 8, peso: 0, done: false }],
      }],
    };
    workoutState.circuitos.push(newCircuit);
    activeCircuitIdx = workoutState.circuitos.length - 1;
    persistWorkout();
    renderWorkout(container);
    showToastAction('Circuito agregado', '↺ Deshacer', () => {
      workoutState.circuitos.pop();
      activeCircuitIdx = Math.min(activeCircuitIdx, workoutState.circuitos.length - 1);
      persistWorkout();
      renderWorkout(container);
    });
  });

  // Remove circuit (edit mode)
  container.querySelectorAll('.circuit-tab-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const ci = parseInt(btn.dataset.removeCi);
      if (workoutState.circuitos.length <= 1) return;
      const removed = workoutState.circuitos.splice(ci, 1)[0];
      const prevIdx = activeCircuitIdx;
      if (activeCircuitIdx >= workoutState.circuitos.length) activeCircuitIdx = workoutState.circuitos.length - 1;
      persistWorkout();
      renderWorkout(container);
      showToastAction('Circuito eliminado', '↺ Deshacer', () => {
        workoutState.circuitos.splice(ci, 0, removed);
        activeCircuitIdx = prevIdx;
        persistWorkout();
        renderWorkout(container);
      });
    });
  });

  container.querySelectorAll('.incremento-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      incremento = parseFloat(btn.dataset.inc);
      container.querySelectorAll('.incremento-btn').forEach(b => b.classList.toggle('active', parseFloat(b.dataset.inc) === incremento));
    });
  });

  container.querySelector('#btn-prev-circuit')?.addEventListener('click', () => {
    if (activeCircuitIdx > 0) {
      activeCircuitIdx--;
      container.style.setProperty('--slide-from', '-30px');
      renderWorkout(container);
    }
  });
  container.querySelector('#btn-next-circuit')?.addEventListener('click', () => {
    if (activeCircuitIdx < workoutState.circuitos.length - 1) {
      activeCircuitIdx++;
      container.style.setProperty('--slide-from', '30px');
      renderWorkout(container);
    }
  });
  // Pasa por la compuerta. El camino "Salir → Finalizar y guardar" NO pasa por
  // acá y se queda como estaba: ese diálogo ya es la confirmación.
  container.querySelector('#btn-finish-workout')?.addEventListener('click', () => showFinishConfirm(container));

  bindExerciseEvents(container, container);
  if (editMode) initDragReorder(container);
}

// ── Drag-to-reorder exercises within a circuit ───────────────────────────────
function initDragReorder(container) {
  const exercisesContainer = container.querySelector('#exercises-container');
  if (!exercisesContainer) return;

  let dragEl = null;
  let placeholder = null;
  let startY = 0;
  let offsetY = 0;
  let cards = [];

  exercisesContainer.querySelectorAll('.drag-handle').forEach(handle => {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragEl = handle.closest('.exercise-card');
      if (!dragEl) return;

      const rect = dragEl.getBoundingClientRect();
      startY = e.clientY;
      offsetY = e.clientY - rect.top;

      placeholder = document.createElement('div');
      placeholder.className = 'drag-placeholder';
      placeholder.style.height = rect.height + 'px';

      dragEl.style.position = 'fixed';
      dragEl.style.top = rect.top + 'px';
      dragEl.style.left = rect.left + 'px';
      dragEl.style.width = rect.width + 'px';
      dragEl.style.zIndex = '1000';
      dragEl.style.opacity = '0.9';
      dragEl.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)';
      dragEl.style.transition = 'none';
      dragEl.style.pointerEvents = 'none';

      dragEl.parentNode.insertBefore(placeholder, dragEl);

      cards = [...exercisesContainer.querySelectorAll('.exercise-card:not([style*="position: fixed"])')];

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp, { once: true });
    });
  });

  function onMove(e) {
    if (!dragEl) return;
    const y = e.clientY - offsetY;
    dragEl.style.top = y + 'px';

    const centerY = e.clientY;
    for (const card of cards) {
      const r = card.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      if (centerY < mid) {
        exercisesContainer.insertBefore(placeholder, card);
        return;
      }
    }
    const addBtn = exercisesContainer.querySelector('.btn-add-ej');
    exercisesContainer.insertBefore(placeholder, addBtn || null);
  }

  function onUp() {
    document.removeEventListener('pointermove', onMove);
    if (!dragEl || !placeholder) return;

    dragEl.style.position = '';
    dragEl.style.top = '';
    dragEl.style.left = '';
    dragEl.style.width = '';
    dragEl.style.zIndex = '';
    dragEl.style.opacity = '';
    dragEl.style.boxShadow = '';
    dragEl.style.transition = '';
    dragEl.style.pointerEvents = '';

    placeholder.replaceWith(dragEl);

    const newOrder = [...exercisesContainer.querySelectorAll('.exercise-card')].map(c => parseInt(c.dataset.ei));
    const circ = workoutState.circuitos[activeCircuitIdx];
    const reordered = newOrder.map(i => circ.ejercicios[i]);
    circ.ejercicios = reordered;
    persistWorkout();
    renderWorkout(container);

    dragEl = null;
    placeholder = null;
    cards = [];
  }
}

function bindExerciseEvents(container, scope) {
  // Expand/collapse — header tap (no chevron)
  scope.querySelectorAll('.exercise-card-header[data-expand-key]').forEach(header => {
    header.addEventListener('click', (evt) => {
      if (evt.target.closest('.btn-icon') || evt.target.closest('.edit-action-btn') || evt.target.closest('.drag-handle')) return;
      toggleExpand(header.dataset.expandKey, container);
    });
  });

  // Check general del colapsado: avanza de a una serie y, al estar completo,
  // borra todas. 0/2 → 1/2 → 2/2 → 0/2.
  //
  // Es el formato el que lo pide. Estas rutinas son circuitos, y un circuito se
  // recorre por rondas: una serie de cada ejercicio, descanso, ronda 2. Al
  // terminar la ronda 1 todos los ejercicios quedan a mitad de camino, y hasta
  // ahora eso NO se podía registrar sin desplegar la card, porque el botón sólo
  // marcaba todo o nada.
  //
  // Marca siempre la primera serie sin hacer. Que el contador sea ordinal
  // ("cuántas") y los checks del desplegado posicionales ("la serie 2") no entra
  // en conflicto: cuando se saltea una serie es la última, porque el orden es
  // secuencial. Hacer la 1 y la 3 sin la 2 no pasa entrenando.
  // Y MANTENERLO APRETADO marca todas de una. Las dos cosas que se piden del
  // botón chocan en el primer toque —con 2 series, ese toque o marca una o
  // marca todas— así que hace falta un segundo canal de entrada. Partir el chip
  // en dos zonas no daba: a 86px quedan de 43, por debajo del mínimo de 44, y
  // ensancharlo a 112 recorta el texto del resumen en pantallas de 360.
  //
  // El gesto es invisible por naturaleza, así que el chip se llena mientras se
  // mantiene: si alguna vez se aprieta de más, se ve arrancar el relleno y el
  // gesto queda aprendido. Soltar antes no hace nada y cuenta como toque.
  scope.querySelectorAll('.check-all-btn').forEach(btn => {
    const { ci, ei } = btn.dataset;
    let timer = null;
    let yaMarco = false;   // el long-press completó: hay que comerse el click

    const series = () => workoutState.circuitos[ci].ejercicios[ei].seriesData;

    const cancelar = () => {
      clearTimeout(timer); timer = null;
      btn.classList.remove('cargando');
    };

    const marcarTodas = () => {
      yaMarco = true;
      btn.classList.remove('cargando');
      btn.classList.add('completado-de-una');
      setTimeout(() => btn.classList.remove('completado-de-una'), 300);
      series().forEach(s => { s.done = true; });
      persistWorkout();
      syncDoneUI(container, ci, ei);
    };

    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      yaMarco = false;
      if (series().every(s => s.done)) return;   // ya está completo, nada que mantener
      btn.classList.add('cargando');
      timer = setTimeout(marcarTodas, 450);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
      btn.addEventListener(ev, cancelar));

    btn.addEventListener('click', () => {
      if (yaMarco) { yaMarco = false; return; }   // el gesto ya hizo lo suyo
      cancelar();
      const s = series();
      const todasHechas = s.length > 0 && s.every(x => x.done);
      if (esCircuitoHiit(workoutState.circuitos[ci])) {
        // HIIT: todo o nada, como antes del ciclo.
        s.forEach(x => { x.done = !todasHechas; });
      } else if (todasHechas) {
        s.forEach(x => { x.done = false; });
      } else {
        const siguiente = s.find(x => !x.done);
        if (siguiente) siguiente.done = true;
        pistaMantenerApretado();
      }
      persistWorkout();
      syncDoneUI(container, ci, ei);
    });
  });

  // Info buttons
  montarFiguras(scope);

  scope.querySelectorAll('.info-btn, .exercise-figura').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEjercicioInfo(btn.dataset.nombre || btn.dataset.figura, ({ renamed, oldName, newName } = {}) => {
        if (renamed) {
          workoutState.circuitos.forEach(c => {
            c.ejercicios.forEach(ej => { if (ej.nombre === oldName) ej.nombre = newName; });
          });
        }
        workoutState.circuitos.forEach(c => {
          c.ejercicios.forEach(ej => {
            ej.usaPeso = inferUsaPeso(ej.nombre);
          });
        });
        persistWorkout();
        renderWorkout(document.getElementById('view-container'));
      });
    });
  });

  // Stepper buttons
  scope.querySelectorAll('.stepper-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const { action, field, ci, ei, si } = btn.dataset;
      const series = workoutState.circuitos[ci].ejercicios[ei].seriesData[si];
      if (field === 'reps') {
        series.reps = Math.max(0, series.reps + (action === 'inc' ? 1 : -1));
      } else {
        // Se suma en la unidad que se ve y se reconvierte una sola vez a kg.
        const u = unidadActual();
        const prox = Math.max(0, parseFloat((toDisplay(series.peso, u) + (action === 'inc' ? incremento : -incremento)).toFixed(2)));
        series.peso = fromDisplay(prox, u);
      }
      const valEl = btn.closest('.stepper')?.querySelector('.stepper-input');
      if (valEl) {
        valEl.value = field === 'peso' ? toDisplay(series.peso) : series.reps;
        if (field === 'peso') {
          valEl.dataset.shown = valEl.value;
          const eq = btn.closest('.vuelta-group')?.querySelector('.peso-eq');
          if (eq) eq.textContent = equivalente(series.peso);
        }
        valEl.classList.remove('value-bump');
        void valEl.offsetWidth;
        valEl.classList.add('value-bump');
      }
      persistWorkout();
    });
  });

  // Stepper direct input (exclude chaleco peso which has its own handler)
  scope.querySelectorAll('.stepper-input:not(.chaleco-peso-field)').forEach(input => {
    let debounceTimer;
    const save = () => {
      clearTimeout(debounceTimer);
      const { field, ci, ei, si } = input.dataset;
      const series = workoutState.circuitos[ci].ejercicios[ei].seriesData[si];
      const val = parseDecimal(input.value);
      if (field === 'reps') {
        series.reps = Math.max(0, Math.round(val));
      } else {
        // Si no tocó nada, no se reescribe: lo mostrado va redondeado (lb a 0.5)
        // y guardarlo de vuelta deformaría el kg exacto.
        if (input.value === input.dataset.shown) return;
        series.peso = Math.max(0, fromDisplay(val));
        input.dataset.shown = input.value;
        const eq = input.closest('.vuelta-group')?.querySelector('.peso-eq');
        if (eq) eq.textContent = equivalente(series.peso);
      }
      persistWorkout();
    };
    input.addEventListener('input', () => { clearTimeout(debounceTimer); debounceTimer = setTimeout(save, 600); });
    input.addEventListener('change', () => save());
    input.addEventListener('focus', () => { input.select(); });
  });

  // Chaleco toggle
  scope.querySelectorAll('.chaleco-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const { ci, ei } = btn.dataset;
      const ejercicio = workoutState.circuitos[ci].ejercicios[ei];
      ejercicio.chaleco = !ejercicio.chaleco;
      if (ejercicio.chaleco && !ejercicio.chalecoPeso) {
        const last = lastChalecoPeso(ejercicio.nombre, workoutState.usuario);
        ejercicio.chalecoPeso = last || 9;
      }
      if (!ejercicio.chaleco) ejercicio.chalecoPeso = 0;
      persistWorkout();
      refreshExercises(container);
    });
  });

  // Chaleco peso input — no refreshExercises to avoid destroying the input on iPad
  scope.querySelectorAll('.chaleco-peso-field').forEach(input => {
    let debounceTimer;
    const save = () => {
      clearTimeout(debounceTimer);
      const { ci, ei } = input.dataset;
      const ejercicio = workoutState.circuitos[ci].ejercicios[ei];
      if (input.value === input.dataset.shown) return;
      ejercicio.chalecoPeso = Math.max(0, fromDisplay(parseDecimal(input.value)));
      input.dataset.shown = input.value;
      persistWorkout();
    };
    input.addEventListener('input', () => { clearTimeout(debounceTimer); debounceTimer = setTimeout(save, 600); });
    input.addEventListener('change', () => save());
    input.addEventListener('focus', () => { input.select(); });
  });

  // Banda size toggle (sm/lg)
  scope.querySelectorAll('.banda-size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const { ci, ei, si } = btn.dataset;
      const s = workoutState.circuitos[ci].ejercicios[ei].seriesData[si];
      s.bandaSize = (s.bandaSize || 'sm') === 'sm' ? 'lg' : 'sm';
      persistWorkout();
      refreshExercises(container);
    });
  });

  // Banda level (1/2/3)
  scope.querySelectorAll('.banda-level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const { ci, ei, si, nivel } = btn.dataset;
      const s = workoutState.circuitos[ci].ejercicios[ei].seriesData[si];
      s.bandaNivel = parseInt(nivel);
      persistWorkout();
      refreshExercises(container);
    });
  });

  // Series done
  scope.querySelectorAll('.vuelta-check').forEach(btn => {
    btn.addEventListener('click', () => {
      const { ci, ei, si } = btn.dataset;
      const series = workoutState.circuitos[ci].ejercicios[ei].seriesData[si];
      series.done = !series.done;
      persistWorkout();
      syncDoneUI(container, ci, ei);
    });
  });

  // Remove serie
  scope.querySelectorAll('.vuelta-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const { ci, ei, si } = btn.dataset;
      const ejercicio = workoutState.circuitos[ci].ejercicios[ei];
      if (ejercicio.seriesData.length > 1) {
        ejercicio.seriesData.splice(parseInt(si), 1);
        persistWorkout();
        refreshExercises(container);
      }
    });
  });

  // Add serie
  scope.querySelectorAll('.add-serie-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const { ci, ei } = btn.dataset;
      const ejercicio = workoutState.circuitos[ci].ejercicios[ei];
      const last = ejercicio.seriesData[ejercicio.seriesData.length - 1];
      const newSerie = { reps: last?.reps || 8, peso: last?.peso || 0, done: false };
      if (bandaAplica(ejercicio.nombre)) {
        newSerie.bandaSize = last?.bandaSize || 'sm';
        newSerie.bandaNivel = last?.bandaNivel || 1;
      }
      ejercicio.seriesData.push(newSerie);
      persistWorkout();
      refreshExercises(container);
    });
  });

  // Edit mode: add exercise to circuit
  scope.querySelectorAll('.btn-add-ej').forEach(btn => {
    btn.addEventListener('click', () => {
      const ci = parseInt(btn.dataset.ci);
      showExercisePicker(container, ci, null);
    });
  });

  // Edit mode: replace exercise
  scope.querySelectorAll('[data-action="replace-exercise"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const ci = parseInt(btn.dataset.ci);
      const ei = parseInt(btn.dataset.ei);
      showExercisePicker(container, ci, ei);
    });
  });

  // Edit mode: remove exercise
  scope.querySelectorAll('[data-action="remove-exercise"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const ci = parseInt(btn.dataset.ci);
      const ei = parseInt(btn.dataset.ei);
      const circ = workoutState.circuitos[ci];
      if (circ.ejercicios.length > 1) {
        const removed = circ.ejercicios.splice(ei, 1)[0];
        persistWorkout();
        refreshExercises(container);
        showToastAction('Ejercicio eliminado', '↺ Deshacer', () => {
          circ.ejercicios.splice(ei, 0, removed);
          persistWorkout();
          refreshExercises(container);
        });
      }
    });
  });
}

function toggleExpand(key, container) {
  if (expandedExercises.has(key)) expandedExercises.delete(key);
  else expandedExercises.add(key);
  const summaryWrap = document.querySelector(`[data-summary-key="${key}"]`);
  const bodyWrap = document.querySelector(`[data-body-key="${key}"]`);
  const card = summaryWrap?.closest('.exercise-card');
  if (summaryWrap && bodyWrap) {
    const isNowExpanded = expandedExercises.has(key);
    summaryWrap.classList.add('animate');
    bodyWrap.classList.add('animate');
    summaryWrap.classList.toggle('show', !isNowExpanded);
    bodyWrap.classList.toggle('show', isNowExpanded);
    card?.classList.toggle('expanded', isNowExpanded);
  }
}

// Actualiza en el sitio todo lo que cambia al marcar o desmarcar series, sin
// volver a generar HTML.
//
// `refreshExercises()` hace `innerHTML = ...`, que destruye y recrea todas las
// cards. Eso vuelve a disparar la cascada de entrada (`cardFadeIn`, 250 ms con
// delay escalonado por card): medido, justo después del refresh las cards
// quedan en `opacity: 0` y vuelven a aparecer. O sea que cada toque hacía
// parpadear la lista entera, y dejaba al botón recién tocado reemplazado por
// otro nodo debajo del dedo. Con el check general cíclico eso pasaría hasta
// cuatro veces seguidas y los toques rápidos se perderían.
//
// Sólo se toca lo que depende de `done`. Todo lo demás (reps, peso, bandas)
// sigue yendo por `refreshExercises`, porque cambia el layout de la card.
function syncDoneUI(container, ci, ei) {
  const e = workoutState.circuitos[ci]?.ejercicios[ei];
  const card = container.querySelector(`.exercise-card[data-ci="${ci}"][data-ei="${ei}"]`);
  if (!e || !card) return;

  const total = e.seriesData.length;
  const hechas = e.seriesData.filter(s => s.done).length;
  const allDone = total > 0 && hechas === total;

  // Filas del desplegado
  card.querySelectorAll('.vuelta-row').forEach((row, si) => {
    const s = e.seriesData[si];
    if (!s) return;
    row.classList.toggle('vuelta-done', !!s.done);
    const icono = row.querySelector('.vuelta-check i');
    if (icono) icono.className = `${s.done ? 'ph-fill' : 'ph'} ph-check-circle`;
  });

  // Chip del colapsado
  const btn = card.querySelector('.check-all-btn');
  if (btn) {
    btn.classList.toggle('all-done', allDone);
    btn.classList.toggle('partial', !allDone && hechas > 0);
    const icono = btn.querySelector('i');
    if (icono) icono.className = `${allDone ? 'ph-fill' : 'ph'} ph-check-circle`;
    const cnt = btn.querySelector('.check-all-count');
    if (cnt) cnt.textContent = `${hechas}/${total}`;
    const { aria, title } = checkAllLabels(e.nombre, hechas, total, esCircuitoHiit(workoutState.circuitos[ci]));
    btn.setAttribute('aria-label', aria);
    btn.title = title;
  }
  card.classList.toggle('all-done', allDone);

  // Circuito: tabs, barra y el check al lado del nombre. Ese último vive fuera
  // de #exercises-container, así que `refreshExercises` nunca lo actualizaba y
  // sólo aparecía al volver a entrar al circuito.
  checkCircuitCompletion(ci);
  updateCircuitTabs(container);
  updateProgressBar(container);
  const label = container.querySelector('.workout-circuit-label');
  if (label && ci === activeCircuitIdx) {
    const completo = workoutState.circuitos[ci].completed;
    let marca = label.querySelector('.circuit-done-check');
    if (completo && !marca) {
      marca = document.createElement('span');
      marca.className = 'circuit-done-check';
      marca.innerHTML = SVG_CHECK;
      label.querySelector('.circuit-label-text')?.after(marca);
    } else if (!completo && marca) {
      marca.remove();
    }
  }
}

function refreshExercises(container) {
  const el = document.getElementById('exercises-container');
  if (!el) return;
  const c = workoutState.circuitos[activeCircuitIdx];
  el.innerHTML = c.ejercicios.map((e, ei) => renderExerciseCard(e, activeCircuitIdx, ei)).join('');
  bindExerciseEvents(container, el);
  updateCircuitTabs(container);
  updateProgressBar(container);
}

function getOverallProgress() {
  if (!workoutState) return 0;
  let done = 0, total = 0;
  workoutState.circuitos.forEach(c => {
    c.ejercicios.forEach(e => {
      total += e.seriesData.length;
      done += e.seriesData.filter(s => s.done).length;
    });
  });
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

function checkCircuitCompletion(ci) {
  const circ = workoutState.circuitos[ci];
  circ.completed = circ.ejercicios.every(ex => ex.seriesData.every(s => s.done));
}

function updateCircuitTabs(container) {
  workoutState.circuitos.forEach((c, i) => {
    const tab = container.querySelector(`.circuit-tab[data-idx="${i}"]`);
    if (tab) {
      tab.classList.toggle('done', c.completed);
      tab.innerHTML = c.completed ? SVG_CHECK : `${i + 1}`;
    }
  });
}

function updateProgressBar(container) {
  const fill = container.querySelector('.circuit-progress-fill');
  if (fill) fill.style.width = `${getOverallProgress()}%`;
}

// ── Exercise picker modal (for edit mode replace) ───────────────────────────
function getSimilarExercises(nombre) {
  const current = EJERCICIOS_CATALOGO.find(e => e.nombre === nombre);
  if (!current) return [];
  const currentMuscles = new Set((current.musculos || '').split(',').map(m => m.trim().toLowerCase()).filter(Boolean));

  return EJERCICIOS_CATALOGO
    .filter(e => e.nombre !== nombre)
    .map(e => {
      let score = 0;
      if (e.grupo === current.grupo) score += 3;
      const eMuscles = (e.musculos || '').split(',').map(m => m.trim().toLowerCase()).filter(Boolean);
      const shared = eMuscles.filter(m => currentMuscles.has(m)).length;
      score += shared * 2;
      if (e.tipo === current.tipo) score += 1;
      return { ...e, score };
    })
    .filter(e => e.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

function showExercisePicker(container, ci, ei) {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');

  let searchQuery = '';
  const oldName = ei !== null ? workoutState.circuitos[ci].ejercicios[ei]?.nombre : null;
  const similar = oldName ? getSimilarExercises(oldName) : [];

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // Este picker solo cerraba con la cruz. El resto de la app cierra tocando el
  // fondo o con Escape, y un sheet que no se puede descartar es justo lo que
  // molesta cuando queda mal posicionado.
  function alEscapePicker(e) { if (e.key === 'Escape') cerrar(); }
  function alFondoPicker(e) { if (e.target === overlay) cerrar(); }
  function cerrar() {
    document.removeEventListener('keydown', alEscapePicker);
    overlay.removeEventListener('click', alFondoPicker);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }
  document.addEventListener('keydown', alEscapePicker);
  overlay.addEventListener('click', alFondoPicker);

  // El sheet se arma UNA sola vez y despues solo se parchea la lista.
  //
  // Antes se reescribia overlay.innerHTML entero en cada tecla, asi que
  // .modal-sheet era un elemento nuevo por letra y la animacion sheetUp
  // arrancaba de cero —desde translateY(100%), o sea fuera de pantalla— cada
  // vez. Tipeando a velocidad normal el sheet nunca terminaba de llegar. Por
  // eso habia un focus() + setSelectionRange() aca: el input se destruia y
  // habia que devolverle el foco y el cursor a mano.
  overlay.innerHTML = `
    <div class="modal-sheet modal-sheet--search">
      <div class="modal-header">
        <h2 class="modal-title">${ei === null ? 'Agregar ejercicio' : 'Reemplazar ejercicio'}</h2>
        <button class="modal-close">&times;</button>
      </div>
      <div class="picker-search">
        <input type="text" class="search-input" placeholder="Buscar ejercicio..."
               autocomplete="off" autocorrect="off" autocapitalize="none"
               spellcheck="false" enterkeyhint="search" style="width:100%;box-sizing:border-box;">
      </div>
      <div class="picker-results" style="display:flex;flex-direction:column;gap:2px;"></div>
    </div>
  `;

  const input = overlay.querySelector('.search-input');
  const lista = overlay.querySelector('.picker-results');
  overlay.querySelector('.modal-close').addEventListener('click', cerrar);

  function elegir(nombre) {
    const circ = workoutState.circuitos[ci];
    if (ei === null) {
      const newEj = {
        id: crypto.randomUUID(),
        nombre,
        tipo: 'fuerza',
        series: 3,
        reps: '10',
        usaPeso: inferUsaPeso(nombre),
        seriesData: Array.from({ length: 3 }, () => ({ reps: 10, peso: 0, done: false })),
      };
      prefillExercise(newEj);
      circ.ejercicios.push(newEj);
      cerrar();
      persistWorkout();
      refreshExercises(container);
      showToastAction(`Agregado: ${nombre}`, '↺ Deshacer', () => {
        circ.ejercicios.pop();
        persistWorkout();
        refreshExercises(container);
      });
    } else {
      const oldE = circ.ejercicios[ei];
      const backup = { ...oldE };
      const newE = {
        id: crypto.randomUUID(),
        nombre,
        tipo: 'fuerza',
        series: oldE.series,
        reps: oldE.reps,
        usaPeso: inferUsaPeso(nombre),
        seriesData: Array.from({ length: oldE.seriesData.length }, () => ({
          reps: oldE.seriesData[0]?.reps || 8,
          peso: 0,
          done: false,
        })),
      };
      prefillExercise(newE);
      circ.ejercicios[ei] = newE;
      cerrar();
      persistWorkout();
      refreshExercises(container);
      showToastAction(`Reemplazado → ${nombre}`, '↺ Deshacer', () => {
        circ.ejercicios[ei] = backup;
        persistWorkout();
        refreshExercises(container);
      });
    }
  }

  function renderResultados() {
    const results = searchQuery ? searchEjercicios(searchQuery, 'todos') : EJERCICIOS_CATALOGO;

    // Mismo criterio que el buscador: sin tildes y por palabras sueltas.
    const similarFiltered = (similar.length > 0 && searchQuery)
      ? similar.filter(e => coincideBusqueda(e, searchQuery))
      : similar;

    const similarNames = new Set(similarFiltered.map(e => e.nombre));
    const rest = results.filter(e => !similarNames.has(e.nombre) && e.nombre !== oldName);

    if (!similarFiltered.length && !rest.length) {
      lista.innerHTML = `
        <div class="picker-empty">
          <i class="ph-light ph-magnifying-glass" aria-hidden="true"></i>
          <p class="picker-empty-title">Nada coincide con “${esc(searchQuery)}”</p>
          <p class="picker-empty-hint">Probá con una palabra sola: “sentadilla”, “banda”, “remo”.</p>
        </div>`;
      return;
    }

    const grouped = {};
    for (const e of rest) (grouped[e.grupo] ||= []).push(e);

    const similarHTML = similarFiltered.length ? `
      <div style="font-size:var(--text-xs);color:var(--color-warning);font-weight:var(--fw-semibold);letter-spacing:0.5px;padding:var(--space-sm) var(--space-xs);display:flex;align-items:center;gap:4px;">
        <i class="ph-light ph-lightning" style="font-size:14px;"></i> Similares
      </div>
      ${similarFiltered.map(e => `
        <div class="ejercicio-picker-item" data-nombre="${esc(e.nombre)}" style="padding:var(--space-sm) var(--space-md);background:var(--color-surface-alt);border-radius:var(--radius-sm);cursor:pointer;border-left:3px solid var(--color-warning);">
          <span style="font-size:var(--text-sm);">${e.nombre}</span>
          <span style="font-size:var(--text-xs);color:var(--color-text-muted);margin-left:var(--space-xs);">${e.musculos || ''}</span>
        </div>`).join('')}` : '';

    lista.innerHTML = similarHTML + Object.entries(grouped).map(([grupo, ejs]) => `
      <div style="font-size:var(--text-xs);color:var(--color-accent);font-weight:var(--fw-semibold);letter-spacing:0.5px;padding:var(--space-sm) var(--space-xs);">${grupo}</div>
      ${ejs.map(e => `
        <div class="ejercicio-picker-item" data-nombre="${esc(e.nombre)}" style="padding:var(--space-sm) var(--space-md);background:var(--color-surface-alt);border-radius:var(--radius-sm);cursor:pointer;">
          <span style="font-size:var(--text-sm);">${e.nombre}</span>
        </div>`).join('')}`).join('');

    lista.scrollTop = 0;
  }

  // Un solo handler delegado en la lista: antes se ataban 249, uno por fila,
  // en cada tecla.
  lista.addEventListener('click', (e) => {
    const item = e.target.closest('.ejercicio-picker-item');
    if (item && lista.contains(item)) elegir(item.dataset.nombre);
  });

  input.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderResultados();
    // Sin focus() ni setSelectionRange(): el input ya no se destruye, asi que
    // el cursor, el teclado y la composicion del IME se quedan donde estaban.
  });

  renderResultados();
}

// ── Timer ────────────────────────────────────────────────────────────────────
// Elapsed = banked seconds (accumSeconds) + the currently running segment.
// When paused, segmentStart is null and the clock is frozen at accumSeconds.
function getElapsedSeconds() {
  if (!workoutState) return 0;
  if (workoutState.accumSeconds !== undefined || workoutState.segmentStart !== undefined) {
    const accum = workoutState.accumSeconds || 0;
    if (!workoutState.segmentStart) return accum; // paused
    return accum + Math.floor((Date.now() - workoutState.segmentStart) / 1000);
  }
  // Legacy fallback: wall clock from startTime (pre-pause-tracking sessions)
  if (!workoutState.startTime) return 0;
  return Math.floor((Date.now() - new Date(workoutState.startTime).getTime()) / 1000);
}

// Freeze the clock: bank the running segment into accumSeconds, stop counting.
function pauseTimer() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  if (!workoutState) return;
  if (workoutState.segmentStart) {
    workoutState.accumSeconds = getElapsedSeconds();
    workoutState.segmentStart = null;
  }
  elapsedSeconds = workoutState.accumSeconds || 0;
}

// Resume the clock: start a fresh segment (no-op if already running).
function resumeTimer() {
  if (!workoutState) return;
  if (workoutState.accumSeconds === undefined) workoutState.accumSeconds = elapsedSeconds || 0;
  if (!workoutState.segmentStart) workoutState.segmentStart = Date.now();
}

function startTimer(container) {
  if (timerInterval) clearInterval(timerInterval);
  resumeTimer();
  // Immediately sync display
  elapsedSeconds = getElapsedSeconds();
  const el = document.getElementById('workout-timer');
  if (el) el.textContent = formatTimer(elapsedSeconds);
  timerInterval = setInterval(() => {
    elapsedSeconds = getElapsedSeconds();
    const el = document.getElementById('workout-timer');
    if (el) el.textContent = formatTimer(elapsedSeconds);
  }, 1000);
}

// ── Routine modification detection & save ───────────────────────────────────
function detectRoutineModifications(rutinaId, currentCircuitos) {
  const rutina = store.findById(store.KEYS.rutinas, rutinaId);
  if (!rutina) return false;
  const orig = rutina.circuitos;
  if (orig.length !== currentCircuitos.length) return true;
  for (let ci = 0; ci < orig.length; ci++) {
    const oe = orig[ci].ejercicios;
    const ce = currentCircuitos[ci].ejercicios;
    if (oe.length !== ce.length) return true;
    for (let ei = 0; ei < oe.length; ei++) {
      if (oe[ei].nombre !== ce[ei].nombre) return true;
      if ((oe[ei].series || 2) !== (ce[ei].seriesData?.length || ce[ei].series || 2)) return true;
    }
  }
  return false;
}

function workoutCircuitosToRoutine(circuitos) {
  return circuitos.map((c, i) => ({
    id: c.id || crypto.randomUUID(),
    numero: i + 1,
    nombre: c.nombre,
    ejercicios: c.ejercicios.map(e => ({
      id: crypto.randomUUID(),
      nombre: e.nombre,
      series: e.seriesData?.length || e.series || 2,
      reps: e.reps || '8-12',
      tipo: e.tipo || 'fuerza',
    })),
  }));
}

// `onCancel` es lo que pasa al descartar el diálogo —cruz, toque en el fondo o
// Escape— y NO es lo mismo que `onDone` en los dos lugares que lo usan:
//
//  · Al terminar la rutina la sesión ya está guardada y workoutState ya se
//    limpió antes de abrir esto, así que no hay entrenamiento al que volver:
//    descartar significa no tocar la rutina y seguir al resumen.
//  · Al abandonar, workoutState todavía está entero, así que descartar
//    significa cancelar el abandono y quedarse donde estaba.
//
// Antes no existía ninguna de las tres salidas: las tres opciones avanzaban y
// el diálogo no se podía cerrar.
function showSaveRoutineChangesModal(container, rutinaId, circuitos, skipLabel, onDone, onCancel) {
  const rutina = store.findById(store.KEYS.rutinas, rutinaId);
  if (!rutina) { onDone(); return; }

  let nextLetter = '';
  const match = rutina.nombre.match(/^(.+) ([A-Z]) (— .+)$/);
  if (match) {
    const [, prefix, , suffix] = match;
    const rutinas = store.getAll(store.KEYS.rutinas);
    const letters = rutinas
      .filter(r => r.nombre?.startsWith(prefix + ' ') && r.nombre.endsWith(suffix))
      .map(r => { const m = r.nombre.match(/ ([A-Z]) —/); return m ? m[1] : null; })
      .filter(Boolean);
    const maxCode = letters.length ? Math.max(...letters.map(l => l.charCodeAt(0))) : 64;
    nextLetter = String.fromCharCode(maxCode + 1);
  }

  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');
  overlay.innerHTML = `
    <div class="modal-sheet" style="text-align:center;">
      <button class="modal-close modal-close-flotante" id="btn-cerrar-cambios" aria-label="Cerrar sin tocar la rutina">&times;</button>
      <h2 class="modal-title" style="margin-bottom:var(--space-xs);">Cambios en la rutina</h2>
      <p style="font-size:var(--text-sm);color:var(--color-text-muted);margin-bottom:var(--space-lg);">
        Modificaste ejercicios durante la sesión.
      </p>
      <div style="display:flex;flex-direction:column;gap:var(--space-sm);">
        <button class="btn btn-primary btn-lg" id="btn-update-rutina">
          <i class="ph ph-arrows-clockwise"></i> Actualizar ${sinPersona(rutina.nombre)}
        </button>
        <button class="btn btn-secondary btn-lg" id="btn-save-new-rutina">
          <i class="ph ph-copy"></i> Guardar como nueva${nextLetter ? ` (${nextLetter})` : ''}
        </button>
        <button class="btn btn-lg" id="btn-skip-save" style="color:var(--color-text-muted);">
          ${skipLabel}
        </button>
      </div>
    </div>
  `;

  const cleanCircuitos = workoutCircuitosToRoutine(circuitos);
  const close = () => {
    document.removeEventListener('keydown', alEscape);
    overlay.removeEventListener('click', alFondo);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  };

  // Las tres salidas van por acá, así que no se puede arreglar una y olvidar
  // las otras dos.
  const cancelar = () => { close(); (onCancel || onDone)(); };
  function alEscape(e) { if (e.key === 'Escape') cancelar(); }
  function alFondo(e) { if (e.target === overlay) cancelar(); }
  document.addEventListener('keydown', alEscape);
  overlay.addEventListener('click', alFondo);
  overlay.querySelector('#btn-cerrar-cambios').addEventListener('click', cancelar);

  overlay.querySelector('#btn-update-rutina').addEventListener('click', () => {
    registrarCambios(rutina, { ...rutina, circuitos: cleanCircuitos });
    store.update(store.KEYS.rutinas, rutina.id, { circuitos: cleanCircuitos, userModified: true });
    close();
    showToast(`Rutina ${rutina.numero} actualizada`);
    onDone();
  });

  overlay.querySelector('#btn-save-new-rutina').addEventListener('click', () => {
    const rutinas = store.getAll(store.KEYS.rutinas);
    const nums = rutinas
      .filter(r => typeof r.numero === 'string' && r.numero.startsWith('#'))
      .map(r => parseInt(r.numero.replace('#', '')) || 0);
    const nextNum = `#${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0')}`;

    let newNombre = rutina.nombre;
    const match = rutina.nombre.match(/^(.+) ([A-Z]) (— .+)$/);
    if (match) {
      const [, prefix, , suffix] = match;
      const letters = rutinas
        .filter(r => r.nombre?.startsWith(prefix + ' ') && r.nombre.endsWith(suffix))
        .map(r => { const m = r.nombre.match(/ ([A-Z]) —/); return m ? m[1] : null; })
        .filter(Boolean);
      const maxCode = letters.length ? Math.max(...letters.map(l => l.charCodeAt(0))) : 64;
      newNombre = `${prefix} ${String.fromCharCode(maxCode + 1)} ${suffix}`;
    }

    store.push(store.KEYS.rutinas, {
      ...rutina,
      id: crypto.randomUUID(),
      nombre: newNombre,
      numero: nextNum,
      custom: true,
      circuitos: cleanCircuitos,
      updatedAt: new Date().toISOString(),
    });
    close();
    showToast(`Nueva rutina: ${newNombre}`);
    onDone();
  });

  overlay.querySelector('#btn-skip-save').addEventListener('click', () => {
    close();
    onDone();
  });
}

// ── Confirmación antes de finalizar ─────────────────────────────────────────
//
// Por qué una compuerta y no un "deshacer" después: no se puede des-guardar una
// sesión. `gym_sesiones` y `gym_ejercicio_progresion` están en IMMEDIATE_SYNC,
// así que suben en milisegundos, y `mergeArraysById` es una unión sin lápidas:
// siembra desde remoto y agrega lo local que falta. Una sesión borrada acá
// vuelve de Firestore en el próximo sync y se reescribe en disco. Un deshacer
// que falla en silencio deja un duplicado fantasma en el historial y la racha
// de progresión sumada dos veces por un mismo entrenamiento.
//
// Así que la decisión se toma ANTES de que se escriba algo. Cero rollback.
function showFinishConfirm(container) {
  // El reloj se pausa mientras se decide: `finishWorkout` lee getElapsedSeconds()
  // al entrar, y sin esto el tiempo de pensarlo se suma a la duración.
  pauseTimer();

  const sinMarcar = (workoutState?.circuitos || []).reduce((n, c) =>
    n + c.ejercicios.reduce((m, e) => m + (e.seriesData || []).filter(s => !s.done).length, 0), 0);

  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');
  overlay.innerHTML = `
    <div class="modal-sheet" style="text-align:center;">
      <button class="modal-close modal-close-flotante" id="btn-cerrar-finalizar" aria-label="Seguir entrenando">&times;</button>
      <h2 class="modal-title" style="margin-bottom:${sinMarcar ? 'var(--space-xs)' : 'var(--space-lg)'};">¿Terminás el entrenamiento?</h2>
      ${sinMarcar ? `<p style="font-size:var(--text-sm);color:var(--color-text-muted);margin-bottom:var(--space-lg);">
        ${sinMarcar === 1 ? 'Te queda 1 serie sin marcar.' : `Te quedan ${sinMarcar} series sin marcar.`}
      </p>` : ''}
      <div style="display:flex;flex-direction:column;gap:var(--space-sm);">
        <button class="btn btn-primary btn-lg" id="btn-confirmar-finalizar"><i class="ph ph-check"></i> Finalizar y guardar</button>
        <button class="btn btn-lg" id="btn-seguir-entrenando" style="color:var(--color-text-muted);">Seguir entrenando</button>
      </div>
    </div>
  `;

  // El primario aparece casi donde estaba el dedo al tocar "Finalizar", así que
  // un doble toque rápido lo atravesaría y la compuerta no serviría de nada.
  const primario = overlay.querySelector('#btn-confirmar-finalizar');
  primario.style.pointerEvents = 'none';
  setTimeout(() => { primario.style.pointerEvents = ''; }, 350);

  function alEscapeFin(e) { if (e.key === 'Escape') seguir(); }
  function alFondoFin(e) { if (e.target === overlay) seguir(); }
  const cerrar = () => {
    document.removeEventListener('keydown', alEscapeFin);
    overlay.removeEventListener('click', alFondoFin);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  };
  // Descartar = seguir entrenando, que es la opción segura. `startTimer` y no
  // `resumeTimer`: el segundo no reinicia el intervalo y el reloj queda quieto.
  const seguir = () => { cerrar(); startTimer(container); };

  document.addEventListener('keydown', alEscapeFin);
  overlay.addEventListener('click', alFondoFin);
  overlay.querySelector('#btn-cerrar-finalizar').addEventListener('click', seguir);
  overlay.querySelector('#btn-seguir-entrenando').addEventListener('click', seguir);
  primario.addEventListener('click', () => { cerrar(); finishWorkout(container); });
}

// ── Exit dialog ──────────────────────────────────────────────────────────────
function showExitDialog(container) {
  pauseTimer();
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');
  overlay.innerHTML = `
    <div class="modal-sheet" style="text-align:center;">
      <h2 class="modal-title" style="margin-bottom:var(--space-lg);">¿Qué querés hacer?</h2>
      <div style="display:flex;flex-direction:column;gap:var(--space-sm);">
        <button class="btn btn-primary btn-lg" id="btn-volver">Volver al entrenamiento</button>
        <button class="btn btn-secondary btn-lg" id="btn-pausar"><i class="ph ph-pause"></i> Pausar y navegar</button>
        ${window.__swUpdatePending ? `<button class="btn btn-secondary btn-lg" id="btn-actualizar-app"><i class="ph ph-download-simple"></i> Actualizar app (guarda el progreso)</button>` : ''}
        <button class="btn btn-secondary btn-lg" id="btn-finalizar-guardar"><i class="ph ph-check"></i> Finalizar y guardar</button>
        <button class="btn btn-lg" id="btn-descartar" style="color:var(--color-danger);">Descartar</button>
      </div>
    </div>
  `;

  // Tocar el fondo o Escape equivale a "Volver al entrenamiento": este diálogo
  // lo abre un botón de salida, así que descartarlo es no salir.
  //
  // TODAS las salidas pasan por `cerrar`, incluidas las de los otros botones.
  // Si alguna escondiera el overlay por su cuenta, el listener de Escape
  // quedaría vivo y un Escape posterior reanudaría el reloj de un
  // entrenamiento que ya no está en pantalla.
  function alEscapeSalida(e) { if (e.key === 'Escape') volver(); }
  function alFondoSalida(e) { if (e.target === overlay) volver(); }
  const cerrar = () => {
    document.removeEventListener('keydown', alEscapeSalida);
    overlay.removeEventListener('click', alFondoSalida);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  };
  const volver = () => { cerrar(); startTimer(container); };
  document.addEventListener('keydown', alEscapeSalida);
  overlay.addEventListener('click', alFondoSalida);

  overlay.querySelector('#btn-volver').addEventListener('click', volver);
  overlay.querySelector('#btn-actualizar-app')?.addEventListener('click', () => {
    // Save first: the hash route (#workout/<rutinaId>) restores the workout
    // automatically after the reload, so progress and timer are preserved.
    cerrar();
    persistWorkout();
    // The pending service worker is held (never activated mid-workout), so a
    // plain reload would just re-serve the old version — activate it properly.
    if (typeof window.__applyAppUpdate === 'function') window.__applyAppUpdate();
    else window.location.reload();
  });
  overlay.querySelector('#btn-pausar').addEventListener('click', () => {
    cerrar(); persistWorkout(); router.navigate('');
  });
  overlay.querySelector('#btn-finalizar-guardar').addEventListener('click', () => {
    cerrar(); finishWorkout(container);
  });
  overlay.querySelector('#btn-descartar').addEventListener('click', () => {
    cerrar();
    const rutinaId = workoutState.rutinaId;
    const modifiedCircuitos = workoutState.circuitos;
    const hasChanges = detectRoutineModifications(rutinaId, modifiedCircuitos);
    const discard = () => {
      workoutState = null; localStorage.removeItem(WS_KEY);
      clearInterval(timerInterval); router.navigate('');
    };
    if (hasChanges) {
      // Descartar el diálogo acá cancela el abandono: workoutState sigue
      // entero y el entrenamiento está atrás, así que se vuelve a él.
      // `startTimer` y no `resumeTimer`: el segundo arregla el acumulador pero
      // no vuelve a arrancar el intervalo, así que el reloj quedaría congelado.
      // Es el mismo camino que usa "Volver al entrenamiento".
      showSaveRoutineChangesModal(container, rutinaId, modifiedCircuitos, 'Descartar todo', discard, () => {
        startTimer(container);
      });
    } else {
      discard();
    }
  });
}

// ── Finish workout ───────────────────────────────────────────────────────────
function finishWorkout(container) {
  elapsedSeconds = getElapsedSeconds();
  clearInterval(timerInterval);

  const usuario = workoutState.usuario;

  workoutState.circuitos.forEach(c => {
    c.ejercicios.forEach(e => {
      if (!e.usaPeso) return;
      const doneSeries = e.seriesData.filter(s => s.done && s.peso > 0);
      if (doneSeries.length === 0) return;
      const firstPeso = doneSeries[0].peso;
      const allReps = e.seriesData.every(s => s.done);
      const prev = store.getProgresion(e.nombre, usuario, workoutState.lugar);
      const prevCount = prev?.consecutiveComplete ?? (prev?.completedAllReps ? 1 : 0);
      const weightChanged = prev && prev.lastWeight && firstPeso !== prev.lastWeight;
      let consecutiveComplete;
      if (weightChanged) {
        consecutiveComplete = allReps ? 1 : 0;
      } else {
        consecutiveComplete = allReps ? prevCount + 1 : 0;
      }
      store.setProgresion(e.nombre, usuario, { lastWeight: firstPeso, consecutiveComplete }, workoutState.lugar);
    });
  });

  const sesion = {
    id: crypto.randomUUID(),
    rutinaId: workoutState.rutinaId,
    rutinaNombre: workoutState.rutinaNombre,
    lugar: workoutState.lugar,
    usuario,
    fecha: workoutState.fecha,
    startTime: workoutState.startTime,
    endTime: new Date().toISOString(),
    duracion: elapsedSeconds,
    circuitos: workoutState.circuitos,
    pendingSync: true,
  };
  store.push(store.KEYS.sesiones, adelgazarSesion(sesion));

  const minutes = Math.floor(elapsedSeconds / 60);
  const totalSeriesDone = workoutState.circuitos.reduce((sum, c) =>
    sum + c.ejercicios.reduce((s2, e) => s2 + e.seriesData.filter(s => s.done).length, 0), 0);
  const circuitsDone = sesion.circuitos.filter(c => c.completed).length;

  const rutinaId = workoutState.rutinaId;
  const modifiedCircuitos = workoutState.circuitos;
  const hasChanges = detectRoutineModifications(rutinaId, modifiedCircuitos);

  workoutState = null;
  localStorage.removeItem(WS_KEY);

  finishedSummary = { minutes, totalSeriesDone, circuitsDone, totalCircuits: sesion.circuitos.length, sesionId: sesion.id };

  const showSummary = () => {
    renderSummary(container);
    showToast('Entrenamiento guardado ✓');
  };

  if (hasChanges) {
    // Acá descartar equivale a "Solo guardar sesión": la sesión ya se guardó y
    // workoutState ya se limpió, así que lo único en juego es si se toca la
    // rutina, y descartando no se toca.
    showSaveRoutineChangesModal(container, rutinaId, modifiedCircuitos, 'Solo guardar sesión', showSummary, showSummary);
  } else {
    showSummary();
  }
}

function renderSummary(container) {
  const { minutes, totalSeriesDone, circuitsDone, totalCircuits, sesionId } = finishedSummary;

  container.innerHTML = `
    <div class="workout-summary">
      <div style="text-align:center;margin-bottom:var(--space-md);"><i class="ph-light ph-flag-checkered" style="font-size:48px;color:var(--color-accent);"></i></div>
      <div class="workout-summary-title">¡Entrenamiento completado!</div>
      <div class="workout-summary-stats">
        <div><div class="workout-stat-value">${minutes}</div><div class="workout-stat-label">minutos</div></div>
        <div><div class="workout-stat-value">${totalSeriesDone}</div><div class="workout-stat-label">series</div></div>
        <div><div class="workout-stat-value">${circuitsDone}/${totalCircuits}</div><div class="workout-stat-label">circuitos</div></div>
      </div>
      <div style="margin-top:var(--space-lg);display:flex;align-items:center;gap:var(--space-sm);justify-content:center;">
        <i class="ph-light ph-fire" style="font-size:20px;color:var(--color-warning);"></i>
        <input type="number" id="input-calorias" placeholder="kcal" inputmode="numeric"
          style="width:100px;text-align:center;background:var(--color-surface-alt);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:var(--space-sm);color:var(--color-text);font-family:var(--font-main);font-size:var(--text-base);font-weight:var(--fw-semibold);">
        <span style="font-size:var(--text-sm);color:var(--color-text-muted);">calorías</span>
      </div>
      <button class="btn btn-primary btn-lg" id="btn-back-home" style="width:100%;margin-top:var(--space-lg);">
        <i class="ph ph-house"></i> Volver al inicio
      </button>
    </div>
  `;

  document.getElementById('btn-back-home')?.addEventListener('click', () => {
    const kcalInput = document.getElementById('input-calorias');
    const kcal = kcalInput ? parseInt(kcalInput.value, 10) : 0;
    if (kcal > 0) {
      const sesiones = store.getAll(store.KEYS.sesiones);
      const idx = sesiones.findIndex(s => s.id === sesionId);
      if (idx !== -1) {
        sesiones[idx].calorias = kcal;
        store.set(store.KEYS.sesiones, sesiones);
      }
    }
    finishedSummary = null;
    router.navigate('');
  });
}

function getCircuitColor(nombre) {
  const n = (nombre || '').toLowerCase();
  if (n.includes('pierna') || n.includes('core')) return 'var(--color-tag-piernas)';
  if (n.includes('pecho')) return 'var(--color-tag-pecho)';
  if (n.includes('espalda')) return 'var(--color-tag-espalda)';
  if (n.includes('brazo')) return 'var(--color-tag-brazos)';
  if (n.includes('glúteo') || n.includes('gluteo')) return 'var(--color-tag-gluteos)';
  if (n.includes('hombro')) return 'var(--color-tag-hombros)';
  if (n.includes('hiit')) return 'var(--color-tag-hiit)';
  return 'var(--color-text)';
}
