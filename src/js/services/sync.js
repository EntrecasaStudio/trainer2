/**
 * Sync service — bidirectional localStorage ↔ Firestore.
 * Offline-first: localStorage is the local source of truth.
 * Firestore syncs in background when online.
 *
 * Array fields (rutinas, sesiones) use item-level merge by ID.
 */
import { getDb, getCurrentUser } from './firebase.js';
import { soloMio } from '../../persona-datos.js';
import { reemplaza, yaBajo } from '../../rutina-version.js';

const CDN = 'https://www.gstatic.com/firebasejs/10.8.0';
let _firestoreMod = null;

export async function fs() {
  if (!_firestoreMod) {
    _firestoreMod = await import(`${CDN}/firebase-firestore.js`);
  }
  return _firestoreMod;
}

// Keys to sync (localStorage key → Firestore field name)
export const SYNC_KEYS = {
  gym_rutinas: 'rutinas',
  gym_sesiones: 'sesiones',
  gym_day_overrides: 'dayOverrides',
  gym_ejercicio_progresion: 'ejercicioProgresion',
  gym_ejercicios_custom: 'ejerciciosCustom',
  gym_theme: 'theme',
  gym_lugares: 'lugares',
  gym_cambios_rutina: 'cambiosRutina',
};

// Keys that are arrays of items with `id` field — use item-level merge.
// gym_lugares entra acá a propósito: si se crea un lugar en el iPad y otro en
// el iPhone, se quieren los dos. Un reemplazo del array entero perdería uno.
const MERGEABLE_KEYS = new Set(['gym_rutinas', 'gym_sesiones', 'gym_lugares', 'gym_cambios_rutina']);

// El calendario no es un array con ids, asi que mergeArraysById no le sirve:
// es { usuario: { fecha: override } }, y hasta ahora se reemplazaba entero. Si
// Lean planificaba en el iPad y Nat en el iPhone, el ultimo que subia se
// llevaba puesto el calendario del otro.
//
// Se fusiona POR USUARIO, no por fecha, y a proposito: planificar un periodo
// lo REEMPLAZA (`aplicar()` en planificador-ui.js borra las fechas del tramo
// que no sean manuales). Fusionando por fecha, los dias que el planificador
// saco volverian del otro dispositivo en la proxima bajada. El calendario de
// cada usuario es una unidad; lo que se quiere es que el de Nat y el de Lean
// no se pisen.
//
// El sello de cada usuario esta en gym_day_overrides_ts, lo escribe
// store.set() cuando cambia el sub-objeto de ese usuario, y viaja dentro del
// campo de Firestore bajo `_sellos` (no es un nombre de usuario; se saca al
// bajar, asi que el dato local nunca lo contiene).
const CLAVE_OVERRIDES = 'gym_day_overrides';
const KEY_SELLOS = 'gym_day_overrides_ts';
const CAMPO_SELLOS = '_sellos';

// Claves que se pueden fusionar con lo remoto sin perder nada. Importa en dos
// lados: una bajada puede tomarlas aunque haya una subida pendiente, y no hace
// falta vaciarlas antes de bajar.
function esFusionable(key) {
  return MERGEABLE_KEYS.has(key) || key === CLAVE_OVERRIDES;
}

function leerSellos() {
  try { return JSON.parse(localStorage.getItem(KEY_SELLOS) || '{}') || {}; } catch { return {}; }
}

function guardarSellos(sellos) {
  try { localStorage.setItem(KEY_SELLOS, JSON.stringify(sellos)); } catch {}
}

export function separarSellos(remoto) {
  if (!remoto || typeof remoto !== 'object') return { datos: {}, sellos: {} };
  const datos = {};
  let sellos = {};
  for (const [k, v] of Object.entries(remoto)) {
    if (k === CAMPO_SELLOS) { if (v && typeof v === 'object') sellos = v; }
    else datos[k] = v;
  }
  return { datos, sellos };
}

