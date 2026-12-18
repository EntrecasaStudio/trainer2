import { store } from '../../store.js';
import { getLugares } from '../../lugares.js';
import { openLugaresSheet } from './lugar-wizard.js';
import { openPlanificador } from './planificador-ui.js';
import { openGenerador } from './generador-ui.js';
import { getLugarBadge, getCircuitColor, formatSetsReps } from '../../utils/format.js';
import { router } from '../../router.js';
import { showToast, showToastAction } from '../components/toast.js';
import { closeModal } from '../components/modal.js';
import { WEEKDAY_FULL, formatDateISO } from '../../utils/calendar.js';

// Los lugares salen del registro (lugares.js), no de una lista fija acá.
const lugarLabels = () => Object.fromEntries(getLugares().map(l => [l.id, l.corto]));

const DAYS = [
  { iso: 1, short: 'Lun', full: 'Lunes' },
  { iso: 2, short: 'Mar', full: 'Martes' },
  { iso: 3, short: 'Mié', full: 'Miércoles' },
  { iso: 4, short: 'Jue', full: 'Jueves' },
  { iso: 5, short: 'Vie', full: 'Viernes' },
  { iso: 6, short: 'Sáb', full: 'Sábado' },
  { iso: 7, short: 'Dom', full: 'Domingo' },
];

const ETIQUETA_PRESETS = [
  { key: 'rapida',   label: 'Rápida',   icon: 'ph-lightning', color: '#22c55e' },
  { key: 'larga',    label: 'Larga',    icon: 'ph-hourglass', color: '#8b5cf6' },
  { key: 'intensa',  label: 'Intensa',  icon: 'ph-flame',     color: '#ef4444' },
  { key: 'suave',    label: 'Suave',    icon: 'ph-leaf',      color: '#06b6d4' },
  { key: 'favorita', label: 'Favorita', icon: 'ph-star',      color: '#f59e0b' },
];

let lastTapTime = {};
let expandedRutinas = new Set();
let _container = null;
let _currentUser = '';
let _activeLugares = [];
let _searchQuery = '';
let _activeTag = '';

// El filtro guardado puede nombrar lugares que ya no se muestran.
//
// `getLugares()` esconde los borrados (lugares.js:104), pero el filtro vive en
// `gym_filter_lugar` sin que nadie lo valide contra el registro. Si escondías
// un lugar desde el wizard, sus rutinas SEGUÍAN apareciendo en la lista y no
// había ningún chip encendido que lo explicara: un filtro invisible.
//
// Se descartan sólo los BORRADOS, no los desconocidos. Un id que no está en el
// registro puede ser un lugar creado en otro dispositivo que todavía no bajó
// por sync, y tirarlo acá borraría el filtro del usuario por una carrera de
// red. Un `deletedAt` en cambio es una decisión explícita.
function lugaresVigentes(ids) {
  const borrados = new Set(
    getLugares({ incluirBorrados: true }).filter(l => l.deletedAt).map(l => l.id)
  );
  return (ids || []).filter(id => !borrados.has(id));
}

// Deja `_activeLugares` con lugares que se pueden ver, y lo guarda si cambió.
// Nunca lo deja vacío, que es lo que la lista asume.
function revalidarFiltro() {
  const vigentes = lugaresVigentes(_activeLugares);
  if (vigentes.length === _activeLugares.length) return;
  if (vigentes.length === 0) {
    const primero = getLugares()[0];
    _activeLugares = primero ? [primero.id] : [];
  } else {
    _activeLugares = vigentes;
  }
  store.setFilterLugar(_activeLugares);
}

