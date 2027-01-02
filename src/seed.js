import { reemplaza, esDeFabrica, marcarDeFabrica } from './rutina-version.js';
import { store, adelgazarSesion, setSellarOverrides } from './store.js';
import { formatDateISO, getCycleWeek, getFocusForDay, getISODayOfWeek, getRioFocusForSaturday } from './utils/calendar.js';
import { findEjercicio } from './ejercicios-catalogo.js';
import { rutinasDeLugar } from './planificador.js';
import { keywordUsaPeso } from './utils/inferUsaPeso.js';

const BACKUP_URL_REMOTE = 'https://raw.githubusercontent.com/EntrecasaStudio/trainer2/main/data/backup-v1.json';
const BACKUP_URL_LOCAL = './data/backup-v1.json';

function uid() { return crypto.randomUUID(); }

function getThisMonday() {
  const d = new Date();
  const dow = d.getDay();
  d.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

function ej(nombre, series = 2, reps = '8-12', opts = {}) {
  return { id: uid(), nombre, series, reps, tipo: opts.tipo || 'fuerza', ...opts };
}


function circuito(numero, nombre, ejercicios) {
  return { id: uid(), numero, nombre, ejercicios };
}

function stableId(nombre, usuario, lugar) {
  return `${lugar}-${usuario}-${nombre}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function rutina(numero, nombre, usuario, foco, semana_ciclo, circuitos) {
  return {
    id: stableId(nombre, usuario, 'SF'), numero, nombre, usuario,
    lugar: 'SPORT_FITNESS', tipo: 'gimnasio', foco, semana_ciclo,
    circuitos, updatedAt: new Date().toISOString(), pendingSync: false,
  };
}

function createLeanRoutines() {
  return [
    // Press A — semana 1 — Hammer (guiada) → inclinado mancuernas (estabilidad)
    rutina('#001', 'Press A — Pecho + Brazos', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Plancha', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press Hammer'), ej('Fondos de pecho suspendido en maquina')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado con mancuernas'), ej('Pecho con polea doble')]),
      circuito(4, 'HOMBROS', [ej('Press militar'), ej('Vuelos laterales')]),
      circuito(5, 'BRAZOS', [ej('Bíceps curl con barra'), ej('Triceps con polea')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press B — semana 1 — Banca (estabilidad) → inclinado máquina (guiada)
    rutina('#002', 'Press B — Pecho + Hombros', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Zancadas'), ej('Sentadilla sumo'), ej('Dead bug', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press de banca con barra'), ej('Pecho con polea doble')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado en máquina'), ej('Aperturas con mancuernas')]),
      circuito(4, 'HOMBROS', [ej('Empuje de hombros con barra en banco'), ej('Face pulls')]),
      circuito(5, 'BRAZOS', [ej('Vuelos laterales'), ej('Extensión de triceps sobre cabeza')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press C — semana 2 — Hammer (guiada) en pecho secundario
    rutina('#003', 'Press C — Hombros + Pecho', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Pallof press', 2, '30s')]),
      circuito(2, 'HOMBROS', [ej('Press militar'), ej('Empuje de hombros con barra en banco')]),
      circuito(3, 'HOMBROS ALT', [ej('Vuelos laterales'), ej('Face pulls')]),
      circuito(4, 'PECHO', [ej('Press Hammer'), ej('Press inclinado con mancuernas')]),
      circuito(5, 'BRAZOS', [ej('Triceps con polea'), ej('Bíceps curl con barra')]),
      circuito(6, 'HIIT', [ej('Burpees', 3, 10), ej('Sentadilla con salto', 3, 12), ej('Caminata a plancha', 3, 8)]),
    ]),
    // Press D — semana 2 — Banca (estabilidad) → inclinado máquina (guiada)
    rutina('#004', 'Press D — Pecho + Brazos', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Zancadas'), ej('Sentadilla sumo'), ej('Espinales con disco', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press de banca con barra'), ej('Aperturas con mancuernas')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado en máquina'), ej('Fondos de pecho suspendido en maquina')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl con barra'), ej('Biceps en banco')]),
      circuito(5, 'BRAZOS ALT', [ej('Triceps con polea'), ej('Flexiones diamante', 2, '12')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press E — semana 1
    rutina('#005', 'Press E — Hombros + Brazos', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Peso muerto con barra'), ej('Sentadilla con barra'), ej('Complex', 2, '30s')]),
      circuito(2, 'HOMBROS', [ej('Press militar'), ej('Vuelos laterales')]),
      circuito(3, 'HOMBROS ALT', [ej('Empuje de hombros con barra en banco'), ej('Face pulls')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(5, 'BRAZOS ALT', [ej('Triceps con polea'), ej('Extensión de triceps sobre cabeza')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull A — semana 1
    rutina('#006', 'Pull A — Espalda + Hombros', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Plancha', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Dominadas abiertas'), ej('Remo en maquina')]),
      circuito(3, 'ESPALDA ALT', [ej('Remo'), ej('Jalón al pecho')]),
      circuito(4, 'HOMBROS', [ej('Face pulls'), ej('Elevaciones de hombro adelante')]),
      circuito(5, 'BRAZOS', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(6, 'HIIT', [ej('Saltos al cajón', 3, 10), ej('Mountain climbers', 3, 15), ej('Burpees', 3, 8)]),
    ]),
    // Pull B — semana 1
    rutina('#007', 'Pull B — Espalda + Brazos', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Zancadas'), ej('Sentadilla sumo'), ej('Dead bug', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Remo en maquina'), ej('Dominadas abiertas')]),
      circuito(3, 'ESPALDA ALT', [ej('Jalón al pecho'), ej('Remo alto en polea')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl con barra'), ej('Biceps en banco')]),
      circuito(5, 'BRAZOS ALT', [ej('Bíceps curl martillo'), ej('Biceps alto en polea')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull C — semana 2
    rutina('#008', 'Pull C — Espalda + Hombros', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto con barra'), ej('Pallof press', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Dominadas abiertas'), ej('Jalón al pecho')]),
      circuito(3, 'ESPALDA ALT', [ej('Remo en maquina'), ej('Remo')]),
      circuito(4, 'HOMBROS', [ej('Face pulls'), ej('Vuelos laterales')]),
      circuito(5, 'BRAZOS', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull D — semana 2
    rutina('#009', 'Pull D — Espalda + Brazos', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Zancadas'), ej('Sentadilla sumo'), ej('Espinales con disco', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Remo en maquina'), ej('Remo alto en polea')]),
      circuito(3, 'ESPALDA ALT', [ej('Jalón al pecho'), ej('Dominadas abiertas')]),
      circuito(4, 'BRAZOS', [ej('Biceps en banco'), ej('Biceps alto en polea')]),
      circuito(5, 'BRAZOS ALT', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(6, 'HIIT', [ej('Estocada con salto', 3, 10), ej('Jumping jacks', 3, 20), ej('Abs complex', 3, 1)]),
    ]),
    // Pull E — semana 1
    rutina('#010', 'Pull E — Espalda + Hombros', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Peso muerto con barra'), ej('Sentadilla con barra'), ej('Complex', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Dominadas abiertas'), ej('Remo en maquina')]),
      circuito(3, 'ESPALDA ALT', [ej('Jalón al pecho'), ej('Remo')]),
      circuito(4, 'HOMBROS', [ej('Face pulls'), ej('Elevaciones de hombro adelante')]),
      circuito(5, 'BRAZOS', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // ── NEW ROUTINES ──────────────────────────────────────────────────────────
    // Press F — semana 2 — Hammer (guiada) → inclinado mancuernas (estabilidad)
    rutina('#021', 'Press F — Pecho + Hombros', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Prensa de piernas'), ej('Sentadilla búlgara'), ej('Plancha lateral', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press Hammer'), ej('Aperturas con mancuernas')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado con mancuernas'), ej('Pullover con mancuerna')]),
      circuito(4, 'HOMBROS', [ej('Arnold press'), ej('Vuelos laterales')]),
      circuito(5, 'BRAZOS', [ej('Fondos en banco', 2, '12'), ej('Triceps con polea')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press G — semana 1 — Banca (estabilidad) en pecho secundario
    rutina('#022', 'Press G — Hombros + Pecho', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Extensión de cuádriceps'), ej('Curl femoral'), ej('Crunch en polea')]),
      circuito(2, 'HOMBROS', [ej('Arnold press'), ej('Elevaciones de hombro hacia arriba')]),
      circuito(3, 'HOMBROS ALT', [ej('Elevaciones de hombro adelante'), ej('Face pulls')]),
      circuito(4, 'PECHO', [ej('Press de banca con barra'), ej('Press inclinado en máquina')]),
      circuito(5, 'BRAZOS', [ej('Extensión de triceps sobre cabeza'), ej('Fondos en banco', 2, '12')]),
      circuito(6, 'HIIT', [ej('Sentadilla con salto', 3, 12), ej('Caminata a plancha', 3, 8), ej('Abs complex', 3, 1)]),
    ]),
    // Pull F — semana 2
    rutina('#023', 'Pull F — Espalda + Brazos', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Prensa de piernas'), ej('Gemelos en máquina'), ej('Plancha lateral', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Remo'), ej('Remo en maquina')]),
      circuito(3, 'ESPALDA ALT', [ej('Dominadas abiertas'), ej('Remo alto en polea')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(5, 'BRAZOS ALT', [ej('Biceps alto en polea'), ej('Biceps en banco')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull G — semana 1
    rutina('#024', 'Pull G — Espalda + Hombros', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla búlgara'), ej('Curl femoral'), ej('Crunch en polea')]),
      circuito(2, 'ESPALDA', [ej('Remo'), ej('Dominadas abiertas')]),
      circuito(3, 'ESPALDA ALT', [ej('Jalón al pecho'), ej('Remo en maquina separado')]),
      circuito(4, 'HOMBROS', [ej('Encogimientos con mancuernas'), ej('Elevaciones de hombro hacia arriba')]),
      circuito(5, 'BRAZOS', [ej('Bíceps curl concentrado'), ej('Bíceps curl')]),
      circuito(6, 'HIIT', [ej('Saltos laterales', 3, 12), ej('Mountain climbers', 3, 15), ej('Jumping jacks', 3, 20)]),
    ]),
    // Press H — semana 2 — Hammer (guiada) → inclinado mancuernas (estabilidad)
    rutina('#025', 'Press H — Pecho + Brazos', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Gemelos en máquina'), ej('Extensión de cuádriceps'), ej('Plancha', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press Hammer'), ej('Pullover con mancuerna')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado con mancuernas'), ej('Aperturas con mancuernas')]),
      circuito(4, 'BRAZOS', [ej('Fondos en banco', 2, '12'), ej('Extensión de triceps sobre cabeza')]),
      circuito(5, 'BRAZOS ALT', [ej('Triceps con polea'), ej('Flexiones diamante', 2, '12')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
  ];
}

function createNatRoutines() {
  return [
    // Press A — Hammer (guiada) → inclinado mancuernas (estabilidad)
    rutina('#011', 'Press A — Pecho + Glúteos', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Plancha en codos', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press Hammer'), ej('Fondos de pecho suspendido en maquina')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado con mancuernas'), ej('Pecho con polea doble')]),
      circuito(4, 'HOMBROS', [ej('Press militar'), ej('Face pulls')]),
      circuito(5, 'GLÚTEOS', [ej('Empuje de cadera en cajon'), ej('Gluteos patada en polea')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press B — Banca (estabilidad) → inclinado máquina (guiada)
    rutina('#012', 'Press B — Pecho + Glúteos', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla sumo'), ej('Zancadas'), ej('Dead bug', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press de banca con barra'), ej('Pecho con polea doble')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado en máquina'), ej('Flexiones diamante', 2, '12')]),
      circuito(4, 'HOMBROS', [ej('Vuelos laterales'), ej('Empuje de hombros con barra en banco')]),
      circuito(5, 'GLÚTEOS', [ej('Aductores en maquina'), ej('Empuje de cadera en cajon')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press C
    rutina('#013', 'Press C — Hombros + Glúteos', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Espinales con disco', 2, '30s')]),
      circuito(2, 'HOMBROS', [ej('Press militar'), ej('Face pulls')]),
      circuito(3, 'HOMBROS ALT', [ej('Vuelos laterales'), ej('Elevaciones de hombro adelante')]),
      circuito(4, 'BRAZOS', [ej('Triceps con polea'), ej('Extensión de triceps sobre cabeza')]),
      circuito(5, 'GLÚTEOS', [ej('Empuje de cadera en cajon'), ej('Gluteos patada en polea')]),
      circuito(6, 'HIIT', [ej('Estocada con salto', 3, 10), ej('Abs complex', 3, 1), ej('Caminata a plancha', 3, 8)]),
    ]),
    // Press D — Hammer (guiada) en pecho secundario
    rutina('#014', 'Press D — Pecho + Glúteos', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla sumo'), ej('Zancadas'), ej('Plancha en codos', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press Hammer'), ej('Press inclinado con mancuernas')]),
      circuito(3, 'HOMBROS', [ej('Empuje de hombros con barra en banco'), ej('Vuelos laterales')]),
      circuito(4, 'BRAZOS', [ej('Triceps con polea'), ej('Extensión de triceps sobre cabeza')]),
      circuito(5, 'GLÚTEOS', [ej('Aductores en maquina'), ej('Empuje de cadera en cajon')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press E
    rutina('#015', 'Press E — Hombros + Glúteos', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Pallof press', 2, '30s')]),
      circuito(2, 'HOMBROS', [ej('Press militar'), ej('Empuje de hombros con barra en banco')]),
      circuito(3, 'HOMBROS ALT', [ej('Face pulls'), ej('Elevaciones de hombro adelante')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl'), ej('Extensión de triceps sobre cabeza')]),
      circuito(5, 'GLÚTEOS', [ej('Gluteos patada en polea'), ej('Aductores en maquina')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull A
    rutina('#016', 'Pull A — Espalda + Glúteos', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Plancha en codos', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Dominada en maquina ascensor'), ej('Remo en maquina separado')]),
      circuito(3, 'ESPALDA ALT', [ej('Remo'), ej('Jalón al pecho')]),
      circuito(4, 'HOMBROS', [ej('Face pulls'), ej('Bíceps curl')]),
      circuito(5, 'GLÚTEOS', [ej('Empuje de cadera en cajon'), ej('Gluteos patada en polea')]),
      circuito(6, 'HIIT', [ej('Saltos laterales', 3, 12), ej('Caminata a plancha', 3, 8), ej('Burpees', 3, 8)]),
    ]),
    // Pull B
    rutina('#017', 'Pull B — Espalda + Glúteos', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Zancadas'), ej('Sentadilla sumo'), ej('Dead bug', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Remo en maquina separado'), ej('Dominada en maquina ascensor')]),
      circuito(3, 'ESPALDA ALT', [ej('Jalón al pecho'), ej('Remo alto en polea')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(5, 'GLÚTEOS', [ej('Aductores en maquina'), ej('Empuje de cadera en cajon')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull C
    rutina('#018', 'Pull C — Espalda + Glúteos', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto con barra'), ej('Pallof press', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Dominada en maquina ascensor'), ej('Jalón al pecho')]),
      circuito(3, 'ESPALDA ALT', [ej('Remo en maquina separado'), ej('Face pulls')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl en TRX'), ej('Tríceps alto en TRX')]),
      circuito(5, 'GLÚTEOS', [ej('Gluteos patada en polea'), ej('Aductores en maquina')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull D
    rutina('#019', 'Pull D — Espalda + Glúteos', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla sumo'), ej('Zancadas'), ej('Espinales con disco', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Remo en maquina separado'), ej('Remo')]),
      circuito(3, 'ESPALDA ALT', [ej('Dominada en maquina ascensor'), ej('Jalón al pecho')]),
      circuito(4, 'HOMBROS', [ej('Face pulls'), ej('Elevaciones de hombro hacia arriba')]),
      circuito(5, 'GLÚTEOS', [ej('Empuje de cadera en cajon'), ej('Gluteos patada en polea')]),
      circuito(6, 'HIIT', [ej('Burpees', 3, 8), ej('Sentadilla con salto', 3, 12), ej('Jumping jacks', 3, 20)]),
    ]),
    // Pull E
    rutina('#020', 'Pull E — Espalda + Glúteos', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla con barra'), ej('Peso muerto rumano'), ej('Complex', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Dominada en maquina ascensor'), ej('Remo en maquina separado')]),
      circuito(3, 'ESPALDA ALT', [ej('Jalón al pecho'), ej('Remo')]),
      circuito(4, 'HOMBROS', [ej('Face pulls'), ej('Bíceps curl')]),
      circuito(5, 'GLÚTEOS', [ej('Aductores en maquina'), ej('Empuje de cadera en cajon')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // ── NEW NAT ROUTINES ──────────────────────────────────────────────────────
    // Press F — Banca (estabilidad) → inclinado máquina (guiada)
    rutina('#026', 'Press F — Pecho + Glúteos', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Prensa de piernas'), ej('Sentadilla búlgara'), ej('Plancha lateral', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press de banca con barra'), ej('Aperturas con mancuernas')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado en máquina'), ej('Pullover con mancuerna')]),
      circuito(4, 'HOMBROS', [ej('Arnold press'), ej('Face pulls')]),
      circuito(5, 'GLÚTEOS', [ej('Peso muerto sumo'), ej('Abductores en maquina')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Press G
    rutina('#027', 'Press G — Hombros + Glúteos', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Extensión de cuádriceps'), ej('Curl femoral'), ej('Crunch en polea')]),
      circuito(2, 'HOMBROS', [ej('Arnold press'), ej('Encogimientos con mancuernas')]),
      circuito(3, 'HOMBROS ALT', [ej('Elevaciones de hombro adelante'), ej('Vuelos laterales')]),
      circuito(4, 'BRAZOS', [ej('Fondos en banco', 2, '12'), ej('Extensión de triceps sobre cabeza')]),
      circuito(5, 'GLÚTEOS', [ej('Empuje de cadera en cajon'), ej('Abductores en maquina')]),
      circuito(6, 'HIIT', [ej('Burpees', 3, 10), ej('Sentadilla con salto', 3, 12), ej('Caminata a plancha', 3, 8)]),
    ]),
    // Pull F
    rutina('#028', 'Pull F — Espalda + Glúteos', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Prensa de piernas'), ej('Gemelos en máquina'), ej('Plancha lateral', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('Remo'), ej('Remo en maquina')]),
      circuito(3, 'ESPALDA ALT', [ej('Dominada en maquina ascensor'), ej('Remo alto en polea')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl concentrado'), ej('Bíceps curl')]),
      circuito(5, 'GLÚTEOS', [ej('Peso muerto sumo'), ej('Gluteos patada en polea')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
    // Pull G
    rutina('#029', 'Pull G — Espalda + Glúteos', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS · CORE', [ej('Sentadilla búlgara'), ej('Curl femoral'), ej('Crunch en polea')]),
      circuito(2, 'ESPALDA', [ej('Remo'), ej('Remo en maquina')]),
      circuito(3, 'ESPALDA ALT', [ej('Jalón al pecho'), ej('Remo en maquina separado')]),
      circuito(4, 'HOMBROS', [ej('Encogimientos con mancuernas'), ej('Elevaciones de hombro hacia arriba')]),
      circuito(5, 'GLÚTEOS', [ej('Abductores en maquina'), ej('Empuje de cadera en cajon')]),
      circuito(6, 'HIIT', [ej('Saltos laterales', 3, 12), ej('Estocada con salto', 3, 10), ej('Jumping jacks', 3, 20)]),
    ]),
    // Press H — Hammer (guiada) → inclinado mancuernas (estabilidad)
    rutina('#030', 'Press H — Pecho + Glúteos', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS · CORE', [ej('Gemelos en máquina'), ej('Extensión de cuádriceps'), ej('Plancha en codos', 2, '30s')]),
      circuito(2, 'PECHO', [ej('Press Hammer'), ej('Pullover con mancuerna')]),
      circuito(3, 'PECHO ALT', [ej('Press inclinado con mancuernas'), ej('Aperturas con mancuernas')]),
      circuito(4, 'BRAZOS', [ej('Bíceps curl concentrado'), ej('Triceps con polea')]),
      circuito(5, 'GLÚTEOS', [ej('Peso muerto sumo'), ej('Gluteos patada en polea')]),
      circuito(6, 'HIIT', [ej('Pasadas de velocidad', 5, 1)]),
    ]),
  ];
}

function rutinaRio(numero, nombre, usuario, foco, semana_ciclo, circuitos) {
  return {
    id: stableId(nombre, usuario, 'RIO'), numero, nombre, usuario,
    lugar: 'RIO', tipo: 'cross', foco, semana_ciclo,
    circuitos, updatedAt: new Date().toISOString(), pendingSync: false,
  };
}

function createRioRoutines() {
  return [
    // ── LEAN RIO ROUTINES (15) ─────────────────────────────────────────────
    // RÍO Pull A — Lean
    rutinaRio('#001', 'RÍO Pull A — Espalda', 'Lean', 'pull', 1, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('Flexiones', 3, '10'), ej('Fondos en banco', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Sentadilla búlgara', 3, '10'), ej('Peso muerto a una pierna', 3, '10')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '12'), ej('TRX row', 3, '12')]),
      circuito(4, 'ESPALDA ALT', [ej('Remo alto en TRX', 3, '12'), ej('Banda pull-apart', 3, '20')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '10'), ej('Hollow body', 3, '30s'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Pull B — Lean
    rutinaRio('#002', 'RÍO Pull B — Espalda', 'Lean', 'pull', 1, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('TRX chest press', 3, '12'), ej('Extensión de triceps sobre cabeza', 3, '10')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Empuje de cadera en piso con peso', 3, '12'), ej('Sentadilla sumo', 3, '12')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '12'), ej('TRX row', 3, '12')]),
      circuito(4, 'BÍCEPS', [ej('Bíceps curl en TRX', 3, '12'), ej('Bíceps curl', 3, '12')]),
      circuito(5, 'CORE+CARDIO', [ej('Hollow body', 3, '30s'), ej('Dead bug', 3, '10'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Pull C — Lean
    rutinaRio('#003', 'RÍO Pull C — Espalda', 'Lean', 'pull', 2, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('Flexiones diamante', 3, '10'), ej('Fondos en banco', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Zancadas', 3, '10'), ej('Peso muerto a una pierna', 3, '10')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '12'), ej('TRX row', 3, '10')]),
      circuito(4, 'ESPALDA ALT', [ej('Banda pull-apart', 3, '20'), ej('Remo alto en TRX', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '10'), ej('Hollow body', 3, '30s'), ej('Pasadas de velocidad', 4, '30m')]),
    ]),
    // RÍO Pull D — Lean
    rutinaRio('#004', 'RÍO Pull D — Espalda', 'Lean', 'pull', 2, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('Flexiones declinadas', 3, '12'), ej('Extensión de triceps sobre cabeza', 3, '10')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Sentadilla sumo', 3, '15'), ej('Peso muerto a una pierna', 3, '12')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '12'), ej('TRX row', 3, '12')]),
      circuito(4, 'BÍCEPS', [ej('Bíceps curl', 3, '12'), ej('Bíceps curl en TRX', 3, '12')]),
      circuito(5, 'CORE+CARDIO', [ej('Plancha con elevación alternada', 3, '10'), ej('Plancha lateral', 3, '20s'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Pull E — Lean
    rutinaRio('#005', 'RÍO Pull E — Espalda', 'Lean', 'pull', 1, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('TRX chest press', 3, '12'), ej('Fondos en banco', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Zancadas', 3, '12'), ej('Empuje de cadera en piso con peso', 3, '15')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '12'), ej('TRX row', 3, '12')]),
      circuito(4, 'ESPALDA ALT', [ej('Remo', 3, '10'), ej('Banda pull-apart', 3, '20')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '10'), ej('Hollow body', 3, '30s'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Pull F — Lean
    rutinaRio('#006', 'RÍO Pull F — Espalda', 'Lean', 'pull', 2, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('Flexiones explosivas', 3, '8'), ej('Extensión de triceps sobre cabeza', 3, '10')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Step up', 3, '10'), ej('Empuje de cadera en piso con peso', 3, '12')]),
      circuito(3, 'ESPALDA', [ej('TRX power pull', 3, '8'), ej('Dominadas australianas', 3, '12')]),
      circuito(4, 'BÍCEPS·POSTERIOR', [ej('Bíceps curl', 3, '12'), ej('Banda pull-apart', 3, '20')]),
      circuito(5, 'CORE+CARDIO', [ej('Hollow body', 3, '30s'), ej('Ab wheel', 3, '10'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Pull G — Lean
    rutinaRio('#007', 'RÍO Pull G — Espalda', 'Lean', 'pull', 1, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('Flexiones', 3, '12'), ej('Extensión de triceps sobre cabeza', 3, '10')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Sentadilla con salto', 3, '10'), ej('Peso muerto a una pierna', 3, '8')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '12'), ej('TRX row', 3, '10')]),
      circuito(4, 'ESPALDA ALT', [ej('Remo alto en TRX', 3, '12'), ej('Banda pull-apart', 3, '20')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '10'), ej('Hollow body', 3, '30s'), ej('Pasadas de velocidad', 4, '30m')]),
    ]),
    // RÍO Pull H — Lean
    rutinaRio('#008', 'RÍO Pull H — Espalda', 'Lean', 'pull', 2, [
      circuito(1, 'PECHO·TRÍCEPS', [ej('Flexiones diamante', 3, '10'), ej('Fondos en banco', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Peso muerto a una pierna', 3, '10'), ej('Zancadas', 3, '10')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '12'), ej('TRX row', 3, '15')]),
      circuito(4, 'BÍCEPS', [ej('Bíceps curl en TRX', 3, '12'), ej('Bíceps curl', 3, '12')]),
      circuito(5, 'CORE+CARDIO', [ej('Plancha lateral', 3, '20s'), ej('Hollow body', 3, '30s'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Press A — Lean
    rutinaRio('#009', 'RÍO Press A — Hombros', 'Lean', 'press', 2, [
      circuito(1, 'ESPALDA·BÍCEPS', [ej('Dominadas australianas', 3, '10'), ej('Bíceps curl en TRX', 3, '10')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Sentadilla sumo', 3, '15'), ej('Zancadas', 3, '10')]),
      circuito(3, 'PECHO·HOMBROS', [ej('Flexiones', 3, '12'), ej('Fondos en banco', 3, '15')]),
      circuito(4, 'HOMBROS', [ej('Press militar', 3, '10'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE', [ej('Plancha en paralelas', 3, '45s'), ej('Ab wheel', 3, '10'), ej('Hollow body', 3, '30s')]),
      circuito(6, 'HIIT', [ej('Burpees', 3, '8'), ej('Sentadilla con salto', 3, '10'), ej('Mountain climbers', 3, '20')]),
    ]),
    // RÍO Press B — Lean
    rutinaRio('#010', 'RÍO Press B — Pecho', 'Lean', 'press', 2, [
      circuito(1, 'ESPALDA·BÍCEPS', [ej('TRX row', 3, '12'), ej('Bíceps curl', 3, '10')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Sentadilla con salto', 3, '8'), ej('Sentadilla sumo', 3, '12')]),
      circuito(3, 'PECHO', [ej('Flexiones diamante', 3, '12'), ej('TRX chest press', 3, '12')]),
      circuito(4, 'HOMBROS·TRÍCEPS', [ej('Press militar', 3, '10'), ej('Fondos en banco', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '10'), ej('Hollow body', 3, '30s'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Press C — Lean
    rutinaRio('#011', 'RÍO Press C — Pecho', 'Lean', 'press', 1, [
      circuito(1, 'ESPALDA·BÍCEPS', [ej('Dominadas australianas', 3, '10'), ej('Bíceps curl martillo', 3, '10')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Sentadilla búlgara', 3, '10'), ej('Step up', 3, '10')]),
      circuito(3, 'PECHO', [ej('Flexiones', 3, '12'), ej('TRX chest press', 3, '12')]),
      circuito(4, 'HOMBROS', [ej('Arnold press', 3, '10'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE', [ej('Hollow body', 3, '30s'), ej('Plancha', 3, '45s'), ej('Dead bug', 3, '10')]),
      circuito(6, 'HIIT', [ej('Mountain climbers', 3, '25'), ej('Burpees', 3, '10'), ej('Sentadilla con salto', 3, '8')]),
    ]),
    // RÍO Press D — Lean
    rutinaRio('#012', 'RÍO Press D — Pecho + Hombros', 'Lean', 'press', 1, [
      circuito(1, 'ESPALDA·BÍCEPS', [ej('TRX row', 3, '12'), ej('Bíceps curl en TRX', 3, '10')]),
      circuito(2, 'PIERNAS', [ej('Sentadilla con salto', 3, '10'), ej('Zancadas', 3, '10')]),
      circuito(3, 'PECHO·HOMBROS', [ej('Flexiones explosivas', 3, '8'), ej('Press militar', 3, '10')]),
      circuito(4, 'TRÍCEPS', [ej('Fondos en banco', 3, 'AMRAP'), ej('Banda triceps pushdown', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '10'), ej('Dead bug', 3, '10'), ej('Pasadas de velocidad', 4, '20m')]),
    ]),
    // RÍO Press E — Lean
    rutinaRio('#013', 'RÍO Press E — Pecho', 'Lean', 'press', 2, [
      circuito(1, 'ESPALDA·BÍCEPS', [ej('Dominadas australianas', 3, '12'), ej('Bíceps curl', 3, '10')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Sentadilla sumo', 3, '15'), ej('Step up', 3, '10')]),
      circuito(3, 'PECHO', [ej('Flexiones', 3, '12'), ej('Flexiones declinadas', 3, '15')]),
      circuito(4, 'HOMBROS', [ej('Press militar', 3, '10'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE', [ej('Hollow body', 3, '30s'), ej('Plancha lateral', 3, '20s'), ej('Ab wheel', 3, '10')]),
      circuito(6, 'HIIT', [ej('Bear crawl', 3, '10m'), ej('Burpees', 3, '8'), ej('Mountain climbers', 3, '20')]),
    ]),
    // RÍO Press F — Lean
    rutinaRio('#014', 'RÍO Press F — Pecho + Hombros', 'Lean', 'press', 1, [
      circuito(1, 'ESPALDA·BÍCEPS', [ej('TRX row', 3, '10'), ej('Bíceps curl martillo', 3, '10')]),
      circuito(2, 'PIERNAS', [ej('Sentadilla con salto', 3, '8'), ej('Sentadilla búlgara', 3, '8')]),
      circuito(3, 'PECHO·HOMBROS', [ej('TRX chest press', 3, '15'), ej('Fondos en banco', 3, '15')]),
      circuito(4, 'HOMBROS·TRÍCEPS', [ej('Press militar', 3, '10'), ej('Extensión de tríceps con banda', 3, '12')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '10'), ej('Hollow body', 3, '30s'), ej('Pasadas de velocidad', 4, '30m')]),
    ]),
    // RÍO Press G — Lean
    rutinaRio('#015', 'RÍO Press G — Pecho', 'Lean', 'press', 2, [
      circuito(1, 'ESPALDA·BÍCEPS', [ej('Dominadas australianas', 3, '10'), ej('Bíceps curl en TRX', 3, '10')]),
      circuito(2, 'PIERNAS', [ej('Sentadilla con salto', 3, '10'), ej('Zancadas', 3, '10')]),
      circuito(3, 'PECHO', [ej('Flexiones diamante', 3, '12'), ej('Flexiones', 3, '10')]),
      circuito(4, 'HOMBROS', [ej('Arnold press', 3, '10'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Hollow body', 3, '30s'), ej('Ab wheel', 3, '10'), ej('Pasadas de velocidad', 4, '30m')]),
    ]),

    // ── NAT RIO ROUTINES (15) ──────────────────────────────────────────────
    // RÍO Pull A — Nat
    rutinaRio('#016', 'RÍO Pull A — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Empuje de cadera en piso con peso', 3, '15'), ej('Standing weighted hip abduction', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Sentadilla búlgara', 3, '12'), ej('Empuje de cadera en piso con peso', 3, '15')]),
      circuito(3, 'ESPALDA', [ej('TRX row', 3, '15'), ej('Dominadas australianas', 3, '12')]),
      circuito(4, 'ESPALDA ALT', [ej('Remo alto en TRX', 3, '12'), ej('Banda pull-apart', 3, '20')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '8'), ej('Dead bug', 3, '10'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Pull B — Nat
    rutinaRio('#017', 'RÍO Pull B — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Hip thrust a una pierna', 3, '10'), ej('Sumo squat to calf raise', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Empuje de cadera en piso con peso', 3, '15'), ej('Sentadilla sumo', 3, '12')]),
      circuito(3, 'ESPALDA', [ej('TRX row', 3, '15'), ej('Dominadas australianas', 3, '10')]),
      circuito(4, 'BÍCEPS', [ej('Bíceps curl en TRX', 3, '10'), ej('Bíceps curl con banda', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Hollow body', 3, '25s'), ej('Dead bug', 3, '10'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Pull C — Nat
    rutinaRio('#018', 'RÍO Pull C — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Elevated side leg lifts', 3, '12'), ej('Déficit reverse lunge', 3, '10')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Narrow to wide squat', 3, '12'), ej('Standing weighted hip abduction', 3, '15')]),
      circuito(3, 'ESPALDA', [ej('TRX row', 3, '12'), ej('Dominadas australianas', 3, '12')]),
      circuito(4, 'ESPALDA ALT', [ej('Banda pull-apart', 3, '20'), ej('Remo alto en TRX', 3, '12')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '8'), ej('Hollow body', 3, '25s'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Pull D — Nat
    rutinaRio('#019', 'RÍO Pull D — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Step up', 3, '10'), ej('Banded narrow to wide squat', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Empuje de cadera en piso con peso', 3, '15'), ej('Peso muerto a una pierna', 3, '10')]),
      circuito(3, 'ESPALDA', [ej('TRX row', 3, '15'), ej('Dominadas australianas', 3, '12')]),
      circuito(4, 'BÍCEPS', [ej('Bíceps curl', 3, '12'), ej('Bíceps curl con banda', 3, '1')]),
      circuito(5, 'CORE+CARDIO', [ej('Plancha con elevación alternada', 3, '10'), ej('Ab wheel', 3, '8'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Pull E — Nat
    rutinaRio('#020', 'RÍO Pull E — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Plié dips', 3, '12'), ej('Elevated side reaches', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Plié squat', 3, '12'), ej('Hip thrust a una pierna', 3, '12')]),
      circuito(3, 'ESPALDA', [ej('TRX row', 3, '15'), ej('TRX face pull', 3, '15')]),
      circuito(4, 'ESPALDA ALT', [ej('Remo alto en TRX', 3, '12'), ej('Banda pull-apart', 3, '20')]),
      circuito(5, 'CORE+CARDIO', [ej('Hollow body', 3, '25s'), ej('Ab wheel', 3, '8'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Pull F — Nat
    rutinaRio('#021', 'RÍO Pull F — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Split squat pulses', 3, '10'), ej('Abducción con pausa', 3, '10')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Abducción con pausa', 3, '12'), ej('Sumo squat to RDL', 3, '10')]),
      circuito(3, 'ESPALDA', [ej('Dominadas australianas', 3, '15'), ej('TRX row', 3, '12')]),
      circuito(4, 'BÍCEPS', [ej('Bíceps curl', 3, '12'), ej('Bíceps curl con banda', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Plancha lateral', 3, '20s'), ej('Ab wheel', 3, '8'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Pull G — Nat
    rutinaRio('#022', 'RÍO Pull G — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Narrow to wide squat', 3, '12'), ej('Plié squat', 3, '15')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Zancadas', 3, '10'), ej('Empuje de cadera en piso con peso', 3, '15')]),
      circuito(3, 'ESPALDA', [ej('TRX row', 3, '12'), ej('Remo alto en TRX', 3, '15')]),
      circuito(4, 'ESPALDA ALT', [ej('Dominadas australianas', 3, '12'), ej('Banda pull-apart', 3, '20')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '8'), ej('Hollow body', 3, '25s'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Pull H — Nat
    rutinaRio('#023', 'RÍO Pull H — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Standing weighted hip abduction', 3, '12'), ej('Empuje de cadera en piso con peso', 3, '15')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Empuje de cadera en piso con peso', 3, '12'), ej('Sentadilla búlgara', 3, '10')]),
      circuito(3, 'ESPALDA', [ej('TRX row', 3, '15'), ej('Dominadas australianas', 3, '12')]),
      circuito(4, 'BÍCEPS', [ej('Bíceps curl', 3, '12'), ej('Bíceps curl con banda', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Hollow body', 3, '25s'), ej('Ab wheel', 3, '8'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Press A — Nat
    rutinaRio('#024', 'RÍO Press A — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Sumo squat to calf raise', 3, '12'), ej('Hip thrust a una pierna', 3, '10')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Sentadilla sumo', 3, '15'), ej('Zancadas', 3, '10')]),
      circuito(3, 'PECHO', [ej('Flexiones declinadas', 3, '12'), ej('TRX chest press', 3, '12')]),
      circuito(4, 'HOMBROS', [ej('Press militar', 3, '12'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE', [ej('Plancha', 3, '45s'), ej('Ab wheel', 3, '8'), ej('Hollow body', 3, '25s')]),
      circuito(6, 'HIIT', [ej('Mountain climbers', 3, '20'), ej('Burpees', 3, '6'), ej('Jumping jacks', 3, '25')]),
    ]),
    // RÍO Press B — Nat
    rutinaRio('#025', 'RÍO Press B — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Déficit reverse lunge', 3, '10'), ej('Elevated side leg lifts', 3, '12')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Step up', 3, '10'), ej('Sentadilla sumo', 3, '12')]),
      circuito(3, 'PECHO', [ej('Flexiones', 3, '10'), ej('TRX chest press', 3, '12')]),
      circuito(4, 'HOMBROS·TRÍCEPS', [ej('Press militar', 3, '12'), ej('Fondos en banco', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '8'), ej('Hollow body', 3, '25s'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Press C — Nat
    rutinaRio('#026', 'RÍO Press C — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Banded narrow to wide squat', 3, '12'), ej('Step up', 3, '10')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Sentadilla búlgara', 3, '10'), ej('Step up', 3, '10')]),
      circuito(3, 'PECHO', [ej('Flexiones', 3, '15'), ej('TRX chest press', 3, '12')]),
      circuito(4, 'HOMBROS', [ej('Arnold press', 3, '10'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE', [ej('Hollow body', 3, '25s'), ej('Dead bug', 3, '10'), ej('Plancha', 3, '40s')]),
      circuito(6, 'HIIT', [ej('Burpees', 3, '6'), ej('Bear crawl', 3, '8m'), ej('Jumping jacks', 3, '25')]),
    ]),
    // RÍO Press D — Nat
    rutinaRio('#027', 'RÍO Press D — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Elevated side reaches', 3, '12'), ej('Plié dips', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Split squat pulses', 3, '12'), ej('Empuje de cadera en piso con peso', 3, '15')]),
      circuito(3, 'PECHO·HOMBROS', [ej('Flexiones', 3, '10'), ej('Press militar', 3, '12')]),
      circuito(4, 'TRÍCEPS', [ej('Fondos en banco', 3, '15'), ej('Extensión de tríceps con banda', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '8'), ej('Hollow body', 3, '25s'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Press E — Nat
    rutinaRio('#028', 'RÍO Press E — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Abducción con pausa', 3, '10'), ej('Split squat pulses', 3, '10')]),
      circuito(2, 'PIERNAS·CUÁDRICEPS', [ej('Sentadilla sumo', 3, '15'), ej('Step up', 3, '10')]),
      circuito(3, 'PECHO', [ej('Flexiones', 3, '15'), ej('TRX chest press', 3, '12')]),
      circuito(4, 'HOMBROS', [ej('Press militar', 3, '12'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE+CARDIO', [ej('Hollow body', 3, '25s'), ej('Ab wheel', 3, '8'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Press F — Nat
    rutinaRio('#029', 'RÍO Press F — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Plié squat', 3, '15'), ej('Narrow to wide squat', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Plié dips', 3, '15'), ej('Elevated side leg lifts', 3, '12')]),
      circuito(3, 'PECHO', [ej('TRX chest press', 3, '15'), ej('Flexiones diamante', 3, '10')]),
      circuito(4, 'HOMBROS·TRÍCEPS', [ej('Press militar', 3, '12'), ej('Extensión de tríceps con banda', 3, '12')]),
      circuito(5, 'CORE+CARDIO', [ej('Ab wheel', 3, '8'), ej('Hollow body', 3, '25s'), ej('Pasadas de velocidad', 4, '15m')]),
    ]),
    // RÍO Press G — Nat
    rutinaRio('#030', 'RÍO Press G — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Empuje de cadera en piso con peso', 3, '15'), ej('Standing weighted hip abduction', 3, '12')]),
      circuito(2, 'PIERNAS·GLÚTEOS', [ej('Step up', 3, '12'), ej('Sumo squat to calf raise', 3, '12')]),
      circuito(3, 'PECHO', [ej('Flexiones', 3, '10'), ej('Flexiones declinadas', 3, '12')]),
      circuito(4, 'HOMBROS', [ej('Arnold press', 3, '10'), ej('Vuelos laterales', 3, '15')]),
      circuito(5, 'CORE', [ej('Hollow body', 3, '25s'), ej('Ab wheel', 3, '8'), ej('Dead bug', 3, '10')]),
      circuito(6, 'HIIT', [ej('Sentadilla con salto', 3, '8'), ej('Mountain climbers', 3, '20'), ej('Tuck jumps', 3, '8')]),
    ]),
  ];
}

function rutinaCasa(numero, nombre, usuario, foco, semana_ciclo, circuitos) {
  return {
    id: stableId(nombre, usuario, 'CASA'), numero, nombre, usuario,
    lugar: 'CASA', tipo: 'cross', foco, semana_ciclo,
    circuitos, updatedAt: new Date().toISOString(), pendingSync: false,
  };
}

function createCasaRoutines() {
  // Equipamiento CASA: chaleco de peso, kettlebells 8k/12k, tobilleras 4kg,
  // platos rucking 4k, TRX, bandas BC Strength, bandas elásticas, ab wheel
  return [
    // ── LEAN PRESS ─────────────────────────────────────────
    rutinaCasa('#C01', 'Casa Press A — Lean', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Sentadilla goblet', 2, '12'), ej('Zancadas', 2, '10'), ej('TRX row', 2, '12')]),
      circuito(2, 'PECHO', [ej('Floor press', 2, '10'), ej('Flexiones', 2, '12'), ej('TRX chest press', 2, '12')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Press militar', 2, '10'), ej('Fondos en banco', 2, '12'), ej('Vuelos laterales', 2, '12')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Ab wheel', 2, '10'), ej('Plancha oscilante en codos', 2, '30s'), ej('Bíceps curl en equilibrio', 2, '10')]),
      circuito(5, 'HIIT', [ej('Mountain climbers', 4, '20'), ej('Burpees', 4, '8'), ej('Jumping jacks', 4, '30')]),
    ]),
    rutinaCasa('#C02', 'Casa Press B — Lean', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Caminata de granjero', 2, '12'), ej('Pistol squat', 2, '8'), ej('Sentadilla búlgara', 2, '10')]),
      circuito(2, 'PECHO', [ej('Flexiones explosivas', 2, '8'), ej('TRX archer press', 2, '10'), ej('TRX chest press', 2, '12')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Arnold press', 2, '10'), ej('Extensión de triceps sobre cabeza', 2, '10'), ej('Elevaciones de hombro adelante', 2, '12')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Toe touch con disco', 2, '12'), ej('Plancha commando', 2, '10'), ej('Bíceps curl martillo', 2, '10')]),
      circuito(5, 'HIIT', [ej('Caminata a plancha', 4, '8m'), ej('Tuck jumps', 4, '8'), ej('Mountain climbers', 4, '20')]),
    ]),
    rutinaCasa('#C03', 'Casa Press C — Lean', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Sentadilla con salto', 2, '8'), ej('Estocadas estáticas', 2, '10'), ej('Renegade row', 2, '8')]),
      circuito(2, 'PECHO', [ej('Flexiones diamante', 2, '10'), ej('Banda press de pecho a un brazo', 2, '12'), ej('TRX archer press', 2, '12')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Fondos en banco', 2, '12'), ej('Vuelo lateral inclinado', 2, '10'), ej('Tríceps alto en TRX', 2, '15')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Plancha estrella con peso', 2, '6'), ej('Dead bug', 2, '12'), ej('Bíceps curl en TRX', 2, '10')]),
      circuito(5, 'HIIT', [ej('Saltos laterales', 4, '20'), ej('Sentadilla con salto', 4, '10'), ej('Bear crawl', 4, '8m')]),
    ]),
    rutinaCasa('#C07', 'Casa Press D — Lean', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Peso muerto a una pierna', 2, '10'), ej('Remo alto en TRX', 2, '12'), ej('Pistol squat', 2, '12')]),
      circuito(2, 'PECHO', [ej('TRX chest press', 2, '12'), ej('Flexiones declinadas', 2, '12'), ej('Floor press', 2, '8')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Tríceps alto en TRX a un brazo', 2, '12'), ej('Arnold press', 2, '10'), ej('Extensión de tríceps con banda', 2, '15')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Crunch oblicuo a una pierna', 2, '12'), ej('Toe touch con disco', 2, '30s'), ej('Bíceps curl concentrado', 2, '10')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '8'), ej('Jumping jacks', 4, '30'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C10', 'Casa Press E — Lean', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Sentadilla goblet', 2, '10'), ej('Step up', 2, '12'), ej('TRX face pull', 2, '15')]),
      circuito(2, 'PECHO', [ej('Flexiones diamante', 2, '10'), ej('TRX archer press', 2, '10'), ej('Banda press de pecho', 2, '12')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Press militar', 2, '10'), ej('French press en puente de glúteos', 2, '12'), ej('Zancada cruzada con vuelo lateral', 2, '10')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Ab wheel', 2, '10'), ej('Caminata a plancha', 2, '8'), ej('Bíceps curl', 2, '12')]),
      circuito(5, 'HIIT', [ej('Tuck jumps', 4, '8'), ej('Mountain climbers', 4, '20'), ej('Caminata a plancha', 4, '8')]),
    ]),
    rutinaCasa('#C11', 'Casa Press F — Lean', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Peso muerto dividido', 2, '10'), ej('TRX row', 2, '20'), ej('Sentadilla búlgara', 2, '10')]),
      circuito(2, 'PECHO', [ej('Flexiones declinadas', 2, '12'), ej('TRX chest press', 2, '12'), ej('Floor press', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Banda triceps pushdown', 2, '15'), ej('Elevaciones de hombro adelante', 2, '12'), ej('Tríceps alto en TRX', 2, '12')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Hollow body', 2, '25s'), ej('Plancha con arrastre', 2, '10'), ej('Bíceps curl con banda', 2, '10')]),
      circuito(5, 'HIIT', [ej('Saltos laterales', 4, '20'), ej('Sentadilla con salto', 4, '10'), ej('Bear crawl', 4, '8m')]),
    ]),

    // ── LEAN PULL ──────────────────────────────────────────
    rutinaCasa('#C04', 'Casa Pull A — Lean', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS·CORE', [ej('Sentadilla búlgara', 2, '15'), ej('Copenhague', 2, '15'), ej('Renegade row', 2, '10')]),
      circuito(2, 'ESPALDA', [ej('Dominadas australianas', 2, '12'), ej('Remo', 2, '12'), ej('TRX face pull', 2, '12')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl en TRX', 2, '10'), ej('Dead bug', 2, '12'), ej('Bíceps curl concentrado', 2, '12')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Fondos en banco', 2, '12'), ej('Flexiones diamante', 2, '10'), ej('French press en puente de glúteos', 2, '12')]),
      circuito(5, 'HIIT', [ej('Sentadilla con salto', 4, '10'), ej('Bear crawl', 4, '8m'), ej('Saltos laterales', 4, '20')]),
    ]),
    rutinaCasa('#C05', 'Casa Pull B — Lean', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS·CORE', [ej('Step up', 2, '12'), ej('Plancha lateral dinámica', 2, '25s'), ej('Sentadilla sumo', 2, '12')]),
      circuito(2, 'ESPALDA', [ej('TRX row', 2, '12'), ej('TRX power pull', 2, '8'), ej('Remo alto en TRX', 2, '20')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl en equilibrio', 2, '12'), ej('Oscilaciones laterales con disco', 2, '10'), ej('Bíceps curl con banda', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Tríceps alto en TRX a un brazo', 2, '8'), ej('Flexiones declinadas', 2, '12'), ej('Banda triceps pushdown', 2, '15')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '8'), ej('Jumping jacks', 4, '30'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C06', 'Casa Pull C — Lean', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS·CORE', [ej('Zancadas', 2, '10'), ej('Hollow body', 2, '25s'), ej('Sentadilla búlgara con TRX', 2, '10')]),
      circuito(2, 'ESPALDA', [ej('TRX row', 2, '12'), ej('TRX face pull', 2, '15'), ej('Dominadas australianas', 2, '12')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl martillo', 2, '10'), ej('Abs complex', 2, '30s'), ej('Pallof press', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Press militar', 2, '12'), ej('Peso muerto sumo con elevación frontal', 2, '10'), ej('French press', 2, '10')]),
      circuito(5, 'HIIT', [ej('Mountain climbers', 4, '20'), ej('Tuck jumps', 4, '8'), ej('Caminata a plancha', 4, '8')]),
    ]),
    rutinaCasa('#C08', 'Casa Pull D — Lean', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS·CORE', [ej('Sentadilla búlgara', 2, '10'), ej('Sentadilla sumo', 2, '15'), ej('Flexión con toque de hombro', 2, '12')]),
      circuito(2, 'ESPALDA', [ej('TRX row', 2, '12'), ej('Remo', 2, '10'), ej('Banda pull-apart', 2, '12')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl en equilibrio', 2, '12'), ej('Bird-dog', 2, '10'), ej('Bíceps curl con banda', 2, '12')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Fondos en banco', 2, '12'), ej('TRX chest press', 2, '12'), ej('Extensión de triceps sobre cabeza', 2, '15')]),
      circuito(5, 'HIIT', [ej('Sentadilla con salto', 4, '10'), ej('Bear crawl', 4, '8m'), ej('Saltos laterales', 4, '20')]),
    ]),
    rutinaCasa('#C09', 'Casa Pull E — Lean', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS·CORE', [ej('Zancadas', 2, '15'), ej('Peso muerto a una pierna', 2, '10'), ej('Copenhague', 2, '8')]),
      circuito(2, 'ESPALDA', [ej('Dominadas australianas', 2, '12'), ej('Remo alto en TRX', 2, '12'), ej('Remo', 2, '12')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl en TRX', 2, '10'), ej('Plancha estrella con peso', 2, '6'), ej('Bíceps curl en equilibrio', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Extensión de tríceps con banda', 2, '12'), ej('Flexiones explosivas', 2, '12'), ej('French press', 2, '10')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '8'), ej('Jumping jacks', 4, '30'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C12', 'Casa Pull F — Lean', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS·CORE', [ej('Step up', 2, '12'), ej('Sentadilla sumo', 2, '12'), ej('Abs complex', 2, '30s')]),
      circuito(2, 'ESPALDA', [ej('TRX row', 2, '12'), ej('TRX power pull', 2, '8'), ej('TRX face pull', 2, '10')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl martillo', 2, '10'), ej('Bird-dog', 2, '10'), ej('Bíceps curl concentrado', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Flexiones', 2, '8'), ej('Tríceps alto en TRX a un brazo', 2, '8'), ej('Banda press de pecho a un brazo', 2, '12')]),
      circuito(5, 'HIIT', [ej('Caminata a plancha', 4, '8'), ej('Tuck jumps', 4, '8'), ej('Estocada con salto', 4, '8')]),
    ]),

    // ── NAT PRESS ──────────────────────────────────────────
    rutinaCasa('#C01', 'Casa Press A — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Sumo squat to calf raise', 2, '12'), ej('Hip thrust a una pierna', 2, '10'), ej('Peso muerto dividido', 2, '12')]),
      circuito(2, 'PECHO·HOMBROS', [ej('Floor press', 2, '10'), ej('Press militar', 2, '10'), ej('Flexiones declinadas', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Fondos en banco', 2, '12'), ej('Vuelos laterales', 2, '12'), ej('French press', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Ab wheel', 2, '8'), ej('Plancha', 2, '25s'), ej('Empuje de cadera en piso con peso', 2, '15')]),
      circuito(5, 'HIIT', [ej('Jumping jacks', 4, '25'), ej('Mountain climbers', 4, '15'), ej('Burpees', 4, '6')]),
    ]),
    rutinaCasa('#C02', 'Casa Press B — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Elevated side leg lifts', 2, '12'), ej('Déficit reverse lunge', 2, '10'), ej('Step up', 2, '12')]),
      circuito(2, 'PECHO·HOMBROS', [ej('TRX chest press', 2, '12'), ej('Arnold press', 2, '10'), ej('Flexiones', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Extensión de triceps sobre cabeza', 2, '10'), ej('Peso muerto sumo con elevación frontal', 2, '10'), ej('Banda triceps pushdown', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Toe touch con descenso de piernas', 2, '12'), ej('Dead bug', 2, '10'), ej('Standing weighted hip abduction', 2, '15')]),
      circuito(5, 'HIIT', [ej('Caminata a plancha', 4, '8'), ej('Tuck jumps', 4, '8'), ej('Mountain climbers', 4, '15')]),
    ]),
    rutinaCasa('#C03', 'Casa Press C — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Plié squat', 2, '15'), ej('Loop band abducción parada', 2, '15'), ej('Sentadilla sumo', 2, '12')]),
      circuito(2, 'PECHO·HOMBROS', [ej('Banda press de pecho', 2, '15'), ej('Vuelo lateral inclinado', 2, '10'), ej('Floor press', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Fondos en banco', 2, '12'), ej('Press militar', 2, '10'), ej('Extensión de tríceps con banda', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Plancha estrella con peso', 2, '8'), ej('Hollow body', 2, '25s'), ej('Hip thrust a una pierna', 2, '12')]),
      circuito(5, 'HIIT', [ej('Saltos laterales', 4, '20'), ej('Sentadilla con salto', 4, '8'), ej('Bear crawl', 4, '8m')]),
    ]),
    rutinaCasa('#C07', 'Casa Press D — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Sentadilla búlgara', 2, '10'), ej('Abducción con pausa', 2, '10'), ej('Zancadas', 2, '10')]),
      circuito(2, 'PECHO·HOMBROS', [ej('Flexiones declinadas', 2, '12'), ej('Press militar', 2, '10'), ej('TRX archer press', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Extensión de triceps sobre cabeza', 2, '10'), ej('Zancada cruzada con vuelo lateral', 2, '10'), ej('Banda triceps pushdown', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Plancha estrella con peso', 2, '6'), ej('Bird-dog', 2, '10'), ej('Loop band abducción parada', 2, '15')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '6'), ej('Jumping jacks', 4, '25'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C09', 'Casa Press E — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Hip thrust a una pierna', 2, '10'), ej('Sumo squat to calf raise', 2, '12'), ej('Split squat pulses', 2, '12')]),
      circuito(2, 'PECHO·HOMBROS', [ej('Flexiones diamante', 2, '10'), ej('Arnold press', 2, '10'), ej('TRX chest press', 2, '12')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('TRX archer press', 2, '12'), ej('Vuelos laterales', 2, '12'), ej('Extensión de tríceps con banda', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Ab wheel', 2, '8'), ej('Plancha', 2, '25s'), ej('Patada de glúteo con tobillera', 2, '12')]),
      circuito(5, 'HIIT', [ej('Tuck jumps', 4, '8'), ej('Mountain climbers', 4, '15'), ej('Caminata a plancha', 4, '8')]),
    ]),
    rutinaCasa('#C10', 'Casa Press F — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Elevated side reaches', 2, '12'), ej('Plié dips', 2, '12'), ej('Déficit reverse lunge', 2, '10')]),
      circuito(2, 'PECHO·HOMBROS', [ej('TRX chest press', 2, '15'), ej('Vuelo lateral inclinado', 2, '12'), ej('Flexiones', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Extensión de triceps sobre cabeza', 2, '10'), ej('Elevaciones de hombro adelante', 2, '12'), ej('Banda triceps pushdown', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Crunch oblicuo a una pierna', 2, '12'), ej('Dead bug', 2, '10'), ej('Empuje de cadera en piso con peso', 2, '15')]),
      circuito(5, 'HIIT', [ej('Saltos laterales', 4, '20'), ej('Sentadilla con salto', 4, '8'), ej('Bear crawl', 4, '8m')]),
    ]),

    // ── NAT PULL ───────────────────────────────────────────
    rutinaCasa('#C04', 'Casa Pull A — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Plié dips', 2, '12'), ej('Elevated side reaches', 2, '12'), ej('Sentadilla búlgara con TRX', 2, '10')]),
      circuito(2, 'PIERNAS·CORE', [ej('Peso muerto a una pierna', 2, '10'), ej('Empuje de cadera', 2, '15'), ej('Renegade row', 2, '10')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('TRX row', 2, '15'), ej('Bíceps curl', 2, '12'), ej('TRX face pull', 2, '15')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Plancha estrella con peso', 2, '6'), ej('Banda pull-apart', 2, '20'), ej('Tríceps alto en TRX', 2, '12')]),
      circuito(5, 'HIIT', [ej('Sentadilla con salto', 4, '8'), ej('Bear crawl', 4, '8m'), ej('Saltos laterales', 4, '20')]),
    ]),
    rutinaCasa('#C05', 'Casa Pull B — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Sumo squat to RDL', 2, '10'), ej('Calf raises', 2, '15'), ej('Sentadilla búlgara', 2, '10')]),
      circuito(2, 'PIERNAS·CORE', [ej('Hip thrust a una pierna', 2, '12'), ej('Sentadilla goblet', 2, '12'), ej('Abs complex', 2, '25s')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('Remo', 2, '10'), ej('Bíceps curl martillo', 2, '10'), ej('TRX face pull', 2, '12')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Pallof press', 2, '10'), ej('Fondos en banco', 2, '12'), ej('Remo alto en TRX', 2, '12')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '6'), ej('Jumping jacks', 4, '25'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C06', 'Casa Pull C — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Split squat pulses', 2, '12'), ej('Standing weighted hip abduction', 2, '12'), ej('Step up', 2, '12')]),
      circuito(2, 'PIERNAS·CORE', [ej('Zancadas', 2, '10'), ej('Elevated side leg lifts', 2, '12'), ej('Dead bug', 2, '10')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('Dominadas australianas', 2, '15'), ej('Bíceps curl con banda', 2, '12'), ej('TRX power pull', 2, '10')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Ab wheel', 2, '8'), ej('Extensión de tríceps con banda', 2, '15'), ej('Bíceps curl en equilibrio', 2, '10')]),
      circuito(5, 'HIIT', [ej('Mountain climbers', 4, '15'), ej('Tuck jumps', 4, '8'), ej('Caminata a plancha', 4, '8')]),
    ]),
    rutinaCasa('#C07', 'Casa Pull D — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Sumo squat to RDL', 2, '10'), ej('Copenhague', 2, '15'), ej('Extensión de cadera en 4 puntos', 2, '12')]),
      circuito(2, 'PIERNAS·CORE', [ej('Empuje de cadera en piso con peso', 2, '15'), ej('Sentadilla sumo', 2, '12'), ej('Plancha con arrastre', 2, '10')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('Remo alto en TRX', 2, '12'), ej('Bíceps curl en TRX', 2, '10'), ej('TRX face pull', 2, '15')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Hollow body', 2, '25s'), ej('Fondos en banco', 2, '12'), ej('Remo alto en TRX', 2, '12')]),
      circuito(5, 'HIIT', [ej('Sentadilla con salto', 4, '8'), ej('Bear crawl', 4, '8m'), ej('Saltos laterales', 4, '20')]),
    ]),
    rutinaCasa('#C08', 'Casa Pull E — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Step up', 2, '12'), ej('Elevated side reaches', 2, '12'), ej('Loop band abducción parada', 2, '15')]),
      circuito(2, 'PIERNAS·CORE', [ej('Peso muerto a una pierna', 2, '10'), ej('Empuje de cadera en cajon', 2, '12'), ej('Abs complex', 2, '25s')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('TRX row', 2, '12'), ej('Bíceps curl concentrado', 2, '10'), ej('Dominadas australianas', 2, '12')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Flexión con toque de hombro', 2, '10'), ej('Tríceps alto en TRX a un brazo', 2, '8'), ej('Remo alto en TRX', 2, '20')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '6'), ej('Jumping jacks', 4, '25'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C09', 'Casa Pull F — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Copenhague', 2, '15'), ej('Sentadilla sumo', 2, '15'), ej('Sentadilla búlgara', 2, '10')]),
      circuito(2, 'PIERNAS·CORE', [ej('Hip thrust a una pierna', 2, '12'), ej('Standing weighted hip abduction', 2, '12'), ej('Bird-dog', 2, '10')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('TRX power pull', 2, '10'), ej('Bíceps curl martillo', 2, '10'), ej('Remo', 2, '10')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Peso muerto a una pierna', 2, '8'), ej('French press en puente de glúteos', 2, '12'), ej('Bíceps curl en equilibrio', 2, '12')]),
      circuito(5, 'HIIT', [ej('Caminata a plancha', 4, '8'), ej('Tuck jumps', 4, '8'), ej('Estocada con salto', 4, '8')]),
    ]),

    // ── LEAN PRESS G-J ────────────────────────────────────────
    rutinaCasa('#C13', 'Casa Press G — Lean', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Sentadilla goblet', 2, '12'), ej('Renegade row', 2, '10'), ej('Zancada reversa con remo', 2, '10')]),
      circuito(2, 'PECHO', [ej('Flexiones explosivas', 2, '8'), ej('Banda fly de pecho a un brazo', 2, '12'), ej('TRX archer press', 2, '15')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Arnold press', 2, '8'), ej('Extensión de tríceps con banda', 2, '10'), ej('Vuelo lateral inclinado', 2, '12')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Pallof press', 2, '10'), ej('Crunch oblicuo a una pierna', 2, '12'), ej('Bíceps curl con banda', 2, '10')]),
      circuito(5, 'HIIT', [ej('Mountain climbers', 4, '20'), ej('Burpees', 4, '8'), ej('Jumping jacks', 4, '30')]),
    ]),
    rutinaCasa('#C15', 'Casa Press H — Lean', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Sentadilla con remo en TRX', 2, '12'), ej('Step up', 2, '12'), ej('TRX face pull', 2, '15')]),
      circuito(2, 'PECHO', [ej('Floor press', 2, '10'), ej('Flexiones declinadas', 2, '12'), ej('TRX chest press', 2, '12')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Clean con press a un brazo', 2, '8'), ej('Elevaciones de hombro adelante', 2, '12'), ej('Extensión de triceps sobre cabeza', 2, '10')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Plancha con arrastre', 2, '10'), ej('Crunch oblicuo a una pierna', 2, '12'), ej('Bíceps curl', 2, '10')]),
      circuito(5, 'HIIT', [ej('Caminata a plancha', 4, '8'), ej('Tuck jumps', 4, '8'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C17', 'Casa Press I — Lean', 'Lean', 'press', 2, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Swing a sentadilla goblet', 2, '10'), ej('Sentadilla búlgara', 2, '10'), ej('Remo alto en TRX', 2, '12')]),
      circuito(2, 'PECHO', [ej('Flexiones diamante', 2, '10'), ej('Banda press de pecho a un brazo', 2, '12'), ej('Banda press de pecho', 2, '15')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Thruster con kettlebell', 2, '8'), ej('Vuelos laterales', 2, '12'), ej('Fondos en banco', 2, '12')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Plancha estrella con peso', 2, '6'), ej('Oscilaciones laterales con disco', 2, '12'), ej('Bíceps curl en TRX', 2, '10')]),
      circuito(5, 'HIIT', [ej('Saltos laterales', 4, '20'), ej('Sentadilla con salto', 4, '10'), ej('Bear crawl', 4, '8m')]),
    ]),
    rutinaCasa('#C19', 'Casa Press J — Lean', 'Lean', 'press', 1, [
      circuito(1, 'PIERNAS·ESPALDA', [ej('Remo', 2, '12'), ej('Pistol squat', 2, '8'), ej('Peso muerto a una pierna con remo', 2, '10')]),
      circuito(2, 'PECHO', [ej('Hollow body con press de pecho', 2, '8'), ej('Flexiones explosivas', 2, '8'), ej('TRX archer press', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Arnold press', 2, '10'), ej('Vuelo lateral inclinado', 2, '10'), ej('Extensión de tríceps con banda', 2, '15')]),
      circuito(4, 'CORE·BÍCEPS', [ej('Toe touch con disco', 2, '10'), ej('Bird-dog', 2, '10'), ej('Bíceps curl con banda', 2, '10')]),
      circuito(5, 'HIIT', [ej('Step-up rápidos alternados', 4, '20'), ej('Patinadores', 4, '20'), ej('Rodillas altas', 4, '30')]),
    ]),

    // ── LEAN PULL G-J ─────────────────────────────────────────
    rutinaCasa('#C14', 'Casa Pull G — Lean', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS·CORE', [ej('Zancada con rotación', 2, '10'), ej('Sentadilla búlgara', 2, '10'), ej('Copenhague', 2, '15')]),
      circuito(2, 'ESPALDA', [ej('Peso muerto rumano con remo', 2, '10'), ej('Dominadas australianas', 2, '12'), ej('Banda pull-apart', 2, '20')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl en TRX', 2, '10'), ej('Plancha commando', 2, '10'), ej('Bíceps curl en equilibrio', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Fondos en banco', 2, '12'), ej('Flexiones diamante', 2, '10'), ej('French press', 2, '10')]),
      circuito(5, 'HIIT', [ej('Saltos laterales', 4, '20'), ej('Sentadilla con salto', 4, '10'), ej('Bear crawl', 4, '8m')]),
    ]),
    rutinaCasa('#C16', 'Casa Pull H — Lean', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS·CORE', [ej('Sentadilla con press Pallof', 2, '10'), ej('Peso muerto a una pierna', 2, '10'), ej('Elevación de talones a una pierna', 2, '15')]),
      circuito(2, 'ESPALDA', [ej('Remo', 2, '10'), ej('TRX row', 2, '12'), ej('TRX power pull', 2, '8')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Zancada reversa con curl martillo', 2, '10'), ej('Bird-dog', 2, '10'), ej('Bíceps curl concentrado', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Flexiones', 2, '12'), ej('TRX pec press', 2, '10'), ej('Banda triceps pushdown', 2, '15')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '8'), ej('Jumping jacks', 4, '30'), ej('Mountain climbers', 4, '20')]),
    ]),
    rutinaCasa('#C18', 'Casa Pull I — Lean', 'Lean', 'pull', 1, [
      circuito(1, 'PIERNAS·CORE', [ej('Levantamiento turco', 2, '5'), ej('Step up', 2, '12'), ej('Copenhague', 2, '15')]),
      circuito(2, 'ESPALDA', [ej('Dominadas australianas', 2, '12'), ej('TRX face pull', 2, '15'), ej('Banda pull-apart', 2, '20')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Caminata de maleta', 2, '20m'), ej('Pallof press', 2, '10'), ej('Bíceps curl martillo', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('TRX chest press', 2, '12'), ej('Flexiones declinadas', 2, '12'), ej('French press en puente de glúteos', 2, '12')]),
      circuito(5, 'HIIT', [ej('Tuck jumps', 4, '8'), ej('Caminata a plancha', 4, '8'), ej('Estocada con salto', 4, '8')]),
    ]),
    rutinaCasa('#C20', 'Casa Pull J — Lean', 'Lean', 'pull', 2, [
      circuito(1, 'PIERNAS·CORE', [ej('Zancada reversa con chop diagonal', 2, '10'), ej('Sentadilla sumo', 2, '12'), ej('Elevación de talones a una pierna', 2, '15')]),
      circuito(2, 'ESPALDA', [ej('Arranque con mancuerna', 2, '8'), ej('TRX power pull', 2, '8'), ej('Remo alto en TRX', 2, '12')]),
      circuito(3, 'BÍCEPS·CORE', [ej('Bíceps curl', 2, '10'), ej('Crunch oblicuo a una pierna', 2, '12'), ej('Plancha commando', 2, '10')]),
      circuito(4, 'PECHO·TRÍCEPS', [ej('Banda press de pecho a un brazo', 2, '12'), ej('Banda press de pecho', 2, '15'), ej('Tríceps alto en TRX', 2, '12')]),
      circuito(5, 'HIIT', [ej('Lateral step overs', 4, '20'), ej('Escaladores cruzados', 4, '20'), ej('Plancha con saltos', 4, '20')]),
    ]),

    // ── NAT PRESS H-J ─────────────────────────────────────────
    rutinaCasa('#C13', 'Casa Press H — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Sentadilla goblet con press', 2, '10'), ej('Calf raises', 2, '15'), ej('Hip thrust a una pierna', 2, '10')]),
      circuito(2, 'PECHO·HOMBROS', [ej('Floor press', 2, '10'), ej('Press militar', 2, '10'), ej('Flexiones declinadas', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Zancada reversa con press a un brazo', 2, '8'), ej('Vuelos laterales', 2, '12'), ej('Fondos en banco', 2, '12')]),
      circuito(4, 'CORE·PIERNAS', [ej('Plancha lateral', 2, '25s'), ej('Bird-dog', 2, '10'), ej('Loop band abducción parada', 2, '15')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '6'), ej('Sentadilla con salto', 4, '8'), ej('Bear crawl', 4, '8m')]),
    ]),
    rutinaCasa('#C15', 'Casa Press I — Nat', 'Nat', 'press', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Step-up con rodilla al pecho', 2, '10'), ej('Sentadilla búlgara', 2, '10'), ej('Abducción con pausa', 2, '10')]),
      circuito(2, 'PECHO·HOMBROS', [ej('Thruster con kettlebell', 2, '8'), ej('Banda press de pecho', 2, '15'), ej('Vuelo lateral inclinado', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Extensión de triceps sobre cabeza', 2, '10'), ej('Elevaciones de hombro adelante', 2, '12'), ej('Banda triceps pushdown', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Plancha estrella con peso', 2, '6'), ej('Dead bug', 2, '12'), ej('Standing weighted hip abduction', 2, '15')]),
      circuito(5, 'HIIT', [ej('Tuck jumps', 4, '8'), ej('Mountain climbers', 4, '15'), ej('Saltos laterales', 4, '20')]),
    ]),
    rutinaCasa('#C17', 'Casa Press J — Nat', 'Nat', 'press', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Zancada con rotación', 2, '10'), ej('Sentadilla sumo', 2, '12'), ej('Patada de glúteo con tobillera', 2, '12')]),
      circuito(2, 'PECHO·HOMBROS', [ej('Sentadilla goblet con press', 2, '10'), ej('TRX archer press', 2, '10'), ej('Flexiones', 2, '10')]),
      circuito(3, 'HOMBROS·TRÍCEPS', [ej('Zancada cruzada con vuelo lateral', 2, '10'), ej('French press', 2, '10'), ej('Extensión de tríceps con banda', 2, '15')]),
      circuito(4, 'CORE·PIERNAS', [ej('Caminata con brazo arriba', 2, '20m'), ej('Plancha lateral', 2, '25s'), ej('Copenhague', 2, '15')]),
      circuito(5, 'HIIT', [ej('Tuck jumps', 4, '8'), ej('Estocada con salto', 4, '8'), ej('Caminata a plancha', 4, '8')]),
    ]),

    // ── NAT PULL H-J ──────────────────────────────────────────
    rutinaCasa('#C14', 'Casa Pull H — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Peso muerto a una pierna con remo', 2, '10'), ej('Elevated side reaches', 2, '12'), ej('Plié dips', 2, '12')]),
      circuito(2, 'PIERNAS·CORE', [ej('Sentadilla con press Pallof', 2, '10'), ej('Hip thrust a una pierna', 2, '12'), ej('Empuje de cadera en piso con peso', 2, '15')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('TRX row', 2, '15'), ej('Bíceps curl martillo', 2, '10'), ej('Dominadas australianas', 2, '12')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Pallof press', 2, '10'), ej('French press en puente de glúteos', 2, '12'), ej('Banda pull-apart', 2, '20')]),
      circuito(5, 'HIIT', [ej('Jumping jacks', 4, '25'), ej('Estocada con salto', 4, '8'), ej('Caminata a plancha', 4, '8')]),
    ]),
    rutinaCasa('#C16', 'Casa Pull I — Nat', 'Nat', 'pull', 2, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Zancada reversa con curl martillo', 2, '10'), ej('Sumo squat to RDL', 2, '10'), ej('Calf raises', 2, '15')]),
      circuito(2, 'PIERNAS·CORE', [ej('Peso muerto rumano con remo', 2, '10'), ej('Hip thrust a una pierna', 2, '10'), ej('Hollow body', 2, '25s')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('TRX power pull', 2, '10'), ej('Bíceps curl con banda', 2, '12'), ej('Remo', 2, '10')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Plancha con arrastre', 2, '10'), ej('Tríceps alto en TRX a un brazo', 2, '8'), ej('Ab wheel', 2, '8')]),
      circuito(5, 'HIIT', [ej('Burpees', 4, '6'), ej('Sentadilla con salto', 4, '8'), ej('Bear crawl', 4, '8m')]),
    ]),
    rutinaCasa('#C18', 'Casa Pull J — Nat', 'Nat', 'pull', 1, [
      circuito(1, 'PIERNAS·GLÚTEOS', [ej('Zancada reversa con chop diagonal', 2, '10'), ej('Plié squat', 2, '15'), ej('Split squat pulses', 2, '12')]),
      circuito(2, 'PIERNAS·CORE', [ej('Hip thrust a una pierna', 2, '12'), ej('Abducción con pausa', 2, '10'), ej('Dead bug', 2, '10')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('Dominadas australianas', 2, '15'), ej('Bíceps curl martillo', 2, '10'), ej('Remo alto en TRX', 2, '12')]),
      circuito(4, 'CORE·TRÍCEPS', [ej('Caminata de maleta', 2, '20m'), ej('Extensión de triceps sobre cabeza', 2, '10'), ej('Espinales con disco', 2, '10')]),
      circuito(5, 'HIIT', [ej('Step-up rápidos alternados', 4, '20'), ej('Lateral step overs', 4, '20'), ej('Saltos laterales', 4, '20')]),
    ]),
  ];
}

function rutinaRecovery(numero, nombre, usuario, semana_ciclo, circuitos) {
  return {
    id: stableId(nombre, usuario, 'REC'), numero, nombre, usuario,
    lugar: 'RECOVERY', tipo: 'cross', foco: 'recovery', semana_ciclo,
    circuitos, updatedAt: new Date().toISOString(), pendingSync: false,
  };
}

function rutinaHiit(numero, nombre, usuario, circuitos) {
  return {
    id: stableId(nombre, usuario, 'HIIT'), numero, nombre, usuario,
    lugar: 'HIIT', tipo: 'cross', foco: 'hiit', semana_ciclo: 1,
    circuitos, updatedAt: new Date().toISOString(), pendingSync: false,
  };
}

// Seis sesiones de HIIT suelto, para cambiar la rutina del dia por una de puro
// acondicionamiento. Van en el lugar HIIT y no en Casa a proposito: ver el
// comentario del lugar en lugares.js.
//
// El doble de lo que trae un C5 de Casa: 6 ejercicios en dos bloques de tres,
// 4 series cada uno.
//
// Los ejercicios se eligieron contra el uso real de los C5 de Casa. Primero los
// 13 que no aparecian nunca y los 5 que aparecian una vez; los 6 que ya estan
// 11 a 13 veces en Casa entran UNA sola vez en todo el ciclo.
//
// Ninguna familia se repite a menos de 3 rutinas de distancia, que es la misma
// regla del anillo de Casa aplicada a este anillo de 6. Ojo si se tocan: en un
// anillo de 6 los unicos pares posibles a distancia 3 son (1,4), (2,5) y (3,6),
// asi que cada repeticion ata dos rutinas opuestas y de mas repeticiones salen
// sesiones casi iguales. Con 30 nombres sobran 6 repeticiones y las opuestas
// comparten 1 a 3 de 6; con 24 sobraban 12 y compartian 4 a 5.
function createHiitRoutines() {
  return [
    rutinaHiit('#H01', 'HIIT 1 — Lean', 'Lean', [
      circuito(1, 'HIIT A', [ej('Boxeo de sombra', 4, '40s'), ej('Marcha en puente de glúteos con banda', 4, '20'), ej('Talones a la cola', 4, '30')]),
      circuito(2, 'HIIT B', [ej('Lateral step overs', 4, '20'), ej('Mountain climbers', 4, '20'), ej('Saltos laterales', 4, '20')]),
    ]),
    rutinaHiit('#H02', 'HIIT 2 — Lean', 'Lean', [
      circuito(1, 'HIIT A', [ej('Burpee sin salto', 4, '10'), ej('Patada de glúteo a perro orinando con banda', 4, '15'), ej('Estocada-estocada-sentadilla con salto', 4, '20')]),
      circuito(2, 'HIIT B', [ej('Step-up rápidos alternados', 4, '20'), ej('Burpees', 4, '8'), ej('Tuck jumps', 4, '8')]),
    ]),
    rutinaHiit('#H03', 'HIIT 3 — Lean', 'Lean', [
      circuito(1, 'HIIT A', [ej('Escaladores cruzados', 4, '20'), ej('Peso muerto a una pierna con rodilla arriba', 4, '10'), ej('Pasadas de velocidad', 4, '20m')]),
      circuito(2, 'HIIT B', [ej('Jumping jacks', 4, '30'), ej('Leñador con banda', 4, '12'), ej('Sprint de escalera', 4, '30s')]),
    ]),
    rutinaHiit('#H04', 'HIIT 4 — Lean', 'Lean', [
      circuito(1, 'HIIT A', [ej('Estocada reversa con rodilla arriba', 4, '12'), ej('Saltos al cajón', 4, '10'), ej('Patinadores', 4, '20')]),
      circuito(2, 'HIIT B', [ej('Bear crawl', 4, '8m'), ej('Sentadilla con salto', 4, '10'), ej('Boxeo de sombra', 4, '40s')]),
    ]),
    rutinaHiit('#H05', 'HIIT 5 — Lean', 'Lean', [
      circuito(1, 'HIIT A', [ej('High pull con kettlebell', 4, '12'), ej('Sit-through', 4, '12'), ej('Plancha con saltos', 4, '20')]),
      circuito(2, 'HIIT B', [ej('Saltar la cuerda', 4, '40s'), ej('Burpee sin salto', 4, '10'), ej('Patada de glúteo a perro orinando con banda', 4, '15')]),
    ]),
    rutinaHiit('#H06', 'HIIT 6 — Lean', 'Lean', [
      circuito(1, 'HIIT A', [ej('Leñador con banda', 4, '12'), ej('Sprint de escalera', 4, '30s'), ej('Rodillas altas', 4, '30')]),
      circuito(2, 'HIIT B', [ej('Caminata a plancha', 4, '8m'), ej('Estocada con salto', 4, '8'), ej('Escaladores cruzados', 4, '20')]),
    ]),
    rutinaHiit('#H01', 'HIIT 1 — Nat', 'Nat', [
      circuito(1, 'HIIT A', [ej('Boxeo de sombra', 4, '35s'), ej('Marcha en puente de glúteos con banda', 4, '16'), ej('Talones a la cola', 4, '25')]),
      circuito(2, 'HIIT B', [ej('Lateral step overs', 4, '20'), ej('Mountain climbers', 4, '15'), ej('Saltos laterales', 4, '20')]),
    ]),
    rutinaHiit('#H02', 'HIIT 2 — Nat', 'Nat', [
      circuito(1, 'HIIT A', [ej('Burpee sin salto', 4, '8'), ej('Patada de glúteo a perro orinando con banda', 4, '12'), ej('Estocada-estocada-sentadilla con salto', 4, '20')]),
      circuito(2, 'HIIT B', [ej('Step-up rápidos alternados', 4, '20'), ej('Burpees', 4, '6'), ej('Tuck jumps', 4, '8')]),
    ]),
    rutinaHiit('#H03', 'HIIT 3 — Nat', 'Nat', [
      circuito(1, 'HIIT A', [ej('Escaladores cruzados', 4, '15'), ej('Peso muerto a una pierna con rodilla arriba', 4, '8'), ej('Pasadas de velocidad', 4, '20m')]),
      circuito(2, 'HIIT B', [ej('Jumping jacks', 4, '25'), ej('Leñador con banda', 4, '10'), ej('Sprint de escalera', 4, '25s')]),
    ]),
    rutinaHiit('#H04', 'HIIT 4 — Nat', 'Nat', [
      circuito(1, 'HIIT A', [ej('Estocada reversa con rodilla arriba', 4, '10'), ej('Saltos al cajón', 4, '8'), ej('Patinadores', 4, '20')]),
      circuito(2, 'HIIT B', [ej('Bear crawl', 4, '8m'), ej('Sentadilla con salto', 4, '8'), ej('Boxeo de sombra', 4, '35s')]),
    ]),
    rutinaHiit('#H05', 'HIIT 5 — Nat', 'Nat', [
      circuito(1, 'HIIT A', [ej('High pull con kettlebell', 4, '10'), ej('Sit-through', 4, '10'), ej('Plancha con saltos', 4, '20')]),
      circuito(2, 'HIIT B', [ej('Saltar la cuerda', 4, '35s'), ej('Burpee sin salto', 4, '8'), ej('Patada de glúteo a perro orinando con banda', 4, '12')]),
    ]),
    rutinaHiit('#H06', 'HIIT 6 — Nat', 'Nat', [
      circuito(1, 'HIIT A', [ej('Leñador con banda', 4, '10'), ej('Sprint de escalera', 4, '25s'), ej('Rodillas altas', 4, '25')]),
      circuito(2, 'HIIT B', [ej('Caminata a plancha', 4, '8m'), ej('Estocada con salto', 4, '8'), ej('Escaladores cruzados', 4, '15')]),
    ]),
  ];
}

function createRecoveryRoutines() {
  // Recovery post-cirugía ósea (injerto + membrana + tachuelas)
  // Reglas: sin Valsalva, sin inversiones, sin presión abdominal alta,
  // cargas livianas 40-50%, respiración continua.
  return [
    // Lunes 13 — Movilidad y activación suave
    rutinaRecovery('#R01', 'Recovery 1 · Movilidad y activación', 'Nat', 1, [
      circuito(1, 'MOVILIDAD', [ej('Cat-cow', 3, '10'), ej('Yoga suave', 1, '8 min', { tipo: 'movilidad' })]),
      circuito(2, 'ACTIVACIÓN SUAVE', [ej('Puente de glúteos', 3, '12'), ej('Bird-dog', 3, '10')]),
      circuito(3, 'PIERNAS LIVIANAS', [ej('Sentadilla corporal', 3, '12'), ej('Calf raises', 3, '15')]),
      circuito(4, 'CORE POSTURAL', [ej('Plancha isométrica', 3, '20s'), ej('TRX face pull', 3, '15')]),
    ]),
    // Martes 14 — Glúteos y piernas sin carga axial
    rutinaRecovery('#R02', 'Recovery 2 · Glúteos y piernas suave', 'Nat', 1, [
      circuito(1, 'MOVILIDAD', [ej('Cat-cow', 2, '10'), ej('Rotación de hombros con banda', 2, '12')]),
      circuito(2, 'GLÚTEOS', [ej('Hip thrust a una pierna', 3, '10'), ej('Extensión de cadera en 4 puntos', 3, '12')]),
      circuito(3, 'PIERNAS', [ej('Estocadas estáticas', 3, '10'), ej('Hip hinge corporal', 3, '12')]),
      circuito(4, 'CORE SUAVE', [ej('Plancha lateral', 3, '15s'), ej('Bird-dog', 3, '10')]),
    ]),
    // Miércoles 15 — Core, movilidad y tren superior muy liviano
    rutinaRecovery('#R03', 'Recovery 3 · Core y movilidad', 'Nat', 1, [
      circuito(1, 'MOVILIDAD', [ej('Yoga suave', 1, '10 min', { tipo: 'movilidad' })]),
      circuito(2, 'CORE SIN PRESIÓN', [ej('Plancha isométrica', 3, '20s'), ej('Bird-dog', 3, '10'), ej('Cat-cow', 3, '8')]),
      circuito(3, 'POSTURA', [ej('Remo alto en TRX', 3, '15'), ej('Banda pull-apart', 3, '15')]),
      circuito(4, 'ACTIVACIÓN PIERNA', [ej('Sentadilla corporal', 3, '12'), ej('Puente de glúteos', 3, '15')]),
    ]),
    // Jueves 16 — Tren superior liviano con kettlebell chica
    rutinaRecovery('#R04', 'Recovery 4 · Tren superior liviano', 'Nat', 1, [
      circuito(1, 'MOVILIDAD', [ej('Rotación de hombros con banda', 3, '12'), ej('Cat-cow', 2, '10')]),
      circuito(2, 'HOMBROS SUAVE', [ej('Press militar suave con kettlebell', 3, '10'), ej('TRX face pull', 3, '15')]),
      circuito(3, 'BRAZOS', [ej('Bíceps curl suave', 3, '12'), ej('Bíceps curl con banda', 3, '15')]),
      circuito(4, 'GLÚTEOS', [ej('Puente de glúteos', 3, '15'), ej('Extensión de cadera en 4 puntos', 3, '12')]),
    ]),
    // Viernes 17 — Integrativa suave cierre de semana
    rutinaRecovery('#R05', 'Recovery 5 · Integrativa suave', 'Nat', 1, [
      circuito(1, 'MOVILIDAD', [ej('Cat-cow', 3, '10'), ej('Rotación de hombros con banda', 2, '12')]),
      circuito(2, 'PIERNAS · GLÚTEOS', [ej('Sentadilla corporal', 3, '12'), ej('Hip thrust a una pierna', 3, '10')]),
      circuito(3, 'CORE', [ej('Plancha isométrica', 3, '25s'), ej('Plancha lateral', 3, '15s'), ej('Bird-dog', 3, '10')]),
      circuito(4, 'CIERRE', [ej('Remo alto en TRX', 3, '15'), ej('Yoga suave', 1, '6 min', { tipo: 'movilidad' })]),
    ]),
  ];
}

function assignCalendar(rutinas, startDate, calendarStart) {
  const overrides = { Lean: {}, Nat: {} };
  const today = new Date(calendarStart || startDate);
  today.setHours(0, 0, 0, 0);

  for (const usuario of ['Lean', 'Nat']) {
    // SPORT_FITNESS for Mon/Wed/Fri
    const sfRutinas = rutinas.filter(r => r.usuario === usuario && r.lugar === 'SPORT_FITNESS');
    const sfPress = sfRutinas.filter(r => r.foco === 'press');
    const sfPull = sfRutinas.filter(r => r.foco === 'pull');
    let sfPressIdx = 0, sfPullIdx = 0;

    // RIO for Saturday
    const rioRutinas = rutinas.filter(r => r.usuario === usuario && r.lugar === 'RIO');
    const rioPress = rioRutinas.filter(r => r.foco === 'press');
    const rioPull = rioRutinas.filter(r => r.foco === 'pull');
    let rioPressIdx = 0, rioPullIdx = 0;

    // 8 weeks = 56 days
    for (let dayOffset = 0; dayOffset < 56; dayOffset++) {
      const date = new Date(today);
      date.setDate(date.getDate() + dayOffset);
      const dow = getISODayOfWeek(date);
      const cycleWeek = getCycleWeek(date, startDate);

      // Mon(1), Wed(3), Fri(5) → SPORT_FITNESS (only before May 11)
      if ((dow === 1 || dow === 3 || dow === 5) && formatDateISO(date) < '2026-05-11') {
        const foco = getFocusForDay(dow, cycleWeek);
        if (!foco) continue;

        let r;
        if (foco === 'press') {
          r = sfPress[sfPressIdx % sfPress.length];
          sfPressIdx++;
        } else {
          r = sfPull[sfPullIdx % sfPull.length];
          sfPullIdx++;
        }
        overrides[usuario][formatDateISO(date)] = { rutinaId: r.id, tipo: foco };
      }

      // Saturday(6) → RIO (inverse foco of Friday)
      if (dow === 6 && rioRutinas.length > 0) {
        const rioFoco = getRioFocusForSaturday(cycleWeek);
        let r;
        if (rioFoco === 'press') {
          if (rioPress.length > 0) {
            r = rioPress[rioPressIdx % rioPress.length];
            rioPressIdx++;
          }
        } else {
          if (rioPull.length > 0) {
            r = rioPull[rioPullIdx % rioPull.length];
            rioPullIdx++;
          }
        }
        if (r) {
          overrides[usuario][formatDateISO(date)] = { rutinaId: r.id, tipo: rioFoco, lugar: 'RIO' };
        }
      }
    }
  }

  return overrides;
}

async function loadBackup() {
  // Try local first (works in dev and deployed), then remote fallback
  for (const url of [BACKUP_URL_LOCAL, BACKUP_URL_REMOTE]) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      console.log(`[Seed] Backup loaded from ${url}`);
      return data;
    } catch (e) {
      console.warn(`[Seed] Backup not available at ${url}`, e.message);
    }
  }
  console.warn('[Seed] No backup available, starting clean');
  return null;
}

function migrateBackup(backup) {
  if (!backup) return;

  // Sesiones
  if (backup.sesiones) {
    const existing = store.getAll(store.KEYS.sesiones);
    if (existing.length === 0) {
      store.set(store.KEYS.sesiones, backup.sesiones);
    }
  }

  // Progresion
  if (backup.progresion) {
    const existing = store.getObj(store.KEYS.progresion);
    if (Object.keys(existing).length === 0) {
      store.set(store.KEYS.progresion, backup.progresion);
    }
  }

  // Theme
  if (backup.theme) {
    const existing = store.get(store.KEYS.theme);
    if (!existing) {
      store.set(store.KEYS.theme, backup.theme);
    }
  }

  // Rutinas URUGUAY only from backup (RIO routines are now generated by createRioRoutines)
  if (backup.rutinas_rio_uruguay) {
    const existing = store.getAll(store.KEYS.rutinas);
    const existingIds = existing.filter(r => r.lugar === 'URUGUAY').map(r => r.id);

    // Deduplicate by usuario+numero (keep first occurrence)
    const seen = new Set();
    const deduped = backup.rutinas_rio_uruguay.filter(r => {
      const key = `${r.usuario}|${r.numero}`;
      if (seen.has(key)) return false;
      seen.add(key);
      // Only keep URUGUAY routines — RIO are now generated fresh
      const isUY = (r.nombre || '').includes('🇺🇾');
      return isUY;
    });

    const newRutinas = deduped
      .map(r => {
        return { ...r, id: r.id || uid(), lugar: 'URUGUAY', tipo: 'cross', pendingSync: false };
      })
      .filter(r => !existingIds.includes(r.id));

    // Renumber: #001, #002, ...
    newRutinas.forEach((r, i) => {
      r.numero = `#${String(i + 1).padStart(3, '0')}`;
    });

    if (newRutinas.length > 0) {
      store.set(store.KEYS.rutinas, [...existing, ...newRutinas]);
      console.log(`[Seed] Loaded ${newRutinas.length} URUGUAY routines (from ${backup.rutinas_rio_uruguay.length} backup entries)`);
    }
  }
}