export function mergeOverrides(local, sellosLocal, remoto, sellosRemoto) {
  const datos = {};
  const sellos = {};
  const usuarios = new Set([...Object.keys(local || {}), ...Object.keys(remoto || {})]);
  for (const u of usuarios) {
    const tl = sellosLocal[u] || '';
    const tr = sellosRemoto[u] || '';
    const hayLocal = (local || {})[u] !== undefined;
    const hayRemoto = (remoto || {})[u] !== undefined;
    // Un empate lo gana el remoto, y el dato viejo sin sellos es todo empates:
    // es lo que hacia la bajada hasta ahora, y asi un telefono con el
    // calendario desactualizado y sin sello no pisa al que esta bien. Lo local
    // se impone solo si su sello es estrictamente mas nuevo.
    const ganaLocal = hayLocal && (tl > tr || !hayRemoto);
    datos[u] = ganaLocal ? local[u] : remoto[u];
    const sello = ganaLocal ? tl : tr;
    if (sello) sellos[u] = sello;
  }
  return { datos, sellos };
}

// Baja el calendario fusionandolo, y deja los sellos en disco. Devuelve el JSON
// resultante para que quien llama sepa si cambio algo.
function bajarOverrides(remotoCrudo) {
  const { datos: datosRemotos, sellos: sellosRemotos } = separarSellos(remotoCrudo);
  let local = {};
  try { local = JSON.parse(localStorage.getItem(CLAVE_OVERRIDES) || '{}') || {}; } catch {}
  const { datos, sellos } = mergeOverrides(local, leerSellos(), datosRemotos, sellosRemotos);
  guardarSellos(sellos);
  return JSON.stringify(soloMio(CLAVE_OVERRIDES, datos));
}

const _timers = {};
const DEBOUNCE_MS = 2000;
let _unsubscribe = null;
let _suppressSync = false;
export function setSuppressSync(val) { _suppressSync = val; }
const _dirtyKeys = new Set();

// El ultimo fallo de sincronizacion, guardado en disco.
//
// Hasta ahora cada error se escribia con console.warn y nada mas. En un iPhone
// no hay consola, asi que una bajada podia fallar entera y la app seguia
// diciendo "sincronizado": fue exactamente como un telefono quedo sin el
// historial de un usuario y mostraba meses enteros en rojo.
const KEY_ULTIMO_ERROR = 'gym_sync_last_error';

function registrarErrorSync(detalle) {
  try {
    localStorage.setItem(KEY_ULTIMO_ERROR, JSON.stringify({ cuando: new Date().toISOString(), detalle }));
  } catch {}
}

export function getUltimoErrorSync() {
  try { return JSON.parse(localStorage.getItem(KEY_ULTIMO_ERROR) || 'null'); } catch { return null; }
}

export function limpiarErrorSync() {
  try { localStorage.removeItem(KEY_ULTIMO_ERROR); } catch {}
}

// ── Sync status ──────────────────────────
let _syncStatus = (typeof navigator !== 'undefined' && navigator.onLine) ? 'synced' : 'offline';
const _statusListeners = new Set();

export function getSyncStatus() { return _syncStatus; }

export function onSyncStatusChange(fn) {
  _statusListeners.add(fn);
  return () => _statusListeners.delete(fn);
}

function _setSyncStatus(status) {
  if (status === _syncStatus) return;
  _syncStatus = status;
  for (const fn of _statusListeners) try { fn(status); } catch {}
}

// Online/offline events
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    _setSyncStatus('syncing');
    _flushOfflineQueue().then(() => {
      _setSyncStatus(_dirtyKeys.size > 0 ? 'pending' : 'synced');
    });
  });
  window.addEventListener('offline', () => _setSyncStatus('offline'));
}

// Lo que se fusiona ítem por ítem se puede volver a subir sin pisar nada.
export function marcarFusionables() {
  for (const key of MERGEABLE_KEYS) _dirtyKeys.add(key);
}

export async function subirPendientes() {
  await _flushOfflineQueue();
  if (navigator.onLine && _dirtyKeys.size === 0 && _syncStatus === 'pending') _setSyncStatus('synced');
}

async function _flushOfflineQueue() {
  if (!navigator.onLine) return;
  const keys = [..._dirtyKeys];
  if (keys.length === 0) return;
  for (const key of Object.keys(_timers)) {
    clearTimeout(_timers[key]);
    delete _timers[key];
  }
  await Promise.all(keys.map(key => uploadKey(key)));
}

// ── Upload ──────────────────────────────

