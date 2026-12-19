// Tests del generador: lo nuevo son las marcas a mano (quiero / no quiero) y el
// reparto por grupo muscular. Lo demás se cubre de refilón porque cualquier
// regresión ahí rompe estos mismos casos.
import { describe, it, expect, vi } from 'vitest';

// getEquipoDeLugar lee de localStorage a través de lugares.js. Acá no interesa
// el equipamiento: se generan programas sin filtro de lugar (equipo === null),
// que es lo que devuelve para un lugar que no existe.
vi.mock('../src/lugares.js', () => ({ getEquipoDeLugar: () => null }));

const { generarPrograma, distribucionDeUsuario, normalizarDistribucion } =
  await import('../src/generador.js');
const { EJERCICIOS_CATALOGO, findEjercicio } = await import('../src/ejercicios-catalogo.js');

const nombres = (res) => res.rutinas
  .flatMap(r => r.circuitos.flatMap(c => c.ejercicios.map(e => e.nombre)));

const base = { usuario: 'Lean', letras: 10, dias: [1], lugarPorDia: {}, semilla: 7 };

describe('excluidos', () => {
  it('no coloca un ejercicio excluido en ninguna rutina', () => {
    const sin = generarPrograma(base);
    const usados = [...new Set(nombres(sin))];
    // Se excluyen los cinco más usados, que son los que más cuesta sacar.
    const veces = {};
    nombres(sin).forEach(n => { veces[n] = (veces[n] || 0) + 1; });
    const top = usados.sort((a, b) => veces[b] - veces[a]).slice(0, 5);
    expect(top.length).toBe(5);

    const con = generarPrograma({ ...base, excluidos: top });
    const salieron = nombres(con);
    for (const n of top) expect(salieron).not.toContain(n);
  });

  it('un excluido tampoco se elige como ancla', () => {
    const sin = generarPrograma(base);
    expect(sin.anclas.length).toBeGreaterThan(0);
    const con = generarPrograma({ ...base, excluidos: sin.anclas });
    for (const a of sin.anclas) expect(con.anclas).not.toContain(a);
  });

  it('sigue llenando los circuitos aunque se excluya un grupo entero', () => {
    const dePecho = EJERCICIOS_CATALOGO.filter(e => e.grupo === 'Pecho').map(e => e.nombre);
    const res = generarPrograma({ ...base, excluidos: dePecho });
    expect(nombres(res).some(n => findEjercicio(n)?.grupo === 'Pecho')).toBe(false);
    // Los días no quedan vacíos: los circuitos de pecho se llenan con el otro
    // grupo que admiten (PECHO·HOMBROS admite Hombros).
    expect(nombres(res).length).toBeGreaterThan(100);
  });
});

describe('obligatorios', () => {
  it('coloca lo pedido aunque no sea candidato natural', () => {
    // Plancha: Core, peso corporal. No califica como ancla automática
    // (GRUPOS_ANCLA no incluye Core y no es cargable).
    const res = generarPrograma({ ...base, obligatorios: ['Plancha'] });
    expect(nombres(res)).toContain('Plancha');
    expect(res.obligatorios['Plancha']).toBeGreaterThan(0);
  });

  it('lo repite espaciado, como un ancla', () => {
    const res = generarPrograma({ ...base, obligatorios: ['Plancha'], aparicionesPorAncla: 4 });
    expect(res.obligatorios['Plancha']).toBeGreaterThan(1);
  });

  it('el excluido le gana al obligatorio si se marcan los dos', () => {
    const res = generarPrograma({ ...base, obligatorios: ['Plancha'], excluidos: ['Plancha'] });
    expect(nombres(res)).not.toContain('Plancha');
  });

  it('avisa, sin romperse, si el nombre no existe', () => {
    const res = generarPrograma({ ...base, obligatorios: ['Ejercicio inventado'] });
    expect(res.avisos.some(a => a.tipo === 'obligatorio_desconocido')).toBe(true);
    expect(res.rutinas.length).toBe(20);
  });

  it('no gasta el presupuesto de anclas dos veces en el mismo ejercicio', () => {
    const sin = generarPrograma({ ...base, anclas: 6 });
    const unAncla = sin.anclas[0];
    const con = generarPrograma({ ...base, anclas: 6, obligatorios: [unAncla] });
    // El obligatorio ya no cuenta como ancla automática, así que las automáticas
    // siguen siendo 6 y ninguna repite al obligatorio.
    expect(con.anclas).not.toContain(unAncla);
    expect(con.anclas.length).toBe(6);
  });
});

