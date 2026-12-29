import { getCurrentUser, loginWithGoogle, logout, getTransporteFirestore } from '../services/firebase.js';
import { getSyncStatus, downloadAllData, uploadAllData, getUltimoErrorSync } from '../services/sync.js';
import { store } from '../../store.js';
import { getLugares } from '../../lugares.js';
import { openCambiosSheet } from './cambios-ui.js';
import { EJERCICIOS_CATALOGO, GRUPOS_MUSCULARES } from '../../ejercicios-catalogo.js';
import { showToast, showToastAction } from '../components/toast.js';
import { PERSONAS, personaDeCuenta } from '../../persona-datos.js';
import { pasarACuentaPropia } from '../components/persona.js';
import { dejarCuentaPara } from '../services/cuenta.js';
import { getUnidad, setUnidad } from '../../utils/units.js';

export function mountUsuario(container) {
  render(container);
}

// Copiar al portapapeles diciendo la verdad.
//
// El boton no se renombra: cambia el icono de la izquierda por un check
// durante un segundo, dentro del mismo hueco, asi la fila no cambia de alto ni
// empuja lo de abajo. Y el aviso trae el dato que uno necesita para confiar en
// el pegado ("14 rutinas de Lean (CASA)"), porque el export es la via por la
// que entran las rutinas al analisis: un conteo viejo vale menos que nada.
const _timersCheck = new WeakMap();
async function copiar(texto, fila, resumen) {
  const icono = fila?.querySelector('i:first-child');
  try {
    if (!navigator.clipboard) throw new Error('sin portapapeles');
    await navigator.clipboard.writeText(texto);
  } catch (e) {
    console.warn('[Usuario] no se pudo copiar:', e);
    showToast('No se pudo copiar al portapapeles', 'error');
    return false;
  }
  showToast(`Copiado: ${resumen}`);
  if (icono) {
    // El icono original se guarda en el dataset, no en una variable local: si
    // se toca dos veces seguidas, leer `className` en el segundo tap
    // capturaria el check y la fila se quedaria con el check para siempre.
    if (!icono.dataset.iconoBase) icono.dataset.iconoBase = icono.className;
    clearTimeout(_timersCheck.get(icono));
    icono.className = 'ph ph-check';
    _timersCheck.set(icono, setTimeout(() => { icono.className = icono.dataset.iconoBase; }, 1200));
  }
  return true;
}

// Diagnostico de sincronizacion.
//
// Existe porque los errores de sync vivian solo en console.warn, y en un
// telefono no hay consola: la app podia fallar al bajar el historial y seguir
// diciendo "sincronizado". Con esto, mirar que le falta a un dispositivo es
// leer dos lineas en vez de una ronda de preguntas.
//
// El limite de 1 MiB no es decorativo: es el tope duro de un documento de
// Firestore. Pasado eso fallan TODAS las escrituras.
const LIMITE_DOC = 1048576;

// La ultima vez que el calendario de cada usuario se edito EN ESTE
// dispositivo. Es el sello con el que la sincronizacion decide quien gana, asi
// que verlo explica por que un telefono tiene el calendario que tiene.
function sellosCalendario() {
  let sellos = {};
  try { sellos = JSON.parse(localStorage.getItem('gym_day_overrides_ts') || '{}') || {}; } catch {}
  const filas = Object.entries(sellos)
    .map(([u, t]) => `${u} ${new Date(t).toLocaleDateString('es-AR')}`);
  return filas.join(' · ') || 'nunca';
}