// Cuenta con la que se puede sincronizar. La habilita cuenta.js cuando ya sabe
// de quién es; hasta entonces no sube ni baja nada.
let _uidHabilitado = null;
export function habilitarSync(uid) { _uidHabilitado = uid; }

function getDocRef() {
  const user = getCurrentUser();
  const db = getDb();
  if (!user || !db || user.uid !== _uidHabilitado) return null;
  return { db, uid: user.uid };
}

const _retryCount = {};
const MAX_RETRIES = 3;

// Upload a mergeable array (sesiones/rutinas) as the UNION of local + remote.
// setDoc({merge:true}) replaces the whole array field, so a plain upload of a
// partial local set would clobber items another device added. Reading remote,
// merging by id, and writing the union prevents cross-device data loss and
// converges the uploading device's own localStorage to the union too.
async function uploadMergeableUnion(key, field, localData) {
  const ref = getDocRef();
  if (!ref) return null;
  const { doc, getDoc, setDoc } = await fs();
  let remoteArr = [];
  try {
    const snap = await getDoc(doc(ref.db, 'users', ref.uid));
    if (snap.exists() && Array.isArray(snap.data()[field])) remoteArr = snap.data()[field];
  } catch {}
  const merged = mergeArraysById(localData, remoteArr, key);
  await setDoc(doc(ref.db, 'users', ref.uid), { [field]: merged, lastUpdated: Date.now() }, { merge: true });
  // Converge local to the union so this device immediately shows both sets.
  // The write can throw on quota; restore the flag in finally or the empty
  // catch would leave it up and this device would stop uploading for good.
  const prev = _suppressSync;
  try {
    _suppressSync = true;
    localStorage.setItem(key, JSON.stringify(soloMio(key, merged)));
  } catch {} finally {
    _suppressSync = prev;
  }
  return merged;
}

// Sube el calendario como la union de local + remoto, igual que los arrays.
//
// Y lo escribe con `mergeFields`, no con `merge: true`. Esto NO es un detalle:
// con `merge: true` Firestore fusiona los mapas anidados clave por clave, asi
// que una fecha borrada acá seguia existiendo allá para siempre y volvia en la
// proxima bajada. `mergeFields` reemplaza el campo entero y deja el resto del
// documento como estaba, que es lo que hace falta para que un borrado viaje.
async function uploadOverridesUnion(field, local) {
  const ref = getDocRef();
  if (!ref) return null;
  const { doc, getDoc, setDoc } = await fs();
  let remotoCrudo = {};
  try {
    const snap = await getDoc(doc(ref.db, 'users', ref.uid));
    const val = snap.exists() ? snap.data()[field] : null;
    if (val && typeof val === 'object') remotoCrudo = val;
  } catch {}
  const { datos: datosRemotos, sellos: sellosRemotos } = separarSellos(remotoCrudo);
  const { datos, sellos } = mergeOverrides(local, leerSellos(), datosRemotos, sellosRemotos);
  await setDoc(doc(ref.db, 'users', ref.uid), {
    [field]: { ...datos, [CAMPO_SELLOS]: sellos },
    lastUpdated: Date.now(),
  }, { mergeFields: [field, 'lastUpdated'] });
  const prev = _suppressSync;
  try {
    _suppressSync = true;
    localStorage.setItem(CLAVE_OVERRIDES, JSON.stringify(soloMio(CLAVE_OVERRIDES, datos)));
    guardarSellos(sellos);
  } catch {} finally {
    _suppressSync = prev;
  }
  return datos;
}

