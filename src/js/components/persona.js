// De quién es la cuenta. Las dos hojas que aparecen una sola vez: elegir de
// quién es una cuenta nueva y pasar a una persona de la compartida a la suya.
import { store } from '../../store.js';
import { openModal, closeModal } from './modal.js';
import { showToast } from './toast.js';
import { formatDateLong } from '../../utils/format.js';
import { loginWithGoogle, logout, getCurrentUser } from '../services/firebase.js';
import { crearCuentaPropia, prepararCopia, copiaLista, resumenDe } from '../services/cuenta.js';

function explicar(e) {
  return e?.code === 'permission-denied'
    ? 'La base de datos no le da permiso a esta cuenta. No se cambió nada.'
    : `No se pudo: ${e?.message || 'error'}. No se cambió nada.`;
}

function textoResumen(p) {
  const r = resumenDe(p);
  return `${r.rutinas} rutinas (${r.editadas} editadas) · ${r.sesiones} entrenamientos${r.ultima ? `, último ${formatDateLong(r.ultima)}` : ''} · pesos de ${r.pesos} ejercicios · ${r.dias} días en el calendario`;
}

/** Cuenta sin datos: de quién es. `alListo` corre cuando quedó copiada. */
export function pedirPersona(user, alListo) {
  const persona = copiaLista();
  if (!persona) {
    openModal('Cuenta nueva', `
      <p class="cuenta-texto"><b>${user.email || ''}</b> todavía no tiene datos.</p>
      <p class="cuenta-texto">Para traerlos, entrá primero con la cuenta compartida y tocá Usuario → Pasar a mi cuenta de Google.</p>
      <button class="btn btn-primary cuenta-boton" id="cuenta-salir">Entrar con la compartida</button>`, {
      onClose: () => logout(),
      onMount(body) {
        body.querySelector('#cuenta-salir').addEventListener('click', async () => {
          closeModal(true);
          try { await loginWithGoogle(); } catch { await logout(); }
        });
      },
    });
    return;
  }
  let copiando = false;
  openModal('Cuenta nueva', `
    <p class="cuenta-texto"><b>${user.email || ''}</b> todavía no tiene datos. Se copia lo de ${persona}, recién bajado de la compartida.</p>
    <div class="cuenta-opciones">
      ${[persona].map(p => `
        <button class="cuenta-opcion" data-persona="${p}"><b>Copiar lo de ${p}</b><span>${textoResumen(p)}</span></button>`).join('')}
    </div>
    <p class="cuenta-texto" id="cuenta-aviso" role="status"></p>
    <button class="ajustes-link" id="cuenta-salir">Me equivoqué de cuenta</button>`, {
    // Cerrar sin elegir es no haber entrado: quedar adentro sin sincronizar
    // sería guardar en el aire.
    onClose: () => { if (!copiando) logout(); },
    onMount(body) {
      const aviso = body.querySelector('#cuenta-aviso');
      const botones = [...body.querySelectorAll('button')];
      body.querySelectorAll('[data-persona]').forEach(b => b.addEventListener('click', async () => {
        botones.forEach(x => { x.disabled = true; });
        copiando = true;
        aviso.textContent = 'Copiando…';
        try {
          await crearCuentaPropia(user, b.dataset.persona);
          closeModal(true);
          await alListo();
          showToast(`Listo: esta cuenta es de ${store.getActiveUser()}`);
        } catch (e) {
          console.warn('[cuenta] copia:', e);
          copiando = false;
          aviso.textContent = explicar(e);
          botones.forEach(x => { x.disabled = false; });
        }
      }));
      body.querySelector('#cuenta-salir').addEventListener('click', async () => { closeModal(true); await logout(); });
    },
  });
}

/** Desde la compartida: baja lo último y recién ahí deja elegir la cuenta. */
export function pasarACuentaPropia(persona) {
  openModal(`Cuenta de ${persona}`, `
    <p class="cuenta-texto">Entrá con el Google de ${persona}. Sus rutinas, entrenamientos, pesos y calendario se copian ahí. En la cuenta de ahora no se borra nada.</p>
    <p class="cuenta-texto" id="cuenta-aviso" role="status">Bajando lo último…</p>
    <button class="btn btn-primary cuenta-boton" id="cuenta-elegir" disabled>Elegir cuenta de Google</button>`, {
    async onMount(body) {
      const aviso = body.querySelector('#cuenta-aviso');
      const boton = body.querySelector('#cuenta-elegir');
      // El login sale directo del toque: si antes hubiera una espera, el iPhone
      // bloquearía la ventana de Google.
      boton.addEventListener('click', async () => {
        const antes = getCurrentUser()?.uid;
        try {
          await loginWithGoogle({ volverSiCierra: false });
          if (getCurrentUser()?.uid === antes) aviso.textContent = 'Es la misma cuenta de ahora. Elegí otra.';
        } catch (e) {
          if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') aviso.textContent = explicar(e);
        }
      });
      try {
        await prepararCopia(getCurrentUser(), persona);
        aviso.textContent = textoResumen(persona);
        boton.disabled = false;
      } catch (e) {
        aviso.textContent = `${explicar(e)} Revisá la conexión y volvé a abrir esto.`;
      }
    },
  });
}
