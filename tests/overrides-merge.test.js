import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock localStorage
const localStore = {};
const localStorageMock = {
  getItem: vi.fn(key => localStore[key] || null),
  setItem: vi.fn((key, value) => { localStore[key] = value; }),
  removeItem: vi.fn(key => { delete localStore[key]; }),
  clear: vi.fn(() => { Object.keys(localStore).forEach(k => delete localStore[k]); }),
};
vi.stubGlobal('localStorage', localStorageMock);

const { mergeOverrides, separarSellos } = await import('../src/js/services/sync.js');
const { store, setSellarOverrides } = await import('../src/store.js');

const KEY = 'gym_day_overrides';
const KEY_TS = 'gym_day_overrides_ts';
const sellos = () => JSON.parse(localStore[KEY_TS] || '{}');

describe('Fusión del calendario por usuario', () => {
  beforeEach(() => {
    localStorageMock.clear();
    setSellarOverrides(true);
  });

  it('cada usuario conserva su calendario: el iPad planifica a Lean y el iPhone a Nat', () => {
    const local = { Lean: { '2026-12-07': { rutinaId: 'a' } }, Nat: { '2026-12-01': { rutinaId: 'viejo' } } };
    const remoto = { Lean: { '2026-12-01': { rutinaId: 'viejo' } }, Nat: { '2026-12-09': { rutinaId: 'b' } } };
    const { datos } = mergeOverrides(
      local, { Lean: '2026-12-13T10:00:00Z' },
      remoto, { Nat: '2026-12-13T11:00:00Z' },
    );
    expect(datos.Lean).toEqual({ '2026-12-07': { rutinaId: 'a' } });
    expect(datos.Nat).toEqual({ '2026-12-09': { rutinaId: 'b' } });
  });

  it('un empate lo gana el remoto, así el teléfono viejo sin sello no pisa al que está bien', () => {
    const local = { Lean: { '2026-11-01': { rutinaId: 'viejo' } } };
    const remoto = { Lean: { '2026-12-11': { rutinaId: 'nuevo' } } };
    expect(mergeOverrides(local, {}, remoto, {}).datos.Lean)
      .toEqual({ '2026-12-11': { rutinaId: 'nuevo' } });
  });

  it('lo local gana solo con un sello estrictamente más nuevo', () => {
    const local = { Lean: { x: 1 } };
    const remoto = { Lean: { y: 2 } };
    const t = '2026-12-13T10:00:00Z';
    expect(mergeOverrides(local, { Lean: t }, remoto, { Lean: t }).datos.Lean).toEqual({ y: 2 });
    expect(mergeOverrides(local, { Lean: '2026-12-13T10:00:01Z' }, remoto, { Lean: t }).datos.Lean).toEqual({ x: 1 });
  });

  it('un usuario que existe de un solo lado se conserva', () => {
    const { datos } = mergeOverrides({ Nat: { a: 1 } }, {}, { Lean: { b: 2 } }, {});
    expect(Object.keys(datos).sort()).toEqual(['Lean', 'Nat']);
  });

  it('borrar una fecha viaja: el calendario del usuario se reemplaza, no se une', () => {
    // El planificador borra las fechas del tramo al replanificar. Si se
    // fusionara por fecha, volverían desde el otro dispositivo.
    const local = { Lean: { '2026-12-07': { rutinaId: 'a' } } };
    const remoto = { Lean: { '2026-12-07': { rutinaId: 'a' }, '2026-12-09': { rutinaId: 'b' } } };
    const { datos } = mergeOverrides(local, { Lean: '2026-12-13T12:00:00Z' }, remoto, { Lean: '2026-12-13T11:00:00Z' });
    expect(datos.Lean['2026-12-09']).toBeUndefined();
  });

  it('separarSellos deja el dato limpio y no devuelve _sellos como usuario', () => {
    const { datos, sellos: s } = separarSellos({ Lean: { a: 1 }, _sellos: { Lean: 't' } });
    expect(datos).toEqual({ Lean: { a: 1 } });
    expect(s).toEqual({ Lean: 't' });
  });

  it('separarSellos tolera un documento viejo sin sellos', () => {
    expect(separarSellos({ Lean: { a: 1 } })).toEqual({ datos: { Lean: { a: 1 } }, sellos: {} });
    expect(separarSellos(null)).toEqual({ datos: {}, sellos: {} });
  });
});

describe('Sellado del calendario', () => {
  beforeEach(() => {
    localStorageMock.clear();
    setSellarOverrides(true);
  });

  it('sella solo al usuario que cambió', () => {
    store.set(KEY, { Lean: { a: 1 }, Nat: { b: 2 } });
    const primero = sellos();
    expect(Object.keys(primero).sort()).toEqual(['Lean', 'Nat']);

    store.set(KEY, { Lean: { a: 1, c: 3 }, Nat: { b: 2 } });
    const segundo = sellos();
    expect(segundo.Nat).toBe(primero.Nat);
    expect(segundo.Lean >= primero.Lean).toBe(true);
  });

  it('una escritura idéntica no mueve ningún sello', () => {
    store.set(KEY, { Lean: { a: 1 } });
    const antes = sellos();
    store.set(KEY, { Lean: { a: 1 } });
    expect(sellos()).toEqual(antes);
  });

  it('borrar al usuario entero también sella', () => {
    store.set(KEY, { Lean: { a: 1 }, Nat: { b: 2 } });
    const antes = sellos().Nat;
    store.set(KEY, { Lean: { a: 1 } });
    expect(sellos().Nat >= antes).toBe(true);
  });

  it('el seed no sella: sus escrituras no son intención del usuario', () => {
    setSellarOverrides(false);
    store.set(KEY, { Lean: { a: 1 } });
    expect(localStore[KEY_TS]).toBeUndefined();
    setSellarOverrides(true);
  });

  it('otras claves no tocan los sellos', () => {
    store.set('gym_theme', 'dark');
    expect(localStore[KEY_TS]).toBeUndefined();
  });
});
