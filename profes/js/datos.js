/* Vivapp · App del profe (T30) · Datos simulados con la forma de Viva Gestión (docs/de-gestion/2026-11-23.md).
   En Viva, esta app vive dentro de Viva Gestión como pestaña Rutinas; este archivo es el modelo que se le entrega.
   Convenciones de Viva Gestión: camelCase, español sin acentos en los nombres de campo, referencias terminadas en Id,
   días como texto "AAAA-MM-DD", momentos como Timestamp (acá, milisegundos), enumerados como claves en snake_case, borrado lógico.
   De dónde sale cada cosa:
   - sede, personas, maquinas: Viva Gestión (Firestore). El ingreso (usuario, PIN, tablet compartida) es de Viva Gestión: acá no hay PIN.
   - socios (socioEvoId, nombre, fechaNacimiento, sedeId, fechaAlta, estadoPlan) y entradas: viva-datos, con 3 a 27 horas de atraso.
   - asignaciones, rutinas, pedidos, revisiones, plantillas: nacen en la pestaña Rutinas.
   - ejercicios: la biblioteca de Vivapp (E18) más la capa de la sede (máquina por codigo, dónde está, punto de partida).
   - socio.vivapp (lo que contó al empezar, sesiones, cargas, lo que pidió cuidar) y pedido.textoVivapp: viven en Vivapp y no se guardan en Viva Gestión.
   Nada es real: nombres, números y códigos inventados. El contenido profesional (ejercicios, indicaciones, bases) lo escribió el ticket; ningún profe lo validó. */