export function mountRutinas(container) {
  _container = container;
  _currentUser = store.getActiveUser();
  document.body.setAttribute('data-usuario', _currentUser);
  _activeLugares = store.getFilterLugar();
  revalidarFiltro();
  _searchQuery = '';
  _activeTag = '';

  container.innerHTML = `
    <div class="rutinas-header">
      <h1 style="font-size: var(--text-xl); font-weight: var(--fw-bold);">Rutinas</h1>
      <div class="rutinas-header-actions">
        <button class="btn-icon-header" data-action="toggle-search" title="Buscar">
          <i class="ph ph-magnifying-glass"></i>
        </button>
        <button class="btn-icon-header" data-action="new-rutina" title="Nueva rutina">
          <i class="ph ph-plus"></i>
        </button>
        <div class="user-toggle" style="margin:0;">
          <button class="user-toggle-btn ${_currentUser === 'Lean' ? 'active' : ''}" data-usuario="Lean">Lean</button>
          <button class="user-toggle-btn ${_currentUser === 'Nat' ? 'active' : ''}" data-usuario="Nat">Nat</button>
        </div>
      </div>
    </div>
    <div class="rutinas-search" id="rutinas-search-wrap">
      <input type="text" class="rutinas-search-input" id="rutinas-search-input"
             placeholder="Buscar rutina..." value="" autocomplete="off">
    </div>
    <div class="rutinas-filters" id="lugar-filters"></div>
    <div class="rutinas-acciones">
      <button class="accion-chip" data-action="open-generar" title="Generar rutinas">
        <i class="ph ph-sparkle"></i><span>Generar</span>
      </button>
      <button class="accion-chip" data-action="open-plan" title="Planificar meses">
        <i class="ph ph-calendar-plus"></i><span>Planificar</span>
      </button>
      <button class="accion-chip" data-action="open-lugares" title="Lugares">
        <i class="ph ph-map-pin"></i><span>Lugares</span>
      </button>
      <button class="accion-chip" data-action="open-ejercicios" title="Ejercicios">
        <i class="ph ph-barbell"></i><span>Ejercicios</span>
      </button>
    </div>
    <div class="etiqueta-filters" id="etiqueta-filters"></div>
    <div id="rutinas-list"></div>
  `;

  // Search toggle
  container.querySelector('[data-action="toggle-search"]').addEventListener('click', () => {
    const wrap = document.getElementById('rutinas-search-wrap');
    const isOpen = wrap.classList.toggle('open');
    if (isOpen) {
      const input = document.getElementById('rutinas-search-input');
      if (input) setTimeout(() => input.focus(), 100);
    } else {
      _searchQuery = '';
      document.getElementById('rutinas-search-input').value = '';
      renderList();
    }
  });

  // Search input
  document.getElementById('rutinas-search-input').addEventListener('input', (e) => {
    _searchQuery = e.target.value;
    renderList();
  });

  // Open ejercicios
  container.querySelector('[data-action="open-plan"]').addEventListener('click', () => {
    openPlanificador({ usuario: _currentUser, alTerminar: () => renderList() });
  });

  container.querySelector('[data-action="open-lugares"]').addEventListener('click', () => {
    // Al cerrarse vuelve a pintar los filtros y la lista, para que el lugar
    // recién creado aparezca sin recargar.
    // La hoja puede BORRAR un lugar, así que al volver hay que revalidar el
    // filtro: si no, el lugar borrado se queda filtrando sin chip que lo
    // muestre, que es el mismo filtro invisible que se arregla al montar.
    openLugaresSheet({ alTerminar: () => { revalidarFiltro(); renderFilters(); renderTagFilters(); renderList(); } });
  });

  container.querySelector('[data-action="open-generar"]').addEventListener('click', () => {
    openGenerador({ usuario: _currentUser, alTerminar: () => { renderFilters(); renderTagFilters(); renderList(); } });
  });

  container.querySelector('[data-action="open-ejercicios"]').addEventListener('click', () => {
    router.navigate('ejercicios');
  });

  // New rutina
  container.querySelector('[data-action="new-rutina"]').addEventListener('click', () => {
    const numero = getNextNumero();
    const nueva = {
      id: crypto.randomUUID(),
      numero,
      nombre: 'Nueva rutina',
      usuario: _currentUser,
      lugar: 'SPORT_FITNESS',
      tipo: 'gimnasio',
      foco: 'press',
      semana_ciclo: 1,
      circuitos: [],
      updatedAt: new Date().toISOString(),
      pendingSync: false,
    };
    const all = store.getAll(store.KEYS.rutinas);
    all.push(nueva);
    store.set(store.KEYS.rutinas, all);
    router.navigate(`rutina-edit/${nueva.id}`);
  });

  // User toggle
  container.querySelectorAll('.user-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _currentUser = btn.dataset.usuario;
      store.setActiveUser(_currentUser);
      document.body.setAttribute('data-usuario', _currentUser);
      container.querySelectorAll('.user-toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // Las etiquetas son de las rutinas del usuario, así que al cambiar de
      // usuario hay que recalcularlas: antes quedaban las del otro en
      // pantalla, y una etiqueta que el nuevo no usa seguía filtrando.
      renderTagFilters();
      renderList();
    });
  });

  renderFilters();
  renderTagFilters();
  renderList();
}

