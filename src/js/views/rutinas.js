import { store } from '../../store.js';
import { getLugares } from '../../lugares.js';
import { openLugaresSheet } from './lugar-wizard.js';
import { openPlanificador } from './planificador-ui.js';
import { openGenerador } from './generador-ui.js';
import { getLugarBadge, getCircuitColor, formatSetsReps } from '../../utils/format.js';
import { router } from '../../router.js';
import { showToast, showToastAction } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';
import { WEEKDAY_FULL, formatDateISO } from '../../utils/calendar.js';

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
  const antes = _activeLugares.join('|');
  const vigentes = lugaresVigentes(_activeLugares);
  if (vigentes.length === 0) {
    const primero = getLugares()[0];
    _activeLugares = primero ? [primero.id] : [];
  } else {
    _activeLugares = vigentes;
  }

  // El modelo ahora es "un lugar, o todos", así que más de uno significa
  // "todos" y se completa con los que falten. Resuelve dos casos de una:
  //
  // - Un filtro de la época de los chips con una selección parcial guardada
  //   (Río + Casa, dos de siete). El título decía "Todos" mostrando dos.
  // - Un lugar creado en el otro dispositivo. Al bajar por sync, el guardado
  //   deja de tenerlos a todos; sin esto "Todos" dejaría de serlo y las
  //   rutinas del lugar nuevo no aparecerían en ningún lado.
  if (_activeLugares.length > 1) _activeLugares = getLugares().map(l => l.id);

  if (_activeLugares.join('|') !== antes) store.setFilterLugar(_activeLugares);
}

// `_activeLugares` con TODOS los ids = "Todos". Se guarda como lista y no como
// un `null` para no tocar el formato de `gym_filter_lugar`, que ya está en los
// teléfonos.
//
// Tiene que ser "están todos" y no "hay más de uno": con los chips se podía
// dejar guardado Río + Casa, y ahí el título decía "Todos" mostrando dos
// lugares de siete. Mentía.
function esTodos() {
  const ids = getLugares().map(l => l.id);
  return ids.length > 0 && ids.every(id => _activeLugares.includes(id));
}

function tituloLugar() {
  if (esTodos()) return '<span class="titulo-texto">Todos</span>';
  const l = getLugares().find(x => x.id === _activeLugares[0]);
  // "Lugar" y no "Rutinas": si el lugar guardado todavía no bajó por sync,
  // `revalidarFiltro()` lo deja pasar a propósito, y el título volvía a decir
  // justo la etiqueta que este rediseño vino a sacar, con un caret al lado que
  // abre una hoja sin nada elegido.
  if (!l) return '<span class="titulo-texto">Lugar</span>';
  return `<span class="titulo-punto" style="background:${l.color}"><i class="ph ${l.icono}" aria-hidden="true"></i></span>
          <span class="titulo-texto">${l.corto}</span>`;
}

function cuentaPorLugar() {
  const rutinas = store.getAll(store.KEYS.rutinas).filter(r => r.usuario === _currentUser);
  const por = {};
  for (const r of rutinas) por[r.lugar] = (por[r.lugar] || 0) + 1;
  return { por, total: rutinas.length };
}

