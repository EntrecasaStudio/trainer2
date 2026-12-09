// Ejercicios cuyo campo `equipo` acepta un implemento que la descripción no
// nombra.
//
// El campo y el texto se escriben en momentos distintos y se desincronizan: al
// ampliar `equipo` para aceptar la barra, 29 descripciones quedaron nombrando
// menos implementos de los que el ejercicio admite. Desde que la ficha muestra
// el equipo en chips, esa diferencia se ve de frente.
//
// Sólo mira grupos con ALTERNATIVAS: si un grupo tiene una sola opción y el
// texto no la nombra, no se le está escondiendo nada a nadie.
//
//   node .claude/auditar-descripciones.mjs
//
// Falso positivo conocido: no reconoce "la barra —recta o Z—" como mención de
// la barra Z, así que reporta 'Bíceps curl con barra'.
//
// Lo que NO cubre:
//
//  · La dirección contraria —que la descripción ofrezca equipo que el campo no
//    acepta—. Ahí casi todo es carga OPCIONAL sobre un ejercicio de peso
//    corporal (zancadas, step up, sentadilla sumo), que necesita un
//    `equipoOpcional` que todavía no existe. Y da muchos falsos positivos:
//    "cuerda" es el accesorio de la polea y "barra" es la de dominadas.
//
//  · La convención de carga. Cuando una entrada acepta barra Y mancuernas, el
//    número que se registra cambia de significado —con dos mancuernas se anota
//    el peso de UNA, con barra el total—, y eso hay que decirlo en el texto.
//    Para revisarlo: las entradas con 'barra' junto a 'mancuernas' o
//    'kettlebell' en el MISMO grupo.

import { EJERCICIOS_CATALOGO } from '../src/ejercicios-catalogo.js';

// Qué palabra tiene que aparecer para dar por nombrado cada ítem. Los que no se
// nombran nunca en una descripción (espacio, colchoneta) quedan afuera.
const PALABRA = {
  mancuernas: /mancuerna/i,
  kettlebell: /kettlebell|pesa rusa/i,
  discos: /disco|plato/i,
  barra: /\bbarra\b/i,
  barra_z: /barra z/i,
  balon_medicinal: /bal[óo]n|wall ball|medicinal/i,
  polea: /polea/i,
  maquina_fuerza: /m[áa]quina|prensa/i,
  smith: /smith|multipower/i,
  banco_plano: /banco/i,
  banco_regulable: /banco/i,
  rack: /rack|soporte/i,
  barra_dominadas: /barra|dominada/i,
  paralelas: /paralela/i,
  cajon: /caj[óo]n|step|silla|banco|escal[óo]n/i,
  escaleras: /escal[óo]n|escalera/i,
  trx: /trx|suspensi[óo]n|anilla/i,
  bandas: /banda/i,
  loop_band: /banda|loop|circular/i,
  chaleco: /chaleco/i,
  tobilleras: /tobillera/i,
  ab_wheel: /rueda|ab wheel/i,
  sliders: /slider|trapo|deslizante/i,
  cuerda: /cuerda|soga/i,
};

const filas = [];
for (const e of EJERCICIOS_CATALOGO) {
  if (!Array.isArray(e.equipo)) continue;
  const d = e.descripcion || '';
  for (const grupo of e.equipo) {
    if (grupo.length < 2) continue;
    const faltan = grupo.filter(k => PALABRA[k] && !PALABRA[k].test(d));
    const nombrados = grupo.filter(k => PALABRA[k] && PALABRA[k].test(d));
    // Con cero nombrados no es desincronización, es una descripción que no
    // habla de equipo; con cero faltantes está todo dicho.
    if (faltan.length && nombrados.length) filas.push({ e, grupo, faltan, nombrados });
  }
}

console.log('Ejercicios con alternativas de equipo que la descripción no nombra: ' + filas.length + '\n');
for (const f of filas) {
  console.log('• ' + f.e.nombre);
  console.log('    acepta: ' + f.grupo.join(' o ') +
              '   |   nombra: ' + f.nombrados.join(', ') +
              '   |   FALTA: ' + f.faltan.join(', '));
}
if (!filas.length) console.log('(nada que corregir)');
