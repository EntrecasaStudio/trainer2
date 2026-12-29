// De quién es cada dato.
//
// Una cuenta de Google es de UNA persona (`gym_cuenta_persona`). Mientras esté
// puesta, este teléfono guarda sólo lo de esa persona. Si no está, la cuenta es
// la vieja compartida y conviven los datos de los dos.
//
// El filtro corre en los dos embudos de escritura local (store.set y las
// bajadas de sync.js), no en cada vista: el seed y los datos remotos todavía
// traen a los dos.
export const PERSONAS = ['Lean', 'Nat'];
export const KEY_PERSONA = 'gym_cuenta_persona';

export function personaDeCuenta() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY_PERSONA) || 'null');
    return PERSONAS.includes(p) ? p : null;
  } catch { return null; }
}

const LISTAS = new Set(['gym_rutinas', 'gym_sesiones', 'gym_cambios_rutina']);

export function filtrarDe(key, valor, persona) {
  if (!persona || !valor || typeof valor !== 'object') return valor;
  if (LISTAS.has(key)) {
    return Array.isArray(valor) ? valor.filter(x => !PERSONAS.includes(x?.usuario) || x.usuario === persona) : valor;
  }
  if (key === 'gym_day_overrides') return valor[persona] ? { [persona]: valor[persona] } : {};
  if (key === 'gym_ejercicio_progresion') {
    const out = {};
    for (const [ej, por] of Object.entries(valor)) if (por?.[persona]) out[ej] = { [persona]: por[persona] };
    return out;
  }
  return valor;
}

// Firestore devuelve las claves de los mapas en otro orden.
const canon = (v) => (Array.isArray(v) ? v.map(canon)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v);
export const iguales = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

/**
 * Qué hay de `persona` en la nube que este teléfono todavía no tiene.
 * `nube` y `local` van por clave local ({ gym_rutinas: […], … }). [] = está todo.
 */
export function faltantes(nube, local, persona) {
  const out = [];
  for (const [key, crudo] of Object.entries(nube)) {
    if (crudo === undefined || crudo === null) continue;
    const a = filtrarDe(key, crudo, persona), b = filtrarDe(key, local[key], persona);
    if (Array.isArray(a)) {
      const tengo = new Map((b || []).map(x => [x.id ?? x.nombre, x]));
      const nombre = (x) => `${x.nombre}__${x.lugar}`;
      const nombres = new Set((b || []).map(nombre));
      for (const x of a) {
        const mio = tengo.get(x.id ?? x.nombre);
        // Dos rutinas con el mismo nombre se juntan en una: no es una pérdida.
        if (!mio && key === 'gym_rutinas' && nombres.has(nombre(x))) continue;
        if (!mio) out.push(`${key}: ${x.nombre || x.fecha || x.id}`);
        else if (key === 'gym_rutinas' && x.userModified && !mio.userModified) out.push(`${key}: ${x.nombre} sin tus cambios`);
      }
    } else if (key === 'gym_ejercicio_progresion') {
      for (const ej of Object.keys(a)) if (!b?.[ej]) out.push(`peso: ${ej}`);
    } else if (key === 'gym_day_overrides') {
      if (Object.keys(a[persona] || {}).length && !Object.keys(b?.[persona] || {}).length) out.push('calendario');
    }
  }
  return out;
}

export function soloMio(key, valor) { return filtrarDe(key, valor, personaDeCuenta()); }
