import { getCurrentUser, loginWithGoogle, logout, getTransporteFirestore } from '../services/firebase.js';
import { getSyncStatus, downloadAllData, uploadAllData, getUltimoErrorSync } from '../services/sync.js';
import { store } from '../../store.js';
import { getLugares } from '../../lugares.js';
import { openCambiosSheet } from './cambios-ui.js';
import { EJERCICIOS_CATALOGO, GRUPOS_MUSCULARES } from '../../ejercicios-catalogo.js';

export function mountUsuario(container) {
  render(container);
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
  const err = getUltimoErrorSync();
  const ses = (() => { try { return JSON.parse(localStorage.getItem('gym_sesiones') || '[]'); } catch { return []; } })();
  const porUsuario = ses.reduce((a, x) => { a[x.usuario] = (a[x.usuario] || 0) + 1; return a; }, {});

  return `
    <details class="diag">
      <summary>Diagnóstico de sincronización</summary>
      ${err ? `<div class="diag-error">
        <strong>Último error</strong> · ${new Date(err.cuando).toLocaleString('es-AR')}<br>${err.detalle}
      </div>` : '<div class="diag-ok">Sin errores registrados</div>'}
      <div class="diag-fila diag-head"><span>Bloque</span><span>items</span><span>peso</span></div>
      ${filas}
      <div class="diag-fila diag-total ${pct >= 80 ? 'diag-alerta' : ''}">
        <span>Total</span><span>${pct}% de 1 MiB</span><span>${(total/1024).toFixed(0)} KB</span>
      </div>
      <div class="diag-nota">Sesiones por usuario: ${Object.entries(porUsuario).map(([u, n]) => u + ' ' + n).join(' · ') || 'ninguna'}</div>
      <div class="diag-nota">Calendario editado acá: ${sellosCalendario()}</div>
      <div class="diag-nota">Conexión a Firestore: ${getTransporteFirestore()}</div>
    </details>`;
}