function panelDiagnostico() {
  const KEYS = {
    gym_rutinas: 'Rutinas', gym_sesiones: 'Sesiones', gym_day_overrides: 'Calendario',
    gym_ejercicio_progresion: 'Progresión', gym_ejercicios_custom: 'Ejercicios propios',
    gym_lugares: 'Lugares', gym_cambios_rutina: 'Cambios',
  };
  let total = 0;
  const filas = Object.entries(KEYS).map(([k, label]) => {
    const raw = localStorage.getItem(k) || '';
    const bytes = raw.length;
    total += bytes;
    let n = 0;
    try { const v = JSON.parse(raw || 'null'); n = Array.isArray(v) ? v.length : (v ? Object.keys(v).length : 0); } catch {}
    return `<div class="diag-fila"><span>${label}</span><span>${n}</span><span>${(bytes/1024).toFixed(0)} KB</span></div>`;
  }).join('');

  const pct = Math.round(total / LIMITE_DOC * 100);

  return `
    <details class="diag">
      <summary>Diagnóstico de sincronización</summary>
      ${/* El error y el conteo de sesiones ya no van acá: los muestra la
           tarjeta de estado, arriba, sin tener que desplegar nada. Repetirlos
           hacia que el panel pareciera el lugar donde estaba la informacion,
           cuando es el lugar donde esta el detalle. */''}
      <div class="diag-fila diag-head"><span>Bloque</span><span>items</span><span>peso</span></div>
      ${filas}
      <div class="diag-fila diag-total ${pct >= 80 ? 'diag-alerta' : ''}">
        <span>Total</span><span>${pct}% de 1 MiB</span><span>${(total/1024).toFixed(0)} KB</span>
      </div>
      <div class="diag-nota">Calendario editado acá: ${sellosCalendario()}</div>
      <div class="diag-nota">Conexión a Firestore: ${getTransporteFirestore()}</div>
    </details>`;
}

// 'error' faltaba acá, y el `||` del render lo hacía caer en "Sin conexión".
// O sea que un teléfono con WiFi al que le fallaba la bajada decía que no
// tenía internet, y mandaba a revisar la red en vez del error real. El mismo
// vicio que veníamos arreglando: la pantalla informando otra cosa que la que
// pasó.
const statusLabels = {
  synced: 'Sincronizado',
  syncing: 'Sincronizando...',
  pending: 'Cambios pendientes',
  offline: 'Sin conexión',
  error: 'Falló la sincronización',
};
const statusColors = {
  synced: '#4ade80',
  syncing: 'var(--color-accent)',
  pending: 'var(--color-accent)',
  offline: 'var(--color-danger)',
  error: 'var(--color-danger)',
};

// Sólo mientras la cuenta sea la compartida de antes. Cuando cada uno tiene la
// suya, esto no aparece más. La compartida queda para Lean y Nat pasa a la suya.
function seccionPersona(user) {
  if (personaDeCuenta()) return '';
  const activo = store.getActiveUser();
  return `
      <div class="ajustes-titulo">Una cuenta para cada uno</div>
      <div class="ajustes-lista">
        <div class="ajustes-fila fila-compuesta">
          <i class="ph ph-device-mobile" aria-hidden="true"></i>
          <span class="etiqueta">Este teléfono es de</span>
          <select id="sel-persona" class="ajustes-valor" aria-label="De quién es este teléfono">
            ${PERSONAS.map(p => `<option${p === activo ? ' selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        ${user && activo === 'Nat' ? `
        <button class="ajustes-fila" id="btn-cuenta-propia">
          <i class="ph ph-user-switch" aria-hidden="true"></i>
          <span class="etiqueta">Pasar a mi cuenta de Google</span>
          <i class="ph ph-caret-right ir" aria-hidden="true"></i>
        </button>` : ''}
        ${user && activo === 'Lean' ? `
        <button class="ajustes-fila" id="btn-cuenta-queda">
          <i class="ph ph-user-check" aria-hidden="true"></i>
          <span class="etiqueta">Dejar esta cuenta sólo para Lean</span>
          <i class="ph ph-caret-right ir" aria-hidden="true"></i>
        </button>` : ''}
      </div>`;
}

function bindPersona(container, user) {
  container.querySelector('#sel-persona')?.addEventListener('change', (e) => {
    store.setActiveUser(e.target.value);
    document.body.setAttribute('data-usuario', e.target.value);
    render(container);
  });
  container.querySelector('#btn-cuenta-propia')?.addEventListener('click', () => pasarACuentaPropia(store.getActiveUser()));
  container.querySelector('#btn-cuenta-queda')?.addEventListener('click', async (e) => {
    const p = store.getActiveUser();
    const otra = PERSONAS.find(x => x !== p);
    if (!confirm(`Esta cuenta va a mostrar sólo lo de ${p}. Lo de ${otra} deja de verse acá, pero no se borra de la nube.\n\nConviene hacerlo cuando ${otra} ya entró con su propia cuenta. ¿Seguir?`)) return;
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      await dejarCuentaPara(user, p);
      render(container);
      showToast(`Listo: esta cuenta es de ${p}`);
    } catch (err) {
      console.warn('[Usuario] separar:', err);
      btn.disabled = false;
      showToast('No se pudo. No se cambió nada', 'error');
    }
  });
}

