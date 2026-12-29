import { router } from './router.js';
import { renderNav, updateNavActive } from './js/components/nav.js';
import { initViewportVars } from './js/components/viewport.js';
import { mountHome } from './js/views/home.js';
import { mountRutinas } from './js/views/rutinas.js';
import { mountWorkout, hasActiveWorkout, saveActiveWorkout } from './js/views/workout.js';
import { mountEjercicios } from './js/views/ejercicios.js';
import { mountHistorial } from './js/views/historial.js';
import { mountProgreso } from './js/views/progreso.js';
import { mountRutinaEdit } from './js/views/rutina-edit.js';
import { mountUsuario } from './js/views/usuario.js';
import { seedV2 } from './seed.js';
import { initFirebase, loginWithGoogle, logout, onAuth, getCurrentUser } from './js/services/firebase.js';
import { uploadAllData, downloadAllData, startRealtimeSync, stopRealtimeSync, clearSyncState, getSyncStatus, onSyncStatusChange, setOnResumeCallback, setSuppressSync, habilitarSync, subirPendientes } from './js/services/sync.js';

import { prepararCuenta } from './js/services/cuenta.js';
import { closeModal } from './js/components/modal.js';
import { pedirPersona } from './js/components/persona.js';

let _appBooted = false;

async function bootApp() {
  initViewportVars();   // antes de montar vistas: el CSS de los modales lo usa
  const { store } = await import('./store.js');
  document.body.setAttribute('data-usuario', store.getActiveUser());

  router.register('', mountHome);
  router.register('rutinas', mountRutinas);
  router.register('workout', mountWorkout);
  router.register('rutina-edit', mountRutinaEdit);
  router.register('ejercicios', mountEjercicios);
  router.register('historial', mountHistorial);
  router.register('progreso', mountProgreso);
  router.register('usuario', mountUsuario);

  const navEl = document.getElementById('nav');
  renderNav(navEl);

  const viewContainer = document.getElementById('view-container');
  const avatarMenuEl = document.getElementById('avatar-menu');
  router.init(viewContainer, (route) => {
    updateNavActive(route);
    const hideChrome = route === 'workout' || route === 'rutina-edit';
    navEl.classList.toggle('hidden', hideChrome);
    // Avatar menu hidden — login moved to Usuario tab
    if (avatarMenuEl) avatarMenuEl.classList.add('hidden');
  });

  // Mount avatar menu
  mountAvatarMenu();

  // iOS PWA: force repaint + SW update check when returning from background
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      requestAnimationFrame(() => {
        document.body.style.opacity = '0.99';
        requestAnimationFrame(() => { document.body.style.opacity = ''; });
      });
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then(reg => {
          if (reg) reg.update().catch(() => {});
        });
      }
    }
  });

  if ('serviceWorker' in navigator) {
    let refreshing = false;
    let waitingSW = null;
    const safeToUpdate = () => {
      try { return !(hasActiveWorkout && hasActiveWorkout()); } catch { return true; }
    };

    // A new SW is NEVER activated during a workout. Activating it swaps the
    // cache and takes control of the running page (controllerchange), which is
    // what used to reset a live session. We hold it until the workout ends.
    const activateUpdate = () => {
      if (!waitingSW) { refreshing = true; window.location.reload(); return; }
      const sw = waitingSW;
      waitingSW = null;
      sw.postMessage({ type: 'SKIP_WAITING' }); // → controllerchange → reload
    };

    // Used by the toast and by the workout's pause dialog.
    const applyUpdateNow = () => {
      try { saveActiveWorkout(); } catch {}
      activateUpdate();
    };
    window.__applyAppUpdate = applyUpdateNow;

    const onUpdateReady = (sw) => {
      waitingSW = sw;
      if (safeToUpdate()) { activateUpdate(); return; }
      // Mid-workout: hold the update and let the user opt in.
      window.__swUpdatePending = true;
      import('./js/components/toast.js')
        .then(({ showToastAction }) => showToastAction(
          'Nueva versión disponible', 'Actualizar', applyUpdateNow, 8000))
        .catch(() => {});
    };

    // We only ever activate deliberately, so taking control always means reload.
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    // Apply a held update once the workout is over.
    setInterval(() => {
      if (waitingSW && !refreshing && safeToUpdate()) activateUpdate();
    }, 5000);

    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(reg => {
        reg.update().catch(() => {});
        if (reg.waiting) onUpdateReady(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const newSW = reg.installing;
          if (!newSW) return;
          newSW.addEventListener('statechange', () => {
            if (newSW.state === 'installed' && navigator.serviceWorker.controller) {
              onUpdateReady(newSW);
            }
          });
        });
        // Check periodically, but not while training — an update found mid
        // workout is held anyway, and skipping the check avoids the churn.
        setInterval(() => { if (safeToUpdate()) reg.update().catch(() => {}); }, 60000);
      })
      .catch(e => console.warn('[SW] Registration failed', e));
  }
}