(function () {
  var DIA = 864e5;
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(t) { var d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }

  var SEDE = { sedeId: 'SAR', codigo: 'SAR', nombre: 'Sarmiento', activa: true };   // código inventado

  // personas/{personaId}: solo lo que la app del profe usa. Profe de sala = rol profesor y puesto vigente Profesor o Instructor de sala en la sede.
  function per(id, n, a) { return { personaId: id, nombre: n, apellido: a, estado: 'activa', sedeId: 'SAR', sedes: ['SAR'], puesto: 'Profesor' }; }
  var PERSONAS = [per('k7Hd2mQx9LpA', 'Lucas', 'Pérez'), per('Vt4nB8sW1yEc', 'Carolina', 'Sosa'), per('Rz6pJ3fK0uNq', 'Matías', 'Benítez'), per('Mw9cX5gT2hDo', 'Agustina', 'Romero'), per('Ye1vL7aS4kPi', 'Nicolás', 'Acosta'), per('Qb8uG6rZ3jFx', 'Florencia', 'Giménez')];

  // maquinas/{maquinaId}: codigo "SIGLA-NN", tipo y estado como en Viva Gestión. La rutina la referencia por codigo.
  function maq(c, n, tipo, ubi, estado) { return { codigo: 'SAR-' + c, nombre: n, tipo: tipo, sedeId: 'SAR', ubicacion: ubi, estado: estado || 'operativa', fueraDesde: null }; }
  var ZP = 'Zona piernas · al fondo, a la derecha', ZE = 'Zona espalda · al fondo, a la izquierda', ZL = 'Zona peso libre', ZC = 'Zona pecho · junto a la entrada', ZO = 'Zona poleas · junto a la columna', ZB = 'Zona brazos · junto a los espejos', ZS = 'Zona de piso · colchonetas';
  var MAQUINAS = {};
  [maq('01', 'Prensa a 45°', 'Fuerza', ZP), maq('02', 'Sillón de cuádriceps', 'Fuerza', ZP), maq('03', 'Camilla de isquiotibiales', 'Fuerza', ZP), maq('04', 'Gemelos', 'Fuerza', ZP), maq('05', 'Hip thrust', 'Fuerza', ZP), maq('06', 'Abductores', 'Fuerza', ZP),
    maq('07', 'Smith', 'Fuerza', ZL + ' · junto a los espejos'), maq('08', 'Remo sentado', 'Fuerza', ZE), maq('09', 'Jalón', 'Poleas', ZE), maq('10', 'Remo con apoyo', 'Fuerza', ZE), maq('11', 'Dominadas y fondos asistidos', 'Fuerza', 'Zona espalda · contra la pared'),
    maq('12', 'Press de pecho', 'Fuerza', ZC), maq('13', 'Mariposa', 'Fuerza', ZC, 'fuera_de_servicio'), maq('14', 'Press de hombros', 'Fuerza', ZC), maq('15', 'Bíceps', 'Fuerza', ZB), maq('16', 'Abdominales', 'Fuerza', ZB),
    maq('17', 'Polea doble', 'Poleas', ZO), maq('18', 'Banco romano', 'Bancos', ZS), maq('19', 'Banco regulable', 'Bancos', ZL)].forEach(function (m) { MAQUINAS[m.codigo] = m; });

  // Ejercicios: los de la biblioteca de Vivapp (E18; js/biblioteca.js), con su id. Grupos de la biblioteca que la sede usa en fuerza.
  var BIB = window.VPBIB, LIB = {}; BIB.ejercicios.forEach(function (x) { LIB[x.id] = x; });
  var GRUPOS = ['Piernas', 'Glúteos', 'Espalda', 'Pecho', 'Hombros', 'Bíceps', 'Tríceps', 'Abdomen'];

  // Capa de la sede (ejerciciosSede): qué ejercicios de la biblioteca se hacen acá, con qué máquina (codigo) o elemento, dónde, y su punto de partida.
  // La carga una vez un referente por sede. sr, rep, desc: punto de partida · kg0 y paso: primera carga y escalón · z: zonas que carga (para "algo para cuidar") · t: por tiempo (rep = segundos)
  function s(m, elem, ubi, sr, rep, desc, kg0, paso, z, t) { return { maq: m ? 'SAR-' + m : null, elem: elem, ubi: ubi, sr: sr, rep: rep, desc: desc, kg0: kg0, paso: paso, z: z || [], t: !!t }; }
  // Nombres cortos que usa este archivo para escribir las rutinas de ejemplo → id de la biblioteca
  var K = {'prensa': 'prensa', 'sentadilla': 'sentadilla-goblet', 'smith': 'sentadilla-smith', 'extension': 'extension-cuadriceps', 'femoral': 'curl-femoral-sentado', 'estocada': 'estocadas-mancuernas', 'gemelos': 'gemelos-parado', 'puente': 'puente-gluteos', 'hip': 'hip-thrust-maquina', 'abductor': 'abductores-maquina', 'remo': 'remo-sentado-polea', 'jalon': 'jalon-pecho', 'remoapoyo': 'remo-maquina', 'polea': 'pullover-polea', 'asistidas': 'dominadas-asistidas-maquina', 'lumbar': 'hiperextensiones', 'pecho': 'press-pecho-maquina', 'pressbanco': 'press-plano-mancuernas', 'aperturas': 'pec-deck', 'flexiones': 'flexiones-inclinadas', 'press': 'press-hombros-mancuernas', 'pressmaq': 'press-hombros-maquina', 'laterales': 'vuelos-laterales', 'facepull': 'face-pull', 'curl': 'curl-martillo', 'curlmaq': 'curl-maquina', 'triceps': 'extension-triceps-polea', 'fondos': 'fondos-triceps', 'plancha': 'plancha', 'planchar': 'plancha-rodillas', 'deadbug': 'dead-bug', 'crunch': 'crunch-maquina'};
  var CAPA = {
    prensa: s('01', null, null, 3, 12, 90, 40, 5, ['rodilla']),
    sentadilla: s(null, 'Mancuerna', ZL, 3, 12, 60, 8, 2, ['rodilla']),
    smith: s('07', null, null, 3, 10, 90, 20, 5, ['rodilla', 'espalda baja']),
    extension: s('02', null, null, 3, 12, 60, 20, 2.5, ['rodilla']),
    femoral: s('03', null, null, 3, 12, 60, 20, 2.5, []),
    estocada: s(null, 'Mancuernas', ZL, 3, 10, 60, 6, 2, ['rodilla']),
    gemelos: s('04', null, null, 3, 15, 45, 30, 5, []),
    puente: s(null, 'Colchoneta', ZS, 3, 15, 60, 0, 5, []),
    hip: s('05', null, null, 3, 12, 90, 20, 5, ['espalda baja']),
    abductor: s('06', null, null, 3, 15, 45, 25, 5, []),
    remo: s('08', null, null, 3, 12, 60, 25, 2.5, []),
    jalon: s('09', null, null, 3, 12, 60, 25, 2.5, ['hombro']),
    remoapoyo: s('10', null, null, 3, 12, 60, 20, 2.5, []),
    polea: s('17', null, null, 3, 12, 60, 25, 2.5, ['espalda baja']),
    asistidas: s('11', null, null, 3, 8, 90, 30, 5, ['hombro']),
    lumbar: s('18', null, null, 3, 12, 60, 0, 5, ['espalda baja']),
    pecho: s('12', null, null, 3, 12, 60, 20, 2.5, ['hombro']),
    pressbanco: s('19', null, null, 3, 10, 90, 8, 2, ['hombro']),
    aperturas: s('13', null, null, 3, 12, 60, 15, 2.5, ['hombro']),
    flexiones: s('19', null, null, 3, 10, 60, 0, 0, ['hombro']),
    press: s(null, 'Mancuernas', ZL, 3, 12, 60, 6, 2, ['hombro']),
    pressmaq: s('14', null, null, 3, 12, 60, 10, 2.5, ['hombro']),
    laterales: s(null, 'Mancuernas', ZL, 3, 12, 45, 3, 1, ['hombro']),
    facepull: s('17', null, null, 3, 15, 45, 10, 2.5, []),
    curl: s(null, 'Mancuernas', ZL, 3, 12, 60, 6, 2, []),
    curlmaq: s('15', null, null, 3, 12, 60, 15, 2.5, []),
    triceps: s('17', null, null, 3, 12, 60, 15, 2.5, []),
    fondos: s('11', null, null, 3, 10, 60, 30, 5, ['hombro']),
    plancha: s(null, 'Colchoneta', ZS, 3, 30, 45, 0, 0, ['hombro'], true),
    planchar: s(null, 'Colchoneta', ZS, 3, 20, 45, 0, 0, [], true),
    deadbug: s(null, 'Colchoneta', ZS, 3, 10, 45, 0, 0, []),
    crunch: s('16', null, null, 3, 15, 45, 15, 2.5, [])
  };
  var EJ = {};
  function sumar(id, c, estado, por) {   // un ejercicio de la biblioteca pasa a ser de la sede
    var l = LIB[id];
    EJ[id] = { id: id, n: l.n, g: BIB.grupos[l.g], maq: c.maq, elem: c.elem, ubi: c.ubi, sr: c.sr, rep: c.rep, desc: c.desc, kg0: c.kg0, paso: c.paso, z: c.z, t: c.t, ind: l.c[0] || '', estado: estado || 'de_la_sede', creadoPor: por || null };
    return EJ[id];
  }
  Object.keys(CAPA).forEach(function (k) { sumar(K[k], CAPA[k]); });
  // Tanda 3 (3/12): los ejercicios de la base de E20 que la capa de arriba no tenía, por su id de la biblioteca. Punto de partida escrito por el ticket.
  var CAPA_BASE = {
    'sentadilla-banco': s(null, 'Banco', ZS, 3, 10, 60, 0, 0, ['rodilla']),
    'bird-dog': s(null, 'Colchoneta', ZS, 3, 10, 45, 0, 0, []),
    'curl-polea': s('17', null, null, 3, 12, 60, 10, 2.5, []),
    'extension-triceps-soga': s('17', null, null, 3, 12, 60, 10, 2.5, []),
    'peso-muerto-rumano-mancuernas': s(null, 'Mancuernas', ZL, 3, 10, 90, 8, 2, ['espalda baja']),
    'press-hombros-sentado': s(null, 'Mancuernas y banco regulable', ZL, 3, 10, 60, 6, 2, ['hombro']),
    'plancha-lateral': s(null, 'Colchoneta', ZS, 3, 20, 45, 0, 0, ['hombro'], true),
    'curl-mancuernas': s(null, 'Mancuernas', ZL, 3, 12, 60, 6, 2, []),
    'sentadilla-dividida': s(null, 'Mancuernas', ZL, 3, 10, 60, 6, 2, ['rodilla']),
    'press-inclinado-mancuernas': s('19', null, null, 3, 10, 90, 8, 2, ['hombro']),
    'remo-mancuerna': s('19', null, null, 3, 12, 60, 10, 2, []),
    'curl-femoral-acostado': s('03', null, null, 3, 12, 60, 20, 2.5, []),
    'crunch-polea': s('17', null, null, 3, 15, 45, 15, 2.5, ['espalda baja'])
  };
  Object.keys(CAPA_BASE).forEach(function (k) { if (!EJ[k]) sumar(k, CAPA_BASE[k]); });

  // Enumerados: clave en snake_case y un mapa para mostrarla, como en Viva Gestión.
  var OBJETIVO = { sentirme_bien: 'Sentirme bien', estar_en_forma: 'Estar en forma', ganar_musculo: 'Ganar músculo', verme_mejor: 'Verme mejor', mejorar_rendimiento: 'Mejorar mi rendimiento' };
  var EXPERIENCIA = { arranco: 'Recién arranca', retomo: 'Retoma', habitual: 'Entrena hace un tiempo', avanzado: 'Entrena hace años' };
  var CIERRE = { liviana: 'Liviana', justa: 'Justa', al_limite: 'Al límite' };
  var VIA = { recepcion: 'recepción', app: 'la app' };

  // El ejercicio dentro de la rutina: la estructura que Viva Gestión espera de Vivapp (§ 8 de su respuesta).
  // conteo: fijas · rango · las_que_salgan · por_tiempo. cargaKg null = "a probar en la sala" (es la primera carga). variante (tanda 3, dato supuesto): null · sube · baja_ultima. indicacion null = la de la base.
  function ej(k, o) {
    k = K[k] || k;
    var b = EJ[k], x = { ejercicioId: k, maquinaCodigo: b.maq, series: b.sr, repeticiones: b.t ? null : b.rep, repeticionesHasta: null, segundos: b.t ? b.rep : null, conteo: b.t ? 'por_tiempo' : 'fijas',
      cargaKg: null, variante: null, descansoSeg: b.desc, enVersionCorta: false, unidoAlSiguiente: false, indicacion: null, indicacionPor: null };
    if (o) for (var p in o) x[p] = o[p];
    return x;
  }
  // Un día: lista de claves o [clave, cambios]; corta: posiciones que quedan en la versión de 30 minutos.
  function dia(k, lista, corta) {
    var d = { clave: k, activacion: { activa: true, minutos: 5 }, ejercicios: lista.map(function (it) { return typeof it === 'string' ? ej(it) : ej(it[0], it[1]); }), cardio: { activo: true, equipo: 'Cinta', minutos: 10 } };
    (corta || []).forEach(function (i) { if (d.ejercicios[i]) d.ejercicios[i].enVersionCorta = true; });
    return d;
  }

  // La base de Viva (tanda 3, 3/12): la de Vivapp, E20 (js/base.js, generado de rutinas-base/rutinas.json). Diez rutinas, tres fases de 4 semanas, sin validar.
  // d(fase): los días de esa fase (la 1 si no se dice), con la máquina de la sede. Para "habitual" y "avanzado" no hay base (R1): arrancan desde su última, una mía o de cero.
  function copia(o) { return JSON.parse(JSON.stringify(o)); }
  var BASE = window.VPBASE.map(function (b) {
    var x = { id: b.id, titulo: b.titulo, bajada: b.bajada, mezcla: b.mezcla, experiencia: b.experiencia, diasPorSemana: b.diasPorSemana, objetivos: b.objetivos, autor: b.autor, validado: b.validado,
      fases: b.fases.map(function (f) { return { fase: f.fase, semanas: f.semanas, nombre: f.nombre, esfuerzo: f.esfuerzo }; }) };
    x.d = function (n) {
      var f = b.fases[(n || 1) - 1];
      return copia(f.dias).map(function (d) {
        d.ejercicios.forEach(function (e) { if (!EJ[e.ejercicioId]) throw new Error('base sin capa de sede: ' + e.ejercicioId); e.maquinaCodigo = EJ[e.ejercicioId].maq; e.variante = null; delete e.sustitutos; });
        return d;
      });
    };
    return x;
  });

  // Sesiones que el socio registró en Entrenar (Vivapp, declarado). Guiada: cuánto completó, cómo terminó y sus cargas. Voy solo: solo que entrenó.
  function sesiones(T0, dias, n, cada, cortas, solos, cierres) {
    var out = [], i, cargas = {};
    Object.keys(cortas).forEach(function (k) { cargas[K[k] || k] = cortas[k]; });
    for (i = 0; i < n; i++) {
      var d = dias[i % dias.length], solo = solos.indexOf(i) >= 0, s = { fecha: ymd(T0 - Math.round((n - i) * cada) * DIA), dia: d.clave, modo: solo ? 'voy_solo' : 'guiada', hechos: null, de: null, minutos: null, cierre: null, cargasKg: null };
      if (!solo) {
        s.de = d.ejercicios.length; s.hechos = i % 4 === 3 ? Math.max(1, s.de - 1) : s.de; s.minutos = 44 + (i * 7) % 15; s.cierre = cierres[i % cierres.length]; s.cargasKg = {};
        d.ejercicios.forEach(function (x) { var c = cargas[x.ejercicioId]; if (c) { var paso = EJ[x.ejercicioId].paso || 2.5, veces = Math.floor(i / dias.length); s.cargasKg[x.ejercicioId] = Math.min(c[1], c[0] + paso * Math.floor(veces * c[2])); } });
      }
      out.push(s);
    }
    return out.reverse();
  }

  // Estado inicial de la demo. T0: el momento de abrirla; todas las fechas salen de ahí, para que "ayer" sea siempre ayer.
  function crear(T0) {
    var LUCAS = 'k7Hd2mQx9LpA', CARO = 'Vt4nB8sW1yEc', ENC = 'uEncargadoInventado', nr = 0, na = 0;
    function f(n) { return ymd(T0 + n * DIA); }
    var R = [], A = [];
    function rutina(socioEvoId, personaId, haceDias, semanas, titulo, origen, dias, estado) {
      var r = { id: 'rut' + (++nr), socioEvoId: socioEvoId, sedeId: 'SAR', personaId: personaId, fecha: f(-haceDias), vigenteHasta: semanas ? f(-haceDias + semanas * 7) : null, estado: estado || 'firmada',
        creadoPor: personaId || 'vivapp', creadoEn: T0 - haceDias * DIA, firmadaEn: estado === 'borrador' ? null : T0 - haceDias * DIA, titulo: titulo, origen: origen, dias: dias };
      R.push(r); return r;
    }
    function asignar(socioEvoId, personaId, haceDias, origen) { A.push({ id: 'asi' + (++na), socioEvoId: socioEvoId, sedeId: 'SAR', personaId: personaId, desde: f(-haceDias), hasta: null, origen: origen, creadoPor: origen === 'reasignacion' ? ENC : personaId, creadoEn: T0 - haceDias * DIA }); }
    function base(id) { return BASE.filter(function (x) { return x.id === id; })[0]; }
    function ped(id, socioEvoId, tipo, personaId, hace, texto, o) { var p = { id: id, socioEvoId: socioEvoId, sedeId: 'SAR', tipo: tipo, estado: 'abierto', personaId: personaId, tomadoPor: null, abiertoEn: T0 - hace, tomadoEn: null, cerradoEn: null, cierre: null, zona: null, avisoId: null, textoVivapp: texto, lineaVivapp: null }; if (o) for (var k in o) p[k] = o[k]; return p; }
    function kg(r, pares) { pares.forEach(function (p) { r.dias[p[0]].ejercicios[p[1]].cargaKg = p[2]; }); return r; }

    var rPaula = rutina(498120, LUCAS, 18, 8, 'Hipertrofia', { tipo: 'profe' }, [
      dia('A', [['sentadilla', { cargaKg: 16, unidoAlSiguiente: true, conteo: 'rango', repeticiones: 10, repeticionesHasta: 12 }], ['puente', { cargaKg: 10 }], 'plancha'], [0, 1]),
      dia('B', [['remo', { cargaKg: 42.5 }], ['jalon', { cargaKg: 45, conteo: 'rango', repeticiones: 8, repeticionesHasta: 10 }], ['pecho', { cargaKg: 30 }], ['curlmaq', { cargaKg: 20 }]], [0, 1, 2]),
      dia('C', [['press', { cargaKg: 10, conteo: 'las_que_salgan' }], 'plancha', ['curl', { cargaKg: 10 }]], [0, 2]),
      dia('D', [['sentadilla', { cargaKg: 16 }], ['press', { cargaKg: 10 }], ['remo', { cargaKg: 42.5 }]], [0, 2])]);
    var rCarla = kg(rutina(511320, LUCAS, 26, 8, 'Arranque', { tipo: 'base', id: 'arr3-gen', fase: 1 }, base('arr3-gen').d()), [[0, 0, 60], [0, 1, 20], [0, 2, 25], [1, 1, 27.5], [2, 1, 20]]);
    var rJulian = kg(rutina(509877, LUCAS, 52, 12, 'Arranque', { tipo: 'base', id: 'arr3-mus', fase: 1 }, base('arr3-mus').d()), [[0, 0, 100], [1, 1, 40], [2, 0, 45], [2, 1, 40]]);
    var rDiego = rutina(487655, LUCAS, 53, 8, 'Torso y piernas', { tipo: 'profe' }, [
      dia('A', [['pressbanco', { cargaKg: 18 }], ['remo', { cargaKg: 50 }], 'press', 'jalon', 'triceps', 'curl'], [0, 1, 2, 3]),
      dia('B', ['smith', ['prensa', { cargaKg: 140 }], 'femoral', 'hip', 'gemelos', 'crunch'], [0, 2, 3, 5]),
      dia('C', [['pecho', { cargaKg: 45 }], 'polea', 'laterales', 'asistidas', 'fondos', 'curlmaq'], [0, 1, 2, 3])]);
    var rHugo = rutina(495001, CARO, 50, 8, 'Retomo', { tipo: 'base', id: 'ret3-gen', fase: 1 }, base('ret3-gen').d());
    // Hecha con IA en la captación (Vivapp), sin validar: borrador sin profe. El socio no la usa hasta que un profe la firme (producto.md § 4).
    rutina(512031, null, 2, 0, 'Fuerza', { tipo: 'ia' }, [
      dia('A', [['sentadilla', { series: 4, repeticiones: 10 }], ['pecho', { series: 4, repeticiones: 10 }], 'jalon', 'press', 'plancha'], [0, 1, 2]),
      dia('B', [['prensa', { series: 4, repeticiones: 10 }], 'remo', 'aperturas', 'curl', 'crunch'], [0, 1, 4]),
      dia('C', ['estocada', ['pressbanco', { series: 4, repeticiones: 8 }], 'polea', 'triceps', 'deadbug'], [0, 1, 2])], 'borrador');

    // socio: la forma de viva-datos en camelCase (§ 4.c). apellido no venía en la respuesta: se pide (dos Martinas en una sede no se distinguen).
    function soc(id, n, a, nac, altaHace, entradas, vivapp) { return { socioEvoId: id, nombre: n, apellido: a, fechaNacimiento: nac, sedeId: 'SAR', fechaAlta: f(-altaHace), estadoPlan: 'activo', planDesde: null, planHasta: null, entradas4Semanas: entradas, sueleVenir: null, ultimaEntrada: null, entradaAnterior: null, vivapp: vivapp }; }
    // entradaAnterior (dato supuesto, para-gestion.md): la entrada previa a la última, para saber que alguien vuelve. vivapp.onboardingEn: cuándo terminó el onboarding (Vivapp, al momento). vivapp.betaDesde: voluntario del beta
    function viv(opaco, via, objetivos, experiencia, diasPorSemana, cuidar) { return { socioId: opaco, via: via, perfil: { objetivos: objetivos, experiencia: experiencia, diasPorSemana: diasPorSemana }, cuidar: cuidar || null, sesiones: [], onboardingEn: null, betaDesde: null }; }
    var S = [
      soc(512044, 'Valentina', 'Ríos', '1997-03-12', 1, 1, viv('9a41c07be3d2', 'recepcion', ['sentirme_bien'], 'arranco', 3)),
      soc(512031, 'Tomás', 'Aguirre', '1992-08-30', 2, 0, viv('07fe52b9a1c4', 'app', ['ganar_musculo'], 'retomo', 3)),
      soc(498120, 'Paula', 'Ferreyra', '1995-06-02', 96, 13, viv('c3d85a10ff27', 'recepcion', ['verme_mejor', 'estar_en_forma'], 'habitual', 4,
        { zona: 'hombro', lado: 'derecho', desde: f(-5), consiente: 'profe', texto: 'Me molesta al levantar el brazo por arriba de la cabeza.' })),
      soc(511320, 'Carla', 'Benítez', '1985-01-19', 27, 9, viv('5be09d7714ac', 'recepcion', ['estar_en_forma'], 'arranco', 3)),
      soc(509877, 'Julián', 'Ortiz', '2003-10-07', 54, 11, viv('e17a3f6c20b9', 'app', ['ganar_musculo'], 'arranco', 3)),
      soc(487655, 'Diego', 'Farías', '1974-04-23', 152, 14, viv('2f6c8e91d05a', 'recepcion', ['verme_mejor'], 'habitual', 4)),
      // De la sede, sin asignación: hoy Viva Gestión no tiene asignación socio–profe; nace acá cuando un profe toma el alta
      // El socio de prueba (Juanjo, 3/12; manual-maqueta.md): socio de años, vuelve después de 3 meses, sin profe y sin rutina vigente. Fecha de nacimiento inventada; sin foto, peso ni altura
      soc(401233, 'Juanjo', 'Colombo', '1975-04-18', 2300, 1, viv('f3a90c2e17b8', 'app', ['estar_en_forma', 'ganar_musculo'], 'retomo', 3)),
      // Se anotó hoy y terminó el onboarding en la app: le llega al profe en el momento, sin esperar a EVO (hueco 2)
      soc(512055, 'Sofía', 'Luna', '1999-09-21', 0, 0, viv('8d2c61f0a5e9', 'app', ['sentirme_bien', 'verme_mejor'], 'arranco', 3)),
      // Voluntario del beta: socio de años, sin historia en Vivapp; Viva lo eligió y se lo asignó a Lucas. Su plazo corre desde que entra al beta (R1)
      soc(470112, 'Néstor', 'Gil', '1981-02-14', 1500, 11, viv('b4e7193ac05d', 'recepcion', ['estar_en_forma'], 'habitual', 4)),
      // Voluntario con rutina firmada y 16 días en Vivapp: le tocan los diez minutos (R10)
      soc(465540, 'Gustavo', 'Ibarra', '1978-11-03', 1900, 10, viv('c71e0b5a94d2', 'recepcion', ['ganar_musculo'], 'habitual', 3)),
      // Plan en pausa (EVO: freeze) y de baja (EVO: cancelación), hueco 9
      soc(506611, 'Analía', 'Torres', '1990-03-27', 200, 0, viv('5f08ad3e2b71', 'app', ['sentirme_bien'], 'retomo', 3)),
      soc(508300, 'Marcos', 'Vidal', '1996-12-08', 180, 0, viv('e93b2c47f610', 'recepcion', ['verme_mejor'], 'habitual', 3)),
      soc(512047, 'Rocío', 'Medina', '1989-12-11', 1, 1, viv('b80d1e4a6f33', 'recepcion', ['sentirme_bien'], 'arranco', 2)),
      soc(512012, 'Bruno', 'Cabral', '2006-02-27', 3, 2, viv('4c97a2e5b168', 'recepcion', ['ganar_musculo'], 'arranco', 3)),
      // De otra profe: para ver que al cambiar de profe no queda nada del anterior
      soc(512040, 'Emilia', 'Vera', '2000-07-15', 1, 0, viv('d2a6f09c3e71', 'app', ['estar_en_forma'], 'retomo', 3)),
      soc(495001, 'Hugo', 'Paz', null, 120, 8, viv('6e3b70d8c492', 'recepcion', ['sentirme_bien'], 'retomo', 3)),
      // Menor de 18: sin buzón privado con su profe
      soc(512020, 'Lola', 'Suárez', '2010-05-09', 12, 5, viv('a05c3e9b71d6', 'recepcion', ['estar_en_forma'], 'arranco', 2))
    ];
    function por(id) { return S.filter(function (s) { return s.socioEvoId === id; })[0]; }
    // Juanjo: su última rutina se la firmó Matías hace 200 días y venció; Matías dejó de ser su profe. Entró ayer, después de 13 semanas sin venir, y hoy contó en la app que retoma.
    rutina(401233, 'Rz6pJ3fK0uNq', 200, 8, 'Torso y piernas', { tipo: 'profe' }, [
      dia('A', [['pressbanco', { cargaKg: 16 }], ['remo', { cargaKg: 45 }], ['pressmaq', { cargaKg: 20 }], ['jalon', { cargaKg: 45 }], 'plancha'], [0, 1, 2, 3]),
      dia('B', [['prensa', { cargaKg: 120 }], ['femoral', { cargaKg: 30 }], ['hip', { cargaKg: 40 }], ['gemelos', { cargaKg: 40 }], 'crunch'], [0, 1, 2, 4]),
      dia('C', [['smith', { cargaKg: 40 }], ['pecho', { cargaKg: 40 }], ['remoapoyo', { cargaKg: 35 }], 'laterales', 'deadbug'], [0, 1, 2, 4])]);
    A.push({ id: 'asi' + (++na), socioEvoId: 401233, sedeId: 'SAR', personaId: 'Rz6pJ3fK0uNq', desde: f(-400), hasta: f(-110), origen: 'alta_tomada', creadoPor: 'Rz6pJ3fK0uNq', creadoEn: T0 - 400 * DIA });
    por(401233).ultimaEntrada = { fecha: f(-1), hora: '19:05' }; por(401233).entradaAnterior = f(-93); por(401233).vivapp.onboardingEn = T0 - 3 * 36e5;
    por(512055).vivapp.onboardingEn = T0 - 40 * 6e4;
    asignar(470112, LUCAS, 0, 'voluntario'); por(470112).vivapp.betaDesde = f(0);
    asignar(465540, LUCAS, 20, 'voluntario'); por(465540).vivapp.betaDesde = f(-20); por(465540).sueleVenir = 'lun, mié y vie, de 7 a 8';
    var rGus = rutina(465540, LUCAS, 19, 8, 'Torso y piernas', { tipo: 'profe' }, [dia('A', [['pressbanco', { cargaKg: 20 }], ['remo', { cargaKg: 50 }], ['press', { cargaKg: 12 }], 'plancha'], [0, 1, 2, 3]), dia('B', [['prensa', { cargaKg: 140 }], ['femoral', { cargaKg: 35 }], ['hip', { cargaKg: 60 }], 'crunch'], [0, 1, 2, 3]), dia('C', [['smith', { cargaKg: 50 }], ['jalon', { cargaKg: 50 }], 'laterales', 'deadbug'], [0, 1, 2, 3])]);
    por(465540).vivapp.sesiones = sesiones(T0, rGus.dias, 6, 2.7, { pressbanco: [20, 22, 0.5], prensa: [140, 150, 0.5], smith: [50, 55, 0.5] }, [], ['justa', 'liviana']);
    asignar(506611, LUCAS, 190, 'alta_tomada'); rutina(506611, LUCAS, 52, 8, 'Retomo', { tipo: 'base', id: 'ret3-gen', fase: 1 }, base('ret3-gen').d());
    por(506611).estadoPlan = 'pausa'; por(506611).planDesde = f(-6); por(506611).planHasta = f(24);
    A.push({ id: 'asi' + (++na), socioEvoId: 508300, sedeId: 'SAR', personaId: LUCAS, desde: f(-175), hasta: f(-4), origen: 'alta_tomada', creadoPor: LUCAS, creadoEn: T0 - 175 * DIA });   // la baja cierra la asignación
    rutina(508300, LUCAS, 40, 8, 'Hipertrofia', { tipo: 'profe' }, [dia('A', ['pressbanco', 'remo', 'press'], [0, 1, 2]), dia('B', ['prensa', 'femoral', 'hip'], [0, 1, 2])]);
    por(508300).estadoPlan = 'baja'; por(508300).planDesde = f(-4);
    asignar(512044, LUCAS, 0, 'reasignacion'); asignar(512031, LUCAS, 1, 'reasignacion'); asignar(498120, LUCAS, 95, 'alta_tomada'); asignar(511320, LUCAS, 26, 'alta_tomada');
    asignar(509877, LUCAS, 53, 'alta_tomada'); asignar(487655, LUCAS, 150, 'alta_tomada'); asignar(512040, CARO, 0, 'reasignacion'); asignar(495001, CARO, 119, 'alta_tomada'); asignar(512020, LUCAS, 11, 'reasignacion');
    rutina(512020, LUCAS, 10, 8, 'Arranque', { tipo: 'base', id: 'arr2-gen', fase: 1 }, base('arr2-gen').d());
    // Cuándo suele venir: lo calcula Viva Gestión con las entradas de días anteriores (molinete, con 3 a 27 h de atraso). null si todavía no alcanza
    [[498120, 'lun, mié y vie, de 18 a 20'], [511320, 'mar y jue, de 8 a 9'], [509877, 'lun a vie, de 20 a 22'], [487655, 'lun, mar, jue y sáb, de 7 a 8'], [495001, 'mar y vie, de 10 a 11'], [512020, 'lun y mié, de 17 a 18']].forEach(function (p) { por(p[0]).sueleVenir = p[1]; });
    [[512044, -1, '10:12'], [512047, -1, '19:40'], [512012, -2, '18:05']].forEach(function (p) { por(p[0]).ultimaEntrada = { fecha: f(p[1]), hora: p[2] }; });
    por(498120).vivapp.sesiones = sesiones(T0, rPaula.dias, 9, 2, { sentadilla: [14, 16, 0.5], puente: [5, 10, 0.5], remo: [37.5, 42.5, 1], jalon: [42.5, 45, 0.5], pecho: [27.5, 30, 0.5], curlmaq: [17.5, 20, 0.5], press: [8, 10, 0.5], curl: [8, 10, 0.5] }, [4], ['justa', 'justa', 'liviana', 'al_limite']);
    por(511320).vivapp.sesiones = sesiones(T0, rCarla.dias, 8, 3.2, { prensa: [40, 60, 1], pecho: [15, 20, 1], remoapoyo: [20, 25, 1], jalon: [22.5, 27.5, 1], pressmaq: [10, 12.5, 1], femoral: [20, 25, 1] }, [2, 6], ['justa', 'liviana', 'justa']);
    por(509877).vivapp.sesiones = sesiones(T0, rJulian.dias, 12, 4.3, { prensa: [60, 100, 1], pecho: [25, 40, 1], jalon: [30, 45, 1], remoapoyo: [30, 40, 1], extension: [25, 35, 1], hip: [30, 50, 1] }, [], ['justa', 'al_limite', 'justa', 'justa']);
    por(487655).vivapp.sesiones = sesiones(T0, rDiego.dias, 10, 2.6, { pressbanco: [14, 18, 0.5], remo: [45, 50, 0.5], prensa: [120, 140, 1], pecho: [40, 45, 0.5], smith: [40, 50, 0.5] }, [1, 2, 5, 6, 8], ['justa']);
    por(495001).vivapp.sesiones = sesiones(T0, rHugo.dias, 6, 5, { smith: [20, 30, 1], prensa: [60, 80, 1] }, [0, 3], ['liviana', 'justa']);
    MAQUINAS['SAR-13'].fueraDesde = T0 - 3 * DIA;

    return {
      socios: S, asignaciones: A, rutinas: R,
      // pedidos/{id}: el buzón del profe. Una entrada por mensaje, pedido de cambio, algo para cuidar o llamado de la sala; se contesta y se cierra.
      // tipo: mensaje · cambio_rutina · para_cuidar · llamado · ayuda_ya · no_funciona. estado: abierto · tomado · cerrado. personaId: a quién va (null: a los profes de la sede).
      // textoVivapp y lineaVivapp (lo que escribe el socio y la línea del profe) NO son campos de Viva Gestión: viven en Vivapp. Falta acordar cómo se muestran.
      pedidos: [
        ped('ped1', 498120, 'cambio_rutina', LUCAS, 2 * DIA, 'El press de hombros del Día C me cuesta. ¿Lo cambiamos por otro?'),
        ped('ped2', 498120, 'para_cuidar', LUCAS, 5 * DIA, null),
        ped('ped3', 487655, 'mensaje', LUCAS, 5 * 36e5, 'Si el miércoles no vengo, ¿puedo hacer piernas dos días seguidos?'),
        ped('ped4', 511320, 'mensaje', LUCAS, 8 * DIA, 'No sé cómo regular el asiento de la prensa.', { estado: 'cerrado', cerradoEn: T0 - 7 * DIA, cierre: 'lo_vemos_en_la_sala', lineaVivapp: 'El jueves a las 8 estoy: lo regulamos juntos.' }),
        ped('ped5', 495001, 'mensaje', CARO, 3 * DIA, '¿Puedo cambiar la bici por la cinta?'),
        ped('ped6', 508300, 'mensaje', LUCAS, 6 * DIA, '¿Me pasás la rutina en papel?')
      ],
      // ajustesProfe/{personaId_ejercicioId}: mi indicación (va en mis rutinas) y lo que no uso con mis alumnos
      ajustes: [{ personaId: LUCAS, ejercicioId: 'jalon-pecho', indicacion: 'Sacá pecho y llevá los codos a los bolsillos.', oculto: false, actualizadoEn: T0 - 30 * DIA }],
      // revisiones/{id}: semanas 4 y 8 de las primeras 8 semanas. Ajustar la rutina, o confirmar que sigue igual, la cierra.
      revisiones: [{ id: 'rev3', tipo: 'diez_minutos', socioEvoId: 465540, sedeId: 'SAR', semana: null, hasta: f(4), estado: 'pendiente', resultado: null, personaId: null, cerradoEn: null },
        { id: 'rev1', socioEvoId: 511320, sedeId: 'SAR', semana: 4, hasta: f(2), estado: 'pendiente', resultado: null, personaId: null, cerradoEn: null },
        { id: 'rev2', socioEvoId: 509877, sedeId: 'SAR', semana: 8, hasta: f(5), estado: 'pendiente', resultado: null, personaId: null, cerradoEn: null }],
      // plantillas/{id}: "Mis rutinas", lo que cada profe guardó como suyo. Quedan dentro de Viva. Sin cargas.
      plantillas: [
        { id: 'pla1', personaId: LUCAS, titulo: 'Hipertrofia', dias: JSON.parse(JSON.stringify(rPaula.dias)), creadoEn: T0 - 40 * DIA },
        { id: 'pla2', personaId: LUCAS, titulo: 'Cuerpo completo exprés', dias: [dia('A', ['smith', 'pressbanco', 'remo', 'plancha'], [0, 1, 2, 3]), dia('B', ['prensa', 'press', 'jalon', 'crunch'], [0, 1, 2, 3]), dia('C', ['hip', 'pecho', 'polea', 'deadbug'], [0, 1, 2, 3])], creadoEn: T0 - 12 * DIA },
        { id: 'pla3', personaId: CARO, titulo: 'Retomo suave', dias: base('ret3-gen').d(), creadoEn: T0 - 70 * DIA }]
    };
  }

  window.VP = { DIA: DIA, SEDE: SEDE, PERSONAS: PERSONAS, MAQUINAS: MAQUINAS, GRUPOS: GRUPOS, EJ: EJ, LIB: LIB, BIB: BIB, sumar: sumar, s: s, BASE: BASE, OBJETIVO: OBJETIVO, EXPERIENCIA: EXPERIENCIA, CIERRE: CIERRE, VIA: VIA, ymd: ymd, ej: ej, dia: dia, crear: crear };
})();
