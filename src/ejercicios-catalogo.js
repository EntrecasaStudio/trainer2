// Catálogo completo de ejercicios con grupos musculares, descripciones y tipo

export const GRUPOS_MUSCULARES = [
  'Piernas', 'Core', 'Pecho', 'Espalda', 'Hombros', 'Brazos', 'Glúteos', 'HIIT'
];

export const EJERCICIOS_CATALOGO = [
  // ── PIERNAS ─────────────────────────────────────────────────────────────────
  {
    nombre: 'Sentadilla con barra',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: true,
    equipo: [['barra']],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'Barbell squat, Back squat',
    descripcion: 'Parado con la barra apoyada en los trapecios, pies al ancho de hombros. Flexioná las rodillas y bajá las caderas hasta paralelo al suelo. Mantené el torso erguido, rodillas alineadas con los pies y talones apoyados. Empujá hacia arriba para volver. (Barbell Squat)'
  },
  {
    nombre: 'Peso muerto rumano',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: true,
    equipo: [['barra', 'mancuernas']],
    musculos: 'Isquiotibiales, Glúteos, Erector espinal',
    tags: 'Romanian deadlift, RDL',
    descripcion: 'De pie con la barra o dos mancuernas al frente, manos al ancho de hombros. Inclinando el torso hacia adelante manteniendo las piernas casi rectas (ligera flexión), bajá la barra por las piernas hasta sentir estiramiento en femorales. Volvé con la cadera, no la espalda. CUÁNTO CARGAR depende del implemento: con dos mancuernas cargá el peso de UNA, porque cada mano lleva la suya; con barra cargá el total, porque los dos brazos mueven el mismo implemento. (Romanian Deadlift)'
  },
  {
    nombre: 'Peso muerto con barra',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: true,
    equipo: [['barra']],
    musculos: 'Isquiotibiales, Glúteos, Erector espinal, Cuádriceps',
    tags: 'Barbell deadlift, Conventional deadlift',
    descripcion: 'Con la barra en el piso y pies a ancho de caderas, agachate con la espalda recta, tomá la barra. Empujá el suelo con los pies y extendé las caderas hasta estar parado. La barra sube pegada a las piernas durante todo el movimiento. (Barbell Deadlift)'
  },
  {
    nombre: 'Zancadas',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'Lunges, Walking lunges',
    descripcion: 'De pie, dá un paso largo al frente y bajá la rodilla trasera casi al piso sin apoyarla. Empujá para volver y alterná las piernas. Se puede hacer con mancuernas, kettlebell, chaleco de peso o sin carga. (Lunges)'
  },
  {
    nombre: 'Sentadilla sumo',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Glúteos, Aductores, Cuádriceps',
    tags: 'Sumo squat',
    descripcion: 'Con pies muy separados y puntas hacia afuera, bajá las caderas lentamente hasta paralelo o más. Rodillas siguen la dirección de los pies. Ideal para activar glúteos y aductores. Se puede hacer con peso corporal, mancuerna, barra o kettlebells. (Sumo Squat)'
  },
  {
    nombre: 'Prensa de piernas',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_piernas']],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'Leg press',
    descripcion: 'Sentado en la máquina de prensa con los pies al ancho de hombros en la plataforma. Bajá la plataforma flexionando las rodillas hasta 90° y empujá hacia arriba sin bloquear los codos de las piernas. Trabaja cuádriceps, glúteos y femorales con menor carga en la espalda baja. (Leg Press)'
  },
  {
    nombre: 'Extensión de cuádriceps',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_piernas']],
    musculos: 'Cuádriceps',
    tags: 'Leg extension',
    descripcion: 'Sentado en la máquina con el rodillo apoyado en los tobillos y las rodillas alineadas con el eje de rotación. Extendé las piernas hasta arriba y bajá controlado. Aislamiento puro de cuádriceps. Evitá hiperextender la rodilla al final del movimiento. (Leg Extension)'
  },
  {
    nombre: 'Curl femoral',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_piernas']],
    musculos: 'Isquiotibiales, Glúteos',
    tags: 'Leg curl, Hamstring curl',
    descripcion: 'Acostado boca abajo en la máquina con el rodillo detrás de los tobillos. Flexioná las rodillas llevando los talones hacia los glúteos y bajá controlado. Aislamiento de isquiotibiales. Mantené las caderas pegadas al banco durante todo el recorrido. (Leg Curl)'
  },
  {
    nombre: 'Sentadilla búlgara',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['cajon']],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'bulgarian split squat',
    descripcion: 'ALTURA DEL APOYO: entre media canilla y la rodilla, nunca por encima. La referencia es la tuberosidad tibial, el bultito debajo de la rótula: 35-42 cm si medís 1,55-1,60 m, 45-50 cm si medís 1,70 o más. Una silla común de 45 cm sirve. Si el apoyo queda más alto que la rodilla, el psoas y el recto femoral de la pierna de atrás quedan muy estirados, la pelvis se va hacia adelante y la lumbar compensa arqueándose: se siente tirón en la ingle y molestia en la espalda baja. Ante la duda, más bajo. DISTANCIA: el pie de adelante a unos 60-80 cm del apoyo. Abajo, la tibia delantera queda vertical y el talón firme en el piso; si el talón se levanta estás muy cerca. El pie de atrás va con el empeine sobre la superficie y es APOYO, no motor: si empujás con él perdés la carga de la pierna de adelante. Para más glúteo, incliná el torso 30-45 grados y alargá el paso; para más cuádriceps, torso erguido y paso algo más corto. (Bulgarian Split Squat)'
  },
  {
    nombre: 'Gemelos en máquina',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_piernas']],
    musculos: 'Gemelos, Pantorrillas',
    tags: 'Calf raise machine, Seated calf raise',
    descripcion: 'De pie en la máquina de gemelos con los hombros bajo las almohadillas y las puntas de los pies en el borde. Subí elevando los talones lo más alto posible y bajá lentamente estirando bien. Trabaja gastrocnemio y sóleo. Mantené las rodillas levemente flexionadas. (Calf Raise Machine)'
  },
  // ── CORE ────────────────────────────────────────────────────────────────────
  {
    nombre: 'Plancha',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Transverso abdominal, Oblicuos',
    tags: 'Plank, Front plank',
    descripcion: 'Apoyado en manos y pies (o antebrazos y pies), mantenés el cuerpo como una tabla recta. El core debe estar activado, sin dejar que la cadera suba o baje. Respirá continuamente. Es el ejercicio base de estabilidad de tronco. (Plank)'
  },
  {
    nombre: 'Plancha en codos',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Transverso abdominal, Oblicuos',
    tags: 'Forearm plank, Plank on elbows, Plancha isométrica',
    descripcion: 'Igual que la plancha estándar pero apoyado en los antebrazos en lugar de las palmas. Mayor activación del core al reducir el brazo de palanca. Codos directamente debajo de los hombros, espalda plana.'
  },
  {
    nombre: 'Plancha oscilante en codos',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Transverso abdominal, Deltoides anterior',
    tags: 'Body saw, Plank body saw',
    descripcion: 'Plancha apoyada en antebrazos. Sin mover los codos, desplazá el cuerpo hacia adelante (los hombros pasan la línea de los codos) y luego hacia atrás, como una sierra. 30 oscilaciones en total: 10 con las dos piernas apoyadas, 10 con la pierna derecha elevada y 10 con la pierna izquierda elevada. Mantené cadera y espalda alineadas, core y glúteos activos en todo el recorrido. (Body Saw)'
  },
  {
    nombre: 'Dead bug',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Transverso abdominal, Oblicuos',
    tags: 'Bilateral dead bug, Double leg dead bug, Dead bug',
    descripcion: 'Acostado boca arriba, los dos brazos extendidos al techo y las dos rodillas a 90°. Llevá los dos brazos hacia atrás y estirá las dos piernas al mismo tiempo, sin que toquen el piso. Volvé con todo junto. La lumbar va pegada al suelo en todo momento: con las dos piernas a la vez tira más que alternando, así que si se despega, bajá menos las piernas. (Bilateral Dead Bug)'
  },
  {
    nombre: 'Dragonfly',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['banco_plano']],
    musculos: 'Recto abdominal, Oblicuos, Flexores de cadera',
    tags: 'dragon flag, bruce lee',
    descripcion: 'Acostado en un banco, agarrate del borde detrás de la cabeza. Con el cuerpo rígido como una tabla, bajá las piernas extendidas hacia el banco controlando con los abdominales. Subí de vuelta sin flexionar la cadera. Ejercicio avanzado de core que requiere gran fuerza abdominal y control.'
  },
  {
    nombre: 'Pallof press',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['bandas', 'polea']],
    musculos: 'Oblicuos, Transverso abdominal, Recto abdominal',
    tags: 'Pallof press, Anti-rotation press',
    descripcion: 'De pie de lado a la polea (o banda), sujetá el cable a la altura del pecho con ambas manos. Extendé los brazos al frente resistiendo la rotación, luego volvé. El objetivo es evitar que el torso gire. Trabajás la anti-rotación del core. (Pallof Press)'
  },
  {
    nombre: 'Espinales con disco',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['discos']],
    musculos: 'Erector espinal, Glúteos',
    tags: 'Weighted back extension, Superman with plate',
    descripcion: 'Acostado boca abajo con un disco sostenido contra el pecho o detrás de la cabeza. Elevá el torso contrayendo la espalda baja y bajá de forma controlada. Evitá hiperextender la columna al subir. Trabaja erectores espinales. (Weighted Back Extension)'
  },
  {
    nombre: 'Rotación con disco',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['discos']],
    musculos: 'Oblicuos, Transverso abdominal, Recto abdominal',
    tags: 'Standing plate twist, Standing Russian twist',
    descripcion: 'De pie con un disco sostenido con ambas manos y los brazos extendidos al frente. Rotá el torso de un lado al otro llevando el disco en arco amplio. Mantené las caderas lo más quietas posible para que la rotación venga de la zona torácica. Trabaja oblicuos y core rotacional. (Standing Plate Twist)'
  },
  {
    nombre: 'Oscilaciones laterales con disco',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['discos']],
    musculos: 'Oblicuos, Transverso abdominal, Deltoides anterior',
    // Este ejercicio NO tiene nombre establecido en inglés. Se buscó por
    // mecánica y por nombre: lo que aparece son ejercicios de ROTACIÓN (plate
    // twist, bus driver) o de FLEXIÓN lateral (side bends), que son otra cosa.
    // Acá el disco se TRASLADA de lado a lado sin girar y sin que el torso se
    // incline: es anti-flexión lateral, que se enseña como categoría y no como
    // ejercicio con nombre propio. La búsqueda es descriptiva a propósito, y la
    // descripción avisa que el video es aproximado.
    // No confundir con 'Bus driver con disco', que es el que gira el disco.
    tags: 'Standing plate anti-lateral flexion side to side, Plate side to side core',
    descripcion: 'De pie sosteniendo un disco con las dos manos y los brazos extendidos al frente a la altura de los hombros. Llevá el disco entero hacia un lado y hacia el otro SIN girar las manos y SIN inclinar el torso: las manos mantienen la misma posición todo el recorrido. Lo que trabaja es la resistencia a la flexión lateral, porque cuanto más lejos del eje va el peso, más tiene que frenar el core. Los errores: inclinarse hacia el lado contrario para compensar, dejar que los brazos bajen con la fatiga, y girar el disco (eso ya es otro ejercicio). OJO: no tiene un nombre estándar en inglés, así que el video de YouTube es de referencia y puede no mostrarlo exacto. (Standing Plate Side-to-Side)'
  },
  {
    nombre: 'Complex',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Recto abdominal, Oblicuos, Transverso abdominal',
    tags: 'Ab complex',
    descripcion: 'Secuencia encadenada de movimientos sin pausa: generalmente incluye plancha, mountain climbers y burpee. La combinación varía según la programación y se puede hacer con carga (barra, mancuernas o balón): el campo de peso es para eso. Trabaja coordinación, resistencia y estabilidad de todo el tronco. (Ab Complex)'
  },
  {
    nombre: 'Plancha lateral',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Oblicuos, Transverso abdominal, Glúteos',
    tags: 'side plank, recovery',
    descripcion: 'Apoyá el antebrazo y el lado del pie inferior. Levantá la cadera formando una línea recta del tobillo al hombro. Activá oblicuos y glúteo medio para no dejar caer la cadera. Aguantá el tiempo indicado por lado. Respiración continua, sin generar presión abdominal alta.'
  },
  {
    nombre: 'Crunch en polea',
    grupo: 'Core', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Recto abdominal, Oblicuos',
    tags: 'Cable crunch, Kneeling cable crunch',
    descripcion: 'Arrodillado frente a la polea alta con la cuerda detrás de la cabeza, flexioná el torso hacia abajo contrayendo los abdominales. Volvé controlado sin soltar la tensión. El peso extra permite progresión de fuerza en los abdominales. (Cable Crunch)'
  },
  // ── PECHO ───────────────────────────────────────────────────────────────────
  {
    nombre: 'Press de pecho',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_empuje']],
    musculos: 'Pectoral mayor, Deltoides anterior, Tríceps',
    tags: 'Chest press machine, Seated chest press',
    descripcion: 'Sentado en la máquina de press de pecho, agarra las manijas al ancho de hombros o más. Empujá hacia adelante extendiendo los codos completamente y volvé lento. Pies apoyados, espalda pegada al respaldo. Trabaja pectoral mayor y anterior del deltoides. (Chest Press Machine)'
  },
  {
    nombre: 'Press Hammer',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_empuje']],
    musculos: 'Pectoral mayor, Deltoides anterior, Tríceps',
    tags: 'Hammer strength incline press, Plate loaded incline chest press, Hammer strength chest press',
    descripcion: 'Recostado a unos 45° en la máquina Hammer, que funciona con palancas y discos, sin polea. Espalda y cabeza apoyadas en el respaldo, pies firmes en el piso. Arrancá con las manijas a la altura de la parte alta del pecho y empujá hacia arriba hasta casi extender los codos, sin despegar los hombros del respaldo. Bajá controlado. Cada brazo trabaja por separado, lo que permite corregir asimetrías. Trabaja sobre todo la parte alta del pectoral, deltoides anterior y tríceps. (Hammer Strength Incline Press)'
  },
  {
    nombre: 'Press de banca con barra',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    equipo: [['banco_plano'], ['barra']],
    musculos: 'Pectoral mayor, Deltoides anterior, Tríceps',
    tags: 'Barbell bench press, Bench press',
    descripcion: 'Acostado en banco plano, desenganchá la barra con agarre al ancho de hombros o más. Bajá la barra controlada hasta el pecho medio y empujá hacia arriba. Requiere estabilización de hombros y core. Trabaja pectoral mayor, deltoides anterior y tríceps con máxima demanda de estabilidad. (Barbell Bench Press)'
  },
  {
    nombre: 'Press inclinado en máquina',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_empuje']],
    musculos: 'Pectoral mayor, Pectoral menor, Deltoides anterior',
    tags: 'Incline chest press machine',
    descripcion: 'Sentado en la máquina de press inclinado, empujá las palancas hacia arriba y adelante siguiendo la trayectoria guiada. El ángulo inclinado focaliza la porción clavicular del pectoral. Movimiento guiado que permite concentrarse en la contracción sin preocuparse por la estabilización. (Incline Chest Press Machine)'
  },
  {
    nombre: 'Fondos de pecho suspendido en maquina',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_empuje']],
    musculos: 'Pectoral mayor, Tríceps, Deltoides anterior',
    tags: 'Assisted chest dips machine',
    descripcion: 'En la máquina de fondos asistida, sujetá las asas y bajá el cuerpo flexionando los codos hacia atrás y afuera (ligera inclinación del torso hacia adelante). Subí extendiendo. Cuanto más te inclinás, más trabajás el pecho versus los tríceps. (Assisted Chest Dips Machine)'
  },
  {
    nombre: 'Press inclinado con mancuernas',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    equipo: [['banco_regulable'], ['mancuernas']],
    musculos: 'Pectoral mayor, Pectoral menor, Deltoides anterior',
    tags: 'Incline dumbbell press',
    descripcion: 'Recostado en banco a 30-45°, una mancuerna en cada mano al ancho de hombros. Bajá controlado hasta pecho y empujá hacia arriba. El ángulo inclinado focaliza la porción clavicular del pectoral. Mantené los codos a ~45° del torso. (Incline Dumbbell Press)'
  },
  {
    nombre: 'Pecho con polea doble',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Pectoral mayor, Deltoides anterior',
    tags: 'Cable chest fly, Double cable fly',
    descripcion: 'De pie entre dos poleas altas, tomá un cable en cada mano. Con los brazos ligeramente flexionados, unilos frente al pecho en un arco amplio (como si abrazaras). Volvé controlado resistiendo la apertura. Trabaja el pectoral en contracción completa. (Cable Chest Fly)'
  },
  {
    nombre: 'TRX chest press',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Pectoral mayor, Deltoides anterior, Tríceps',
    tags: 'TRX chest press, TRX push-up',
    descripcion: 'Con las correas del TRX, cuerpo inclinado hacia adelante. Bajá flexionando los codos como una flexión, empujá para volver. Más inclinación = más difícil. Trabaja pectoral y estabilidad. (TRX Chest Press)'
  },
  {
    nombre: 'TRX chest press narrow',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Tríceps, Pectoral mayor, Deltoides anterior',
    tags: 'TRX narrow chest press, TRX close grip push-up',
    descripcion: 'Igual que TRX chest press pero con manos juntas (agarre cerrado). Al bajar los codos van pegados al cuerpo. Enfatiza tríceps y pectoral interno. Más inclinación = más difícil. (TRX Narrow Chest Press)'
  },
  {
    nombre: 'TRX archer press',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Pectoral mayor, Deltoides anterior, Tríceps',
    tags: 'TRX archer push-up, TRX archer press',
    descripcion: 'Desde posición de TRX chest press, bajá llevando el peso hacia un brazo mientras el otro se extiende al costado como un arquero. Empujá con el brazo cargado para volver. Alterná lados. Trabaja pectoral unilateral con mayor intensidad. (TRX Archer Push-Up)'
  },
  {
    nombre: 'TRX pec press',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Pectoral mayor (porción inferior), Tríceps, Deltoides anterior',
    tags: 'TRX chest press neutral grip, TRX pec press, TRX foot cradle chest press',
    descripcion: 'Agarrá los estribos de pies del TRX en vez de las agarraderas, con las palmas enfrentadas. Inclinado hacia adelante, bajá flexionando los codos pegados al cuerpo — el agarre neutro es lo que los mantiene cerca, en vez de abrirse a 90° como en el press común. Empujá para volver. El agarre en estribos cambia el ángulo y enfatiza la parte baja e interna del pecho. OJO CON EL VIDEO: esta variante no está filmada en ningún lado. Lo que vas a encontrar es el TRX chest press común — miralo por la inclinación del cuerpo y la posición, que son iguales, y cambiá vos el agarre a palmas enfrentadas con los codos pegados. (TRX Chest Press, Neutral Grip)'
  },
  {
    nombre: 'Banda press de pecho',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Pectoral mayor, Deltoides anterior, Tríceps',
    tags: 'Banded chest press, Resistance band press',
    descripcion: 'Con una banda de resistencia pasada por la espalda y sujetada en cada mano, empujá hacia adelante extendiendo los brazos. Resistencia progresiva: aumenta al final del movimiento. Ideal como complemento liviano de alto volumen. (Banded Chest Press)'
  },
  {
    nombre: 'Flexiones diamante',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Tríceps, Pectoral mayor, Deltoides anterior',
    tags: 'Diamond push-up, Close grip push-up',
    descripcion: 'Flexión estándar pero con las manos juntas formando un triángulo (diamante) debajo del pecho. Esta posición cierra los codos junto al cuerpo, transfiriendo el trabajo del pecho a los tríceps. Ideal para activar la cabeza larga del tríceps. (Diamond Push-Up)'
  },
  {
    nombre: 'Aperturas con mancuernas',
    grupo: 'Pecho', tipo: 'maquina', usaPeso: true,
    // Es la versión DE BANCO: existe 'Aperturas con mancuernas en piso' aparte.
    // El banco se había perdido al mapear el equipamiento.
    equipo: [['banco_plano'], ['mancuernas']],
    musculos: 'Pectoral mayor, Deltoides anterior',
    tags: 'Dumbbell fly, Flat bench dumbbell fly',
    descripcion: 'Acostado en banco plano con una mancuerna en cada mano, brazos extendidos arriba. Abrí los brazos lateralmente con los codos levemente flexionados y fijos, hasta sentir estiramiento en el pecho. Volvé cerrando el arco. El banco deja que los brazos bajen por debajo de la línea del torso: rango completo, y también el punto donde más se exige la cápsula anterior del hombro, así que no busques el fondo a cualquier precio. Sin banco, usá la versión en piso, que es otro ejercicio. (Dumbbell Fly)'
  },
  {
    nombre: 'Aperturas con mancuernas en piso',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Pectoral mayor, Deltoides anterior',
    tags: 'Dumbbell floor fly, Floor fly',
    descripcion: 'Acostado en el piso con una mancuerna en cada mano y los brazos extendidos arriba. Abrí los brazos lateralmente con los codos levemente flexionados y fijos hasta que los CODOS toquen el suelo — apoyá los codos, no las mancuernas. Pausa corta abajo, sin rebote, y volvé cerrando el arco. El piso corta el recorrido antes del estiramiento profundo: perdés parte del estímulo, pero te sacás de encima el punto donde la versión en banco castiga la cápsula anterior del hombro. Para entrenar en casa es el mejor canje. (Dumbbell Floor Fly)'
  },
  {
    nombre: 'Banda press de pecho a un brazo',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Pectoral mayor, Deltoides anterior, Core',
    tags: 'Single arm band chest press, One arm resistance band chest press, Standing band press',
    descripcion: 'De pie con la banda anclada atrás a la altura del pecho, un brazo por vez. Posición de paso para estar firme, la mano a la altura del pecho y el codo flexionado a unos 45° del torso (no abierto a 90°). Empujá al frente extendiendo el codo hasta que el brazo quede recto adelante del pecho, con un leve cierre hacia la línea media. Volvé controlado hasta que la mano esté de nuevo al costado del pecho. A diferencia del fly, acá el codo SÍ se flexiona y extiende: es un empuje, no un arco. De pie el core trabaja anti-rotación porque la banda tira hacia atrás y hacia el lado del anclaje, y la resistencia de la banda aumenta al final, donde el pectoral tiene su contracción máxima. Hacé todas las reps de un lado antes de cambiar. (Single Arm Band Chest Press)'
  },
  {
    nombre: 'Banda fly de pecho a un brazo',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Pectoral mayor, Deltoides anterior, Core',
    tags: 'Single arm standing band fly, Standing cable fly, Band chest fly',
    descripcion: 'De pie, banda anclada atrás a altura del hombro. Con el brazo extendido (codo levemente flexionado pero fijo), llevá la mano desde abierto al costado hasta el frente del pecho en arco amplio. Controlá la vuelta. A diferencia del press, el brazo no se flexiona — el movimiento es un arco como abrazar. De pie se elimina el riesgo de hombro del fly en banco y la tensión máxima coincide con la contracción del pec. (Standing Single Arm Band Fly)'
  },
  {
    nombre: 'Banda cruce alto de pecho a un brazo',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Pectoral mayor (porción inferior/esternal), Deltoides anterior, Core',
    tags: 'Single arm high to low cable crossover, High to low band fly, Decline band crossover',
    descripcion: 'Con un solo anclaje alto (banda por encima de la cabeza), a un brazo por vez. De pie, con el brazo extendido (codo levemente flexionado pero fijo), tirá la mano en diagonal desde arriba y afuera hacia abajo y adelante, cruzando hacia la cadera del lado opuesto. Controlá la vuelta. El ángulo de arriba hacia abajo enfatiza la parte baja/esternal del pecho. De pie activa el core anti-rotación. Hacé todas las reps de un lado antes de cambiar. (Single Arm High to Low Cable Crossover)'
  },
  {
    nombre: 'Pullover con mancuerna',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['banco_plano'], ['mancuernas']],
    musculos: 'Dorsal ancho, Pectoral mayor, Tríceps',
    tags: 'Dumbbell pullover, Bench dumbbell pullover',
    descripcion: 'Acostado en banco, sostené una mancuerna con ambas manos sobre el pecho. Bajá la mancuerna por detrás de la cabeza con los brazos casi extendidos hasta sentir el estiramiento, y volvé contrayendo pecho y dorsal. El banco deja que los brazos caigan bien por debajo de la línea del torso, que es de donde sale el estiramiento profundo del dorsal. Mantené las costillas abajo: el error típico es arquear la lumbar para ganar recorrido. Sin banco, usá la versión en piso, que es otro ejercicio. (Dumbbell Pullover)'
  },
  {
    nombre: 'Pullover con mancuerna en piso',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Dorsal ancho, Pectoral mayor, Tríceps',
    tags: 'Dumbbell floor pullover, Floor pullover',
    descripcion: 'Acostado en el piso, sostené una mancuerna con ambas manos sobre el pecho. Bajá por detrás de la cabeza con los brazos casi extendidos y volvé contrayendo dorsal y pecho. Los brazos frenan al tocar el suelo, más o menos en línea con el torso, así que el recorrido es bastante más corto que en banco — y acá eso cuesta más que en una apertura, porque el estiramiento profundo ES el pullover. A cambio el piso te frena la hiperextensión lumbar, que es el error típico. Cortá cuando la lumbar quiera despegarse del piso, no cuando los brazos lleguen al suelo. (Dumbbell Floor Pullover)'
  },
  // ── ESPALDA ─────────────────────────────────────────────────────────────────
  {
    nombre: 'Dominadas abiertas',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['barra_dominadas']],
    musculos: 'Dorsal ancho, Romboides, Bíceps',
    tags: 'Wide grip pull-up',
    descripcion: 'Colgado de la barra con agarre prono y manos más separadas que los hombros. Empujá los codos hacia abajo y atrás hasta que el mentón supere la barra. Bajá controlado. Activa principalmente el dorsal ancho y da amplitud a la espalda. (Wide Grip Pull-Up)'
  },
  {
    nombre: 'Dominada en maquina ascensor',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_traccion']],
    musculos: 'Dorsal ancho, Romboides, Bíceps',
    tags: 'Assisted pull-up machine',
    descripcion: 'En la máquina asistida de dominadas, arrodillate sobre la plataforma y agarrá la barra. El contrapeso te ayuda a subir según el peso seleccionado. Misma técnica que la dominada libre: empuja codos abajo, pecho al frente. Ideal para progresar hacia dominadas sin asistencia. (Assisted Pull-Up Machine)'
  },
  {
    nombre: 'Remo en maquina',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_traccion']],
    musculos: 'Romboides, Trapecio, Bíceps',
    tags: 'Seated row machine, Machine row',
    descripcion: 'Sentado frente a la máquina de remo, pecho apoyado en el pad (si lo tiene). Tirá las manijas hacia el abdomen bajo llevando los codos hacia atrás. Al final de la contracción, apretá los omóplatos. Trabaja romboides, trapecio medio e inferior, y bíceps. (Seated Row Machine)'
  },
  {
    nombre: 'Remo en maquina separado',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_traccion']],
    musculos: 'Trapecio, Deltoides posterior, Romboides',
    tags: 'Wide grip machine row',
    descripcion: 'Similar al remo en máquina pero con agarre más amplio y codos hacia afuera en lugar de pegados al cuerpo. Focaliza más el trapecio medio y deltoides posterior. Las palmas pueden mirar hacia abajo (prono) para mayor activación de la parte media de la espalda. (Wide Grip Machine Row)'
  },
  {
    nombre: 'Remo alto en polea',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Deltoides posterior, Trapecio, Infraespinoso',
    tags: 'Cable high row, Face pull cable',
    descripcion: 'De pie frente a la polea alta, tirá el cable hacia la cara/cuello con codos hacia afuera (a la altura de los hombros). Activa el manguito rotador, deltoides posterior y trapecio. También llamado face pull o high row. Crucial para salud del hombro. (Cable High Row)'
  },
  {
    nombre: 'Jalón al pecho',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Dorsal ancho, Romboides, Bíceps',
    tags: 'Lat pulldown',
    descripcion: 'Sentado en la máquina de jalón, agarrá la barra con agarre prono más ancho que los hombros. Tirá la barra hacia el pecho superior inclinando ligeramente el torso hacia atrás. Sentí que los codos van hacia abajo y atrás. Trabaja el dorsal ancho en su porción superior. (Lat Pulldown)'
  },
  {
    nombre: 'Pulldown agarre cerrado',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Dorsal ancho, Bíceps, Braquial',
    tags: 'Close grip lat pulldown',
    descripcion: 'Sentado en la máquina de jalón con agarre en V cerrado (palmas enfrentadas). Tirá hacia el pecho manteniendo los codos pegados al cuerpo. Trabaja la porción inferior del dorsal ancho con mayor participación del bíceps y braquial. (Close Grip Lat Pulldown)'
  },
  // ── HOMBROS ─────────────────────────────────────────────────────────────────
  {
    nombre: 'Vuelos laterales',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    // La banda estaba en la descripción y no en el campo, así que a quien sólo
    // tiene bandas la app le decía que no podía hacer vuelos laterales. No hay
    // ninguna otra versión con banda en el catálogo, así que el lugar es este.
    equipo: [['mancuernas', 'discos', 'bandas']],
    musculos: 'Deltoides lateral, Trapecio',
    tags: 'Lateral raise, Side raise',
    descripcion: 'De pie con mancuernas o discos a los costados, o con una banda pisada, levantá los brazos lateralmente hasta la altura de los hombros con leve flexión en los codos. Bajá lento. Con peso lo más duro es el principio del recorrido; con banda es el final, porque la resistencia crece cuanto más la estirás. Trabaja exclusivamente el deltoides lateral. (Lateral Raise)'
  },
  {
    nombre: 'Vuelo lateral inclinado',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Deltoides lateral, Trapecio',
    tags: 'Leaning lateral raise, Incline lateral raise',
    descripcion: 'Agarrate de una columna o soporte con un brazo, incliná el cuerpo en diagonal alejándote del punto de apoyo. Con el brazo libre y una mancuerna, levantá lateralmente hasta la altura del hombro. El ángulo inclinado aumenta el rango de movimiento y mantiene tensión constante en el deltoides lateral, especialmente en la parte baja del recorrido. (Leaning Lateral Raise)'
  },
  {
    nombre: 'Pájaros con mancuerna',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Deltoides posterior, Romboides, Trapecio medio',
    tags: 'Bent-over reverse fly, Rear delt fly',
    descripcion: 'Inclinado hacia adelante con el torso casi paralelo al piso, la espalda recta y una mancuerna en cada mano con las palmas enfrentadas. Con leve flexión en los codos, abrí los brazos lateralmente llevando las mancuernas hacia afuera y arriba, apretando los omóplatos. Bajá controlado. Trabaja el deltoides posterior y equilibra todo el trabajo de empuje. (Bent-over Reverse Fly)'
  },
  {
    nombre: 'Cruce inverso en polea doble',
    grupo: 'Hombros', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Deltoides posterior, Romboides, Trapecio medio, Infraespinoso',
    tags: 'Reverse cable fly, Cable rear delt fly, Cable face pull fly',
    descripcion: 'Entre las dos poleas a la altura del pecho u hombros. Cruzá los cables: con la mano derecha tomá el cable de la polea izquierda y con la izquierda el de la derecha, brazos estirados al frente con el codo apenas flexionado. Abrí los brazos hacia los costados y un poco hacia atrás, hasta quedar en cruz, llevando los codos hacia atrás y apretando los omóplatos, sin encoger los hombros. Volvé lento hasta cruzar de nuevo las manos. Es el opuesto del cruce de pecho: en vez de unir las manos al centro, las separás. El cable mantiene la tensión sobre el deltoides posterior en todo el recorrido, algo que las mancuernas pierden arriba. Usá poco peso y no balancees el torso. (Reverse Cable Fly)'
  },
  {
    nombre: 'Empuje de hombros con barra en banco',
    grupo: 'Hombros', tipo: 'maquina', usaPeso: true,
    equipo: [['banco_plano'], ['barra']],
    musculos: 'Deltoides anterior, Tríceps, Trapecio',
    tags: 'Seated barbell shoulder press',
    descripcion: 'Sentado en banco con respaldo, barra apoyada en el pecho. Empujá hacia arriba hasta extensión y bajá controlado. Similar al press militar pero la barra permite mayor carga. Trabaja deltoides anterior con participación de tríceps y trapecios. (Seated Barbell Shoulder Press)'
  },
  {
    nombre: 'Face pulls',
    grupo: 'Hombros', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Deltoides posterior, Infraespinoso, Trapecio',
    tags: 'Face pull, Cable face pull',
    descripcion: 'De pie frente a polea alta con cuerda, tirá hacia la cara abriendo los codos hacia afuera y hacia arriba. Al final las manos quedan a los lados de la cabeza, como si mostraras los bíceps. Trabaja deltoides posterior, manguito rotador y retractores de escápula. (Face Pull)'
  },
  {
    nombre: 'Elevaciones de hombro adelante',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'discos']],
    musculos: 'Deltoides anterior, Pectoral mayor',
    tags: 'Front raise, Dumbbell front raise',
    descripcion: 'De pie con mancuernas o un disco frente al cuerpo, levantá los brazos hacia adelante hasta la altura de los hombros. Bajá controlado. Cada brazo trabaja independiente, corrigiendo desbalances. Puede hacerse alternado o simultáneo. (Dumbbell Front Raise)'
  },
  {
    nombre: 'Elevaciones de hombro adelante con disco',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['discos']],
    musculos: 'Deltoides anterior, Pectoral mayor, Core',
    tags: 'Plate front raise, Front raise with plate',
    descripcion: 'De pie sosteniendo un disco con ambas manos, levantá los brazos hacia adelante hasta la altura de los hombros. Bajá controlado. Las dos manos juntas permiten más carga y activan más el core por la posición centralizada del peso. (Plate Front Raise)'
  },
  {
    nombre: 'Elevaciones de hombro hacia arriba',
    grupo: 'Hombros', tipo: 'maquina', usaPeso: true,
    equipo: [['mancuernas', 'discos']],
    musculos: 'Trapecio, Deltoides lateral',
    tags: 'Dumbbell shrugs, Shoulder shrugs',
    descripcion: 'Encogimiento de hombros, NO es una elevación de deltoides: con mancuernas o discos a los costados, elevá los hombros hacia las orejas sin doblar los codos. Mantené un segundo arriba y bajá lento. Trabaja trapecios superiores. Útil para equilibrar la musculatura del cuello y parte alta de la espalda. (Dumbbell Shrugs)'
  },
  {
    nombre: 'Arnold press',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Deltoides anterior, Deltoides lateral, Deltoides posterior',
    tags: 'Arnold press, Kettlebell Arnold press',
    descripcion: 'Con mancuernas o kettlebell al nivel del mentón, palmas hacia vos. Al empujar hacia arriba, rotá las muñecas hasta que las palmas miren hacia afuera al final. Bajá invirtiendo la rotación. Trabaja las tres cabezas del deltoides en un solo movimiento.'
  },
  // ── BRAZOS ──────────────────────────────────────────────────────────────────
  {
    nombre: 'Bíceps curl con barra',
    grupo: 'Brazos', tipo: 'maquina', usaPeso: true,
    equipo: [['barra', 'barra_z']],
    musculos: 'Bíceps, Braquial, Antebrazo',
    tags: 'Barbell bicep curl',
    descripcion: 'De pie con la barra —recta o Z— en agarre supino, codos pegados al cuerpo. Flexioná los codos subiendo la barra hacia el pecho sin mover los hombros. Bajá lento controlando la extensión. Cargá el TOTAL de la barra, no la mitad: los dos brazos mueven el mismo implemento, así que el número es el que tiene la barra puesta. Por eso es una entrada aparte del curl con mancuernas y no el mismo ejercicio con otro fierro: si fueran uno, el historial saltaría de 10 a 30 kg sin que hayas ganado nada. Trabaja cabeza larga y corta del bíceps braquial. (Barbell Bicep Curl)'
  },
  {
    nombre: 'Bíceps curl martillo',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Braquial, Bíceps, Antebrazo',
    tags: 'Hammer curl',
    descripcion: 'Agarre neutro (palmas enfrentadas). Con mancuerna o kettlebell, flexioná el codo sin rotar la muñeca. Trabaja braquial, braquiorradial y la parte externa del bíceps. (Hammer Curl)'
  },
  {
    nombre: 'Biceps en banco',
    grupo: 'Brazos', tipo: 'maquina', usaPeso: true,
    equipo: [['banco_plano'], ['mancuernas', 'barra_z', 'barra']],
    musculos: 'Bíceps, Braquial',
    tags: 'Preacher curl, Incline bench curl',
    descripcion: 'Sentado en banco inclinado (~45°), brazos colgando atrás del cuerpo con mancuernas, barra Z o barra. Flexioná los codos subiendo el peso. La posición inclinada estira la cabeza larga del bíceps al inicio, aumentando el rango de activación. Con barra recta la muñeca queda forzada en esa posición, así que si tenés barra Z usá esa; con mancuernas el problema no existe porque cada mano gira libre. Cargá el peso de UNA mancuerna cuando usás dos; con barra, el total. Excelente para peak de bíceps. (Preacher Curl)'
  },
  {
    nombre: 'Biceps alto en polea',
    grupo: 'Brazos', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Bíceps, Braquial',
    tags: 'High cable curl, Overhead cable curl',
    descripcion: 'De pie frente a una polea alta (o a los costados con poleas), con el brazo elevado a la altura del hombro, flexioná el codo llevando la mano hacia la oreja. Trabaja el bíceps en posición acortada (ángulo de 90° del hombro). Alta activación de la cabeza corta. (High Cable Curl)'
  },
  {
    nombre: 'Bíceps curl en polea baja',
    grupo: 'Brazos', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Bíceps, Braquial, Antebrazo',
    tags: 'Cable curl, Low cable curl, Standing cable biceps curl',
    descripcion: 'De pie frente a una polea con el anclaje abajo y una barra recta, barra Z o manija. Agarrá con las palmas hacia arriba, codos pegados al cuerpo y flexioná llevando las manos hacia los hombros sin balancear el torso. Bajá lento hasta extender del todo: la polea mantiene la tensión en todo el recorrido, incluso arriba, donde las mancuernas la pierden. Se puede hacer a un brazo con la manija. (Cable Curl)'
  },
  {
    nombre: 'Curl martillo con cuerda en polea baja',
    grupo: 'Brazos', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Braquial, Bíceps, Antebrazo',
    tags: 'Rope hammer curl, Cable rope hammer curl, Cable hammer curl',
    descripcion: 'De pie frente a una polea baja con la cuerda, agarrala con las palmas enfrentadas y los codos pegados al cuerpo. Flexioná los codos llevando las manos hacia los hombros, con agarre neutro, y bajá lento. La polea mantiene la tensión en todo el recorrido. Trabaja braquial y antebrazo además del bíceps. (Rope Hammer Curl)'
  },
  {
    nombre: 'Triceps con polea',
    grupo: 'Brazos', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Tríceps, Antebrazo',
    tags: 'Tricep pushdown, Cable tricep pushdown',
    descripcion: 'De pie frente a la polea alta con barra recta o cuerda, codos pegados al cuerpo. Extendé los codos empujando hacia abajo hasta extensión completa y volvé lento. Codos fijos al cuerpo en todo momento. Trabaja los tres vientres del tríceps con especial énfasis en el lateral. (Tricep Pushdown)'
  },
  {
    nombre: 'Triceps con polea a un brazo',
    grupo: 'Brazos', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Tríceps (cabeza lateral y medial), Antebrazo',
    tags: 'Single arm tricep pushdown, One arm cable pushdown, Single arm cable tricep extension',
    descripcion: 'Polea alta con agarre suelto (la manija o "bocha"), un brazo por vez. Parate de costado a la polea, con el codo pegado a la costilla y flexionado, el puño a la altura del pecho. Extendé el codo llevando la mano hacia abajo hasta estirar el brazo del todo, apretá el tríceps un segundo y volvé controlado hasta que el puño regrese a la altura del pecho. Sólo se mueve el antebrazo: el codo no se despega del cuerpo y el hombro no se encoge. Al ir de costado y de a un brazo el recorrido es más libre que con barra o cuerda, y se corrigen las diferencias entre lados. Hacé todas las reps de un lado antes de cambiar. (Single Arm Cable Tricep Pushdown)'
  },
  {
    nombre: 'Extensión de triceps sobre cabeza',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Tríceps',
    tags: 'Overhead triceps extension, Kettlebell overhead triceps extension',
    descripcion: 'Sentado o de pie, sostén una mancuerna, un kettlebell o un disco por detrás de la cabeza con los codos apuntando al techo. Extendé los codos hasta arriba y bajá controlado. Trabaja principalmente la cabeza larga del tríceps. Mantené los codos cerca de las orejas sin abrirlos.'
  },
  {
    nombre: 'Banda triceps pushdown',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Tríceps, Antebrazo',
    tags: 'Banded tricep pushdown, Band pushdown',
    descripcion: 'Con una banda de resistencia anclada arriba, empujá hacia abajo extendiendo los codos completamente. Similar al triceps en polea pero con banda. Resistencia progresiva. Útil como finalizador de alto volumen para mantener tensión en todo el rango. (Banded Tricep Pushdown)'
  },
  {
    nombre: 'French press',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'barra_z', 'barra']],
    musculos: 'Tríceps, Antebrazo',
    tags: 'Skull crusher, Lying tricep extension',
    descripcion: 'Acostado en banco plano o en el piso, con mancuernas, barra Z o barra recta, brazos extendidos vertical. Flexioná los codos bajando el peso hacia la frente o detrás de la cabeza, manteniendo los codos fijos apuntando al techo. Extendé volviendo a la posición inicial. CUÁNTO CARGAR depende del implemento: con dos mancuernas cargá el peso de UNA; con barra, recta o Z, cargá el total. Trabaja la cabeza larga del tríceps con máximo estiramiento. (Skull Crusher)'
  },
  {
    nombre: 'Bíceps curl con banda',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Bíceps, Braquial, Antebrazo',
    tags: 'Banded bicep curl, Resistance band curl',
    descripcion: 'Parado sobre la banda con agarre supino en cada extremo, flexioná los codos subiendo los puños hacia los hombros. La resistencia aumenta al final del movimiento. Permite trabajar sin mancuernas y en cualquier entorno. Alto volumen con bajo impacto articular. (Banded Bicep Curl)'
  },
  {
    nombre: 'Curl bayesiano',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['bandas', 'polea']],
    musculos: 'Bíceps (cabeza larga), Braquial, Antebrazo',
    tags: 'Resistance band bayesian curl, Banded bayesian curl, Bayesian cable curl',
    descripcion: 'CON POLEA: cargá el peso en la polea baja y hacelo de espaldas a la máquina, con el brazo por detrás del torso y el agarre en el D o la manija. CON BANDA: mismo movimiento con la banda larga fijada detrás tuyo. De espaldas al anclaje, con la banda larga fijada detrás tuyo a la altura de la cadera o el pecho. Agarrá la banda con una mano y dejá el brazo colgando POR DETRÁS del torso: esa posición de hombro en extensión es todo el punto, porque es la única que estira la cabeza larga del bíceps desde el inicio. Hacé el curl llevando la mano al hombro sin adelantar el codo ni inclinar el torso — si el codo se va hacia adelante se convierte en un curl común y perdés el estiramiento, que es lo que se busca. Bajá en 3 segundos hasta extender del todo. La banda da su máxima tensión justo en el estiramiento, donde el resto de los curls tiene la mínima. OJO CON EL VIDEO: la versión con banda no está filmada en ningún lado. Lo que vas a encontrar es el bayesiano en polea — miralo por la POSICIÓN del brazo y del codo, que es idéntica, e ignorá la máquina. Hacé todas las reps de un brazo antes de cambiar. (Banded Bayesian Curl)'
  },
  {
    nombre: 'Bíceps curl concentrado',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Bíceps, Braquial',
    tags: 'Concentration curl',
    descripcion: 'Sentado con el codo apoyado en la cara interna del muslo, una mancuerna en la mano. Flexioná el brazo subiendo la mancuerna hacia el hombro y bajá controlado. El apoyo en el muslo elimina impulso y aísla completamente el bíceps. Ideal para contracción pico. (Concentration Curl)'
  },
  {
    nombre: 'Fondos en banco',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['banco_plano', 'cajon']],
    musculos: 'Tríceps, Deltoides anterior, Pectoral mayor',
    tags: 'Bench dips, Tricep dips on bench',
    descripcion: 'Con las manos apoyadas en un banco detrás y los pies en el suelo, bajá el cuerpo flexionando los codos hasta 90° y subí empujando. Codos apuntan hacia atrás, no hacia afuera. Trabaja tríceps, deltoides anterior y pectorales. Se puede agregar peso en las piernas. (Bench Dips)'
  },
  // ── GLÚTEOS ─────────────────────────────────────────────────────────────────
  {
    nombre: 'Empuje de cadera en cajon',
    grupo: 'Glúteos', tipo: 'maquina', usaPeso: true,
    equipo: [['cajon'], ['barra', 'mancuernas', 'discos']],
    musculos: 'Glúteos, Isquiotibiales, Cuádriceps',
    tags: 'hip thrust, glute bridge',
    descripcion: 'Con la espalda apoyada en un cajón o banco y una barra, mancuernas o un disco sobre las caderas, empujá la cadera hacia arriba extendiendo la cadera. Mantené las rodillas a 90° y apretá los glúteos al tope. Bajá sin tocar el piso. Acá cargá siempre el TOTAL que te queda apoyado en la cadera, sea una barra, un disco o dos mancuernas: el peso no lo mueve un brazo, lo mueve la cadera, y lo que la cadera empuja es la suma. También conocido como hip thrust.'
  },
  {
    nombre: 'Empuje de cadera en piso con peso',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos', 'barra']],
    musculos: 'Glúteos, Isquiotibiales',
    tags: 'glute bridge, hip thrust, puente de gluteos',
    descripcion: 'Acostado boca arriba con las rodillas flexionadas y los pies en el piso, colocá una kettlebell, una mancuerna, un disco o una barra sobre el pliegue de la cadera. Empujá la cadera hacia arriba apretando los glúteos al tope. Bajá controlado sin tocar el piso. Con barra sostenela con las dos manos y poné algo acolchado entre la barra y la cadera: sin eso el hueso se come toda la carga y vas a frenar por dolor antes que por glúteo. Cargá siempre el TOTAL que te queda apoyado en la cadera: el peso no lo mueve un brazo, lo mueve la cadera, y lo que la cadera empuja es la suma. Variante sin cajón del hip thrust.'
  },
  {
    nombre: 'Gluteos patada en polea',
    grupo: 'Glúteos', tipo: 'maquina', usaPeso: true,
    equipo: [['polea']],
    musculos: 'Glúteos, Isquiotibiales',
    tags: 'Cable kickback, Cable glute kickback',
    descripcion: 'Parada frente a la polea baja con el tobillo enganchado al cable, empujá la pierna hacia atrás y arriba extendiendo la cadera. Mantené el torso levemente inclinado y la pelvis estable. Bajá controlado. Trabaja glúteo mayor en aislamiento. (Cable Kickback)'
  },
  {
    nombre: 'Aductores en maquina',
    grupo: 'Glúteos', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_piernas']],
    musculos: 'Aductores',
    tags: 'Adductor machine, Hip adduction',
    descripcion: 'Sentada en la máquina de aductores con los pads en la cara interna de los muslos, cerrá las piernas contra la resistencia. Bajá lento resistiendo la apertura. Trabaja aductores (grácil, pectíneo, aductor largo/corto). Complementa el trabajo de glúteos y caderas. (Adductor Machine)'
  },
  {
    nombre: 'Abductores en maquina',
    grupo: 'Glúteos', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_piernas']],
    musculos: 'Abductores, Glúteos',
    tags: 'Abductor machine, Hip abduction',
    descripcion: 'Sentada en la máquina con los pads en la cara externa de los muslos, abrí las piernas contra la resistencia. Volvé controlado. Trabaja glúteo medio y menor, claves para la estabilidad de cadera y la forma del glúteo lateral. (Abductor Machine)'
  },
  {
    nombre: 'Peso muerto sumo',
    grupo: 'Glúteos', tipo: 'maquina', usaPeso: true,
    equipo: [['barra', 'mancuernas', 'kettlebell']],
    musculos: 'Glúteos, Aductores, Isquiotibiales',
    tags: 'Sumo deadlift',
    descripcion: 'Con pies muy separados y puntas afuera, agarrá la barra —o dos mancuernas, o un kettlebell— entre las piernas con brazos rectos. Levantá extendiendo las caderas, mantené la espalda recta. CUÁNTO CARGAR depende del implemento: con dos mancuernas cargá el peso de UNA; con barra o con un kettlebell solo entre las piernas, cargá el total, porque es un implemento que mueven los dos brazos. Activa glúteos y aductores más que el peso muerto convencional. Excelente para fortalecer la cadena posterior. (Sumo Deadlift)'
  },
  // ── HIIT / FUNCIONAL ────────────────────────────────────────────────────────
  {
    nombre: 'Plancha estrella con peso',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Oblicuos, Glúteos, Deltoides lateral',
    tags: 'Weighted side plank star, Side plank with raise',
    descripcion: 'En plancha lateral, elevá la pierna superior abierta en posición de estrella. Con el brazo libre sosteniendo una mancuerna, un kettlebell o un disco, subí y bajá el peso con el brazo extendido desde la cadera hasta arriba. Trabaja oblicuos, glúteo medio, deltoides y estabilidad de todo el cuerpo. Mantené la cadera elevada y el core firme durante todo el movimiento. (Weighted Side Plank Star)'
  },
  {
    nombre: 'Copenhague',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['banco_plano', 'cajon']],
    musculos: 'Aductores, Oblicuos, Glúteos',
    tags: 'Copenhagen plank, Copenhagen adductor',
    descripcion: 'En posición de plancha lateral, apoyá la pierna de arriba sobre un banco o cajón con la cara interna del pie. La pierna de abajo queda suspendida. Subí y bajá la cadera manteniendo el cuerpo alineado. Trabaja aductores, core y estabilidad de cadera. Excelente para prevención de lesiones de ingle. (Copenhagen Plank)'
  },
  {
    nombre: 'Pasadas de velocidad',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_desplazamiento']],
    musculos: 'Cuádriceps, Isquiotibiales, Glúteos, Gemelos',
    tags: 'Sprint, Speed run',
    descripcion: 'Carreras de máxima intensidad en distancias cortas (40-60m). Salir explosivamente, mantener la velocidad y desacelerar al final. Descansar caminando de vuelta. Trabaja potencia de piernas, sistema cardiovascular y resistencia anaeróbica. (Sprint)'
  },
  {
    nombre: 'Burpees',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Cuádriceps, Pectoral mayor, Deltoides anterior',
    tags: 'Burpees',
    descripcion: 'Desde parado, agacharse y apoyar las manos en el piso, saltar los pies hacia atrás a posición de plancha, hacer una flexión, saltar los pies hacia adelante y saltar verticalmente con los brazos arriba. Trabaja todo el cuerpo: pecho, piernas, core y cardio. (Burpees)'
  },
  {
    nombre: 'Saltos al cajón',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['cajon'], ['espacio_salto']],
    musculos: 'Cuádriceps, Glúteos, Gemelos',
    tags: 'Box jump',
    descripcion: 'Parado frente a un cajón pliométrico, flexionar rodillas y saltar explosivamente aterrizando con ambos pies arriba del cajón. Pararse completamente y bajar con control. Trabaja potencia de piernas, glúteos y coordinación. (Box Jump)'
  },
  {
    nombre: 'Saltar la cuerda',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    // Pide 'espacio_salto' además de la cuerda: necesita techo alto para que la
    // cuerda pase por arriba, y es el ejercicio más ruidoso del circuito.
    equipo: [['cuerda'], ['espacio_salto']],
    musculos: 'Gemelos, Sóleo, Cuádriceps, Antebrazos',
    tags: 'Jump rope, Skipping',
    descripcion: 'De pie, la cuerda detrás de los talones. Girala con las muñecas —no con los hombros— y saltá apenas lo necesario para que pase, cayendo sobre el metatarso con las rodillas blandas y los talones sin tocar el piso. Los codos quedan cerca del cuerpo. Se mide por tiempo, no por saltos: si te trabás, seguí contando. Es el acondicionamiento más eficiente que entra en un bolsillo, y a diferencia de los jumping jacks se gradúa con la velocidad del giro en vez de con la cantidad. (Jump Rope)'
  },
  {
    nombre: 'Saltos laterales',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Abductores, Cuádriceps, Gemelos',
    tags: 'Lateral jumps, Side to side jumps',
    descripcion: 'De pie con los pies juntos, saltar lateralmente de un lado a otro sobre una línea o valla baja. Aterrizar suave con las rodillas semiflexionadas. Trabaja agilidad, estabilidad de tobillos y potencia lateral. (Lateral Jumps)'
  },
  {
    nombre: 'Sentadilla con salto',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Cuádriceps, Glúteos, Gemelos',
    tags: 'Jump squat, Squat jump',
    descripcion: 'Realizar una sentadilla profunda y al subir explotar en un salto vertical con los brazos arriba. Aterrizar suave y volver directo a la sentadilla. Trabaja cuádriceps, glúteos y potencia explosiva. (Jump Squat)'
  },
  {
    nombre: 'Tuck jumps',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Cuádriceps, Glúteos, Recto abdominal',
    tags: 'Tuck jumps, Tuck jump',
    descripcion: 'Desde parado, saltá verticalmente llevando las rodillas al pecho en el aire. Aterrizá suave con rodillas semiflexionadas y repetí. Trabaja potencia explosiva de piernas, cuádriceps, core y sistema cardiovascular. (Tuck Jumps)'
  },
  {
    nombre: 'Estocada con salto',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'Jump lunge, Split jump',
    descripcion: 'Desde posición de zancada, saltar y alternar las piernas en el aire, aterrizando en zancada con la pierna contraria adelante. Mantener el torso erguido. Trabaja cuádriceps, glúteos, coordinación y potencia. (Jump Lunge)'
  },
  {
    nombre: 'Estocada-estocada-sentadilla con salto',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Cuádriceps, Glúteos, Gemelos',
    tags: 'Lunge lunge squat jump',
    descripcion: 'Combo explosivo: estocada con salto pierna izquierda, estocada con salto pierna derecha, sentadilla con salto con ambas piernas. Repetir la secuencia sin pausa. Trabaja potencia, coordinación y cardio. (Lunge Lunge Squat Jump)'
  },
  {
    nombre: 'Jumping jacks',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Cuádriceps, Deltoides lateral, Gemelos',
    tags: 'Jumping jacks',
    descripcion: 'De pie con los pies juntos y brazos al costado, saltar abriendo las piernas al ancho de hombros mientras subís los brazos por arriba de la cabeza. Volver a la posición inicial saltando. Ejercicio cardiovascular completo. (Jumping Jacks)'
  },
  {
    nombre: 'Caminata a plancha',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_desplazamiento']],
    musculos: 'Recto abdominal, Deltoides anterior, Isquiotibiales',
    tags: 'Inchworm, Inchworm exercise',
    descripcion: 'De pie, flexionar la cadera y caminar con las manos hacia adelante hasta llegar a posición de plancha. Mantener 2 segundos y caminar con las manos de vuelta hasta pararse. Trabaja core, hombros, flexibilidad de isquiotibiales. (Inchworm)'
  },
  {
    nombre: 'Caminata de granjero',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas'], ['espacio_desplazamiento']],
    musculos: 'Trapecio, Antebrazo, Core, Deltoides',
    tags: "Farmer's walk, Farmer carry",
    descripcion: "Agarrá una kettlebell o mancuerna pesada en cada mano y caminá con pasos controlados manteniendo el torso erguido, hombros atrás y core activado. Trabaja agarre, trapecio, estabilidad de core y resistencia general. Se puede hacer también con un solo peso (suitcase carry) para mayor demanda anti-lateral del core. (Farmer's Walk)"
  },
  {
    nombre: 'Mountain climbers',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Deltoides anterior, Cuádriceps',
    tags: 'Mountain climbers',
    descripcion: 'En posición de plancha alta, llevar una rodilla al pecho alternando piernas rápidamente como si corrieras en el lugar. Mantener la cadera baja y el core activado. Trabaja abdominales, hombros y cardio. (Mountain Climbers)'
  },
  {
    nombre: 'Abs complex',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Oblicuos, Transverso abdominal',
    // La tag era 'HIIT, circuito', que no es el nombre de ningún ejercicio:
    // buscaba "HIIT" en YouTube y devolvía cualquier video de HIIT. Al ser una
    // secuencia armada y no un ejercicio con nombre propio, ningún video la
    // muestra exacta; la búsqueda apunta al circuito de core más parecido.
    // OJO: esta entrada se superpone con 'Complex', que describe casi lo mismo.
    tags: 'Ab circuit hollow body dead bug, Core circuit no rest',
    descripcion: 'Circuito abdominal sin pausa. Variante A: Hollow body (10s) + Dead bug (6 reps) + Elevación de piernas (8 reps). Variante B: crunches + bicicleta + elevación de piernas + plancha (10-15 reps c/u). Trabaja core anterior, oblicuos y estabilización. No es un ejercicio con nombre propio sino una secuencia, así que el video es de referencia. (Ab Circuit)'
  },
  // ── FUNCIONAL / RÍO ────────────────────────────────────────────────────────
  {
    nombre: 'Flexiones',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Pectoral mayor, Deltoides anterior, Tríceps',
    tags: 'Push-up, Push-ups',
    descripcion: 'Cuerpo recto como tabla, manos al ancho de hombros. Bajá el pecho al suelo flexionando los codos a ~45° del torso y empujá hasta extensión. Trabaja pectoral, deltoides anterior y tríceps. Ejercicio base de empuje con peso corporal. (Push-Up)'
  },
  {
    nombre: 'Flexiones explosivas',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Pectoral mayor, Tríceps, Deltoides anterior',
    tags: 'Explosive push-up, Plyometric push-up',
    descripcion: 'Flexión donde al subir empujás con fuerza suficiente para que las manos se despeguen del suelo. Aterrizá suave y repetí. Trabaja potencia de pectoral y tríceps. Podés aplaudir arriba para mayor dificultad. (Explosive Push-Up)'
  },
  {
    nombre: 'Flexiones declinadas',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['banco_regulable', 'cajon']],
    musculos: 'Pectoral mayor (superior), Deltoides anterior, Tríceps',
    descripcion: 'Flexiones con los pies elevados en un banco. El ángulo de declive traslada el trabajo al pectoral superior y deltoides anterior, y es más difícil que la flexión standard. Mantené el core firme y bajá el pecho controlado entre las manos.',
    tags: 'Decline push-up, Decline pushup'
  },
  {
    nombre: 'Flexiones inclinadas',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['banco_regulable', 'cajon']],
    musculos: 'Pectoral mayor (inferior), Tríceps',
    descripcion: 'Flexiones con las manos elevadas en un banco o superficie. El ángulo inclinado traslada el trabajo al pectoral inferior y es más fácil que la flexión standard. Mantené el core firme y bajá el pecho controlado hacia el borde del banco.',
    tags: 'Incline push-up, Incline pushup'
  },
  {
    nombre: 'Dips en paralelas',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['paralelas']],
    musculos: 'Pectoral mayor, Tríceps, Deltoides anterior',
    tags: 'Parallel bar dips, Chest dips',
    descripcion: 'Apoyado en barras paralelas, bajá el cuerpo flexionando los codos con el torso inclinado hacia adelante. Subí empujando. La inclinación enfatiza el pectoral; más erguido trabaja más tríceps. Codos a ~45° del cuerpo. (Parallel Bar Dips)'
  },
  {
    nombre: 'Fondos en anillas',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Pectoral mayor, Tríceps, Deltoides anterior, Core',
    tags: 'Ring dips, Gymnastic ring dips',
    descripcion: 'Colgado de dos anillas a la altura de la cintura, con los brazos extendidos y las anillas pegadas al cuerpo, bajá flexionando los codos hasta que los hombros queden a la altura de los codos. Subí empujando y terminá con las anillas giradas hacia afuera. Al ser inestables, exigen mucho más hombro y core que las paralelas. Para empezar, hacelo con los pies apoyados en el piso o en un cajón, o con una banda. (Ring Dips)'
  },
  {
    nombre: 'Dominadas',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['barra_dominadas']],
    musculos: 'Dorsal ancho, Romboides, Trapecio, Bíceps',
    tags: 'Pull-up, Pull-ups',
    descripcion: 'Colgado de la barra con agarre prono al ancho de hombros, empujá los codos hacia abajo hasta que el mentón supere la barra. Bajá controlado a extensión completa. Trabaja dorsal ancho, romboides, trapecio y bíceps. (Pull-Up)'
  },
  {
    nombre: 'Dominadas australianas',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['barra_dominadas', 'trx', 'paralelas']],
    musculos: 'Dorsal ancho, Romboides, Bíceps',
    tags: 'Australian pull-up, Inverted row',
    descripcion: 'Remo invertido con los pies en el suelo y el cuerpo recto, colgado de una barra baja, de un TRX o de unas paralelas. Tirá el pecho hacia la barra apretando omóplatos. Ajustá el ángulo del cuerpo para mayor o menor dificultad. Trabaja dorsales, romboides y bíceps. (Australian Pull-Up)'
  },
  {
    nombre: 'Dominadas cerradas',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['barra_dominadas']],
    musculos: 'Dorsal ancho, Bíceps, Braquial',
    tags: 'Close grip pull-up, Chin-up',
    descripcion: 'Dominada con agarre supino o neutro cerrado, manos al ancho de hombros o menos. Mayor participación de bíceps y braquial que el agarre abierto. Subí hasta que el mentón supere la barra y bajá controlado. (Close Grip Pull-Up)'
  },
  {
    nombre: 'Dominadas grip neutro',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['barra_dominadas']],
    musculos: 'Dorsal ancho, Bíceps, Romboides',
    tags: 'Neutral grip pull-up',
    descripcion: 'Dominada con palmas enfrentadas (agarre neutro). Posición más natural para el hombro que permite mayor rango de movimiento. Trabaja dorsales y bíceps de forma equilibrada con menor estrés articular. (Neutral Grip Pull-Up)'
  },
  {
    nombre: 'TRX row',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Dorsal ancho, Romboides, Bíceps',
    tags: 'TRX row, TRX inverted row',
    descripcion: 'Colgado de las correas del TRX con el cuerpo inclinado, tirá el pecho hacia las manos llevando los codos atrás. Apretá omóplatos al final. Cuanto más horizontal el cuerpo, más difícil. Trabaja dorsales, romboides y bíceps. (TRX Row)'
  },
  {
    nombre: 'TRX power pull',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Dorsal ancho, Romboides, Oblicuos',
    tags: 'TRX power pull',
    descripcion: 'Colgado del TRX con una mano, cuerpo inclinado. Tirá con un brazo mientras rotás el torso y extendés el brazo libre hacia el techo. Volvé controlado. Trabaja dorsales, romboides, oblicuos y estabilizadores con componente rotacional. (TRX Power Pull)'
  },
  {
    nombre: 'Remo alto en TRX',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Deltoides posterior, Trapecio, Infraespinoso',
    tags: 'TRX high row',
    descripcion: 'Remo en TRX con codos altos a la altura de los hombros, tirando hacia la cara. Similar a un face pull pero con peso corporal. Enfatiza deltoides posterior, trapecio medio y rotadores externos del hombro. (TRX High Row)'
  },
  {
    nombre: 'TRX face pull',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Deltoides posterior, Infraespinoso, Trapecio',
    tags: 'TRX face pull',
    descripcion: 'Con las correas del TRX, tirá hacia la cara abriendo los codos y rotando externamente los hombros al final. Las manos quedan a los lados de la cabeza. Trabaja deltoides posterior, manguito rotador y retractores de escápula. (TRX Face Pull)'
  },
  {
    nombre: 'Muscle-up negativo en barra',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: false,
    equipo: [['barra_dominadas']],
    musculos: 'Dorsal ancho, Pectoral mayor, Tríceps, Bíceps',
    tags: 'Negative muscle-up, Muscle-up negative',
    descripcion: 'Empezá arriba de la barra (saltando o con impulso) y bajá lo más lento posible: primero la fase de dip y luego la fase de dominada. Trabaja la fuerza excéntrica necesaria para progresar hacia el muscle-up completo. (Negative Muscle-Up)'
  },
  {
    nombre: 'Banda pull-apart',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Romboides, Trapecio, Deltoides posterior',
    tags: 'Band pull-apart, Resistance band pull-apart',
    descripcion: 'Con banda tomada frente al pecho con ambas manos, separá las manos estirando la banda hasta que toque el pecho. Apretá omóplatos al final. Trabaja romboides, trapecio medio y deltoides posterior. (Band Pull-Apart)'
  },
  {
    nombre: 'Banda lateral walk',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band', 'bandas'], ['espacio_desplazamiento']],
    musculos: 'Glúteos, Abductores',
    tags: 'Banded lateral walk, Monster walk',
    descripcion: 'Con una mini-band en tobillos o rodillas, caminá lateralmente con pasos cortos manteniendo tensión constante. Rodillas semiflexionadas, torso erguido. Activa glúteo medio, abductores y estabilizadores de cadera. (Banded Lateral Walk)'
  },
  {
    nombre: 'Rotación de hombros',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Deltoides anterior, Deltoides posterior, Infraespinoso',
    tags: 'Shoulder rotation, Arm circles',
    descripcion: 'Círculos amplios con los brazos, progresando de pequeños a grandes, hacia adelante y atrás. Calienta la articulación del hombro activando deltoides, manguito rotador y trapecios. Esencial antes de ejercicios de tren superior. (Shoulder Rotation)'
  },
  {
    nombre: 'Rotación torácica',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Oblicuos, Erector espinal, Transverso abdominal',
    tags: 'Thoracic rotation, T-spine rotation',
    descripcion: 'En cuatro puntos o sentado, con una mano detrás de la cabeza, rotá el torso abriendo el codo hacia el techo. Volvé controlado. Mejora la movilidad torácica sin compensar con la lumbar. Ideal antes de empuje y tracción. (Thoracic Rotation)'
  },
  {
    nombre: 'Cat-cow',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Erector espinal, Recto abdominal, Transverso abdominal',
    tags: 'Cat cow stretch, Cat camel',
    descripcion: 'En 4 apoyos. En la fase "cat" redondeá toda la columna hacia arriba llevando el mentón al pecho. En la fase "cow" dejá caer el abdomen y mirá al frente. Cuello relajado, coordinando con la respiración. Moviliza toda la columna, alivia tensión y prepara la espalda.'
  },
  {
    nombre: 'Hip 90/90 mobility',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Glúteos, Aductores, Hip flexors',
    tags: 'Hip 90/90 mobility, 90/90 hip stretch',
    descripcion: 'Sentado en el suelo con ambas piernas a 90°, rotá las caderas alternando la posición de las piernas de un lado al otro. Mejora la rotación interna y externa de cadera, clave para sentadillas y zancadas. (Hip 90/90 Mobility)'
  },
  {
    nombre: 'Movilidad de cadera',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Glúteos, Aductores, Hip flexors',
    tags: 'Hip mobility, Hip circles',
    descripcion: 'Serie de movimientos para abrir las caderas: círculos, 90/90, estocadas profundas, apertura de mariposa. Mejora el rango de movimiento de cadera y previene lesiones en ejercicios de tren inferior. (Hip Mobility)'
  },
  {
    nombre: 'Movilidad de hombros',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Deltoides anterior, Deltoides posterior, Infraespinoso',
    tags: 'Shoulder mobility, Shoulder dislocates',
    descripcion: 'Secuencia de rotaciones, dislocaciones y círculos de hombro para preparar la articulación. Incluye rotación interna/externa, flexión y extensión activa. Previene lesiones del manguito rotador. (Shoulder Mobility)'
  },
  {
    nombre: 'Activación glúteo con loop band',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band']],
    musculos: 'Glúteos, Abductores',
    tags: 'Banded glute activation, Glute band warmup',
    descripcion: 'Con una mini-band en las rodillas, hacé puentes de glúteo, clamshells o abducción lateral. Activa glúteo medio y mayor antes del entrenamiento de piernas. Mejora la conexión mente-músculo y protege la espalda baja. (Banded Glute Activation)'
  },
  {
    nombre: 'Loop band abducción parada',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band']],
    musculos: 'Glúteos, Abductores',
    tags: 'Standing banded hip abduction',
    descripcion: 'De pie con mini-band en los tobillos, levantá una pierna lateralmente contra la resistencia manteniendo el torso erguido. Activa glúteo medio y estabilizadores de cadera en posición funcional. (Standing Banded Hip Abduction)'
  },
  {
    nombre: 'Puente de glúteo con banda en rodillas',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band']],
    musculos: 'Glúteo mayor, Glúteo medio',
    tags: 'Banded glute bridge, Banded hip bridge with abduction',
    descripcion: 'Boca arriba, pies apoyados, mini-band arriba de las rodillas. Subí la cadera apretando el glúteo y al mismo tiempo empujá las rodillas hacia afuera contra la banda (sin dejar que se cierren). Pausa 1-2s arriba y bajá controlado. La tensión de la banda suma glúteo medio y entrena a las rodillas a no colapsar. (Banded Glute Bridge)'
  },
  {
    nombre: 'Clamshell con banda',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band', 'bandas']],
    musculos: 'Glúteo medio, Rotadores externos de cadera',
    tags: 'Banded clamshell, Clamshell',
    descripcion: 'Acostada de costado, caderas apiladas, rodillas flexionadas ~45° y mini-band arriba de las rodillas, talones juntos. Abrí la rodilla de arriba rotando desde la cadera sin que la pelvis se vaya hacia atrás. Pausa arriba y bajá controlado. Aislamiento de glúteo medio y rotadores externos, ideal con banda corta (poco recorrido). (Banded Clamshell)'
  },
  {
    nombre: 'Perro orinando con banda',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band', 'bandas']],
    musculos: 'Glúteo medio, Glúteo menor',
    tags: 'Banded fire hydrant, Fire hydrant',
    descripcion: 'En cuatro apoyos, mini-band arriba de las rodillas y core firme. Levantá una rodilla hacia el costado manteniendo los 90° de flexión, sin rotar el torso ni hundir la lumbar. Bajá controlado. Trabaja glúteo medio/menor en abducción con rotación, sin carga en la columna. (Banded Fire Hydrant)'
  },
  {
    nombre: 'Abducción sentada con banda',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band', 'bandas']],
    musculos: 'Glúteo medio',
    tags: 'Seated banded hip abduction, Seated band knee press-out',
    descripcion: 'Sentada en el banco o una silla, rodillas a 90° y mini-band arriba de las rodillas. Presioná las rodillas hacia afuera contra la banda y volvé controlada, sin despegar los pies ni inclinar el torso. Ideal con banda corta: aísla el glúteo medio sin demanda de equilibrio ni carga lumbar. Reemplaza la abducción de pie cuando la banda queda muy tensa. (Seated Banded Hip Abduction)'
  },
  {
    nombre: 'Sumo squat pulse con banda',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band', 'bandas']],
    musculos: 'Glúteo medio, Glúteo mayor, Cuádriceps',
    tags: 'Banded sumo squat pulse, Banded squat pulse',
    descripcion: 'Sentadilla sumo a profundidad media con mini-band arriba de las rodillas. Desde ahí hacé pulsos cortos manteniendo tensión constante en la banda, sin dejar que las rodillas colapsen hacia adentro. Trabaja el glúteo medio como estabilizador anti-valgo bajo patrón de sentadilla. Sirve como finalizador metabólico. (Banded Sumo Squat Pulse)'
  },
  {
    nombre: 'Monster walk con banda',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band', 'bandas']],
    musculos: 'Glúteo mayor, Glúteo medio, Flexores de cadera',
    tags: 'Banded monster walk, Forward backward monster walk',
    descripcion: 'Mini-band arriba de las rodillas o en los tobillos, en posición de media sentadilla. Caminá hacia adelante con pasos largos en diagonal (8-10 pasos) y después hacia atrás, sin perder la flexión de rodilla ni erguir el torso. Suma trabajo de glúteo en el plano sagital, distinto a la caminata lateral. (Banded Monster Walk)'
  },
  {
    nombre: 'Patada de glúteo con tobillera',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['tobilleras']],
    musculos: 'Glúteos, Isquiotibiales',
    tags: 'Glute kickback, Ankle weight glute kickback, Donkey kick',
    descripcion: 'En cuatro puntos o apoyada en banco, con tobillera con peso, extendé una pierna hacia atrás y arriba. Apretá glúteos arriba y bajá controlado. Aislamiento de glúteo mayor con resistencia adicional. (Glute Kickback)'
  },
  {
    nombre: 'Ab wheel',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['ab_wheel']],
    musculos: 'Recto abdominal, Oblicuos, Transverso abdominal',
    tags: 'Ab wheel rollout, Ab roller',
    descripcion: 'Arrodillado con la rueda abdominal, rodá hacia adelante extendiendo el cuerpo lo más posible manteniendo el core firme y la espalda sin arquear. Volvé contrayendo abdominales. Trabaja recto abdominal, oblicuos y serrato con intensidad alta. (Ab Wheel Rollout)'
  },
  {
    nombre: 'Ab wheel en diagonal',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['ab_wheel']],
    musculos: 'Oblicuos, Recto abdominal, Transverso abdominal, Serrato',
    tags: 'Oblique ab wheel rollout, V rollout',
    descripcion: 'Igual que el rollout de rodillas, pero en vez de ir derecho al frente rodás en diagonal, hacia afuera de una rodilla, y volvés. Alternás el lado en cada repetición o hacés todas las de un lado y después el otro. Al salirte del eje, el oblicuo del lado contrario tiene que frenar la rotación además de la extensión, que es trabajo que el rollout recto casi no da. Empezá con una diagonal chica: el rango se gana de a poco, y acá la tentación de abrirse de más es grande porque se siente fácil al principio del recorrido. Misma regla que el recto: si la espalda baja se arquea, ya te pasaste. (Oblique Ab Wheel Rollout)'
  },
  {
    nombre: 'Ab wheel de pie',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['ab_wheel']],
    musculos: 'Recto abdominal, Oblicuos, Transverso abdominal, Dorsal ancho, Serrato',
    tags: 'Standing ab wheel rollout, Standing rollout',
    descripcion: 'La progresión final del rollout: arrancás de pie, con la rueda en el piso delante de los pies, y rodás hasta quedar casi estirado para después volver sin apoyar las rodillas. Es bastante más difícil que la versión arrodillado, no un poco: el brazo de palanca es el cuerpo entero y la vuelta no tiene ayuda. No la intentes hasta hacer de rodillas 3x12 con el cuerpo totalmente extendido y sin que la lumbar ceda. La progresión intermedia es hacerlo de pie pero rodando contra una pared, que te corta el recorrido donde vos elijas: empezás con la rueda a medio metro de la pared y la vas alejando. Si en algún momento sentís que la espalda baja toma el control, frená la serie ahí. (Standing Ab Wheel Rollout)'
  },
  {
    nombre: 'Hollow body',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Transverso abdominal, Hip flexors',
    tags: 'Hollow body hold, Hollow hold',
    descripcion: 'Acostado boca arriba, levantá hombros y piernas del suelo con los brazos extendidos junto a las orejas. Mantené la zona lumbar pegada al piso. Posición de tensión total del core anterior. Mantené el tiempo indicado. (Hollow Body Hold)'
  },
  {
    nombre: 'L-sit en paralelas',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['paralelas']],
    musculos: 'Recto abdominal, Hip flexors, Tríceps',
    tags: 'L-sit on parallettes, L-sit',
    descripcion: 'Apoyado en barras paralelas con los brazos extendidos, elevá las piernas rectas hasta paralelas al suelo formando una L. Mantené la posición. Trabaja abdominales, flexores de cadera y tríceps isométrico. (L-Sit on Parallettes)'
  },
  {
    nombre: 'Plancha con elevación alternada',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Transverso abdominal, Oblicuos, Glúteos',
    tags: 'Plank with alternating limb raise, Bird-dog plank',
    descripcion: 'Desde posición de plancha, levantá brazo y pierna opuestos alternando (bird-dog en plancha). Mantené 2s cada lado sin rotar la cadera. Trabaja anti-rotación del core y coordinación neuromuscular. (Plank with Alternating Limb Raise)'
  },
  {
    nombre: 'Plancha en paralelas',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['paralelas']],
    musculos: 'Recto abdominal, Transverso abdominal, Deltoides anterior',
    tags: 'Plank on parallettes',
    descripcion: 'Plancha con las manos apoyadas en barras paralelas. La elevación aumenta el rango y la inestabilidad. Mantené el cuerpo recto activando core y glúteos. Trabaja estabilidad de hombros y core profundo. (Plank on Parallettes)'
  },
  {
    nombre: 'Plancha commando',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Transverso abdominal, Deltoides anterior, Tríceps',
    tags: 'Commando plank, Up down plank, Plank up downs',
    descripcion: 'Desde plancha en codos, subí a plancha en manos un brazo a la vez, y bajá alternando el brazo que inicia. Mantené la cadera estable sin rotar — el error típico es balancear la cadera de lado a lado para ayudarse a subir. Trabaja core antirotación, tríceps y estabilidad de hombros. (Commando Plank)'
  },
  {
    nombre: 'Bear crawl',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_desplazamiento']],
    musculos: 'Deltoides anterior, Cuádriceps, Recto abdominal',
    tags: 'Bear crawl',
    descripcion: 'En cuatro puntos con las rodillas apenas despegadas del suelo, avanzá moviendo mano y pie opuestos simultáneamente. Mantené la espalda plana y la cadera baja. Trabaja core, hombros, cuádriceps y coordinación. (Bear Crawl)'
  },

  // ── CASA — VARIANTES CON EQUIPAMIENTO ──────────────────────────────────────
  // Kettlebell
  {
    nombre: 'Sentadilla goblet',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'goblet squat',
    descripcion: 'Sostené la kettlebell o una mancuerna en vertical contra el pecho, con ambas manos. Pies al ancho de hombros, bajá a sentadilla profunda manteniendo codos entre las rodillas y torso erguido. Empujá talones para subir.'
  },
  {
    nombre: 'Peso muerto rumano con kettlebell',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell']],
    musculos: 'Isquiotibiales, Glúteos, Erector espinal',
    tags: 'Kettlebell Romanian deadlift, KB RDL',
    descripcion: 'De pie con la kettlebell en ambas manos. Incliná el torso hacia adelante con las piernas casi rectas hasta sentir estiramiento en femorales. Volvé con la cadera. Trabaja isquiotibiales y glúteos. (Kettlebell Romanian Deadlift)'
  },
  {
    nombre: 'Peso muerto dividido',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Isquiotibiales, Glúteos, Erector espinal',
    tags: 'Kickstand RDL, B-stance deadlift, Staggered stance RDL, Split stance deadlift',
    descripcion: 'Un pie adelante con la planta completa apoyada y el otro medio paso atrás, apoyado sólo con la punta, al costado del talón de adelante (como el apoyo de una moto). El pie de atrás sólo da equilibrio: lleva más o menos un 20-30% del peso, el resto va sobre la pierna adelantada. Bajá con bisagra de cadera llevando la cola bien atrás, espalda neutra, y la rodilla de atrás se flexiona sola al bajar. Volvé empujando el piso con la pierna de adelante. Es la versión del peso muerto a una pierna SIN la exigencia de equilibrio: te deja cargar bastante más peso y concentrarte en el glúteo e isquiotibial de la pierna de adelante. Hacé todas las reps de un lado antes de cambiar. Si usás dos pesos, cargá la SUMA de los dos: lo que limita es la pierna, y la pierna sostiene los dos. (Kickstand RDL)'
  },
  {
    nombre: 'Squat to press con kettlebell',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell']],
    musculos: 'Cuádriceps, Glúteos, Deltoides anterior',
    tags: 'thruster, sentadilla con press',
    descripcion: 'Sostenés la kettlebell con ambas manos a la altura del pecho (posición goblet). Bajá a sentadilla profunda y al subir empujá la kettlebell hacia arriba en press sobre la cabeza estirando los brazos. Bajá la kettlebell al pecho y repetí. Trabaja piernas, hombros y core en un solo movimiento.'
  },
  {
    nombre: 'Squat to press a una mano con kettlebell',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell']],
    musculos: 'Cuádriceps, Glúteos, Deltoides anterior',
    tags: 'Single arm kettlebell thruster',
    descripcion: 'Kettlebell en una mano a la altura del hombro (rack). Bajá a sentadilla profunda y al subir empujá la kettlebell en press sobre la cabeza con un brazo. Bajá al hombro y repetí. Alterná manos entre series. Genera inestabilidad que activa más el core. (Single Arm Kettlebell Thruster)'
  },
  {
    nombre: 'Peso muerto a una pierna con barra',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    // Entrada aparte y no una opción más de equipo del unilateral común, por
    // las dos razones que ya usa el catálogo: el setup cambia —la barra va en
    // las DOS manos y centrada, así que se pierde la carga desbalanceada que es
    // media gracia del de una mano— y cambia lo que significa el número que se
    // registra, que con mancuerna es el peso de una y acá es el total.
    equipo: [['barra']],
    musculos: 'Isquiotibiales, Glúteos, Erector espinal, Core',
    tags: 'Single leg barbell deadlift, Single leg barbell RDL',
    descripcion: 'De pie sobre una pierna, la barra tomada con las dos manos al ancho de hombros. Llevá la cadera atrás e inclinate bajando la barra pegada a la pierna de apoyo, con la pierna libre estirándose hacia atrás, hasta sentir el estiramiento en el femoral. Volvé con la cadera, no con la espalda. Cargá el TOTAL de la barra, no la mitad: las dos manos mueven el mismo implemento. OJO con el techo real: acá no te limita el femoral sino el equilibrio, así que vas a poder mucho menos que en el peso muerto a dos piernas. Si querés cargar de verdad el unilateral, dejá la punta del pie de atrás apoyada como pata de apoyo (B-stance) y repartí 80/20: deja de ser a una pierna estricta pero te permite el peso que el femoral aguanta. (Single Leg Barbell Deadlift)'
  },
  {
    nombre: 'Peso muerto a una pierna',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Isquiotibiales, Glúteos, Erector espinal',
    tags: 'Single leg deadlift, Single leg RDL',
    descripcion: 'De pie sobre una pierna, kettlebell, mancuerna o disco en la mano contraria. Incliná el torso hacia adelante levantando la pierna libre estirada hacia atrás hasta quedar en T. Volvé controlado. Trabaja femorales, glúteos y equilibrio. (Single Leg Deadlift)'
  },
  {
    nombre: 'Empuje de cadera',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Glúteos, Isquiotibiales',
    tags: 'hip thrust, glute bridge, puente de gluteos',
    descripcion: 'Espalda apoyada en un banco o el piso, peso sobre la cadera. Empujá la cadera hacia arriba apretando glúteos en el tope. Bajá controlado. Excelente activador de glúteo mayor.'
  },
  {
    nombre: 'Hip thrust a una pierna',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    // "Espalda apoyada en banco": hace falta algo a esa altura. Estaba en [],
    // o sea hacible en cualquier lado, y es uno de los ejercicios ancla.
    equipo: [['cajon', 'banco_plano']],
    musculos: 'Glúteos, Isquiotibiales',
    tags: 'Single leg hip thrust, Single leg glute bridge',
    descripcion: 'Espalda apoyada en banco, una pierna extendida en el aire. Empujá la cadera hacia arriba con la pierna de apoyo apretando el glúteo. Bajá controlado. Trabaja glúteo mayor unilateral con énfasis en estabilidad.'
  },
  {
    nombre: 'Abducción con pausa',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Glúteos, Abductores',
    tags: 'Hip abduction with pause',
    descripcion: 'De costado o parada, elevá la pierna hacia afuera y mantené 2-3 segundos en el punto más alto. Bajá controlado. La pausa aumenta la tensión en glúteo medio y menor. (Hip Abduction with Pause)'
  },
  {
    nombre: 'Step up',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['cajon', 'banco_plano']],
    musculos: 'Cuádriceps, Glúteos',
    tags: 'Dumbbell step up, Weighted step up, Box step up, Subida a banco, Subida al cajón, Subida a escalón',
    descripcion: 'Frente a un banco o cajón, subí con una pierna y extendé la cadera arriba. Bajá controlado con la misma pierna. Se puede agregar peso con kettlebell, mancuernas o chaleco. Trabaja cuádriceps, glúteos y equilibrio. (Dumbbell Step-Up)'
  },
  {
    nombre: 'Pistol squat',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Cuádriceps, Glúteos, Core',
    tags: 'Pistol squat, Single leg squat, Assisted pistol squat',
    descripcion: 'De pie sobre una pierna, bajá a sentadilla profunda con la otra pierna extendida al frente sin tocar el piso. Subí controlado sin impulso. Requiere fuerza de cuádriceps, equilibrio, movilidad de tobillo y flexibilidad de cadera. Se puede asistir con TRX o banco para la progresión.'
  },
  {
    nombre: 'Pistol squat asistido con TRX',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Cuádriceps, Glúteos, Core',
    tags: 'TRX assisted pistol squat, Assisted pistol squat, TRX single leg squat',
    descripcion: 'De frente al anclaje, sostené las correas del TRX con ambas manos. Parado sobre una pierna, con la otra extendida al frente, bajá a sentadilla profunda usando las correas para equilibrio y asistencia. Tirá suave de las correas para ayudarte a subir. La asistencia regula la dificultad: cuanto menos te ayudás, más difícil. Ideal como progresión hacia el pistol completo. Hacé todas las reps de un lado antes de cambiar. (TRX Assisted Pistol Squat)'
  },
  {
    nombre: 'Plié squat',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Aductores, Cuádriceps, Glúteos',
    tags: 'Plié squat',
    descripcion: 'Piernas bien abiertas, puntas de pie hacia afuera. Bajá la cadera manteniendo la espalda recta y rodillas en dirección de los pies. Subí apretando glúteos e interno de muslo. Trabaja aductores, cuádriceps y glúteos. (Plié Squat)'
  },
  {
    nombre: 'Plié dips',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Aductores, Cuádriceps, Glúteos',
    tags: 'Plié squat pulses',
    descripcion: 'En posición de plié squat baja, hacé pulsos cortos bajando y subiendo unos centímetros. Mantené la tensión constante en aductores y glúteos durante todo el movimiento. (Plié Squat Pulses)'
  },
  {
    nombre: 'Elevated side leg lifts',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['cajon']],
    musculos: 'Glúteos, Abductores',
    tags: 'Elevated side leg lifts, Side lying leg raise',
    descripcion: 'De costado con la cadera elevada (apoyada en banco o step), elevá la pierna superior hacia arriba. Bajá controlado sin apoyar. Trabaja glúteo medio y abductores con mayor rango de movimiento. (Elevated Side Leg Lifts)'
  },
  {
    nombre: 'Elevated side reaches',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['cajon']],
    musculos: 'Oblicuos, Transverso abdominal, Glúteos',
    tags: 'Elevated side reaches',
    descripcion: 'De costado con la cadera elevada, extendé el brazo superior hacia el piso y volvé a la posición inicial. Trabaja oblicuos, core lateral y estabilizadores de cadera. (Elevated Side Reaches)'
  },
  {
    nombre: 'Narrow to wide squat',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Cuádriceps, Aductores, Glúteos',
    tags: 'Narrow to wide squat',
    descripcion: 'Alterná entre una sentadilla con pies juntos y una sentadilla abierta (sumo) en cada repetición. Saltá o caminá los pies para cambiar de posición. Trabaja cuádriceps, aductores y glúteos. (Narrow to Wide Squat)'
  },
  {
    nombre: 'Split squat pulses',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Cuádriceps, Glúteos',
    tags: 'Split squat pulses',
    descripcion: 'En posición de zancada estática, hacé pulsos cortos bajando y subiendo sin volver arriba del todo. La tensión continua intensifica el trabajo en cuádriceps y glúteos. (Split Squat Pulses)'
  },
  {
    nombre: 'Sumo squat to calf raise',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Aductores, Glúteos, Cuádriceps, Pantorrillas',
    tags: 'Sumo squat to calf raise',
    descripcion: 'Sentadilla sumo y al subir elevá los talones en punta de pie. Bajá los talones y repetí. Trabaja aductores, glúteos, cuádriceps y pantorrillas en un solo movimiento. (Sumo Squat to Calf Raise)'
  },
  {
    nombre: 'Déficit reverse lunge',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['cajon']],
    musculos: 'Glúteos, Cuádriceps, Isquiotibiales',
    tags: 'Deficit reverse lunge',
    descripcion: 'Parada sobre un step o disco, dá un paso largo hacia atrás bajando la rodilla por debajo del nivel de la plataforma. Mayor rango de movimiento que la zancada normal. Trabaja glúteos y cuádriceps. (Deficit Reverse Lunge)'
  },
  {
    nombre: 'Standing weighted hip abduction',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['tobilleras', 'loop_band']],
    musculos: 'Glúteos, Abductores',
    tags: 'Standing weighted hip abduction',
    descripcion: 'De pie con tobillera o banda, elevá la pierna lateralmente manteniéndola recta. Controlá la bajada sin apoyar. Trabaja glúteo medio y estabilizadores de cadera. (Standing Weighted Hip Abduction)'
  },
  {
    nombre: 'Sumo squat to RDL',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Glúteos, Aductores, Isquiotibiales',
    tags: 'Sumo squat to RDL',
    descripcion: 'Sentadilla sumo seguida de un peso muerto rumano al subir: cerrá piernas y bajá el torso con piernas casi rectas. Volvé a posición sumo y repetí. Trabaja glúteos, aductores y femorales. Si usás dos pesos, cargá la SUMA de los dos: lo que limita es la pierna, y la pierna sostiene los dos. (Sumo Squat to RDL)'
  },
  {
    nombre: 'Banded narrow to wide squat',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band', 'bandas']],
    musculos: 'Cuádriceps, Glúteos, Abductores',
    tags: 'Banded narrow to wide squat',
    descripcion: 'Con banda de resistencia en las rodillas, alterná sentadilla cerrada y abierta. La banda agrega resistencia a la abducción, activando más el glúteo medio durante todo el movimiento. (Banded Narrow to Wide Squat)'
  },
  {
    nombre: 'Floor press',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell']],
    musculos: 'Pectoral mayor, Tríceps, Deltoides anterior',
    tags: 'Floor press, Dumbbell floor press',
    descripcion: 'Acostado en el suelo boca arriba, un brazo a la vez. Kettlebell o mancuerna en una mano, codo apoyado en el piso. Empujá hacia arriba extendiendo el brazo y bajá controlado hasta que el codo toque el suelo. Trabaja pectoral, tríceps y estabilizadores de hombro con rango limitado que protege la articulación. (Floor Press)'
  },
  // Kettlebell — Tren superior
  {
    nombre: 'Press militar',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Deltoides anterior, Deltoides lateral, Tríceps',
    tags: 'Overhead press, Military press',
    descripcion: 'De pie, kettlebell en posición de rack (contra el hombro); también sirve una mancuerna o un disco. Empujá hacia arriba hasta extensión completa del brazo. Bajá controlado al hombro. Alterná o hacé bilateral. Trabaja deltoides y tríceps. (Overhead Press)'
  },
  {
    nombre: 'Remo',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Dorsal ancho, Romboides, Bíceps',
    tags: 'Bent over row, Single arm dumbbell row, Dumbbell row',
    descripcion: 'Inclinado con una mano y rodilla apoyadas en el banco (o una mano en la pierna), la otra sostiene la mancuerna o kettlebell. Tirá la pesa hacia la cadera llevando el codo atrás y arriba, apretando el omóplato. Bajá controlado. Trabaja dorsal ancho, romboides y bíceps de forma unilateral, permitiendo corregir asimetrías. (Bent Over Row)'
  },
  {
    nombre: 'Bíceps curl',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Bíceps, Braquial, Antebrazo',
    tags: 'Dumbbell bicep curl, Bicep curl',
    descripcion: 'De pie o sentado, con mancuerna, kettlebell o disco en agarre supino. Flexioná el codo llevando el peso al hombro sin mover el brazo superior ni balancear el torso. Bajá controlado. Bilateral o alternado. Cargá el peso de UNA mancuerna, no la suma: cada bíceps levanta la suya. Con barra es otro ejercicio del catálogo —Bíceps curl con barra— y ahí se carga el total, justamente para que el historial de cada uno siga siendo comparable consigo mismo. Además con mancuerna podés rotar la muñeca al subir para cerrar más la contracción, que con barra recta no se puede. Trabaja bíceps braquial. (Dumbbell Bicep Curl)'
  },
  // Bandas
  {
    nombre: 'Extensión de tríceps con banda',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Tríceps',
    tags: 'Banded overhead tricep extension',
    descripcion: 'Banda anclada arriba o pisada por detrás. Extendé los codos empujando las manos hacia abajo o arriba según el anclaje. Mantené los brazos pegados a la cabeza o al torso. Aislamiento de tríceps. (Banded Overhead Tricep Extension)'
  },
  {
    nombre: 'Rotación de hombros con banda',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Deltoides posterior, Infraespinoso, Trapecio',
    tags: 'Band shoulder dislocates, Band dislocates',
    descripcion: 'Sostenés la banda con ambas manos al frente. Llevala por encima de la cabeza y atrás hasta la zona lumbar, y volvé. Mantené los brazos rectos. Movilidad y calentamiento del manguito rotador.'
  },
  {
    nombre: 'Plancha lateral dinámica',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Oblicuos, Transverso abdominal, Flexores de cadera',
    descripcion: 'En plancha lateral sobre el antebrazo, bajá la cadera hasta tocar el piso y volvé a subir. Arriba, flexioná la rodilla superior y llevá el codo hacia ella haciendo un crunch lateral. Volvé a la posición de plancha y repetí. Se puede hacer con chaleco para mayor intensidad. Trabaja oblicuos, core lateral y estabilidad de cadera.',
    tags: 'side plank hip dip, knee crunch, plancha lateral dinamica, chaleco'
  },
  // Equilibrio + kettlebell
  {
    nombre: 'Bíceps curl en equilibrio',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Bíceps, Braquial, Glúteos',
    tags: 'Single leg balance bicep curl',
    descripcion: 'De pie sobre una pierna, peso en la mano del mismo lado o contrario. Flexioná el codo subiendo la pesa al hombro sin perder el equilibrio. Trabajás bíceps, core y estabilizadores de tobillo y cadera simultáneamente. Alterná la pierna de apoyo entre series. (Single Leg Balance Bicep Curl)'
  },
  {
    nombre: 'Vuelos laterales en equilibrio',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'discos']],
    musculos: 'Deltoides lateral, Trapecio, Glúteos',
    tags: 'Single leg lateral raise, Single leg side raise',
    descripcion: 'Parado sobre una pierna con mancuerna o disco en una mano. Elevá el brazo lateralmente hasta la altura del hombro con el codo levemente flexionado. Bajá controlado. Trabaja deltoides lateral, core y estabilidad de cadera y tobillo. Hacé todas las reps de un lado antes de cambiar. (Single Leg Lateral Raise)'
  },
  // TRX — Piernas
  {
    nombre: 'Sentadilla búlgara con TRX',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'TRX Bulgarian split squat',
    descripcion: 'Pie trasero en el estribo del TRX. Bajá la rodilla trasera hacia el piso manteniendo el torso recto. Empujá para subir. El TRX permite mayor rango de movimiento y desafía la estabilidad. Trabaja cuádriceps, glúteos y equilibrio unilateral. (TRX Bulgarian Split Squat)'
  },
  // TRX — Bíceps
  {
    nombre: 'Bíceps curl en TRX',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['trx']],
    musculos: 'Bíceps, Braquial',
    tags: 'TRX bicep curl',
    descripcion: 'De frente al anclaje del TRX, agarrá las correas con agarre supino y el cuerpo inclinado hacia atrás. Flexioná los codos llevando las manos a la frente, manteniendo los codos altos y fijos. Extendé controlado. Cuanto más horizontal el cuerpo, más difícil. Trabaja bíceps y braquial con peso corporal. (TRX Bicep Curl)'
  },
  // TRX — Tríceps
  {
    nombre: 'Tríceps alto en TRX',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Tríceps, Deltoides anterior',
    tags: 'TRX tricep extension, TRX skull crusher',
    descripcion: 'De espaldas al anclaje del TRX, brazos extendidos sobre la cabeza sosteniendo las correas. Flexioná los codos bajando la cabeza entre las manos, manteniendo los brazos pegados a las orejas. Extendé para volver. Similar a un french press con peso corporal. Cuanto más inclinado, más difícil. (TRX Tricep Extension)'
  },
  {
    nombre: 'Tríceps alto en TRX a un brazo',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Tríceps, Deltoides anterior, Core',
    tags: 'single arm trx triceps, triceps unilateral',
    descripcion: 'Igual que el tríceps alto en TRX pero con un solo brazo. De espaldas al anclaje, una mano en la correa, la otra libre. Flexioná el codo bajando controlado y extendé para volver. Demanda anti-rotación del core y mayor fuerza por brazo. Hacé todas las reps de un lado antes de cambiar.'
  },
  {
    nombre: 'Patada de tríceps con mancuerna',
    // 'fuerza' no es un tipo valido: los unicos son 'funcional' y 'maquina'.
    // Era el unico del catalogo con ese valor, y rompia la UI —en la lista el
    // badge decia "undefined" con color undefined, y en el detalle no se
    // encendia ninguna de las dos opciones—.
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Tríceps (cabeza lateral y medial), Deltoides posterior (estabilizador)',
    tags: 'Dumbbell tricep kickback, Tricep kickback',
    descripcion: 'Inclinado con el torso paralelo al piso, apoyá una mano y rodilla en el banco. Con la otra mano agarrá la mancuerna, brazo pegado al costado y codo a 90°. Extendé el codo llevando la mancuerna hacia atrás hasta que el brazo quede recto. Apretá un segundo arriba y bajá controlado. Mantené el brazo superior quieto — solo se mueve el antebrazo. (Dumbbell Tricep Kickback)'
  },
  // ── COMPOUND / COMBO ─────────────────────────────────────────────────────────
  {
    nombre: 'Renegade row',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Dorsal ancho, Romboides, Core, Deltoides anterior',
    tags: 'renegade row, plank row, remo en plancha',
    descripcion: 'En posición de plancha con una kettlebell o mancuerna en cada mano. Remá con un brazo llevando el codo atrás y arriba, manteniendo la cadera quieta sin rotar. Bajá controlado y repetí con el otro brazo. Trabaja espalda y core anti-rotación simultáneamente. (Renegade Row)'
  },
  {
    nombre: 'Plancha con arrastre',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Core, Oblicuos, Transverso abdominal, Deltoides anterior',
    tags: 'DB plank drag-through, plank drag, plank pull-through',
    descripcion: 'En posición de plancha con una kettlebell o mancuerna al costado. Con la mano contraria, arrastrá el peso por debajo del cuerpo hacia el otro lado. Mantené las caderas estables sin rotar. Alterná lados. Anti-rotación extrema con carga. (DB Plank Drag-Through)'
  },
  {
    nombre: 'Peso muerto sumo con elevación frontal',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Glúteos, Aductores, Isquiotibiales, Deltoides anterior',
    tags: 'sumo deadlift to front raise, sumo deadlift front raise',
    descripcion: 'Con kettlebell, mancuerna o disco, hacé un peso muerto sumo. Al subir, elevá el peso al frente hasta la altura de los hombros con brazos extendidos. Bajá controlado y repetí. Combina cadena posterior + hombros en un solo movimiento. (Sumo Deadlift to Front Raises)'
  },
  {
    nombre: 'French press en puente de glúteos',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Tríceps, Glúteos, Isquiotibiales',
    tags: 'skull crushers to glute bridge, DB skull crushers glute bridge',
    descripcion: 'Acostado boca arriba en posición de puente de glúteos (cadera elevada), hacé french press con mancuerna o kettlebell. Mantené la cadera arriba todo el set. Trabaja tríceps + glúteos e isquiotibiales de forma isométrica. (DB Skull Crushers to Glute Bridge)'
  },
  {
    nombre: 'Toe touch con descenso de piernas',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Oblicuos, Flexores de cadera',
    tags: 'Toe touch leg lower, Toe touch + leg lower',
    descripcion: 'Acostado boca arriba, piernas extendidas verticales. Subí el torso tocando las puntas de los pies (toe touch). Bajá el torso y luego descendé las piernas controladamente hacia el piso sin apoyarlas. Volvé a subir las piernas y repetí. Core anterior dinámico completo. (Toe Touch + Leg Lower)'
  },
  {
    nombre: 'Toe touch con disco',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['discos']],
    musculos: 'Recto abdominal, Oblicuos, Flexores de cadera',
    tags: 'Weighted toe touch, Plate toe touch leg lower',
    descripcion: 'Igual que el toe touch con descenso de piernas pero sosteniendo un disco con ambas manos. Al subir el torso, extendé el disco hacia las puntas de los pies. La carga extra aumenta la demanda del recto abdominal en la fase de crunch. (Weighted Toe Touch + Leg Lower)'
  },
  {
    nombre: 'Zancada cruzada con vuelo lateral',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Glúteo medio, Aductores, Cuádriceps, Deltoides lateral',
    tags: 'curtsy lunge to lateral raise, curtsy lunge lateral raise',
    descripcion: 'Con mancuerna o kettlebell, dá un paso cruzando la pierna por detrás (curtsy lunge) bajando la rodilla. Al subir, elevá los brazos lateralmente hasta la altura de los hombros. Hacé todas las reps de un lado antes de cambiar. Trabaja glúteo medio, aductores y deltoides lateral. Cargá el peso de UNA mancuerna, no la suma: la pierna sostiene las dos, pero cada brazo mueve una sola y es ese movimiento el que limita. (Curtsy Lunge to Lateral Raise)'
  },
  {
    nombre: 'Flexión con toque de hombro',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Pectoral mayor, Tríceps, Deltoides anterior, Core',
    tags: 'push-up to shoulder tap, pushup shoulder tap',
    descripcion: 'Hacé una flexión completa. Arriba, tocá el hombro contrario con una mano manteniendo la cadera estable. Repetí la flexión y tocá el otro hombro. Cada rep = 1 flexión + 1 toque. Combina pecho/tríceps con anti-rotación de core. (Push-up to Shoulder Tap)'
  },
  {
    nombre: 'Crunch oblicuo a una pierna',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Oblicuos, Recto abdominal, Flexores de cadera',
    tags: 'single leg oblique crunch, oblique crunch single leg',
    descripcion: 'Acostado boca arriba, una pierna extendida en el aire y la otra flexionada. Subí el torso rotando el codo hacia la rodilla contraria. Mantené la pierna extendida sin bajarla. Hacé todas las reps de un lado antes de cambiar. Trabajo de oblicuos con demanda extra de flexores de cadera. (Single Leg Oblique Crunch)'
  },
  // ── RECOVERY (post-cirugía, sin Valsalva, cargas livianas) ─────────────────
  {
    nombre: 'Sentadilla corporal',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'Bodyweight squat, Air squat',
    descripcion: 'De pie con pies al ancho de caderas. Bajá como si fueras a sentarte en una silla, flexionando rodillas y caderas. Mantené el pecho erguido y la espalda recta. Respiración normal, sin aguantar aire. Ideal para recuperación sin carga. (Bodyweight Squat)'
  },
  {
    nombre: 'Extensión de cadera en 4 puntos',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Glúteos, Isquiotibiales, Erector espinal',
    tags: 'Quadruped hip extension, Donkey kick',
    descripcion: 'En posición de 4 apoyos (manos y rodillas). Extendé una pierna hacia atrás hasta alinear con el torso, apretando el glúteo al final. Bajá controlado. Core activado todo el tiempo, sin arquear la columna. Trabajá glúteo mayor y estabilidad lumbopélvica. (Quadruped Hip Extension)'
  },
  {
    nombre: 'Estocadas estáticas',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Cuádriceps, Glúteos, Isquiotibiales',
    tags: 'Static lunges, Split squat',
    descripcion: 'Dá un paso al frente y quedate en esa posición. Bajá la rodilla trasera hacia el suelo sin apoyarla y subí. Hacé todas las reps de un lado antes de cambiar. Sin saltos, movimiento controlado. Trabajá cuádriceps, glúteos y estabilidad unilateral. Si usás dos pesos, cargá la SUMA de los dos: lo que limita es la pierna, y la pierna sostiene los dos. (Static Lunges)'
  },
  {
    nombre: 'Calf raises',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Gemelos, Pantorrillas',
    tags: 'Calf raises, Standing calf raise',
    descripcion: 'De pie en el suelo o en el borde de un escalón con las puntas de los pies apoyadas. Subí elevando los talones lo más alto posible y bajá lentamente estirando. Si estás en escalón, ganás más rango. Trabaja gemelos y sóleo. (Calf Raises)'
  },
  {
    nombre: 'Bird-dog',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Transverso abdominal, Erector espinal, Glúteos',
    tags: 'Bird-dog, Quadruped arm leg raise',
    descripcion: 'En 4 apoyos, extendé simultáneamente brazo derecho y pierna izquierda hasta alinear con el torso. Mantené 1-2 segundos y volvé. Alterná. Sin rotación de cadera ni hombros. Control total, core activado. Estabilidad antirotacional y coordinación cruzada. (Bird-Dog)'
  },
  {
    nombre: 'Hip hinge corporal',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Isquiotibiales, Glúteos, Erector espinal',
    tags: 'Bodyweight hip hinge, Good morning',
    descripcion: 'De pie, pies al ancho de caderas. Empujá la cadera hacia atrás manteniendo la espalda recta y rodillas levemente flexionadas. El torso se inclina por la bisagra de cadera, no por la columna. Activa isquiotibiales y glúteos. Patrón base del peso muerto sin carga. (Bodyweight Hip Hinge)'
  },
  {
    nombre: 'Yoga suave',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Erector espinal, Transverso abdominal, Hip flexors',
    tags: 'Gentle yoga, Restorative yoga',
    descripcion: 'Secuencia de posturas suaves sin inversiones ni presión abdominal intensa: postura del niño, gato-vaca, paloma, torsión suave sentada, savasana. Respiración profunda y consciente. Ideal para días de recuperación y movilidad. (Gentle Yoga)'
  },
  {
    nombre: 'Plancha toque de hombro',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Transverso abdominal, Oblicuos, Deltoides anterior',
    tags: 'Plank shoulder tap, Shoulder tap plank',
    descripcion: 'En plancha sobre manos (no antebrazos), pies un poco más separados que hombros. Tocá el hombro contrario con una mano alternando lados sin que la cadera rote. Core antirotacional en acción. Respiración continua, sin contener aire. (Plank Shoulder Tap)'
  },
  {
    nombre: 'Press militar suave con kettlebell',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell']],
    musculos: 'Deltoides anterior, Deltoides lateral, Tríceps',
    tags: 'Light kettlebell overhead press',
    descripcion: 'Press militar con kettlebell liviana, sentada o de pie. Sin apnea, sin aguantar aire. Ideal con el 40-50% de tu peso habitual. Empujá controlado hacia arriba y bajá al rack del hombro. Estímulo de deltoides sin generar presión intracraneal. (Light Kettlebell Overhead Press)'
  },
  {
    nombre: 'Bíceps curl suave',
    grupo: 'Brazos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Bíceps, Braquial, Antebrazo',
    tags: 'Light bicep curl, Recovery bicep curl',
    descripcion: 'De pie o sentada, kettlebell liviana en cada mano —o mancuernas, o un disco— bilateral o alternando. Flexioná el codo con control total en la bajada. Respiración continua. Cargas del 40-50% de lo habitual para mantener estímulo sin fatiga excesiva. (Light Bicep Curl)'
  },
  {
    nombre: 'Face pull con banda',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Deltoides posterior, Infraespinoso, Trapecio',
    tags: 'Band face pull, Resistance band face pull',
    descripcion: 'Ancla una banda elástica a la altura de los ojos. Tirá la banda hacia tu cara abriendo los codos y rotando externamente los hombros. Trabaja postura, deltoides posterior y manguito rotador. Excelente para compensar horas sentada y mejorar postura.'
  },
  // ── COMBO / BEN BRUNO STYLE ───────────────────────────────────────────────
  {
    nombre: 'Sentadilla goblet con press',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Cuádriceps, Glúteos, Deltoides anterior, Tríceps',
    tags: 'Goblet squat to press, Squat to press',
    descripcion: 'Con kettlebell o mancuerna en posición goblet, bajá a sentadilla profunda. Al subir, empujá la kettlebell sobre la cabeza en press. Bajá la pesa al pecho y repetí. Combina tren inferior con empuje de hombros en un solo movimiento fluido. (Goblet Squat to Press)'
  },
  {
    nombre: 'Zancada reversa con press a un brazo',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Cuádriceps, Glúteos, Deltoides anterior, Core',
    tags: 'Reverse lunge to single arm press',
    descripcion: 'Con kettlebell o mancuerna en una mano en posición de rack, dá un paso atrás a zancada reversa. Al subir, empujá el peso sobre la cabeza. Trabajás piernas, hombros y core anti-lateral en un solo movimiento. Hacé todas las reps de un lado antes de cambiar. (Reverse Lunge to Single Arm Press)'
  },
  {
    nombre: 'Peso muerto a una pierna con remo',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Isquiotibiales, Glúteos, Dorsal ancho, Romboides',
    tags: 'Single leg deadlift to row',
    descripcion: 'Peso muerto a una pierna con kettlebell o mancuerna. En la posición baja (torso paralelo al piso), hacé un remo tirando el codo hacia atrás. Bajá el peso, volvé a parado y repetí. Combina cadena posterior con tracción de espalda. (Single Leg Deadlift to Row)'
  },
  {
    nombre: 'Peso muerto rumano con remo',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    // Las dos mitades son movimientos de barra: el rumano y el remo inclinado.
    equipo: [['kettlebell', 'mancuernas', 'barra']],
    musculos: 'Isquiotibiales, Glúteos, Dorsal ancho, Romboides',
    tags: 'Romanian deadlift to row, RDL to row',
    descripcion: 'Peso muerto rumano bilateral, con dos mancuernas, dos kettlebells o una barra. De pie con el peso a la altura de los muslos, llevá la cadera atrás y bajá hasta media canilla con la espalda recta y las rodillas apenas flexionadas. Abajo, con el torso casi paralelo al piso, hacé un remo tirando los codos hacia atrás, estirá de nuevo los brazos y recién entonces volvé a parado apretando los glúteos. Cadena posterior + espalda en un combo eficiente. Con mancuernas o kettlebells las manos cuelgan libres a los costados de las piernas y el remo llega más atrás; con barra el peso roza los muslos en la bajada y el remo termina cuando la barra toca el abdomen, así que el recorrido de espalda es más corto. Cargá el peso de UNA mancuerna o kettlebell cuando usás dos, no la suma: cada brazo mueve una sola y es el remo el que limita. Con barra cargá el total, porque los dos brazos mueven el mismo implemento. (Romanian Deadlift to Row)'
  },
  {
    nombre: 'Zancada reversa con remo',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Cuádriceps, Glúteos, Dorsal ancho, Romboides',
    tags: 'Reverse lunge to row, Lunge to row',
    descripcion: 'Con mancuerna o kettlebell en una mano, dá un paso atrás a zancada reversa. En la posición baja, incliná el torso levemente y hacé un remo tirando el codo hacia atrás. Subí a posición parada y repetí. Combina piernas con tracción de espalda en un patrón unilateral. (Reverse Lunge to Row)'
  },
  {
    nombre: 'Zancada reversa con curl martillo',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Cuádriceps, Glúteos, Bíceps, Braquial',
    tags: 'Reverse lunge to hammer curl',
    descripcion: 'Con mancuernas en agarre neutro, dá un paso atrás a zancada reversa. Al subir, hacé un curl martillo bilateral. Combina piernas con bíceps/braquial sin pausa entre movimientos. Cargá el peso de UNA mancuerna, no la suma: la pierna sostiene las dos, pero cada bíceps levanta una sola y es el curl el que te limita, así que es el peso a progresar. (Reverse Lunge to Hammer Curl)'
  },
  {
    nombre: 'Sentadilla con remo en TRX',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Cuádriceps, Glúteos, Dorsal ancho, Romboides',
    tags: 'TRX squat to row',
    descripcion: 'Sujetando las correas del TRX, inclinado hacia atrás, bajá a sentadilla. Al subir, tirá las correas en remo llevando los codos atrás. Combina sentadilla con tracción de espalda usando peso corporal. (TRX Squat to Row)'
  },
  {
    nombre: 'Sentadilla con press Pallof',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas', 'polea']],
    musculos: 'Cuádriceps, Glúteos, Oblicuos, Transverso abdominal',
    tags: 'Squat to Pallof press',
    descripcion: 'Con banda anclada al costado, o una polea a la altura del pecho, sujetá con ambas manos. Bajá a sentadilla y al subir extendé los brazos al frente resistiendo la rotación. Combina sentadilla con anti-rotación de core. (Squat to Pallof Press)'
  },
  {
    nombre: 'Step-up con rodilla al pecho',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['cajon', 'banco_plano']],
    musculos: 'Cuádriceps, Glúteos, Flexores de cadera, Core',
    tags: 'Step-up to knee drive, Subida a banco con rodilla al pecho, Subida al cajón con rodilla',
    descripcion: 'Subí al step o banco con una pierna y al pararte llevá la rodilla contraria al pecho con explosividad. Bajá controlado y repetí. Se puede hacer con chaleco o mancuernas. Trabaja cuádriceps, glúteos, equilibrio y core. (Step-Up to Knee Drive)'
  },
  {
    nombre: 'Zancada con rotación',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos', 'balon_medicinal']],
    musculos: 'Cuádriceps, Glúteos, Oblicuos, Core',
    tags: 'Lunge with rotation, Lunge twist',
    descripcion: 'Con disco, kettlebell, mancuerna o balón medicinal al frente del pecho, dá un paso al frente a zancada. En la posición baja, rotá el torso hacia el lado de la pierna adelantada. Volvé al centro, subí y alterná. Combina piernas con movilidad torácica y core rotacional. (Lunge with Rotation)'
  },
  {
    nombre: 'Zancada reversa con chop diagonal',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos', 'balon_medicinal']],
    musculos: 'Cuádriceps, Glúteos, Oblicuos, Deltoides anterior',
    tags: 'Reverse lunge woodchopper, Lunge to woodchop, Reverse lunge diagonal chop',
    descripcion: 'Con disco, kettlebell, mancuerna o balón medicinal, dá un paso atrás a zancada reversa mientras bajás el peso en diagonal hacia la cadera de la pierna que queda ADELANTE, la de apoyo. Al subir, cuando adelantás la pierna que estaba atrás, llevá el peso en diagonal cruzando el cuerpo hasta arriba del lado de esa pierna. Ejemplo: retrocedés con la derecha, el peso baja hacia la cadera izquierda, y sube por encima del hombro derecho cuando la derecha vuelve adelante. Rotá desde la cadera y el tronco, no sólo con los brazos. Combina piernas, core rotacional y hombros. (Reverse Lunge Woodchopper)'
  },
  {
    nombre: 'Clean con press a un brazo',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Deltoides anterior, Trapecio, Cuádriceps, Glúteos',
    tags: 'Single arm clean and press, KB clean and press',
    descripcion: 'Con kettlebell o mancuerna entre las piernas, hacé un swing parcial y limpiá la pesa al hombro (clean). Desde ahí, empujá en press sobre la cabeza. Bajá al hombro, luego al piso y repetí. Movimiento explosivo de cuerpo completo. (Single Arm Clean and Press)'
  },
  {
    nombre: 'Swing con kettlebell',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell']],
    musculos: 'Glúteos, Isquiotibiales, Erector espinal, Core',
    tags: 'Kettlebell swing, Russian kettlebell swing',
    descripcion: 'Pies al ancho de hombros, kettlebell en el piso un poco adelante. Hacé una bisagra de cadera (cadera hacia atrás, espalda neutra, pecho alto) y llevá la pesa entre las piernas. Extendé la cadera de forma explosiva para proyectarla hasta la altura del pecho, con los brazos relajados. No es una sentadilla ni un movimiento de brazos: el impulso sale de la cadera. Apretá glúteo arriba y dejá que la pesa vuelva sola entre las piernas. (Kettlebell Swing)'
  },
  {
    nombre: 'Swing a sentadilla goblet',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Glúteos, Isquiotibiales, Cuádriceps, Core',
    tags: 'Swing to goblet squat',
    descripcion: 'Hacé un swing con kettlebell o mancuerna y al subir atrapá la pesa en posición goblet al pecho. Inmediatamente bajá a sentadilla goblet profunda. Subí, soltá a swing y repetí. Combina potencia explosiva con fuerza de piernas. (Swing to Goblet Squat)'
  },
  {
    nombre: 'Thruster con kettlebell',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell']],
    musculos: 'Cuádriceps, Glúteos, Deltoides anterior, Tríceps',
    tags: 'Kettlebell thruster, KB thruster',
    descripcion: 'Con kettlebell en posición de rack al hombro, bajá a sentadilla profunda. Al subir explosivamente, usá el impulso para empujar la kettlebell sobre la cabeza en press. Bajá al hombro y repetí. Movimiento compuesto de cuerpo completo. (Kettlebell Thruster)'
  },
  {
    nombre: 'Hollow body con press de pecho',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos']],
    musculos: 'Recto abdominal, Pectoral mayor, Tríceps',
    tags: 'Hollow body chest press, Hollow body floor press',
    descripcion: 'En posición de hollow body (hombros y piernas elevados del piso), hacé press de pecho con mancuernas, kettlebells o un disco. Mantené la posición de hollow durante todas las reps. Combina core anterior isométrico con empuje de pecho. (Hollow Body Chest Press)'
  },
  {
    nombre: 'Levantamiento turco',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Core, Deltoides anterior, Glúteos, Cuádriceps',
    tags: 'Turkish get-up, TGU',
    descripcion: 'Acostado boca arriba con kettlebell o mancuerna en una mano extendida al techo. Levantate paso a paso: codo, mano, puente, rodilla, parado, manteniendo el peso arriba todo el tiempo. Bajá invirtiendo los pasos. Trabaja estabilidad, movilidad y fuerza de todo el cuerpo. (Turkish Get-Up)'
  },
  // ── CARRIES ────────────────────────────────────────────────────────────────
  {
    nombre: 'Caminata de maleta',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas'], ['espacio_desplazamiento']],
    musculos: 'Oblicuos, Trapecio, Antebrazo, Core',
    tags: 'Suitcase carry, Single arm farmer carry',
    descripcion: 'Agarrá una kettlebell o mancuerna pesada en una sola mano y caminá con pasos controlados manteniendo el torso erguido sin inclinarte hacia el peso. Trabaja oblicuos anti-laterales, agarre y estabilidad de core. Alterná de mano entre sets. (Suitcase Carry)'
  },
  {
    nombre: 'Caminata con brazo arriba',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas'], ['espacio_desplazamiento']],
    musculos: 'Deltoides anterior, Trapecio, Core, Oblicuos',
    tags: 'Overhead carry, Waiter carry',
    descripcion: 'Sosteniendo una kettlebell o mancuerna con un brazo completamente extendido sobre la cabeza, caminá con pasos controlados. Mantené el bíceps junto a la oreja y el core activado. Trabaja estabilidad de hombro, core anti-lateral y control postural. (Overhead Carry)'
  },
  // ── HIIT ADICIONAL ─────────────────────────────────────────────────────────
  {
    nombre: 'Step-up rápidos alternados',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['cajon', 'banco_plano']],
    musculos: 'Cuádriceps, Glúteos, Gemelos',
    tags: 'Fast step ups, Alternating step ups, Box step up cardio, Subida a banco rápida, Subida frontal a banco, Subida al cajón rápida',
    descripcion: 'Frente a un step o banco bajo, subí y bajá alternando piernas a máxima velocidad manteniendo el torso erguido. Movimiento rápido y explosivo, a ritmo de cardio y no de fuerza. Trabaja cuádriceps, glúteos y sistema cardiovascular. (Fast Step-Ups)'
  },
  {
    nombre: 'Lateral step overs',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['cajon', 'banco_plano']],
    musculos: 'Abductores, Cuádriceps, Glúteos',
    tags: 'Lateral box step over, Lateral step up and over, Subida lateral a banco, Subida lateral al cajón',
    descripcion: 'De costado a un step o banco bajo, subí lateralmente pasando al otro lado y repetí en dirección contraria. Pasás los dos pies al otro lado, no subís y bajás del mismo lado. Movimiento continuo y rápido. Trabaja abductores, agilidad lateral y coordinación. (Lateral Box Step Over)'
  },
  {
    nombre: 'Patinadores',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Glúteos, Abductores, Cuádriceps',
    tags: 'Skaters, Skater jumps',
    descripcion: 'Saltá lateralmente de una pierna a la otra como un patinador de velocidad, llevando la pierna libre cruzada detrás. Tocá el piso con la mano contraria si podés. Trabaja glúteo medio, potencia lateral y equilibrio dinámico. (Skater Jumps)'
  },
  {
    nombre: 'Rodillas altas',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Cuádriceps, Flexores de cadera, Core',
    tags: 'High knees, Running in place',
    descripcion: 'Corré en el lugar llevando las rodillas al pecho lo más alto posible con cada paso. Brazos acompañan el movimiento. Ritmo rápido y explosivo. Trabaja cuádriceps, flexores de cadera y sistema cardiovascular. (High Knees)'
  },
  {
    nombre: 'Talones a la cola',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Isquiotibiales, Gemelos, Flexores de cadera, Core',
    tags: 'Butt kicks, Heel kicks',
    descripcion: 'En el lugar, llevá los talones hacia los glúteos alternando las piernas a ritmo rápido. Mantené el torso erguido y las rodillas apuntando al piso (no hacia adelante). Los brazos acompañan como al correr. Siempre hay un pie en el piso, así que no hay salto ni aterrizaje con las dos piernas. Trabaja isquiotibiales y sistema cardiovascular. (Butt Kicks)'
  },
  {
    nombre: 'Boxeo de sombra',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Deltoides, Core, Oblicuos, Gemelos',
    tags: 'Shadow boxing, Boxing drills',
    descripcion: 'De pie en guardia, pies al ancho de hombros y rodillas levemente flexionadas. Tirá directos y cruzados a ritmo sostenido, rotando la cadera y el pie trasero con cada golpe, mentón bajo y codos recogidos al volver. Sin peso o con mancuernas livianas de 1-3 kg (no más: frenar un golpe con peso castiga codo y hombro). Cero impacto y silencioso. Trabaja hombros, core rotacional y sistema cardiovascular. (Shadow Boxing)'
  },
  {
    nombre: 'Escaladores cruzados',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Recto abdominal, Oblicuos, Deltoides anterior',
    tags: 'Cross-body mountain climbers, Cross mountain climbers',
    descripcion: 'En posición de plancha alta, llevá la rodilla hacia el codo contrario alternando piernas a ritmo rápido. La rotación cruzada activa más los oblicuos que los mountain climbers tradicionales. (Cross-Body Mountain Climbers)'
  },
  {
    nombre: 'Plancha con saltos',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['espacio_salto']],
    musculos: 'Recto abdominal, Deltoides anterior, Cuádriceps',
    tags: 'Plank jacks, Plank jumping jacks',
    descripcion: 'En posición de plancha alta, saltá abriendo y cerrando las piernas como jumping jacks manteniendo las manos fijas. Core activado, cadera estable. Combina trabajo de core con cardio intenso. (Plank Jacks)'
  },
  {
    nombre: 'Sit-through',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Oblicuos, Tríceps, Deltoides, Recto abdominal',
    tags: 'Sit through, Sit through drill, Ground flow sit through',
    descripcion: 'Desde cuadrupedia con las rodillas apenas despegadas del piso, pasá una pierna por debajo del cuerpo mientras rotás el tronco y levantás la mano contraria. Volvé a la posición y alterná. El error típico es dejar caer la cadera (lumbar en extensión) o cargar todo el peso sobre la muñeca extendida. Cero impacto y silencioso. Trabaja rotación en el piso, oblicuos y coordinación bajo fatiga. (Sit Through)'
  },
  {
    nombre: 'Sentadilla cosaca',
    // Estaba como 'HIIT', pero es una sentadilla lenta y cargada en el plano
    // frontal, no acondicionamiento: sus músculos son aductores y glúteo mayor,
    // y en las rutinas reales aparece siempre en circuitos de piernas.
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Aductores, Glúteo mayor, Cuádriceps, Isquiotibiales',
    tags: 'Cossack squat, Cossack squat exercise',
    descripcion: 'Piernas bien abiertas. Bajá sobre una pierna flexionándola mientras la otra queda extendida con el pie apoyado en el talón o la punta. Pecho alto, subí y alterná. El error típico es que la rodilla se vaya hacia adentro o que se levante el talón de la pierna flexionada. Bajo fatiga limitá la profundidad a lo que la rodilla tolere sin dolor. Cero impacto. Trabaja plano frontal, aductores y movilidad de cadera. (Cossack Squat)'
  },
  {
    nombre: 'Curl de isquios con TRX',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Isquiotibiales, Glúteos, Core',
    tags: 'TRX hamstring curl, Suspension hamstring curl',
    descripcion: 'Acostado boca arriba con los talones en los estribos del TRX y las piernas estiradas. Subí la cadera hasta alinear hombros, cadera y rodillas, y desde ahí flexioná las rodillas llevando los talones hacia los glúteos. Volvé estirando con control sin dejar caer la cadera. A diferencia del peso muerto y del hip thrust, que trabajan el isquiotibial desde la cadera, acá lo trabaja desde la RODILLA, que es su otra función. El error típico es que la cadera se hunda al estirar las piernas: si pasa, cortá la serie. (TRX Hamstring Curl)'
  },
  {
    nombre: 'Curl de isquios con TRX a una pierna',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['trx']],
    musculos: 'Isquiotibiales, Glúteos, Core',
    tags: 'Single leg TRX hamstring curl, One leg hamstring curl',
    descripcion: 'Igual que el curl de isquios con TRX pero con un solo talón en el estribo; la otra pierna queda flexionada en el aire, sin apoyarse. Duplica la carga sobre el isquiotibial de trabajo y suma demanda anti-rotación, porque la pelvis tiende a caer del lado libre. Hacé todas las reps de un lado antes de cambiar. Progresión directa de la versión bilateral: pasá a esta recién cuando mantengas la cadera alta y pareja en las dos series. (Single Leg TRX Hamstring Curl)'
  },
  {
    nombre: 'Curl de isquios deslizante',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: false,
    equipo: [['sliders']],
    musculos: 'Isquiotibiales, Glúteos, Core',
    tags: 'Towel hamstring curl, Hamstring slider curl, Sliding leg curl',
    descripcion: 'Acostado boca arriba con los talones apoyados sobre una toalla o un disco, en piso liso. Subí la cadera y desde ahí deslizá los talones hacia los glúteos flexionando las rodillas; volvé estirando LENTO, resistiendo el deslizamiento, que es donde está el estímulo. La cadera no toca el piso hasta terminar la serie. Misma función que la versión en TRX — flexión de rodilla — pero sin necesitar las correas. El error típico es apurar la fase de estirada y dejar que las piernas se vayan solas. (Towel Hamstring Curl)'
  },
  {
    nombre: 'Estocada reversa con rodilla arriba',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Cuádriceps, Glúteo mayor, Glúteo medio, Flexores de cadera',
    tags: 'Reverse lunge to knee drive, Reverse lunge knee drive',
    descripcion: 'Dá un paso atrás hasta una estocada, empujá el piso y llevá la rodilla de atrás hacia el pecho estirándote sobre la pierna de apoyo. Alterná, o completá todas las reps de una pierna antes de cambiar. El error típico es dejar caer el torso adelante o colapsar la rodilla de apoyo hacia adentro. Siempre hay un pie en el piso, así que el impacto es bajo y silencioso. Trabaja pierna unilateral, equilibrio y desaceleración. (Reverse Lunge to Knee Drive)'
  },
  {
    nombre: 'Peso muerto a una pierna con rodilla arriba',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Glúteo mayor, Isquiotibiales, Core, Cuádriceps',
    tags: 'Single leg RDL to knee drive, Single leg deadlift to knee drive',
    descripcion: 'Kettlebell o mancuerna en la mano contraria a la pierna de apoyo. Hacé la bisagra a una pierna y volvé explosivo, subiendo la rodilla libre hasta la altura de la cadera en el mismo movimiento. El pie de apoyo nunca despega. El error típico es redondear la lumbar para bajar más: cortá donde la espalda sigue neutra. Trabaja cadena posterior, potencia de cadera y equilibrio sin impacto. (Single Leg RDL to Knee Drive)'
  },
  {
    nombre: 'Marcha en puente de glúteos con banda',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band']],
    musculos: 'Glúteo mayor, Glúteo medio, Isquiotibiales, Core',
    tags: 'Glute bridge march, Banded glute bridge march',
    descripcion: 'Boca arriba con mini-band arriba de las rodillas, subí la cadera a puente y desde ahí alterná levantando un pie y después el otro, sin que la pelvis rote ni caiga. El error típico es compensar con la lumbar para mantener la cadera alta. Cero impacto y silencioso. Costo cardiovascular moderado: sirve para sumar volumen de glúteo o como recuperación activa dentro del circuito. Trabaja glúteo en isometría con estabilidad pélvica. (Glute Bridge March)'
  },
  {
    nombre: 'Patada de glúteo a perro orinando con banda',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['loop_band']],
    musculos: 'Glúteo mayor, Glúteo medio, Core',
    tags: 'Banded donkey kick to fire hydrant, Donkey kick fire hydrant combo',
    descripcion: 'En cuadrupedia con mini-band arriba de las rodillas, hacé una patada hacia atrás extendiendo la cadera y, sin apoyar la rodilla, abrí la pierna hacia el costado manteniendo los 90°. Esa es una repetición. Mantené el ritmo en una pierna hasta terminar y recién cambiá. No rotes el torso ni hundas la lumbar. Cero impacto y silencioso. Combo de extensión y abducción de cadera con tensión constante. (Banded Donkey Kick to Fire Hydrant)'
  },
  {
    nombre: 'Leñador con banda',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Oblicuos, Serrato anterior, Glúteos, Dorsal ancho',
    tags: 'Band woodchop, Banded wood chop, Resistance band woodchopper',
    descripcion: 'Banda larga anclada alta. Desde media sentadilla, tirá en diagonal hacia la cadera opuesta pivotando el pie de atrás y rotando desde la cadera y el tronco, con los brazos casi rectos. El error típico es girar sólo con los brazos o sobre-rotar la lumbar. Cero impacto. Trabaja rotación dinámica y anti-rotación de core. (Band Woodchop)'
  },
  {
    nombre: 'Burpee sin salto',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [],
    musculos: 'Cuádriceps, Glúteos, Deltoides anterior, Core',
    tags: 'Step-back burpee, Burpee no jump, Walkout burpee',
    descripcion: 'Versión del burpee sin salto ni flexión: agachate, apoyá las manos, llevá un pie atrás y después el otro hasta plancha, volvé con un pie y después el otro, y parate. Pierde algo de intensidad pero mantiene la técnica cuando ya estás fatigado — en el burpee clásico la cadera cae al entrar a plancha y el salto final aterriza con las dos piernas. Bajo impacto y silencioso. Trabaja cuerpo completo y cardio. (Step-Back Burpee)'
  },
  {
    nombre: 'High pull con kettlebell',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell']],
    musculos: 'Glúteo mayor, Isquiotibiales, Deltoides posterior, Trapecio',
    tags: 'Kettlebell high pull, KB high pull',
    descripcion: 'Bisagra explosiva con agarre de un brazo: empujá la cadera adelante y dejá que el codo suba por encima de la mano hasta la altura del hombro, NO más arriba. El error típico es tirar con el brazo y el trapecio en vez de con la cadera, o pasar el codo por encima del hombro (riesgo de pinzamiento, el problema del remo alto angosto). Usá una carga que dejes de mover con la cadera antes de que la lumbar flexione. Trabaja potencia de cadera con tracción. (Kettlebell High Pull)'
  },
  // ── PIERNAS ADICIONAL ──────────────────────────────────────────────────────
  {
    nombre: 'Elevación de talones a una pierna',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [],
    musculos: 'Gemelos, Pantorrillas',
    tags: 'Single leg calf raise',
    descripcion: 'De pie sobre una pierna (la otra flexionada), elevá el talón lo más alto posible y bajá controlado. Mayor demanda de fuerza y equilibrio que la versión bilateral. Trabaja gemelos y sóleo unilateralmente. (Single Leg Calf Raise)'
  },
  {
    nombre: 'Arranque con mancuerna',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas']],
    musculos: 'Deltoides anterior, Trapecio, Cuádriceps, Glúteos, Core',
    tags: 'Dumbbell kettlebell snatch, Single arm snatch, Dumbbell snatch',
    descripcion: 'Con mancuerna o kettlebell entre las piernas, hacé un tirón explosivo desde el piso hasta sobre la cabeza en un solo movimiento fluido. Usá la extensión de cadera para generar impulso. Movimiento olímpico simplificado que trabaja potencia de cuerpo completo. (Dumbbell Snatch)'
  },

  // ── GLÚTEO EN POSICIÓN ALARGADA Y EXTENSIÓN CARGADA ────────────────────────
  // Agregados tras medir la composición del trabajo de glúteo de Nat: 48% de
  // abducción (el doble de lo recomendado) y 0% en posición alargada. Con
  // kettlebell de 12 kg como carga máxima, el estímulo tiene que venir del
  // rango, el tempo y el apoyo unilateral, no del peso.
  {
    nombre: 'Pull-through con banda',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Glúteo mayor, Isquiotibiales, Erector espinal',
    tags: 'Banded pull through, Band pull-through',
    descripcion: 'Anclá la banda baja detrás tuyo, pasala entre las piernas y agarrala con las dos manos. Alejate hasta sentir tensión abajo. Llevá la cadera atrás con las tibias casi verticales y el torso inclinado, y volvé extendiendo la cadera hasta quedar parada, apretando el glúteo. Es el único que carga MÁS cuanto más arriba, al revés que el peso muerto: ahí está su aporte. Los brazos son sólo cables, no tiran. Los errores: flexionar las rodillas y convertirlo en sentadilla, tirar con los brazos, y terminar arqueando la zona lumbar en vez de apretar el glúteo. (Banded Pull Through)'
  },
  {
    nombre: 'Sentadilla dividida con pie delantero elevado',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['cajon'], ['mancuernas', 'kettlebell', 'discos', 'chaleco']],
    musculos: 'Glúteo mayor, Cuádriceps, Isquiotibiales',
    tags: 'Front foot elevated split squat, FFE split squat',
    descripcion: 'Pie delantero sobre un step de 5 a 10 cm, pie trasero en el piso bastante atrás. Con el torso inclinado hacia adelante desde la cadera, bajá hasta que la pierna delantera quede en flexión profunda y subí empujando con ella. La elevación aumenta el estiramiento del glúteo, y como el pie trasero está apoyado exige menos equilibrio que la búlgara: eso permite llegar a la fatiga con el glúteo y no con el equilibrio, que es clave cuando la carga es chica. Los errores: elevar demasiado el pie (más altura lleva el trabajo a la rodilla), quedarse con el torso erguido (lo vuelve de cuádriceps) y dar un paso corto. Si usás dos pesos, cargá la SUMA de los dos: lo que limita es la pierna, y la pierna sostiene los dos. (Front Foot Elevated Split Squat)'
  },
  {
    nombre: 'Zancada reversa deslizante',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['sliders'], ['mancuernas', 'kettlebell', 'chaleco']],
    musculos: 'Glúteo mayor, Cuádriceps, Isquiotibiales',
    tags: 'Slider reverse lunge, Sliding reverse lunge',
    descripcion: 'Con un slider bajo el pie de atrás, deslizalo hacia atrás en 3 segundos mientras bajás, con el torso inclinado 20 a 30 grados desde la cadera. Subí empujando SÓLO con la pierna delantera, sin impulsarte con la de atrás. El slider hace que el pie trasero apenas controle y que la delantera cargue casi todo, en flexión profunda de cadera. Los errores: rodilla delantera que se va hacia adentro, talón delantero que se levanta (el paso es corto), torso vertical y dejar que el slider se escape rápido. Si es nueva, empezá con rango corto. Si usás dos pesos, cargá la SUMA de los dos: lo que limita es la pierna, y la pierna sostiene los dos. (Slider Reverse Lunge)'
  },
  {
    nombre: 'Step-up alto con inclinación',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['cajon', 'banco_plano'], ['mancuernas', 'kettlebell', 'chaleco']],
    musculos: 'Glúteo mayor, Cuádriceps, Isquiotibiales',
    tags: 'High step up, Deficit step up torso lean, Subida a banco alto, Subida al cajón alto',
    descripcion: 'Cajón o silla firme a la altura de la rodilla o un poco más. Apoyá el pie entero arriba, inclináte hacia adelante desde la cadera y subí sin empujarte con la pierna de abajo. Mantené la inclinación durante toda la subida y bajá en 3 segundos. La altura hace que la cadera arranque en flexión profunda y el glúteo empuje desde estirado, cosa que el step up común no logra. Si la pelvis rota o la lumbar se redondea, bajá la altura. La superficie tiene que ser firme: una silla que se desliza es un riesgo real. Si usás dos pesos, cargá la SUMA de los dos: lo que limita es la pierna, y la pierna sostiene los dos. (High Step Up)'
  },
  {
    nombre: 'Zancada lateral con goblet',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Glúteo mayor, Aductores, Cuádriceps',
    tags: 'Goblet lateral lunge, Side lunge',
    descripcion: 'Con el peso sostenido contra el pecho, dá un paso largo al costado y bajá sobre esa pierna flexionándola, manteniendo la otra extendida y los dos pies apuntando al frente. El pecho alto y la cadera hacia atrás. Volvé empujando con la pierna flexionada. Carga el glúteo en flexión profunda en el plano frontal, que es un rango que ningún otro de sus ejercicios cubre con peso. Es la versión cargable de la sentadilla cosaca. (Goblet Lateral Lunge)'
  },
  {
    nombre: 'Sentadilla profunda con pausa',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['kettlebell', 'mancuernas']],
    musculos: 'Glúteo mayor, Cuádriceps, Aductores',
    tags: 'Prying goblet squat, Paused deep goblet squat',
    descripcion: 'Con el peso contra el pecho, bajá a sentadilla lo más profundo que permita la cadera y quedate 2 o 3 segundos abajo, usando los codos para abrir las rodillas hacia afuera. Sin rebote. Es casi la única forma de trabajar el glúteo en rango profundo con carga baja: a los 12 kg el rango alcanza y no hace falta más peso. Los errores: talones que se levantan (poné un disco fino abajo), y la pelvis que se mete hacia adentro con la lumbar redondeada, que es la señal para frenar el descenso justo antes. Si hay dolor pinzante en la ingle, no es el ejercicio. (Prying Goblet Squat)'
  },
  {
    nombre: 'Puente rana con peso',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas', 'kettlebell', 'discos', 'chaleco']],
    musculos: 'Glúteo mayor, Rotadores externos de cadera',
    tags: 'Frog pump, Frog hip thrust',
    descripcion: 'Acostada boca arriba con las plantas de los pies unidas y las rodillas bien abiertas, el peso sobre la cadera. Subí la cadera apretando el glúteo y bajá controlando. Las rodillas abiertas desplazan el trabajo al glúteo mayor y a los rotadores externos, y sacan a los isquios, cosa que el puente común no hace. Funciona con poca carga y muchas repeticiones (20 a 30): esa es su ventaja. Los errores: arquear la lumbar arriba en vez de cerrar las costillas, empujar con la espalda, y dejar que las rodillas se cierren durante la serie. (Frog Pump)'
  },

  // ── TRX PARA TREN INFERIOR ──────────────────────────────────────────────
  // El catálogo tenía 17 ejercicios con TRX y sólo 5 de pierna o glúteo. El
  // TRX resuelve justo el problema de entrenar piernas en casa: en el
  // gimnasio la máquina hacía que el eslabón más débil fuera el músculo
  // objetivo, porque el asiento y el respaldo sacaban el equilibrio del
  // medio. En casa el fallo llega antes al equilibrio o al agarre y el
  // músculo queda sin agotar. El TRX devuelve esa función: sostiene lo justo
  // para que la serie la corte la pierna y no el balanceo.
  {
    nombre: 'Peso muerto a una pierna con TRX',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['trx']],
    musculos: 'Isquiotibiales, Glúteo mayor, Erector espinal',
    tags: 'TRX single leg deadlift, Assisted single leg RDL',
    descripcion: 'Agarrá una manija del TRX con la mano del mismo lado de la pierna de apoyo y usala sólo para no perder el eje, sin tirar. Llevá la cadera hacia atrás bajando el torso mientras la pierna libre sube en línea con la espalda. Volvé extendiendo la cadera. El TRX no saca carga: saca el equilibrio de la ecuación, que es lo que suele cortar la serie antes de que el isquio llegue al fallo. Con la otra mano se puede sostener una kettlebell. Los errores: tirar del TRX para subir, redondear la espalda baja al final del recorrido, y rotar la cadera abriendo la pelvis. (TRX Single Leg Deadlift)'
  },
  {
    nombre: 'Zancada lateral con TRX',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['trx']],
    musculos: 'Glúteo mayor, Aductores, Cuádriceps',
    tags: 'TRX lateral lunge, TRX side lunge',
    descripcion: 'De frente al anclaje, una manija en cada mano con los brazos casi extendidos. Dá un paso largo al costado y bajá sobre esa pierna flexionándola, con la otra extendida y los dos pies al frente. El TRX sostiene lo justo para poder bajar más profundo de lo que el equilibrio permitiría solo, que es donde el glúteo trabaja estirado. Es el reemplazo del sumo bilateral: ahí los 12 kg se reparten entre dos piernas y no alcanzan; acá una pierna carga todo el cuerpo. Los errores: colgarse del TRX en vez de apoyarse, dejar que la rodilla se vaya hacia adentro, y levantar el talón de la pierna que baja. (TRX Lateral Lunge)'
  },

  {
    nombre: 'Bus driver con disco',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['discos']],
    musculos: 'Oblicuos, Transverso abdominal, Deltoides anterior',
    tags: 'Plate bus driver, Bus driver exercise',
    descripcion: 'De pie, pies al ancho de hombros, sosteniendo un disco con las dos manos a los lados, como un volante, con los brazos extendidos al frente a la altura del pecho. GIRÁ el disco hacia un lado y hacia el otro como si manejaras, llevando una mano arriba y la otra abajo, sin que el torso acompañe el giro. El core resiste la rotación mientras los brazos la producen. Movimiento lento, sin balanceo. Los errores: que los hombros roten con el disco, que los brazos bajen con la fatiga, y arquear la lumbar. Con 5 a 10 kg alcanza. Es DISTINTO de "Oscilaciones laterales con disco", donde el disco se traslada de lado sin girar. (Plate Bus Driver)'
  },

  // ── PECHO SUPERIOR CON BANDA ────────────────────────────────────────────
  // Medido: de 43 slots de pecho, 6 son de porción superior (14%) y dependen
  // de un solo ejercicio, las flexiones declinadas. Los dos análisis
  // coincidieron en que la porción clavicular es la única que justifica
  // programarse —un inclinado de 30 grados da 10 a 30% más actividad
  // clavicular que el plano— y en que la inferior es prescindible.
  //
  // Sin banco inclinado, el ángulo se consigue por la ALTURA DEL ANCLAJE: la
  // banda abajo y el empuje hacia arriba y adelante deja el húmero en más
  // flexión respecto al tronco, que es la misma geometría que el inclinado.
  {
    nombre: 'Banda press inclinado',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Pectoral mayor (superior), Deltoides anterior, Tríceps',
    tags: 'Low anchor band incline press, Banded incline chest press',
    descripcion: 'Anclá la banda BAJA, a la altura de los tobillos o el piso, y pasala por debajo de los brazos. De pie o en zancada, con las manos a la altura del pecho, empujá hacia ARRIBA y adelante en diagonal, como un press inclinado, hasta extender los brazos por encima de la línea de los hombros. El ángulo lo da el anclaje, no un banco. Los errores: empujar horizontal (eso ya es un press plano), arquear la lumbar para ayudarse, y dejar que los codos se vayan demasiado abiertos. (Band Incline Press)'
  },
  {
    nombre: 'Banda cruce bajo a alto',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: false,
    equipo: [['bandas']],
    musculos: 'Pectoral mayor (superior), Deltoides anterior',
    tags: 'Low to high cable fly band, Banded low to high chest fly',
    descripcion: 'Banda anclada BAJA detrás tuyo, una manija en cada mano con los brazos abajo y abiertos, codos levemente flexionados y fijos. Llevá las manos de abajo hacia arriba y adelante hasta juntarlas a la altura de la cara, como si abrazaras hacia arriba. Es el complemento de aducción del press inclinado: trabaja la porción clavicular en acortamiento. Los errores: flexionar los codos y convertirlo en un press, terminar el recorrido a la altura del pecho en vez de arriba, y encoger los hombros. (Low to High Band Fly)'
  },

  // ── BARRA SIN RACK Y ESCALERA ───────────────────────────────────────────
  // Dos análisis coincidieron en qué es viable levantando la barra del piso,
  // sin rack ni banco, y en qué descartar: back squat (habría que subirla a
  // la espalda con una cargada y no hay salida si fallás) y press de banca o
  // floor press con barra (con discos la barra te atrapa sobre el esternón).
  //
  // Los dos pusieron el hip thrust con barra primero: carga el glúteo en su
  // punto de mayor fuerza, no depende del equilibrio y el agarre no limita.
  // NUNCA al fallo con barra sin rack.
  {
    nombre: 'Hip thrust con barra',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['barra'], ['cajon', 'escaleras', 'banco_plano']],
    musculos: 'Glúteo mayor, Isquiotibiales, Cuádriceps',
    tags: 'Barbell hip thrust, Hip thrust',
    descripcion: 'Sentada en el piso con la espalda contra un cajón, dos escalones o un banco de 35 a 45 cm, pegado a la pared y que no se deslice. Rodá la barra sobre las piernas hasta el pliegue de la cadera, con una almohadilla o colchoneta doblada encima. El borde inferior de las escápulas apoya en el borde del apoyo. Empujá la cadera arriba hasta extender, con las tibias verticales, el mentón recogido y las costillas abajo: la lumbar NO se arquea. Para salir, bajá la cadera y rodá la barra hacia los muslos. Los discos tienen que ser del mismo diámetro y con collares, o la barra rueda. Un sillón blando o con ruedas no sirve: si cede a mitad de serie te caés con la barra encima. Cortá en 1 o 2 repeticiones de reserva. (Barbell Hip Thrust)'
  },
  {
    nombre: 'Hip thrust a una pierna con barra',
    grupo: 'Glúteos', tipo: 'funcional', usaPeso: true,
    equipo: [['barra'], ['cajon', 'escaleras', 'banco_plano']],
    musculos: 'Glúteo mayor, Isquiotibiales',
    tags: 'Single leg barbell hip thrust, Unilateral hip thrust',
    descripcion: 'Igual que el hip thrust con barra pero empujando con una sola pierna, la otra extendida en el aire o con la rodilla al pecho. Es la forma de que una barra de 20 kg sin discos siga siendo carga útil: 20 kg sobre una pierna, más el chaleco, es bastante estímulo. Misma preparación: apoyo firme contra la pared, almohadilla en la cadera, escápulas en el borde. Cuidá que la pelvis no rote hacia el lado de la pierna libre. (Single-Leg Barbell Hip Thrust)'
  },
  {
    nombre: 'Sentadilla zercher',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['barra']],
    musculos: 'Cuádriceps, Glúteos, Erector espinal, Core',
    tags: 'Zercher squat, Zercher',
    descripcion: 'La barra va en el hueco de los codos, contra el pecho. Para levantarla, apoyala primero en un cajón o silla a la altura de los codos en vez de subirla desde el piso. Poné una toalla o espuma en el pliegue del codo. Bajá a sentadilla con el torso algo inclinado y subí. Es la sentadilla con barra que SÍ se puede hacer sin rack: si fallás, te sentás y apoyás la barra en los muslos o en el cajón, que es la salida que el back squat no tiene. Carga más la lumbar que una sentadilla frontal porque el torso se inclina más. Cortá en 2 o 3 repeticiones de reserva. (Zercher Squat)'
  },
  {
    nombre: 'Zancada reversa en landmine',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['barra']],
    musculos: 'Cuádriceps, Glúteo mayor, Isquiotibiales',
    tags: 'Landmine reverse lunge, Landmine lunge',
    descripcion: 'Un extremo de la barra encajado en una esquina, sobre una toalla y con algo que lo tope para que no se escape. Agarrá el otro extremo con las dos manos a la altura del pecho. Dá un paso atrás a zancada reversa y volvé. La barra en diagonal te ayuda a no perder el eje, así que el equilibrio deja de cortar la serie antes que la pierna: es la única forma de cargar tren inferior UNILATERAL con la barra. Ojo: la carga efectiva es bastante menor que el peso de la barra, porque un extremo queda apoyado. (Landmine Reverse Lunge)'
  },
  {
    nombre: 'Elevación de talones en escalón',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['escaleras', 'cajon']],
    musculos: 'Gemelos, Sóleo',
    tags: 'Single leg calf raise full ROM step, Deficit calf raise',
    descripcion: 'Con la punta del pie en el borde de un escalón y el talón colgando por debajo, bajá el talón todo lo que dé y subí a la punta. A una pierna, con kettlebell en la mano libre o chaleco, y bajada de 3 segundos. Lo que lo distingue de hacerlo en el piso es el RANGO: el talón por debajo del escalón estira el gemelo en un recorrido que el piso no permite, y ahí está casi todo el estímulo. Agarrate del pasamanos para que el equilibrio no corte la serie. Con la rodilla estirada pega más en el gemelo, con la rodilla algo flexionada más en el sóleo. Subí la carga de a poco: el Aquiles se adapta más lento que el músculo. (Single-Leg Calf Raise, Full ROM)'
  },
  {
    nombre: 'Sprint de escalera',
    grupo: 'HIIT', tipo: 'funcional', usaPeso: false,
    equipo: [['escaleras']],
    musculos: 'Cuádriceps, Glúteos, Gemelos, Cardiovascular',
    tags: 'Stair sprints, Stair running',
    descripcion: 'Subí la escalera rápido y BAJÁ CAMINANDO. Repetí por rondas. Eleva mucho la frecuencia cardíaca sin el impacto de los saltos, así que sirve de HIIT cuando no se puede saltar. La bajada es el momento de mayor carga en la rodilla y de mayor riesgo de caída: nunca corriendo. Apoyá el pie completo, no sólo la punta, con calzado antideslizante y nunca descalzo ni en medias. La progresión es por volumen: más subidas o más rondas, no más velocidad. (Stair Sprints)'
  },

  {
    nombre: 'Remo con barra',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['barra']],
    musculos: 'Dorsal ancho, Romboides, Trapecio medio, Bíceps',
    tags: 'Barbell bent over row, Pendlay row',
    descripcion: 'De pie con la barra en el piso, pies al ancho de caderas. Llevá la cadera atrás e incliná el torso hasta quedar casi paralelo al piso, con la espalda recta. Tirá la barra hacia el ombligo llevando los codos atrás y apretando los omóplatos. Bajá controlado. Es de los pocos ejercicios de barra viables sin rack: sale del piso y, si no completás una repetición, la salida es soltarla. Los errores: levantar el torso para ayudarse con el impulso, redondear la espalda baja, y tirar con los brazos en vez de con la espalda. La variante Pendlay apoya la barra en el piso entre repeticiones y arranca cada una desde parado. Cortá en 1 o 2 repeticiones de reserva: acá el fallo es técnico (la espalda se redondea) y llega antes que el muscular. (Barbell Bent Over Row)'
  },

  // ── Remo con el pecho apoyado en el banco inclinado ──
  // El banco sostiene el torso, así que la espalda baja no trabaja de
  // estabilizadora: toda la carga va a dorsal, romboides y trapecio medio, y
  // no hay impulso posible. Por eso rinde más que el remo de pie para quien se
  // cansa de la lumbar antes que de la espalda.
  {
    nombre: 'Remo en banco inclinado con mancuernas',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['mancuernas'], ['banco_regulable']],
    musculos: 'Dorsal ancho, Romboides, Trapecio medio, Deltoides posterior, Bíceps',
    tags: 'Incline bench dumbbell row, Chest supported dumbbell row',
    descripcion: 'Con el respaldo del banco a unos 30-45°, acostate boca abajo con el pecho apoyado y los pies firmes en el piso. Las mancuernas cuelgan con los brazos estirados. Tirá los codos hacia atrás y arriba, apretando los omóplatos, y bajá controlado hasta estirar del todo. Como el torso está apoyado no podés ayudarte con el cuerpo: si la carga es demasiada se nota enseguida. Con los codos pegados al torso trabaja más dorsal, y abiertos más espalda alta y deltoides posterior. No levantes la cabeza ni el pecho del banco. (Incline Bench Dumbbell Row)'
  },
  {
    nombre: 'Remo en banco inclinado con barra',
    grupo: 'Espalda', tipo: 'funcional', usaPeso: true,
    equipo: [['barra'], ['banco_regulable']],
    musculos: 'Dorsal ancho, Romboides, Trapecio medio, Deltoides posterior, Bíceps',
    tags: 'Incline bench barbell row, Chest supported barbell row',
    descripcion: 'Con el respaldo del banco a unos 30-45°, acostate boca abajo con el pecho apoyado y la barra en el piso o en soportes bajos. Agarrala con las manos al ancho de hombros o algo más, y tirá hacia el abdomen llevando los codos atrás, apretando los omóplatos. Bajá controlado. Permite cargar más que con mancuernas y, al estar apoyado, la lumbar queda fuera: es de los remos más seguros con carga alta. Si la barra pega contra el banco al bajar, usá discos más chicos o subí el respaldo. (Incline Bench Barbell Row)'
  },

  // La máquina de remo con el pecho apoyado en el pad es la de ROCKO. Los dos
  // remos en máquina de más arriba dicen "pecho apoyado (si lo tiene)": éste
  // es el que lo exige, con las dos alturas de agarre.
  {
    nombre: 'Remo en máquina con apoyo de pecho',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: true,
    equipo: [['maquina_traccion']],
    musculos: 'Dorsal ancho, Romboides, Trapecio medio, Deltoides posterior, Bíceps',
    tags: 'Chest supported T-bar row, Lying T-bar row, Remo T con pecho apoyado',
    descripcion: 'También se llama remo T con pecho apoyado. Boca abajo sobre el pad inclinado, con el pecho y el abdomen apoyados y los pies firmes en la plataforma. Regulá la altura para que el borde del pad quede debajo de las clavículas y los brazos cuelguen estirados. Tirá llevando los codos atrás y apretando los omóplatos, sin despegar el pecho del pad ni levantar la cabeza. Bajá controlado hasta estirar del todo. Con agarre neutro (palmas enfrentadas) y codos cerca del cuerpo trabaja más dorsal; con agarre ancho y codos abiertos, más espalda alta y deltoides posterior. Al estar apoyado no hay impulso y la zona lumbar casi no trabaja. (Chest Supported T-Bar Row)'
  },

  // ── Módulos de parque ──
  {
    nombre: 'Jalón en máquina de parque',
    grupo: 'Espalda', tipo: 'maquina', usaPeso: false,
    equipo: [['maquina_parque']],
    musculos: 'Dorsal ancho, Bíceps, Romboides',
    tags: 'Outdoor gym lat pulldown, Park gym pull down machine',
    descripcion: 'Sentado con la espalda apoyada en el respaldo, agarrá las manijas de arriba. Tirá hacia el pecho llevando los codos abajo y atrás, hacé una pausa de un segundo y volvé en tres. La carga es tu propio peso y no se regula: para que cueste más, hacelo más lento o a un brazo. (Outdoor Gym Lat Pulldown)'
  },
  {
    nombre: 'Prensa de piernas en parque',
    grupo: 'Piernas', tipo: 'maquina', usaPeso: false,
    equipo: [['maquina_parque']],
    musculos: 'Cuádriceps, Glúteos, Gemelos',
    tags: 'Outdoor gym leg press, Park gym leg press',
    descripcion: 'Sentado con la espalda apoyada y los pies en los pedales, empujá hasta casi estirar las piernas, sin trabar las rodillas: el asiento se mueve y levantás tu propio peso. Volvé en tres segundos. Si queda liviana, hacela a una pierna. (Outdoor Gym Leg Press)'
  },
  {
    nombre: 'Giro de cadera en twister',
    grupo: 'Core', tipo: 'movilidad', usaPeso: false,
    equipo: [['maquina_parque']],
    musculos: 'Oblicuos, Lumbar',
    tags: 'Outdoor gym waist twister, Standing waist twister machine',
    descripcion: 'Parado sobre la plataforma giratoria y agarrado de las manijas, girá la cadera de lado a lado con los hombros quietos. Va lento y controlado, sin tirones ni llegar al tope. Es movilidad: sirve para entrar en calor o aflojar, no para hacer fuerza. (Waist Twister)'
  },
  {
    nombre: 'Volantes de hombros en parque',
    grupo: 'Hombros', tipo: 'movilidad', usaPeso: false,
    equipo: [['maquina_parque']],
    musculos: 'Deltoides, Antebrazo',
    tags: 'Outdoor gym shoulder wheel, Tai chi spinner wheels',
    descripcion: 'Parado frente a los volantes, con una manija en cada mano, hacé círculos amplios y lentos. A mitad de tiempo cambiá el sentido. Es movilidad de hombros, codos y muñecas: buena entrada en calor antes de las barras. (Shoulder Wheel)'
  },
  {
    nombre: 'Abdominales en tabla inclinada',
    grupo: 'Core', tipo: 'funcional', usaPeso: false,
    equipo: [['banco_regulable']],
    musculos: 'Recto abdominal, Oblicuos',
    tags: 'Decline sit-up, Decline bench sit-up',
    descripcion: 'Acostado en la tabla con la cabeza en la parte baja y los pies trabados arriba. Con las manos en el pecho, subí enrollando la espalda vértebra por vértebra y bajá en tres segundos. No tires del cuello ni te dejes caer. (Decline Sit-up)'
  },

  // ── Wall ball y lanzamientos de balón ──
  // Todos piden sólo 'balon_medicinal': una pared lisa la hay en cualquier
  // lado y no existe llave de equipamiento para eso. Lo que los distingue del
  // resto del catálogo es que el peso SALE de las manos: no hay fase
  // excéntrica que frenar, así que se puede ser explosivo al 100% sin el
  // freno que uno mete inconscientemente cuando tiene que desacelerar la
  // carga. Por eso entrenan potencia de un modo que ningún otro ejercicio de
  // esta lista cubre.
  {
    nombre: 'Wall ball',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['balon_medicinal']],
    musculos: 'Cuádriceps, Glúteos, Hombros, Core, Cardiovascular',
    tags: 'Wall ball, Wall ball shot',
    descripcion: 'Parada a un paso de la pared con el balón a la altura del pecho, codos abajo. Bajá a sentadilla profunda —cadera por debajo de la rodilla— con el balón pegado al cuerpo. Al subir, extendé cadera, rodillas y tobillos de golpe y usá ese impulso para lanzar el balón a un punto alto de la pared (alrededor de 3 m). Recibilo con los brazos flexionados, absorbiendo, y encadená directo la sentadilla siguiente. El lanzamiento no sale de los brazos: salen de las piernas, los brazos sólo guían. Los dos errores clásicos son hacer media sentadilla para poder ir más rápido, y separar el lanzamiento de la subida en dos tiempos. Si el balón vuelve y te desarma la postura, alejate un poco más de la pared. Es de lo más demandante que hay a nivel cardiovascular. (Wall Ball)'
  },
  {
    nombre: 'Wall ball sobre el hombro',
    grupo: 'Piernas', tipo: 'funcional', usaPeso: true,
    equipo: [['balon_medicinal']],
    musculos: 'Glúteos, Isquiotibiales, Erector espinal, Core, Hombros',
    tags: 'Ball over shoulder, Medicine ball over shoulder',
    descripcion: 'El balón en el piso entre los pies, pies algo más abiertos que los hombros. Bajá con bisagra de cadera y espalda neutra, agarralo por los costados y levantalo extendiendo la cadera de forma explosiva hasta pasarlo por encima de un hombro, soltándolo atrás. Dá media vuelta, repetí hacia el otro hombro y alterná. Es la versión de bisagra del wall ball: en vez de sentadilla y lanzamiento vertical, es peso muerto y proyección. Alterná el hombro en cada repetición para no cargar siempre la misma rotación. El error es levantarlo con la espalda baja redondeada en vez de con cadera y piernas. (Ball Over Shoulder)'
  },
  {
    nombre: 'Lanzamiento de pecho contra la pared',
    grupo: 'Pecho', tipo: 'funcional', usaPeso: true,
    equipo: [['balon_medicinal']],
    musculos: 'Pectoral, Tríceps, Hombro anterior, Core',
    tags: 'Medicine ball chest pass, Med ball chest throw',
    descripcion: 'De frente a la pared, a uno o dos metros, con el balón en el pecho y los codos a los costados. Empujá con las dos manos explotando hacia adelante, como un pase de básquet, y soltalo contra la pared. Recibilo amortiguando y encadená. Es el ejercicio de pecho más explosivo del catálogo justamente porque el balón se va de las manos: en un press siempre frenás la barra al final, acá no hay nada que frenar. Series cortas, 5 a 8 repeticiones, descansando bien: se entrena potencia, no resistencia, y en cuanto el lanzamiento pierde velocidad la serie dejó de servir. Cuanto más cerca de la pared, más rápido vuelve y más exigente. (Medicine Ball Chest Pass)'
  },
  {
    nombre: 'Lanzamiento rotacional contra la pared',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['balon_medicinal']],
    musculos: 'Oblicuos, Core, Glúteos, Hombros',
    tags: 'Rotational medicine ball throw, Med ball side throw',
    descripcion: 'De costado a la pared, a un paso y medio, con el balón sostenido a la altura del ombligo del lado contrario a la pared. Rotá desde la cadera —pivoteando el pie de atrás, no sólo girando los hombros— y lanzá el balón contra la pared. Agarralo del rebote y repetí todas las repeticiones de ese lado antes de cambiar. Es el complemento del Pallof press: ahí se resiste la rotación, acá se produce, y un core entrenado necesita las dos cosas. El error es rotar sólo con los brazos y la zona lumbar, con los pies clavados: la potencia tiene que salir de la cadera. (Rotational Medicine Ball Throw)'
  },
  {
    nombre: 'Lanzamiento sobre la cabeza contra la pared',
    grupo: 'Hombros', tipo: 'funcional', usaPeso: true,
    equipo: [['balon_medicinal']],
    musculos: 'Hombros, Dorsal ancho, Core, Tríceps',
    tags: 'Overhead medicine ball throw, Med ball overhead slam throw',
    descripcion: 'De frente a la pared, a dos o tres pasos, con el balón sostenido arriba y atrás de la cabeza con los dos brazos. Llevá el tronco hacia adelante desde el core, como un saque de lateral de fútbol, y lanzalo contra la pared lo más fuerte que puedas. Recogé el rebote y repetí. Trabaja la cadena anterior y el hombro en el rango por encima de la cabeza, que es donde más cuesta generar velocidad. Antes de cargar mucho peso asegurate de tener movilidad para llevar los brazos arriba sin arquear la espalda baja: si la lumbar se arquea, bajá la amplitud. (Overhead Medicine Ball Throw)'
  },
  {
    nombre: 'Slam de balón medicinal',
    grupo: 'Core', tipo: 'funcional', usaPeso: true,
    equipo: [['balon_medicinal']],
    musculos: 'Core, Dorsal ancho, Hombros, Glúteos, Cardiovascular',
    tags: 'Medicine ball slam, Ball slam',
    descripcion: 'Parada con el balón sostenido arriba, brazos extendidos y cuerpo estirado. Estrellalo contra el piso delante tuyo con todo, acompañando con una flexión del tronco y llevando la cadera atrás, hasta terminar casi en cuclillas. Recogelo y volvé a empezar. No necesita pared, sólo piso firme. Importante: usá un balón de slam, de los que no rebotan; un wall ball blando vuelve a la cara y uno duro rebota alto. Es el ejercicio de core más intenso del catálogo en términos de frecuencia cardíaca, porque mueve todo el cuerpo en cada repetición. (Medicine Ball Slam)'
  },
];