function getNextNumero() {
  const all = store.getAll(store.KEYS.rutinas).filter(r => r.usuario === _currentUser);
  const prefix = '#';
  const nums = all
    .filter(r => typeof r.numero === 'string' && r.numero.startsWith(prefix))
    .map(r => parseInt(r.numero.slice(prefix.length), 10))
    .filter(n => !isNaN(n));
  const max = nums.length > 0 ? Math.max(...nums) : 0;
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

function renderFilters() {
  const filtersEl = document.getElementById('lugar-filters');
  filtersEl.innerHTML = Object.entries(lugarLabels()).map(([key, label]) => `
    <button class="lugar-chip ${_activeLugares.includes(key) ? 'active' : ''}" data-lugar="${key}">${label}</button>
  `).join('');

  filtersEl.querySelectorAll('.lugar-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const lugar = chip.dataset.lugar;
      const now = Date.now();
      const lastTap = lastTapTime[lugar] || 0;

      if (now - lastTap < 300) {
        _activeLugares = [lugar];
      } else {
        if (_activeLugares.includes(lugar)) {
          _activeLugares = _activeLugares.filter(l => l !== lugar);
          if (_activeLugares.length === 0) _activeLugares = [lugar];
        } else {
          _activeLugares.push(lugar);
        }
      }

      lastTapTime[lugar] = now;
      store.setFilterLugar(_activeLugares);
      renderFilters();
      // Faltaba esto. Las etiquetas se calculan a partir de `_activeLugares`
      // (ver renderTagFilters), así que al cambiar de lugar la fila quedaba
      // mostrando el set anterior y `_activeTag` seguía aplicándose por
      // debajo. Si el lugar nuevo no tenía esa etiqueta, la lista quedaba
      // vacía diciendo "No hay rutinas para este filtro" — y se leía como que
      // el lugar no tiene rutinas, cuando lo que no tiene es esa etiqueta.
      renderTagFilters();
      renderList();
    });
  });
}

function renderTagFilters() {
  const el = document.getElementById('etiqueta-filters');
  if (!el) return;
  const rutinas = store.getAll(store.KEYS.rutinas)
    .filter(r => r.usuario === _currentUser && _activeLugares.includes(r.lugar));
  const usedTags = new Set();
  rutinas.forEach(r => (r.etiquetas || []).forEach(t => usedTags.add(t)));

  // Si la etiqueta activa ya no existe en lo que se está mirando, se apaga.
  // Sin esto sigue filtrando sin que se vea su chip: la lista queda vacía y
  // el único cartel dice "No hay rutinas para este filtro", sin mostrar cuál.
  if (_activeTag && !usedTags.has(_activeTag)) _activeTag = '';

  if (usedTags.size === 0) { el.innerHTML = ''; return; }
  el.innerHTML = ETIQUETA_PRESETS
    .filter(t => usedTags.has(t.key))
    .map(t => `<button class="etiqueta-filter-chip ${_activeTag === t.key ? 'active' : ''}" data-tag="${t.key}" style="--tag-color:${t.color}">
      <i class="ph ${t.icon}" style="font-size:12px;"></i> ${t.label}
    </button>`).join('');
  el.querySelectorAll('.etiqueta-filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      _activeTag = _activeTag === btn.dataset.tag ? '' : btn.dataset.tag;
      renderTagFilters();
      renderList();
    });
  });
}