async function uploadKey(key) {
  const ref = getDocRef();
  if (!ref) return;
  const field = SYNC_KEYS[key];
  if (!field) return;

  try {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : null;
    if (MERGEABLE_KEYS.has(key)) {
      if (!Array.isArray(data) || data.length === 0) {
        console.log(`[sync] skip upload ${key}: empty/null would overwrite remote`);
        _dirtyKeys.delete(key);
        return;
      }
      await uploadMergeableUnion(key, field, data);
    } else if (key === CLAVE_OVERRIDES) {
      if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
        console.log(`[sync] skip upload ${key}: vacio, pisaria el calendario remoto`);
        _dirtyKeys.delete(key);
        return;
      }
      await uploadOverridesUnion(field, data);
    } else {
      const { doc, setDoc } = await fs();
      await setDoc(doc(ref.db, 'users', ref.uid), { [field]: data, lastUpdated: Date.now() }, { merge: true });
    }
    _dirtyKeys.delete(key);
    _retryCount[key] = 0;
  } catch (err) {
    console.warn('[sync] upload error:', key, err.message);
    const attempt = (_retryCount[key] || 0) + 1;
    _retryCount[key] = attempt;
    if (attempt <= MAX_RETRIES && navigator.onLine) {
      const delay = Math.min(2000 * Math.pow(2, attempt - 1), 16000);
      console.log(`[sync] retry ${attempt}/${MAX_RETRIES} for ${key} in ${delay}ms`);
      setTimeout(() => {
        _setSyncStatus('syncing');
        uploadKey(key).then(() => {
          if (_dirtyKeys.size === 0) _setSyncStatus('synced');
        });
      }, delay);
    } else {
      registrarErrorSync('No se pudo subir ' + key + ' — ' + err.message);
      _setSyncStatus('error');
    }
  }
}

export async function uploadAllData() {
  const ref = getDocRef();
  if (!ref) return;

  const { doc, setDoc } = await fs();
  const user = getCurrentUser();

  // Upload each key in its own setDoc so one oversized field doesn't block
  // the others. Log per-key results so sync issues are visible in the console.
  for (const [key, field] of Object.entries(SYNC_KEYS)) {
    try {
      const raw = localStorage.getItem(key);
      const data = raw ? JSON.parse(raw) : null;
      if (MERGEABLE_KEYS.has(key)) {
        if (!Array.isArray(data) || data.length === 0) {
          console.log(`[sync] skip upload ${key}: empty/null would overwrite remote`);
          continue;
        }
        const merged = await uploadMergeableUnion(key, field, data);
        console.log(`[sync] uploaded (union) ${key}: ${Array.isArray(merged) ? merged.length + ' items' : 'obj'}`);
      } else if (key === CLAVE_OVERRIDES) {
        if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
          console.log(`[sync] skip upload ${key}: vacio, pisaria el calendario remoto`);
          continue;
        }
        const datos = await uploadOverridesUnion(field, data);
        console.log(`[sync] uploaded (union) ${key}: ${Object.keys(datos || {}).join(', ')}`);
      } else {
        await setDoc(doc(ref.db, 'users', ref.uid), { [field]: data, lastUpdated: Date.now() }, { merge: true });
        console.log(`[sync] uploaded ${key}: obj`);
      }
    } catch (err) {
      console.warn(`[sync] upload error for ${key}:`, err.message);
    }
  }

  if (user) {
    try {
      await setDoc(doc(ref.db, 'users', ref.uid), {
        profile: {
          nombre: user.displayName || '',
          email: user.email || '',
          photoURL: user.photoURL || '',
        },
      }, { merge: true });
    } catch {}
  }
}

// ── Item-level merge for arrays ─────────

export function mergeArraysById(localArr, remoteArr, key) {
  if (!Array.isArray(localArr) || !Array.isArray(remoteArr)) return remoteArr;

  const localMap = new Map(localArr.map(item => [item.id, item]));
  const remoteMap = new Map(remoteArr.map(item => [item.id, item]));
  const merged = new Map();

  for (const [id, item] of remoteMap) merged.set(id, item);

  for (const [id, localItem] of localMap) {
    const remoteItem = remoteMap.get(id);
    if (!remoteItem) {
      merged.set(id, localItem);
    } else {
      if (reemplaza(localItem, remoteItem)) merged.set(id, localItem);
    }
  }

  let result = [...merged.values()];

  // Deduplicate rutinas by nombre+usuario+lugar (seed creates new IDs each version)
  if (key === 'gym_rutinas') {
    const groups = new Map();
    for (const r of result) {
      const dedupKey = `${r.nombre}__${r.usuario}__${r.lugar}`;
      const group = groups.get(dedupKey);
      if (!group) {
        groups.set(dedupKey, { winner: r, loserIds: [] });
      } else {
        if (reemplaza(r, group.winner)) {
          group.loserIds.push(group.winner.id);
          group.winner = r;
        } else {
          group.loserIds.push(r.id);
        }
      }
    }
    // Remap overrides for any removed duplicate IDs
    const idRemap = new Map();
    for (const { winner, loserIds } of groups.values()) {
      for (const lid of loserIds) idRemap.set(lid, winner.id);
    }
    if (idRemap.size > 0) {
      try {
        const ovRaw = localStorage.getItem('gym_day_overrides');
        const overrides = ovRaw ? JSON.parse(ovRaw) : {};
        let changed = false;
        for (const usuario of Object.keys(overrides)) {
          for (const date of Object.keys(overrides[usuario])) {
            const oldId = overrides[usuario][date].rutinaId;
            if (idRemap.has(oldId)) {
              overrides[usuario][date].rutinaId = idRemap.get(oldId);
              changed = true;
            }
          }
        }
        if (changed) localStorage.setItem('gym_day_overrides', JSON.stringify(overrides));
      } catch {}
    }
    result = [...groups.values()].map(g => g.winner);
  }

  return result;
}

