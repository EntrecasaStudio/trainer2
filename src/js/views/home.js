import { letraDe } from '../../adyacencia.js';
import { store } from '../../store.js';
import { getLugares } from '../../lugares.js';
import { router } from '../../router.js';
import { getGreeting, formatDateLong, getLugarBadge, getCircuitColor, formatSetsReps, sinPersona } from '../../utils/format.js';
import { formatDateISO, getNextTrainingDay, isTrainingDay, WEEKDAY_LABELS, MONTH_NAMES, getISODayOfWeek, getCycleWeek, getFocusForDay } from '../../utils/calendar.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { showToastAction } from '../components/toast.js';
import { openEjercicioInfo } from './ejercicios.js';
import { EJERCICIOS_CATALOGO, searchEjercicios } from '../../ejercicios-catalogo.js';
import { miniFigura, montarFiguras } from '../components/mini-figura.js';
import { botonPersona, bindPersona } from '../components/persona.js';
import { crearLugarFiltro, TODOS } from '../components/lugar-filtro.js';

let selectedDate = new Date();
let activeUsuario = null;
let _searchQuery = '';
let _searchVisible = false;
let _viewMonth = null;
let _viewYear = null;
let _viewSemana = null;   // lunes de la semana a la vista
let _homeExpanded = false;
let _lastMountDay = null;

// La vista vuelve a montarse sola cuando llegan datos nuevos (sincronización,
// volver a abrir la app). Antes eso devolvía el calendario a hoy a los 5 s de
// la última carga, así que editar un día de otro mes se perdía. Ahora la fecha
// elegida se conserva; sólo se vuelve a hoy al abrir la app o cuando cambia el
// día. Para volver a mano está el botón "Hoy" del calendario.
export function mountHome(container) {
  activeUsuario = store.getActiveUser();
  document.body.setAttribute('data-usuario', activeUsuario);
  const hoy = formatDateISO(new Date());
  if (_lastMountDay !== hoy) {
    _lastMountDay = hoy;
    selectedDate = new Date();
    selectedDate.setHours(0, 0, 0, 0);
    _viewMonth = selectedDate.getMonth();
    _viewYear = selectedDate.getFullYear();
    _viewSemana = lunesDe(selectedDate);
    _searchQuery = '';
    _searchVisible = false;
    _homeExpanded = false;
  }
  render(container);
}

function render(container) {
  container.innerHTML = `
    <div class="rutinas-header">
      <h1 class="vista-titulo">Entreno</h1>
      <div class="rutinas-header-actions">
        <button class="btn-icon-header" data-action="toggle-search" title="Buscar">
          <i class="ph ph-magnifying-glass"></i>
        </button>
        ${botonPersona()}
      </div>
    </div>
    <div class="rutinas-search" id="home-search-wrap">
      <input type="text" class="rutinas-search-input" id="home-search" placeholder="Buscar rutina o ejercicio..." autocomplete="off">
    </div>
    <div id="home-search-results" style="display:none;"></div>
    <div id="routine-card-container"></div>
    <div id="calendar-container"></div>
    <nav class="home-accesos" aria-label="Accesos rápidos">
      <button class="home-acceso" data-ir="ejercicios">
        <i class="ph ph-barbell" aria-hidden="true"></i><span>Ejercicios</span><b>${EJERCICIOS_CATALOGO.length}</b>
      </button>
      <button class="home-acceso" data-ir="rutinas">
        <i class="ph ph-list-bullets" aria-hidden="true"></i><span>Rutinas</span><b id="acceso-rutinas"></b>
      </button>
    </nav>
    <div id="next-workout-container"></div>
  `;

  bindPersona(container, (u) => {
    activeUsuario = u;
    renderRoutineCard();
    renderCalendar();
    renderNextWorkout();
  });

  container.querySelectorAll('[data-ir]').forEach(b =>
    b.addEventListener('click', () => router.navigate(b.dataset.ir)));

  // Search handlers
  container.querySelector('[data-action="toggle-search"]').addEventListener('click', () => {
    _searchVisible = !_searchVisible;
    const wrap = document.getElementById('home-search-wrap');
    const results = document.getElementById('home-search-results');
    wrap.classList.toggle('open', _searchVisible);
    if (_searchVisible) {
      setTimeout(() => document.getElementById('home-search').focus(), 100);
    } else {
      _searchQuery = '';
      document.getElementById('home-search').value = '';
      results.style.display = 'none';
      results.innerHTML = '';
    }
  });

  document.getElementById('home-search').addEventListener('input', (e) => {
    _searchQuery = e.target.value.toLowerCase().trim();
    renderSearchResults();
  });

  renderRoutineCard();
  renderCalendar();
  renderNextWorkout();
}