export function verifyRioSeed() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  const rio = rutinas.filter(r => r.lugar === 'RIO');
  const errors = [];

  if (rio.length !== 30) errors.push(`Total RIO: ${rio.length} (debe ser 30)`);

  const leanRio = rio.filter(r => r.usuario === 'Lean');
  const natRio = rio.filter(r => r.usuario === 'Nat');
  if (leanRio.length !== 15) errors.push(`Lean RIO: ${leanRio.length} (debe ser 15)`);
  if (natRio.length !== 15) errors.push(`Nat RIO: ${natRio.length} (debe ser 15)`);

  // Check pull/press distribution
  const leanPull = leanRio.filter(r => r.foco === 'pull');
  const leanPress = leanRio.filter(r => r.foco === 'press');
  if (leanPull.length !== 8) errors.push(`Lean RIO pull: ${leanPull.length} (debe ser 8)`);
  if (leanPress.length !== 7) errors.push(`Lean RIO press: ${leanPress.length} (debe ser 7)`);

  const natPull = natRio.filter(r => r.foco === 'pull');
  const natPress = natRio.filter(r => r.foco === 'press');
  if (natPull.length !== 8) errors.push(`Nat RIO pull: ${natPull.length} (debe ser 8)`);
  if (natPress.length !== 7) errors.push(`Nat RIO press: ${natPress.length} (debe ser 7)`);

  // Each routine must have 5 circuits
  rio.forEach(r => {
    if (r.circuitos.length < 5 || r.circuitos.length > 6) errors.push(`${r.nombre}: ${r.circuitos.length} circuitos (debe ser 5-6)`);
    const c1 = r.circuitos[0]?.nombre || '';
    const validC1 = ['PECHO·TRÍCEPS', 'ESPALDA·BÍCEPS', 'PIERNAS·GLÚTEOS', 'ACTIVACIÓN'];
    if (!validC1.includes(c1)) {
      errors.push(`${r.nombre}: C1 '${c1}' no válido`);
    }
    // All must be tipo 'cross' and lugar 'RIO'
    if (r.tipo !== 'cross') errors.push(`${r.nombre}: tipo=${r.tipo} (debe ser cross)`);
    if (r.lugar !== 'RIO') errors.push(`${r.nombre}: lugar=${r.lugar} (debe ser RIO)`);
    // semana_ciclo must be 1 or 2
    if (r.semana_ciclo !== 1 && r.semana_ciclo !== 2) {
      errors.push(`${r.nombre}: semana_ciclo=${r.semana_ciclo} (debe ser 1 o 2)`);
    }
  });

  if (errors.length) {
    console.error('[RIO Seed ERRORS]', errors);
    return false;
  }
  console.log('[RIO Seed OK] ✅');
  return true;
}