function render(container) {
  const user = getCurrentUser();
  const status = getSyncStatus();

  // 'error' faltaba acá, y el `||` de abajo lo hacía caer en "Sin conexión".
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
  const err = getUltimoErrorSync();

  const sesiones = store.getAll(store.KEYS.sesiones);
  const sesionesCount = Array.isArray(sesiones) ? sesiones.length : 0;
  const leanCount = sesiones.filter(s => s.usuario === 'Lean').length;
  const natCount = sesiones.filter(s => s.usuario === 'Nat').length;

  if (user) {
    const photo = user.photoURL
      ? `<img src="${user.photoURL}" referrerpolicy="no-referrer" class="usuario-avatar">`
      : `<div class="usuario-avatar-placeholder"><i class="ph ph-user" style="font-size:32px;"></i></div>`;

    container.innerHTML = `
      <div class="rutinas-header" style="margin-bottom:var(--space-lg);">
        <h1 style="font-size:var(--text-xl);font-weight:var(--fw-bold);">Usuario</h1>
      </div>

      <div class="usuario-card">
        ${photo}
        <div class="usuario-info">
          <div class="usuario-name">${user.displayName || ''}</div>
          <div class="usuario-email">${user.email || ''}</div>
        </div>
      </div>

      <div class="usuario-status">
        <span class="usuario-status-dot" style="background:${statusColors[status] || statusColors.error};"></span>
        <span>${statusLabels[status] || 'Estado desconocido: ' + status}</span>
      </div>
      ${/* El motivo a la vista cuando falla, no adentro del panel plegado: si
           hay que abrir un <details> para enterarse de por qué no sincronizó,
           el teléfono de al lado sigue mostrando el calendario en rojo sin que
           nadie sepa la causa. */''}
      ${err ? `<div class="diag-error" style="margin-top:var(--space-sm);">
        ${err.detalle}<br><span style="opacity:0.7;">${new Date(err.cuando).toLocaleString('es-AR')}</span>
      </div>` : ''}

      <div style="margin-top:var(--space-md);padding:var(--space-md);background:var(--color-surface-alt);border-radius:var(--radius-md);font-size:var(--text-sm);color:var(--color-text-muted);">
        Sesiones locales: <strong style="color:var(--color-text);">${sesionesCount}</strong>
        <span style="opacity:0.7;"> · Lean ${leanCount} · Nat ${natCount}</span>
        <div style="margin-top:6px;opacity:0.7;">Versión: <span id="app-version">…</span></div>
      </div>

      <div style="display:flex;gap:var(--space-sm);margin-top:var(--space-md);">
        <div style="flex:1;display:flex;gap:4px;">
          <button class="btn btn-secondary" id="btn-copy-rutinas" style="flex:1;border-top-right-radius:0;border-bottom-right-radius:0;">
            <i class="ph ph-copy" style="font-size:16px;margin-right:var(--space-xs);"></i> Copiar rutinas
          </button>
          <select id="sel-lugar-rutinas" class="btn btn-secondary" style="width:auto;padding:0 var(--space-xs);border-top-left-radius:0;border-bottom-left-radius:0;appearance:auto;">
            <option value="">Todas</option>
            ${getLugares().map(l => `
            <option value="${l.id}"${l.id === 'CASA' ? ' selected' : ''}>${l.corto}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-secondary" id="btn-copy-sesiones" style="flex:1;">
          <i class="ph ph-clipboard-text" style="font-size:16px;margin-right:var(--space-xs);"></i> Copiar sesiones
        </button>
      </div>

      <button class="btn btn-secondary" id="btn-catalogo" style="width:100%;margin-top:var(--space-sm);">
        <i class="ph ph-barbell" style="font-size:16px;margin-right:var(--space-xs);"></i> Ver catálogo de ejercicios
      </button>

      ${panelDiagnostico()}

      <button class="btn btn-secondary" id="btn-cambios" style="width:100%;margin-top:var(--space-sm);">
        <i class="ph ph-clock-counter-clockwise" style="font-size:16px;margin-right:var(--space-xs);"></i> Cambios en las rutinas
      </button>

      <button class="btn btn-secondary" id="btn-force-sync" style="width:100%;margin-top:var(--space-sm);">
        <i class="ph ph-arrows-clockwise" style="font-size:16px;margin-right:var(--space-xs);"></i> Forzar sincronización
      </button>

      <button class="btn btn-secondary" id="btn-reset-app" style="width:100%;margin-top:var(--space-sm);color:var(--color-danger);">
        <i class="ph ph-trash" style="font-size:16px;margin-right:var(--space-xs);"></i> Resetear app
      </button>

      <button class="btn btn-secondary" id="btn-logout" style="width:100%;margin-top:var(--space-sm);">
        <i class="ph ph-sign-out" style="font-size:16px;margin-right:var(--space-xs);"></i> Cerrar sesión
      </button>
    `;

    container.querySelector('#btn-copy-rutinas')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const lugar = container.querySelector('#sel-lugar-rutinas')?.value || null;
      const text = window.exportRutinas ? window.exportRutinas(null, lugar || undefined) : 'exportRutinas no disponible';
      btn.innerHTML = '<i class="ph ph-check" style="font-size:16px;margin-right:var(--space-xs);"></i> Copiado';
      setTimeout(() => { btn.innerHTML = '<i class="ph ph-copy" style="font-size:16px;margin-right:var(--space-xs);"></i> Copiar rutinas'; }, 1500);
    });

    container.querySelector('#btn-cambios')?.addEventListener('click', () => openCambiosSheet());

    container.querySelector('#btn-copy-sesiones')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const text = window.exportSesiones ? window.exportSesiones(12) : 'exportSesiones no disponible';
      btn.innerHTML = '<i class="ph ph-check" style="font-size:16px;margin-right:var(--space-xs);"></i> Copiado';
      setTimeout(() => { btn.innerHTML = '<i class="ph ph-clipboard-text" style="font-size:16px;margin-right:var(--space-xs);"></i> Copiar sesiones'; }, 1500);
    });

    showAppVersion(container);

    container.querySelector('#btn-catalogo')?.addEventListener('click', () => openCatalogo());

    container.querySelector('#btn-reset-app').addEventListener('click', () => resetApp());

    container.querySelector('#btn-logout').addEventListener('click', async () => {
      await logout();
      render(container);
    });

    container.querySelector('#btn-force-sync').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML = '<i class="ph ph-arrows-clockwise ph-spin" style="font-size:16px;margin-right:var(--space-xs);"></i> Sincronizando...';
      try {
        const ok = await downloadAllData();
        if (ok) await uploadAllData();
        btn.innerHTML = `<i class="ph ph-check" style="font-size:16px;margin-right:var(--space-xs);"></i> ${ok ? 'Listo' : 'Sin datos remotos'}`;
        setTimeout(() => render(container), 800);
      } catch (err) {
        console.warn('[Usuario] sync failed:', err);
        btn.innerHTML = '<i class="ph ph-warning" style="font-size:16px;margin-right:var(--space-xs);"></i> Error';
        setTimeout(() => render(container), 1500);
      }
    });
  } else {
    container.innerHTML = `
      <div class="rutinas-header" style="margin-bottom:var(--space-lg);">
        <h1 style="font-size:var(--text-xl);font-weight:var(--fw-bold);">Usuario</h1>
      </div>

      <div class="usuario-card usuario-card-offline">
        <div class="usuario-avatar-placeholder"><i class="ph ph-user" style="font-size:32px;color:var(--color-text-muted);"></i></div>
        <div class="usuario-info">
          <div class="usuario-name">Sin conexión</div>
          <div class="usuario-email">Los datos se guardan solo en este dispositivo</div>
        </div>
      </div>

      <button class="btn btn-primary" id="btn-login" style="width:100%;margin-top:var(--space-lg);">
        <i class="ph ph-google-logo" style="font-size:16px;margin-right:var(--space-xs);"></i> Conectar con Google
      </button>

      <button class="btn btn-secondary" id="btn-catalogo" style="width:100%;margin-top:var(--space-sm);">
        <i class="ph ph-barbell" style="font-size:16px;margin-right:var(--space-xs);"></i> Ver catálogo de ejercicios
      </button>

      ${panelDiagnostico()}

      <button class="btn btn-secondary" id="btn-cambios" style="width:100%;margin-top:var(--space-sm);">
        <i class="ph ph-clock-counter-clockwise" style="font-size:16px;margin-right:var(--space-xs);"></i> Cambios en las rutinas
      </button>

      <button class="btn btn-secondary" id="btn-reset-app" style="width:100%;margin-top:var(--space-sm);color:var(--color-danger);">
        <i class="ph ph-trash" style="font-size:16px;margin-right:var(--space-xs);"></i> Resetear app
      </button>
    `;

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
  if (!confirm('Esto borra todos los datos locales y recarga la app desde cero. Los datos se recuperan de Google al volver a entrar. ¿Continuar?')) return;
  try {
    const regs = await navigator.serviceWorker?.getRegistrations() || [];
    await Promise.all(regs.map(r => r.unregister()));
    const keys = await caches.keys();
    await Promise.all(keys.map(k => caches.delete(k)));
  } catch {}
  localStorage.clear();
  window.location.replace(window.location.pathname);
}
