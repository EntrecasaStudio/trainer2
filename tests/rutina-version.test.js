import { describe, it, expect, vi } from 'vitest';

const mem = {};
vi.stubGlobal('localStorage', {
  getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; },
});
vi.stubGlobal('fetch', async () => ({ ok: false, json: async () => ({}) }));
const { mergeArraysById } = await import('../src/js/services/sync.js');
const { seedV2 } = await import('../src/seed.js');
const leer = () => JSON.parse(mem.gym_rutinas);

describe('un teléfono nuevo no pisa las rutinas de la nube', () => {
  it('en el primer arranque ni en los siguientes', async () => {
    for (let i = 0; i < 3; i++) {
      await seedV2();
      const local = leer();
      // Con y sin userModified: notas y etiquetas se guardan sin esa marca.
      const nube = local.map((r, j) => ({ ...r, notas: 'mía', updatedAt: '2026-03-01T00:00:00.000Z', ...(j % 2 ? { userModified: true } : {}) }));
      const junto = mergeArraysById(local, nube, 'gym_rutinas');
      expect(junto.filter(r => r.notas !== 'mía').map(r => r.nombre)).toEqual([]);
    }
  });

  it('una migración con fecha de hoy no le gana a una editada, y entre editadas gana la última', () => {
    const base = { id: '1', nombre: 'A', usuario: 'Nat', lugar: 'CASA' };
    const editada = { ...base, userModified: true, updatedAt: '2026-01-01' };
    const migrada = { ...base, updatedAt: '2026-09-09' };
    const otra = { ...editada, updatedAt: '2026-02-02' };
    expect(mergeArraysById([migrada], [editada], 'gym_rutinas')).toEqual([editada]);
    expect(mergeArraysById([editada], [migrada], 'gym_rutinas')).toEqual([editada]);
    expect(mergeArraysById([otra], [editada], 'gym_rutinas')).toEqual([otra]);
    expect(mergeArraysById([{ ...migrada, id: '2' }], [editada], 'gym_rutinas')).toEqual([editada]);
  });
});
