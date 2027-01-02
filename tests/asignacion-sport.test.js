import { it, expect, vi, beforeEach } from 'vitest';

// Una rutina de Sport puesta a mano desaparecía al reabrir la app y en su lugar
// aparecía una de Casa.
const mem = {};
vi.stubGlobal('localStorage', {
  getItem: k => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: k => { delete mem[k]; },
});
vi.stubGlobal('fetch', async () => ({ ok: false }));
const { seedV2 } = await import('../src/seed.js');

beforeEach(() => { for (const k of Object.keys(mem)) delete mem[k]; });

it('un día asignado a Sport sobrevive a reabrir la app', async () => {
  await seedV2();
  const rutinas = JSON.parse(mem.gym_rutinas);
  const ov = JSON.parse(mem.gym_day_overrides);
  for (const usuario of ['Lean', 'Nat']) {
    const r = rutinas.find(x => x.usuario === usuario && x.lugar === 'SPORT_FITNESS' && x.foco === 'press');
    expect(r).toBeTruthy();
    ov[usuario]['2027-01-02'] = { rutinaId: r.id, tipo: r.foco, lugar: r.lugar };
  }
  mem.gym_day_overrides = JSON.stringify(ov);
  for (let i = 0; i < 3; i++) await seedV2();
  const despues = JSON.parse(mem.gym_day_overrides);
  for (const usuario of ['Lean', 'Nat']) expect(despues[usuario]['2027-01-02']).toEqual(ov[usuario]['2027-01-02']);
});
