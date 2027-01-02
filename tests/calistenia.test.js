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
const PARQUES = { CALISTENIA: 1, SIMON_BOLIVAR: 2 };
const de = lugar => JSON.parse(mem.gym_rutinas).filter(r => r.lugar === lugar);

it('las rutinas de parque aparecen una sola vez, con ejercicios que se pueden hacer ahí', async () => {
  for (let i = 0; i < 3; i++) await seedV2();
  for (const [lugar, n] of Object.entries(PARQUES)) {
    expect(esLugarConocido(lugar)).toBe(true);
    expect(de(lugar)).toHaveLength(n);
    for (const e of de(lugar).flatMap(r => r.circuitos).flatMap(c => c.ejercicios)) {
      const cat = EJERCICIOS_CATALOGO.find(x => x.nombre === e.nombre);
      expect(cat, e.nombre).toBeTruthy();
      expect(estaDisponible(cat, getEquipoDeLugar(lugar)), e.nombre).toBe(true);
    }
  }
});

it('el parque no ofrece máquinas de gimnasio', () => {
  const puede = n => estaDisponible(EJERCICIOS_CATALOGO.find(x => x.nombre === n), getEquipoDeLugar('SIMON_BOLIVAR'));
  expect(puede('Curl femoral')).toBe(false);
  expect(puede('Press de banca con barra')).toBe(false);
  expect(puede('Jalón en máquina de parque')).toBe(true);
});

it('llegan a un teléfono que ya tenía la app, y no pisan lo editado', async () => {
  mem.gym_rutinas = JSON.stringify(JSON.parse(mem.gym_rutinas).filter(r => r.lugar !== 'SIMON_BOLIVAR')
    .map(r => (r.lugar === 'CALISTENIA' ? { ...r, nombre: 'Parque', userModified: true } : r)));
  await seedV2();
  expect(de('SIMON_BOLIVAR')).toHaveLength(2);
  expect(de('CALISTENIA').map(r => r.nombre)).toEqual(['Parque']);
});