// ── Post-sync repair ────────────────────
// After downloading remote data, overrides and sesiones may reference rutinaIds
// that don't exist locally (e.g. remote rutinas lost dedup but overrides came
// from remote with old IDs). Remap stale IDs to matching local rutinas.
function repairStaleReferences() {
  try {
    const rutinasRaw = localStorage.getItem('gym_rutinas');
    const rutinas = rutinasRaw ? JSON.parse(rutinasRaw) : [];
    if (!Array.isArray(rutinas) || rutinas.length === 0) return;
    const rutinaById = new Map(rutinas.map(r => [r.id, r]));

    // Repair overrides
    const ovRaw = localStorage.getItem('gym_day_overrides');
    if (ovRaw) {
      const overrides = JSON.parse(ovRaw);
      let repaired = false;
      for (const usuario of Object.keys(overrides || {})) {
        const userOv = overrides[usuario];
        for (const date of Object.keys(userOv || {})) {
          const ov = userOv[date];
          if (!ov?.rutinaId) continue;
          if (rutinaById.has(ov.rutinaId)) continue;
          const lugar = ov.lugar || 'SPORT_FITNESS';
          const tipo = ov.tipo;
          const match = rutinas.find(r =>
            r.usuario === usuario && r.lugar === lugar && r.foco === tipo
          );
          if (match) { ov.rutinaId = match.id; repaired = true; }
          else { delete userOv[date]; repaired = true; }
        }
      }
      if (repaired) {
        localStorage.setItem('gym_day_overrides', JSON.stringify(overrides));
        console.log('[sync] repaired stale override rutinaIds');
      }
    }

    // Repair sesiones (match by rutinaNombre + usuario + lugar)
    const sesRaw = localStorage.getItem('gym_sesiones');
    if (sesRaw) {
      const sesiones = JSON.parse(sesRaw);
      let repaired = false;
      for (const s of sesiones || []) {
        if (!s.rutinaId || rutinaById.has(s.rutinaId)) continue;
        const match = rutinas.find(r =>
          r.usuario === s.usuario &&
          r.lugar === (s.lugar || 'SPORT_FITNESS') &&
          (r.nombre === s.rutinaNombre || r.foco === s.foco)
        );
        if (match) { s.rutinaId = match.id; repaired = true; }
      }
      if (repaired) {
        localStorage.setItem('gym_sesiones', JSON.stringify(sesiones));
        console.log('[sync] repaired stale sesion rutinaIds');
      }
    }
  } catch (err) {
    console.warn('[sync] repair error:', err.message);
  }
}

// ── Download ────────────────────────────

async function flushPendingSyncs(excludeMergeable) {
  const keys = [..._dirtyKeys];
  if (keys.length === 0) return;
  const toFlush = excludeMergeable ? keys.filter(k => !esFusionable(k)) : keys;
  if (toFlush.length === 0) return;
  for (const key of Object.keys(_timers)) {
    clearTimeout(_timers[key]);
    delete _timers[key];
  }
  await Promise.all(toFlush.map(key => uploadKey(key)));
}