function dismissSplash() {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const progressBar = document.getElementById('splash-progress-bar');
  if (progressBar) progressBar.style.width = '100%';
  setTimeout(() => {
    splash.style.opacity = '0';
    splash.style.transform = 'scale(1.05)';
    splash.style.filter = 'blur(8px)';
    setTimeout(() => splash.remove(), 400);
  }, 300);
}

// ── Avatar menu ─────────────────────────────────

function mountAvatarMenu() {
  const container = document.getElementById('avatar-menu');
  if (!container) return;

  updateAvatarButton();

  container.addEventListener('click', (e) => {
    if (e.target.closest('#avatar-btn')) {
      toggleAvatarDropdown();
    }
  });

  // Update sync dot
  onSyncStatusChange(() => updateAvatarButton());
}

function updateAvatarButton() {
  const container = document.getElementById('avatar-menu');
  if (!container) return;

  const user = getCurrentUser();
  const status = getSyncStatus();

  const dotColor = {
    synced: '#22c55e',
    syncing: 'var(--color-warning)',
    pending: 'var(--color-warning)',
    offline: 'var(--color-danger)',
    error: '#f43f5e',
  }[status] || 'var(--color-danger)';

  if (user) {
    const photo = user.photoURL
      ? `<img src="${user.photoURL}" referrerpolicy="no-referrer" class="avatar-btn-photo">`
      : `<span class="avatar-btn-initial">${(user.displayName || user.email || '?')[0].toUpperCase()}</span>`;
    container.innerHTML = `
      <button class="avatar-btn" id="avatar-btn" title="${user.displayName || user.email}">
        ${photo}
        <span class="avatar-sync-dot" style="background:${dotColor};"></span>
      </button>
    `;
  } else {
    container.innerHTML = `
      <button class="avatar-btn" id="avatar-btn" title="Sin conexión">
        <i class="ph-light ph-user" style="font-size:20px;color:var(--color-text-muted);"></i>
        <span class="avatar-sync-dot" style="background:var(--color-text-muted);"></span>
      </button>
    `;
  }
}