// La hoja reusa `.lugares-fila`, que ya existe para el wizard: punto de color
// con el ícono, nombre, línea de detalle y chevron. No hay componente nuevo,
// hay un componente conocido con un disparador nuevo.
function abrirSelectorLugar() {
  const { por, total } = cuentaPorLugar();
  const lugares = getLugares();
  // Los que tienen rutinas primero, en orden del registro; los vacíos al
  // final. Es la única reordenación que me permito porque cambia cuando creás
  // o borrás rutinas, no entre visitas: si la fila se moviera cada vez, el
  // pulgar —que aprende posiciones, no etiquetas— erraría siempre.
  const ordenados = [...lugares.filter(l => por[l.id]), ...lugares.filter(l => !por[l.id])];

  const fila = (id, punto, nombre, detalle, elegida) => `
    <button class="lugares-fila ${elegida ? 'elegida' : ''}" data-elegir="${id}" role="option" aria-selected="${elegida}">
      ${punto}
      <span class="lugares-texto">
        <span class="lugares-nombre">${nombre}</span>
        <span class="lugares-detalle">${detalle}</span>
      </span>
      ${elegida ? '<i class="ph ph-check lugares-flecha" aria-hidden="true"></i>' : ''}
    </button>`;

  const html = `
    <div role="listbox" aria-label="Lugar">
      ${fila('__TODOS__',
        '<span class="lugares-punto" style="background:var(--color-surface-alt);color:var(--color-text)"><i class="ph ph-squares-four" aria-hidden="true"></i></span>',
        'Todos los lugares', `${total} ${total === 1 ? 'rutina' : 'rutinas'}`, esTodos())}
      ${ordenados.map(l => {
        const n = por[l.id] || 0;
        return fila(l.id,
          `<span class="lugares-punto" style="background:${l.color}"><i class="ph ${l.icono}" aria-hidden="true"></i></span>`,
          l.nombre, n ? `${n} ${n === 1 ? 'rutina' : 'rutinas'}` : 'sin rutinas',
          !esTodos() && _activeLugares[0] === l.id);
      }).join('')}
    </div>`;

  openModal('Lugar', html, { onMount: (body) => {
    body.querySelectorAll('[data-elegir]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.elegir;
        _activeLugares = id === '__TODOS__' ? getLugares().map(l => l.id) : [id];
        store.setFilterLugar(_activeLugares);
        closeModal();
        actualizarTitulo();
        renderTagFilters();
        renderList();
      });
    });
  } });
}

function abrirMasAcciones() {
  const item = (accion, icono, texto, detalle) => `
    <button class="lugares-fila" data-mas="${accion}">
      <span class="lugares-punto" style="background:var(--color-surface-alt);color:var(--color-text)"><i class="ph ${icono}" aria-hidden="true"></i></span>
      <span class="lugares-texto">
        <span class="lugares-nombre">${texto}</span>
        <span class="lugares-detalle">${detalle}</span>
      </span>
      <i class="ph ph-caret-right lugares-flecha" aria-hidden="true"></i>
    </button>`;

  openModal('Más', `
    ${item('generar', 'ph-sparkle', 'Generar rutinas', 'Armar un ciclo nuevo')}
    ${item('plan', 'ph-calendar-plus', 'Planificar meses', 'Asignar rutinas al calendario')}
    ${item('lugares', 'ph-map-pin', 'Lugares', 'Editar equipamiento y lugares')}
    ${item('ejercicios', 'ph-barbell', 'Ejercicios', 'Ver el catálogo')}
  `, { onMount: (body) => {
    body.querySelectorAll('[data-mas]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.mas;
        closeModal();
        if (q === 'generar') openGenerador({ usuario: _currentUser, alTerminar: () => { actualizarTitulo(); renderTagFilters(); renderList(); } });
        if (q === 'plan') openPlanificador({ usuario: _currentUser, alTerminar: () => renderList() });
        if (q === 'lugares') openLugaresSheet({ alTerminar: () => { revalidarFiltro(); actualizarTitulo(); renderTagFilters(); renderList(); } });
        if (q === 'ejercicios') router.navigate('ejercicios');
      });
    });
  } });
}

function actualizarTitulo() {
  const btn = _container?.querySelector('.titulo-lugar');
  if (!btn) return;
  btn.innerHTML = `${tituloLugar()}<i class="ph ph-caret-down" aria-hidden="true"></i>`;
}

