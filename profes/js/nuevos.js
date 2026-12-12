/* Vivapp · App del profe (T49) · acompañar al socio nuevo en sus primeras 8 semanas.
   Se engancha en js/app.js por window.VPT2, como la tanda 2 y Uso real; no reescribe nada de lo que ya existe.
   Manda docs/conceptos/entrenar-socio-nuevo.md (§ 2 bis sobre § 2; § 1 ter para "No vinieron").
   Piso: en la pantalla de espera, solo un número, sin nombres. Ningún número por profe, ningún ranking, ningún aviso fuera de turno.
   Los datos de T49 viven en D.nu (se siembran solos al reiniciar la demo). Por socio: fase, registro, estuvo[], lista{}; por ejercicio de la rutina firmada: cargaPor y cargaEn
   (aparte de la firma: guardar una carga no cambia quién firmó). Todo lo de Viva Gestión (entrada del molinete, envío por el WhatsApp de Viva) está simulado. */
(function () {
  var T = window.VPT2, VP = window.VP, EJ = VP.EJ, MQ = VP.MAQUINAS, a = T.api, $ = a.$, h = a.h, chip = a.chip, nom = a.nom, ini = a.ini, A = a.A, AD = a.AD, ymd = VP.ymd;
  var LUCAS = 'k7Hd2mQx9LpA', CARO = 'Vt4nB8sW1yEc', DIA = VP.DIA, nid = 0;
  function S() { return T.S; }
  function D() { return T.D; }
  function yo() { return S().persona; }
  function C() { var s = S(); return s.nuC || (s.nuC = {}); }   // estado de pantalla de T49 (en la sesión)
  function hora(t) { return new Date(t).toTimeString().slice(0, 5); }
  function num(n) { return String(n).replace('.', ','); }
  function nombreP(id) { var p = a.persona(id); return p ? p.nombre : 'Un profe'; }
  function dia(t) { return a.haceD(ymd(t)); }   // hoy · ayer · hace n días

  var FASE = { aprender: 'Aprender', sumar: 'Sumar', afirmar: 'Afirmar' };
  // La lista corta por fase que cualquier profe va tildando (§ 2 bis, punto 3). H hasta que la valide el profe referente: va tal cual, sin decirlo en pantalla.
  var LISTA = {
    aprender: [['app', 'Presentarle la app'], ['cargas', 'Cargas de cada día'], ['suba', 'Primera suba'], ['revision', 'Revisión y pase']],
    sumar: [['cargas', 'Cargas de lo que cambia'], ['antes', 'Antes y después'], ['revision', 'Revisión']],
    afirmar: [['revision', 'Revisión de la semana 12']]
  };
  var SEM_REV = { aprender: 4, sumar: 8, afirmar: 12 };   // desde qué semana toca la revisión de cada fase
  // BORRADOR (T49): cuándo está cada profe, para el mensaje de "No vinieron". Lo reemplaza el chat Viva con los horarios reales.
  var TURNO = {}; TURNO[LUCAS] = 'lunes a viernes de 7 a 13'; TURNO[CARO] = 'lunes a viernes de 14 a 20';

  // ---------- Datos ----------
  function esNuevoDato(d, s) { return d.fase[s.socioEvoId] !== undefined; }
  function sembrar(d) {
    var nu = { fase: {}, registro: {}, entro: {}, estuvo: {}, lista: {}, mandado: {}, snap: {}, donde: {}, cola: [512044, 512055, 512012, 512031, 512040], sem4: {} };
    var ahora = Date.now();
    d.socios.forEach(function (s) {
      var dias = a.entre(s.fechaAlta, a.hoy());
      if (dias > 56 || s.estadoPlan !== 'activo') return;
      nu.fase[s.socioEvoId] = dias < 28 ? 'aprender' : dias < 56 ? 'sumar' : 'afirmar';
      nu.registro[s.socioEvoId] = { v: 'solo_listo', por: null, en: null };
    });
    nu.fase[512031] = 'aprender';   // retomo, 2 días de alta
    nu.registro[509877] = { v: 'anota', por: LUCAS, en: ahora - 26 * DIA };   // Julián ya pasó: el caso "terminó la semana 4 sin pase" lo arma el panel de demo con Carla
    nu.entro[512047] = { t: ahora - 12 * 6e4 };   // Rocío: entró hace 12 minutos, nadie estuvo todavía
    nu.entro[512020] = { t: ahora - 40 * 6e4 };   // Lola: entró hace 40 minutos y Caro ya estuvo
    nu.estuvo[512020] = [{ por: CARO, en: ahora - 25 * 6e4, como: null, linea: '' }];
    nu.lista[512020] = { app: true };
    return nu;
  }
  function N() { var d = D(); if (!d.nu) d.nu = sembrar(d); return d.nu; }
  function esNuevo(s) { return !a.plan(s) && esNuevoDato(N(), s); }
  function fase(s) { return N().fase[s.socioEvoId]; }
  function reg(s) { return N().registro[s.socioEvoId] || { v: 'anota', por: null, en: null }; }   // supuesto: el que no es alta reciente ya anota
  function visita(s) { return s.entradas4Semanas + (N().entro[s.socioEvoId] ? 1 : 0); }
  function enSala() {
    var n = N();
    return D().socios.filter(function (s) { return n.entro[s.socioEvoId] && esNuevo(s); }).sort(function (x, y) {
      var ax = estuvoHoy(x).length ? 1 : 0, ay = estuvoHoy(y).length ? 1 : 0;
      return ax !== ay ? ax - ay : n.entro[y.socioEvoId].t - n.entro[x.socioEvoId].t;
    });
  }
  function estuvoHoy(s) { return (N().estuvo[s.socioEvoId] || []).filter(function (e) { return ymd(e.en) === a.hoy(); }); }
  function cargable(x) { return !!EJ[x.ejercicioId].paso; }
  function diasPend(r) { var o = []; r.dias.forEach(function (d, i) { if (d.ejercicios.some(function (x) { return cargable(x) && !x.cargaPor; })) o.push(i); }); return o; }
  function totalCargas(r, i) { var n = 0, p = 0; r.dias[i].ejercicios.forEach(function (x) { if (cargable(x)) { n++; if (x.cargaPor) p++; } }); return { n: n, p: p }; }
  function hecho(s, k) {
    var r = a.rutFirmada(s);
    if (k === 'cargas') return !!r && !diasPend(r).length;
    return !!(N().lista[s.socioEvoId] || {})[k];
  }
  // Lo que le toca hoy: lo primero sin hacer de la lista de su fase (§ 2 bis, punto 1)
  function toca(s) {
    var r = a.rutFirmada(s), f = fase(s), it = LISTA[f] || [], sem = a.semana(s), i, k, p;
    if (!r) return { t: 'Armar y firmar su rutina', k: 'armar' };
    for (i = 0; i < it.length; i++) {
      k = it[i][0];
      if (k === 'cargas') { p = diasPend(r); if (p.length) return { t: 'Cargas del día ' + r.dias[p[0]].clave, k: 'cargas', dia: p[0] }; }
      else if (!hecho(s, k)) {
        if (k === 'revision' && sem < SEM_REV[f] && !a.revDe(s)) continue;
        return { t: it[i][1], k: k };
      }
    }
    return { t: 'Saludarlo', k: 'saludo' };
  }
  function fin4(s) { return a.mas(s.fechaAlta, 28); }
  function sinPase(s) { return esNuevo(s) && reg(s).v === 'solo_listo' && a.entre(fin4(s), a.hoy()) >= 0 && a.semana(s) >= 5; }
  function proxDia(s) {
    var r = a.rutFirmada(s), ses = s.vivapp.sesiones, u = ses[0] && ses[0].dia, i = r ? r.dias.map(function (d) { return d.clave; }).indexOf(u) : -1;
    return r ? r.dias[(i + 1) % r.dias.length].clave : 'A';
  }
  // BORRADOR (T49): los textos de "No vinieron" los reemplaza el chat Viva con la voz de marca. Reglas de § 1 ter: nombre del profe, lo que le toca cuando vuelva,
  // cuándo está; sin pregunta, sin contar días, sin pedir una promesa.
  function mensaje(s) {
    var p = a.persona(yo()), t = TURNO[yo()] || 'lunes a viernes por la mañana';
    return 'Hola ' + s.nombre + ', soy ' + p.nombre + ' de Viva. Tu rutina del día ' + proxDia(s) + ' te está esperando. Estoy ' + t + '. Cuando vengas, te recibo y seguimos donde quedaste.';
  }
  function noVinieron(pid) {
    var n = N();
    return D().socios.filter(function (s) {
      if (!esNuevo(s) || a.profeDe(s) !== pid || !a.rutFirmada(s) || !s.ultimaEntrada || n.entro[s.socioEvoId]) return false;
      var dd = a.entre(s.ultimaEntrada.fecha, a.hoy());
      return dd >= (fase(s) === 'sumar' ? 10 : 7) && dd <= 28 && !n.mandado[s.socioEvoId + '|' + s.ultimaEntrada.fecha];
    });
  }

  // ---------- Por hacer: "Nuevos en la sala", "No vinieron" y "Pasar a anotar" (lo primero) ----------
  function filaSala(s) {
    var id = s.socioEvoId, tc = toca(s), es = N().estuvo[id] || [], hoyE = estuvoHoy(s), mio = hoyE.filter(function (e) { return e.por === yo(); })[0], otro = hoyE.filter(function (e) { return e.por !== yo(); })[0], c = C(), o;
    o = '<div class="nfila"><div class="nf1"><span class="av">' + ini(s) + '</span><span class="ft"><b>' + h(nom(s)) + '</b><span>' + FASE[fase(s)] + ' · ' + visita(s) + '.ª visita · entró ' + hora(N().entro[id].t) + '</span>' +
      '<span class="toca">Le toca hoy: <b>' + h(tc.t) + '</b></span>' +
      '<span class="ya">' + (hoyE.length ? hoyE.map(function (e) { return (e.por === yo() ? 'Vos' : h(nombreP(e.por))) + ' estuvo' + (e.por === yo() ? 'te' : '') + ' · ' + hora(e.en) + (e.como ? ' · ' + e.como : ''); }).join(' · ').replace('Vos estuvote', 'Vos estuviste') : 'Nadie estuvo todavía') + '</span></span></div>';
    o += '<div class="nacc">' + (mio ? '<button class="btn" data-a="nuComoAbre" data-id="' + id + '">Cómo lo viste</button>' : '<button class="btn pri" data-a="nuEstuve" data-id="' + id + '">Estuve con ' + h(s.nombre) + '</button>') +
      (a.rutFirmada(s) ? '<button class="btn" data-a="nuCargas" data-id="' + id + '" data-v="hacer">Cargas de ' + h(s.nombre) + '</button>' : '') +
      '<button class="btn" data-a="nuAbre" data-id="' + id + '">Abrir</button></div>';
    if (c.como === id && mio) o += panelComo(s, mio);
    return o + '</div>';
  }
  function panelComo(s, e) {
    return '<div class="ncomo"><span class="lbl">Cómo lo viste · opcional</span><div class="seg" role="group" aria-label="Cómo lo viste">' +
      ['Bien', 'Le costó', 'Con dudas'].map(function (q) { return '<button class="' + (e.como === q ? 'on' : '') + '" data-a="nuComo" data-id="' + s.socioEvoId + '" data-v="' + q + '" aria-pressed="' + (e.como === q) + '">' + q + '</button>'; }).join('') + '</div>' +
      '<input id="nuLinea" data-id="' + s.socioEvoId + '" maxlength="80" placeholder="Una línea, si querés" value="' + h(e.linea || '') + '" autocomplete="off" aria-label="Una línea sobre ' + h(s.nombre) + '">' +
      '<div class="fl"><button class="btn pri" data-a="nuComoX">Listo</button><button class="btn pel" data-a="nuDeshace" data-id="' + s.socioEvoId + '">Deshacer: no estuve</button></div></div>';
  }
  function bloqueSala() {
    var l = enSala(); if (!l.length) return '';
    return '<div class="caja nsb"><div class="tit"><h2>Nuevos en la sala</h2><span class="muted">hoy · ' + l.length + (l.length === 1 ? ' socio nuevo' : ' socios nuevos') + ' · primeras 8 semanas</span></div>' + l.map(filaSala).join('') +
      '<span class="fuente">La entrada llega del molinete, en el momento (dato supuesto de Viva Gestión). Meta de la sede: un “Estuve con” en el 70 % de las visitas de socios nuevos; debajo de eso la regla se revisa. Se cuenta por sede y franja, nunca por profe.</span></div>';
  }
  function bloqueNoVino() {
    var l = noVinieron(yo()); if (!l.length) return '';
    return '<div class="caja nsb"><div class="tit"><h2>No vinieron</h2><span class="muted">tuyos · primeras 8 semanas</span></div>' + l.map(function (s) {
      var dd = a.entre(s.ultimaEntrada.fecha, a.hoy());
      return '<div class="nfila"><div class="nf1"><span class="av">' + ini(s) + '</span><span class="ft"><b>' + h(nom(s)) + '</b><span>' + FASE[fase(s)] + ' · última entrada el ' + a.fch(s.ultimaEntrada.fecha) + ' (' + dd + ' días)</span></span></div>' +
        '<p class="msg">' + h(mensaje(s)) + '</p><div class="nacc"><button class="btn pri" data-a="nuManda" data-id="' + s.socioEvoId + '">Mandar por el WhatsApp de Viva</button><button class="btn" data-a="nuAbre" data-id="' + s.socioEvoId + '">Abrir</button></div></div>';
    }).join('') + '<span class="fuente">Sale firmado con tu nombre, una sola vez por escalón. A los 7 días sin entrar (10 en Sumar) escribe su profe; a los 14, recepción; a los 28 pasa al protocolo general de Viva Gestión.</span></div>';
  }
  function filaPase(s) {
    return '<div class="nfila"><div class="nf1"><span class="av">' + ini(s) + '</span><span class="ft"><b>' + h(nom(s)) + '</b><span>Terminó su semana 4 el ' + a.fch(fin4(s)) + ' y sigue en “Solo Listo”</span></span></div>' +
      '<div class="nacc"><button class="btn pri" data-a="nuPaseAbre" data-id="' + s.socioEvoId + '">Pasar a anotar</button><button class="btn" data-a="nuAbre" data-id="' + s.socioEvoId + '">Abrir</button></div></div>';
  }
  function bloquePase() {
    var l = D().socios.filter(function (s) { return a.profeDe(s) === yo() && sinPase(s); }); if (!l.length) return '';
    return '<div class="caja nsb"><div class="tit"><h2>Pasar a anotar</h2><span class="muted">tuyos · sin pase</span></div>' + l.map(filaPase).join('') + '</div>';
  }
  var hacerArriba0 = T.hacerArriba;
  T.hacerArriba = function () { return bloqueSala() + bloqueNoVino() + bloquePase() + (hacerArriba0 ? hacerArriba0() : ''); };
  // Columna "De la sede": el que lleva 14 días sin pase aparece para todos los profes
  T.hacerLado = function () {
    var l = D().socios.filter(function (s) { return sinPase(s) && a.entre(fin4(s), a.hoy()) >= 14; }); if (!l.length) return '';
    return '<div class="tit"><h2>Pasar a anotar</h2></div><p class="muted">Terminaron su semana 4 hace 14 días o más y siguen en “Solo Listo”. Lo pasa cualquier profe.</p><div class="caja filas">' + l.map(function (s) {
      return '<div class="fila"><span class="av">' + ini(s) + '</span><span class="ft"><b>' + h(nom(s)) + '</b><span>Terminó su semana 4 el ' + a.fch(fin4(s)) + '</span></span><button class="btn" data-a="nuPaseAbre" data-id="' + s.socioEvoId + '">Pasar a anotar</button></div>';
    }).join('') + '</div>';
  };

  // ---------- La ficha: "Acompañar" y "Cómo registra" ----------
  function cajaFicha(s) {
    var id = s.socioEvoId, r = a.rutFirmada(s), rg = reg(s), o = '', nv = esNuevo(s), rv = a.revDe(s);
    function segR(v, t) { return '<button class="' + (rg.v === v ? 'on' : '') + '" data-a="nuReg" data-id="' + id + '" data-v="' + v + '" aria-pressed="' + (rg.v === v) + '">' + t + '</button>'; }
    if (nv) {
      var tc = toca(s), f = fase(s), es = (N().estuvo[id] || []).slice().sort(function (x, y) { return y.en - x.en; }), cs = Object.keys(N().mandado).filter(function (k) { return k.split('|')[0] === String(id); }).map(function (k) { return N().mandado[k]; });
      o += '<div class="caja"><span class="lbl">Acompañar · ' + FASE[f] + ' · semana ' + a.semana(s) + '</span><p>Le toca hoy: <b>' + h(tc.t) + '</b></p><div class="lt">' +
        LISTA[f].map(function (q) {
          var ok = hecho(s, q[0]), der = q[0] === 'cargas';
          return '<button class="lti' + (ok ? ' ok' : '') + '" data-a="nuTilda" data-id="' + id + '" data-k="' + q[0] + '" role="checkbox" aria-checked="' + ok + '"' + (der ? ' disabled' : '') + '><i>' + (ok ? '✓' : '') + '</i><span>' + q[1] + (der ? ' · sale de las cargas puestas' : '') + '</span></button>';
        }).join('') + '</div><div class="nacc"><button class="btn pri" data-a="nuEstuve" data-id="' + id + '" data-ficha="1">Estuve con ' + h(s.nombre) + '</button>' +
        (r ? '<button class="btn" data-a="nuCargas" data-id="' + id + '" data-v="alumno">Cargas de ' + h(s.nombre) + '</button>' : '') +
        (r && rv ? '<button class="btn" data-a="nuCargas" data-id="' + id + '" data-v="alumno" data-rev="1">Cargas de la revisión</button>' : '') + '</div>' +
        '<span class="lbl sec">Quién estuvo con ' + h(s.nombre) + ' ' + a.DEV + '</span>' + (es.length ? '<div class="ses">' + es.slice(0, 5).map(function (e) {
          return '<div class="se"><span class="sf">' + dia(e.en) + '</span><span class="st">' + h(nombreP(e.por)) + ' · ' + hora(e.en) + (e.como ? ' · ' + e.como : '') + (e.linea ? ' · ' + h(e.linea) : '') + '</span></div>';
        }).join('') + '</div>' : '<p class="muted">Todavía nadie anotó que estuvo con ' + h(s.nombre) + '.</p>') +
        (cs.length ? '<span class="lbl sec">Le escribieron</span><div class="ses">' + cs.map(function (c) { return '<div class="se"><span class="sf">' + dia(c.en) + '</span><span class="st">' + h(nombreP(c.por)) + ' · por ' + c.via + '</span></div>'; }).join('') + '</div>' : '') + '</div>';
    }
    if (!nv) {   // T51: "Estuve con" vale para todos los socios; sale de un acto del profe, con su nombre y la fecha
      var e2 = (N().estuvo[id] || []).slice().sort(function (x, y) { return y.en - x.en; });
      o += '<div class="caja"><span class="lbl">Estuve con ' + h(s.nombre) + '</span><div class="nacc"><button class="btn pri" data-a="nuEstuve" data-id="' + id + '" data-ficha="1">Estuve con ' + h(s.nombre) + '</button></div>' +
        (e2.length ? '<div class="ses">' + e2.slice(0, 3).map(function (e) { return '<div class="se"><span class="sf">' + dia(e.en) + '</span><span class="st">' + h(nombreP(e.por)) + ' · ' + hora(e.en) + '</span></div>'; }).join('') + '</div>' : '<p class="muted">Todavía nadie anotó que estuvo con ' + h(s.nombre) + '.</p>') + '</div>';
    }
    o += '<div class="caja"><span class="lbl">Cómo registra ' + a.DEV + '</span><div class="seg" role="group" aria-label="Cómo registra">' + segR('solo_listo', 'Solo Listo') + segR('anota', 'Anota él') + segR('avanzado', 'Avanzado') + '</div>' +
      '<span class="fuente">' + ({ solo_listo: 'Toca Listo y la app anota que lo hizo; la carga la pone un profe.', anota: 'Anota sus kilos y repeticiones.', avanzado: 'Anota y la app le deja todos los controles.' }[rg.v]) + (rg.por ? ' Lo cambió ' + h(nombreP(rg.por)) + ' · ' + dia(rg.en) + '.' : ' Todavía nadie lo cambió.') + ' Lo cambia cualquier profe de la sede, y se puede volver atrás.</span></div>';
    return o;
  }
  var alumnoBuzon0 = T.alumnoBuzon;
  T.alumnoBuzon = function (s) { return cajaFicha(s) + (alumnoBuzon0 ? alumnoBuzon0(s) : ''); };

  // ---------- Cargas de {socio} ----------
  function dosis(x) { return x.series + ' × ' + (x.conteo === 'por_tiempo' ? x.segundos + ' s' : x.conteo === 'rango' ? x.repeticiones + '–' + x.repeticionesHasta : x.conteo === 'las_que_salgan' ? 'las que salgan' : x.repeticiones); }
  function filaCarga(s, di, i, rev) {
    var r = a.rutFirmada(s), x = r.dias[di].ejercicios[i], B = EJ[x.ejercicioId], m = B.maq ? MQ[B.maq] : null, o;
    o = '<div class="crow"><span class="ft"><b>' + h(B.n) + '</b><span>' + (m ? h(m.nombre + ' · ' + m.codigo) : h(B.elem || '')) + ' · ' + dosis(x) + '</span></span>';
    if (!cargable(x)) return o + '<span class="fuente">Sin carga: no lleva peso.</span></div>';
    var puesta = !!x.cargaPor, v = puesta ? x.cargaKg : (x.cargaKg != null ? x.cargaKg : B.kg0);
    o += '<div class="stpr"><button class="pm" data-a="nuKg" data-di="' + di + '" data-i="' + i + '" data-d="-1" aria-label="Menos: ' + h(B.n) + '">−</button><button class="cval' + (puesta ? '' : ' hueco') + '" data-a="nuKg" data-di="' + di + '" data-i="' + i + '" data-d="0" aria-label="' + (puesta ? 'Carga de ' : 'Confirmar la carga de partida de ') + h(B.n) + ': ' + num(v) + ' kg">' + num(v) + ' kg</button><button class="pm" data-a="nuKg" data-di="' + di + '" data-i="' + i + '" data-d="1" aria-label="Más: ' + h(B.n) + '">+</button></div>';
    o += '<span class="fuente">' + (puesta ? h(nombreP(x.cargaPor)) + ' · ' + dia(x.cargaEn) + ' ' + hora(x.cargaEn) : 'Carga de partida de la sede: un toque en el valor la confirma') + '</span>';
    if (rev) { var sn = (N().snap[s.socioEvoId] || {})[di + ':' + i]; if (sn) o += '<span class="fuente ant">Antes: ' + (sn.kg != null ? num(sn.kg) + ' kg · ' + h(nombreP(sn.por)) + ' · ' + a.fch(ymd(sn.en)) : 'sin carga puesta') + '</span>'; }
    return o + '</div>';
  }
  T.vistas.cargas = function () {
    var c = C().c, s = c && a.socio(c.id), r = s && a.rutFirmada(s);
    if (!s) return '<div class="v"><div class="caja vacio"><b>No hay un socio abierto.</b><button class="btn" data-a="nuAtras">Volver</button></div></div>';
    var cab = '<div class="cab"><button class="btn atras" data-a="nuAtras">‹ ' + (c.volver === 'alumno' ? h(s.nombre) : 'Por hacer') + '</button><span class="av g">' + ini(s) + '</span><span class="ft"><h1>Cargas de ' + h(s.nombre) + '</h1><span>' + (esNuevo(s) ? FASE[fase(s)] + ' · semana ' + a.semana(s) : '') + (c.rev ? ' · revisión' : '') + '</span></span></div>';
    if (!r) return '<div class="v carg">' + cab + '<div class="col cargas"><div class="caja vacio"><b>Todavía no tiene rutina firmada.</b><span>Las cargas se ponen sobre una rutina firmada.</span></div></div></div>';
    if (c.dia == null || !r.dias[c.dia]) { var pd = diasPend(r); c.dia = pd.length ? pd[0] : 0; }
    var idx = c.rev ? r.dias.map(function (d, i) { return i; }) : [c.dia], o = '<div class="v carg">' + cab + '<div class="col cargas" data-sc="c1">';
    if (!c.rev) o += '<div class="seg dtab" role="group" aria-label="Día">' + r.dias.map(function (d, i) { var t = totalCargas(r, i); return '<button class="' + (c.dia === i ? 'on' : '') + '" data-a="nuDia" data-i="' + i + '" aria-pressed="' + (c.dia === i) + '">Día ' + d.clave + '<small>' + (t.n && t.p === t.n ? 'puestas' : t.p + ' de ' + t.n) + '</small></button>'; }).join('') + '</div>';
    idx.forEach(function (di) {
      var d = r.dias[di], t = totalCargas(r, di), ult = 0;
      d.ejercicios.forEach(function (x) { if (x.cargaEn && x.cargaEn > ult) ult = x.cargaEn; });
      o += '<span class="lbl sec">Día ' + d.clave + ' · ' + (t.n && t.p === t.n ? 'puestas el ' + a.fch(ymd(ult)) : t.p ? t.p + ' de ' + t.n + ' puestas' : 'por poner') + '</span>';
      d.ejercicios.forEach(function (x, i) { o += filaCarga(s, di, i, c.rev); });
    });
    o += '<span class="fuente">En gris, la carga de partida de la sede: un toque en el valor la confirma, y − y + la mueven un escalón. Cada toque guarda; no hay que firmar. Las cargas quedan con quién y cuándo, aparte de quién firmó la rutina (' + h(nombreP(r.personaId)) + ', el ' + a.fch(r.fecha) + ').</span></div></div>';
    return o;
  };
  T.hojas.nuPase = function () {
    var s = a.socio(S().hoja.id);
    return '<div class="hc"><div class="hh"><h2>¿' + h(s.nombre) + ' pasa a anotar sus kilos?</h2><button class="btn" data-a="hojaX">Cerrar</button></div><p>Hoy toca Listo y la app anota que hizo el ejercicio; la carga la pone un profe. Si pasa a anotar, la app le deja poner sus kilos y repeticiones. Se puede volver atrás desde “Cómo registra”.</p>' +
      '<div class="fl"><button class="btn pri alto" data-a="nuPase" data-v="anota" data-id="' + s.socioEvoId + '">Sí, pasa a anotar</button><button class="btn alto" data-a="nuPase" data-v="no" data-id="' + s.socioEvoId + '">Todavía no</button></div>' +
      '<span class="fuente">Si no pasa, sigue en “Solo Listo” sin plazo y te aparece en Por hacer; a los 14 días, a todos los profes de la sede. Nunca lo ve él en su app.</span></div>';
  };
  T.hojas.nuOferta = function () {
    var s = a.socio(S().hoja.id), r = a.rutFirmada(s), p = r ? diasPend(r) : [], cl = p.length ? r.dias[p[0]].clave : 'A';
    return '<div class="hc"><div class="hh"><h2>Rutina firmada</h2><button class="btn" data-a="hojaX">Más tarde</button></div><p>' + h(s.nombre) + ' ya la ve en su app, con tu nombre. Sus cargas todavía no están: se ponen en la sala, máquina por máquina.</p>' +
      '<div class="fl"><button class="btn pri alto" data-a="nuOfertaSi" data-id="' + s.socioEvoId + '" data-dia="' + (p.length ? p[0] : 0) + '">Poner las cargas del día ' + cl + '</button></div></div>';
  };

  // ---------- Acciones ----------
  function cargarSocio(id, o) { var c = C(); c.c = { id: +id, dia: o.dia == null ? null : o.dia, rev: !!o.rev, volver: o.volver }; S().socio = +id; S().vista = 'cargas'; guardarDonde(); }
  function guardarDonde() { var c = C().c; if (yo() && c) N().donde[yo()] = { id: c.id, dia: c.dia, rev: c.rev, volver: c.volver }; }
  // T51: lo que viaja en el enlace de la rutina: quién estuvo con el socio y cuántos días atrás (un acto de un profe, con su nombre)
  a.estuvoPaquete = function (s) { var hoy = a.hoy(); return (N().estuvo[s.socioEvoId] || []).slice(-5).map(function (e) { return { por: nombreP(e.por), da: Math.max(0, a.entre(ymd(e.en), hoy)) }; }); };
  A.nuEstuve = function (d) {
    var s = a.socio(d.id), n = N(), l = n.estuvo[s.socioEvoId] = n.estuvo[s.socioEvoId] || [];
    if (!estuvoHoy(s).some(function (e) { return e.por === yo(); })) l.push({ por: yo(), en: Date.now(), como: null, linea: '' });
    C().como = s.socioEvoId;
    if (d.ficha) a.toast('Anotado: estuviste con ' + s.nombre + '.');
  };
  A.nuComoAbre = function (d) { C().como = +d.id; };
  A.nuComo = function (d) { var e = estuvoHoy(a.socio(d.id)).filter(function (q) { return q.por === yo(); })[0]; if (e) e.como = e.como === d.v ? null : d.v; };
  A.nuComoX = function () { C().como = null; };
  A.nuDeshace = function (d) { var n = N(), l = n.estuvo[+d.id] || []; n.estuvo[+d.id] = l.filter(function (e) { return !(e.por === yo() && ymd(e.en) === a.hoy()); }); C().como = null; };
  A.nuAbre = function (d) { var s = S(); s.socio = +d.id; s.vista = 'alumno'; s.desde = 'hacer'; s.motivo = null; s.ed = null; };
  A.nuCargas = function (d) { cargarSocio(d.id, { volver: d.v === 'alumno' ? 'alumno' : 'hacer', rev: !!d.rev }); };
  A.nuAtras = function () { var c = C().c, s = S(); if (yo()) delete N().donde[yo()]; if (c && c.volver === 'alumno') { s.vista = 'alumno'; s.socio = c.id; } else { s.vista = s.desde && T.vistas[s.desde] ? s.desde : 'hacer'; s.socio = null; } C().c = null; };
  A.nuDia = function (d) { C().c.dia = +d.i; guardarDonde(); };
  A.nuKg = function (d) {
    var c = C().c, s = a.socio(c.id), r = a.rutFirmada(s), x = r.dias[+d.di].ejercicios[+d.i], B = EJ[x.ejercicioId], base = x.cargaPor ? x.cargaKg : (x.cargaKg != null ? x.cargaKg : B.kg0), sn = N().snap, k = d.di + ':' + d.i, v;
    if (c.rev) { sn[s.socioEvoId] = sn[s.socioEvoId] || {}; if (!sn[s.socioEvoId][k]) sn[s.socioEvoId][k] = { kg: x.cargaPor ? x.cargaKg : null, por: x.cargaPor, en: x.cargaEn }; }
    v = +d.d === 0 ? base : Math.max(B.paso, Math.min(400, Math.round((base + (+d.d) * B.paso) * 2) / 2));
    x.cargaKg = v; x.cargaPor = yo(); x.cargaEn = Date.now();   // cada toque guarda; r.personaId (quién firmó) no cambia
    guardarDonde();
  };
  A.nuTilda = function (d) { var l = N().lista, id = +d.id; l[id] = l[id] || {}; l[id][d.k] = !l[id][d.k]; };
  A.nuReg = function (d) { var s = a.socio(d.id); if (reg(s).v === d.v) return true; N().registro[s.socioEvoId] = { v: d.v, por: yo(), en: Date.now() }; a.toast({ solo_listo: s.nombre + ' vuelve a “Solo Listo”.', anota: s.nombre + ' pasa a anotar sus kilos.', avanzado: s.nombre + ' queda como avanzado.' }[d.v]); };
  A.nuPaseAbre = function (d) { S().hoja = { t: 'nuPase', id: +d.id }; };
  A.nuPase = function (d) {
    var s = a.socio(d.id); S().hoja = null;
    if (d.v === 'anota') { N().registro[s.socioEvoId] = { v: 'anota', por: yo(), en: Date.now() }; a.toast(s.nombre + ' pasa a anotar sus kilos.'); }
    else a.toast(s.nombre + ' sigue en “Solo Listo”. Te queda en Por hacer.');
  };
  A.nuOfertaSi = function (d) { S().hoja = null; cargarSocio(d.id, { volver: 'alumno', dia: +d.dia }); };
  A.nuManda = function (d) {
    var s = a.socio(d.id), k = s.socioEvoId + '|' + s.ultimaEntrada.fecha;
    N().mandado[k] = { por: yo(), en: Date.now(), via: 'el WhatsApp de Viva' };
    a.toast('Mandado a ' + s.nombre + ' por el WhatsApp de Viva, firmado con tu nombre. (En la maqueta es simulado.)');
  };
  // Al cerrar una revisión: la fase pasa cuando un profe la cierra, no por calendario; la de la semana 4 pregunta por el pase
  ['sigue', 'firmarOk'].forEach(function (k) {
    var o = A[k];
    A[k] = function (d, b) {
      var s = a.socio(S().socio), rv = s && a.revDe(s), nv = s && esNuevo(s), eraBorr = k === 'firmarOk', r = o(d, b);
      if (!s || !nv) return r;
      if (rv) {
        delete N().snap[s.socioEvoId];
        if (rv.semana === 4 || rv.semana === 8) {
          if (rv.semana === 4 && fase(s) === 'aprender') N().fase[s.socioEvoId] = 'sumar';
          if (rv.semana === 8 && fase(s) === 'sumar') N().fase[s.socioEvoId] = 'afirmar';
          N().lista[s.socioEvoId] = {};
        }
        if (rv.semana === 4 && reg(s).v === 'solo_listo') S().hoja = { t: 'nuPase', id: s.socioEvoId };
      } else if (eraBorr) {
        var rt = a.rutFirmada(s); if (rt && diasPend(rt).length) S().hoja = { t: 'nuOferta', id: s.socioEvoId };
      }
      return r;
    };
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (t.id !== 'nuLinea') return;
    var e = estuvoHoy(a.socio(t.dataset.id)).filter(function (q) { return q.por === yo(); })[0]; if (e) e.linea = t.value;
  });

  // ---------- Después de pintar: el número en la espera, el menú y volver donde estaba ----------
  var prevP = null, despues0 = T.despues;
  T.despues = function () {
    if (despues0) despues0();
    var s = S(), p = s.persona, el = $('#espera'), n, nodo;
    if (!p) {
      prevP = null; nodo = el.querySelector('.nsala'); if (nodo) nodo.remove();
      n = enSala().length;
      if (n && el.querySelector('.esph')) el.querySelector('.esph').insertAdjacentHTML('afterend', '<p class="nsala" role="status"><b>' + n + (n === 1 ? ' nuevo en la sala' : ' nuevos en la sala') + '</b><span>Hoy, en sus primeras semanas. El nombre aparece al entrar con tu PIN.</span></p>');
      return;
    }
    if (p !== prevP) {   // la tablet es compartida: al volver a entrar, el profe cae donde estaba
      prevP = p;
      var w = N().donde[p];
      if (w && s.vista === 'hacer' && a.socio(w.id)) { C().c = { id: w.id, dia: w.dia, rev: w.rev, volver: w.volver }; s.socio = w.id; s.vista = 'cargas'; a.render(); return; }
    }
    if (s.vista === 'cargas') Array.prototype.forEach.call(document.querySelectorAll('#menu .mi'), function (b) { b.classList.toggle('on', b.dataset.v === (s.desde || 'hacer')); });
  };

  // ---------- Panel de demo: los escenarios ----------
  function elProfe() { return yo() || LUCAS; }
  function nuevoSocio() {   // un socio inventado, copia de Lola Suárez con otro nombre
    var d = D(), id = 512061, ya = a.socio(id), l = a.socio(512020), s, r, rl;
    if (ya) return ya;
    s = a.clon(l); s.socioEvoId = id; s.nombre = 'Mateo'; s.apellido = 'Sosa'; s.fechaNacimiento = '1994-06-18'; s.fechaAlta = a.mas(a.hoy(), -20); s.entradas4Semanas = 5; s.sueleVenir = null; s.ultimaEntrada = null; s.vivapp.socioId = 'e5c20a7d91b3'; s.vivapp.sesiones = [];
    d.socios.push(s);
    rl = a.rutFirmada(l); r = a.clon(rl); r.id = 'rut_nu1'; r.socioEvoId = id; r.fecha = a.mas(a.hoy(), -19);
    r.dias.forEach(function (dd) { dd.ejercicios.forEach(function (x) { x.cargaKg = null; delete x.cargaPor; delete x.cargaEn; }); });
    d.rutinas.push(r);
    N().fase[id] = 'aprender'; N().registro[id] = { v: 'solo_listo', por: null, en: null }; N().lista[id] = { app: true };
    return s;
  }
  var demo0 = T.demo;
  T.demo = function () {
    var n = N(), l = enSala().length, pend = n.cola.filter(function (id) { return !n.entro[id]; }).length;
    return (demo0 ? demo0() : '') + '<span class="lbl">Socio nuevo (T49) · escenarios para la app del profe</span><p>Hoy en la sala: ' + l + (l === 1 ? ' nuevo' : ' nuevos') + '. La entrada del socio, en Viva, llega del molinete en el momento; acá la simula este panel.</p>' +
      '<div class="fl"><button class="btn" data-a="nuEntra"' + (pend ? '' : ' disabled') + '>Entra un socio nuevo</button><button class="btn" data-a="nuYa">Ya estuvo alguien con él</button></div>' +
      '<div class="fl"><button class="btn" data-a="nuNoVino">Uno no vino hace 7 días</button><button class="btn" data-a="nuSem4">Uno terminó la semana 4 sin pase</button></div>' +
      '<div class="fl"><button class="btn" data-a="nuSalaX">Vaciar la sala</button></div>';
  };
  function refrescar() { a.render(); if (!$('#demo').hidden) a.pintarDemo(); return true; }
  AD.nuEntra = function () {
    var n = N(), id = n.cola.filter(function (q) { return !n.entro[q]; })[0]; if (!id) return true;
    n.entro[id] = { t: Date.now() }; a.toast('Entró ' + nom(a.socio(id)) + ': aparece en Nuevos en la sala.'); return refrescar();
  };
  AD.nuYa = function () {
    var otro = yo() === CARO ? LUCAS : CARO, s = enSala().filter(function (q) { return !estuvoHoy(q).length; })[0] || enSala()[0];
    if (!s) { a.toast('No hay nadie en la sala: primero entra un socio nuevo.'); return refrescar(); }
    var n = N(); (n.estuvo[s.socioEvoId] = n.estuvo[s.socioEvoId] || []).push({ por: otro, en: Date.now(), como: 'Bien', linea: '' }); return refrescar();
  };
  AD.nuNoVino = function () {
    var s = nuevoSocio(), n = N(), d = D();
    d.asignaciones = d.asignaciones.filter(function (q) { return !(q.socioEvoId === s.socioEvoId && !q.hasta); });
    d.asignaciones.push({ id: 'asi_nu1', socioEvoId: s.socioEvoId, sedeId: s.sedeId, personaId: elProfe(), desde: a.mas(a.hoy(), -20), hasta: null, origen: 'alta_tomada', creadoPor: elProfe(), creadoEn: Date.now() });
    s.ultimaEntrada = { fecha: a.mas(a.hoy(), -8), hora: '18:30' }; s.entradaAnterior = a.mas(a.hoy(), -11); delete n.entro[s.socioEvoId];
    Object.keys(n.mandado).forEach(function (k) { if (k.split('|')[0] === String(s.socioEvoId)) delete n.mandado[k]; });
    a.toast('Mateo Sosa lleva 8 días sin entrar: aparece en No vinieron, en Por hacer de ' + nombreP(elProfe()) + '.'); return refrescar();
  };
  AD.nuSem4 = function () {
    var s = a.socio(511320), d = D(), n = N(), rv = d.revisiones.filter(function (q) { return q.socioEvoId === s.socioEvoId && q.estado === 'pendiente'; })[0];
    s.fechaAlta = a.mas(a.hoy(), -30); n.fase[s.socioEvoId] = 'sumar'; n.registro[s.socioEvoId] = { v: 'solo_listo', por: null, en: null };
    if (rv) { rv.estado = 'cerrada'; rv.resultado = 'sigue_igual'; rv.personaId = LUCAS; rv.cerradoEn = Date.now() - 2 * DIA; }
    a.toast('Carla Benítez terminó su semana 4 sin pase: aparece en Pasar a anotar.'); return refrescar();
  };
  AD.nuSalaX = function () { N().entro = {}; return refrescar(); };

  a.render();
})();