export function verifySeedV2() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  const sf = rutinas.filter(r => r.lugar === 'SPORT_FITNESS');
  // Use specific patterns to avoid false positives like "jalón al pecho"
  const PRESS_PATTERNS = [/press de pecho/, /press inclinado/, /fondos de pecho/, /\bbanca\b/, /pecho con polea/, /flexiones diamante/];
  const PULL_PATTERNS = [/\bremo\b/, /\bjalón\b/, /\bjalon\b/, /\bdominad/, /\btracción\b/];
  const errors = [];

  sf.forEach(r => {
    const hasPassadas = r.circuitos.some(c => c.nombre === 'CORE+CARDIO' && c.ejercicios.some(e => e.nombre === 'Pasadas de velocidad'));
    const expectedLen = hasPassadas ? 5 : 6;
    if (r.circuitos.length !== expectedLen) errors.push(`${r.nombre}: ${r.circuitos.length} circuitos (esperado ${expectedLen})`);
    if (!hasPassadas && r.circuitos[5]?.nombre !== 'HIIT') errors.push(`${r.nombre}: C6 no es HIIT`);

    const upperEjs = r.circuitos.slice(1, 5).flatMap(c => c.ejercicios.map(e => e.nombre.toLowerCase()));

    if (r.foco === 'pull' && upperEjs.some(e => PRESS_PATTERNS.some(p => p.test(e)))) {
      errors.push(`${r.nombre}: Pull tiene ejercicios de press`);
    }
    if (r.foco === 'press' && upperEjs.some(e => PULL_PATTERNS.some(p => p.test(e)))) {
      errors.push(`${r.nombre}: Press tiene ejercicios de pull`);
    }
    if (r.usuario === 'Nat' && r.circuitos[4]?.nombre !== 'GLÚTEOS') {
      errors.push(`${r.nombre}: Nat C5 no es GLÚTEOS`);
    }
  });

  if (sf.length !== 30) errors.push(`Total SF: ${sf.length} (debe ser 30)`);

  if (errors.length) {
    console.error('[Seed v2 ERRORS]', errors);
    return false;
  }
  console.log('[Seed v2 OK] ✅');
  return true;
}