export function mountRutinas(container) {
  _container = container;
  _currentUser = store.getActiveUser();
  document.body.setAttribute('data-usuario', _currentUser);
  _activeLugares = store.getFilterLugar();
  revalidarFiltro();
  _searchQuery = '';
  _activeTag = '';

  // El lugar deja de ser una fila de chips y pasa a ser el TÍTULO.
  //
  // Los chips eran una fila de selección múltiple que envolvía a dos líneas y
  // costaba 81px en cada apertura, para un dato que se lee siempre y se cambia
  // dos veces por semana. Y el modelo estaba mal: no entrenás en Casa y Río el
  // mismo día. El lugar no es un filtro que se combina, es el scope de la
  // pantalla — una precondición física, porque una rutina de Río necesita
  // paralelas que en casa no hay.
  //
  // Como título no cuesta nada: entra en los 44px que el header ya gastaba en
  // la palabra "Rutinas", que además repetía lo que la barra de abajo ya dice.
  container.innerHTML = `
    <div class="rutinas-header">
      <h1 class="titulo-lugar-wrap">
        <button class="titulo-lugar" data-action="elegir-lugar" aria-haspopup="dialog">
          ${tituloLugar()}
          <i class="ph ph-caret-down" aria-hidden="true"></i>
        </button>
      </h1>
      <div class="rutinas-header-actions">
        <button class="btn-icon-header" data-action="toggle-search" aria-label="Buscar">
          <i class="ph ph-magnifying-glass" aria-hidden="true"></i>
        </button>
        <button class="btn-icon-header" data-action="new-rutina" aria-label="Nueva rutina">
          <i class="ph ph-plus" aria-hidden="true"></i>
        </button>
        <button class="btn-icon-header" data-action="open-mas" aria-label="Más acciones" aria-haspopup="dialog">
          <i class="ph ph-dots-three" aria-hidden="true"></i>
        </button>
        ${/* El toggle de dos botones ocupaba 155px, el 43% del header, para un
             estado que el color ya comunica: tokens.css redefine --color-accent
             entero según body[data-usuario]. Pero el color solo no alcanza para
             decir CUÁL de los dos sos, y equivocarse acá escribe el
             entrenamiento en el historial del otro. Por eso el botón conserva
             la inicial: el color acompaña, la letra identifica. */''}
        <button class="btn-usuario" data-action="cambiar-usuario"
                aria-label="Usuario: ${_currentUser}. Tocá para cambiar.">${_currentUser[0]}</button>
      </div>
    </div>
    <div class="rutinas-search" id="rutinas-search-wrap">
      <input type="text" class="rutinas-search-input" id="rutinas-search-input"
             placeholder="Buscar rutina..." value="" autocomplete="off">
    </div>
    <div class="rutinas-conteo" id="rutinas-conteo" role="status" aria-live="polite"></div>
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

  container.querySelector('[data-action="elegir-lugar"]').addEventListener('click', abrirSelectorLugar);
  container.querySelector('[data-action="open-mas"]').addEventListener('click', abrirMasAcciones);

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

  // El toggle pasa de dos botones a uno que alterna. Son dos usuarios fijos y
  // no una lista, así que no hay nada que elegir: hay un estado y su opuesto.
  container.querySelector('[data-action="cambiar-usuario"]').addEventListener('click', (e) => {
    _currentUser = _currentUser === 'Lean' ? 'Nat' : 'Lean';
    store.setActiveUser(_currentUser);
    document.body.setAttribute('data-usuario', _currentUser);
    const btn = e.currentTarget;
    btn.textContent = _currentUser[0];
    btn.setAttribute('aria-label', `Usuario: ${_currentUser}. Tocá para cambiar.`);
    // Las etiquetas son de las rutinas del usuario, así que al cambiar de
    // usuario hay que recalcularlas: antes quedaban las del otro en
    // pantalla, y una etiqueta que el nuevo no usa seguía filtrando.
    renderTagFilters();
    renderList();
  });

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

// La lista no tenía ningún `.sort()`: el orden era el de inserción en
// localStorage, que no significa nada para quien mira. Con el seed quedaba
// parecido a la rotación por casualidad, pero una rutina creada a mano caía
// siempre al final, lejos de sus hermanas.
//
// Se ordena por lugar (el orden del registro, el mismo del selector), después
// por foco —press antes que pull, que es como se nombran los días— y por
// último por nombre con colación natural, para que la letra mande y "J" no
// quede entre "A" y "B".
const ORDEN_FOCO = { press: 0, pull: 1, hiit: 2, recovery: 3 };
const colador = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

function ordenar(rutinas) {
  const ordenLugar = new Map(getLugares().map((l, i) => [l.id, i]));
  const pesoLugar = id => (ordenLugar.has(id) ? ordenLugar.get(id) : 999);
  const pesoFoco = f => (f in ORDEN_FOCO ? ORDEN_FOCO[f] : 9);
  return [...rutinas].sort((a, b) =>
    pesoLugar(a.lugar) - pesoLugar(b.lugar) ||
    pesoFoco(a.foco) - pesoFoco(b.foco) ||
    colador.compare(a.nombre || '', b.nombre || '')
  );
}

// Cuenta lo que se está VIENDO, no lo que hay. Contaba sólo por usuario y
// lugar: buscabas "pull", quedaban cuatro filas y el cartel seguía diciendo
// "35 rutinas". Y como vive en un `role="status" aria-live="polite"`, era una
// región en vivo anunciando un número falso.
function renderConteo(visibles, total) {
  const el = document.getElementById('rutinas-conteo');
  if (!el) return;
  const plural = n => `${n} ${n === 1 ? 'rutina' : 'rutinas'}`;
  const filtrando = visibles !== total;
  el.textContent = filtrando
    ? `${plural(visibles)} de ${total} · ${_currentUser}`
    : `${plural(total)} · ${_currentUser}`;
}

function renderList() {
  const listEl = document.getElementById('rutinas-list');
  if (!listEl) return;
  const q = _searchQuery.toLowerCase();
  const delLugar = store.getAll(store.KEYS.rutinas)
    .filter(r => r.usuario === _currentUser && _activeLugares.includes(r.lugar));
  const rutinas = ordenar(delLugar
    .filter(r => !q || r.nombre.toLowerCase().includes(q) || (r.numero || '').toLowerCase().includes(q))
    .filter(r => !_activeTag || (r.etiquetas || []).includes(_activeTag)));
  renderConteo(rutinas.length, delLugar.length);

  if (rutinas.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="ph-light ph-clipboard-text" style="font-size:48px;"></i></div>
        <div class="empty-state-text">No hay rutinas para este filtro</div>
      </div>
    `;
    return;
  }

  // Con un solo lugar elegido, el chapón de lugar en cada fila repetía el
  // título treinta y cinco veces: queda sólo el número. Con "Todos" sí hace
  // falta, y además entra un encabezado por lugar —lo mismo que ya hace Home
  // (home.js:418)— porque si no la primera rutina de Casa queda a dos pantallas
  // y media de scroll, detrás de las quince de Río.
  const todos = esTodos();
  let lugarPrevio = null;
  listEl.innerHTML = rutinas.map(r => {
    const badge = getLugarBadge(r.lugar);
    const isExpanded = expandedRutinas.has(r.id);
    let encabezado = '';
    if (todos && r.lugar !== lugarPrevio) {
      const l = getLugares().find(x => x.id === r.lugar);
      encabezado = `<div class="rutinas-grupo">
        <span class="rutinas-grupo-punto" style="background:${l?.color || 'var(--color-surface-alt)'}"></span>
        ${l?.nombre || r.lugar}
      </div>`;
      lugarPrevio = r.lugar;
    }
    return `
      ${encabezado}
      <div class="rutina-list-item ${isExpanded ? 'expanded' : ''}" data-id="${r.id}">
        <div class="rutina-list-top">
          <div style="flex:1;min-width:0;">
            <div class="rutina-list-header">
              <span class="badge ${badge.cls}" style="${badge.style}">${todos ? `${badge.text} ` : ''}${r.numero}</span>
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
