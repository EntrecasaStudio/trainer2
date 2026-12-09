import { EJERCICIOS_CATALOGO, GRUPOS_MUSCULARES, searchEjercicios, findEjercicio } from '../../ejercicios-catalogo.js';
import { store } from '../../store.js';
import { router } from '../../router.js';
import { getMuscleSvgCropped, getMuscleSvg, musculosToGrupoSvg } from '../../utils/muscle-illustrations.js';
import { inferUsaPeso, usaPesoBase, chalecoAplica, usaChaleco, setUsaChaleco, getChalecoKg } from '../../utils/inferUsaPeso.js';
import { getGrupoColor } from '../../utils/format.js';
import { chipsDeEquipo } from '../../equipamiento.js';

// El primer tag es el nombre en inglés y es lo que se busca en YouTube.
// Para HIIT no agregamos "how to": en los drills de acondicionamiento ese
// sufijo empuja los resultados hacia tutoriales de principiante o de
// rehabilitación en vez del ejercicio hecho a intensidad.
function youtubeSearchUrl(data) {
  const termino = data.tags ? data.tags.split(',')[0].trim() : data.nombre;
  const sufijo = data.grupo === 'HIIT' ? ' exercise' : ' how to';
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(termino + sufijo)}`;
}

const TIPO_LABELS = { funcional: 'F', maquina: 'M' };
const TIPO_COLORS = { funcional: '#5AC8FA', maquina: '#0A84FF' };

const GRUPO_ICONS = {
  'Piernas':  'ph-person-simple-run',
  'Core':     'ph-circle-half-tilt',
  'Pecho':    'ph-heartbeat',
  'Espalda':  'ph-arrows-out-line-vertical',
  'Hombros':  'ph-arrows-out',
  'Brazos':   'ph-barbell',
  'Glúteos':  'ph-star',
  'HIIT':     'ph-lightning',
};

let searchQuery = '';
let tipoFilter = 'todos';
let pesoFilter = false;
let expandedGroups = new Set();
let editingEjercicio = null;

// Local overrides stored in localStorage
function getCustomEjercicios() {
  let custom = store.getObj('gym_ejercicios_custom');
  // Migrate: if stored as array (from old sync), convert to object keyed by nombre
  if (Array.isArray(custom)) {
    const obj = {};
    custom.forEach(item => {
      if (item && item.nombre) obj[item.nombre] = item;
    });
    store.set('gym_ejercicios_custom', obj);
    custom = obj;
  }
  return custom;
}

function saveCustomEjercicio(nombre, data) {
  const custom = getCustomEjercicios();
  custom[nombre] = { ...(custom[nombre] || {}), ...data };
  store.setObj('gym_ejercicios_custom', custom);
}

function getEjercicioData(nombre) {
  const custom = getCustomEjercicios();
  const base = findEjercicio(nombre) || { nombre, grupo: 'Otros', tipo: 'funcional', usaPeso: false, descripcion: '' };
  const merged = { ...base, ...(custom[nombre] || {}) };
  if (!merged.descripcion && base.descripcion) merged.descripcion = base.descripcion;
  return merged;
}

export function mountEjercicios(container) {
  render(container);
}

export function openEjercicioInfo(nombre, onChange) {
  // Can be called from workout or home to show info modal (with edit)
  const data = getEjercicioData(nombre);
  showDetailModal(data, true, onChange);
}

function render(container) {
  container.innerHTML = `
    <div class="rutinas-header">
      <div style="display:flex;align-items:center;gap:var(--space-sm);">
        <button class="btn-icon-header" data-action="back-to-rutinas" title="Volver a Rutinas">
          <i class="ph ph-arrow-left"></i>
        </button>
        <h1 style="font-size:var(--text-xl);font-weight:var(--fw-bold);margin:0;">Ejercicios</h1>
      </div>
      <div class="rutinas-header-actions">
        <button class="btn-icon-header" data-action="toggle-search" title="Buscar">
          <i class="ph ph-magnifying-glass"></i>
        </button>
        <button class="btn-icon-header" data-action="new-ejercicio" title="Nuevo ejercicio">
          <i class="ph ph-plus"></i>
        </button>
      </div>
    </div>
    <div class="rutinas-search" id="ej-search-wrap">
      <input type="text" class="rutinas-search-input" id="ej-search-input"
             placeholder="Buscar ejercicio..." value="${searchQuery}" autocomplete="off">
    </div>

    <div class="ejercicios-tipo-tabs">
      <button class="tipo-tab ${tipoFilter==='todos'?'active':''}" data-tipo="todos">Todos</button>
      <button class="tipo-tab tipo-tab--funcional ${tipoFilter==='funcional'?'active':''}" data-tipo="funcional">Funcional</button>
      <button class="tipo-tab tipo-tab--maquina ${tipoFilter==='maquina'?'active':''}" data-tipo="maquina">Máquinas</button>
      <span style="flex:1;"></span>
      <button class="tipo-tab tipo-tab--peso ${pesoFilter?'active':''}" id="btn-peso-filter">
        <i class="ph ph-barbell" style="font-size:14px;"></i>
      </button>
    </div>

    <div id="ejercicios-list"></div>
  `;

  // Back to rutinas
  container.querySelector('[data-action="back-to-rutinas"]').addEventListener('click', () => {
    router.navigate('rutinas');
  });

  // Search toggle
  container.querySelector('[data-action="toggle-search"]').addEventListener('click', () => {
    const wrap = document.getElementById('ej-search-wrap');
    const isOpen = wrap.classList.toggle('open');
    if (isOpen) {
      const input = document.getElementById('ej-search-input');
      if (input) setTimeout(() => input.focus(), 100);
    } else {
      searchQuery = '';
      document.getElementById('ej-search-input').value = '';
      renderList(container);
    }
  });

  // Search input
  document.getElementById('ej-search-input').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderList(container);
  });

  // New ejercicio
  container.querySelector('[data-action="new-ejercicio"]').addEventListener('click', () => {
    openNewEjercicioModal(container);
  });

  // Tipo filter tabs
  container.querySelectorAll('.tipo-tab[data-tipo]').forEach(tab => {
    tab.addEventListener('click', () => {
      tipoFilter = tab.dataset.tipo;
      container.querySelectorAll('.tipo-tab[data-tipo]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderList(container);
    });
  });

  // Peso filter toggle
  container.querySelector('#btn-peso-filter').addEventListener('click', () => {
    pesoFilter = !pesoFilter;
    container.querySelector('#btn-peso-filter').classList.toggle('active', pesoFilter);
    renderList(container);
  });

  // If search had text, open it
  if (searchQuery) {
    document.getElementById('ej-search-wrap')?.classList.add('open');
  }

  renderList(container);
}

function renderList(container) {
  const listEl = document.getElementById('ejercicios-list');
  if (!listEl) return;

  let results = searchEjercicios(searchQuery, tipoFilter);
  if (pesoFilter) {
    results = results.filter(e => inferUsaPeso(e.nombre));
  }
  const custom = getCustomEjercicios();

  if (results.length === 0) {
    listEl.innerHTML = `<div class="empty-state"><div class="empty-state-icon"><i class="ph-light ph-magnifying-glass" style="font-size:48px;"></i></div><div class="empty-state-text">Sin resultados</div></div>`;
    return;
  }

  // Group results
  const grouped = {};
  results.forEach(e => {
    if (!grouped[e.grupo]) grouped[e.grupo] = [];
    grouped[e.grupo].push(e);
  });

  // Use GRUPOS_MUSCULARES order
  const orderedGroups = GRUPOS_MUSCULARES.filter(g => grouped[g]);
  // Add any extras not in order
  Object.keys(grouped).forEach(g => { if (!orderedGroups.includes(g)) orderedGroups.push(g); });

  listEl.innerHTML = orderedGroups.map(grupo => {
    const ejs = grouped[grupo];
    const isExpanded = expandedGroups.has(grupo) || searchQuery;
    const muscleSvg = getMuscleSvgCropped(grupo, 36);

    const grupoColor = getGrupoColor(grupo);
    return `
      <div class="grupo-section" data-grupo="${grupo}" style="--grupo-color:${grupoColor};">
        <div class="grupo-header" data-grupo="${grupo}">
          <div style="display:flex;align-items:center;gap:var(--space-md);">
            <span class="ej-category-muscle">${muscleSvg}</span>
            <span class="grupo-name" style="color:${grupoColor};">${grupo}</span>
          </div>
          <span class="grupo-count">${ejs.length}</span>
        </div>
        <div class="grupo-exercises-wrap ${isExpanded ? 'open' : ''}">
          <div class="grupo-exercises">
          ${ejs.map(e => {
            const usaPeso = inferUsaPeso(e.nombre);
            return `
              <div class="ejercicio-row" data-nombre="${e.nombre}">
                <div class="ejercicio-row-main">
                  <div>
                    <div class="ejercicio-row-name">${e.nombre}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:4px;">
                    ${usaPeso ? '<i class="ph ph-barbell" style="font-size:12px;color:var(--color-text-muted);"></i>' : ''}
                    <span class="tipo-badge" style="background:${TIPO_COLORS[e.tipo]}20;color:${TIPO_COLORS[e.tipo]};">${TIPO_LABELS[e.tipo]}</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Group header toggles
  listEl.querySelectorAll('.grupo-header').forEach(header => {
    header.addEventListener('click', () => {
      const grupo = header.dataset.grupo;
      if (expandedGroups.has(grupo)) expandedGroups.delete(grupo);
      else expandedGroups.add(grupo);
      const section = header.closest('.grupo-section');
      const wrap = section?.querySelector('.grupo-exercises-wrap');
      if (wrap) wrap.classList.toggle('open', expandedGroups.has(grupo));
    });
  });

  // Exercise row taps
  listEl.querySelectorAll('.ejercicio-row').forEach(row => {
    row.addEventListener('click', () => {
      const nombre = row.dataset.nombre;
      const data = getEjercicioData(nombre);
      showDetailModal(data, true);
    });
  });
}

function showDetailModal(data, allowEdit, onChange) {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');

  overlay.innerHTML = `
    <div class="modal-sheet ejercicio-detail-sheet">
      <div class="modal-header">
        <div>
          <span style="font-size:var(--text-xs);color:${getGrupoColor(data.grupo)};font-weight:var(--fw-semibold);letter-spacing:0.5px;">${data.grupo}</span>
          <h2 class="modal-title" style="margin-top:2px;">${data.nombre}</h2>
        </div>
        <div style="display:flex;gap:var(--space-sm);align-items:center;">
          <a class="btn-icon" id="btn-youtube-ejercicio" href="${youtubeSearchUrl(data)}" target="_blank" rel="noopener noreferrer" title="Buscar en YouTube" style="text-decoration:none;color:inherit;"><i class="ph ph-youtube-logo" style="font-size:20px;color:var(--color-text-muted);"></i></a>
          ${allowEdit ? `<button class="btn-icon" id="btn-edit-ejercicio" title="Editar"><i class="ph ph-pencil-simple" style="font-size:20px;color:var(--color-text-muted);"></i></button>` : ''}
          <button class="modal-close">&times;</button>
        </div>
      </div>

      <div class="ejercicio-detail-body">
        <div class="ejercicio-tipo-toggle">
          <span class="tipo-pill tipo-tab--funcional ${data.tipo === 'funcional' ? 'active' : ''}" style="pointer-events:none;">Funcional</span>
          <span class="tipo-pill tipo-tab--maquina ${data.tipo === 'maquina' ? 'active' : ''}" style="pointer-events:none;">Máquina</span>
        </div>

        <div class="ejercicio-attrs">
          ${inferUsaPeso(data.nombre) ? `<span class="attr-chip"><i class="ph ph-barbell"></i> Usa peso</span>` : ''}
          ${/* Sólo si el ejercicio declara equipo. `[]` significa peso corporal y se
                muestra; `undefined` —un ejercicio que no está en el catálogo— no se
                conoce, y decir "Peso corporal" ahí sería inventar. */
            Array.isArray(data.equipo) ? chipsDeEquipo(data.equipo).map(c =>
              `<span class="attr-chip attr-chip-equipo"><i class="ph ${c.icono}"></i> ${c.label}</span>`
            ).join('') : ''}
        </div>

        ${/* El toggle aparece SÓLO donde el catálogo dice que el chaleco suma
              algo. En dominadas o fondos no aparece, y no es un olvido: esos
              ya tienen campo de kg y el peso agregado va ahí. */
          chalecoAplica(data.nombre) ? `
        <button class="chaleco-toggle ${usaChaleco(data.nombre) ? 'activo' : ''}" id="btn-chaleco" aria-pressed="${usaChaleco(data.nombre)}">
          <i class="ph ${usaChaleco(data.nombre) ? 'ph-check-square' : 'ph-square'}"></i>
          <span class="chaleco-toggle-txt">
            <strong>Con chaleco</strong>
            <small>${getChalecoKg() ? `${getChalecoKg()} kg · se suma a este ejercicio` : 'Definí el peso del chaleco en Usuario'}</small>
          </span>
        </button>` : ''}

        <div class="ejercicio-muscle-section">
          <div class="ejercicio-muscle-svg">${getMuscleSvg(musculosToGrupoSvg(data.grupo, data.musculos), 100)}</div>
          <div class="ejercicio-muscle-text">
            <span class="ejercicio-muscle-grupo" style="color:${getGrupoColor(data.grupo)};">${data.grupo}</span>
            ${data.musculos ? `<span class="ejercicio-muscle-detail">${data.musculos}</span>` : ''}
          </div>
        </div>

        <p class="ejercicio-descripcion" id="ejercicio-desc-text">${data.descripcion || 'Sin descripción.'}</p>
      </div>
    </div>
  `;

  overlay.querySelector('.modal-close').addEventListener('click', () => {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    editingEjercicio = null;
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
      editingEjercicio = null;
    }
  });

  // No cierra la ficha: es un interruptor, se ve el cambio y se sigue leyendo.
  overlay.querySelector('#btn-chaleco')?.addEventListener('click', () => {
    setUsaChaleco(data.nombre, !usaChaleco(data.nombre));
    showDetailModal(data, allowEdit, onChange);
    onChange?.();
  });

  overlay.querySelector('#btn-edit-ejercicio')?.addEventListener('click', () => {
    openEditModal(data, onChange);
  });
}

function openEditModal(data, onChange) {
  const overlay = document.getElementById('modal-overlay');
  overlay.innerHTML = `
    <div class="modal-sheet">
      <div class="modal-header">
        <h2 class="modal-title">${data.nombre}</h2>
        <button class="modal-close">&times;</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:var(--space-md);">
        <div class="edit-field">
          <label class="edit-label">Nombre</label>
          <input type="text" class="edit-input" id="edit-nombre" value="${data.nombre}" autocomplete="off">
        </div>

        <label style="font-size:var(--text-sm);color:var(--color-text-muted);">Descripción</label>
        <textarea id="edit-desc" rows="5" style="background:var(--color-surface-alt);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:var(--space-sm);color:var(--color-text);font-family:var(--font-main);font-size:var(--text-sm);resize:vertical;">${data.descripcion || ''}</textarea>

        <label style="font-size:var(--text-sm);color:var(--color-text-muted);">Tipo</label>
        <div style="display:flex;gap:var(--space-sm);">
          <button class="tipo-pill tipo-tab--funcional ${data.tipo==='funcional'?'active':''}" data-tipo="funcional">Funcional</button>
          <button class="tipo-pill tipo-tab--maquina ${data.tipo==='maquina'?'active':''}" data-tipo="maquina">Máquina</button>
        </div>

        <label style="font-size:var(--text-sm);color:var(--color-text-muted);">Usa peso</label>
        <label class="peso-toggle-row" style="display:flex;align-items:center;gap:var(--space-sm);cursor:pointer;">
          <input type="checkbox" id="edit-usa-peso" class="peso-toggle-cb" ${inferUsaPeso(data.nombre) ? 'checked' : ''}>
          <span style="font-size:var(--text-sm);color:var(--color-text);">${inferUsaPeso(data.nombre) ? 'Sí — muestra campo de peso en entrenamiento' : 'No — sin campo de peso'}</span>
        </label>

        <button class="btn btn-primary btn-lg" id="btn-save-ejercicio" style="width:100%;margin-top:var(--space-sm);">Guardar</button>
      </div>
    </div>
  `;

  let selectedTipo = data.tipo;

  overlay.querySelectorAll('.tipo-pill[data-tipo]').forEach(pill => {
    pill.addEventListener('click', () => {
      selectedTipo = pill.dataset.tipo;
      overlay.querySelectorAll('.tipo-pill[data-tipo]').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  // Usa peso toggle label update
  const pesoCb = overlay.querySelector('#edit-usa-peso');
  pesoCb?.addEventListener('change', () => {
    const label = pesoCb.parentElement.querySelector('span');
    label.textContent = pesoCb.checked ? 'Sí — muestra campo de peso en entrenamiento' : 'No — sin campo de peso';
  });

  overlay.querySelector('.modal-close').addEventListener('click', () => {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  });

  overlay.querySelector('#btn-save-ejercicio').addEventListener('click', () => {
    const newName = overlay.querySelector('#edit-nombre').value.trim();
    const desc = overlay.querySelector('#edit-desc').value.trim();
    const usaPesoVal = overlay.querySelector('#edit-usa-peso').checked;
    const oldName = data.nombre;
    const renamed = newName && newName !== oldName;

    if (renamed) {
      const rutinas = store.getAll(store.KEYS.rutinas);
      rutinas.forEach(r => {
        (r.circuitos || []).forEach(c => {
          (c.ejercicios || []).forEach(e => {
            if (e.nombre === oldName) e.nombre = newName;
          });
        });
      });
      store.set(store.KEYS.rutinas, rutinas);

      const sesiones = store.getAll(store.KEYS.sesiones);
      sesiones.forEach(s => {
        (s.circuitos || []).forEach(c => {
          (c.ejercicios || []).forEach(e => {
            if (e.nombre === oldName) e.nombre = newName;
          });
        });
      });
      store.set(store.KEYS.sesiones, sesiones);

      const prog = store.getObj(store.KEYS.progresion);
      if (prog[oldName]) {
        prog[newName] = { ...(prog[newName] || {}), ...prog[oldName] };
        delete prog[oldName];
        store.set(store.KEYS.progresion, prog);
      }
    }

    const custom = store.getObj('gym_ejercicios_custom');
    const effectiveName = renamed ? newName : oldName;
    if (renamed && custom[oldName]) {
      custom[effectiveName] = custom[oldName];
      delete custom[oldName];
    }
    if (!custom[effectiveName]) custom[effectiveName] = {};
    const catBase = findEjercicio(effectiveName);
    Object.assign(custom[effectiveName], { tipo: selectedTipo });
    // Only store usaPeso when the user actually moved it away from the
    // catalog value. Stamping it on every save created overrides nobody asked
    // for, and an override wins over the catalog forever — so saving an
    // unrelated edit used to freeze a wrong value in place, across devices.
    if (usaPesoVal === usaPesoBase(effectiveName)) {
      delete custom[effectiveName].usaPeso;
    } else {
      custom[effectiveName].usaPeso = usaPesoVal;
    }
    if (desc || !catBase?.descripcion) custom[effectiveName].descripcion = desc;
    store.set('gym_ejercicios_custom', custom);

    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    if (onChange) onChange({ renamed, oldName, newName: effectiveName });
    const vc = document.getElementById('view-container');
    if (vc && document.getElementById('ejercicios-list')) {
      render(vc);
    }
  });
}

function openNewEjercicioModal(viewContainer) {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');

  overlay.innerHTML = `
    <div class="modal-sheet">
      <div class="modal-header">
        <h2 class="modal-title">Nuevo ejercicio</h2>
        <button class="modal-close">&times;</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:var(--space-md);">
        <div class="edit-field">
          <label class="edit-label">Nombre</label>
          <input type="text" class="edit-input" id="new-ej-nombre" placeholder="Nombre del ejercicio" autocomplete="off">
        </div>
        <div class="edit-field">
          <label class="edit-label">Grupo muscular</label>
          <div style="display:flex;gap:var(--space-xs);flex-wrap:wrap;" id="new-ej-grupos">
            ${GRUPOS_MUSCULARES.map(g => `
              <button class="lugar-chip" data-grupo="${g}">${g}</button>
            `).join('')}
          </div>
        </div>
        <div class="edit-field">
          <label class="edit-label">Tipo</label>
          <div style="display:flex;gap:var(--space-sm);">
            <button class="tipo-pill tipo-tab--funcional active" data-tipo="funcional">Funcional</button>
            <button class="tipo-pill tipo-tab--maquina" data-tipo="maquina">Máquina</button>
          </div>
        </div>
        <div class="edit-field">
          <label class="edit-label">Descripción (opcional)</label>
          <textarea id="new-ej-desc" rows="3" style="background:var(--color-surface-alt);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:var(--space-sm);color:var(--color-text);font-family:var(--font-main);font-size:var(--text-sm);resize:vertical;"></textarea>
        </div>
        <button class="btn btn-primary btn-lg" id="btn-create-ejercicio" style="width:100%;">Crear ejercicio</button>
      </div>
    </div>
  `;

  let selectedGrupo = null;
  let selectedTipo = 'funcional';

  // Grupo selection
  overlay.querySelectorAll('[data-grupo]').forEach(chip => {
    chip.addEventListener('click', () => {
      selectedGrupo = chip.dataset.grupo;
      overlay.querySelectorAll('[data-grupo]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  // Tipo selection
  overlay.querySelectorAll('.tipo-pill[data-tipo]').forEach(pill => {
    pill.addEventListener('click', () => {
      selectedTipo = pill.dataset.tipo;
      overlay.querySelectorAll('.tipo-pill[data-tipo]').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  // Close
  overlay.querySelector('.modal-close').addEventListener('click', () => {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) { overlay.classList.add('hidden'); overlay.innerHTML = ''; }
  });

  // Create
  overlay.querySelector('#btn-create-ejercicio').addEventListener('click', () => {
    const nombre = overlay.querySelector('#new-ej-nombre').value.trim();
    if (!nombre) return;
    if (!selectedGrupo) { selectedGrupo = 'Core'; }
    const desc = overlay.querySelector('#new-ej-desc').value.trim();

    saveCustomEjercicio(nombre, {
      nombre,
      grupo: selectedGrupo,
      tipo: selectedTipo,
      usaPeso: true,
      descripcion: desc,
    });

    // Also add to catalog runtime so it appears immediately
    EJERCICIOS_CATALOGO.push({
      nombre,
      grupo: selectedGrupo,
      tipo: selectedTipo,
      usaPeso: true,
      descripcion: desc,
    });

    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    renderList(viewContainer);
  });
}