// El SDK de Firestore lleva su propia idea de "estoy conectado", separada de
// navigator.onLine. En un PWA de iOS el sistema suspende la app en segundo
// plano y le mata el socket; al volver, el SDK sigue convencido de que esta
// offline y getDoc() tira "Failed to get document because the client is
// offline" con el WiFi andando y el navegador diciendo que hay red. No se
// arregla solo: hay que apagarle y prenderle la red para que reconecte.
async function reconectarFirestore() {
  const ref = getDocRef();
  if (!ref) return false;
  let mods;
  try {
    mods = await fs();
  } catch (e) {
    console.warn('[sync] no se pudo cargar Firestore:', e.message);
    return false;
  }
  const { disableNetwork, enableNetwork } = mods;
  try {
    await disableNetwork(ref.db);
  } catch (e) {
    // Si ni siquiera se pudo apagar, no hay nada que volver a prender.
    console.warn('[sync] no se pudo apagar la red de Firestore:', e.message);
    return false;
  }
  // El enableNetwork va en su propio try y SIEMPRE se intenta: apagar y no
  // poder prender deja al cliente offline para siempre, que es peor que el
  // problema que esto viene a resolver. Si falla, se reintenta una vez.
  for (let intento = 1; intento <= 2; intento++) {
    try {
      await enableNetwork(ref.db);
      console.log('[sync] red de Firestore reiniciada');
      return true;
    } catch (e) {
      console.warn(`[sync] fallo prender la red (intento ${intento}):`, e.message);
      if (intento === 1) await new Promise(r => setTimeout(r, 500));
    }
  }
  registrarErrorSync('La red de Firestore quedó apagada y no se pudo volver a prender. Cerrá y abrí la app.');
  _setSyncStatus('error');
  return false;
}

function pareceDesconectado(mensaje) {
  return /offline|unavailable|failed to get document/i.test(mensaje || '');
}

export async function downloadAllData(yaReintento = false) {
  await flushPendingSyncs(true);

  const ref = getDocRef();
  if (!ref) return false;

  try {
    const { doc, getDoc } = await fs();
    const snap = await getDoc(doc(ref.db, 'users', ref.uid));
    if (!snap.exists()) {
      console.log('[sync] no remote doc exists yet');
      return false;
    }

    const data = snap.data();
    const fallos = [];
    _suppressSync = true;

    for (const [key, field] of Object.entries(SYNC_KEYS)) {
      try {
        if (_dirtyKeys.has(key) && !esFusionable(key)) continue;
        if (data[field] === undefined || data[field] === null) {
          console.log(`[sync] skip ${key}: no remote data`);
          continue;
        }

        if (MERGEABLE_KEYS.has(key) && Array.isArray(data[field])) {
          const localRaw = localStorage.getItem(key);
          const localArr = localRaw ? JSON.parse(localRaw) : [];
          const merged = soloMio(key, mergeArraysById(localArr, data[field], key));
          localStorage.setItem(key, JSON.stringify(merged));
          if (key === 'gym_rutinas') yaBajo();
          console.log(`[sync] merged ${key}: local ${localArr.length} + remote ${data[field].length} → ${merged.length}`);
        } else if (key === CLAVE_OVERRIDES) {
          localStorage.setItem(key, bajarOverrides(data[field]));
          console.log(`[sync] merged ${key} por usuario`);
        } else {
          localStorage.setItem(key, JSON.stringify(soloMio(key, data[field])));
          console.log(`[sync] wrote ${key}`);
        }
      } catch (keyErr) {
        console.warn(`[sync] error processing ${key}:`, keyErr.message);
        fallos.push(`${key}: ${keyErr.message}`);
      }
    }

    repairStaleReferences();

    _suppressSync = false;
    if (fallos.length) {
      // Esto antes se tragaba: devolvia true igual y el estado quedaba en
      // "sincronizado" con los datos sin bajar.
      registrarErrorSync('No se pudieron bajar ' + fallos.length + ' de ' +
        Object.keys(SYNC_KEYS).length + ' bloques — ' + fallos.join(' | '));
      _setSyncStatus('error');
      console.warn('[sync] download finished WITH ERRORS:', fallos);
      return true;
    }
    limpiarErrorSync();
    // Y sacar el estado de 'error' si venia de un intento fallido: sin esto
    // una bajada limpia borraba el motivo guardado pero dejaba el cartel rojo
    // puesto para siempre.
    if (_syncStatus === 'error') _setSyncStatus(_dirtyKeys.size > 0 ? 'pending' : 'synced');
    console.log('[sync] downloaded all data');
    return true;
  } catch (err) {
    _suppressSync = false;
    // La bajada entera fallando —sin red, permisos, Firestore caido— tambien
    // tiene que quedar registrada. Devolver false a secas dejaba al usuario
    // con "Listo" y sin ninguna pista, que es por donde empezo todo esto.
    console.warn('[sync] download error:', err.message);
    if (!navigator.onLine) {
      // Estar sin red no es una falla que haya que investigar, y pisar
      // 'offline' con 'error' manda a buscar un problema que no existe.
      _setSyncStatus('offline');
      return false;
    }
    // Hay red pero el SDK dice que no: reconectarlo y volver a intentar una
    // sola vez. Es el caso del iPhone que vuelve de estar suspendido.
    if (!yaReintento && pareceDesconectado(err.message)) {
      console.log('[sync] el SDK se declara offline con red disponible, reconectando');
      if (await reconectarFirestore()) return downloadAllData(true);
    }
    // Con el codigo adelante: 'unavailable' es la red, 'permission-denied' es
    // otra cosa completamente, y el mensaje solo no los distingue. La proxima
    // vez que pase, el panel lo dice.
    registrarErrorSync('No se pudo bajar nada — [' + (err.code || 'sin código') + '] ' + err.message +
      (yaReintento ? ' (ya se habia reconectado y reintentado)' : ''));
    _setSyncStatus('error');
    return false;
  }
}