// La tarjeta se arma aparte del resto de la pantalla porque "Forzar
// sincronización" la refresca sola. Antes volvía a dibujar la vista entera:
// cerraba el diagnóstico que estabas mirando, devolvía el selector de lugar a
// Casa y tiraba el foco al principio. Lo único que cambia después de
// sincronizar es esta tarjeta y los números del panel.
function tarjetaEstado(user) {
  const status = getSyncStatus();
  const err = getUltimoErrorSync();

  const activo = store.getActiveUser();
  const sesionesCount = store.getAll(store.KEYS.sesiones).filter(s => s.usuario === activo).length;

  const photo = user.photoURL
    ? `<img src="${user.photoURL}" referrerpolicy="no-referrer" alt="">`
    : `<span class="avatar-vacio"><i class="ph ph-user" style="font-size:14px;" aria-hidden="true"></i></span>`;

  return `
      <div class="estado-card ${err ? 'con-error' : ''}">
        <div class="estado-titular" role="status">
          <span class="estado-punto" style="background:${statusColors[status] || statusColors.error};"></span>
          ${statusLabels[status] || 'Estado desconocido: ' + status}
        </div>

        ${err ? `<div class="estado-motivo">
          ${err.detalle}<br><span class="cuando">${new Date(err.cuando).toLocaleString('es-AR')}</span>
        </div>` : ''}

        <div class="estado-cuenta">
          ${photo}
          <span class="texto">${user.displayName || ''}${user.email ? ' · ' + user.email : ''}</span>
        </div>

        <div class="estado-pie">
          <span>${activo} · ${sesionesCount} sesiones</span>
          <span id="app-version">…</span>
        </div>

        <button class="estado-accion" id="btn-force-sync">
          <i class="ph ph-arrows-clockwise" aria-hidden="true"></i> Forzar sincronización
        </button>
      </div>`;
}

function refrescarEstado(container) {
  const user = getCurrentUser();
  const card = container.querySelector('.estado-card');
  if (!user || !card) { render(container); return; }
  card.outerHTML = tarjetaEstado(user);

  // El panel también trae números que cambian, pero rehacerlo cerraría el
  // <details> que esté abierto. Se conserva el estado a mano.
  const panel = container.querySelector('.diag');
  if (panel) {
    const abierto = panel.open;
    panel.outerHTML = panelDiagnostico();
    const nuevo = container.querySelector('.diag');
    if (nuevo) nuevo.open = abierto;
  }

  showAppVersion(container);
  bindEstado(container);
}

function bindEstado(container) {
  container.querySelector('#btn-force-sync')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    // `disabled` sobre el elemento enfocado tira el cursor del lector de
    // pantalla al principio de la página. Una guarda y `aria-busy` frenan el
    // doble tap igual, sin perder el foco.
    if (btn.dataset.ocupado) return;
    btn.dataset.ocupado = '1';
    btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = '<i class="ph ph-arrows-clockwise ph-spin" aria-hidden="true"></i> Sincronizando…';
    try {
      const ok = await downloadAllData();
      if (ok) await uploadAllData();
      btn.innerHTML = `<i class="ph ph-check" aria-hidden="true"></i> ${ok ? 'Listo' : 'Sin datos remotos'}`;
      setTimeout(() => refrescarEstado(container), 800);
    } catch (err) {
      console.warn('[Usuario] sync failed:', err);
      btn.innerHTML = '<i class="ph ph-warning" aria-hidden="true"></i> Error';
      setTimeout(() => refrescarEstado(container), 1500);
    }
  });
}