function toggleAvatarDropdown() {
  const existing = document.getElementById('avatar-dropdown-wrap');
  if (existing) { existing.remove(); return; }

  const user = getCurrentUser();
  const status = getSyncStatus();
  const dotColor = { synced: '#22c55e', syncing: 'var(--color-warning)', pending: 'var(--color-warning)', offline: 'var(--color-danger)', error: '#f43f5e' }[status] || 'var(--color-danger)';

  let content;
  if (user) {
    const syncLabel = { synced: 'Sincronizado', syncing: 'Sincronizando…', pending: 'Pendiente', offline: 'Sin conexión', error: 'Error de sync' }[status] || '';
    content = `
      <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:var(--space-md);">
        ${user.photoURL ? `<img src="${user.photoURL}" referrerpolicy="no-referrer" style="width:36px;height:36px;border-radius:50%;">` : ''}
        <div>
          <div style="font-size:var(--text-sm);font-weight:var(--fw-medium);">${user.displayName || ''}</div>
          <div style="font-size:var(--text-xs);color:var(--color-text-muted);">${user.email || ''}</div>
        </div>
      </div>
      <div style="font-size:var(--text-xs);color:var(--color-text-muted);margin-bottom:var(--space-sm);display:flex;align-items:center;gap:6px;">
        <span style="width:6px;height:6px;border-radius:50%;background:${dotColor};display:inline-block;"></span> ${syncLabel}
      </div>
      <div style="display:flex;gap:var(--space-xs);margin-bottom:var(--space-sm);">
        <button class="btn btn-secondary" data-action="force-upload" style="flex:1;font-size:var(--text-xs);">
          <i class="ph ph-cloud-arrow-up" style="font-size:14px;"></i> Subir
        </button>
        <button class="btn btn-secondary" data-action="force-download" style="flex:1;font-size:var(--text-xs);">
          <i class="ph ph-cloud-arrow-down" style="font-size:14px;"></i> Bajar
        </button>
      </div>
      <button class="btn btn-secondary" data-action="logout" style="width:100%;font-size:var(--text-sm);">
        <i class="ph ph-sign-out" style="font-size:16px;"></i> Cerrar sesión
      </button>
    `;
  } else {
    content = `
      <div style="font-size:var(--text-xs);color:var(--color-text-muted);margin-bottom:var(--space-sm);">Sin conexión — los datos se guardan solo en este dispositivo</div>
      <button class="btn btn-primary" data-action="login" style="width:100%;font-size:var(--text-sm);">
        <i class="ph ph-google-logo" style="font-size:16px;"></i> Conectar con Google
      </button>
    `;
  }

  const wrap = document.createElement('div');
  wrap.id = 'avatar-dropdown-wrap';
  wrap.innerHTML = `
    <div class="avatar-backdrop" id="avatar-backdrop"></div>
    <div class="avatar-dropdown">
      ${content}
    </div>
  `;
  document.body.appendChild(wrap);

  // Animate in
  requestAnimationFrame(() => {
    wrap.querySelector('.avatar-dropdown')?.classList.add('open');
  });

  // Backdrop close
  wrap.querySelector('#avatar-backdrop').addEventListener('click', () => wrap.remove());

  // Actions
  wrap.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    if (action === 'logout') {
      wrap.remove();
      await logout();
    } else if (action === 'login') {
      wrap.remove();
      try {
        await loginWithGoogle();
      } catch (e) {
        console.warn('[Auth] Login failed:', e.message);
      }
    } else if (action === 'force-upload') {
      btn.disabled = true;
      btn.textContent = 'Subiendo…';
      await uploadAllData();
      wrap.remove();
      updateAvatarButton();
      const { showToast } = await import('./js/components/toast.js');
      showToast('Datos subidos ✓');
    } else if (action === 'force-download') {
      btn.disabled = true;
      btn.textContent = 'Bajando…';
      const ok = await downloadAllData();
      if (ok) await seedV2();
      wrap.remove();
      updateAvatarButton();
      router._handleRoute();
      const { showToast } = await import('./js/components/toast.js');
      showToast(ok ? 'Datos descargados ✓' : 'No se pudo descargar');
    }
  });
}

// ── Start ─────────────────────────────────────