// ── Real-time listener ──────────────────

let _syncCallback = null;
let _pollTimer = null;
const POLL_MS = 60000;

export async function startRealtimeSync(onUpdate) {
  stopRealtimeSync();
  _syncCallback = onUpdate;

  const ref = getDocRef();
  if (!ref) return;

  const { doc, onSnapshot } = await fs();

  _unsubscribe = onSnapshot(doc(ref.db, 'users', ref.uid), (snap) => {
    if (!snap.exists()) return;

    const data = snap.data();
    _suppressSync = true;

    // try/finally: onUpdate() renders the app and can throw. Without this the
    // flag stays up and queueSync() silently drops every later change, so the
    // device stops uploading until a full reload.
    try {
      let changed = false;
      for (const [key, field] of Object.entries(SYNC_KEYS)) {
        if (data[field] === undefined || data[field] === null) continue;
        // A pending local upload wins for whole-value keys, but mergeable
        // arrays are unioned by id, so remote items are safe to take even
        // while dirty — matching what downloadAllData() does.
        if (_dirtyKeys.has(key) && !esFusionable(key)) continue;

        if (MERGEABLE_KEYS.has(key) && Array.isArray(data[field])) {
          const localRaw = localStorage.getItem(key);
          const localArr = localRaw ? JSON.parse(localRaw) : [];
          const merged = soloMio(key, mergeArraysById(localArr, data[field], key));
          const mergedJSON = JSON.stringify(merged);
          if (key === 'gym_rutinas') yaBajo();
          if (mergedJSON !== localRaw) {
            localStorage.setItem(key, mergedJSON);
            changed = true;
          }
        } else if (key === CLAVE_OVERRIDES) {
          const mergedJSON = bajarOverrides(data[field]);
          if (mergedJSON !== localStorage.getItem(key)) {
            localStorage.setItem(key, mergedJSON);
            changed = true;
          }
        } else {
          const remoteJSON = JSON.stringify(soloMio(key, data[field]));
          const localJSON = localStorage.getItem(key);
          if (remoteJSON !== localJSON) {
            localStorage.setItem(key, remoteJSON);
            changed = true;
          }
        }
      }

      if (changed) repairStaleReferences();

      if (changed && onUpdate) {
        onUpdate();
      }
    } finally {
      _suppressSync = false;
    }
  }, (err) => {
    console.warn('[sync] realtime error:', err.message);
  });

  _pollTimer = setInterval(async () => {
    if (!getCurrentUser() || !navigator.onLine || _suppressSync) return;
    try {
      const changed = await downloadAllData();
      if (changed && onUpdate) onUpdate();
    } catch {}
  }, POLL_MS);
}

export function stopRealtimeSync() {
  if (_unsubscribe) {
    _unsubscribe();
    _unsubscribe = null;
  }
  if (_pollTimer) {
    clearInterval(_pollTimer);
    _pollTimer = null;
  }
}