function render(container) {
  const user = getCurrentUser();
  const status = getSyncStatus();

  const activo = store.getActiveUser();
  const sesionesCount = store.getAll(store.KEYS.sesiones).filter(s => s.usuario === activo).length;

  if (user) {
    container.innerHTML = `
      <div class="rutinas-header">
        <h1 class="vista-titulo">Usuario</h1>
      </div>

      ${/* Estado, cuenta, numeros y remedio en UNA tarjeta: las cuatro cosas
           contestan la misma pregunta, "¿este dispositivo esta al dia?", y
           antes eran tres recuadros afirmando tres temas distintos. */''}
      ${tarjetaEstado(user)}

      ${seccionPersona(user)}

      ${panelDiagnostico()}

      <div class="ajustes-titulo">Herramientas</div>
      <div class="ajustes-lista">
        <div class="ajustes-fila fila-compuesta">
          <i class="ph ph-scales" aria-hidden="true"></i>
          <span class="etiqueta">Unidad de peso</span>
          <select id="sel-unidad-peso" class="ajustes-valor" aria-label="Unidad de peso">
            <option value="kg"${getUnidad() === 'kg' ? ' selected' : ''}>kg</option>
            <option value="lb"${getUnidad() === 'lb' ? ' selected' : ''}>lb</option>
          </select>
        </div>
        <button class="ajustes-fila" id="btn-catalogo">
          <i class="ph ph-barbell" aria-hidden="true"></i>
          <span class="etiqueta">Catálogo de ejercicios</span>
          <i class="ph ph-caret-right ir" aria-hidden="true"></i>
        </button>

        <button class="ajustes-fila" id="btn-cambios" aria-haspopup="dialog">
          <i class="ph ph-clock-counter-clockwise" aria-hidden="true"></i>
          <span class="etiqueta">Cambios en las rutinas</span>
          <i class="ph ph-caret-right ir" aria-hidden="true"></i>
        </button>

        ${/* El filtro de lugar deja de ser un control pegado al boton y pasa a
             ser el valor de la fila: se usa poco y Casa ya es el de casi
             siempre, asi que alcanza con verlo. */''}
        <div class="ajustes-fila fila-compuesta">
          <i class="ph ph-copy" aria-hidden="true"></i>
          <button class="etiqueta" id="btn-copy-rutinas">Copiar rutinas</button>
          <select id="sel-lugar-rutinas" class="ajustes-valor" aria-label="Lugar de las rutinas a copiar">
            <option value="">Todas</option>
            ${getLugares().map(l => `
            <option value="${l.id}"${l.id === 'CASA' ? ' selected' : ''}>${l.corto}</option>`).join('')}
          </select>
        </div>

        <button class="ajustes-fila" id="btn-copy-sesiones">
          <i class="ph ph-clipboard-text" aria-hidden="true"></i>
          <span class="etiqueta">Copiar sesiones</span>
          <span class="ajustes-valor" style="pointer-events:none;">últimas 12</span>
        </button>
      </div>

      <div class="ajustes-pie">
        <button class="ajustes-link" id="btn-logout">Cerrar sesión</button>
      </div>

      ${/* Lejos de todo y sin relleno: el peligro real no era que no se
           distinguiera, era estar a 8px de "Cerrar sesion" y del mismo
           tamano. */''}
      <div class="ajustes-peligro">
        <button id="btn-reset-app" aria-describedby="reset-aclaracion">Borrar los datos de este teléfono</button>
        <div class="aclaracion" id="reset-aclaracion">Se vuelven a bajar de Google al entrar de nuevo, si la última sincronización salió bien</div>
      </div>
    `;

    container.querySelector('#sel-unidad-peso')?.addEventListener('change', (e) => {
      setUnidad(e.target.value);
      showToast(e.target.value === 'lb' ? 'Pesos en lb (se guardan en kg)' : 'Pesos en kg');
    });

    container.querySelector('#btn-copy-rutinas')?.addEventListener('click', async (e) => {
      const fila = e.currentTarget.closest('.ajustes-fila');
      const lugar = container.querySelector('#sel-lugar-rutinas')?.value || null;
      if (!window.exportRutinas) { showToast('exportRutinas no está disponible', 'error'); return; }
      const texto = window.exportRutinas(null, lugar || undefined);
      const usuario = store.getActiveUser();
      const n = store.getAll(store.KEYS.rutinas)
        .filter(r => r.usuario === usuario && (!lugar || r.lugar === lugar)).length;
      const donde = lugar ? ` (${lugar})` : '';
      await copiar(texto, fila, `${n} ${n === 1 ? 'rutina' : 'rutinas'} de ${usuario}${donde}`);
    });

    container.querySelector('#btn-cambios')?.addEventListener('click', () => openCambiosSheet());

    container.querySelector('#btn-copy-sesiones')?.addEventListener('click', async (e) => {
      const fila = e.currentTarget;
      if (!window.exportSesiones) { showToast('exportSesiones no está disponible', 'error'); return; }
      const texto = window.exportSesiones(12);
      const usuario = store.getActiveUser();
      const n = store.getAll(store.KEYS.sesiones).filter(s => s.usuario === usuario).length;
      await copiar(texto, fila, `${Math.min(n, 12)} sesiones de ${usuario}`);
    });

    showAppVersion(container);
    bindPersona(container, user);

    container.querySelector('#btn-catalogo')?.addEventListener('click', () => openCatalogo());

    container.querySelector('#btn-reset-app').addEventListener('click', () => resetApp());

    // Salir no se pregunta: es barato de deshacer y preguntar cada vez
    // volvería insoportable una acción inofensiva. Pero tampoco es nada —
    // al salir los datos quedan solo en este
    // teléfono. Lo que corresponde para algo reversible es deshacer.
    container.querySelector('#btn-logout').addEventListener('click', async () => {
      await logout();
      render(container);
      showToastAction('Sesión cerrada', 'Volver a entrar', async () => {
        try { await loginWithGoogle(); render(container); }
        catch (e) { console.error('Login failed', e); showToast('No se pudo entrar', 'error'); }
      });
    });

    bindEstado(container);
  } else {
    container.innerHTML = `
      <div class="rutinas-header">
        <h1 class="vista-titulo">Usuario</h1>
      </div>

      <div class="estado-card">
        <div class="estado-titular">
          <span class="estado-punto" style="background:var(--color-text-muted);"></span>
          Sin conexión
        </div>
        <div class="estado-cuenta">
          <span class="texto">Los datos se guardan solo en este dispositivo</span>
        </div>
        <div class="estado-pie">
          <span>${activo} · ${sesionesCount} sesiones</span>
          <span id="app-version">…</span>
        </div>
        <button class="estado-accion" id="btn-login" style="background:var(--color-accent);border-color:var(--color-accent);color:#1A1A1A;font-weight:var(--fw-semibold);">
          <i class="ph ph-google-logo" aria-hidden="true"></i> Conectar con Google
        </button>
      </div>

      ${seccionPersona(user)}

      ${panelDiagnostico()}

      <div class="ajustes-titulo">Herramientas</div>
      <div class="ajustes-lista">
        <div class="ajustes-fila fila-compuesta">
          <i class="ph ph-scales" aria-hidden="true"></i>
          <span class="etiqueta">Unidad de peso</span>
          <select id="sel-unidad-peso" class="ajustes-valor" aria-label="Unidad de peso">
            <option value="kg"${getUnidad() === 'kg' ? ' selected' : ''}>kg</option>
            <option value="lb"${getUnidad() === 'lb' ? ' selected' : ''}>lb</option>
          </select>
        </div>
        <button class="ajustes-fila" id="btn-catalogo">
          <i class="ph ph-barbell" aria-hidden="true"></i>
          <span class="etiqueta">Catálogo de ejercicios</span>
          <i class="ph ph-caret-right ir" aria-hidden="true"></i>
        </button>
        <button class="ajustes-fila" id="btn-cambios">
          <i class="ph ph-clock-counter-clockwise" aria-hidden="true"></i>
          <span class="etiqueta">Cambios en las rutinas</span>
          <i class="ph ph-caret-right ir" aria-hidden="true"></i>
        </button>
      </div>

      <div class="ajustes-peligro">
        <button id="btn-reset-app" aria-describedby="reset-aclaracion">Borrar los datos de este teléfono</button>
        <div class="aclaracion" id="reset-aclaracion">Se vuelven a bajar de Google al entrar de nuevo, si la última sincronización salió bien</div>
      </div>
    `;

    showAppVersion(container);
    bindPersona(container, user);

    container.querySelector('#sel-unidad-peso')?.addEventListener('change', (e) => {
      setUnidad(e.target.value);
      showToast(e.target.value === 'lb' ? 'Pesos en lb (se guardan en kg)' : 'Pesos en kg');
    });
    container.querySelector('#btn-catalogo')?.addEventListener('click', () => openCatalogo());
    container.querySelector('#btn-cambios')?.addEventListener('click', () => openCambiosSheet());
    container.querySelector('#btn-reset-app').addEventListener('click', () => resetApp());

    container.querySelector('#btn-login').addEventListener('click', async () => {
      try {
        await loginWithGoogle();
        render(container);
      } catch (e) {
        console.error('Login failed', e);
      }
    });
  }
}