const SEED_VERSION = '2.73';

// One-time dedup: clean duplicates from previous buggy seed runs
function deduplicateRutinas() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  // Group by dedup key, collect all IDs per group, pick winner
  const groups = new Map(); // dedupKey → { winner, loserIds[] }
  for (const r of rutinas) {
    const dk = `${r.nombre}__${r.usuario}__${r.lugar}`;
    const group = groups.get(dk);
    if (!group) {
      groups.set(dk, { winner: r, loserIds: [] });
    } else {
      if (reemplaza(r, group.winner)) {
        group.loserIds.push(group.winner.id);
        group.winner = r;
      } else {
        group.loserIds.push(r.id);
      }
    }
  }

  // Build ID remap: loserId → winnerId
  const idRemap = new Map();
  for (const { winner, loserIds } of groups.values()) {
    for (const lid of loserIds) {
      idRemap.set(lid, winner.id);
    }
  }

  if (idRemap.size === 0) return;

  const unique = [...groups.values()].map(g => g.winner);
  store.set(store.KEYS.rutinas, unique);

  // Remap overrides so calendar assignments survive
  const overrides = store.getObj(store.KEYS.overrides);
  let remapped = false;
  for (const usuario of Object.keys(overrides)) {
    const userOv = overrides[usuario];
    for (const date of Object.keys(userOv)) {
      const oldId = userOv[date].rutinaId;
      if (idRemap.has(oldId)) {
        userOv[date].rutinaId = idRemap.get(oldId);
        remapped = true;
      }
    }
  }
  if (remapped) store.set(store.KEYS.overrides, overrides);

  // Remap sesiones so completed days still link to current routines
  const sesiones = store.getAll(store.KEYS.sesiones);
  let sesionesRemapped = false;
  for (const s of sesiones) {
    if (s.rutinaId && idRemap.has(s.rutinaId)) {
      s.rutinaId = idRemap.get(s.rutinaId);
      sesionesRemapped = true;
    }
  }
  if (sesionesRemapped) store.set(store.KEYS.sesiones, sesiones);

  console.log(`[Dedup] ${rutinas.length} → ${unique.length} rutinas, remapped ${idRemap.size} IDs`);
}

function backfillSesionLugar() {
  const sesiones = store.getAll(store.KEYS.sesiones);
  const rutinas = store.getAll(store.KEYS.rutinas);
  let changed = false;
  for (const s of sesiones) {
    if (s.lugar) continue;
    // Try to find lugar from rutina
    if (s.rutinaId) {
      const r = rutinas.find(rt => rt.id === s.rutinaId);
      if (r?.lugar) { s.lugar = r.lugar; changed = true; continue; }
    }
    // Infer from name
    const name = (s.rutinaNombre || '').toUpperCase();
    if (name.includes('RÍO') || name.includes('RIO')) { s.lugar = 'RIO'; changed = true; }
    else if (name.includes('URUGUAY')) { s.lugar = 'URUGUAY'; changed = true; }
    else if (name.includes('CASA')) { s.lugar = 'CASA'; changed = true; }
    else { s.lugar = 'SPORT_FITNESS'; changed = true; }
  }
  if (changed) store.set(store.KEYS.sesiones, sesiones);
}

function rebuildProgresionWithLugar() {
  const sesiones = store.getAll(store.KEYS.sesiones);
  const prog = store.getObj(store.KEYS.progresion);
  // Check if migration needed: any user-level entry with lastWeight (old format)
  let needsMigration = false;
  for (const [, users] of Object.entries(prog)) {
    for (const [, data] of Object.entries(users)) {
      if (data?.lastWeight !== undefined) { needsMigration = true; break; }
    }
    if (needsMigration) break;
  }
  if (!needsMigration) return;

  // Rebuild from sesiones
  const newProg = {};
  const sorted = [...sesiones].sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''));
  for (const s of sorted) {
    const lugar = s.lugar || 'SPORT_FITNESS';
    const usuario = s.usuario;
    for (const c of (s.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        if (!e.usaPeso) continue;
        const done = (e.seriesData || []).filter(sr => sr.done && sr.peso > 0);
        if (done.length === 0) continue;
        const maxPeso = Math.max(...done.map(sr => sr.peso));
        const allReps = (e.seriesData || []).every(sr => sr.done);
        if (!newProg[e.nombre]) newProg[e.nombre] = {};
        if (!newProg[e.nombre][usuario]) newProg[e.nombre][usuario] = {};
        const prev = newProg[e.nombre][usuario][lugar];
        const prevCount = prev?.consecutiveComplete ?? 0;
        const weightChanged = prev && prev.lastWeight && maxPeso !== prev.lastWeight;
        const consecutiveComplete = weightChanged
          ? (allReps ? 1 : 0)
          : (allReps ? prevCount + 1 : 0);
        newProg[e.nombre][usuario][lugar] = {
          lastWeight: maxPeso,
          consecutiveComplete,
          lastDate: s.fecha,
        };
      }
    }
  }
  store.set(store.KEYS.progresion, newProg);
  console.log('[Seed] Rebuilt progresion with lugar separation');
}

function repairOverrides() {
  const overrides = store.getObj(store.KEYS.overrides);
  const rutinas = store.getAll(store.KEYS.rutinas);
  const rutinaById = new Map(rutinas.map(r => [r.id, r]));
  let repaired = false;

  for (const usuario of Object.keys(overrides)) {
    const userOv = overrides[usuario];
    for (const date of Object.keys(userOv)) {
      const ov = userOv[date];
      if (!ov?.rutinaId) continue;

      const r = rutinaById.get(ov.rutinaId);
      if (r) {
        if (!ov.lugar || !ov.tipo) {
          ov.lugar = r.lugar;
          ov.tipo = r.foco;
          repaired = true;
        }
        continue;
      }

      // Stale rutinaId — try to find a matching rutina
      const lugar = ov.lugar || 'SPORT_FITNESS';
      const tipo = ov.tipo; // 'press' or 'pull'
      const match = rutinas.find(r2 =>
        r2.usuario === usuario && r2.lugar === lugar && r2.foco === tipo
      );

      if (match) {
        ov.rutinaId = match.id;
        ov.lugar = match.lugar;
        ov.tipo = match.foco;
        repaired = true;
      } else {
        delete userOv[date];
        repaired = true;
      }
    }
  }

  if (repaired) {
    store.set(store.KEYS.overrides, overrides);
    console.log('[Seed] Repaired stale override rutinaIds');
  }
}

// Rename old "Peso muerto rumano/sumo" variants in CASA and RIO rutinas
// to "Peso muerto a una pierna"
// doesn't scale at home/river with kettlebells 8/12kg, so switch to a
// single-leg version that's challenging even with light load.
function renameHomeDeadliftsToSingleLeg() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  if (!Array.isArray(rutinas) || rutinas.length === 0) return;
  const OLD_NAMES = new Set([
    'Peso muerto rumano',
    'Peso muerto rumano con kettlebell',
    'Peso muerto sumo',
    'Peso muerto con barra',
  ]);
  const NEW_NAME = 'Peso muerto a una pierna';
  let changed = false;
  for (const r of rutinas) {
    if (r.lugar !== 'CASA' && r.lugar !== 'RIO') continue;
    for (const c of (r.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        if (OLD_NAMES.has(e.nombre)) {
          e.nombre = NEW_NAME;
          changed = true;
        }
      }
    }
    if (changed) r.updatedAt = new Date().toISOString();
  }
  if (changed) {
    store.set(store.KEYS.rutinas, rutinas);
    console.log('[Seed] renamed peso muerto → una pierna in CASA/RIO rutinas');
  }
}

// Generic exercise rename — updates rutinas, sesiones (historical) and
// progresion keys so references stay consistent across the app.
function renameExercise(oldName, newName) {
  let anyChanged = false;

  const rutinas = store.getAll(store.KEYS.rutinas);
  let rutinasChanged = false;
  for (const r of rutinas || []) {
    for (const c of (r.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        if (e.nombre === oldName) {
          e.nombre = newName;
          rutinasChanged = true;
        }
      }
    }
    if (rutinasChanged) r.updatedAt = new Date().toISOString();
  }
  if (rutinasChanged) { store.set(store.KEYS.rutinas, rutinas); anyChanged = true; }

  const sesiones = store.getAll(store.KEYS.sesiones);
  let sesionesChanged = false;
  for (const s of sesiones || []) {
    for (const c of (s.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        if (e.nombre === oldName) {
          e.nombre = newName;
          sesionesChanged = true;
        }
      }
    }
  }
  if (sesionesChanged) { store.set(store.KEYS.sesiones, sesiones); anyChanged = true; }

  const prog = store.getObj(store.KEYS.progresion);
  if (prog && prog[oldName]) {
    prog[newName] = { ...(prog[newName] || {}), ...prog[oldName] };
    delete prog[oldName];
    store.set(store.KEYS.progresion, prog);
    anyChanged = true;
  }

  if (anyChanged) console.log(`[Seed] renamed exercise: "${oldName}" → "${newName}"`);
}

function applyExerciseRenames() {
  const RENAME_MAP = new Map([
    ['Hollow body con plato rucking', 'Abs complex'],
    ['Hollow body con peso', 'Abs complex'],
    ['Muscle-up negativo en barra', 'TRX power pull'],
    ['Empuje de cadera con plato rucking', 'Empuje de cadera'],
    ['Bíceps curl en TRX con chaleco', 'Bíceps curl en TRX'],
    ['Sumo con barra', 'Sentadilla sumo'],
    ['Sumo con rusas', 'Sentadilla sumo'],
    ['Sentadilla sumo con kettlebell', 'Sentadilla sumo'],
    ['Sentadilla búlgara con kettlebell', 'Sentadilla búlgara'],
    ['Vuelos laterales con banda', 'Vuelos laterales'],
    ['Dominadas australianas con chaleco', 'Dominadas australianas'],
    ['Bear crawl con chaleco', 'Bear crawl'],
    ['Burpees con chaleco', 'Burpees'],
    ['Sentadilla con salto con chaleco', 'Sentadilla con salto'],
    ['Mountain climbers con chaleco', 'Mountain climbers'],
    ['Sentadilla goblet con kettlebell', 'Sentadilla goblet'],
    ['Peso muerto a una pierna con kettlebell', 'Peso muerto a una pierna'],
    ['Remo con kettlebell', 'Remo'],
    ['Remo con mancuerna', 'Remo'],
    ['Curl de bíceps con kettlebell', 'Bíceps curl'],
    ['Curl martillo con kettlebell', 'Bíceps curl martillo'],
    ['Jumping jacks con chaleco', 'Jumping jacks'],
    ['Floor press con kettlebell', 'Floor press'],
    ['Press militar con kettlebell', 'Press militar'],
    ['Curl de bíceps', 'Bíceps curl'],
    ['Curl de bíceps con barra', 'Bíceps curl con barra'],
    ['Curl de bíceps con mancuerna', 'Bíceps curl'],
    // Unificados: eran el mismo movimiento, sólo cambiaba el implemento.
    ['Bíceps curl con mancuerna', 'Bíceps curl'],
    ['Curl martillo', 'Bíceps curl martillo'],
    ['Banda curl biceps', 'Bíceps curl con banda'],
    ['Cruce de pecho con banda', 'Banda press de pecho a un brazo'],
    ['Curl concentrado', 'Bíceps curl concentrado'],
    ['Curl de bíceps en equilibrio con kettlebell', 'Bíceps curl en equilibrio'],
    ['Bíceps curl en equilibrio con kettlebell', 'Bíceps curl en equilibrio'],
    ['Zancadas con mancuernas', 'Zancadas'],
    ['Zancadas con chaleco de peso', 'Zancadas'],
    ['Zancadas con kettlebell', 'Zancadas'],
    ['Curl de bíceps en TRX', 'Bíceps curl en TRX'],
    ['Curl de bíceps suave', 'Bíceps curl suave'],
    ['Glute bridge', 'Empuje de cadera en piso con peso'],
    ['Arnold press con kettlebell', 'Arnold press'],
    ['Encogimientos con mancuernas', 'Elevaciones de hombro hacia arriba'],
    ['Banda face pull', 'Face pull con banda'],
    ['Patada de glúteo con tobillera 4k', 'Patada de glúteo con tobillera'],
    ['Step-up en banco', 'Step up'],
    ['Banda dislocates', 'Rotación de hombros con banda'],
    ['Puente de glúteos', 'Empuje de cadera'],
    ['Plancha isométrica', 'Plancha en codos'],
    ['Extensión de tríceps con kettlebell', 'Extensión de triceps sobre cabeza'],
    ['Vuelos laterales en equilibrio con kettlebell', 'Vuelos laterales en equilibrio'],
    ['Flexiones con chaleco', 'Flexiones'],
    ['Fondos en banco con chaleco', 'Fondos en banco'],
    ['Plancha con chaleco', 'Plancha'],
    ['Plancha lateral con chaleco', 'Plancha lateral'],
    ['Press militar con mancuernas', 'Press militar'],
    ['Pistol squat asistido', 'Pistol squat'],
    ['Flexiones inclinadas', 'Flexiones declinadas'],
    ['Toe touch con mancuerna', 'Toe touch con disco'],
    ['Puente de glúteos una pierna', 'Hip thrust a una pierna'],
  ]);

  const rutinas = store.getAll(store.KEYS.rutinas);
  let rutinasChanged = false;
  for (const r of rutinas || []) {
    for (const c of (r.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        const newName = RENAME_MAP.get(e.nombre);
        if (newName) { e.nombre = newName; rutinasChanged = true; }
      }
    }
  }
  if (rutinasChanged) store.set(store.KEYS.rutinas, rutinas);

  const sesiones = store.getAll(store.KEYS.sesiones);
  let sesionesChanged = false;
  for (const s of sesiones || []) {
    for (const c of (s.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        const newName = RENAME_MAP.get(e.nombre);
        if (newName) { e.nombre = newName; sesionesChanged = true; }
      }
    }
  }
  if (sesionesChanged) store.set(store.KEYS.sesiones, sesiones);

  const prog = store.getObj(store.KEYS.progresion);
  let progChanged = false;
  for (const [oldName, newName] of RENAME_MAP) {
    if (prog[oldName]) {
      prog[newName] = { ...(prog[newName] || {}), ...prog[oldName] };
      delete prog[oldName];
      progChanged = true;
    }
  }
  if (progChanged) store.set(store.KEYS.progresion, prog);
}

