import { describe, it, expect, beforeEach, vi } from 'vitest';

const mem = {};
vi.stubGlobal('localStorage', {
  getItem: k => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: k => { delete mem[k]; },
  clear: () => Object.keys(mem).forEach(k => delete mem[k]),
});
const { filtrarDe, faltantes, KEY_PERSONA } = await import('../src/persona-datos.js');
const { store } = await import('../src/store.js');
const { seedV2 } = await import('../src/seed.js');
const { habilitarSync } = await import('../src/js/services/sync.js');

describe('una persona por cuenta', () => {
  beforeEach(() => { localStorage.clear(); habilitarSync(null); });

  it('separa listas, calendario y progresión sin tocar lo que es de los dos', () => {
    const r = [{ id: 1, usuario: 'Lean' }, { id: 2, usuario: 'Nat' }, { id: 3 }];
    expect(filtrarDe('gym_rutinas', r, 'Nat').map(x => x.id)).toEqual([2, 3]);
    expect(filtrarDe('gym_day_overrides', { Lean: { a: 1 }, Nat: { b: 2 } }, 'Nat')).toEqual({ Nat: { b: 2 } });
    expect(filtrarDe('gym_ejercicio_progresion', { Remo: { Lean: { x: 1 }, Nat: { y: 2 } }, Press: { Lean: {} } }, 'Nat'))
      .toEqual({ Remo: { Nat: { y: 2 } } });
    expect(filtrarDe('gym_lugares', [{ id: 'CASA' }], 'Nat')).toEqual([{ id: 'CASA' }]);
    expect(filtrarDe('gym_rutinas', r, null)).toBe(r);
  });

  for (const persona of ['Lean', 'Nat']) {
    it(`el seed no vuelve a meter a la otra persona (${persona}) y es estable`, async () => {
      vi.stubGlobal('fetch', async () => ({ ok: false, json: async () => ({}) }));
      for (let i = 0; i < 4; i++) await seedV2();   // las migraciones encadenadas tardan en asentarse
      const suyas = store.getAll(store.KEYS.rutinas).filter(r => r.usuario === persona).length;
      localStorage.setItem(KEY_PERSONA, JSON.stringify(persona));
      // Al separar la cuenta, el teléfono queda sólo con lo de esa persona.
      for (const k of [store.KEYS.rutinas, store.KEYS.overrides]) localStorage.setItem(k, JSON.stringify(filtrarDe(k, JSON.parse(localStorage.getItem(k)), persona)));
      await seedV2();
      const antes = localStorage.getItem('gym_rutinas');
      await seedV2();
      const rutinas = store.getAll(store.KEYS.rutinas);
      expect(new Set(rutinas.map(r => r.usuario))).toEqual(new Set([persona]));
      expect(rutinas.length).toBe(suyas);
      expect(localStorage.getItem('gym_rutinas')).toBe(antes);
      expect(Object.keys(store.getObj(store.KEYS.overrides))).toEqual([persona]);
    });
  }

  it('faltantes avisa si algo de la nube no llegó al teléfono', () => {
    const nube = {
      gym_rutinas: [{ id: '1', nombre: 'A', lugar: 'CASA', usuario: 'Nat', userModified: true }, { id: '2', nombre: 'B', usuario: 'Lean' }],
      gym_sesiones: [{ id: 's', usuario: 'Nat', fecha: '2026-12-28' }],
      gym_ejercicio_progresion: { Remo: { Nat: {} }, Curl: { Lean: {} } },
      gym_day_overrides: { Nat: { '2027-01-01': {} } },
    };
    expect(faltantes(nube, structuredClone(nube), 'Nat')).toEqual([]);
    const fabrica = { gym_rutinas: [{ id: '1', nombre: 'A', lugar: 'CASA', usuario: 'Nat' }] };
    expect(faltantes(nube, fabrica, 'Nat')).toHaveLength(4);
  });
});