async function start() {
  const progressBar = document.getElementById('splash-progress-bar');
  if (progressBar) progressBar.style.width = '40%';

  // Firebase init with 5s timeout — never block the boot
  let firebaseOk = false;
  try {
    firebaseOk = await Promise.race([
      initFirebase(),
      new Promise(resolve => setTimeout(() => resolve(false), 5000)),
    ]);
  } catch (e) {
    console.warn('[Boot] Firebase init error:', e.message);
  }
  if (progressBar) progressBar.style.width = '70%';

  // Always boot the app (offline-first)
  await seedV2();

  // Store ref for avatar menu + debug helpers
  const { store } = await import('./store.js');
  window._storeRef = { store };

  window.exportRutinas = (usuario, lugar) => {
    const user = usuario || store.getActiveUser();
    let rutinas = store.getAll(store.KEYS.rutinas).filter(r => r.usuario === user);
    if (lugar) rutinas = rutinas.filter(r => r.lugar === lugar);
    const lines = [];
    const suffix = lugar ? ` (${lugar})` : '';
    rutinas.forEach(r => {
      const mod = r.userModified ? ' [MODIFICADA]' : '';
      lines.push(`\n## ${r.nombre} (${r.lugar})${mod}`);
      (r.circuitos || []).forEach((c, ci) => {
        lines.push(`  C${ci + 1}: ${c.nombre || ''}`);
        (c.ejercicios || []).forEach(e => {
          lines.push(`    - ${e.nombre} (${e.series || 2}x${e.reps || '?'})`);
        });
      });
    });
    const text = `# Rutinas de ${user}${suffix}\n${lines.join('\n')}`;
    // El clipboard NO se escribe aca. Antes esto era
    // `navigator.clipboard?.writeText(text).then(...)` sin catch, y quien
    // llamaba descartaba la promesa: el boton decia "Copiado" aunque el
    // portapapeles hubiera fallado, y el pegado salia vacio. Como el export es
    // la unica via para analizar las rutinas de verdad, un "Copiado" que
    // miente produce exactamente el analisis desactualizado que el CLAUDE.md
    // manda evitar. Ahora copia quien puede avisar del resultado.
    console.log(text);
    return text;
  };

  window.exportSesiones = (n) => {
    const count = n || 12;
    const user = store.getActiveUser();
    const sesiones = store.getAll(store.KEYS.sesiones)
      .filter(s => s.usuario === user)
      .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
    const recent = sesiones.slice(0, count);
    const lines = [];
    recent.forEach(s => {
      lines.push(`\n## ${s.fecha} — ${s.rutinaNombre} (${s.lugar})`);
      (s.circuitos || []).forEach((c, ci) => {
        lines.push(`  C${ci + 1}:`);
        (c.ejercicios || []).forEach(e => {
          const done = (e.seriesData || []).filter(x => x.done).length;
          const total = (e.seriesData || []).length;
          const peso = e.seriesData?.[0]?.peso || 0;
          lines.push(`    - ${e.nombre} ${done}/${total} ${peso ? peso + 'kg' : ''}`);
        });
      });
    });
    const text = `# Últimas ${count} sesiones de ${user}\n${lines.join('\n')}`;
    // Ver el comentario de exportRutinas: el clipboard lo escribe el llamador.
    console.log(text);
    return text;
  };

  document.getElementById('app')?.classList.remove('hidden');

  await bootApp();
  _appBooted = true;
  dismissSplash();

  if (!firebaseOk) return;

  // Auth listener — sync when logged in
  const entrar = async (user) => {
    if (user) {
      // Reseeding has to run with uploads suppressed, but the flag MUST come
      // back down even if seedV2() fails: queueSync() drops every change while
      // it is up, so a stuck flag silently stops this device from syncing.
      const reseedThenRender = async () => {
        setSuppressSync(true);
        try {
          await seedV2();
        } catch (err) {
          console.warn('[Sync] reseed failed:', err.message);
        } finally {
          setSuppressSync(false);
        }
        if (router.getCurrentRoute() !== 'workout') router._handleRoute();
      };

      // Primero de quién es la cuenta; hasta entonces sync.js no mueve nada.
      habilitarSync(null);
      stopRealtimeSync();
      const estado = await prepararCuenta(user);
      if (getCurrentUser()?.uid !== user.uid) return;
      if (estado === 'nueva') {
        updateAvatarButton();
        pedirPersona(user, () => entrar(user));
        return;
      }
      if (estado === 'sin-red') {
        updateAvatarButton();
        const otra = () => {
          if (!navigator.onLine || document.visibilityState !== 'visible') return;
          window.removeEventListener('online', otra);
          document.removeEventListener('visibilitychange', otra);
          if (getCurrentUser()?.uid === user.uid) entrar(user);
        };
        window.addEventListener('online', otra);
        document.addEventListener('visibilitychange', otra);
        return;
      }
      if (document.querySelector('#cuenta-elegir')) closeModal(true);

      try {
        await downloadAllData();
        setSuppressSync(true);
        try {
          await seedV2();
        } finally {
          setSuppressSync(false);
        }
        await subirPendientes();
        startRealtimeSync(() => { reseedThenRender(); });
        setOnResumeCallback(() => { reseedThenRender(); });
      } catch (e) {
        console.warn('[Sync] Error:', e.message);
      }
      // Re-render to reflect synced data
      router._handleRoute();
    } else {
      habilitarSync(null);
      stopRealtimeSync();
      clearSyncState();
    }
    updateAvatarButton();
  };
  onAuth(entrar);
}

start().catch(e => {
  console.error('[Boot] Fatal:', e);
  // Force dismiss splash on error so app isn't stuck
  dismissSplash();
  document.getElementById('app')?.classList.remove('hidden');
});

// Safety net: force dismiss splash after 8s no matter what
setTimeout(() => {
  const splash = document.getElementById('splash');
  if (splash) {
    console.warn('[Boot] Splash timeout — forcing dismiss');
    splash.remove();
    document.getElementById('app')?.classList.remove('hidden');
  }
}, 8000);