function replaceVerticalDominadasInRio() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  if (!Array.isArray(rutinas) || rutinas.length === 0) return;
  const barNames = new Set([
    'Dominadas', 'Dominadas cerradas', 'Dominadas grip neutro', 'Dominadas abiertas',
  ]);
  let changed = false;
  for (const r of rutinas) {
    if (r.lugar !== 'RIO') continue;
    let rutinaChanged = false;
    for (const c of (r.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        if (barNames.has(e.nombre)) {
          e.nombre = 'Dominadas australianas';
          e.reps = '12';
          e.series = 3;
          rutinaChanged = true;
        }
      }
    }
    if (rutinaChanged) {
      r.updatedAt = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) {
    store.set(store.KEYS.rutinas, rutinas);
    console.log('[Seed] replaced vertical dominadas → Dominadas australianas in RIO');
  }
}

function replaceBoxExercisesInRio() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  if (!Array.isArray(rutinas) || rutinas.length === 0) return;
  let changed = false;
  for (const r of rutinas) {
    if (r.lugar !== 'RIO') continue;
    let rutinaChanged = false;
    for (const c of (r.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        if (e.nombre === 'Empuje de cadera en cajon') {
          e.nombre = 'Empuje de cadera en piso con peso';
          rutinaChanged = true;
        }
        if (e.nombre === 'Saltos al cajón') {
          const hasSentadillaSalto = c.ejercicios.some(x => x !== e && x.nombre === 'Sentadilla con salto');
          e.nombre = hasSentadillaSalto ? 'Tuck jumps' : 'Sentadilla con salto';
          e.reps = hasSentadillaSalto ? '8' : (e.reps || '8');
          e.series = 3;
          rutinaChanged = true;
        }
      }
    }
    if (rutinaChanged) {
      r.updatedAt = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) {
    store.set(store.KEYS.rutinas, rutinas);
    console.log('[Seed] replaced cajón exercises in RIO');
  }
}

// Replace "Pasadas de velocidad" (outdoor sprints) in CASA rutinas with
// "Sentadilla con salto" — CASA is indoor, no distance to sprint. Only
// rewrites rutinas (not historical sesiones) since the old exercise was
// still legitimate when it was performed.
function replacePasadasInCasa() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  if (!Array.isArray(rutinas) || rutinas.length === 0) return;
  let changed = false;
  for (const r of rutinas) {
    if (r.lugar !== 'CASA') continue;
    let rutinaChanged = false;
    for (const c of (r.circuitos || [])) {
      for (const e of (c.ejercicios || [])) {
        if (e.nombre === 'Pasadas de velocidad') {
          e.nombre = 'Sentadilla con salto';
          e.reps = '10';
          e.series = 3;
          rutinaChanged = true;
        }
      }
    }
    if (rutinaChanged) {
      r.updatedAt = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) {
    store.set(store.KEYS.rutinas, rutinas);
    console.log('[Seed] replaced Pasadas de velocidad → Sentadilla con salto in CASA rutinas');
  }
}

// One-off calendar adjustments that run every boot so they apply without
// needing a full re-seed (which rolls rutina IDs).
//
// Letter rotation helper: given a user + foco (press/pull) + lugar + date,
// picks the next CASA/RIO rutina in A→B→C→A rotation based on the most
// recent prior assignment (override or completed session).
function pickNextRutina({ usuario, foco, lugar, date, rutinas, overrides, sesiones, letraMin, letraMax }) {
  const rutinaById = new Map((rutinas || []).map(r => [r.id, r]));
  let candidates = (rutinas || []).filter(r =>
    r.usuario === usuario && r.lugar === lugar && r.foco === foco
  );
  if (letraMin || letraMax) {
    candidates = candidates.filter(r => {
      const letra = (r.nombre || '').match(/ ([A-Z]) — /)?.[1];
      if (!letra) return true;
      if (letraMin && letra < letraMin) return false;
      if (letraMax && letra > letraMax) return false;
      return true;
    });
  }
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  const extractLetter = r => (r.nombre || '').match(/ ([A-Z]) — /)?.[1] || '';
  const sorted = [...candidates].sort((a, b) => extractLetter(a).localeCompare(extractLetter(b)) || (a.numero || '').localeCompare(b.numero || ''));

  // IDs that have completed sessions
  const doneIds = new Set();
  for (const s of (sesiones || [])) {
    if (s.usuario !== usuario) continue;
    if ((s.lugar || 'SPORT_FITNESS') !== lugar) continue;
    const r = rutinaById.get(s.rutinaId);
    if (r && r.foco === foco) doneIds.add(s.rutinaId);
  }

  // Collect prior uses (strictly before `date`) for rotation
  const uses = [];
  const userOv = (overrides && overrides[usuario]) || {};
  for (const [d, ov] of Object.entries(userOv)) {
    if (!d || d >= date) continue;
    if (ov.lugar !== lugar) continue;
    if (ov.tipo !== foco) continue;
    if (!ov.rutinaId) continue;
    uses.push({ date: d, rutinaId: ov.rutinaId });
  }
  for (const s of (sesiones || [])) {
    if (s.usuario !== usuario) continue;
    if ((s.lugar || 'SPORT_FITNESS') !== lugar) continue;
    const sd = s.fecha || '';
    if (!sd || sd >= date) continue;
    const r = rutinaById.get(s.rutinaId);
    if (r && r.foco === foco) uses.push({ date: sd, rutinaId: s.rutinaId });
  }
  if (uses.length === 0) return sorted[0];

  uses.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const lastId = uses[0].rutinaId;
  const idx = sorted.findIndex(r => r.id === lastId);
  if (idx < 0) return sorted[0];
  return sorted[(idx + 1) % sorted.length];
}

// Pairs Pull to the most recent Press letter (rotation: Press A → Pull A →
// Press B → Pull B). Returns the Pull rutina whose letter matches the last
// Press assigned/completed strictly before `date`. Null if none found (caller
// falls back to independent rotation).
function pickPairedPull({ usuario, lugar, date, rutinas, overrides, sesiones }) {
  const rutinaById = new Map((rutinas || []).map(r => [r.id, r]));
  const extractLetter = r => (r.nombre || '').match(/ ([A-Z]) — /)?.[1] || '';
  const pressUses = [];
  const userOv = (overrides && overrides[usuario]) || {};
  for (const [d, ov] of Object.entries(userOv)) {
    if (!d || d >= date) continue;
    if (ov.lugar !== lugar || ov.tipo !== 'press' || !ov.rutinaId) continue;
    pressUses.push({ date: d, rutinaId: ov.rutinaId });
  }
  for (const s of (sesiones || [])) {
    if (s.usuario !== usuario) continue;
    if ((s.lugar || 'SPORT_FITNESS') !== lugar) continue;
    const sd = s.fecha || '';
    if (!sd || sd >= date) continue;
    const r = rutinaById.get(s.rutinaId);
    if (r && r.foco === 'press') pressUses.push({ date: sd, rutinaId: s.rutinaId });
  }
  if (pressUses.length === 0) return null;
  pressUses.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const letter = extractLetter(rutinaById.get(pressUses[0].rutinaId));
  if (!letter) return null;
  return (rutinas || []).find(r =>
    r.usuario === usuario && r.lugar === lugar && r.foco === 'pull' && extractLetter(r) === letter
  ) || null;
}

function ensureCasaRoutinesExist() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  const existingNames = new Set(rutinas.filter(r => r.lugar === 'CASA').map(r => r.nombre));
  const allCasa = createCasaRoutines();
  const missing = allCasa.filter(r => !existingNames.has(r.nombre));
  if (missing.length === 0) return;
  store.set(store.KEYS.rutinas, [...rutinas, ...missing]);
  console.log('[Seed] Added ' + missing.length + ' missing CASA routines');
}

// Mismo patron que ensureCasaRoutinesExist: el seed completo solo corre la
// primera vez, asi que las rutinas nuevas necesitan entrar por aca para llegar
// a una instalacion que ya existe. Compara por nombre, asi que no duplica.
// Las sesiones viejas se guardaron con campos que nadie lee: un uuid por
// ejercicio, mas tipo, series, reps y usaPeso. Son ~107 de los ~257 bytes de
// cada ejercicio, o sea un 36% de cada sesion.
//
// Importa porque el documento de Firestore tiene un limite duro de 1 MiB y con
// ~200 sesiones de historia ya ronda los 900 KB. Cuando lo cruza, todas las
// escrituras fallan — y fallan en silencio, que es como llegamos a que un
// telefono mostrara noviembre y diciembre enteros en rojo.
//
// Solo saca campos que ningun lector usa; `nombre`, `seriesData`, el chaleco y
// los datos de banda se conservan. Es idempotente: si ya estan adelgazadas no
// reescribe nada.
function adelgazarSesionesViejas() {
  const sesiones = store.getAll(store.KEYS.sesiones);
  if (!sesiones.length) return;
  const antes = JSON.stringify(sesiones);
  const flacas = sesiones.map(adelgazarSesion);
  const despues = JSON.stringify(flacas);
  if (despues.length >= antes.length) return;
  store.set(store.KEYS.sesiones, flacas);
  const ahorro = Math.round((1 - despues.length / antes.length) * 100);
  console.log('[Seed] Sesiones adelgazadas: ' + Math.round(antes.length/1024) + ' KB -> ' +
    Math.round(despues.length/1024) + ' KB (' + ahorro + '% menos)');
}

// Rutinas de parque, sin nada para cargar. updatedAt vacío: cualquier edición gana.
function rutinaParque(numero, nombre, lugar, foco, circuitos) {
  return {
    id: stableId(nombre, 'Lean', lugar), numero, nombre, usuario: 'Lean',
    lugar, tipo: 'exterior', foco, updatedAt: '', circuitos,
  };
}

function createCalisteniaRoutines() {
  return [
    rutinaParque('#K01', 'Calistenia Press A — Lean', 'CALISTENIA', 'press', [
      circuito(1, 'PIERNAS', [ej('Sentadilla búlgara', 3, '10'), ej('Elevación de talones a una pierna', 3, '15')]),
      circuito(2, 'PECHO', [ej('Flexiones', 3, '12'), ej('Flexión con toque de hombro', 3, '10')]),
      circuito(3, 'PECHO·TRÍCEPS', [ej('Flexiones diamante', 3, '8'), ej('Fondos en banco', 3, '12')]),
      circuito(4, 'CORE', [ej('Dead bug', 3, '10'), ej('Plancha lateral', 3, '30s')]),
      circuito(5, 'HIIT', [ej('Sentadilla con salto', 4, '10'), ej('Mountain climbers', 4, '20'), ej('Burpees', 4, '8')]),
    ]),
    rutinaParque('#P01', 'Simón Bolívar Press A — Lean', 'SIMON_BOLIVAR', 'press', [
      circuito(1, 'PIERNAS', [ej('Sentadilla búlgara', 3, '10'), ej('Prensa de piernas en parque', 3, '15'), ej('Volantes de hombros en parque', 3, '40s', { tipo: 'movilidad' })]),
      circuito(2, 'PECHO', [ej('Dips en paralelas', 3, '8'), ej('Flexiones declinadas', 3, '10')]),
      circuito(3, 'PECHO·TRÍCEPS', [ej('Flexiones diamante', 3, '8'), ej('Fondos en banco', 3, '12')]),
      circuito(4, 'CORE', [ej('Abdominales en tabla inclinada', 3, '12'), ej('Giro de cadera en twister', 3, '40s', { tipo: 'movilidad' })]),
      circuito(5, 'HIIT', [ej('Sentadilla con salto', 4, '10'), ej('Mountain climbers', 4, '20'), ej('Burpees', 4, '8')]),
    ]),
    rutinaParque('#P02', 'Simón Bolívar Pull A — Lean', 'SIMON_BOLIVAR', 'pull', [
      circuito(1, 'PIERNAS', [ej('Step up', 3, '10'), ej('Elevación de talones a una pierna', 3, '15')]),
      circuito(2, 'ESPALDA', [ej('Dominadas abiertas', 3, '6'), ej('Dominadas australianas', 3, '10')]),
      circuito(3, 'ESPALDA·BÍCEPS', [ej('Dominadas cerradas', 3, '6'), ej('Jalón en máquina de parque', 3, '15')]),
      circuito(4, 'CORE', [ej('L-sit en paralelas', 3, '15s'), ej('Plancha lateral', 3, '30s')]),
      circuito(5, 'HIIT', [ej('Step-up rápidos alternados', 4, '20'), ej('Saltos laterales', 4, '20'), ej('Burpee sin salto', 4, '10')]),
    ]),
  ];
}

// Por id y no por nombre: si se renombra desde la app, no aparece otra vez.
function ensureCalisteniaRoutinesExist() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  const ids = new Set(rutinas.map(r => r.id));
  const faltan = createCalisteniaRoutines().filter(r => !ids.has(r.id));
  if (!faltan.length) return;
  store.set(store.KEYS.rutinas, [...rutinas, ...faltan]);
  console.log('[Seed] Added ' + faltan.length + ' Calistenia routines');
}

function ensureHiitRoutinesExist() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  const existentes = new Set(rutinas.filter(r => r.lugar === 'HIIT').map(r => r.nombre));
  const faltan = createHiitRoutines().filter(r => !existentes.has(r.nombre));
  if (!faltan.length) return;
  store.set(store.KEYS.rutinas, [...rutinas, ...faltan]);
  console.log('[Seed] Added ' + faltan.length + ' missing HIIT routines');
}

function ensureCalendarOverrides() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  const overrides = store.getObj(store.KEYS.overrides);
  const sesiones = store.getAll(store.KEYS.sesiones) || [];
  if (!overrides.Lean) overrides.Lean = {};
  if (!overrides.Nat) overrides.Nat = {};
  let changed = false;

  const schedule = [
    // CASA — Lean (Lun/Mié/Vie, alternando pull/press)
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-15', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-16', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-17', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-20', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-22', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-24', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-27', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-04-29', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-01', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-04', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-06', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-08', foco: 'press' },
    // From May 11: CASA Lu/Mi/Vi, press first, alternating
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-11', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-13', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-15', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-18', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-20', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-22', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-25', foco: 'press' },
    // From May 28: Lun=Press, Mié=Pull, Vie=Press, Sáb=Pull (CASA)
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-27', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-29', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-30', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-01', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-03', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-05', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-06', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-08', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-10', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-12', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-13', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-15', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-17', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-19', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-20', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-22', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-24', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-26', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-27', foco: 'pull' },
    // July — Lean (Mon=Press, Wed=Pull, Fri=Press, Sat=Pull, all CASA)
    { usuario: 'Lean', lugar: 'CASA', date: '2026-06-29', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-01', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-03', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-04', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-06', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-08', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-10', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-11', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-13', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-15', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-17', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-18', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-20', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-22', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-24', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-25', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-27', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-29', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-07-31', foco: 'press' },
    // CASA — Nat (mismos días Lun/Mié/Vie)
    { usuario: 'Nat', lugar: 'CASA', date: '2026-04-22', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-04-24', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-04-27', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-04-29', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-01', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-04', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-06', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-08', foco: 'press' },
    // From May 11: CASA Lu/Mi/Vi, press first, alternating
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-11', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-13', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-15', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-18', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-20', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-22', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-25', foco: 'press' },
    // From May 28: Lun=Press, Mié=Pull, Vie=Press, Sáb=Pull (CASA)
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-27', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-29', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-30', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-01', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-03', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-05', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-06', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-08', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-10', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-12', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-13', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-15', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-17', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-19', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-20', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-22', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-24', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-26', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-27', foco: 'pull' },
    // July — Nat (Mon=Press, Wed=Pull, Fri=Press, Sat=Pull, all CASA)
    { usuario: 'Nat', lugar: 'CASA', date: '2026-06-29', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-01', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-03', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-04', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-06', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-08', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-10', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-11', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-13', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-15', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-17', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-18', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-20', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-22', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-24', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-25', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-27', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-29', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-07-31', foco: 'press' },
    // August-September — Lean (Mon=Press, Wed=Pull, Fri=Press, Sat=Pull, all CASA)
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-01', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-03', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-05', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-07', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-08', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-10', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-12', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-14', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-15', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-17', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-19', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-21', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-22', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-24', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-26', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-28', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-29', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-08-31', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-02', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-04', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-05', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-07', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-09', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-11', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-12', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-14', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-16', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-18', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-19', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-21', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-23', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-25', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-26', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-28', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-09-30', foco: 'pull' },
    // October — Lean (Mon=Press, Wed=Pull, Fri=Press, Sat=Pull, all CASA)
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-02', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-03', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-05', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-07', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-09', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-10', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-12', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-14', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-16', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-17', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-19', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-21', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-23', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-24', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-26', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-28', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-30', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-10-31', foco: 'pull' },
    // Nov 2026 – Mar 2027: mismo patrón Lun=Press, Mié=Pull, Vie=Press, Sáb=Pull
    // 2026-11
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-02', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-04', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-06', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-07', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-09', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-11', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-13', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-14', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-16', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-18', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-20', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-21', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-23', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-25', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-27', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-28', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-11-30', foco: 'press' },
    // 2026-12
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-02', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-04', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-05', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-07', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-09', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-11', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-12', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-14', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-16', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-18', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-19', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-21', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-23', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-25', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-26', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-28', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-12-30', foco: 'pull' },
    // 2027-01
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-01', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-02', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-04', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-06', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-08', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-09', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-11', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-13', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-15', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-16', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-18', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-20', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-22', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-23', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-25', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-27', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-29', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-01-30', foco: 'pull' },
    // 2027-02
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-01', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-03', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-05', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-06', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-08', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-10', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-12', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-13', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-15', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-17', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-19', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-20', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-22', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-24', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-26', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-02-27', foco: 'pull' },
    // 2027-03
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-01', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-03', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-05', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-06', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-08', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-10', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-12', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-13', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-15', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-17', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-19', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-20', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-22', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-24', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-26', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-27', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-29', foco: 'press' },
    { usuario: 'Lean', lugar: 'CASA', date: '2027-03-31', foco: 'pull' },
    // August-September — Nat (Mon=Press, Wed=Pull, Fri=Press, Sat=Pull, all CASA)
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-01', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-03', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-05', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-07', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-08', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-10', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-12', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-14', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-15', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-17', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-19', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-21', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-22', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-24', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-26', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-28', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-29', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-08-31', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-02', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-04', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-05', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-07', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-09', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-11', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-12', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-14', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-16', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-18', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-19', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-21', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-23', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-25', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-26', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-28', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-09-30', foco: 'pull' },
    // October — Nat (Mon=Press, Wed=Pull, Fri=Press, Sat=Pull, all CASA)
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-02', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-03', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-05', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-07', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-09', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-10', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-12', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-14', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-16', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-17', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-19', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-21', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-23', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-24', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-26', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-28', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-30', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-10-31', foco: 'pull' },
    // Nov 2026 – Mar 2027: mismo patrón Lun=Press, Mié=Pull, Vie=Press, Sáb=Pull
    // 2026-11
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-02', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-04', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-06', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-07', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-09', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-11', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-13', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-14', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-16', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-18', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-20', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-21', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-23', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-25', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-27', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-28', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-11-30', foco: 'press' },
    // 2026-12
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-02', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-04', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-05', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-07', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-09', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-11', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-12', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-14', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-16', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-18', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-19', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-21', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-23', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-25', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-26', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-28', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-12-30', foco: 'pull' },
    // 2027-01
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-01', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-02', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-04', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-06', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-08', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-09', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-11', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-13', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-15', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-16', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-18', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-20', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-22', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-23', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-25', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-27', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-29', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-01-30', foco: 'pull' },
    // 2027-02
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-01', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-03', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-05', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-06', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-08', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-10', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-12', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-13', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-15', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-17', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-19', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-20', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-22', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-24', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-26', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-02-27', foco: 'pull' },
    // 2027-03
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-01', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-03', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-05', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-06', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-08', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-10', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-12', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-13', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-15', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-17', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-19', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-20', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-22', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-24', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-26', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-27', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-29', foco: 'press' },
    { usuario: 'Nat', lugar: 'CASA', date: '2027-03-31', foco: 'pull' },
    // RÍO sábados — opuesto al viernes CASA (letraMin C desde mayo)
    { usuario: 'Lean', lugar: 'RIO', date: '2026-04-11', foco: 'press' },
    { usuario: 'Lean', lugar: 'RIO', date: '2026-04-18', foco: 'press', letraMin: 'C', letraMax: 'F' },
    { usuario: 'Lean', lugar: 'RIO', date: '2026-04-25', foco: 'pull', letraMin: 'C', letraMax: 'F' },
    { usuario: 'Lean', lugar: 'RIO', date: '2026-05-02', foco: 'press', letraMin: 'C', letraMax: 'F' },
    { usuario: 'Lean', lugar: 'RIO', date: '2026-05-09', foco: 'pull', letraMin: 'C', letraMax: 'F' },
    // From May 16: Sat = always pull (CASA)
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-16', foco: 'pull' },
    { usuario: 'Lean', lugar: 'CASA', date: '2026-05-23', foco: 'pull' },
    { usuario: 'Nat', lugar: 'RIO', date: '2026-04-11', foco: 'pull' },
    { usuario: 'Nat', lugar: 'RIO', date: '2026-04-18', foco: 'press', letraMin: 'C', letraMax: 'F' },
    { usuario: 'Nat', lugar: 'RIO', date: '2026-04-25', foco: 'pull', letraMin: 'C', letraMax: 'F' },
    { usuario: 'Nat', lugar: 'RIO', date: '2026-05-02', foco: 'press', letraMin: 'C', letraMax: 'F' },
    { usuario: 'Nat', lugar: 'RIO', date: '2026-05-09', foco: 'pull', letraMin: 'C', letraMax: 'F' },
    // From May 16: Sat = always pull (CASA)
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-16', foco: 'pull' },
    { usuario: 'Nat', lugar: 'CASA', date: '2026-05-23', foco: 'pull' },
  ];

  const rutinaById = new Map(rutinas.map(r => [r.id, r]));

  // Acá había una limpieza que borraba en cada arranque todo día de Sport
  // posterior al 11 de mayo de 2026 ("ahora se entrena sólo en Casa y Río"). Ya
  // cumplió: lo único que borraba era lo que se asignaba a mano, y el cronograma
  // de abajo tapaba el hueco con una rutina de Casa.

  const sesionByKey = new Map();
  for (const s of sesiones) {
    const key = `${s.usuario}|${s.fecha}`;
    if (!sesionByKey.has(key)) sesionByKey.set(key, []);
    sesionByKey.get(key).push(s);
  }

  for (const entry of schedule) {
    const { usuario, lugar, date, foco, letraMin, letraMax } = entry;
    const cur = overrides[usuario][date];
    const curR = cur?.rutinaId ? rutinaById.get(cur.rutinaId) : null;
    if (cur?.rest || cur?.libre) continue; // libre: lo dejó así un plan del wizard
    const doneAlready = (sesionByKey.get(`${usuario}|${date}`) || []).some(s => {
      const r = rutinaById.get(s.rutinaId);
      return r && r.lugar === lugar && r.foco === foco;
    });
    if (doneAlready) continue;

    // Un día que ya tiene una rutina asignada NO se toca. Esto antes decía
    // `curValid`, que además del usuario exigía que el lugar y el foco
    // coincidieran con este cronograma cableado; cualquier día que no
    // coincidiera se recalculaba, y los días futuros se recalculaban siempre,
    // coincidieran o no. Como `ensureCalendarOverrides()` corre en CADA
    // arranque y `pickNextRutina()` depende del estado local (calendario y
    // sesiones de ESE dispositivo), cada aparato rearmaba el futuro a su
    // manera: se planificaba del 18 al 30 de diciembre en el teléfono y el
    // iPad, al abrir, lo reescribía entero. Se leía como una falla de
    // sincronización y no lo era — con la red apagada pasa igual.
    //
    // El cronograma de acá es para LLENAR días vacíos, no para corregir los
    // que ya tienen algo. Se sigue rellenando el día cuya rutina ya no existe
    // (se borró, o el id quedó colgado tras una bajada) o es de otro usuario,
    // que es corrupción de datos y no una decisión de nadie.
    if (curR && curR.usuario === usuario) continue;

    // CASA Pull pairs with the concurrent Press letter (Press A → Pull A →
    // Press B → Pull B). Falls back to independent rotation if no Press found.
    let r = null;
    if (lugar === 'CASA' && foco === 'pull') {
      r = pickPairedPull({ usuario, lugar, date, rutinas, overrides, sesiones });
    }
    if (!r) {
      r = pickNextRutina({
        usuario, foco, lugar, date,
        rutinas, overrides, sesiones,
        letraMin, letraMax,
      });
    }
    if (!r) continue;
    overrides[usuario][date] = { rutinaId: r.id, tipo: foco, lugar };
    changed = true;
  }

  if (changed) store.set(store.KEYS.overrides, overrides);
}

// Saving the exercise edit form used to stamp a usaPeso override on every
// save, even when the user had only touched the description. The checkbox it
// stamped reflected the old name-only guess, so exercises the catalog marks as
// loaded (Zancadas, Pistol squat, Step up…) got a permanent `false` frozen in —
// and an override beats the catalog, so the weight field never came back.
// Removes only overrides that match that old guess AND contradict the catalog;
// anything a user deliberately set to something else is left alone.
// El Curl bayesiano entró en Press F C4 reemplazando al Hollow body y heredó
// sus reps: 2x25s, en segundos, como si fuera un isométrico. Son 2x12 por brazo.
//
// No va en PATCHES porque ahí la guarda es el nombre viejo, y acá el nombre no
// cambia: el parche coincidiría en cada arranque y volvería a fijar las reps
// para siempre, pisando cualquier cambio manual posterior. Con una bandera
// corre una sola vez y después nunca más.
function fixCurlBayesianoReps() {
  const FLAG = 'gym_mig_curl_bayesiano_reps';
  try {
    if (localStorage.getItem(FLAG)) return;
    const rutinas = store.getAll(store.KEYS.rutinas);
    if (!rutinas?.length) return;
    let changed = false;
    for (const r of rutinas) {
      for (const c of (r.circuitos || [])) {
        for (const e of (c.ejercicios || [])) {
          if (e.nombre !== 'Curl bayesiano') continue;
          if (!/s$/.test(String(e.reps))) continue; // ya está en reps, no en segundos
          e.series = 2;
          e.reps = '12';
          changed = true;
          console.log(`[Migración] ${r.nombre}: Curl bayesiano -> 2x12 por brazo`);
        }
      }
    }
    if (changed) store.set(store.KEYS.rutinas, rutinas);
    localStorage.setItem(FLAG, '1');
  } catch (e) {
    console.warn('[Migración] fixCurlBayesianoReps falló:', e.message);
  }
}

