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
    return Array.isArray(valor) ? valor.filter(x => !x?.usuario || x.usuario === persona) : valor;
  }
  if (key === 'gym_day_overrides') return valor[persona] ? { [persona]: valor[persona] } : {};
  if (key === 'gym_ejercicio_progresion') {
    const out = {};
    for (const [ej, por] of Object.entries(valor)) if (por?.[persona]) out[ej] = { [persona]: por[persona] };
    return out;
  }
  return valor;
}

export function soloMio(key, valor) { return filtrarDe(key, valor, personaDeCuenta()); }
