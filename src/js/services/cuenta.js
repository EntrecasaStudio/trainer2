// Qué cuenta de Google entró y de quién es.
//
// Nada se sincroniza hasta que esto contesta: subir los datos de un teléfono a
// una cuenta que no es la suya mezclaría a las dos personas.
//
// Lo que se decide mirando el documento remoto:
//   - tiene `persona`      → la cuenta es de esa persona.
//   - existe sin `persona` → la cuenta vieja, compartida.
//   - no existe            → cuenta nueva: se pregunta de quién es y se copia
//                            lo de esa persona desde este teléfono.
import { getDb } from './firebase.js';
import { fs, SYNC_KEYS, habilitarSync, clearSyncState, downloadAllData } from './sync.js';
import { KEY_PERSONA, personaDeCuenta, filtrarDe } from '../../persona-datos.js';

const KEY_UID = 'gym_uid';
const KEY_ACTIVO = 'gym_active_user';
const KEY_SELLOS = 'gym_day_overrides_ts';

const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const escribir = (k, v) => localStorage.setItem(k, JSON.stringify(v));

function conLimite(promesa, ms = 20000) {
  // Sin red, setDoc no falla: se queda esperando para siempre.
  let t;
  return Promise.race([
    promesa,
    new Promise((_, no) => { t = setTimeout(() => no(new Error('La red no contestó')), ms); }),
  ]).finally(() => clearTimeout(t));
}

async function leerRemoto(uid) {
  const { doc, getDocFromServer } = await fs();
  return conLimite(getDocFromServer(doc(getDb(), 'users', uid)));
}

function fijar(uid, persona) {
  escribir(KEY_UID, uid);
  escribir(KEY_PERSONA, persona);
  escribir(KEY_ACTIVO, persona);
  for (const key of Object.keys(SYNC_KEYS)) {
    const v = leer(key);
    if (v) escribir(key, filtrarDe(key, v, persona));
  }
  if (typeof document !== 'undefined') document.body?.setAttribute('data-usuario', persona);
}

/** 'lista' (se puede sincronizar), 'nueva' (falta elegir) o 'sin-red'. */
export async function prepararCuenta(user) {
  const uid = user.uid;
  const uidLocal = leer(KEY_UID);
  if (uidLocal === uid && personaDeCuenta()) { habilitarSync(uid); return 'lista'; }

  let snap;
  try {
    snap = await leerRemoto(uid);
  } catch (e) {
    console.warn('[cuenta] no se pudo leer:', e.message);
    // Es la misma compartida de siempre: seguir como antes. Si no se sabe cuál
    // es, no se toca nada hasta poder leerla.
    if (uidLocal === uid) { habilitarSync(uid); return 'lista'; }
    return 'sin-red';
  }
  if (!snap.exists()) return 'nueva';

  const { persona, compartida } = snap.data();
  const otraCuenta = uidLocal && uidLocal !== uid;
  if (otraCuenta) clearSyncState();

  // La compartida ya quedó para uno, pero este teléfono es del otro y todavía
  // no se pasó: sigue funcionando igual hasta que se pase.
  const activo = leer(KEY_ACTIVO);
  const faltaPasarse = compartida && !otraCuenta && activo && activo !== persona;

  if (persona && !faltaPasarse) {
    fijar(uid, persona);
  } else {
    if (otraCuenta) for (const key of Object.keys(SYNC_KEYS)) localStorage.removeItem(key);
    localStorage.removeItem(KEY_PERSONA);
    escribir(KEY_UID, uid);
  }
  habilitarSync(uid);
  return 'lista';
}

/** Lo que este teléfono tiene de una persona, para mostrarlo antes de copiar. */
export function resumenDe(persona) {
  const de = (k) => filtrarDe(k, leer(k) || [], persona);
  const sesiones = de('gym_sesiones');
  const ultima = sesiones.map(s => s.fecha || '').sort().pop() || null;
  return { rutinas: de('gym_rutinas').length, sesiones: sesiones.length, ultima };
}

/** Copia lo de `persona` a la cuenta nueva. Sólo toca lo local si verificó. */
export async function crearCuentaPropia(user, persona) {
  const datos = {};
  for (const [key, campo] of Object.entries(SYNC_KEYS)) {
    const v = leer(key);
    if (v !== null) datos[campo] = filtrarDe(key, v, persona);
  }
  const sello = leer(KEY_SELLOS)?.[persona];
  if (datos.dayOverrides) datos.dayOverrides._sellos = sello ? { [persona]: sello } : {};

  const { doc, setDoc } = await fs();
  // Si mientras tanto otro teléfono la creó, no pisarla.
  const antes = await leerRemoto(user.uid);
  if (!antes.exists()) {
    await conLimite(setDoc(doc(getDb(), 'users', user.uid), {
      ...datos, persona, lastUpdated: Date.now(),
      profile: { nombre: user.displayName || '', email: user.email || '', photoURL: user.photoURL || '' },
    }));
    const guardado = (await leerRemoto(user.uid)).data() || {};
    for (const campo of ['rutinas', 'sesiones']) {
      if ((guardado[campo] || []).length !== (datos[campo] || []).length) {
        throw new Error('La copia quedó incompleta');
      }
    }
  }
  clearSyncState();
  return prepararCuenta(user);
}

/** La cuenta compartida pasa a ser de `persona`. Lo del otro queda en la nube. */
export async function dejarCuentaPara(user, persona) {
  if (!await downloadAllData()) throw new Error('No se pudo bajar lo último');
  const { doc, setDoc } = await fs();
  await conLimite(setDoc(doc(getDb(), 'users', user.uid),
    { persona, compartida: true, lastUpdated: Date.now() }, { merge: true }));
  fijar(user.uid, persona);
}