function getRoutineForDate(date, usuario) {
  const dateStr = formatDateISO(date);
  const overrides = store.getObj(store.KEYS.overrides);
  const override = overrides[usuario]?.[dateStr];

  if (override) {
    if (override.rest || override.libre) return null;
    const rutinas = store.getAll(store.KEYS.rutinas);
    const found = rutinas.find(r => r.id === override.rutinaId);
    if (found) return found;

    // Stale ID — try to match by metadata
    const lugar = override.lugar || 'SPORT_FITNESS';
    const tipo = override.tipo;
    const match = rutinas.find(r => r.usuario === usuario && r.lugar === lugar && r.foco === tipo);
    if (match) return match;
  }

  // Fallback: check if there's a completed session for this date
  const sesiones = store.getAll(store.KEYS.sesiones);
  const sesion = sesiones.find(s => s.fecha === dateStr && s.usuario === usuario);
  if (sesion) {
    const rutinas = store.getAll(store.KEYS.rutinas);
    return rutinas.find(r => r.id === sesion.rutinaId)
      || rutinas.find(r => r.nombre === sesion.rutinaNombre && r.usuario === usuario)
      || null;
  }

  return null;
}

function renderSearchResults() {
  const container = document.getElementById('home-search-results');
  if (!container) return;

  if (!_searchQuery) {
    container.style.display = 'none';
    container.innerHTML = '';
    return;
  }

  const rutinas = store.getAll(store.KEYS.rutinas)
    .filter(r => r.usuario === activeUsuario)
    .filter(r => r.nombre.toLowerCase().includes(_searchQuery) || (r.numero || '').toLowerCase().includes(_searchQuery))
    .slice(0, 5);
  const ejercicios = searchEjercicios(_searchQuery, 'todos').slice(0, 20);

  if (rutinas.length === 0 && ejercicios.length === 0) {
    container.style.display = '';
    container.innerHTML = `
      <div style="color:var(--color-text-muted);text-align:center;padding:var(--space-md);font-size:var(--text-sm);">Sin resultados</div>
    `;
    return;
  }

  container.style.display = '';
  const filasRutinas = rutinas.map(r => {
    const badge = getLugarBadge(r.lugar);
    return `
    <div class="home-search-item" data-id="${r.id}">
      <div style="flex:1;min-width:0;">
        <div style="font-size:var(--text-sm);font-weight:var(--fw-medium);">${sinPersona(r.nombre)}</div>
        <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${badge.text} ${r.numero} · ${r.circuitos.length} circuitos</div>
      </div>
      <i class="ph ph-caret-right" style="font-size:14px;color:var(--color-text-muted);"></i>
    </div>
  `}).join('');
  const filasEjercicios = ejercicios.map(e => `
    <div class="home-search-item" data-ejercicio="${e.nombre}">
      ${miniFigura(e.nombre)}
      <div style="flex:1;min-width:0;">
        <div style="font-size:var(--text-sm);font-weight:var(--fw-medium);">${e.nombre}</div>
        <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${e.grupo}</div>
      </div>
      <i class="ph ph-info" style="font-size:16px;color:var(--color-text-muted);"></i>
    </div>`).join('');
  const titulo = t => `<div class="home-search-titulo">${t}</div>`;
  container.innerHTML = (filasRutinas ? titulo('Rutinas') + filasRutinas : '')
    + (filasEjercicios ? titulo('Ejercicios') + filasEjercicios : '');
  montarFiguras(container, (nombre) => openEjercicioInfo(nombre));

  container.querySelectorAll('.home-search-item').forEach(item => {
    item.addEventListener('click', () => {
      if (item.dataset.ejercicio) { openEjercicioInfo(item.dataset.ejercicio); return; }
      const dateStr = formatDateISO(selectedDate);
      router.navigate(`workout/${item.dataset.id}/${dateStr}`);
    });
  });
}

function getPausedWorkout() {
  try {
    const raw = localStorage.getItem('gym_active_workout');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data.savedAt && Date.now() - data.savedAt > 6 * 60 * 60 * 1000) return null;
    if (!data.workoutState) return null;
    return { ...data.workoutState, _elapsedSeconds: data.elapsedSeconds || 0 };
  } catch { return null; }
}

