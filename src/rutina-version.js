// Entre dos copias de la misma rutina, cuál vale.
//
// La fecha sola no alcanza. Un teléfono recién instalado crea las rutinas de
// fábrica, y las migraciones ponen la fecha de hoy: por fecha le ganaban a las
// que se habían editado antes y las pisaban también en la nube.
export const KEY_DE_FABRICA = 'gym_de_fabrica';

/** true si `a` reemplaza a `b`. En empate queda `b`. */
export function reemplaza(a, b) {
  if (!!a.userModified !== !!b.userModified) return !!a.userModified;
  // `updatedAt` vacío es de fábrica: no vale tampoco la fecha de creación.
  const fecha = (x) => (x.updatedAt === '' ? '' : x.updatedAt || x.deletedAt || x.creada || '');
  return fecha(a) > fecha(b);
}

// Mientras el teléfono no haya bajado nada de la nube, sus rutinas son las de
// fábrica: van sin fecha, así cualquier copia de la nube les gana.
export const esDeFabrica = () => localStorage.getItem(KEY_DE_FABRICA) === '1';
export const marcarDeFabrica = () => localStorage.setItem(KEY_DE_FABRICA, '1');
export const yaBajo = () => localStorage.removeItem(KEY_DE_FABRICA);