// Helper: get all exercises for a given group
export function getEjerciciosByGrupo(grupo) {
  return EJERCICIOS_CATALOGO.filter(e => e.grupo === grupo);
}

// Helper: find exercise by name
export function findEjercicio(nombre) {
  const n = nombre?.toLowerCase() || '';
  return EJERCICIOS_CATALOGO.find(e => e.nombre.toLowerCase() === n) || null;
}

// Helper: search exercises
// Normaliza texto para búsqueda: minúsculas y sin acentos ("pájaro" → "pajaro")
export function normalizarTexto(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Parte la consulta en palabras y pide que estén TODAS, en cualquier orden y en
// cualquier parte del nombre, el grupo o los tags.
//
// Antes era un único substring contiguo contra cada campo por separado, y eso
// hacía que no encontrara casi nada en cuanto la frase no coincidía letra por
// letra: "curl barra" no devolvía "Bíceps curl con barra" porque sobra un "con"
// en el medio, y "pajaro con mancuerna" no devolvía "Pájaros con mancuerna"
// porque falta la "s". Buscar en singular algo que está en plural daba cero.
export function coincideBusqueda(ejercicio, query) {
  const palabras = normalizarTexto(query).split(/\s+/).filter(Boolean);
  if (!palabras.length) return true;
  const heno = normalizarTexto(
    (ejercicio?.nombre || '') + ' ' + (ejercicio?.grupo || '') + ' ' + (ejercicio?.tags || ''));
  // Se compara por la RAÍZ, sin la "s" final. Buscar substring a secas sólo
  // funciona en una dirección: "pajaro" encuentra "Pájaros" porque es prefijo,
  // pero "mancuernas" NO encuentra "mancuerna" porque sobra una letra. Y nadie
  // sabe de memoria si el catálogo dice el ejercicio en singular o en plural
  // —de hecho dice "Pájaros con mancuerna", mezclando los dos—.
  //
  // Sacarle la "s" a lo que se escribe alcanza para las dos direcciones,
  // porque la raíz es prefijo del singular Y del plural. No rompe las palabras
  // que terminan en "s" sin ser plurales: "press" busca "pres", que sigue
  // siendo prefijo de "press".
  return palabras.every(p => heno.includes(p.length >= 4 ? p.replace(/s$/, '') : p));
}

export function searchEjercicios(query, tipoFilter = 'todos') {
  return EJERCICIOS_CATALOGO.filter(e =>
    coincideBusqueda(e, query) && (tipoFilter === 'todos' || e.tipo === tipoFilter));
}