// `maquina_fuerza` se partio en maquina_empuje / maquina_traccion /
// maquina_piernas. Los lugares que el usuario creo desde la app viven en
// `gym_lugares`, en su dispositivo, y nadie mas los puede tocar.
//
// Se expande a las TRES y no se adivina: el que tildo "maquinas de fuerza"
// dijo que las habia, y quitarle ejercicios sin que lo pida seria peor que
// dejarle de mas. El que tenga un lugar con solo algunas ahora puede entrar al
// wizard y destildar las que no, que es justamente lo que antes no se podia.
// ROCKO es un gimnasio de boxeo y CrossFit. SÍ tiene poleas, prensa de
// piernas, máquina de remo con apoyo de pecho y banca regulable para press
// inclinado. Lo que NO tiene son máquinas de empuje de carga guiada: press de
// pecho, Hammer, press inclinado en máquina, fondos asistidos.
//
// El lugar lo creó el usuario desde la app, así que su `equipo` vive sólo en
// el dispositivo y no hay forma de corregirlo desde el seed sin esto. Corre
// una sola vez, con bandera: si después destilda alguna de estas llaves en el
// wizard, la decisión es suya y no se vuelve a pisar. Se suma balón medicinal
// porque un box de CrossFit siempre tiene wall balls y ahora hay ejercicios
// en el catálogo que los usan.
function migrateRockoEquipo() {
  // La bandera va versionada porque la lista fue creciendo a medida que el
  // usuario iba diciendo qué hay: cada vez que se suma una llave hay que subir
  // la versión, o en el aparato que ya abrió la app queda sin tildar para
  // siempre. v1 sin ab_wheel, v2 sin maquina_empuje.
  const FLAG = 'gym_mig_rocko_equipo_v3';
  const AGREGAR = ['polea', 'maquina_piernas', 'maquina_traccion', 'maquina_empuje',
                   'banco_regulable', 'balon_medicinal', 'ab_wheel'];
  try {
    if (localStorage.getItem(FLAG)) return;
    const lugares = store.getAll(store.KEYS.lugares);
    if (!lugares?.length) return;
    let changed = false;
    for (const l of lugares) {
      if (!/rocko|rocco/i.test(l.nombre || l.id || '')) continue;
      const set = new Set(Array.isArray(l.equipo) ? l.equipo : []);
      const antes = set.size;
      for (const k of AGREGAR) set.add(k);
      if (set.size === antes) continue;
      l.equipo = [...set];
      changed = true;
      console.log(`[Migración ROCKO] ${l.nombre}: equipo → ${l.equipo.join(', ')}`);
    }
    if (changed) store.set(store.KEYS.lugares, lugares);
    localStorage.setItem(FLAG, '1');
  } catch (e) {
    console.warn('[Migración] migrateRockoEquipo falló:', e.message);
  }
}

// De las 12 rutinas de ROCKO, lo único que no se puede hacer ahí es una zancada
// con sliders: ese es el único reemplazo que queda en pie, y respeta el patrón
// de movimiento y la regla de adyacencia del anillo (Press A → Pull A → Press B
// → Pull B → Press C → Pull C).
//
// Las otras dieciocho entradas van AL REVÉS a propósito. Son reemplazos que se
// hicieron creyendo que ROCKO no tenía ninguna máquina ni polea, y que hay que
// deshacer. La forma de deshacer uno NO es agregar un parche nuevo dejando el
// viejo: el slot tendría a la vez A→B y B→A y la app los recorrería en loop en
// cada arranque. Se invierte la entrada original, y así el aparato que ya abrió
// la app recupera el ejercicio y el que no la abrió nunca lo perdió, porque la
// guarda por nombre viejo no coincide.
//
// Si alguna vez queda vacía salvo por la zancada, se puede borrar la función
// entera: a esa altura ya habría corrido en los dos aparatos. No antes, porque
// el que no abrió la app desde diciembre de 2026 la necesita para volver atrás.
//
// Se localiza por `usuario` + letra de la rutina, no por el nombre completo,
// porque ROCKO lo creó el usuario desde la app y el prefijo exacto del nombre
// no está en el repositorio. Se conservan series y reps: es un cambio de
// equipamiento, no de volumen.
// Sábado 26/12 de Lean: el wizard planificó ROCKO del 15 al 31 pero con lunes,
// miércoles y viernes; el sábado quedó vacío y el calendario de fábrica lo
// rellenó con una rutina de Casa. Se pone la que sigue en el anillo de ROCKO
// después de la última que Lean tiene antes de esa fecha: es la misma cuenta
// que hace el planificador, hecha sobre los datos de cada dispositivo.
//
// Respeta lo que ya decidió alguien: si el día es manual (lo cambió a mano), un
// descanso, ya es de ROCKO, o ya se entrenó, no se toca. Idempotente: al
// quedar `manual` no vuelve a correr sobre ese día.
function asignarSabado26RockoLean() {
  const FECHA = '2026-12-26';
  const USUARIO = 'Lean';
  if (formatDateISO(new Date()) > FECHA) return;

  const overrides = store.getObj(store.KEYS.overrides);
  const userOv = overrides[USUARIO];
  if (!userOv) return;

  const cur = userOv[FECHA];
  if (cur?.manual || cur?.rest) return;

  const rutinas = store.getAll(store.KEYS.rutinas);
  const esRocko = (r) => r && /rocko/i.test(r.nombre || '') && r.usuario === USUARIO && !r.deletedAt;
  if (esRocko(rutinas.find(r => r.id === cur?.rutinaId))) return;

  const sesiones = store.getAll(store.KEYS.sesiones) || [];
  if (sesiones.some(s => s.usuario === USUARIO && s.fecha === FECHA)) return;

  let ultimo = null;
  for (const [fecha, ov] of Object.entries(userOv)) {
    if (fecha >= FECHA) continue;
    const r = rutinas.find(x => x.id === ov?.rutinaId);
    if (esRocko(r) && (!ultimo || fecha > ultimo.fecha)) ultimo = { fecha, r };
  }
  if (!ultimo) return;

  const anillo = rutinasDeLugar(rutinas, USUARIO, ultimo.r.lugar);
  const i = anillo.findIndex(r => r.id === ultimo.r.id);
  if (i < 0 || !anillo.length) return;
  const siguiente = anillo[(i + 1) % anillo.length];

  userOv[FECHA] = { rutinaId: siguiente.id, tipo: siguiente.foco, lugar: siguiente.lugar, manual: true };
  store.set(store.KEYS.overrides, overrides);
  console.log(`[Migración] Lean ${FECHA}: ${siguiente.nombre} (sigue a ${ultimo.r.nombre} del ${ultimo.fecha})`);
}

// El planificador reparte el anillo de ROCKO sin contar los días que no se
// eligieron, así que al llenar a mano un sábado vacío la rutina de ese día puede
// repetirse el lunes siguiente (Press C el 26 y otra vez el 28). Del 26 al 31 de
// diciembre, si un día de ROCKO sin marcar a mano repite la rutina del día de
// ROCKO anterior, pasa a la siguiente del anillo; en cascada, así el resto del
// plan sigue sin huecos. Sólo toca días ROCKO no manuales: lo que alguien puso a
// mano no se mueve. Estable: una vez corregido no hay más repetidas.
function evitarRepetidasRocko() {
  const DESDE = '2026-12-26';
  const HASTA = '2026-12-31';
  if (formatDateISO(new Date()) > HASTA) return;

  const overrides = store.getObj(store.KEYS.overrides);
  const rutinas = store.getAll(store.KEYS.rutinas);
  const sesiones = store.getAll(store.KEYS.sesiones) || [];
  let cambios = 0;

  for (const usuario of ['Lean', 'Nat']) {
    const userOv = overrides[usuario];
    if (!userOv) continue;
    const esRocko = (r) => r && /rocko/i.test(r.nombre || '') && r.usuario === usuario && !r.deletedAt;

    // Última rutina de ROCKO anterior al rango: de ahí se compara el primer día.
    let previa = null;
    for (const [fecha, ov] of Object.entries(userOv)) {
      if (fecha >= DESDE) continue;
      const r = rutinas.find(x => x.id === ov?.rutinaId);
      if (esRocko(r) && (!previa || fecha > previa.fecha)) previa = { fecha, id: r.id, lugar: r.lugar };
    }

    const fechas = Object.keys(userOv).filter(f => f >= DESDE && f <= HASTA).sort();
    let anteriorId = previa?.id ?? null;
    for (const fecha of fechas) {
      const ov = userOv[fecha];
      const r = rutinas.find(x => x.id === ov?.rutinaId);
      if (!esRocko(r)) continue;
      if (anteriorId && r.id === anteriorId && !ov.manual && !ov.rest &&
          !sesiones.some(s => s.usuario === usuario && s.fecha === fecha)) {
        const anillo = rutinasDeLugar(rutinas, usuario, r.lugar);
        const i = anillo.findIndex(x => x.id === r.id);
        if (i >= 0 && anillo.length > 1) {
          const sig = anillo[(i + 1) % anillo.length];
          userOv[fecha] = { ...ov, rutinaId: sig.id, tipo: sig.foco, lugar: sig.lugar };
          console.log(`[Migración] ${usuario} ${fecha}: ${r.nombre} repetía el día anterior → ${sig.nombre}`);
          anteriorId = sig.id;
          cambios++;
          continue;
        }
      }
      anteriorId = r.id;
    }
  }

  if (cambios) store.set(store.KEYS.overrides, overrides);
}

function migrateRockoAjustes() {
  const SWAPS = [
    // Lo único que ROCKO no tiene: sliders.
    ['Nat', 'Press C', 3, 0, 'Zancada reversa deslizante', 'Déficit reverse lunge'],
    // Todo lo demás vuelve. Sí hay máquina de empuje (Hammer), polea, prensa,
    // máquina de remo con apoyo de pecho y banca regulable.
    ['Lean', 'Press A', 1, 0, 'Floor press', 'Press de pecho'],
    ['Lean', 'Press A', 1, 1, 'Aperturas con mancuernas', 'Press Hammer'],
    ['Lean', 'Press C', 1, 1, 'TRX pec press', 'Fondos de pecho suspendido en maquina'],
    ['Lean', 'Press C', 1, 2, 'Banda cruce bajo a alto', 'Pecho con polea doble'],
    ['Lean', 'Press C', 3, 0, 'Bíceps curl martillo', 'Biceps alto en polea'],
    ['Lean', 'Pull A', 1, 1, 'Dominadas grip neutro', 'Dominada en maquina ascensor'],
    ['Lean', 'Pull B', 1, 2, 'Dominadas cerradas', 'Pulldown agarre cerrado'],
    ['Lean', 'Pull B', 3, 0, 'Floor press', 'Press de pecho'],
    ['Lean', 'Pull B', 3, 1, 'Dips en paralelas', 'Press Hammer'],
    ['Lean', 'Pull C', 1, 2, 'Pullover con mancuerna', 'Jalón al pecho'],
    ['Lean', 'Pull C', 3, 0, 'Press inclinado con mancuernas', 'Press inclinado en máquina'],
    ['Nat', 'Press A', 1, 0, 'Aperturas con mancuernas', 'Press de pecho'],
    ['Nat', 'Press A', 3, 1, 'Copenhague', 'Aductores en maquina'],
    ['Nat', 'Press C', 1, 2, 'Floor press', 'Fondos de pecho suspendido en maquina'],
    ['Nat', 'Press C', 2, 0, 'Pájaros con mancuerna', 'Face pulls'],
    ['Nat', 'Press C', 3, 1, 'Abducción sentada con banda', 'Abductores en maquina'],
    ['Nat', 'Pull A', 2, 1, 'Pullover con mancuerna', 'Pulldown agarre cerrado'],
    ['Nat', 'Pull C', 0, 0, 'Sentadilla con barra', 'Prensa de piernas'],

    // ── Pedido del 21/12: más carga de piernas, polea en brazos, y Hammer ──
    // El octavo elemento fija reps (y a veces tipo): pasar de peso corporal a
    // barra o máquina no es el mismo volumen, y un 'Yoga suave' viene con
    // '8 min' y tipo movilidad que no sirven para una patada en polea.
    // Piernas con carga en el C1 de Pull A.
    ['Lean', 'Pull A', 0, 1, 'Hip hinge corporal', 'Prensa de piernas', { reps: '10' }],
    ['Nat', 'Pull A', 0, 2, 'Sentadilla corporal', 'Sentadilla con barra', { reps: '8' }],
    // El yoga suave no suma para lo que se viene haciendo: es de los días de
    // recuperación y acá ocupaba un circuito entero de fuerza.
    ['Nat', 'Pull A', 1, 0, 'Yoga suave', 'Gluteos patada en polea', { reps: '12', tipo: 'fuerza' }],
    // Polea para brazos. Los slots reemplazados son sin carga o de banco.
    ['Lean', 'Pull A', 2, 0, 'Bíceps curl', 'Curl bayesiano', { reps: '12' }],
    ['Lean', 'Pull A', 3, 1, 'Fondos en banco', 'Triceps con polea', { reps: '12' }],
    ['Nat', 'Press A', 2, 2, 'French press', 'Triceps con polea', { reps: '12' }],
    // El mismo yoga estaba también en el C3 de Pull B de Lean.
    ['Lean', 'Pull B', 2, 0, 'Yoga suave', 'Face pulls', { reps: '15', tipo: 'fuerza' }],
    // Remo en máquina con apoyo de pecho en Pull A. En Nat el slot ya tiene la
    // entrada que devuelve el Pulldown (Pullover → Pulldown): ésta va detrás,
    // encadenada, y 'Remo en máquina con apoyo de pecho' no es nombre viejo de
    // nada en ese slot, así que no puede volver atrás.
    ['Lean', 'Pull A', 1, 2, 'Rotación de hombros', 'Remo en máquina con apoyo de pecho', { reps: '10' }],
    ['Nat', 'Pull A', 2, 1, 'Pulldown agarre cerrado', 'Remo en máquina con apoyo de pecho', { reps: '10' }],
    // Subida a banco con carga. Se sacan el relleno de Lean (Plancha en codos en
    // un circuito de piernas) y la Zancada lateral de Nat, que duplicaba el
    // patrón de zancada con el Déficit reverse lunge de su C4. Se eligieron
    // rutinas a distancia 3 de los Lateral step overs de cada uno (Press B en
    // Lean, Pull A en Nat) para no repetir el patrón de step en días vecinos.
    ['Lean', 'Pull C', 0, 1, 'Plancha en codos', 'Step up', { reps: '10' }],
    ['Nat', 'Press C', 0, 1, 'Zancada lateral con TRX', 'Step up', { reps: '10' }],
    // Hammer para Nat. El slot ya tiene arriba la entrada que devuelve el Press
    // de pecho (Aperturas → Press de pecho); esta va DETRÁS, encadenada, y como
    // 'Press Hammer' no es el nombre viejo de ninguna entrada de ESTE slot no
    // hay forma de que vuelva atrás.
    ['Nat', 'Press A', 1, 0, 'Press de pecho', 'Press Hammer'],

    // ── Pull B, circuito 1 ──
    // Lean: el Cat-cow es movilidad sin carga y el talón en escalón es un
    // ejercicio de una sola articulación en un circuito de fuerza. Entran una
    // sentadilla goblet con press (falta el patrón de sentadilla junto al peso
    // muerto) y una zancada con remo (pierna + espalda). Ninguna está en las 4
    // rutinas vecinas. Si el talón figura 'en cajón' se cubre también.
    ['Lean', 'Pull B', 0, 1, 'Cat-cow', 'Sentadilla goblet con press', { reps: '10', tipo: 'fuerza' }],
    ['Lean', 'Pull B', 0, 2, 'Elevación de talones en escalón', 'Zancada reversa con remo', { reps: '10', tipo: 'fuerza' }],
    ['Lean', 'Pull B', 0, 2, 'Elevación de talones en cajón', 'Zancada reversa con remo', { reps: '10', tipo: 'fuerza' }],
    // Lean C2: ROCKO no tiene máquina de pulldown. Va una dominada de agarre
    // neutro (más amable con el hombro que la abierta, y no está en Pull A ni
    // Pull C, que usan la de máquina y la abierta). Va detrás de la entrada que
    // convierte 'Dominadas cerradas' en Pulldown; no es nombre viejo de ese
    // slot, así que no puede volver atrás.
    ['Lean', 'Pull B', 1, 2, 'Pulldown agarre cerrado', 'Dominadas grip neutro', { reps: '8' }],
    // Pull B, circuito 3. Lean: no hay banco para el bíceps y los dos de polea
    // del catálogo chocan con las vecinas (Biceps alto en polea en Press C,
    // Curl bayesiano en Pull A): entra el curl martillo con cuerda, agarre
    // neutro, que ninguna de las 4 tiene. Nat: el pull-apart con banda casi no
    // carga; los pájaros con mancuerna trabajan lo mismo con peso.
    ['Lean', 'Pull B', 2, 2, 'Biceps en banco', 'Curl martillo con cuerda en polea baja', { reps: '12' }],
    ['Nat', 'Pull B', 2, 0, 'Banda pull-apart', 'Pájaros con mancuerna', { reps: '12' }],
    // Pull B, circuito 4. Lean: eran tres de pecho; el Press de pecho pasa a
    // curl en TRX para que sea pecho y bíceps (ninguna de las 4 vecinas lo
    // tiene). Nat: la rotación torácica es movilidad; entra la rueda abdominal.
    ['Lean', 'Pull B', 3, 0, 'Press de pecho', 'Bíceps curl en TRX', { reps: '12' }],
    ['Nat', 'Pull B', 3, 2, 'Rotación torácica', 'Ab wheel', { reps: '8', tipo: 'fuerza' }],
    // Lean C3: la rutina no tenía core exigente; el Bus driver (core y hombro con
    // poca carga) pasa a rueda abdominal. Ninguna de las 4 vecinas la tiene.
    ['Lean', 'Pull B', 2, 1, 'Bus driver con disco', 'Ab wheel', { reps: '8', tipo: 'fuerza' }],
    // Nat: tampoco tiene banco para el bíceps. Ya hace martillo en el mismo
    // circuito, así que entra el curl bayesiano en polea (bíceps estirado, cabeza
    // larga); ninguna de sus 4 vecinas lo tiene.
    ['Nat', 'Pull B', 2, 1, 'Biceps en banco', 'Curl bayesiano', { reps: '12' }],
    // Nat: dos pesos muertos en el mismo circuito. Se queda el de barra y el
    // de una pierna pasa a una zancada lateral con goblet (no hay máquina de
    // curl femoral en ROCKO).
    ['Nat', 'Pull B', 0, 2, 'Peso muerto a una pierna con barra', 'Zancada lateral con goblet', { reps: '10' }],
    // El empuje de cadera en cajón es incómodo de armar: se hace desde el piso,
    // con mancuerna o kettlebell sobre la cadera.
    ['Nat', 'Pull B', 0, 1, 'Empuje de cadera en cajon', 'Empuje de cadera en piso con peso', { reps: '12' }],
    // Pull C, circuito 3 de Lean: los dos de banda pasan a polea. Los otros curls
    // de polea están en las vecinas (alto en Press C, bayesiano en Pull A,
    // martillo con cuerda en Pull B). El Pallof ya se trabaja en el C1.
    ['Lean', 'Pull C', 2, 0, 'Bíceps curl con banda', 'Bíceps curl en polea baja', { reps: '12' }],
    ['Lean', 'Pull C', 2, 2, 'Pallof press', 'Crunch en polea', { reps: '12' }],
  ];
  try {
    const rutinas = store.getAll(store.KEYS.rutinas);
    if (!rutinas?.length) return;
    let changed = 0;
    for (const [usuario, letra, ci, ei, viejo, nuevo, extra] of SWAPS) {
      const r = rutinas.find(rt =>
        /rocko/i.test(rt.nombre || '') &&
        rt.usuario === usuario &&
        new RegExp(`\\b${letra.replace(' ', '\\s+')}\\b`, 'i').test(rt.nombre || '')
      );
      const ej = r?.circuitos?.[ci]?.ejercicios?.[ei];
      if (!ej || ej.nombre !== viejo) continue;
      ej.nombre = nuevo;
      if (extra?.reps) ej.reps = extra.reps;
      if (extra?.tipo) ej.tipo = extra.tipo;
      changed++;
      console.log(`[Migración ROCKO] ${r.nombre} C${ci + 1}.${ei + 1}: ${viejo} → ${nuevo}`);
    }
    if (changed) {
      store.set(store.KEYS.rutinas, rutinas);
      console.log(`[Migración ROCKO] ${changed} ejercicio(s) ajustado(s)`);
    }
  } catch (e) {
    console.warn('[Migración] migrateRockoAjustes falló:', e.message);
  }
}

function migrateMaquinaFuerzaSplit() {
  try {
    const lugares = store.getAll(store.KEYS.lugares);
    if (!lugares?.length) return;
    let changed = false;
    for (const l of lugares) {
      if (!Array.isArray(l.equipo) || !l.equipo.includes('maquina_fuerza')) continue;
      const set = new Set(l.equipo.filter(k => k !== 'maquina_fuerza'));
      set.add('maquina_empuje');
      set.add('maquina_traccion');
      set.add('maquina_piernas');
      l.equipo = [...set];
      changed = true;
    }
    if (changed) {
      store.set(store.KEYS.lugares, lugares);
      console.log('[Migración] maquina_fuerza → empuje / tracción / piernas');
    }
  } catch (e) {
    console.warn('[Migración] migrateMaquinaFuerzaSplit falló:', e.message);
  }
}

function clearPhantomUsaPesoOverrides() {
  try {
    const custom = store.getObj('gym_ejercicios_custom');
    if (!custom || typeof custom !== 'object') return;
    let limpiados = 0;
    for (const [nombre, entry] of Object.entries(custom)) {
      if (!entry || typeof entry.usaPeso !== 'boolean') continue;
      const cat = findEjercicio(nombre);
      if (!cat || typeof cat.usaPeso !== 'boolean') continue;
      if (entry.usaPeso === cat.usaPeso) continue;
      if (entry.usaPeso !== keywordUsaPeso(nombre)) continue;
      delete entry.usaPeso;
      limpiados++;
    }
    if (limpiados > 0) {
      store.set('gym_ejercicios_custom', custom);
      console.log(`[Migración] ${limpiados} preferencia(s) de peso fantasma eliminadas`);
    }
  } catch (e) {
    console.warn('[Migración] clearPhantomUsaPesoOverrides falló:', e.message);
  }
}