function renderList() {
  const listEl = document.getElementById('rutinas-list');
  if (!listEl) return;
  const q = _searchQuery.toLowerCase();
  const rutinas = store.getAll(store.KEYS.rutinas)
    .filter(r => r.usuario === _currentUser && _activeLugares.includes(r.lugar))
    .filter(r => !q || r.nombre.toLowerCase().includes(q) || (r.numero || '').toLowerCase().includes(q))
    .filter(r => !_activeTag || (r.etiquetas || []).includes(_activeTag));

  if (rutinas.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="ph-light ph-clipboard-text" style="font-size:48px;"></i></div>
        <div class="empty-state-text">No hay rutinas para este filtro</div>
      </div>
    `;
    return;
  }

  listEl.innerHTML = rutinas.map(r => {
    const badge = getLugarBadge(r.lugar);
    const isExpanded = expandedRutinas.has(r.id);
    return `
      <div class="rutina-list-item ${isExpanded ? 'expanded' : ''}" data-id="${r.id}">
        <div class="rutina-list-top">
          <div style="flex:1;min-width:0;">
            <div class="rutina-list-header">
              <span class="badge ${badge.cls}" style="${badge.style}">${badge.text} ${r.numero}</span>
            </div>
            <div class="rutina-list-name">${r.nombre}</div>
            <div class="rutina-list-meta">
              ${r.foco ? `<span>${r.foco}</span><span>·</span>` : ''}
              <span>${r.circuitos.length} circuitos</span>
            </div>
            ${(r.etiquetas || []).length > 0 ? `<div class="rutina-tags-row">${r.etiquetas.map(key => {
              const t = ETIQUETA_PRESETS.find(p => p.key === key);
              return t ? `<span class="rutina-tag-pill" style="--tag-color:${t.color}"><i class="ph ${t.icon}" style="font-size:10px;"></i> ${t.label}</span>` : '';
            }).join('')}</div>` : ''}
          </div>
        </div>
        <div class="rutina-expand-wrap ${isExpanded ? 'open' : ''}">
          <div class="rutina-expand-inner">
            ${renderExpanded(r)}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Bind events
  listEl.querySelectorAll('.rutina-list-item').forEach(item => {
    const id = item.dataset.id;

    item.querySelector('.rutina-list-top').addEventListener('click', () => {
      const wrap = item.querySelector('.rutina-expand-wrap');
      const isOpen = expandedRutinas.has(id);

      if (isOpen) {
        expandedRutinas.delete(id);
        wrap.classList.remove('open');
        item.classList.remove('expanded');
      } else {
        expandedRutinas.add(id);
        wrap.classList.add('open');
        item.classList.add('expanded');
      }
    });

    // Action buttons
    item.querySelector('.btn-action-start')?.addEventListener('click', (e) => {
      e.stopPropagation();
      router.navigate(`workout/${id}/${new Date().toISOString().slice(0, 10)}`);
    });

    item.querySelector('.btn-action-edit')?.addEventListener('click', (e) => {
      e.stopPropagation();
      router.navigate(`rutina-edit/${id}`);
    });

    item.querySelector('.btn-action-calendar')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const rutina = store.findById(store.KEYS.rutinas, id);
      if (rutina) showDayPicker(rutina);
    });

    item.querySelector('.btn-action-delete')?.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteRutina(id);
    });

    item.querySelectorAll('.etiqueta-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tag = btn.dataset.tag;
        const rutina = store.findById(store.KEYS.rutinas, id);
        if (!rutina) return;
        const tags = rutina.etiquetas || [];
        if (tags.includes(tag)) {
          rutina.etiquetas = tags.filter(t => t !== tag);
        } else {
          rutina.etiquetas = [...tags, tag];
        }
        store.update(store.KEYS.rutinas, id, { etiquetas: rutina.etiquetas });
        btn.classList.toggle('active');
        renderTagFilters();
        const tagsRow = item.querySelector('.rutina-tags-row');
        const metaParent = item.querySelector('.rutina-list-meta')?.parentElement;
        if (metaParent) {
          if (tagsRow) tagsRow.remove();
          if (rutina.etiquetas.length > 0) {
            const div = document.createElement('div');
            div.className = 'rutina-tags-row';
            div.innerHTML = rutina.etiquetas.map(key => {
              const t = ETIQUETA_PRESETS.find(p => p.key === key);
              return t ? `<span class="rutina-tag-pill" style="--tag-color:${t.color}"><i class="ph ${t.icon}" style="font-size:10px;"></i> ${t.label}</span>` : '';
            }).join('');
            metaParent.appendChild(div);
          }
        }
      });
    });

    const notasInput = item.querySelector('.rutina-notas-input');
    if (notasInput) {
      let notasTimer;
      const saveNotas = () => {
        clearTimeout(notasTimer);
        store.update(store.KEYS.rutinas, id, { notas: notasInput.value });
      };
      notasInput.addEventListener('input', () => { clearTimeout(notasTimer); notasTimer = setTimeout(saveNotas, 600); });
      notasInput.addEventListener('change', saveNotas);
      notasInput.addEventListener('click', (e) => e.stopPropagation());
    }
  });
}