function renderPausedBanner(container) {
  const paused = getPausedWorkout();
  if (!paused || paused.usuario !== activeUsuario) return '';

  const completedCircuits = (paused.circuitos || []).filter(c => c.completed).length;
  const totalCircuits = (paused.circuitos || []).length;

  const banner = document.createElement('div');
  banner.className = 'home-paused-banner';
  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:var(--space-sm);flex:1;min-width:0;">
      <i class="ph-fill ph-pause-circle" style="font-size:24px;color:var(--color-warning);flex-shrink:0;"></i>
      <div style="min-width:0;">
        <div style="font-size:var(--text-sm);font-weight:var(--fw-semibold);">Entrenamiento en pausa</div>
        <div style="font-size:var(--text-xs);color:var(--color-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${sinPersona(paused.rutinaNombre)} · ${completedCircuits}/${totalCircuits} circuitos
        </div>
      </div>
    </div>
    <button class="btn btn-primary btn-sm" id="btn-resume-workout">
      <i class="ph ph-play" style="font-size:14px;"></i> Continuar
    </button>
  `;
  container.prepend(banner);

  document.getElementById('btn-resume-workout')?.addEventListener('click', () => {
    router.navigate(`workout/${paused.rutinaId}/${paused.fecha}`);
  });
}

function renderRoutineCard() {
  const container = document.getElementById('routine-card-container');
  if (!container) return;

  const cuantas = document.getElementById('acceso-rutinas');
  if (cuantas) cuantas.textContent = store.getAll(store.KEYS.rutinas).filter(r => r.usuario === activeUsuario).length;

  const rutina = getRoutineForDate(selectedDate, activeUsuario);

  const dateStr = formatDateISO(selectedDate);
  const esHoy = dateStr === formatDateISO(new Date());
  const sesion = store.getAll(store.KEYS.sesiones).find(s => s.fecha === dateStr && s.usuario === activeUsuario);
  const info = infoDelDia(dateStr, rutina, sesion, new Map(store.getAll(store.KEYS.rutinas).map(r => [r.id, r])));
  // Misma casilla que en el calendario: es lo que une "toqué este día" con "esto
  // es lo que toca". La animación de entrada corre sólo si cambió la fecha.
  const cambio = container.dataset.fecha && container.dataset.fecha !== dateStr;
  container.dataset.fecha = dateStr;
  const clasesCard = `home-day-card dia--${info.estado} ${info.tipo ? `dia--${info.tipo}` : ''} ${cambio ? 'home-day-card--entra' : ''}`;
  const encabezado = (titulo, detalle) => `
    ${casilla(selectedDate, info, { hoy: esHoy, elegido: true, tag: 'span' })}
    <div class="dia-info">
      <div class="dia-fecha">${esHoy ? '<b>Hoy</b> · ' : ''}${formatDateLong(selectedDate)}<span class="dia-estado">${NOMBRE_ESTADO[info.estado]}</span></div>
      <div class="routine-name">${titulo}</div>
      <div class="dia-detalle">${detalle}</div>
    </div>`;

  if (!rutina) {
    const libre = sesion ? (sinPersona(sesion.rutinaNombre) || 'Entrenamiento') : 'Día libre';
    container.innerHTML = `
      <div class="${clasesCard}">
        <div class="home-day-card-body">${encabezado(libre, sesion ? 'Sesión registrada' : 'Sin rutina asignada')}</div>
        <div class="home-day-card-actions">
          <button class="btn btn-secondary" id="btn-assign-day">
            <i class="ph ph-plus" style="font-size:16px;"></i> Asignar rutina
          </button>
        </div>
      </div>
    `;
    document.getElementById('btn-assign-day')?.addEventListener('click', () => {
      openAssignSheet();
    });
    renderPausedBanner(container);
    return;
  }

  const badge = getLugarBadge(rutina.lugar);
  const isExpanded = _homeExpanded;
  const cuantos = rutina.circuitos.reduce((n, c) => n + c.ejercicios.length, 0);

  container.innerHTML = `
    <div class="${clasesCard}">
      <button type="button" class="home-day-card-body" id="routine-card-top" aria-expanded="${isExpanded}">
        ${encabezado(sinPersona(rutina.nombre), `${badge.text} ${rutina.numero} · ${cuantos} ejercicios`)}
        <i class="ph ph-caret-down dia-abrir" aria-hidden="true"></i>
      </button>

      <div class="home-day-card-actions">
        <button class="btn-action-icon" id="btn-rest-day" title="Descanso">
          <i class="ph ph-moon" style="font-size:18px;"></i>
        </button>
        <button class="btn-action-icon" id="btn-edit-routine" title="Editar">
          <i class="ph ph-pencil-simple" style="font-size:18px;"></i>
        </button>
        <button class="btn-action-icon" id="btn-swap-routine" title="Cambiar rutina">
          <i class="ph ph-swap" style="font-size:18px;"></i>
        </button>
        <button class="btn btn-primary" id="btn-start-workout" style="margin-left:auto;">
          <i class="ph ph-barbell" style="font-size:18px;"></i> Entrenar
        </button>
      </div>

      <div class="rutina-expand-wrap ${isExpanded ? 'open' : ''}">
        <div class="rutina-expand-inner">
          ${renderCircuits(rutina.circuitos)}
        </div>
      </div>
    </div>
  `;

  // Expand/collapse
  document.getElementById('routine-card-top')?.addEventListener('click', () => {
    _homeExpanded = !_homeExpanded;
    const wrap = container.querySelector('.rutina-expand-wrap');
    wrap.classList.toggle('open', _homeExpanded);
    document.getElementById('routine-card-top').setAttribute('aria-expanded', _homeExpanded);
  });

  document.getElementById('btn-start-workout')?.addEventListener('click', (e) => {
    e.stopPropagation();
    router.navigate(`workout/${rutina.id}/${formatDateISO(selectedDate)}`);
  });

  document.getElementById('btn-edit-routine')?.addEventListener('click', (e) => {
    e.stopPropagation();
    router.navigate(`rutina-edit/${rutina.id}`);
  });

  document.getElementById('btn-swap-routine')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openAssignSheet();
  });

  document.getElementById('btn-rest-day')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const overrides = store.getObj(store.KEYS.overrides);
    if (!overrides[activeUsuario]) overrides[activeUsuario] = {};
    const saved = overrides[activeUsuario][dateStr];
    overrides[activeUsuario][dateStr] = { rest: true };
    store.set(store.KEYS.overrides, overrides);
    renderRoutineCard();
    renderCalendar();
    renderNextWorkout();
    showToastAction('Día de descanso', 'Deshacer', () => {
      const ov = store.getObj(store.KEYS.overrides);
      if (!ov[activeUsuario]) ov[activeUsuario] = {};
      if (saved) {
        ov[activeUsuario][dateStr] = saved;
      } else {
        delete ov[activeUsuario][dateStr];
      }
      store.set(store.KEYS.overrides, ov);
      renderRoutineCard();
      renderCalendar();
      renderNextWorkout();
    });
  });

  montarFiguras(container, (nombre) => openEjercicioInfo(nombre));

  // Info buttons on exercise rows
  container.querySelectorAll('.info-btn-home').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEjercicioInfo(btn.dataset.nombre);
    });
  });

  renderPausedBanner(container);
}

function getCircName(c) {
  if (c.nombre) return c.nombre;
  if (Array.isArray(c.grupoMuscular)) return c.grupoMuscular.join(' · ');
  if (typeof c.grupoMuscular === 'string') return c.grupoMuscular;
  return 'Circuito';
}

function renderCircuit(c, i) {
  const circName = getCircName(c);
  const circNum = c.numero != null ? c.numero : (i + 1);
  const color = getCircuitColor(circName);
  return `
    <div class="circuit-item">
      <div class="circuit-header">
        <span class="circuit-number">${circNum}</span>
        <span class="circuit-name" style="color: ${color}">${circName}</span>
      </div>
      <div class="circuit-exercises">
        ${c.ejercicios.map(e => `
          <div class="exercise-row">
            ${miniFigura(e.nombre)}
            <span class="exercise-name">${e.nombre}</span>
            <div style="display:flex;align-items:center;gap:var(--space-xs);">
              <span class="exercise-sets">${formatSetsReps(e)}</span>
              <button class="btn-icon info-btn-home" data-nombre="${e.nombre}" title="Info del ejercicio"
                      style="-webkit-tap-highlight-color:transparent;">
                <i class="ph ph-info" style="font-size:14px;color:var(--color-text-muted);"></i>
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// Wrapper to join circuits with dividers
function renderCircuits(circuitos) {
  return circuitos.map((c, i) => renderCircuit(c, i)).join('<div class="circuit-divider"></div>');
}

function openAssignSheet() {
  const snapshotDate = new Date(selectedDate.getTime());
  // Los lugares salen del registro, no de una lista fija: así aparecen acá los
  // que el usuario crea desde la app.
  const LUGARES = getLugares();
  const LUGAR_ORDER = LUGARES.map(l => l.id);
  const LUGAR_LABELS = Object.fromEntries(LUGARES.map(l => [l.id, l.nombre]));

  // Asignar un día: arranca en "Todos", porque rara vez se sabe de antemano en
  // qué lugar está la rutina que se busca.
  let refrescar = () => {}; // se conecta al montar la hoja
  const filtro = crearLugarFiltro({
    getRutinas: () => store.getAll(store.KEYS.rutinas).filter(r => r.usuario === activeUsuario),
    inicial: TODOS,
    idBuscador: 'assign-search',
    onChange: () => refrescar(),
  });

  function buildList() {
    const { visibles: rutinas, enOtros } = filtro.filtrar(
      store.getAll(store.KEYS.rutinas).filter(r => r.usuario === activeUsuario));

    const grouped = {};
    rutinas.forEach(r => {
      if (!grouped[r.lugar]) grouped[r.lugar] = [];
      grouped[r.lugar].push(r);
    });

    const pie = filtro.pieOtrosLugares(enOtros, rutinas.length > 0);
    const lista = LUGAR_ORDER.filter(l => grouped[l]).map(lugar => `
      <div style="margin-bottom:var(--space-md);">
        <div style="font-size:var(--text-xs);font-weight:var(--fw-semibold);color:var(--color-text-muted);letter-spacing:0.5px;padding:var(--space-xs) 0;">${LUGAR_LABELS[lugar]}</div>
        ${grouped[lugar].map(r => `
          <div class="rutina-list-item assign-pick" data-id="${r.id}" style="cursor:pointer;">
            <div class="rutina-list-header">
              <span class="rutina-list-code">${r.numero}</span>
            </div>
            <div class="rutina-list-name">${sinPersona(r.nombre)}</div>
          </div>
        `).join('')}
      </div>
    `).join('');
    return lista
      ? lista + pie
      : `<div style="color:var(--color-text-muted);text-align:center;padding:var(--space-lg);">Sin resultados</div>${pie}`;
  }

  const contentHTML = `
    ${filtro.html()}
    <div id="assign-list" style="max-height:50vh;overflow-y:auto;">${buildList()}</div>
  `;

  openModal('Asignar rutina', contentHTML, {
    onMount(body) {
      function bindListClicks() {
        body.querySelectorAll('.assign-pick').forEach(item => {
          item.addEventListener('click', () => {
            const newId = item.dataset.id;
            const dateStr = formatDateISO(snapshotDate);
            const overrides = store.getObj(store.KEYS.overrides);
            if (!overrides[activeUsuario]) overrides[activeUsuario] = {};
            const allRutinas = store.getAll(store.KEYS.rutinas);
            const picked = allRutinas.find(r => r.id === newId);
            const ov = { rutinaId: newId };
            if (picked) { ov.lugar = picked.lugar; ov.tipo = picked.foco; }
            ov.manual = true;
            overrides[activeUsuario][dateStr] = ov;
            store.set(store.KEYS.overrides, overrides);
            closeModal();
            renderRoutineCard();
            renderCalendar();
          });
        });
      }

      function refreshList() {
        const listEl = body.querySelector('#assign-list');
        listEl.innerHTML = buildList();
        bindListClicks();
      }

      filtro.bind(body);
      refrescar = refreshList;

      bindListClicks();
    }
  });
}

function openEditSheet(currentRutina) {
  const snapshotDate = new Date(selectedDate.getTime());
  const LUGARES = getLugares();
  const LUGAR_ORDER = LUGARES.map(l => l.id);
  let expandedId = null;

  // Cambiar una rutina ya asignada: arranca en el lugar de la actual, que es
  // lo más probable (cambiar Press B por Press C), con salida a "Todos".
  let refrescar = () => {}; // se conecta al montar la hoja
  const filtro = crearLugarFiltro({
    getRutinas: () => store.getAll(store.KEYS.rutinas).filter(r => r.usuario === activeUsuario),
    inicial: currentRutina.lugar,
    idBuscador: 'swap-search',
    onChange: () => refrescar(),
  });

  function buildList() {
    const { visibles: rutinas, enOtros } = filtro.filtrar(
      store.getAll(store.KEYS.rutinas).filter(r => r.usuario === activeUsuario));
    const pie = filtro.pieOtrosLugares(enOtros, rutinas.length > 0);

    if (rutinas.length === 0) {
      return `<div style="color:var(--color-text-muted);text-align:center;padding:var(--space-lg);">Sin resultados</div>${pie}`;
    }

    return rutinas.map(r => {
      const isCurrent = r.id === currentRutina.id;
      const isExpanded = expandedId === r.id;
      const badge = getLugarBadge(r.lugar);
      return `
        <div class="swap-item ${isCurrent ? 'swap-item--current' : ''}" data-id="${r.id}">
          <div class="swap-item-top" data-action="expand" data-id="${r.id}">
            <div style="flex:1;min-width:0;">
              <span class="badge ${badge.cls}" style="${badge.style}font-size:var(--text-xs);">${badge.text} ${r.numero}</span>
              <div style="font-weight:var(--fw-bold);margin-top:2px;">${sinPersona(r.nombre)}</div>
              <div style="font-size:var(--text-sm);color:var(--color-text-muted);">${r.foco || ''} · ${r.circuitos.length} circuitos</div>
            </div>
            <i class="ph ph-caret-down" style="font-size:16px;color:var(--color-text-muted);transition:transform 0.2s;${isExpanded ? 'transform:rotate(180deg);' : ''}"></i>
          </div>
          ${isExpanded ? `
            <div class="swap-item-detail">
              ${r.circuitos.map(c => {
                const color = getCircuitColor(c.nombre);
                return `
                  <div style="margin-bottom:var(--space-sm);">
                    <div style="display:flex;align-items:center;gap:var(--space-xs);margin-bottom:2px;">
                      <span style="font-size:var(--text-sm);color:var(--color-text-muted);">${c.numero}</span>
                      <span style="font-size:var(--text-sm);font-weight:var(--fw-semibold);color:${color};">${c.nombre}</span>
                    </div>
                    ${c.ejercicios.map(e => `
                      <div style="display:flex;justify-content:space-between;padding-left:20px;font-size:var(--text-sm);color:var(--color-text-muted);">
                        <span>${e.nombre}</span>
                        <span style="font-weight:var(--fw-semibold);">${formatSetsReps(e)}</span>
                      </div>
                    `).join('')}
                  </div>
                `;
              }).join('')}
              <button class="btn btn-primary btn-sm swap-select-btn" data-id="${r.id}" style="width:100%;margin-top:var(--space-sm);">
                ${isCurrent ? 'Mantener esta' : 'Elegir esta'}
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('') + pie;
  }

  const contentHTML = `
    ${filtro.html()}
    <div id="swap-list" style="max-height:50vh;overflow-y:auto;">${buildList()}</div>
    <button class="btn btn-secondary" id="btn-dejar-libre" style="width:100%;margin-top:var(--space-md);">
      <i class="ph-light ph-moon" style="font-size:16px;margin-right:var(--space-xs);"></i> Dejar libre
    </button>
  `;

  openModal('Cambiar rutina', contentHTML, {
    onMount(body) {
      function bindListEvents() {
        // Expand/collapse
        body.querySelectorAll('[data-action="expand"]').forEach(top => {
          top.addEventListener('click', () => {
            const id = top.dataset.id;
            expandedId = expandedId === id ? null : id;
            refreshList();
          });
        });
        // Select buttons
        body.querySelectorAll('.swap-select-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const newId = btn.dataset.id;
            const dateStr = formatDateISO(snapshotDate);
            const overrides = store.getObj(store.KEYS.overrides);
            if (!overrides[activeUsuario]) overrides[activeUsuario] = {};
            const allRutinas = store.getAll(store.KEYS.rutinas);
            const picked = allRutinas.find(r => r.id === newId);
            const ov = { rutinaId: newId };
            if (picked) { ov.lugar = picked.lugar; ov.tipo = picked.foco; }
            ov.manual = true;
            overrides[activeUsuario][dateStr] = ov;
            store.set(store.KEYS.overrides, overrides);
            closeModal();
            renderRoutineCard();
            renderCalendar();
          });
        });
      }

      function refreshList() {
        const listEl = body.querySelector('#swap-list');
        listEl.innerHTML = buildList();
        bindListEvents();
      }

      filtro.bind(body);
      refrescar = refreshList;

      // Dejar libre
      body.querySelector('#btn-dejar-libre').addEventListener('click', () => {
        const dateStr = formatDateISO(snapshotDate);
        const overrides = store.getObj(store.KEYS.overrides);
        if (!overrides[activeUsuario]) overrides[activeUsuario] = {};
        overrides[activeUsuario][dateStr] = { rest: true, manual: true };
        store.set(store.KEYS.overrides, overrides);
        closeModal();
        renderRoutineCard();
        renderCalendar();
      });

      bindListEvents();
    }
  });
}

const NOMBRE_TIPO = { press: 'Press', pull: 'Pull', otro: 'Otro' };

// 'press' | 'pull' | null. El foco manda; si no lo dice (rutinas creadas a mano,
// sesiones de una rutina ya borrada) se saca del nombre.
function tipoDeDia(rutina, nombre) {
  if (rutina?.foco === 'press' || rutina?.foco === 'pull') return rutina.foco;
  return /\b(press|pull)\b/i.exec(nombre || '')?.[1].toLowerCase() || null;
}

// Qué toca un día y en qué quedó. Lo usan la tarjeta de arriba Y el calendario:
// si cada uno lo calculara por su lado, tarde o temprano dirían cosas distintas.
//   tipo   'press' | 'pull' | 'otro' | null (libre)
//   estado 'hecho' | 'salteado' | 'pendiente' | 'libre'
function infoDelDia(dateStr, rutina, sesion, porId) {
  // Si se entrenó, vale lo que se hizo, no lo que estaba planeado.
  const hecha = sesion ? porId.get(sesion.rutinaId) : null;
  const tipo = tipoDeDia(hecha, sesion?.rutinaNombre) || tipoDeDia(rutina, rutina?.nombre) || (sesion || rutina ? 'otro' : null);
  const estado = sesion ? 'hecho' : !rutina ? 'libre' : dateStr < formatDateISO(new Date()) ? 'salteado' : 'pendiente';
  return { tipo, estado };
}
const NOMBRE_ESTADO = { hecho: 'Hecho', salteado: 'Salteado', pendiente: 'Por hacer', libre: 'Libre' };

// La casilla de un día. El color es el tipo y la barra el estado: llena hecho,
// tenue por hacer, sin barra si no hubo o no se hizo. El círculo es el elegido.
function casilla(day, info, { hoy, elegido, otroMes, tag = 'button', semana = false, rutina = null } = {}) {
  const { tipo, estado } = info;
  const clases = ['dia', `dia--${estado}`, tipo ? `dia--${tipo}` : '', hoy ? 'dia--hoy' : '', elegido ? 'dia--elegido' : '', otroMes ? 'dia--otro-mes' : '', semana ? 'dia--sem' : ''].filter(Boolean).join(' ');
  const attrs = tag === 'button'
    ? `type="button" data-date="${formatDateISO(day)}" aria-pressed="${!!elegido}" aria-label="${formatDateLong(day)}${hoy ? ', hoy' : ''}: ${tipo ? `${NOMBRE_TIPO[tipo]}, ` : ''}${NOMBRE_ESTADO[estado]}"`
    : 'aria-hidden="true"';
  const num = `<span class="dia-num">${day.getDate()}</span>`;
  if (!semana) return `<${tag} class="${clases}" ${attrs}>${num}<span class="dia-barra"></span></${tag}>`;
  const letra = rutina && tipo !== 'otro' ? letraDe(rutina) : '';
  const nombre = tipo === 'otro' ? (/hiit/i.test(rutina?.nombre || '') ? 'HIIT' : 'Otro') : NOMBRE_TIPO[tipo];
  const pie = estado === 'hecho' ? '<i class="ph ph-check"></i>' : tipo ? `${nombre}${letra ? `<br>${letra}` : ''}` : '–';
  return `<${tag} class="${clases}" ${attrs}><span class="dia-sem">${WEEKDAY_LABELS[(day.getDay() + 6) % 7]}</span>${num}<span class="dia-pie">${pie}</span></${tag}>`;
}

const lunesDe = (d) => { const l = new Date(d); l.setHours(0, 0, 0, 0); l.setDate(l.getDate() - (l.getDay() + 6) % 7); return l; };
const masDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

// Mes o semana. Es de este teléfono, no se sincroniza.
const KEY_VISTA = 'gym_vista_calendario';
const vistaCalendario = () => (localStorage.getItem(KEY_VISTA) === 'semana' ? 'semana' : 'mes');

function verDia(date) {
  selectedDate = date;
  _viewMonth = date.getMonth();
  _viewYear = date.getFullYear();
  _viewSemana = lunesDe(date);
}

function renderCalendar() {
  const container = document.getElementById('calendar-container');
  if (!container) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = formatDateISO(today);

  const semana = vistaCalendario() === 'semana';
  _viewSemana ||= lunesDe(selectedDate);
  const days = [];
  if (semana) {
    for (let i = 0; i < 7; i++) days.push(masDias(_viewSemana, i));
  } else {
    // Sólo las semanas que tocan este mes: la sexta fila casi siempre era relleno.
    let d = lunesDe(new Date(_viewYear, _viewMonth, 1));
    do {
      for (let i = 0; i < 7; i++) { days.push(d); d = masDias(d, 1); }
    } while (d.getMonth() === _viewMonth);
  }

  // Check overrides for dots — only show dot if the rutina actually exists
  const overrides = store.getObj(store.KEYS.overrides);
  const rutinas = store.getAll(store.KEYS.rutinas);
  const rutinaPorId = new Map(rutinas.map(r => [r.id, r]));
  const sesiones = store.getAll(store.KEYS.sesiones);

  const celdas = days.map(day => {
    const dateStr = formatDateISO(day);
    const ov = overrides[activeUsuario]?.[dateStr];
    const planeada = ov && !ov.rest ? rutinaPorId.get(ov.rutinaId) : null;
    const sesion = sesiones.find(s => s.fecha === dateStr && s.usuario === activeUsuario);
    return { day, dateStr, rutina: planeada, info: infoDelDia(dateStr, planeada, sesion, rutinaPorId), otroMes: !semana && day.getMonth() !== _viewMonth };
  });
  const conRutina = celdas.filter(c => !c.otroMes && c.info.estado !== 'libre');
  const hechos = conRutina.filter(c => c.info.estado === 'hecho').length;

  const [a, z] = [days[0], days[days.length - 1]];
  const titulo = !semana ? `${MONTH_NAMES[_viewMonth]} ${_viewYear}`
    : a.getMonth() === z.getMonth() ? `${MONTH_NAMES[a.getMonth()]} ${a.getFullYear()}`
    : `${MONTH_NAMES[a.getMonth()]} – ${MONTH_NAMES[z.getMonth()]} ${z.getFullYear()}`;
  const hoyALaVista = celdas.some(c => c.dateStr === todayStr && !c.otroMes);
  const fueraDeHoy = formatDateISO(selectedDate) !== todayStr || !hoyALaVista;
  const que = semana ? 'Semana' : 'Mes';

  container.innerHTML = `
    <div class="calendar">
      <div class="calendar-header">
        <button class="btn-icon-header" id="cal-prev" aria-label="${que} anterior">
          <i class="ph ph-caret-left"></i>
        </button>
        <span class="calendar-titulo-wrap">
          <span class="calendar-title">${titulo}</span>
          ${fueraDeHoy ? `<button class="cal-hoy" id="cal-hoy" title="Volver a hoy">Hoy</button>` : ''}
        </span>
        <button class="btn-icon-header" id="cal-next" aria-label="${que} siguiente">
          <i class="ph ph-caret-right"></i>
        </button>
      </div>
      <div class="calendar-grid">
        ${semana ? '' : WEEKDAY_LABELS.map(l => `<span class="cal-weekday">${l}</span>`).join('')}
        ${celdas.map(c => casilla(c.day, c.info, { hoy: c.dateStr === todayStr, elegido: c.dateStr === formatDateISO(selectedDate), otroMes: c.otroMes, semana, rutina: c.rutina })).join('')}
      </div>
      <div class="cal-pie">
        <span>${conRutina.length ? `<b>${hechos} de ${conRutina.length}</b> ${semana ? 'en la semana' : 'en el mes'}` : ''}</span>
        <div class="cal-vista" role="group" aria-label="Vista del calendario">
          ${['semana', 'mes'].map(v => `<button type="button" data-vista="${v}" aria-pressed="${(v === 'semana') === semana}">${v === 'semana' ? 'Semana' : 'Mes'}</button>`).join('')}
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.vista === vistaCalendario()) return;
    // Seguir mirando lo mismo: el día elegido si estaba a la vista; si no, lo que se veía.
    const elegidoALaVista = celdas.some(c => c.dateStr === formatDateISO(selectedDate) && !c.otroMes);
    const ref = elegidoALaVista ? selectedDate : semana ? masDias(_viewSemana, 3) : new Date(_viewYear, _viewMonth, 1);
    _viewSemana = lunesDe(ref); _viewMonth = ref.getMonth(); _viewYear = ref.getFullYear();
    localStorage.setItem(KEY_VISTA, b.dataset.vista);
    renderCalendar();
    document.querySelector(`[data-vista="${b.dataset.vista}"]`)?.focus({ preventScroll: true });
  }));

  const elegir = (date) => { verDia(date); renderRoutineCard(); renderCalendar(); renderNextWorkout(); };
  document.getElementById('cal-hoy')?.addEventListener('click', () => elegir(new Date(today)));

  const correr = (n) => {
    if (semana) _viewSemana = masDias(_viewSemana, n * 7);
    else { const m = new Date(_viewYear, _viewMonth + n, 1); _viewMonth = m.getMonth(); _viewYear = m.getFullYear(); }
    renderCalendar();
  };
  document.getElementById('cal-prev')?.addEventListener('click', () => correr(-1));
  document.getElementById('cal-next')?.addEventListener('click', () => correr(1));

  container.querySelectorAll('.dia').forEach(dayEl => {
    dayEl.addEventListener('click', () => elegir(new Date(dayEl.dataset.date + 'T00:00:00')));
  });
}

function renderNextWorkout() {
  const container = document.getElementById('next-workout-container');
  if (!container) return;

  const nextDay = getNextTrainingDay(selectedDate);
  const nextRutina = getRoutineForDate(nextDay, activeUsuario);

  if (nextRutina) {
    container.innerHTML = `
      <div class="next-workout">
        Próximo: <strong>${sinPersona(nextRutina.nombre)}</strong> · ${formatDateLong(nextDay)}
      </div>
    `;
  } else {
    container.innerHTML = '';
  }
}