function migrateCompoundExercises() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  if (!rutinas?.length) return;

  // Each entry: [routineName, circuitIdx(0-based), exerciseIdx(0-based), oldName, newName, newSeries, newReps]
  const PATCHES = [
    // ── LEAN ──
    ['Casa Press B — Lean', 0, 0, 'Sentadilla sumo', 'Pistol squat', 2, '8'],
    ['Casa Press B — Lean', 3, 0, 'Abs complex', 'Toe touch con descenso de piernas', 2, '12'],
    ['Casa Press D — Lean', 3, 0, 'Plancha estrella con peso', 'Crunch oblicuo a una pierna', 2, '12'],
    ['Casa Press E — Lean', 2, 2, 'Vuelos laterales en equilibrio', 'Zancada cruzada con vuelo lateral', 2, '10'],
    ['Casa Press F — Lean', 3, 1, 'Plancha con elevación alternada', 'Plancha con arrastre', 2, '10'],
    ['Casa Pull A — Lean', 0, 2, 'Plancha', 'Renegade row', 2, '10'],
    ['Casa Pull A — Lean', 3, 2, 'French press', 'French press en puente de glúteos', 2, '12'],
    ['Casa Pull B — Lean', 0, 2, 'Squat to press con kettlebell', 'Sentadilla sumo', 2, '12'],
    ['Casa Pull B — Lean', 3, 0, 'Tríceps alto en TRX', 'Tríceps alto en TRX a un brazo', 2, '8'],
    ['Casa Pull C — Lean', 3, 1, 'Elevaciones de hombro adelante', 'Peso muerto sumo con elevación frontal', 2, '10'],
    ['Casa Pull D — Lean', 0, 1, 'Empuje de cadera', 'Sentadilla sumo', 2, '12'],
    ['Casa Pull D — Lean', 0, 2, 'Plancha toque de hombro', 'Flexión con toque de hombro', 2, '10'],
    ['Casa Pull F — Lean', 3, 1, 'Tríceps alto en TRX', 'Tríceps alto en TRX a un brazo', 2, '8'],
    ['Casa Pull A — Lean', 3, 1, 'Flexiones', 'Flexiones diamante', 2, '10'],
    ['Casa Pull A — Lean', 2, 2, 'Bíceps curl martillo', 'Bíceps curl concentrado', 2, '12'],
    ['Casa Pull C — Lean', 2, 0, 'Bíceps curl en equilibrio', 'Bíceps curl martillo', 2, '10'],
    ['Casa Press D — Lean', 3, 2, 'Bíceps curl en equilibrio', 'Bíceps curl concentrado', 2, '10'],
    ['Casa Pull D — Lean', 2, 0, 'Bíceps curl', 'Bíceps curl en equilibrio', 2, '12'],
    ['Casa Pull D — Lean', 2, 2, 'Bíceps curl martillo', 'Bíceps curl con banda', 2, '12'],
    ['Casa Press F — Lean', 3, 2, 'Bíceps curl martillo', 'Bíceps curl con banda', 2, '10'],
    ['Casa Press H — Lean', 1, 0, 'TRX chest press', 'Floor press', 2, '10'],
    ['Casa Press H — Lean', 1, 2, 'Floor press', 'TRX chest press', 2, '12'],
    // Press H C3: versión con disco (agarre neutro, menos pinzamiento, suma core).
    // Press F ya lo cambió el usuario a mano; están a distancia 4 y ningún
    // vecino de Press H tiene front raise, así que no hay choque.
    ['Casa Press H — Lean', 2, 1, 'Elevaciones de hombro adelante', 'Elevaciones de hombro adelante con disco', 2, '12'],
    // ── Nat: adelgazar el patrón sumo / piernas abiertas ──
    // Estaba en 13 de 20 rutinas bajo 7 nombres, con una racha de 10 días
    // consecutivos (Pull H → Press C, cerrando el ciclo). Baja a 5, dejando
    // sólo las variantes que suman algo: to-calf-raise, to-RDL y una sumo
    // simple. Entra flexión de rodilla de isquios, que no existía en ninguna
    // de sus 20 rutinas: el hip thrust y el peso muerto trabajan el
    // isquiotibial desde la cadera, nada lo hacía desde la rodilla.
    ['Casa Pull A — Nat', 0, 0, 'Plié dips', 'Curl de isquios con TRX', 2, '12'],
    ['Casa Pull H — Nat', 0, 2, 'Plié dips', 'Sentadilla cosaca', 2, '8'],
    ['Casa Press C — Nat', 0, 0, 'Plié squat', 'Pistol squat asistido con TRX', 2, '6'],
    ['Casa Pull J — Nat', 0, 1, 'Plié squat', 'Swing con kettlebell', 2, '15'],
    ['Casa Pull F — Nat', 0, 1, 'Sentadilla sumo', 'Curl de isquios deslizante', 2, '10'],
    ['Casa Press J — Nat', 0, 1, 'Sentadilla sumo', 'Sentadilla cosaca', 2, '8'],
    ['Casa Press I — Nat', 3, 2, 'Sumo squat pulse con banda', 'Curl de isquios con TRX a una pierna', 2, '8'],
    ['Casa Press B — Nat', 2, 1, 'Peso muerto sumo con elevación frontal', 'Clean con press a un brazo', 2, '8'],
    // Pull I C2 ya abre con Peso muerto rumano con remo: dejar el to-RDL acá
    // duplicaba la bisagra el mismo día.
    ['Casa Pull I — Nat', 0, 1, 'Sumo squat to RDL', 'Sentadilla sumo', 2, '12'],
    // ── Nat: equipo de gimnasio en rutinas de casa + choque de bisagra ──
    // Pull D C3 se llama ESPALDA·BÍCEPS y tenía un ejercicio de glúteo que
    // además necesita polea. El pullover es tracción de dorsal por encima de
    // la cabeza: cubre el plano vertical, que no existía en sus 20 rutinas
    // (todo su trabajo de espalda era remo horizontal).
    ['Casa Pull D — Nat', 2, 0, 'Gluteos patada en polea', 'Pullover con mancuerna', 2, '12'],
    // Pull E C2: el hip thrust en cajón necesita cajón, y el peso muerto a una
    // pierna chocaba con Press E C2 a distancia 1. No se reemplaza por otro
    // puente porque los 4 vecinos ya están saturados de extensión de cadera.
    ['Casa Pull E — Nat', 1, 0, 'Peso muerto a una pierna', 'Swing a sentadilla goblet', 2, '12'],
    ['Casa Pull E — Nat', 1, 1, 'Empuje de cadera en cajon', 'Sentadilla cosaca', 2, '8'],
    // Pull H C1 y Pull I C2 tenían el mismo combo bisagra+remo a distancia 2.
    // Se conserva el unilateral de Pull H; además Pull I ya tenía Remo en C3,
    // así que el remo del rumano le era redundante dentro de su propia rutina.
    ['Casa Pull I — Nat', 1, 0, 'Peso muerto rumano con remo', 'Leñador con banda', 2, '12'],
    // Hip thrust a una pierna chocaba entre Pull B C2 y Press C C4 (d1). Sale
    // el de Press C, donde era el 3er ejercicio de un circuito de core y se
    // hacía ya fatigada; en Pull B abre el circuito, fresca. Entra un carry:
    // Nat tenía UNO solo en 20 rutinas, y es el plano frontal con carga que
    // le falta. La pantorrilla no entra acá: Pull B C1 tiene Calf raises a d1.
    ['Casa Press C — Nat', 3, 2, 'Hip thrust a una pierna', 'Caminata de maleta', 2, '20m'],
    // Remo chocaba entre Pull F C3 y Pull G C3 (d2). Sale el de Pull F y no el
    // de Pull G: con el Pullover ya en Pull D C3, ponerlo en Pull G dejaba ese
    // circuito IDÉNTICO al de Pull D. Acá además suma el único patrón de
    // tracción vertical que tiene, que es el que le falta.
    ['Casa Pull F — Nat', 2, 2, 'Remo', 'Pullover con mancuerna en piso', 2, '12'],
    // Aperturas y pullover quedaron separados en versión de banco y de piso:
    // el piso corta el recorrido, así que son ejercicios distintos y su
    // historial de peso no es comparable. Las rutinas de casa van a la de piso.
    ['Casa Press I — Lean', 1, 0, 'Aperturas con mancuernas', 'Aperturas con mancuernas en piso', 2, '15'],
    ['Casa Press I — Lean', 1, 2, 'Pullover con mancuerna', 'Pullover con mancuerna en piso', 2, '12'],
    ['Casa Pull D — Nat', 2, 0, 'Pullover con mancuerna', 'Pullover con mancuerna en piso', 2, '12'],
    ['Casa Pull F — Nat', 2, 2, 'Pullover con mancuerna', 'Pullover con mancuerna en piso', 2, '12'],
    ['Casa Pull D — Lean', 3, 2, 'Extensión de tríceps con banda', 'Extensión de triceps sobre cabeza', 2, '10'],
    // HIIT redistribution — Lean
    ['Casa Press C — Lean', 4, 0, 'Tuck jumps', 'Saltos laterales', 3, '20'],
    ['Casa Press C — Lean', 4, 1, 'Estocada con salto', 'Sentadilla con salto', 3, '10'],
    ['Casa Press C — Lean', 4, 2, 'Mountain climbers', 'Bear crawl', 3, '8m'],
    ['Casa Pull C — Lean', 4, 2, 'Jumping jacks', 'Caminata a plancha', 4, '8'],
    ['Casa Press D — Lean', 4, 0, 'Bear crawl', 'Burpees', 3, '8'],
    ['Casa Press D — Lean', 4, 1, 'Burpees', 'Jumping jacks', 3, '30'],
    ['Casa Press D — Lean', 4, 2, 'Saltos laterales', 'Estocada con salto', 3, '8'],
    ['Casa Pull D — Lean', 4, 1, 'Burpees', 'Bear crawl', 3, '8m'],
    ['Casa Press E — Lean', 4, 1, 'Estocada con salto', 'Mountain climbers', 3, '20'],
    ['Casa Press E — Lean', 4, 2, 'Jumping jacks', 'Caminata a plancha', 3, '8'],
    ['Casa Pull E — Lean', 4, 0, 'Mountain climbers', 'Burpees', 3, '8'],
    ['Casa Pull E — Lean', 4, 1, 'Bear crawl', 'Jumping jacks', 3, '30'],
    ['Casa Pull E — Lean', 4, 2, 'Jumping jacks', 'Estocada con salto', 3, '8'],
    // ── NAT ──
    ['Casa Press B — Nat', 2, 1, 'Elevaciones de hombro adelante', 'Peso muerto sumo con elevación frontal', 2, '10'],
    ['Casa Press B — Nat', 3, 0, 'Abs complex', 'Toe touch con descenso de piernas', 2, '12'],
    ['Casa Press D — Nat', 2, 1, 'Elevaciones de hombro adelante', 'Zancada cruzada con vuelo lateral', 2, '10'],
    ['Casa Press F — Nat', 3, 0, 'Abs complex', 'Crunch oblicuo a una pierna', 2, '12'],
    ['Casa Pull A — Nat', 1, 2, 'Plancha', 'Renegade row', 2, '10'],
    ['Casa Pull D — Nat', 1, 1, 'Abducción con pausa', 'Copenhague', 2, '15'],
    ['Casa Pull D — Nat', 1, 2, 'Hip thrust a una pierna', 'Extensión de cadera en 4 puntos', 2, '12'],
    ['Casa Pull D — Nat', 1, 2, 'Plancha con elevación alternada', 'Plancha con arrastre', 2, '10'],
    ['Casa Pull E — Nat', 3, 0, 'Plancha toque de hombro', 'Flexión con toque de hombro', 2, '10'],
    ['Casa Pull E — Nat', 3, 1, 'Tríceps alto en TRX', 'Tríceps alto en TRX a un brazo', 2, '8'],
    ['Casa Pull F — Nat', 3, 1, 'Extensión de triceps sobre cabeza', 'French press en puente de glúteos', 2, '12'],
    // HIIT redistribution — Nat
    ['Casa Pull A — Nat', 4, 0, 'Tuck jumps', 'Sentadilla con salto', 3, '8'],
    ['Casa Press B — Nat', 4, 0, 'Estocada con salto', 'Caminata a plancha', 3, '8'],
    ['Casa Press B — Nat', 4, 1, 'Saltos laterales', 'Tuck jumps', 3, '8'],
    ['Casa Press B — Nat', 4, 2, 'Sentadilla con salto', 'Mountain climbers', 3, '15'],
    ['Casa Pull B — Nat', 4, 0, 'Sentadilla con salto', 'Burpees', 3, '6'],
    ['Casa Pull B — Nat', 4, 1, 'Mountain climbers', 'Jumping jacks', 3, '25'],
    ['Casa Pull B — Nat', 4, 2, 'Jumping jacks', 'Estocada con salto', 3, '8'],
    ['Casa Press C — Nat', 4, 0, 'Mountain climbers', 'Saltos laterales', 3, '20'],
    ['Casa Press C — Nat', 4, 1, 'Burpees', 'Sentadilla con salto', 3, '8'],
    ['Casa Press C — Nat', 4, 2, 'Jumping jacks', 'Bear crawl', 3, '8m'],
    ['Casa Pull C — Nat', 4, 0, 'Burpees', 'Mountain climbers', 3, '15'],
    ['Casa Pull C — Nat', 4, 1, 'Estocada con salto', 'Tuck jumps', 3, '8'],
    ['Casa Pull C — Nat', 4, 2, 'Bear crawl', 'Caminata a plancha', 3, '8'],
    ['Casa Press D — Nat', 4, 0, 'Sentadilla con salto', 'Burpees', 3, '6'],
    ['Casa Press D — Nat', 4, 1, 'Saltos laterales', 'Jumping jacks', 3, '25'],
    ['Casa Pull D — Nat', 4, 0, 'Tuck jumps', 'Sentadilla con salto', 3, '8'],
    ['Casa Pull D — Nat', 4, 1, 'Saltos laterales', 'Bear crawl', 3, '8m'],
    ['Casa Pull D — Nat', 4, 2, 'Mountain climbers', 'Saltos laterales', 3, '20'],
    ['Casa Press E — Nat', 4, 0, 'Jumping jacks', 'Tuck jumps', 3, '8'],
    ['Casa Press E — Nat', 4, 2, 'Burpees', 'Caminata a plancha', 3, '8'],
    ['Casa Pull E — Nat', 4, 1, 'Sentadilla con salto', 'Jumping jacks', 3, '25'],
    ['Casa Pull E — Nat', 4, 2, 'Jumping jacks', 'Estocada con salto', 3, '8'],
    ['Casa Press F — Nat', 4, 0, 'Estocada con salto', 'Saltos laterales', 3, '20'],
    ['Casa Press F — Nat', 4, 2, 'Saltos laterales', 'Bear crawl', 3, '8m'],
    ['Casa Pull F — Nat', 4, 0, 'Estocada con salto', 'Caminata a plancha', 3, '8'],
    ['Casa Pull F — Nat', 4, 1, 'Bear crawl', 'Tuck jumps', 3, '8'],
    ['Casa Pull F — Nat', 4, 2, 'Saltos laterales', 'Estocada con salto', 3, '8'],
    ['Casa Press C — Lean', 1, 1, 'Aperturas con mancuernas', 'Banda press de pecho a un brazo', 2, '12'],
    ['Casa Press G — Lean', 3, 1, 'Dead bug', 'Crunch oblicuo a una pierna', 2, '12'],
    ['Casa Press G — Lean', 3, 2, 'Bíceps curl martillo', 'Bíceps curl con banda', 2, '10'],
    ['Casa Pull H — Lean', 3, 1, 'TRX archer press', 'TRX pec press', 2, '10'],
    // ── NAT distribution & consistency fixes (2026-09, expert-reviewed) ──
    // Press E C2: era 100% piernas (mal etiquetado PECHO·HOMBROS) + conflictos con Pull E
    ['Casa Press E — Nat', 1, 0, 'Patada de glúteo con tobillera', 'Floor press', 2, '10'],
    ['Casa Press E — Nat', 1, 1, 'Peso muerto a una pierna', 'Squat to press a una mano con kettlebell', 2, '10'],
    ['Casa Press E — Nat', 1, 2, 'Step up', 'Patada de glúteo con tobillera', 2, '12'],
    // Press C C3: Pistol squat (pierna) + Press militar/Fondos chocaban con Press D
    ['Casa Press C — Nat', 2, 0, 'Fondos en banco', 'Vuelos laterales', 2, '12'],
    ['Casa Press C — Nat', 2, 1, 'Press militar', 'Elevaciones de hombro adelante', 2, '12'],
    ['Casa Press C — Nat', 2, 2, 'Pistol squat', 'Tríceps alto en TRX', 2, '15'],
    // Press E C4: tenía hombro (Elevaciones) y sin pierna + Dead bug chocaba con Press F
    ['Casa Press E — Nat', 3, 0, 'Elevaciones de hombro adelante', 'Zancada con rotación', 2, '10'],
    ['Casa Press E — Nat', 3, 2, 'Dead bug', 'Pallof press', 2, '10'],
    // Press I C3: idéntico a Press F C3 + Banda pushdown ≈ Ext con banda de Press J
    ['Casa Press I — Nat', 2, 2, 'Banda triceps pushdown', 'Patada de tríceps con mancuerna', 2, '12'],
    // Press D C2: rompe cadena Banda press de pecho C→D→E
    ['Casa Press D — Nat', 1, 2, 'Banda press de pecho', 'TRX chest press', 2, '12'],
    // Hip thrust a una pierna sobre-agrupado (Press H/Pull H/Pull I/Pull J): espaciar los 2 del medio
    ['Casa Pull H — Nat', 1, 1, 'Hip thrust a una pierna', 'Copenhague', 2, '15'],
    ['Casa Pull I — Nat', 1, 1, 'Hip thrust a una pierna', 'Sentadilla goblet', 2, '12'],
    // Combos integrales sin usar (pierna+espalda) en días de Pull
    ['Casa Pull D — Nat', 0, 0, 'Sentadilla corporal', 'Sentadilla con remo en TRX', 2, '10'],
    ['Casa Pull B — Nat', 0, 2, 'Sentadilla búlgara', 'Zancada reversa con remo', 2, '10'],
    // ── NAT loop-band glute distribution (2026-09, expert-reviewed) ──
    // Short mini-band: replace the 4 awkward standing abductions with
    // position-varied short-band variants (bridge/seated/side-lying/quadruped)
    ['Casa Press D — Nat', 3, 2, 'Loop band abducción parada', 'Puente de glúteo con banda en rodillas', 2, '15'],
    ['Casa Pull E — Nat', 0, 2, 'Loop band abducción parada', 'Abducción sentada con banda', 2, '15'],
    ['Casa Pull F — Nat', 1, 1, 'Loop band abducción parada', 'Clamshell con banda', 2, '15'],
    ['Casa Press H — Nat', 3, 2, 'Loop band abducción parada', 'Perro orinando con banda', 2, '15'],
    // De-stack Press I (C1 ya tiene Abducción con pausa): C4 → compuesto
    ['Casa Press I — Nat', 3, 2, 'Standing weighted hip abduction', 'Sumo squat pulse con banda', 2, '15'],
    // Sumar los loop-band sin usar como finishers HIIT de bajo impacto
    ['Casa Press F — Nat', 4, 0, 'Saltos laterales', 'Banda lateral walk', 4, '15'],
    ['Casa Pull I — Nat', 4, 2, 'Bear crawl', 'Monster walk con banda', 4, '12'],
    ['Casa Pull B — Nat', 4, 0, 'Burpees', 'Activación glúteo con loop band', 4, '15'],

    // ── NAT · más glúteo, y sobre todo mejor repartido ──────────────────────
    // Medición: 33 de 300 slots (11%) con glúteo principal, pero repartidos
    // 33% extensión / 48% abducción / 18% patada / 0% posición alargada. Los
    // dos expertos coincidieron en 16-20% de volumen, y en que lo que falta NO
    // es abducción —tiene el doble de lo recomendado— sino rango profundo.
    //
    // Los primeros 13 cambian un ejercicio por su variante con énfasis de
    // glúteo DENTRO DE LA MISMA FAMILIA, así que la adyacencia no se mueve: la
    // búlgara y la sentadilla dividida con pie elevado ocupan el mismo lugar en
    // el anillo. Los últimos 6 ceden slots de core y brazos, que estaban
    // sobre-representados (16% y 13%), al pull-through, que es la única familia
    // realmente nueva y además carga al revés que el peso muerto: máximo arriba.
    //
    // Las reps no se heredan. Con 12 kg de kettlebell como techo el estímulo
    // sale del rango y el tempo, así que el puente rana va a 25 (carga baja,
    // reps altas) y la sentadilla profunda a 10 con pausa de 2-3 s abajo.
    //
    // Los profundos van a partir de la letra D: meter rango profundo de golpe
    // en alguien que venía con 0% produce agujetas de 72 h que arruinan las dos
    // sesiones siguientes.
    //
    // Resultado medido: glúteo 33 → 50 (16.7%), posición alargada 0% → 22%,
    // abducción 48% → 32%. Choques de adyacencia 50 → 46: no agrega ninguno y
    // saca cuatro.
    ['Casa Pull E — Nat', 0, 0, 'Step up', 'Step-up alto con inclinación', 2, '10'],
    ['Casa Press G — Nat', 0, 2, 'Step up', 'Step-up alto con inclinación', 2, '10'],
    ['Casa Press D — Nat', 0, 0, 'Sentadilla búlgara', 'Sentadilla dividida con pie delantero elevado', 2, '10'],
    ['Casa Pull F — Nat', 0, 2, 'Sentadilla búlgara', 'Sentadilla dividida con pie delantero elevado', 2, '10'],
    ['Casa Pull A — Nat', 0, 2, 'Sentadilla búlgara con TRX', 'Sentadilla dividida con pie delantero elevado', 2, '10'],
    ['Casa Press F — Nat', 0, 2, 'Déficit reverse lunge', 'Zancada reversa deslizante', 2, '10'],
    ['Casa Press G — Nat', 0, 1, 'Déficit reverse lunge', 'Zancada reversa deslizante', 2, '10'],
    ['Casa Pull E — Nat', 1, 1, 'Sentadilla cosaca', 'Zancada lateral con goblet', 2, '12'],
    ['Casa Pull H — Nat', 0, 2, 'Sentadilla cosaca', 'Zancada lateral con goblet', 2, '12'],
    ['Casa Pull I — Nat', 1, 1, 'Sentadilla goblet', 'Sentadilla profunda con pausa', 2, '10'],
    ['Casa Press H — Nat', 0, 0, 'Sentadilla goblet con press', 'Sentadilla profunda con pausa', 2, '10'],
    ['Casa Press A — Nat', 3, 2, 'Empuje de cadera en piso con peso', 'Puente rana con peso', 2, '25'],
    ['Casa Pull D — Nat', 1, 0, 'Empuje de cadera en piso con peso', 'Puente rana con peso', 2, '25'],
    ['Casa Press A — Nat', 2, 0, 'Fondos en banco', 'Pull-through con banda', 2, '15'],
    ['Casa Pull B — Nat', 2, 1, 'Bíceps curl martillo', 'Pull-through con banda', 2, '15'],
    ['Casa Press D — Nat', 2, 0, 'Extensión de triceps sobre cabeza', 'Pull-through con banda', 2, '15'],
    ['Casa Press F — Nat', 2, 0, 'Extensión de triceps sobre cabeza', 'Pull-through con banda', 2, '15'],
    ['Casa Pull G — Nat', 1, 2, 'Plancha con arrastre', 'Pull-through con banda', 2, '15'],
    ['Casa Press I — Nat', 2, 0, 'Extensión de triceps sobre cabeza', 'Pull-through con banda', 2, '15'],

    // ── NAT · piernas que se puedan cargar de verdad ────────────────────────
    // La queja: "en el gimnasio tenía máquinas que me ayudaban a cargar más,
    // acá siento que trabajo peor". Medido: de 102 slots de tren inferior, 40
    // sólo admiten banda o tobillera de 4 kg y 24 no admiten carga ninguna.
    // 63% sin carga progresiva real, y 44% bilateral, donde los 12 kg de
    // kettlebell se reparten entre dos piernas y no cuentan.
    //
    // Los dos análisis coincidieron. Lo que hacía la máquina no era sólo
    // cargar más: era que el eslabón más débil fuera el músculo objetivo. El
    // asiento y el respaldo sacaban del medio el equilibrio y el agarre. En
    // casa el fallo llega antes al equilibrio o al agarre y el músculo queda
    // sin agotar. Por eso entran dos ejercicios con TRX: no sacan carga,
    // sacan el eslabón débil.
    //
    // Los seis primeros son CONSOLIDACIÓN, no reemplazo. La búlgara aparecía
    // 2 veces pero su familia 7, repartida en tres variantes: nunca se repetía
    // EL MISMO ejercicio, que es lo que la progresión necesita. Cambiar una
    // variante por otra de la misma familia no mueve la adyacencia.
    //
    // Los nueve siguientes usan slots de lo que no devolvía nada: la sentadilla
    // sumo bilateral (el fallo llega por el agarre, no por la pierna), las
    // patadas con tobillera de 4 kg (el rango útil de extensión de cadera es
    // de 10 a 20 grados; lo que pasa de ahí es lumbar) y la abducción con
    // pausa, que aparecía 5 veces sin admitir carga externa.
    //
    // Resultado: los seis anclas quedan en 3 a 5 apariciones, o sea que
    // vuelven cada 1,3 a 2 semanas en vez de cada 7. Choques 46 → 42.
    ['Casa Press E — Nat', 0, 2, 'Split squat pulses', 'Sentadilla búlgara', 2, '10'],
    ['Casa Pull J — Nat', 0, 2, 'Split squat pulses', 'Sentadilla búlgara', 2, '10'],
    ['Casa Pull A — Nat', 0, 2, 'Sentadilla dividida con pie delantero elevado', 'Sentadilla búlgara', 2, '10'],
    ['Casa Press A — Nat', 0, 1, 'Step up', 'Step-up alto con inclinación', 2, '10'],
    ['Casa Press B — Nat', 0, 2, 'Step up', 'Step-up alto con inclinación', 2, '10'],
    ['Casa Pull A — Nat', 0, 0, 'Curl de isquios con TRX', 'Curl de isquios deslizante', 2, '10'],
    // (Acá estaba el parche que metía 'Peso muerto a una pierna con TRX' en este
    // slot. Se saca, no se neutraliza con otro encima: dejarlo convertía cada
    // carga en un ping-pong —este lo ponía, el de más abajo lo volvía a sacar—
    // y el resultado pasaba a depender del orden del array. Sin él, los dos
    // caminos llegan al mismo lado: en una instalación que ya tiene el TRX, lo
    // corrige el parche del final; en un seed nuevo nunca se puso.)
    ['Casa Press D — Nat', 0, 1, 'Abducción con pausa', 'Curl de isquios deslizante', 2, '10'],
    ['Casa Press A — Nat', 2, 0, 'Pull-through con banda', 'Zancada lateral con TRX', 2, '12'],
    ['Casa Press F — Nat', 2, 0, 'Pull-through con banda', 'Peso muerto a una pierna con TRX', 2, '10'],
    ['Casa Press E — Nat', 1, 2, 'Patada de glúteo con tobillera', 'Zancada lateral con TRX', 2, '12'],
    ['Casa Pull C — Nat', 0, 1, 'Standing weighted hip abduction', 'Peso muerto a una pierna con TRX', 2, '10'],
    ['Casa Press H — Nat', 3, 2, 'Perro orinando con banda', 'Zancada lateral con TRX', 2, '12'],
    ['Casa Press I — Nat', 0, 2, 'Abducción con pausa', 'Peso muerto a una pierna con TRX', 2, '10'],
    ['Casa Press C — Nat', 0, 1, 'Patada de glúteo con tobillera', 'Zancada lateral con TRX', 2, '12'],

    // ── LEAN · pecho: subir la porción superior ─────────────────────────────
    // Medido sobre sus 43 slots de pecho: 6 de porción superior (14%), 36 de
    // medio y 1 de inferior. Los dos análisis coincidieron en que la porción
    // clavicular es la única que justifica programarse —un inclinado de 30
    // grados da 10 a 30% más actividad clavicular— y en que la inferior es
    // prescindible. El reparto sugerido era ~35% superior.
    //
    // El primero no es por zona sino por ORDEN: en Press C el circuito de
    // pecho abría con flexiones diamante, que son dominantes de tríceps.
    // Al ir primero prefatigaban el tríceps, que es el eslabón limitante de
    // cualquier press, así que los otros dos ejercicios terminaban cortados
    // por tríceps y no por pecho. El tríceps ya se trabaja en C3 de esa misma
    // rutina, así que el diamante sale.
    //
    // Los slots salen de la familia TRX horizontal, que sumaba 14 de 43 (un
    // tercio del pecho) toda con el mismo ángulo.
    //
    // Dos reglas en el armado: un solo cambio por circuito, y ningún circuito
    // queda con más de dos ejercicios de banda. Sin la segunda, arreglar el
    // ángulo único creaba un implemento único: tres bandas en el mismo
    // circuito.
    //
    // Resultado: superior 14% → 28%. Choques 27 → 24, no agrega ninguno.
    ['Casa Press C — Lean', 1, 0, 'Flexiones diamante', 'Banda press inclinado', 2, '12'],
    ['Casa Press H — Lean', 1, 2, 'TRX chest press', 'Banda press inclinado', 2, '12'],
    ['Casa Press A — Lean', 1, 2, 'TRX chest press', 'Banda cruce bajo a alto', 2, '15'],
    ['Casa Pull J — Lean', 3, 1, 'TRX chest press', 'Banda press inclinado', 2, '12'],
    ['Casa Press E — Lean', 1, 0, 'Flexiones diamante', 'Banda cruce bajo a alto', 2, '15'],
    ['Casa Press G — Lean', 1, 2, 'TRX archer press', 'Banda cruce bajo a alto', 2, '15'],

    // ── LEAN · sacar los ejercicios repetidos dentro de la misma rutina ─────
    // Dos casos, los únicos en las 20 rutinas. La auditoría de adyacencia no
    // los veía: mira rutinas vecinas del anillo, no el interior de cada una.
    //
    // Press C tenía "Sentadilla con salto" en C1 (2x8) y otra vez en el HIIT
    // (4x10): seis series del mismo salto en una sesión. Se saca la de C1,
    // donde además estaba haciendo de ejercicio de fuerza y no lo es. Entra
    // una bisagra de cadera, que es lo que le faltaba al circuito —ya tenía
    // una zancada (cuádriceps unilateral) y un remo— y además Lean casi no
    // tiene trabajo directo de glúteo. No entra un peso muerto rumano
    // bilateral: con mancuernas livianas el estímulo es flojo.
    //
    // Press E tenía "Caminata a plancha" en C4 (2x8) y en el HIIT (4x8). Se
    // cambia la del HIIT, que es donde sobran alternativas.
    //
    // Choques de adyacencia: 24 → 24. Repetidos dentro de rutina: 2 → 0.
    ['Casa Press C — Lean', 0, 0, 'Sentadilla con salto', 'Empuje de cadera en cajon', 2, '12'],
    ['Casa Press E — Lean', 4, 2, 'Caminata a plancha', 'Pasadas de velocidad', 4, '20m'],

    // ── LEAN · sacar la zancada que acompañaba a la búlgara ─────────────────
    // La búlgara y la zancada son el MISMO patrón: misma pierna, mismos
    // músculos (cuádriceps, glúteo mayor, aductor mayor). La diferencia es el
    // rango y el aporte de la pierna trasera, no el estímulo. Juntas en un
    // circuito se repiten, y con 3 ejercicios por rondas el segundo llega con
    // el cuádriceps agotado: no recibe estímulo propio, sólo fatiga.
    //
    // Entra una bisagra de cadera, que es el complemento correcto: la búlgara
    // es dominante de rodilla y trabaja el glúteo en rango corto; la bisagra
    // carga isquios y glúteo en rango largo, en otro plano, sin interferencia
    // del cuádriceps fatigado.
    //
    // Son intercambios, no reemplazos simples: la búlgara pasa a la primera
    // posición y la bisagra ocupa la que tenía. Lo más demandante va primero;
    // si la bisagra fuera antes, el glúteo e isquios llegarían pre-fatigados y
    // la búlgara perdería estabilidad y carga.
    //
    // Las bisagras UNILATERALES, que serían las ideales, están bloqueadas por
    // la adyacencia en los dos casos: Press D y Pull H ya tienen peso muerto a
    // una pierna, y Press C y Pull F tienen empuje de cadera. De lo que queda
    // se eligen bisagras de verdad y NO un peso muerto rumano bilateral, que
    // con mancuernas livianas no da estímulo.
    //
    // Choques 24 → 24. Repetidos dentro de rutina: 0.
    ['Casa Pull C — Lean', 0, 0, 'Zancadas', 'Sentadilla búlgara con TRX', 2, '10'],
    ['Casa Pull C — Lean', 0, 2, 'Sentadilla búlgara con TRX', 'Swing con kettlebell', 2, '15'],
    ['Casa Pull G — Lean', 0, 0, 'Zancada con rotación', 'Sentadilla búlgara', 2, '10'],
    ['Casa Pull G — Lean', 0, 1, 'Sentadilla búlgara', 'Pull-through con banda', 2, '15'],

    // ── NAT · Press A C1 tenía dos bisagras unilaterales ────────────────────
    // Error introducido en la tanda de piernas: se puso "Peso muerto a una
    // pierna con TRX" en la posición 1, donde ya estaba "Peso muerto
    // dividido" en la 3. Las dos son la misma bisagra unilateral: el peso
    // muerto dividido es una bisagra a una pierna con la de atrás sólo de
    // apoyo, "como el apoyo de una moto".
    //
    // No se detectó entonces porque ni el chequeo de repetidos dentro de una
    // misma rutina ni la familia hinge_unilateral para esos dos existían.
    // Aparecieron los dos después, y esto es lo primero que encontraron.
    //
    // Entra Copenhague: el circuito ya tiene bisagra y step-up, los dos
    // unilaterales y en el plano sagital. Los aductores y el trabajo
    // anti-lateral son el plano que falta. No entra una abducción, que es lo
    // otro que pasaba la adyacencia: Nat ya tiene 32% de abducción.
    ['Casa Press A — Nat', 0, 2, 'Peso muerto dividido', 'Copenhague', 2, '15'],

    // ── Ejercicios que no tenían nada que ver con el tema de su circuito ────
    // Auditoría nueva: para cada circuito se compara el tema de la etiqueta
    // (PECHO·TRÍCEPS, HOMBROS·TRÍCEPS…) contra los MÚSCULOS de cada ejercicio,
    // no sólo contra su grupo. Mirar el grupo solo daba 57 falsos positivos:
    // un thruster figura en Piernas pero termina en un press de hombro, y un
    // TRX face pull figura en Hombros pero es espalda alta. Mirando músculos
    // quedan 3 en Lean y 17 en Nat, y estos 7 son los que no aportan NADA.
    //
    // El de Lean: Pull C C4 se llama PECHO·TRÍCEPS y no tenía un solo
    // ejercicio de pecho. "Peso muerto sumo con elevación frontal" es glúteos,
    // aductores, isquios y deltoides.
    //
    // CINCO DE LOS DE NAT LOS INTRODUJE YO. En las tandas de glúteo y pierna
    // usé "slots cedidos por core y brazos", pero esos slots estaban en
    // circuitos HOMBROS·TRÍCEPS y ESPALDA·BÍCEPS: quedaron bisagras de cadera
    // dentro de circuitos de brazos. Verifiqué adyacencia y equipamiento, y
    // nunca el tema del circuito. Ahora existe el chequeo.
    //
    // Entra un PRESS vertical en casi todos, que es lo que a esos circuitos
    // les faltaba: ya tenían una elevación y un tríceps, así que meter otra
    // elevación habría sido repetir el movimiento con otro nombre.
    //
    // Costo: glúteos de Nat pasa de 47 a 42 slots (16% → 14%). Pero ese 16%
    // contaba 5 slots mal ubicados, así que el número honesto siempre fue 14%.
    // Reponer el volumen en circuitos de pierna queda pendiente.
    ['Casa Pull C — Lean', 3, 1, 'Peso muerto sumo con elevación frontal', 'TRX chest press narrow', 2, '12'],
    ['Casa Press A — Nat', 2, 0, 'Zancada lateral con TRX', 'Press militar suave con kettlebell', 2, '12'],
    ['Casa Press C — Nat', 2, 0, 'Perro orinando con banda', 'Arranque con mancuerna', 2, '12'],
    ['Casa Press D — Nat', 2, 0, 'Pull-through con banda', 'Press militar suave con kettlebell', 2, '12'],
    ['Casa Press E — Nat', 1, 2, 'Zancada lateral con TRX', 'TRX chest press narrow', 2, '12'],
    ['Casa Press F — Nat', 2, 0, 'Peso muerto a una pierna con TRX', 'Clean con press a un brazo', 2, '12'],
    ['Casa Press I — Nat', 2, 0, 'Pull-through con banda', 'Arranque con mancuerna', 2, '12'],
  // ── Barra de 20 kg con discos olímpicos (diciembre 2026) ──────────────────
  // Los discos son olímpicos y van en pares de 15/10/5/2,5: la barra carga de
  // 20 a 85 kg en saltos de 5 kg, sin huecos. Eso convierte el problema de
  // Casa —el techo de carga— en un no problema para el tren inferior.
  //
  // Casi todos estos parches CAMBIAN EL IMPLEMENTO EN EL MISMO SLOT, no agregan
  // ejercicios: la familia se queda donde estaba y la adyacencia no se mueve.
  // Subir el techo donde ya había un patrón vale más que meter un patrón nuevo.
  //
  // Lo que NO se agrega, a propósito: sentadilla con barra (sin rack hay que
  // cargársela a la espalda desde el piso, que a 60 kg no es una opción) y
  // press de banca con barra (sin banco). El catálogo ya los excluye de Casa
  // por equipamiento; esto queda acá escrito para no volver a discutirlo.

  // Lean: la sentadilla goblet topea en los 24 kg de la kettlebell; el zercher
  // se levanta del piso y llega a 85.
  ['Casa Press A — Lean', 0, 0, 'Sentadilla goblet', 'Sentadilla zercher', 2, '8'],
  // El remo a un brazo lo limita la mancuerna. El bilateral con barra, no.
  ['Casa Pull A — Lean', 1, 1, 'Remo', 'Remo con barra', 2, '10'],
  // Bisagra pesada bilateral: lo único que Casa no tenía de ninguna forma.
  // Press I es el ÚNICO índice del anillo a distancia >=3 de todas las bisagras
  // bilaterales de Lean (sumo en Pull B/D/F/J, rumano en Pull G). Verificado
  // sobre las rutinas reales, no sobre el seed.
  ['Casa Press I — Lean', 0, 0, 'Swing a sentadilla goblet', 'Peso muerto con barra', 2, '6'],
  // Lean tenía 2 slots de glúteo directo en 300. Este pasa a cargar de verdad.
  ['Casa Pull F — Lean', 0, 0, 'Hip thrust a una pierna', 'Hip thrust con barra', 2, '10'],
  ['Casa Press E — Lean', 3, 2, 'Bíceps curl', 'Bíceps curl con barra', 2, '10'],

  // Nat: el hip thrust es EL ejercicio de glúteo y es el que más se beneficia
  // de la barra. Su familia hip_thrust ya ocupa 10 de las 20 rutinas y ningún
  // slot está libre de vecinas, así que no se agrega ninguno: se reemplaza.
  ['Casa Press H — Nat', 0, 2, 'Hip thrust a una pierna', 'Hip thrust con barra', 2, '10'],
  // Y el puente de glúteos con peso de Pull H caía a UN día del thrust con
  // barra. Pull H ya trae una bisagra y tres ejercicios de plano frontal, así
  // que acá va glúteo directo de baja carga, que no compite con el día previo.
  // Resuelve el choque Press H <-> Pull H (distancia 1) sin perder el slot de glúteo.
  ['Casa Pull H — Nat', 1, 2, 'Empuje de cadera en piso con peso', 'Patada de glúteo con tobillera', 2, '15'],
  ['Casa Pull B — Nat', 1, 1, 'Sentadilla goblet', 'Sentadilla zercher', 2, '8'],
  ['Casa Pull G — Nat', 2, 0, 'Remo', 'Remo con barra', 2, '10'],
  ['Casa Pull A — Nat', 2, 1, 'Bíceps curl', 'Bíceps curl con barra', 2, '10'],
  // ── Saltar la cuerda en los HIIT (diciembre 2026) ─────────────────────────
  // Los 'Jumping jacks' estaban en los índices 0, 3, 6, 9, 12 y 15 del anillo
  // en LAS DOS rotaciones: separación de 3 exacta, que es el patrón mechado
  // máximo que permite la regla de adyacencia. No había que inventar nada, sólo
  // quedarse con la mitad.
  //
  // La cuerda toma los índices 0, 6 y 12 (los Press A/D/G) y los jumping jacks
  // se quedan con 3, 9 y 15 (los Pull B/E/H). Las dos familias terminan con
  // separación mínima de 6. Se reemplazan jumping jacks y no otra cosa porque
  // cumplen el mismo rol —cardio continuo sin técnica— y la cuerda lo hace
  // mejor: se gradúa con la velocidad del giro en vez de con la cantidad.
  // Quedan los tres de Pull porque no necesitan equipo: si la cuerda no está a
  // mano, esa sesión no se queda sin su bloque continuo.
  //
  // El impacto no sube: los jumping jacks también son salto.
  ['Casa Press A — Lean', 4, 2, 'Jumping jacks', 'Saltar la cuerda', 4, '40s'],
  ['Casa Press D — Lean', 4, 1, 'Jumping jacks', 'Saltar la cuerda', 4, '40s'],
  ['Casa Press G — Lean', 4, 2, 'Jumping jacks', 'Saltar la cuerda', 4, '40s'],
  ['Casa Press A — Nat', 4, 0, 'Jumping jacks', 'Saltar la cuerda', 4, '35s'],
  ['Casa Press D — Nat', 4, 1, 'Jumping jacks', 'Saltar la cuerda', 4, '35s'],
  ['Casa Press G — Nat', 4, 2, 'Jumping jacks', 'Saltar la cuerda', 4, '35s'],
  // El curl con mancuerna de Press H pasa a barra. Es el único curl de Lean sin
  // ninguna ventaja propia: el de equilibrio entrena tobillo y cadera, el de
  // TRX cambia el ángulo, el martillo pega al braquial, el concentrado aísla, el
  // de banda da tensión al final del rango. El plano con mancuerna sólo cargaba
  // menos que la barra. Y deja al curl con barra apareciendo dos veces en el
  // anillo (Press E y Press H, a distancia 6), que es lo que hace falta para
  // progresar en algo.
  ['Casa Press H — Lean', 3, 2, 'Bíceps curl', 'Bíceps curl con barra', 2, '10'],
  // ── Los tres pesos muertos a una pierna que caían en días seguidos ────────
  // Causa: el 18/11 metí 'Peso muerto a una pierna con TRX' en tres rutinas de
  // Nat. Ese nombre NO estaba todavía en la familia hinge_unilateral, así que
  // familiaDe() lo trataba como familia propia y la regla de adyacencia no veía
  // que la rutina de al lado ya tenía otra bisagra a una pierna. El 21/11 se
  // completó la familia y los tres choques aparecieron de golpe. La auditoría
  // los viene reportando desde entonces; nadie los movió porque la auditoría
  // informa, no corrige.
  //
  // Se reemplazan los tres 'con TRX' —que son los que yo agregué— y no los
  // vecinos, que son del seed. Quedan cuatro bisagras unilaterales en el anillo
  // (i1, i4, i11, i15) con separación mínima de 3, que es justo lo que pide la
  // regla.
  //
  // Ninguno de los reemplazos es otra bisagra: el problema era tener dos
  // seguidas, así que meter un peso muerto distinto no arreglaba nada.
  ['Casa Press A — Nat', 0, 0, 'Peso muerto a una pierna con TRX', 'Sumo squat to calf raise', 2, '12'],
  ['Casa Pull C — Nat', 0, 1, 'Peso muerto a una pierna con TRX', 'Patada de glúteo con tobillera', 2, '15'],
  ['Casa Press I — Nat', 0, 2, 'Peso muerto a una pierna con TRX', 'Standing weighted hip abduction', 2, '15'],
  // El C1 de Press D era sentadilla dividida + curl de isquios + zancadas: dos
  // movimientos dominantes de rodilla y uno de flexion de rodilla, o sea cero
  // extension de cadera cargada. Para un dia de pierna con enfasis en gluteo
  // eso queda sesgado a cuadriceps.
  //
  // La zancada era ademas el eslabon debil: con la tibia y el torso verticales
  // la flexion de cadera queda corta, asi que es sobre todo cuadriceps, y se
  // pisa con la sentadilla dividida, que es el mismo patron de apoyo dividido.
  //
  // Entra peso muerto sumo, que es bilateral (complementa dos unilaterales),
  // es extension de cadera cargada y con la barra llega a 85 kg.
  //
  // No entra hip thrust ni RDL a una pierna, que seria lo primero que uno
  // pensaria: hip_thrust ya esta en Pull D y Press E —las dos en la ventana de
  // esta rutina— y ocupa 9 de las 20 rutinas de Nat, y hinge_unilateral esta
  // en Press C.
  ['Casa Press D — Nat', 0, 2, 'Zancadas', 'Peso muerto sumo', 2, '10'],
  // 'Press militar suave con kettlebell' es del programa Recovery de Nat
  // (post-cirugia osea: sin Valsalva, sin apnea, cargas al 40-50%). Llego a
  // Casa por el commit que saco ejercicios de pierna de los circuitos de
  // hombros: el filtro eligio "el menos usado" y le toco el press de
  // recuperacion. Quedo en Press A y Press D, los dos junto al press militar
  // normal en la misma sesion.
  //
  // Nat ya esta recuperada, asi que el suave vuelve a ser solo de Recovery.
  // Cada reemplazo cubre lo que al circuito le faltaba: Press A C3 no tenia
  // NADA de triceps pese a llamarse HOMBROS·TRICEPS, y Press D C3 ya tenia
  // triceps con los fondos, asi que ahi entra deltoides posterior.
  //
  // Ninguno de los dos es otro press por encima de la cabeza: el C2 de las dos
  // rutinas ya tiene uno, que era justamente el problema.
  // OJO con lo que se pone aca: este slot arrastra una cadena de parches que
  // VUELVE al valor original del seed ('Fondos en banco' → pull-through →
  // zancada lateral → press suave). Poner de nuevo 'Fondos en banco' cerraba
  // el circulo y cada carga de la app recorria los cuatro en loop. El
  // reemplazo tiene que ser algo que no sea oldName de ningun parche del slot.
  ['Casa Press A — Nat', 2, 0, 'Press militar suave con kettlebell', 'Tríceps alto en TRX a un brazo', 2, '12'],
  ['Casa Press D — Nat', 2, 0, 'Press militar suave con kettlebell', 'Pájaros con mancuerna', 2, '12'],
  ];

  let changed = false;
  for (const [rName, ci, ei, oldName, newName, series, reps] of PATCHES) {
    const r = rutinas.find(rt => rt.nombre === rName);
    if (!r?.circuitos?.[ci]?.ejercicios?.[ei]) continue;
    const ej = r.circuitos[ci].ejercicios[ei];
    if (ej.nombre !== oldName) continue;
    ej.nombre = newName;
    ej.series = series;
    ej.reps = reps;
    changed = true;
    console.log(`[Migration] ${rName} C${ci + 1}.${ei + 1}: ${oldName} → ${newName}`);
  }

  if (changed) {
    store.set(store.KEYS.rutinas, rutinas);
    console.log('[Migration] Compound exercises applied');
  }
}