// Ask the active service worker which build is actually serving this page.
// Without this there's no way to tell whether a device picked up a deploy.
function showAppVersion(container) {
  const el = container.querySelector('#app-version');
  if (!el) return;
  const sw = navigator.serviceWorker?.controller;
  if (!sw) { el.textContent = 'sin service worker'; return; }
  try {
    const ch = new MessageChannel();
    const timer = setTimeout(() => { el.textContent = '—'; }, 1500);
    ch.port1.onmessage = (e) => {
      clearTimeout(timer);
      el.textContent = String(e.data || '—').replace('trainer2-', '');
    };
    sw.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
  } catch { el.textContent = '—'; }
}

function openCatalogo() {
  const grouped = {};
  for (const g of GRUPOS_MUSCULARES) grouped[g] = [];
  for (const e of EJERCICIOS_CATALOGO) {
    const g = grouped[e.grupo] ? e.grupo : 'Otros';
    if (!grouped[g]) grouped[g] = [];
    grouped[g].push(e);
  }

  let sections = '';
  for (const [grupo, ejercicios] of Object.entries(grouped)) {
    if (!ejercicios.length) continue;
    const rows = ejercicios.map(e => `
      <div style="padding:12px 0;border-bottom:1px solid #333;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;">
          <strong style="font-size:15px;">${e.nombre}</strong>
          <span style="font-size:11px;color:#999;white-space:nowrap;margin-left:8px;">${e.tipo === 'funcional' ? 'Funcional' : 'Máquina'}${e.usaPeso ? ' · Peso' : ''}</span>
        </div>
        <div style="font-size:12px;color:#FFCD00;margin-top:2px;">${e.musculos || ''}</div>
        <div style="font-size:13px;color:#ccc;margin-top:4px;line-height:1.4;">${e.descripcion || ''}</div>
      </div>`).join('');
    sections += `
      <div style="margin-bottom:24px;">
        <h2 style="font-size:18px;color:#FFCD00;border-bottom:2px solid #FFCD00;padding-bottom:6px;margin-bottom:8px;">${grupo} (${ejercicios.length})</h2>
        ${rows}
      </div>`;
  }

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Catálogo de Ejercicios</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{background:#1A1A1A;color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:16px;max-width:600px;margin:0 auto}
h1{font-size:22px;margin-bottom:4px}
.count{font-size:13px;color:#999;margin-bottom:20px}</style></head>
<body>
<h1>Catálogo de Ejercicios</h1>
<div class="count">${EJERCICIOS_CATALOGO.length} ejercicios</div>
${sections}
</body></html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
}

async function resetApp() {
  // El mensaje viejo prometía de más: decía que los datos se recuperan de
  // Google, y eso solo es cierto si la última subida salió bien. Esta misma
  // pantalla puede estar diciendo "Falló la sincronización" tres filas más
  // arriba. La protección que importa no es un gate de tipeo: es que el
  // diálogo sepa en qué estado está el teléfono.
  const status = getSyncStatus();
  const enRiesgo = status === 'pending' || status === 'error' || status === 'offline';
  const aviso = enRiesgo
    ? 'OJO: este teléfono tiene cambios SIN sincronizar. Si borrás los datos ahora, esos cambios se pierden.\n\n¿Borrar igual?'
    : 'Esto borra todos los datos de este teléfono y recarga la app desde cero. Las rutinas y el historial se vuelven a bajar de Google al entrar de nuevo. ¿Continuar?';
  if (!confirm(aviso)) return;
  try {
    const regs = await navigator.serviceWorker?.getRegistrations() || [];
    await Promise.all(regs.map(r => r.unregister()));
    const keys = await caches.keys();
    await Promise.all(keys.map(k => caches.delete(k)));
  } catch {}
  localStorage.clear();
  window.location.replace(window.location.pathname);
}