export function clearSyncState() {
  for (const key of Object.keys(_timers)) {
    clearTimeout(_timers[key]);
    delete _timers[key];
  }
  _dirtyKeys.clear();
  _suppressSync = false;
}

// ── Debounced sync trigger ──────────────

// Critical keys sync immediately (no debounce) to avoid data loss
const IMMEDIATE_SYNC = new Set(['gym_sesiones', 'gym_ejercicio_progresion', 'gym_rutinas']);

export function queueSync(key) {
  if (_suppressSync) return;
  if (!SYNC_KEYS[key]) return;
  if (!getCurrentUser()) return;

  _dirtyKeys.add(key);
  if (!getDocRef()) return;

  if (!navigator.onLine) {
    _setSyncStatus('offline');
    return;
  }

  _setSyncStatus('pending');
  clearTimeout(_timers[key]);

  if (IMMEDIATE_SYNC.has(key)) {
    // Sync immediately for critical data
    _setSyncStatus('syncing');
    uploadKey(key).then(() => {
      if (_dirtyKeys.size === 0) _setSyncStatus('synced');
    });
  } else {
    _timers[key] = setTimeout(() => {
      _setSyncStatus('syncing');
      uploadKey(key).then(() => {
        if (_dirtyKeys.size === 0) _setSyncStatus('synced');
      });
    }, DEBOUNCE_MS);
  }
}

export function isSyncAvailable() {
  return !!getCurrentUser();
}

// ── Flush on page unload ────────────────
function flushOnExit() {
  const keys = [..._dirtyKeys];
  if (keys.length === 0) return;
  for (const key of Object.keys(_timers)) {
    clearTimeout(_timers[key]);
    delete _timers[key];
  }
  // Try sendBeacon for reliability on page close
  const ref = getDocRef();
  if (ref && navigator.sendBeacon) {
    // Fall back to async upload — sendBeacon can't do Firestore directly
    keys.forEach(key => uploadKey(key));
  } else {
    keys.forEach(key => uploadKey(key));
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flushOnExit);
  window.addEventListener('pagehide', flushOnExit);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushOnExit();
    } else if (document.visibilityState === 'visible') {
      resyncOnResume();
    }
  });
}

let _onResumeCallback = null;
export function setOnResumeCallback(fn) { _onResumeCallback = fn; }

async function resyncOnResume() {
  if (!getCurrentUser()) return;
  if (!navigator.onLine) return;
  try {
    // iOS suspends the app in the background and kills the Firestore socket,
    // so the onSnapshot listener can come back deaf. Re-subscribing on resume
    // is what keeps two devices actually live rather than only correct after
    // a manual sync.
    //
    // Resuscribirse no alcanza si el SDK ya se dio por offline: el listener
    // nuevo nace sobre la misma conexion muerta. En ese caso se le reinicia
    // la red primero.
    //
    // Solo en ese caso. Apagar y prender la red en CADA vuelta a primer plano
    // es tirar la conexion sana decenas de veces por dia, y cada ciclo es una
    // ventana en la que algo puede fallar y dejar al cliente apagado. Si la
    // conexion esta bien, la bajada de abajo funciona; y si no lo esta,
    // downloadAllData() reconecta y reintenta por su cuenta.
    if (_syncStatus === 'error') await reconectarFirestore();
    if (_syncCallback) startRealtimeSync(_syncCallback);

    const changed = await downloadAllData();
    if (changed && _onResumeCallback) {
      _suppressSync = true;
      try {
        _onResumeCallback();
      } finally {
        _suppressSync = false;
      }
    }

    // Uploads that exhausted MAX_RETRIES stay in _dirtyKeys forever and are
    // never retried on their own. Resume is the natural moment to flush them:
    // the connection is usually back by now.
    if (_dirtyKeys.size > 0) {
      for (const key of _dirtyKeys) _retryCount[key] = 0;
      await _flushOfflineQueue();
      _setSyncStatus(_dirtyKeys.size > 0 ? 'pending' : 'synced');
    }
  } catch (e) {
    _suppressSync = false;
    console.warn('[sync] resync on resume failed:', e.message);
  }
}