function migrateVueloLateralToInclinado() {
  const SWAPS = [
    ['Casa Press C — Lean', 2, 1, 'Vuelos laterales en equilibrio', 'Vuelo lateral inclinado', 2, '10'],
    ['Casa Press C — Nat', 1, 1, 'Vuelos laterales en equilibrio', 'Vuelo lateral inclinado', 2, '10'],
    ['Casa Press F — Nat', 1, 1, 'Vuelos laterales', 'Vuelo lateral inclinado', 2, '12'],
  ];
  const rutinas = store.getAll(store.KEYS.rutinas);
  if (!rutinas?.length) return;
  let changed = false;
  for (const [rName, ci, ei, oldName, newName, series, reps] of SWAPS) {
    const r = rutinas.find(rt => rt.nombre === rName);
    if (!r) continue;
    const ej = r.circuitos?.[ci]?.ejercicios?.[ei];
    if (!ej || ej.nombre !== oldName) continue;
    ej.nombre = newName;
    ej.series = series;
    ej.reps = reps;
    changed = true;
  }
  if (changed) {
    store.set(store.KEYS.rutinas, rutinas);
    console.log('[Migration] Vuelo lateral → inclinado in select routines');
  }
}


function migrateCasaHiitTo4Series() {
  const rutinas = store.getAll(store.KEYS.rutinas);
  if (!rutinas?.length) return;
  let changed = false;
  for (const r of rutinas) {
    if (r.lugar !== 'CASA' || !r.nombre?.startsWith('Casa ')) continue;
    const hiit = r.circuitos?.find(c => c.nombre === 'HIIT');
    if (!hiit) continue;
    for (const ej of (hiit.ejercicios || [])) {
      if (ej.series === 3) {
        ej.series = 4;
        changed = true;
      }
    }
  }
  if (changed) {
    store.set(store.KEYS.rutinas, rutinas);
    console.log('[Migration] CASA HIIT series updated 3→4');
  }
}

export async function seedV2() {
  // El seed no es intencion del usuario: son reparaciones deterministas, asi
  // que no sella el calendario. Si sellara, el arranque del telefono viejo
  // marcaria su calendario desactualizado como el mas nuevo —esto corre ANTES
  // de bajar los datos— y la fusion por usuario lo haria ganar. Que es
  // exactamente lo que vinimos a arreglar.
  setSellarOverrides(false);
  if (store.getAll(store.KEYS.rutinas).length === 0) marcarDeFabrica();
  try {
    await seedV2Interno();
    if (esDeFabrica()) {
      store.set(store.KEYS.rutinas, store.getAll(store.KEYS.rutinas).map(r => (r.userModified ? r : { ...r, updatedAt: '' })));
    }
  } finally {
    setSellarOverrides(true);
  }
}

async function seedV2Interno() {
  // Always run migrations (idempotent, fast)
  deduplicateRutinas();
  backfillSesionLugar();
  rebuildProgresionWithLugar();
  repairOverrides();
  renameHomeDeadliftsToSingleLeg();
  applyExerciseRenames();
  replacePasadasInCasa();
  replaceVerticalDominadasInRio();
  replaceBoxExercisesInRio();
  ensureCasaRoutinesExist();
  ensureHiitRoutinesExist();
  ensureCalisteniaRoutinesExist();
  adelgazarSesionesViejas();
  migrateCompoundExercises();
  migrateCasaHiitTo4Series();
  migrateVueloLateralToInclinado();
  migrateMaquinaFuerzaSplit();
  migrateRockoEquipo();
  migrateRockoAjustes();
  asignarSabado26RockoLean();
  evitarRepetidasRocko();
  clearPhantomUsaPesoOverrides();
  fixCurlBayesianoReps();

  const version = store.getVersion();
  if (parseFloat(version || '0') >= parseFloat(SEED_VERSION)) {
    console.log(`[Seed] Already at v${version}`);
    ensureCalendarOverrides();
    return;
  }

  console.log(`[Seed] Initializing v${SEED_VERSION}...`);

  // Create SPORT_FITNESS routines
  const leanRoutines = createLeanRoutines();
  const natRoutines = createNatRoutines();
  const sfRoutines = [...leanRoutines, ...natRoutines];

  // Create RIO routines
  const rioRoutines = createRioRoutines();

  // Create CASA routines
  const casaRoutines = createCasaRoutines();

  // Create RECOVERY routines (post-cirugía, Nat solo)
  const recoveryRoutines = createRecoveryRoutines();

  // Create HIIT routines (dia suelto de acondicionamiento, los dos usuarios)
  const hiitRoutines = createHiitRoutines();

  // Load and migrate backup
  const backup = await loadBackup();
  migrateBackup(backup);

  // Merge: keep URUGUAY intact, replace SPORT_FITNESS, RIO, CASA and RECOVERY
  const existing = store.getAll(store.KEYS.rutinas);
  const uruguayOnly = existing.filter(r => r.lugar === 'URUGUAY');
  const allNew = [...sfRoutines, ...rioRoutines, ...casaRoutines, ...recoveryRoutines, ...hiitRoutines, ...createCalisteniaRoutines()];

  // Build old-ID → new-stable-ID remap (by nombre+usuario)
  const newByKey = new Map(allNew.map(r => [`${r.nombre}|${r.usuario}`, r.id]));
  const idRemap = new Map();
  for (const old of existing) {
    if (old.lugar === 'URUGUAY') continue;
    const key = `${old.nombre}|${old.usuario}`;
    const newId = newByKey.get(key);
    if (newId && old.id !== newId) idRemap.set(old.id, newId);
  }

  // Remap rutinaId in saved sessions
  if (idRemap.size > 0) {
    const sesiones = store.getAll(store.KEYS.sesiones) || [];
    let sesChanged = false;
    for (const s of sesiones) {
      if (idRemap.has(s.rutinaId)) { s.rutinaId = idRemap.get(s.rutinaId); sesChanged = true; }
    }
    if (sesChanged) store.set(store.KEYS.sesiones, sesiones);

    // Remap active workout in localStorage
    try {
      const wsRaw = localStorage.getItem('gym_active_workout');
      if (wsRaw) {
        const ws = JSON.parse(wsRaw);
        if (ws.workoutState && idRemap.has(ws.workoutState.rutinaId)) {
          ws.workoutState.rutinaId = idRemap.get(ws.workoutState.rutinaId);
          localStorage.setItem('gym_active_workout', JSON.stringify(ws));
        }
      }
    } catch {}

    console.log(`[Seed] Remapped ${idRemap.size} old rutina IDs to stable IDs`);
  }

  // Protect routines with an active (started) workout
  const _protectedIds = new Set();
  try {
    const wsRaw = localStorage.getItem('gym_active_workout');
    if (wsRaw) {
      const ws = JSON.parse(wsRaw);
      if (ws.workoutState?.rutinaId) _protectedIds.add(ws.workoutState.rutinaId);
    }
  } catch {}
  for (const pid of _protectedIds) {
    const oldDef = existing.find(r => r.id === pid);
    if (oldDef) {
      const ni = allNew.findIndex(r => r.id === pid);
      if (ni !== -1) {
        allNew[ni] = oldDef;
        console.log(`[Seed] Protected in-use routine: ${oldDef.nombre}`);
      }
    }
  }

  // Preserve etiquetas/notas from all existing routines (even non-modified)
  for (const old of existing) {
    if (!old.etiquetas && !old.notas) continue;
    const key = `${old.nombre}|${old.usuario}`;
    const ni = allNew.findIndex(r => `${r.nombre}|${r.usuario}` === key);
    if (ni !== -1) {
      if (old.etiquetas) allNew[ni].etiquetas = old.etiquetas;
      if (old.notas) allNew[ni].notas = old.notas;
    }
  }

  // Preserve user-modified routines: keep their circuitos over template defaults
  for (const old of existing) {
    if (!old.userModified) continue;
    const key = `${old.nombre}|${old.usuario}`;
    const ni = allNew.findIndex(r => `${r.nombre}|${r.usuario}` === key);
    if (ni !== -1) {
      allNew[ni].circuitos = old.circuitos;
      allNew[ni].userModified = true;
      if (old.etiquetas) allNew[ni].etiquetas = old.etiquetas;
      if (old.notas) allNew[ni].notas = old.notas;
      console.log(`[Seed] Preserved user-modified routine: ${old.nombre}`);
    } else {
      allNew.push({ ...old });
      console.log(`[Seed] Kept user-modified routine (no template match): ${old.nombre}`);
    }
  }

  store.set(store.KEYS.rutinas, [...uruguayOnly, ...allNew]);

  // Assign calendar — plan started March 30, preserve to maintain press/pull cycle
  const PLAN_ORIGIN = '2026-03-30';
  const planStartDate = PLAN_ORIGIN;

  store.set(store.KEYS.plan, { startDate: planStartDate });

  // Generate overrides from this week forward (8 weeks)
  const calendarStart = formatDateISO(getThisMonday());
  const allRutinas = store.getAll(store.KEYS.rutinas);
  const overrides = assignCalendar(allRutinas, planStartDate, calendarStart);

  // Override 2026-04-08 (Wed) with CASA press S2 — indoor training day
  const casaLeanPress2 = casaRoutines.find(r => r.usuario === 'Lean' && r.foco === 'press' && r.semana_ciclo === 2);
  const casaNatPress2 = casaRoutines.find(r => r.usuario === 'Nat' && r.foco === 'press' && r.semana_ciclo === 2);
  if (casaLeanPress2) overrides.Lean['2026-04-08'] = { rutinaId: casaLeanPress2.id, tipo: 'press', lugar: 'CASA' };
  if (casaNatPress2) overrides.Nat['2026-04-08'] = { rutinaId: casaNatPress2.id, tipo: 'press', lugar: 'CASA' };

  // Override 2026-04-10 (Fri) — Lean: CASA pull S2, Nat: rest
  const casaLeanPull2 = casaRoutines.find(r => r.usuario === 'Lean' && r.foco === 'pull' && r.semana_ciclo === 2);
  if (casaLeanPull2) overrides.Lean['2026-04-10'] = { rutinaId: casaLeanPull2.id, tipo: 'pull', lugar: 'CASA' };
  overrides.Nat['2026-04-10'] = { rest: true };

  // Nat Recovery week: 2026-04-13 (Mon) to 2026-04-17 (Fri) post-cirugía
  const recoveryDays = ['2026-04-13', '2026-04-14', '2026-04-15', '2026-04-16', '2026-04-17'];
  recoveryDays.forEach((date, i) => {
    const r = recoveryRoutines[i];
    if (r) overrides.Nat[date] = { rutinaId: r.id, tipo: 'recovery', lugar: 'RECOVERY' };
  });

  // Lean 2026-04-13 (Mon, week 1 press) → CASA Press Lean (Nat entrenando en recovery)
  const casaLeanPress1 = casaRoutines.find(r => r.usuario === 'Lean' && r.foco === 'press' && r.semana_ciclo === 1);
  if (casaLeanPress1) overrides.Lean['2026-04-13'] = { rutinaId: casaLeanPress1.id, tipo: 'press', lugar: 'CASA' };

  // Lean 2026-04-15 (Wed, week 3 pull) → CASA Pull Lean (indoor day)
  const casaLeanPull1 = casaRoutines.find(r => r.usuario === 'Lean' && r.foco === 'pull' && r.semana_ciclo === 1);
  if (casaLeanPull1) overrides.Lean['2026-04-15'] = { rutinaId: casaLeanPull1.id, tipo: 'pull', lugar: 'CASA' };

  // Preserve manual overrides from the user (assigned via UI)
  const oldOverrides = store.getObj(store.KEYS.overrides);
  for (const usuario of Object.keys(oldOverrides)) {
    if (!overrides[usuario]) overrides[usuario] = {};
    for (const [date, ov] of Object.entries(oldOverrides[usuario] || {})) {
      if (ov?.manual) overrides[usuario][date] = ov;
    }
  }

  store.set(store.KEYS.overrides, overrides);

  // Set version AFTER everything succeeds
  store.setVersion(SEED_VERSION);

  // Calendar overrides run AFTER versioned seed so they take precedence
  ensureCalendarOverrides();

  // Verify
  verifySeedV2();
  verifyRioSeed();

  console.log(`[Seed] v${SEED_VERSION} complete`);
}

// Export for testing
export { createLeanRoutines, createNatRoutines, createRioRoutines, createCasaRoutines, createRecoveryRoutines, assignCalendar };