describe('reparto por grupo', () => {
  it('mide el reparto de las rutinas que ya existen', () => {
    const rutinas = [{
      usuario: 'Lean', lugar: 'CASA', circuitos: [
        { nombre: 'C1', ejercicios: [{ nombre: 'Press de banca con barra' }, { nombre: 'Flexiones' }] },
        { nombre: 'C2', ejercicios: [{ nombre: 'Sentadilla con barra' }, { nombre: 'Plancha' }] },
      ],
    }];
    const d = distribucionDeUsuario(rutinas, 'Lean');
    expect(d.slots).toBe(4);
    expect(d.porGrupo['Pecho']).toBeCloseTo(0.5, 5);
    expect(Object.values(d.porGrupo).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
  });

  it('devuelve null cuando no hay de dónde medir', () => {
    expect(distribucionDeUsuario([], 'Lean')).toBeNull();
    expect(distribucionDeUsuario([{ usuario: 'Nat', circuitos: [] }], 'Lean')).toBeNull();
  });

  it('normaliza descartando ceros y negativos', () => {
    expect(normalizarDistribucion({ a: 30, b: 10, c: 0, d: -5 }))
      .toEqual({ a: 0.75, b: 0.25 });
    expect(normalizarDistribucion({ a: 0 })).toBeNull();
    expect(normalizarDistribucion(null)).toBeNull();
  });

  it('mueve el reparto hacia el objetivo', () => {
    const neutro = generarPrograma(base);
    const pct = g => (neutro.distribucion.lograda[g] || 0);
    // Se pide el doble de lo que salió solo, en un grupo que las plantillas
    // admiten en varios circuitos.
    const objetivo = {};
    for (const g of Object.keys(neutro.distribucion.lograda)) objetivo[g] = pct(g) * 100;
    objetivo['Core'] = pct('Core') * 200;
    const sesgado = generarPrograma({ ...base, distribucion: objetivo });
    expect(sesgado.distribucion.lograda['Core']).toBeGreaterThan(pct('Core'));
  });

  it('un grupo en 0 casi desaparece, pero no deja circuitos vacíos', () => {
    const neutro = generarPrograma(base);
    const objetivo = {};
    for (const g of Object.keys(neutro.distribucion.lograda)) objetivo[g] = 20;
    objetivo['Brazos'] = 0;
    const res = generarPrograma({ ...base, distribucion: objetivo });
    expect(res.distribucion.lograda['Brazos'] || 0)
      .toBeLessThan(neutro.distribucion.lograda['Brazos']);
    expect(nombres(res).length).toBe(nombres(neutro).length);
  });

  it('avisa cuando el objetivo es inalcanzable', () => {
    // 90% de Pecho es imposible: un solo circuito de press lo admite.
    const res = generarPrograma({ ...base, distribucion: { Pecho: 90, Piernas: 10 } });
    expect(res.avisos.some(a => a.tipo === 'reparto_inalcanzable' && a.grupo === 'Pecho')).toBe(true);
  });

  it('sin objetivo no cambia nada respecto de antes', () => {
    const a = generarPrograma(base);
    const b = generarPrograma({ ...base, distribucion: null });
    expect(nombres(a)).toEqual(nombres(b));
  });

  it('el reparto logrado suma 1 y no cuenta el HIIT', () => {
    const res = generarPrograma({ ...base, hiit: { activo: true, ejercicios: 3 } });
    const suma = Object.values(res.distribucion.lograda).reduce((a, b) => a + b, 0);
    expect(suma).toBeCloseTo(1, 5);
    expect(res.distribucion.lograda['HIIT']).toBeUndefined();
    // Y el HIIT igual está en las rutinas.
    expect(res.rutinas[0].circuitos.some(c => c.nombre === 'HIIT')).toBe(true);
  });
});
