// Filtro de lugar + buscador para las hojas que eligen una rutina (asignar un
// día, cambiar la rutina de un día).
//
// Antes cada lugar era una píldora: con siete lugares ocupaban varias filas del
// modal, antes de ver una sola rutina. Ahora es lo mismo que en Rutinas: UN
// selector ("Todos" o un lugar, con la cantidad de rutinas de cada uno) al lado
// del buscador.
//
// El buscador respeta el lugar elegido, pero no se queda mudo: si lo que
// escribís existe en otros lugares, la lista dice cuántos y ofrece pasar a
// "Todos". Así nunca se mezclan resultados con un selector que dice otra cosa,
// y tampoco hay que adivinar en qué lugar estaba la rutina.

import { getLugares } from '../../lugares.js';

export const TODOS = '__TODOS__';

const norm = (s) => String(s ?? '').toLowerCase();

export function crearLugarFiltro({ getRutinas, inicial = TODOS, idBuscador = 'lf-search', onChange }) {
  let lugar = inicial;
  let query = '';
  let root = null;

  const lugares = () => getLugares();
  const vigente = () => (lugar === TODOS || lugares().some(l => l.id === lugar)) ? lugar : TODOS;

  function cuentas() {
    const por = {};
    const todas = getRutinas();
    for (const r of todas) por[r.lugar] = (por[r.lugar] || 0) + 1;
    return { por, total: todas.length };
  }

  function etiquetaBoton() {
    const l = lugares().find(x => x.id === vigente());
    if (!l) {
      return `<span class="lugares-punto lf-punto lf-punto-todos"><i class="ph ph-squares-four" aria-hidden="true"></i></span>
              <span class="lf-texto">Todos</span>`;
    }
    return `<span class="lugares-punto lf-punto" style="background:${l.color}"><i class="ph ${l.icono}" aria-hidden="true"></i></span>
            <span class="lf-texto">${l.corto}</span>`;
  }

  function panelHTML() {
    const { por, total } = cuentas();
    const todos = lugares();
    // Los que tienen rutinas primero; los vacíos al final (mismo criterio que Rutinas).
    const ordenados = [...todos.filter(l => por[l.id]), ...todos.filter(l => !por[l.id])];
    const actual = vigente();
    const fila = (id, punto, nombre, detalle) => `
      <button class="lugares-fila ${actual === id ? 'elegida' : ''}" data-lf-elegir="${id}" role="option" aria-selected="${actual === id}">
        ${punto}
        <span class="lugares-texto">
          <span class="lugares-nombre">${nombre}</span>
          <span class="lugares-detalle">${detalle}</span>
        </span>
        ${actual === id ? '<i class="ph ph-check lugares-flecha" aria-hidden="true"></i>' : ''}
      </button>`;
    const cant = (n) => n ? `${n} ${n === 1 ? 'rutina' : 'rutinas'}` : 'sin rutinas';
    return `
      ${fila(TODOS, '<span class="lugares-punto lf-punto-todos"><i class="ph ph-squares-four" aria-hidden="true"></i></span>', 'Todos los lugares', cant(total))}
      ${ordenados.map(l => fila(l.id,
        `<span class="lugares-punto" style="background:${l.color}"><i class="ph ${l.icono}" aria-hidden="true"></i></span>`,
        l.nombre, cant(por[l.id] || 0))).join('')}`;
  }

  function html() {
    return `
      <div class="lf">
        <div class="lf-fila">
          <button type="button" class="lf-btn" id="lf-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Lugar">
            <span class="lf-btn-contenido">${etiquetaBoton()}</span>
            <i class="ph ph-caret-down lf-caret" aria-hidden="true"></i>
          </button>
          <input type="text" class="search-input lf-search" id="${idBuscador}" placeholder="Buscar rutina..." autocomplete="off">
        </div>
        <div class="lf-panel" id="lf-panel" role="listbox" aria-label="Lugar" hidden></div>
      </div>`;
  }

  function abrir(abierto) {
    const panel = root.querySelector('#lf-panel');
    const btn = root.querySelector('#lf-btn');
    if (abierto) panel.innerHTML = panelHTML();
    panel.hidden = !abierto;
    btn.setAttribute('aria-expanded', String(abierto));
    btn.classList.toggle('abierto', abierto);
  }

  function elegir(id) {
    lugar = id;
    root.querySelector('.lf-btn-contenido').innerHTML = etiquetaBoton();
    abrir(false);
    onChange?.();
  }

  function bind(body) {
    root = body;
    root.querySelector('#lf-btn').addEventListener('click', () => {
      abrir(root.querySelector('#lf-panel').hidden);
    });
    root.querySelector('#lf-panel').addEventListener('click', (e) => {
      const b = e.target.closest('[data-lf-elegir]');
      if (b) elegir(b.dataset.lfElegir);
    });
    root.querySelector(`#${idBuscador}`).addEventListener('input', (e) => {
      query = e.target.value;
      onChange?.();
    });
    // La lista se redibuja entera en cada cambio; por eso el "ver en otros
    // lugares" se escucha por delegación y no pegado a un botón concreto.
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-lf-todos]')) elegir(TODOS);
    });
  }

  // Aplica texto + lugar. `enOtros` = coincidencias de texto fuera del lugar elegido.
  function filtrar(rutinas) {
    const q = norm(query).trim();
    const porTexto = rutinas.filter(r => !q || norm(r.nombre).includes(q) || norm(r.numero).includes(q));
    const actual = vigente();
    const visibles = actual === TODOS ? porTexto : porTexto.filter(r => r.lugar === actual);
    return { visibles, enOtros: porTexto.length - visibles.length };
  }

  // Salida hacia "Todos" cuando el lugar elegido se queda corto.
  function pieOtrosLugares(enOtros, hayVisibles) {
    if (vigente() === TODOS || enOtros <= 0) return '';
    if (hayVisibles && !query.trim()) return '';
    return `<button type="button" class="lf-otros" data-lf-todos>
      <i class="ph ph-squares-four" aria-hidden="true"></i>
      ${hayVisibles ? 'Ver' : 'Hay'} ${enOtros} ${enOtros === 1 ? 'resultado' : 'resultados'} en otros lugares
    </button>`;
  }

  return {
    html, bind, filtrar, pieOtrosLugares,
    get lugar() { return vigente(); },
    get query() { return query; },
  };
}
