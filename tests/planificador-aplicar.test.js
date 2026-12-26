import { describe, it, expect } from 'vitest';
import { aplicarPlan } from '../src/planificador.js';

const tramo = { desde: '2026-12-15', hasta: '2026-12-31', dias: [1, 3, 5], lugar: 'ROCKO' };

describe('aplicarPlan', () => {
  it('los días del período que no se eligieron quedan libres', () => {
    const r = aplicarPlan({
      previo: {},
      nuevos: { '2026-12-28': { rutinaId: 'a', lugar: 'ROCKO' } },
      tramos: [{ ...tramo, desde: '2026-12-26', hasta: '2026-12-31' }],
    });
    expect(r['2026-12-26']).toEqual({ libre: true });   // sábado no elegido
    expect(r['2026-12-27']).toEqual({ libre: true });
    expect(r['2026-12-28'].rutinaId).toBe('a');
    expect(r['2026-12-31']).toEqual({ libre: true });
  });

  it('un día no elegido que ya tenía rutina (de fábrica o de un plan viejo) se limpia', () => {
    const r = aplicarPlan({
      previo: { '2026-12-26': { rutinaId: 'casa', lugar: 'CASA' } },
      nuevos: {}, tramos: [tramo],
    });
    expect(r['2026-12-26']).toEqual({ libre: true });
  });

  it('respeta lo manual, los descansos y los días con sesión', () => {
    const r = aplicarPlan({
      previo: {
        '2026-12-20': { rutinaId: 'm', manual: true },
        '2026-12-22': { rest: true },
        '2026-12-24': { rutinaId: 'hecha', lugar: 'CASA' },
      },
      nuevos: {}, tramos: [tramo],
      fechasConSesion: new Set(['2026-12-24', '2026-12-17']),
    });
    expect(r['2026-12-20'].manual).toBe(true);
    expect(r['2026-12-22'].rest).toBe(true);
    expect(r['2026-12-24'].rutinaId).toBe('hecha');
    expect(r['2026-12-17']).toBeUndefined();            // con sesión y sin asignación: no se inventa nada
  });

  it('no toca fechas fuera del período', () => {
    const r = aplicarPlan({
      previo: { '2026-12-10': { rutinaId: 'x', lugar: 'CASA' }, '2027-01-02': { rutinaId: 'y', lugar: 'CASA' } },
      nuevos: {}, tramos: [tramo],
    });
    expect(r['2026-12-10'].rutinaId).toBe('x');
    expect(r['2027-01-02'].rutinaId).toBe('y');
    expect(r['2026-12-09']).toBeUndefined();
  });

  it('al replanificar, un día libre no se conserva: manda el plan nuevo', () => {
    const primero = aplicarPlan({ previo: {}, nuevos: {}, tramos: [tramo] });
    expect(primero['2026-12-26']).toEqual({ libre: true });
    const segundo = aplicarPlan({
      previo: primero,
      nuevos: { '2026-12-26': { rutinaId: 'sab', lugar: 'ROCKO' } },
      tramos: [tramo],
    });
    expect(segundo['2026-12-26'].rutinaId).toBe('sab');
  });
});