function renderExpanded(rutina) {
  const tags = rutina.etiquetas || [];
  return `
    <div class="rutina-circuits-detail">
      <div class="rutina-actions">
        <button class="btn-action-icon btn-action-delete" title="Eliminar">
          <i class="ph ph-trash" style="font-size:18px;"></i>
        </button>
        <button class="btn-action-icon btn-action-edit" title="Editar">
          <i class="ph ph-pencil-simple" style="font-size:18px;"></i>
        </button>
        <button class="btn-action-icon btn-action-calendar" title="Asignar día">
          <i class="ph ph-calendar" style="font-size:18px;"></i>
        </button>
        <button class="btn btn-primary btn-action-start" style="margin-left:auto;">
          <i class="ph ph-barbell" style="font-size:18px;"></i> Entrenar
        </button>
      </div>
      <div class="rutina-etiquetas-row">
        ${ETIQUETA_PRESETS.map(t => `<button class="etiqueta-toggle ${tags.includes(t.key) ? 'active' : ''}" data-tag="${t.key}" style="--tag-color:${t.color}">
          <i class="ph ${t.icon}" style="font-size:12px;"></i> ${t.label}
        </button>`).join('')}
      </div>
      <div class="rutina-notas-row">
        <input type="text" class="rutina-notas-input" placeholder="Notas..." value="${(rutina.notas || '').replace(/"/g, '&quot;')}" data-id="${rutina.id}">
      </div>
      ${rutina.circuitos.map((c, i) => {
        const circName = c.nombre || (Array.isArray(c.grupoMuscular) ? c.grupoMuscular.join(' · ') : (typeof c.grupoMuscular === 'string' ? c.grupoMuscular : 'Circuito'));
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
                <span class="exercise-name">${e.nombre}</span>
                <span class="exercise-sets">${formatSetsReps(e)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `}).join('<div class="circuit-divider"></div>')}
    </div>
  `;
}

// ── Delete with undo ──────────────────────────────────────────────────────────

function deleteRutina(id) {
  const rutinas = store.getAll(store.KEYS.rutinas);
  const rutina = rutinas.find(r => r.id === id);
  if (!rutina) return;

  // Remove
  store.set(store.KEYS.rutinas, rutinas.filter(r => r.id !== id));
  expandedRutinas.delete(id);
  renderList();

  // Also remove from overrides
  const overrides = store.getObj(store.KEYS.overrides);
  const usuario = rutina.usuario;
  if (overrides[usuario]) {
    const userOverrides = overrides[usuario];
    for (const date in userOverrides) {
      if (userOverrides[date].rutinaId === id) {
        delete userOverrides[date];
      }
    }
    store.set(store.KEYS.overrides, overrides);
  }

  showToastAction('Rutina eliminada', 'Deshacer', () => {
    // Restore
    const current = store.getAll(store.KEYS.rutinas);
    current.push(rutina);
    store.set(store.KEYS.rutinas, current);
    renderList();
  });
}

// ── Day picker modal ──────────────────────────────────────────────────────────

function showDayPicker(rutina) {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');

  // Find current assignment
  const overrides = store.getObj(store.KEYS.overrides);
  const userOverrides = overrides[rutina.usuario] || {};
  const assignedDates = Object.entries(userOverrides)
    .filter(([, v]) => v.rutinaId === rutina.id)
    .map(([date]) => date);

  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog">
      <div class="modal-header">
        <h2 class="modal-title">Asignar día</h2>
        <button class="modal-close">&times;</button>
      </div>
      <div class="modal-body">
        <p style="font-size:var(--text-sm);color:var(--color-text-muted);margin-bottom:var(--space-md);">${rutina.nombre}</p>
        <div class="day-picker-grid">
          ${DAYS.map(d => `
            <button class="day-picker-btn" data-iso="${d.iso}">
              <span class="day-picker-short">${d.short}</span>
            </button>
          `).join('')}
        </div>
        <div style="margin-top:var(--space-md);display:flex;flex-direction:column;gap:var(--space-sm);">
          <p style="font-size:var(--text-xs);color:var(--color-text-muted);">Seleccioná una fecha específica:</p>
          <input type="date" id="day-picker-date" class="search-input" style="padding:var(--space-sm) var(--space-md);">
          <button class="btn btn-primary btn-lg" id="btn-assign-date" style="width:100%;">Asignar a fecha</button>
        </div>
        ${assignedDates.length > 0 ? `
          <div style="margin-top:var(--space-md);padding-top:var(--space-md);border-top:1px solid var(--color-border);">
            <p style="font-size:var(--text-xs);color:var(--color-text-muted);margin-bottom:var(--space-sm);">Asignada en:</p>
            <div style="display:flex;flex-wrap:wrap;gap:var(--space-xs);">
              ${assignedDates.slice(0, 8).map(d => `<span class="badge badge-lugar" style="--badge-color:var(--color-accent);">${d}</span>`).join('')}
              ${assignedDates.length > 8 ? `<span style="font-size:var(--text-xs);color:var(--color-text-muted);">+${assignedDates.length - 8} más</span>` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  // Close
  overlay.querySelector('.modal-close').addEventListener('click', () => {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) { overlay.classList.add('hidden'); overlay.innerHTML = ''; }
  });

  // Day of week buttons — assign to next occurrence of that weekday
  overlay.querySelectorAll('.day-picker-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const isoDow = parseInt(btn.dataset.iso);
      const date = getNextDayOfWeek(isoDow);
      assignToDate(rutina, date);
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
      showToast(`Asignada a ${formatDateISO(date)}`);
    });
  });

  // Specific date
  overlay.querySelector('#btn-assign-date').addEventListener('click', () => {
    const input = overlay.querySelector('#day-picker-date');
    if (!input.value) return;
    const date = new Date(input.value + 'T00:00:00');
    assignToDate(rutina, date);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    showToast(`Asignada a ${formatDateISO(date)}`);
  });
}

function getNextDayOfWeek(isoDow) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentDow = today.getDay() === 0 ? 7 : today.getDay();
  let daysAhead = isoDow - currentDow;
  if (daysAhead <= 0) daysAhead += 7;
  const target = new Date(today);
  target.setDate(target.getDate() + daysAhead);
  return target;
}

function assignToDate(rutina, date) {
  const dateStr = formatDateISO(date);
  const overrides = store.getObj(store.KEYS.overrides);
  if (!overrides[rutina.usuario]) overrides[rutina.usuario] = {};
  overrides[rutina.usuario][dateStr] = {
    rutinaId: rutina.id,
    tipo: rutina.foco || 'cross',
  };
  store.set(store.KEYS.overrides, overrides);
}
