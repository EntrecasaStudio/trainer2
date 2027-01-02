import { it, expect, vi } from 'vitest';
const mem = {};
vi.stubGlobal('localStorage', {
  getItem: k => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: k => { delete mem[k]; },
});
vi.stubGlobal('fetch', async () => ({ ok: false }));
const { seedV2 } = await import('../src/seed.js');
const { EJERCICIOS_CATALOGO } = await import('../src/ejercicios-catalogo.js');
const { estaDisponible } = await import('../src/equipamiento.js');
const { getEquipoDeLugar, esLugarConocido } = await import('../src/lugares.js');
const suyas = () => JSON.parse(mem.gym_rutinas).filter(r => r.lugar === 'CALISTENIA');

it('Calistenia aparece una sola vez, con ejercicios que se pueden hacer ahí', async () => {
  for (let i = 0; i < 3; i++) await seedV2();
  expect(esLugarConocido('CALISTENIA')).toBe(true);
  expect(suyas()).toHaveLength(1);
  for (const e of suyas()[0].circuitos.flatMap(c => c.ejercicios)) {
    const cat = EJERCICIOS_CATALOGO.find(x => x.nombre === e.nombre);
    expect(cat, e.nombre).toBeTruthy();
    expect(estaDisponible(cat, getEquipoDeLugar('CALISTENIA')), e.nombre).toBe(true);
  }
});

it('llega a un teléfono que ya tenía la app, y no pisa lo editado', async () => {
  mem.gym_rutinas = JSON.stringify(JSON.parse(mem.gym_rutinas).filter(r => r.lugar !== 'CALISTENIA'));
  await seedV2();
  expect(suyas()).toHaveLength(1);
  mem.gym_rutinas = JSON.stringify(JSON.parse(mem.gym_rutinas).map(r => (r.lugar === 'CALISTENIA' ? { ...r, nombre: 'Parque', userModified: true } : r)));
  await seedV2();
  expect(suyas().map(r => r.nombre)).toEqual(['Parque']);
});
