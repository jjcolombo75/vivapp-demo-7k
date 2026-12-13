/* Vivapp · App del profe (T30) · tanda 1: entrar y salir, Por hacer, el alumno a la vista, armar y ajustar la rutina.
   En Viva vive dentro de Viva Gestión, como pestaña Rutinas: este prototipo es el modelo que se le entrega (pantallas, flujo, entidades y estados).
   Todo vive en memoria y se pierde al recargar. Los datos y su forma están en js/datos.js.
   Una regla de armado: al salir o cerrarse la sesión, #main queda vacío. Nada de un profe queda en la pantalla ni en el documento. */
(function () {
  var V = '18';   // versión publicada: también en index.html (?v=) y en la fila de T30 de docs/estado.md
  var PIN_DEMO = '1234';   // el ingreso (usuario, PIN, tablet compartida) lo resuelve Viva Gestión: el PIN no es un dato del modelo
  var VP = window.VP, DIA = VP.DIA, EJ = VP.EJ, MQ = VP.MAQUINAS, ymd = VP.ymd;
  var T2 = window.VPT2 = { vistas: {}, hojas: {} };   // la tanda 2 (buzón, mis alumnos, ejercicios, avisos) vive en js/tanda2.js y se engancha acá
  function $(s, r) { return (r || document).querySelector(s); }
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clon(o) { return JSON.parse(JSON.stringify(o)); }
  function num(n) { return String(n).replace('.', ','); }
  function lista(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }
  function ini(o) { return (o.nombre[0] + (o.apellido ? o.apellido[0] : '')).toUpperCase(); }   // T-R v182: el socio de prueba puede llamarse con un apodo, sin apellido
  function nom(o) { return o.nombre + (o.apellido ? ' ' + o.apellido : ''); }

  // ---------- Fechas. Días: texto "AAAA-MM-DD" (así llegan de viva-datos). Momentos: milisegundos. ----------
  var DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], DL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], ME = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function hoy() { return ymd(Date.now()); }
  function aFecha(x) { if (typeof x !== 'string') return new Date(x); var p = x.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function entre(a, b) { return Math.round((aFecha(b) - aFecha(a)) / DIA); }   // días de a hasta b
  function mas(d, n) { return ymd(aFecha(d).getTime() + n * DIA); }
  function fch(x) { var d = aFecha(x); return DS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
  function fchL(x) { var d = aFecha(x); return DL[d.getDay()] + ' ' + d.getDate() + ' de ' + ME[d.getMonth()]; }
  function haceD(d) { var n = entre(d, hoy()); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días'; }
  function hace(t) { var d = Date.now() - t; if (d < 5 * 6e4) return 'recién'; if (d < 36e5) return 'hace ' + Math.round(d / 6e4) + ' min'; return haceD(ymd(t)) === 'hoy' ? 'hace ' + Math.round(d / 36e5) + ' h' : haceD(ymd(t)); }
  // La fecha de alta llega como día, sin hora y con 3 a 27 horas de atraso: los vencimientos se cuentan en días.
  function vence(d) {
    var n = entre(hoy(), d);
    if (n < 0) return { txt: n === -1 ? 'Venció ayer' : 'Venció hace ' + (-n) + ' días', cls: 'peligro' };
    if (n === 0) return { txt: 'Vence hoy', cls: 'aviso' };
    return { txt: n === 1 ? 'Vence mañana' : 'Vence en ' + n + ' días', cls: '' };
  }

  // ---------- Estado ----------
  var D, S, BORR, DEMO = { forma: 'auto', tema: 'oscuro', cierre: 180, reloj: false, prueba: null, res: [] }, uso = Date.now(), nid = 0;
  function reiniciar() {
    D = VP.crear(Date.now());
    S = { persona: null, vista: 'hacer', socio: null, motivo: null, pinDe: null, pin: '', pinMal: false, cerro: false, ed: null, hoja: null, desde: 'hacer' };
    BORR = {};   // rutinas en estado borrador, por persona y socio: se guardan solas en cada cambio
  }
  function socio(id) { id = +id; return D.socios.filter(function (s) { return s.socioEvoId === id; })[0]; }
  function persona(id) { return VP.PERSONAS.filter(function (p) { return p.personaId === id; })[0]; }
  function asig(s) { return D.asignaciones.filter(function (a) { return a.socioEvoId === s.socioEvoId && !a.hasta; })[0]; }
  function profeDe(s) { var a = asig(s); return a ? a.personaId : null; }
  function rutFirmada(s) { return D.rutinas.filter(function (r) { return r.socioEvoId === s.socioEvoId && r.estado === 'firmada'; })[0]; }
  function rutIA(s) { return D.rutinas.filter(function (r) { return r.socioEvoId === s.socioEvoId && r.estado === 'borrador' && r.origen.tipo === 'ia'; })[0]; }
  function rutDe(s) { return rutFirmada(s) || rutIA(s) || null; }
  // Tanda 3 (3/12) · la rutina vigente, y de dónde y desde cuándo le llega al profe un socio sin rutina (huecos 2 y 8 del mapa de procesos, R1)
  function rutVigente(s) { var r = rutFirmada(s); return r && r.vigenteHasta && entre(hoy(), r.vigenteHasta) >= 0 ? r : null; }
  function vuelve(s) {   // socio de años que vuelve: primera entrada después de 8 semanas o más (EVO, al día siguiente), o "Retomo" al terminar el onboarding (Vivapp, al momento)
    var r = rutFirmada(s), u = s.ultimaEntrada, an = s.entradaAnterior, ev = u && an && entre(an, u.fecha) >= 56 ? u.fecha : null, ap = r && !rutVigente(s) && s.vivapp.onboardingEn && s.vivapp.perfil.experiencia === 'retomo' ? ymd(s.vivapp.onboardingEn) : null;
    if (!ev && !ap) return null;
    return { desde: ev && ap ? (ev < ap ? ev : ap) : ev || ap, semanas: an ? Math.floor(entre(an, (u && u.fecha) || hoy()) / 7) : null, entro: u && ev ? u.fecha : null, app: !!ap, ultima: r };
  }
  function plan(s) {   // hueco 9 (tanda 3): en pausa sigue siendo tu alumno y su rutina no vence mientras dura; de baja, deja de serlo y su rutina queda guardada
    if (s.estadoPlan === 'pausa') return { pausa: true, txt: 'Plan en pausa hasta el ' + fch(s.planHasta) };
    if (s.estadoPlan === 'baja') return { baja: true, txt: 'Dio de baja el ' + fch(s.planDesde) };
    return null;
  }
  function anotoHoy(s) { return !!s.vivapp.onboardingEn && ymd(s.vivapp.onboardingEn) === hoy() && s.fechaAlta === hoy(); }
  function llega(s) { var v = vuelve(s); return s.vivapp.betaDesde || (v && v.desde) || (anotoHoy(s) ? hoy() : s.fechaAlta); }   // desde ahí corre el plazo de 2 días
  function hayBase(s) { return VP.BASE.some(function (b) { return b.experiencia.indexOf(s.vivapp.perfil.experiencia) >= 0; }); }
  function porQue(s) {
    var v = vuelve(s);
    if (s.vivapp.betaDesde) return 'Voluntario del beta desde el ' + fch(s.vivapp.betaDesde) + ' · pasale a la app la rutina que hace hoy';
    if (v) return 'Vuelve' + (v.semanas ? ' después de ' + v.semanas + ' semanas' : '') + (v.entro ? ' · entró el ' + fch(v.entro) : ' · lo contó en la app');
    if (anotoHoy(s)) return 'Se anotó hoy · terminó el onboarding en la app a las ' + new Date(s.vivapp.onboardingEn).toTimeString().slice(0, 5);
    return 'Alta del ' + fch(s.fechaAlta);
  }
  function rutDeUltima(s) {   // desde su última, vencida: los mismos ejercicios y sus cargas como punto de partida, para que el profe las ajuste (T-R v13, la prueba de Papu, M1: antes llegaban vacías)
    var r = clon(rutFirmada(s)); r.origen = { tipo: 'ultima', de: r.fecha, vencio: r.vigenteHasta }; return r;
  }
  function pedidosDe(s) { return D.pedidos.filter(function (p) { return p.socioEvoId === s.socioEvoId; }); }
  function revDe(s) { return D.revisiones.filter(function (r) { return r.socioEvoId === s.socioEvoId && r.estado === 'pendiente'; })[0]; }
  function edad(s) { if (!s.fechaNacimiento) return null; var n = aFecha(s.fechaNacimiento), t = new Date(), e = t.getFullYear() - n.getFullYear(); if (t.getMonth() < n.getMonth() || (t.getMonth() === n.getMonth() && t.getDate() < n.getDate())) e--; return e; }
  function semana(s) { return Math.floor(entre(s.fechaAlta, hoy()) / 7) + 1; }
  function cuida(s) { var c = s.vivapp.cuidar; return c && c.consiente === 'profe' && profeDe(s) === S.persona ? c : null; }   // solo si el socio consintió que lo vea su profe, y solo su profe

  // ---------- La rutina ----------
  function nombre(r) { return r.titulo + ' · ' + r.dias.length + (r.dias.length === 1 ? ' día' : ' días'); }
  function nomDia(d) {
    var g = []; d.ejercicios.forEach(function (x) { var gg = EJ[x.ejercicioId].g; if (g.indexOf(gg) < 0) g.push(gg); });
    if (!g.length) return 'Sin ejercicios'; if (g.length >= 4) return 'Cuerpo completo';
    var t = lista(g).toLowerCase(); return t[0].toUpperCase() + t.slice(1);
  }
  function reps(x) { return x.conteo === 'por_tiempo' ? x.segundos + ' s' : x.conteo === 'rango' ? x.repeticiones + '–' + x.repeticionesHasta : x.conteo === 'las_que_salgan' ? 'las que salgan' : String(x.repeticiones); }
  function carga(x) { var b = EJ[x.ejercicioId]; if (!b.paso) return ''; if (x.variante === 'por_serie' && x.cargasKg && x.cargasKg.length > 1) return x.cargasKg.map(num).join('-') + ' kg'; return x.cargaKg ? num(x.cargaKg) + ' kg' : b.kg0 ? 'carga a probar' : 'sin carga'; }
  var VARI = [[null, 'Igual'], ['sube', 'Sube en cada serie'], ['baja_ultima', 'Baja en la última'], ['por_serie', 'Serie por serie']];   // T50: serie por serie, un peso por serie (la pirámide)
  function variTxt(x) { return x.variante === 'sube' ? 'sube en cada serie' : x.variante === 'baja_ultima' ? 'baja en la última' : ''; }
  function pres(x) { var c = carga(x), v = variTxt(x); return x.series + ' × ' + reps(x) + (c ? ' · ' + c : '') + (v ? ' · ' + v : ''); }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function minEx(x) { var t = x.conteo === 'por_tiempo' ? x.segundos : (x.conteo === 'rango' ? x.repeticionesHasta : x.repeticiones || 12) * 3.5; return (x.series * (t + x.descansoSeg) + 45) / 60; }
  function minDia(d, corta) {
    var m = 0; d.ejercicios.forEach(function (x) { if (!corta || x.enVersionCorta) m += minEx(x); });
    if (d.activacion.activa) m += d.activacion.minutos; if (!corta && d.cardio.activo) m += d.cardio.minutos; return Math.round(m);
  }
  function nCorta(d) { return d.ejercicios.filter(function (x) { return x.enVersionCorta; }).length; }
  function tocaZona(k, c) { return !!c && EJ[k].z.indexOf(c.zona) >= 0; }
  function maqDe(k) { var b = EJ[k]; return b.maq ? MQ[b.maq] : null; }
  function donde(k) { var m = maqDe(k); return m ? m.nombre + ' · ' + m.codigo : EJ[k].elem; }
  function ubi(k) { var m = maqDe(k); return m ? m.ubicacion : EJ[k].ubi; }
  function fuera(k) { var m = maqDe(k); return !!m && m.estado === 'fuera_de_servicio'; }
  function mejorBase(s) {
    var p = s.vivapp.perfil, mejor = null, pts = -99;
    VP.BASE.forEach(function (b) {
      var n = (b.experiencia.indexOf(p.experiencia) >= 0 ? 4 : 0) + (b.diasPorSemana === p.diasPorSemana ? 3 : -Math.abs(b.diasPorSemana - p.diasPorSemana)) + (!b.objetivos.length ? 1 : b.objetivos.some(function (o) { return p.objetivos.indexOf(o) >= 0; }) ? 2 : 0);
      if (n > pts) { pts = n; mejor = b; }
    });
    return mejor;
  }
  function baseDe(id) { return VP.BASE.filter(function (b) { return b.id === id; })[0]; }
  function rutDeBase(b, f) { f = f || 1; return { titulo: b.titulo, origen: { tipo: 'base', id: b.id, fase: f }, dias: b.d(f) }; }
  function origenTxt(r) {
    var o = r.origen || {}, b;
    if (o.tipo === 'base') { b = baseDe(o.id); var fa = b.fases[(o.fase || 1) - 1]; return 'Base de Viva · ' + b.titulo + ' · ' + b.bajada + ' · fase ' + fa.fase + ', ' + fa.nombre.toLowerCase() + ' (semanas ' + fa.semanas[0] + ' a ' + fa.semanas[1] + ')'; }
    if (o.tipo === 'ia') return 'Hecha con IA cuando se anotó · sin validar';
    if (o.tipo === 'ultima') return 'Desde su última · firmada el ' + fch(o.de) + ', venció el ' + fch(o.vencio) + ' · sus cargas, para ajustar';
    if (o.tipo === 'plantilla') return 'Desde una tuya · ' + o.de;
    if (o.tipo === 'copia') return 'Copiada de la de ' + o.de;
    if (o.tipo === 'cero') return 'De cero';
    return 'Su rutina actual';
  }
  function chip(t, cls) { return '<span class="chip' + (cls ? ' ' + cls : '') + '">' + t + '</span>'; }
  var DEV = '<span class="chip de" title="Vive en Vivapp; Viva Gestión lo consulta, no lo guarda">de Vivapp</span>';

  // ---------- Por hacer: lo mío, ordenado por lo que vence ----------
  function pendientes(pid) {
    var out = [];
    D.socios.forEach(function (s) {
      if (profeDe(s) !== pid || plan(s)) return;   // en pausa o de baja no le aparece nada en Por hacer
      var c = cuida(s), r = rutVigente(s), ia = rutIA(s), rv = revDe(s), pl = vence(mas(llega(s), 2));
      if (!r && !ia) out.push({ s: s, m: 'armar', q: s.vivapp.betaDesde || vuelve(s) ? porQue(s) : 'Rutina por armar · ' + (anotoHoy(s) ? 'se anotó hoy, por la app' : 'alta del ' + fch(s.fechaAlta) + ', por ' + VP.VIA[s.vivapp.via]), cu: pl, ord: mas(llega(s), 2), b: 'Armar' });
      else if (!r) out.push({ s: s, m: 'validar', q: 'Rutina hecha con IA cuando se anotó · por validar', cu: vence(mas(s.fechaAlta, 2)), ord: mas(s.fechaAlta, 2), b: 'Revisar' });
      else if (entre(hoy(), r.vigenteHasta) < 7) out.push({ s: s, m: 'renovar', q: 'Rutina por renovar · vale hasta el ' + fch(r.vigenteHasta), cu: vence(r.vigenteHasta), ord: r.vigenteHasta, b: 'Renovar' });
      if (rv) out.push({ s: s, m: 'revision', q: rv.tipo === 'diez_minutos' ? 'Diez minutos con ' + s.nombre + ' · voluntario, a las 2 o 3 semanas de su primera sesión' : 'Revisión de la semana ' + rv.semana + ' · con ' + s.nombre + ' adelante', cu: vence(rv.hasta), ord: rv.hasta, b: 'Abrir' });
    });
    return out.sort(function (a, b) { return a.ord < b.ord ? -1 : a.ord > b.ord ? 1 : 0; });
  }
  function sinProfe() { return D.socios.filter(function (s) { return !asig(s) && !rutVigente(s) && !rutIA(s) && !plan(s); }).sort(function (a, b) { return llega(a) < llega(b) ? -1 : 1; }); }
  function fila(it, i) {
    return '<div class="fila"><span class="av">' + ini(it.s) + '</span><span class="ft"><b>' + h(nom(it.s)) + '</b><span>' + h(it.q) + '</span></span>' + chip(it.cu.txt, it.cu.cls) +
      '<button class="btn' + (i === 0 ? ' pri' : '') + '" data-a="abrir" data-id="' + it.s.socioEvoId + '" data-m="' + it.m + '">' + it.b + '</button></div>';
  }
  function vHacer() {
    var its = pendientes(S.persona), sp = sinProfe(), bs = BORR[S.persona] || {}, bk = Object.keys(bs).filter(function (id) { return bs[id].cambios > 0; }), o = '';   // abrir y volver sin tocar nada no deja nada a medio hacer
    o += '<div class="v hacer"><div class="col" data-sc="h1"><div class="tit"><h1>Por hacer</h1><span class="muted">' + fchL(Date.now()) + '</span></div>' + (T2.hacerArriba ? T2.hacerArriba() : '');
    bk.forEach(function (id) {
      var b = bs[id], s = socio(id);
      o += '<div class="caja medio"><span class="ft"><b>A medio hacer: la rutina de ' + h(s.nombre) + '</b><span>Se guardó sola ' + hace(b.t) + '. Seguí donde dejaste.</span></span><button class="btn" data-a="borrX" data-id="' + id + '">Descartar</button><button class="btn pri" data-a="borr" data-id="' + id + '">Seguir</button></div>';
    });
    o += its.length ? '<div class="caja filas">' + its.map(function (it, i) { return fila(it, bk.length ? 1 : i); }).join('') + '</div>' : '<div class="caja vacio"><b>Nada por hacer.</b><span>Cuando haya un alta, un pedido o una rutina por vencer de tus alumnos, aparece acá.</span></div>';
    o += '<p class="fuente">Las altas y las entradas llegan de EVO de un día para el otro; si el socio termina el onboarding en la app, aparece en el momento. Pedidos y vencimientos, al momento.</p></div>';
    o += '<div class="col lado" data-sc="h2"><div class="tit"><h2>De la sede, sin profe</h2></div><p class="muted">Altas y socios que vuelven, sin profe. El que lo toma queda como su profe.</p>';
    o += sp.length ? '<div class="caja filas">' + sp.map(function (s) {
      var cu = vence(mas(llega(s), 2));
      return '<div class="fila"><span class="av">' + ini(s) + '</span><span class="ft"><b>' + h(nom(s)) + '</b><span>' + h(porQue(s)) + '</span>' + chip(cu.txt, cu.cls) + '</span><button class="btn" data-a="tomar" data-id="' + s.socioEvoId + '">Tomar</button></div>';
    }).join('') + '</div>' : '<div class="caja vacio"><span>No hay nadie sin profe.</span></div>';
    return o + (T2.hacerLado ? T2.hacerLado() : '') + '</div></div>';
  }

  // ---------- El alumno a la vista ----------
  function chips(s) {
    var p = s.vivapp.perfil, c = cuida(s);
    return chip(h(p.objetivos.map(function (k) { return VP.OBJETIVO[k]; }).join(' · '))) + chip(p.diasPorSemana + ' días por semana') + chip(VP.EXPERIENCIA[p.experiencia]) + (c ? chip('Cuidar: ' + c.zona + ' ' + c.lado, 'aviso') : '');
  }
  function rutHtml(r, c) {
    return r.dias.map(function (d) {
      return '<div class="diab"><b class="letra">' + d.clave + '</b><span class="ft"><b>' + nomDia(d) + '</b><span>' + d.ejercicios.length + ' ejercicios · ≈ ' + minDia(d) + ' min' + (nCorta(d) ? ' · corta ≈ ' + minDia(d, true) + ' min' : '') + '</span></span></div><ul class="exl">' +
        d.ejercicios.map(function (x) { var k = x.ejercicioId; return '<li' + (tocaZona(k, c) ? ' class="cui"' : '') + '><span>' + h(EJ[k].n) + (x.unidoAlSiguiente ? ' <i>+ el de abajo</i>' : '') + (fuera(k) ? ' ' + chip('máquina fuera de servicio', 'peligro') : '') + '</span><span>' + pres(x) + '</span></li>'; }).join('') + '</ul>';
    }).join('');
  }
  function vAlumno() {
    var s = socio(S.socio), r = rutDe(s), firmada = r && r.estado === 'firmada', c = cuida(s), sem = semana(s), rv = revDe(s), ed = edad(s), o = '', ban = '', pa = persona(profeDe(s));
    var ant = D.rutinas.filter(function (x) { return x.socioEvoId === s.socioEvoId && x.estado === 'reemplazada' && x.firmadaEn; }).length;
    o += '<div class="v alu"><div class="cab"><button class="btn atras" data-a="atras">‹ ' + ({ alumnos: 'Mis alumnos', buzon: 'Buzón' }[S.desde] || 'Por hacer') + '</button><span class="av g">' + ini(s) + '</span><span class="ft"><h1>' + h(nom(s)) + '</h1><span>' + (ed != null ? ed + ' años · ' : '') + (sem <= 8 ? 'semana ' + sem + ' en Viva' : 'en Viva desde ' + ME[aFecha(s.fechaAlta).getMonth()]) + ' · se anotó por ' + VP.VIA[s.vivapp.via] + (!pa ? ' · sin profe' : pa.personaId !== S.persona ? ' · alumno de ' + h(nom(pa)) : '') + '</span></span>' +
      '<span class="resp"><span class="lbl">Lo que contó en el onboarding ' + DEV + '</span><span class="chs">' + chips(s) + '</span><span class="fuente">La app le dijo que su profe lo puede ver.</span></span></div>';
    var pl = plan(s);
    if (pl) ban = '<div class="ban"><span class="ft"><b>' + pl.txt + '</b><span>' + (pl.pausa ? 'Sigue siendo tu alumno. Su rutina no vence mientras dura la pausa y no te aparece en Por hacer.' : 'Ya no es tu alumno: su rutina queda guardada. Lo que tenga abierto en el buzón se cierra con “No sigue en el gimnasio”.') + '</span></span></div>';
    else if (rv) ban = '<div class="ban"><span class="ft"><b>' + (rv.tipo === 'diez_minutos' ? 'Diez minutos con ' + h(s.nombre) : 'Revisión de la semana ' + rv.semana) + '</b><span>Con ' + h(s.nombre) + ' adelante: mirá sus sesiones y sus cargas, y decidí si la rutina cambia.' + (rv.tipo === 'diez_minutos' ? ' Al cerrarla, ve en su app que la revisaste y cuándo.' : '') + '</span></span><button class="btn" data-a="sigue">Sigue igual</button><button class="btn pri" data-a="ajustar">Ajustar la rutina</button></div>';
    else if (firmada && entre(hoy(), r.vigenteHasta) < 7) ban = '<div class="ban"><span class="ft"><b>Su rutina vale hasta el ' + fch(r.vigenteHasta) + '</b><span>' + vence(r.vigenteHasta).txt + '. Lleva ' + Math.round(entre(r.fecha, hoy()) / 7) + ' semanas con la misma.</span></span><button class="btn pri" data-a="nueva">Armar la nueva</button></div>';
    o += ban + (T2.alumnoPrueba ? T2.alumnoPrueba(s) : '') + '<div class="cols"><div class="col" data-sc="a1">';
    // Su rutina
    if (!r) o += '<div class="caja vacio grande"><b>Todavía no tiene rutina.</b><span>Arranca en la base de Viva que corresponde a lo que contó; la ajustás y la firmás.</span><button class="btn pri alto" data-a="armar">Armar su rutina</button></div>';
    else {
      o += '<div class="caja rut"><div class="rh"><span class="ft"><span class="lbl">Su rutina ' + (firmada ? chip('firmada', 'exito') : chip('por validar', 'aviso')) + '</span><b class="rn">' + h(nombre(r)) + '</b><span>' + (firmada ? 'La firmó ' + h(nom(persona(r.personaId))) + ' el ' + fch(r.fecha) + ' · vale hasta el ' + fch(r.vigenteHasta) + (ant ? ' · ' + ant + (ant === 1 ? ' anterior guardada' : ' anteriores guardadas') : '') : 'Hecha con IA cuando se anotó. No la usa hasta que un profe la firme.') + '</span></span>' +
        (firmada ? '<button class="btn" data-a="nueva">Armar otra</button><button class="btn' + (ban ? '' : ' pri') + '" data-a="ajustar">Ajustar</button>' : '<button class="btn pri" data-a="armar">Revisar y firmar</button>') + '</div>' + (firmada && r.nota ? '<div class="rnota"><span class="lbl">Tu nota · ' + h(nom(persona(r.nota.personaId))) + ' · ' + fch(r.nota.fecha) + '</span><p>' + h(r.nota.texto) + '</p></div>' : '') + rutHtml(r, c) + '</div>';
    }
    o += '</div><div class="col" data-sc="a2">';
    if (c) o += '<div class="caja cuidar"><span class="lbl">Pidió que lo cuides ' + DEV + '</span><b>' + c.zona[0].toUpperCase() + c.zona.slice(1) + ' ' + c.lado + ' · desde el ' + fch(c.desde) + '</b><p>“' + h(c.texto) + '”</p><span class="fuente">Lo ves porque eligió “Guardar y que lo vea ' + h(pa ? pa.nombre : 'mi profe') + '”. En su rutina, lo que carga esa zona va marcado.</span></div>';
    o += T2.alumnoBuzon ? T2.alumnoBuzon(s) : '';
    // Sus sesiones
    var ses = s.vivapp.sesiones;
    o += '<div class="caja"><span class="lbl">Sus sesiones ' + DEV + '</span>';
    if (!ses.length) o += '<p class="muted">Todavía no registró ninguna.</p>';
    else o += '<div class="ses">' + ses.slice(0, 6).map(function (x, i) {   // T50: sin el esfuerzo del cierre (salió el 6/12); con las series, se abre su detalle
      var t = '<span class="sf">' + fch(x.fecha) + '</span><b class="letra ch">' + x.dia + '</b><span class="st">' + (x.modo === 'voy_solo' ? 'Voy solo · entrenó' : x.hechos + ' de ' + x.de + ' ejercicios' + (x.minutos != null ? ' · ' + x.minutos + ' min' : '')) + '</span>';
      return x.ej && x.ej.length ? '<button class="se" data-a="sesVer" data-i="' + i + '">' + t + '<span class="ver">Ver series ›</span></button>' : '<div class="se">' + t + '</div>';
    }).join('') + '</div>';
    o += '<span class="fuente">Lo que registró en la app (declarado). Entradas por el molinete en 4 semanas: ' + s.entradas4Semanas + ' (de EVO, hasta ayer).</span></div>';
    // Sus cargas
    var ks = [], cg = '';
    if (r) r.dias.forEach(function (d) { d.ejercicios.forEach(function (x) { if (ks.indexOf(x.ejercicioId) < 0) ks.push(x.ejercicioId); }); });
    ks.forEach(function (k) {
      var v = ses.filter(function (x) { return x.cargasKg && x.cargasKg[k] != null; }).map(function (x) { return x.cargasKg[k]; }).reverse();
      if (!v.length) return;
      var u = v.slice(-4), sube = u[u.length - 1] > u[0];
      cg += '<div class="cg"><span class="st">' + h(EJ[k].n) + '</span><span class="cv">' + u.map(function (n, i) { return '<i' + (i === u.length - 1 ? ' class="ult"' : '') + '>' + num(n) + '</i>'; }).join('') + '<em>kg</em></span>' + chip(sube ? 'sube' : 'igual', sube ? 'exito' : '') + '</div>';
    });
    o += '<div class="caja"><span class="lbl">Sus cargas ' + DEV + '</span>' + (cg ? '<div class="cgs">' + cg + '</div><span class="fuente">Últimas cuatro veces de cada ejercicio, solo de sesiones guiadas.</span>' : '<p class="muted">Sin cargas registradas todavía.</p>') + '</div>';
    return o + '</div></div></div>';
  }

  // ---------- Armar y ajustar ----------
  function nuevoEd(s, rut, motivo) {
    var snap = rut.dias.map(function (d) { return d.ejercicios.map(function (x) { return x.ejercicioId; }); });
    S.ed = { socio: s.socioEvoId, rut: { titulo: rut.titulo, origen: clon(rut.origen), dias: clon(rut.dias) }, dia: 0, sel: 0, motivo: motivo, base: snap, cambios: 0, t0: Date.now(), t: Date.now(), notaEd: false, notaTxt: '' };
    guardar(); S.vista = 'armar';
  }
  function guardar() { var e = S.ed; if (!e) return; e.t = Date.now(); (BORR[S.persona] = BORR[S.persona] || {})[e.socio] = e; }
  function cambio() { S.ed.cambios++; guardar(); }
  function PC() { return $('#app').classList.contains('pc'); }
  function TEL() { return $('#app').classList.contains('tel'); }   // T50: la forma de teléfono
  function sinKgs(x) { delete x.cargasKg; if (x.variante === 'por_serie') x.variante = null; }
  function stp(lbl, c, v, opt) {
    opt = opt || {};
    return '<div class="stp"><span class="lbl">' + lbl + '</span><div class="stpr"><button class="pm" data-a="st" data-c="' + c + '" data-d="-1" aria-label="Menos: ' + (opt.aria || lbl) + '"' + (opt.min ? ' disabled' : '') + '>−</button>' +
      '<input class="stpv' + (opt.txt ? ' txt' : '') + '" id="in-' + c + '" data-in="' + c + '" value="' + v + '" inputmode="decimal" autocomplete="off" aria-label="' + (opt.aria || lbl) + '"' + (PC() || TEL() || /^kgs?\d*$/.test(c) ? '' : ' readonly tabindex="-1"') + '>' +
      '<button class="pm" data-a="st" data-c="' + c + '" data-d="1" aria-label="Más: ' + (opt.aria || lbl) + '">+</button></div></div>';
  }
  function vistaSocio(r, i) {
    var d = r.dias[i], p = persona(S.persona), nt = S.hoja && S.hoja.t === 'firma' ? S.hoja.nota : null;
    return '<div class="tel"><span class="tlbl">Tu rutina hoy</span><b class="tdia">Día ' + d.clave + ' · ' + nomDia(d).toLowerCase() + '</b><span class="tby">Firmada por ' + h(p.nombre) + ' el ' + fch(hoy()) + ' · ' + d.ejercicios.length + ' ejercicios · ~' + minDia(d) + ' min</span>' +
      (S.hoja && S.hoja.t === 'firma' ? '<div class="tnota"><b>Nota de ' + h(p.nombre) + '</b><span>' + h(nt || '—') + '</span></div>' : '') +
      (d.activacion.activa ? '<span class="tsec">Activación</span><div class="tf"><span>Entrada en calor</span><span>' + d.activacion.minutos + '\'</span></div>' : '') +
      '<span class="tsec">Fuerza</span>' + (d.ejercicios.length ? d.ejercicios.map(function (x) { return '<div class="tf"><span>' + h(EJ[x.ejercicioId].n) + '</span><span>' + pres(x).replace(' · carga a probar', '').replace(' · sin carga', '') + '</span></div>'; }).join('') : '<div class="tf"><span>—</span><span></span></div>') +
      (d.cardio.activo ? '<span class="tsec">Cardio</span><div class="tf"><span>' + d.cardio.equipo + '</span><span>' + d.cardio.minutos + '\'</span></div>' : '') +
      (nCorta(d) ? '<span class="tcorta">Versión de 30 min: ' + nCorta(d) + ' ejercicios</span>' : '') + '</div>';
  }
  var CONTEO = [['fijas', 'Fijas'], ['rango', 'Rango'], ['las_que_salgan', 'Las que salgan'], ['por_tiempo', 'Por tiempo']];
  // T-R v187 (ítem 2, decisión del PM 12/12): "Desde su última" trae las cargas anteriores; si el socio vuelve de una pausa, se avisa arriba y no se firma sin revisarlas (las ve y las firma el profe, que es quien prescribe)
  function vuelveCargas(e, s) { return e.rut.origen.tipo === 'ultima' ? vuelve(s) : null; }
  function avCargas(e, s) {
    var vu = vuelveCargas(e, s); if (!vu || e.cargasOk) return '';
    return '<div class="avi" role="status" style="display:flex;gap:10px;align-items:center;justify-content:space-between"><span>' + (vu.semanas ? 'Vuelve después de ' + vu.semanas + ' semanas' : 'Vuelve después de una pausa') + ': revisá las cargas antes de firmar.</span><button class="btn" data-a="cargasOk">Ya las revisé</button></div>';
  }
  function vArmar() {
    var e = S.ed, s = socio(e.socio), r = e.rut, d = r.dias[e.dia], c = cuida(s), x = d.ejercicios[e.sel], o = '', b = r.origen.tipo === 'base' ? baseDe(r.origen.id) : null, corr = b && mejorBase(s) === b, tiene = !!rutFirmada(s) || !hayBase(s);
    o += '<div class="v arm' + (TEL() && e.det && x ? ' endet' : '') + '"><div class="cab"><button class="btn atras" data-a="aAlumno" aria-label="Volver a ' + h(s.nombre) + '">‹ ' + h(s.nombre) + '</button><span class="ft"><h1>Rutina de ' + h(s.nombre) + '</h1><span>' + h(origenTxt(r)) + (corr ? ' · la que le corresponde' : '') + '</span></span>' +
      '<button class="btn" data-a="origen">' + (tiene ? 'Otro origen' : 'Otra base') + '</button><button class="btn pri" data-a="firmar">Firmar</button></div>';
    o += '<div class="para"><span class="lbl">Para</span><span class="chs">' + chips(s) + '</span><span class="guard">Borrador guardado</span></div>' + avCargas(e, s) + '<div class="cols">';
    // Lista del día
    o += '<div class="col izq"><div class="dias" role="tablist">' + r.dias.map(function (dd, i) { return '<button class="dbtn' + (i === e.dia ? ' on' : '') + '" role="tab" aria-selected="' + (i === e.dia) + '" data-a="dia" data-i="' + i + '"><b>' + dd.clave + '</b><span>' + dd.ejercicios.length + '</span></button>'; }).join('') +
      (r.dias.length < 6 ? '<button class="dbtn mas" data-a="addDia" aria-label="Agregar un día">+ día</button>' : '') + '</div>';
    o += '<div class="dh"><span class="ft"><b>Día ' + d.clave + ' · ' + nomDia(d) + '</b><span>≈ ' + minDia(d) + ' min' + (nCorta(d) ? ' · versión corta, ' + nCorta(d) + ' ejercicios: ≈ ' + minDia(d, true) + ' min' : ' · sin versión corta') + '</span></span>' + (r.dias.length > 1 ? '<button class="btn chico" data-a="delDia">Quitar día</button>' : '') + '</div><div class="lst" data-sc="lst">';
    o += '<div class="parte' + (d.activacion.activa ? '' : ' off') + '"><button class="sw' + (d.activacion.activa ? ' on' : '') + '" data-a="tog" data-c="act" role="switch" aria-checked="' + d.activacion.activa + '" aria-label="Activación"><i></i></button><span class="ft"><b>Activación</b><span>' + (d.activacion.activa ? 'Entrada en calor · ' + d.activacion.minutos + ' min' : 'Sin activación') + '</span></span>' + (d.activacion.activa ? '<button class="pm ch" data-a="st" data-c="actmin" data-d="-1" aria-label="Menos minutos de activación">−</button><button class="pm ch" data-a="st" data-c="actmin" data-d="1" aria-label="Más minutos de activación">+</button>' : '') + '</div>' + (d.activacion.activa ? '<p class="fuente">Propuesta, si querés decírsela: movilidad de hombros con banda, escápulas en la pared, bisagra de cadera, plancha. Su app muestra solo los minutos.</p>' : '');   // T-R v13 (decisión 1 del 12/12): la lista de la app pasa a ser una propuesta acá
    d.ejercicios.forEach(function (y, i) {
      var k = y.ejercicioId, tz = tocaZona(k, c), fs = fuera(k);
      o += '<button class="ex' + (i === e.sel ? ' on' : '') + (tz ? ' cui' : '') + '" data-a="sel" data-i="' + i + '"><b class="n">' + (i + 1) + '</b><span class="ft"><b>' + h(EJ[k].n) + '</b><span><em class="pr">' + pres(y) + '</em> · ' + h(donde(k)) + (tz ? ' · carga el ' + c.zona : '') + '</span></span>' + (fs ? chip('fuera de servicio', 'peligro') : '') + (y.enVersionCorta ? chip('corta') : '') + '</button>' +
        (y.unidoAlSiguiente && i < d.ejercicios.length - 1 ? '<div class="une">superserie: sin descanso entre los dos</div>' : '');
    });
    o += '<button class="ex add" data-a="agregar"><b class="n">+</b><span class="ft"><b>Agregar ejercicio</b></span></button>';
    var dTel = '<div class="tfirma tsolo"><button class="btn pri alto" data-a="firmar">Firmar la rutina</button></div>';
    o += '<div class="parte' + (d.cardio.activo ? '' : ' off') + '"><button class="sw' + (d.cardio.activo ? ' on' : '') + '" data-a="tog" data-c="car" role="switch" aria-checked="' + d.cardio.activo + '" aria-label="Cardio"><i></i></button><span class="ft"><b>Cardio</b><span>' + (d.cardio.activo ? d.cardio.equipo + ' · ' + d.cardio.minutos + ' min' : 'Sin cardio') + '</span></span>' + (d.cardio.activo ? '<button class="btn chico" data-a="carmaq">Otra</button><button class="pm ch" data-a="st" data-c="carmin" data-d="-1" aria-label="Menos minutos de cardio">−</button><button class="pm ch" data-a="st" data-c="carmin" data-d="1" aria-label="Más minutos de cardio">+</button>' : '') + '</div></div>' + dTel + '</div>';
    // El ejercicio elegido
    o += '<div class="col det" data-sc="det">';
    if (!x) o += '<div class="caja vacio grande"><b>Este día no tiene ejercicios.</b><span>Agregá el primero.</span><button class="btn pri alto" data-a="agregar">Agregar ejercicio</button></div>';
    else {
      var k = x.ejercicioId, B = EJ[k], m = maqDe(k), mi = T2.miInd ? T2.miInd(k) : null, ps = x.variante === 'por_serie' && x.cargasKg;
      o += '<div class="dvolver tsolo"><button class="btn atras" data-a="detX">‹ Día ' + d.clave + '</button><span class="muted">Ejercicio ' + (e.sel + 1) + ' de ' + d.ejercicios.length + '</span></div>';
      o += '<div class="dt"><span class="ft"><h2>' + h(B.n) + '</h2><span>' + h(donde(k)) + ' · ' + h(ubi(k)) + '</span></span><button class="btn" data-a="cambiar">Cambiar</button></div>';
      if (fuera(k)) o += '<div class="avi pel">' + h(m.nombre) + ' (' + m.codigo + ') está fuera de servicio desde el ' + fch(m.fueraDesde) + '. Cambiá el ejercicio o dejalo para cuando vuelva.</div>';
      if (tocaZona(k, c)) o += '<div class="avi">Carga el ' + c.zona + ', que ' + h(s.nombre) + ' pidió cuidar.</div>';
      o += '<div class="seg" role="group" aria-label="Cómo se cuenta la serie">' + CONTEO.map(function (q) { return '<button class="' + (x.conteo === q[0] ? 'on' : '') + '" data-a="obj" data-v="' + q[0] + '" aria-pressed="' + (x.conteo === q[0]) + '">' + q[1] + '</button>'; }).join('') + '</div>';
      o += '<div class="stps">' + stp('Series', 'sr', x.series, { min: x.series <= 1 });
      if (x.conteo === 'rango') o += stp('Desde', 'rep', x.repeticiones, { min: x.repeticiones <= 1, aria: 'Repeticiones, desde' }) + stp('Hasta', 'rep2', x.repeticionesHasta, { aria: 'Repeticiones, hasta' });
      else if (x.conteo === 'por_tiempo') o += stp('Segundos', 'rep', x.segundos, { min: x.segundos <= 5, aria: 'Segundos por serie' });
      else if (x.conteo === 'fijas') o += stp('Repeticiones', 'rep', x.repeticiones, { min: x.repeticiones <= 1 });
      if (B.paso && !ps) o += stp('Carga · kg', 'kg', x.cargaKg ? num(x.cargaKg) : (B.kg0 ? 'A probar' : 'Sin carga'), { txt: !x.cargaKg, min: !x.cargaKg, aria: 'Carga, en kilos' });
      o += stp('Descanso · s', 'desc', x.descansoSeg, { min: x.descansoSeg <= 0, aria: 'Descanso, en segundos' }) + '</div>';
      if (B.paso && x.series > 1) o += '<span class="lbl">La carga, de una serie a otra</span><div class="seg vari" role="group" aria-label="La carga, de una serie a otra">' + VARI.map(function (q) { var on = (x.variante || null) === q[0]; return '<button class="' + (on ? 'on' : '') + '" data-a="vari" data-v="' + (q[0] || '') + '" aria-pressed="' + on + '">' + q[1] + '</button>'; }).join('') + '</div>' +
        (ps ? '<div class="stps kgss">' + x.cargasKg.map(function (v, j) { return stp('Serie ' + (j + 1) + ' · kg', 'kgs' + j, num(v), { min: v <= 0, aria: 'Peso de la serie ' + (j + 1) + ', en kilos' }); }).join('') + '</div>' : '') +
        '<span class="fuente">Drop set, repeticiones en reserva, tempo y circuito: por ahora, en la indicación del ejercicio.</span>';
      o += '<div class="togs"><button class="tg' + (x.enVersionCorta ? ' on' : '') + '" data-a="tog" data-c="enVersionCorta" role="switch" aria-checked="' + x.enVersionCorta + '"><span class="sw' + (x.enVersionCorta ? ' on' : '') + '"><i></i></span>En la versión corta</button>' +
        (e.sel < d.ejercicios.length - 1 ? '<button class="tg' + (x.unidoAlSiguiente ? ' on' : '') + '" data-a="tog" data-c="unidoAlSiguiente" role="switch" aria-checked="' + x.unidoAlSiguiente + '"><span class="sw' + (x.unidoAlSiguiente ? ' on' : '') + '"><i></i></span>Unir con el de abajo</button>' : '') + '</div>';
      if (e.notaEd) o += '<div class="ind ed"><label class="lbl" for="notaTxt">Indicación para ' + h(s.nombre) + '</label><textarea id="notaTxt" rows="3" maxlength="160">' + h(e.notaTxt) + '</textarea><div class="indb"><button class="btn" data-a="notaX">Cancelar</button>' + (x.indicacion ? '<button class="btn" data-a="notaBase">Volver a la de la base</button>' : '') + '<button class="btn pri" data-a="notaOk">Guardar</button></div></div>';
      else o += '<div class="ind"><div class="indb"><span class="lbl fir">Indicación · ' + (x.indicacion ? 'Prof. ' + h(nom(persona(x.indicacionPor))) : mi ? 'la tuya de siempre' : 'Base Vivapp, sin validar') + '</span><button class="btn chico" data-a="notaEd">Cambiarla</button></div><p>' + h(x.indicacion || mi || B.ind || 'La base todavía no tiene una indicación para este ejercicio.') + '</p></div>';
      o += '<div class="acc"><button class="btn" data-a="mover" data-d="-1"' + (e.sel === 0 ? ' disabled' : '') + '>Subir</button><button class="btn" data-a="mover" data-d="1"' + (e.sel >= d.ejercicios.length - 1 ? ' disabled' : '') + '>Bajar</button><button class="btn pel" data-a="quitar">Quitar</button></div>';
      o += '<button class="btn pri alto tvolver tsolo" data-a="detX">Listo · volver al Día ' + d.clave + '</button>';
    }
    o += '</div>';
    // Solo en la computadora: cómo la ve el socio, siempre a la vista
    o += '<div class="col ter" data-sc="ter"><span class="lbl">Así la ve ' + h(s.nombre) + ' en Vivapp</span>' + vistaSocio(r, e.dia) + '<div class="resu">' + r.dias.map(function (dd) { return '<div><b>' + dd.clave + '</b><span>' + nomDia(dd) + '</span><span>' + minDia(dd) + ' min</span></div>'; }).join('') + '</div></div>';
    return o + '</div></div>';
  }

  // ---------- T50 · el detalle de una sesión: cada serie, con su peso, sus repeticiones y la hora del Listo (lo que registró el socio) ----------
  function hSes() {
    var s = socio(S.socio), x = s.vivapp.sesiones[S.hoja.i], r = rutDe(s), ind = {}, o;
    if (r) r.dias.forEach(function (d) { d.ejercicios.forEach(function (y) { ind[y.ejercicioId] = y; }); });
    o = '<div class="hc gr"><div class="hh"><h2>Sesión del ' + fch(x.fecha) + ' · Día ' + h(x.dia) + '</h2><button class="btn" data-a="hojaX">Cerrar</button></div><div class="opcs" data-sc="ses">';
    o += '<div class="sesr">' + [['Empezó', x.ini || '—'], ['Terminó', x.fin || '—'], ['Duró', x.minutos != null ? x.minutos + ' min' : '—'], ['Ejercicios', x.hechos + ' de ' + x.de]].map(function (q) { return '<span><span class="lbl">' + q[0] + '</span><b>' + q[1] + '</b></span>'; }).join('') + '</div>';
    (x.ej || []).forEach(function (e) {
      var y = ind[e.id], seg = e.series.some(function (q) { return typeof q[2] === 'number'; });
      o += '<div class="caja sesd"><span class="ft"><b>' + h(e.n) + (e.sv ? ' ' + chip(h(e.sv), 'aviso') : '') + '</b><span>' + e.series.length + (y ? ' de ' + y.series : '') + (e.series.length === 1 ? ' serie hecha' : ' series hechas') + (y ? ' · indicado: ' + h(pres(y)) : '') + '</span></span>' +
        '<table class="sert"><thead><tr><th>Serie</th><th>Peso</th><th>' + (seg ? 'Tiempo' : 'Repeticiones') + '</th><th>Hora del Listo</th></tr></thead><tbody>' + e.series.map(function (q, j) {
          return '<tr><td>' + (j + 1) + '</td><td>' + (q[0] != null && q[0] > 0 ? num(q[0]) + ' kg' : '—') + '</td><td>' + (typeof q[2] === 'number' ? q[2] + ' s' : typeof q[1] === 'number' ? q[1] : '—') + '</td><td>' + (q[3] || '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    });
    return o + '<p class="fuente">Lo registró ' + h(s.nombre) + ' en su app, serie por serie (declarado). La hora es la del toque en Listo.</p></div></div>';
  }
  T2.hojas.ses = hSes;

  // ---------- Hojas inferiores: elegir ejercicio, origen, firmar ----------
  // ---------- T53 · La biblioteca navegable (decisiones.md 12/12): tres entradas (por músculo, con la figura; por equipo; calentamiento y movilidad),
  // la lista con buscador y filtros por equipo, y la ficha. Reemplaza el selector de armar rutina. Se elige con un toque en la fila (como antes);
  // "Ficha" abre la ficha. Lo de la sede (máquina, lugar, fuera de servicio, la zona que cuida) sigue en cada fila. La figura, el mapa del cuerpo de
  // la app del socio (VPBIB.mapa, copiado por tools/profe_biblioteca.py). La imagen, la aprobada por E30 o un lugar reservado del mismo tamaño.
  var BZ = { pecho: ['pecho'], espalda: ['dorsales', 'trapecio'], hombros: ['hombros'], piernas: ['cuads', 'isquios'], gluteos: ['gluteos'], biceps: ['biceps'], triceps: ['triceps'], antebrazo: ['antebrazo'], abdomen: ['abdomen'] };
  var BMAPA = ['pecho', 'hombros', 'biceps', 'triceps', 'antebrazo', 'abdomen', 'dorsales', 'trapecio', 'cuads', 'isquios', 'gluteos'];
  function cant(n, sede) { return n + (n === 1 ? ' ejercicio' : ' ejercicios') + (sede ? ' en la sede' : ''); }
  function bmap(p, s, lbl) {
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.innerHTML = VP.BIB.mapa;
    Array.prototype.forEach.call(g.querySelectorAll('.m'), function (m) { var k = m.getAttribute('data-m'); m.setAttribute('class', 'm' + (p.indexOf(k) >= 0 ? ' p' : s.indexOf(k) >= 0 ? ' s' : '')); });
    return '<svg class="bmap" viewBox="0 0 160 150"' + (lbl ? ' role="img" aria-label="' + h(lbl) + '"' : ' aria-hidden="true" focusable="false"') + '>' + g.innerHTML + '</svg>';
  }
  function gKey(k) { var L = VP.LIB[k]; return L ? L.g : null; }
  function enSede() { return Object.keys(EJ).filter(function (k) { return !(T2.oculto && T2.oculto(k)) && VP.LIB[k]; }); }
  function esCal(k) { var L = VP.LIB[k]; return L && (L.g === 'movilidad' || (L.et || []).indexOf('Calentamiento') >= 0); }
  function bibKs() {   // lo que muestra la lista: por grupo, por equipo o calentamiento; si escribió algo, por nombre y otros nombres
    var H = S.hoja, f = H.f || {}, q = norm(H.q || '').trim(), ks;
    if (f.t === 'c') ks = Object.keys(VP.LIB).filter(esCal); else ks = enSede().filter(function (k) { return f.t === 'g' ? gKey(k) === f.v : f.t === 'q' ? (VP.LIB[k].eq || []).indexOf(f.v) >= 0 : true; });
    var base = ks.length;
    if (q) ks = ks.filter(function (k) { var L = VP.LIB[k]; return norm(L.n + ' ' + (L.o || []).join(' ')).indexOf(q) >= 0; });
    if (H.eq) ks = ks.filter(function (k) { return (VP.LIB[k].eq || []).indexOf(H.eq) >= 0; });
    ks.sort(function (a, b) { return VP.LIB[a].n.localeCompare(VP.LIB[b].n, 'es'); });
    return { ks: ks, base: base };
  }
  function imgB(k, big) { var L = VP.LIB[k]; return L && L.img ? '<img class="bimg' + (big ? ' big' : '') + '" src="' + h(L.img) + '" alt="' + (big ? h(L.n) : '') + '" loading="lazy">' : '<span class="bimg' + (big ? ' big' : '') + '" aria-hidden="true"></span>'; }
  function listaEj() {
    var H = S.hoja, e = S.ed, d = e.rut.dias[e.dia], c = cuida(socio(e.socio)), en = d.ejercicios.map(function (y) { return y.ejercicioId; }), R = bibKs(), o = '';
    o += '<p class="muted bibn">' + (H.q || H.eq ? R.ks.length + ' de ' + cant(R.base) : cant(R.ks.length, (H.f || {}).t !== 'c')) + '</p><div class="ejl">';
    R.ks.forEach(function (k) {
      var L = VP.LIB[k], B = EJ[k];
      if (!B) { o += '<div class="ejw"><button class="ejb" data-a="bibFicha" data-k="' + k + '">' + imgB(k) + '<span class="ejt"><b>' + h(L.n) + '</b><span>' + h((L.o || [])[0] || VP.BIB.grupos[L.g]) + '</span>' + chip('para la activación', 'de') + '</span></button></div>'; return; }
      var ya = en.indexOf(k) >= 0, z = tocaZona(k, c), fs = fuera(k);
      o += '<div class="ejw"><button class="ejb" data-a="elegir" data-k="' + k + '"' + (ya ? ' disabled' : '') + '>' + imgB(k) + '<span class="ejt"><b>' + h(B.n) + '</b><span>' + h(donde(k)) + ' · ' + h(ubi(k)) + '</span>' + (ya ? chip('ya está en el día') : fs ? chip('fuera de servicio', 'peligro') : z ? chip('carga el ' + c.zona, 'aviso') : B.estado === 'propuesto' ? chip('sumado por un profe') : '') + '</span></button>' +
        '<button class="btn ejf" data-a="bibFicha" data-k="' + k + '" aria-label="Ficha de ' + h(B.n.toLowerCase()) + '">Ficha</button></div>';
    });
    return o + (R.ks.length ? '' : '<p class="muted">Ningún ejercicio de la sede se llama así. Probá con otra palabra, o sumalo desde Ejercicios.</p>') + '</div>';
  }
  function bibEntradas() {
    var K = enSede(), ej = function (L) { return L.slice(0, 3).map(function (k) { return EJ[k].n; }).join(' · '); }, o = '<span class="lbl">Por músculo</span><div class="bent">';
    Object.keys(BZ).forEach(function (g) { var L = K.filter(function (k) { return gKey(k) === g; }); if (!L.length) return;
      o += '<button class="bcard" data-a="bibEnt" data-t="g" data-v="' + g + '">' + bmap(BZ[g], []) + '<span class="ejt"><b>' + VP.BIB.grupos[g] + '</b><span>' + cant(L.length, true) + '</span><small>' + h(ej(L)) + '</small></span></button>'; });
    var C = {}; K.forEach(function (k) { (VP.LIB[k].eq || []).forEach(function (q) { if (q !== 'otro') C[q] = (C[q] || 0) + 1; }); });
    o += '</div><span class="lbl">Por equipo</span><div class="beq">' + Object.keys(C).sort(function (a, b) { return C[b] - C[a]; }).map(function (q) { return '<button class="btile" data-a="bibEnt" data-t="q" data-v="' + q + '"><b>' + VP.BIB.equipos[q] + '</b><span>' + cant(C[q]) + '</span></button>'; }).join('');
    var Lc = Object.keys(VP.LIB).filter(esCal);
    return o + '</div><span class="lbl">Calentamiento y movilidad</span><div class="bent"><button class="bcard sinfig" data-a="bibEnt" data-t="c"><span class="ejt"><b>Calentamiento y movilidad</b><span>' + cant(Lc.length) + '</span><small>Para mirar: la activación se marca en el día</small></span></button></div>';
  }
  function bibFichaH(k) {
    var L = VP.LIB[k], B = EJ[k], e = S.ed, d = e.rut.dias[e.dia], ya = d.ejercicios.some(function (y) { return y.ejercicioId === k; }), H = S.hoja;
    var P = L.mp || [], Sx = L.ms || [], nm = function (A) { return A.map(function (m) { return VP.BIB.musculos[m] || m; }).join(', '); };
    var mp = P.filter(function (m) { return BMAPA.indexOf(m) >= 0; }), ms = Sx.filter(function (m) { return BMAPA.indexOf(m) >= 0 && mp.indexOf(m) < 0; });
    var o = '<div class="bfi"><div class="bfa">' + imgB(k, true) + ((P.length || Sx.length) ? '<div class="bmus">' + bmap(mp, ms, (P.length ? 'Principal: ' + nm(P) + '.' : '') + (Sx.length ? ' Secundario: ' + nm(Sx) + '.' : '')) +
      '<span class="ejt">' + (P.length ? '<span><i class="bdot p" aria-hidden="true"></i><b>Principal</b> · ' + h(nm(P)) + '</span>' : '') + (Sx.length ? '<span><i class="bdot s" aria-hidden="true"></i><b>Secundario</b> · ' + h(nm(Sx)) + '</span>' : '') + '</span></div>' : '') + '</div><div class="bfb">';
    o += ((L.o || []).length ? '<p class="muted">También: ' + h(L.o.slice(0, 3).join(', ')) + '</p>' : '') + '<p class="btags">' + (L.et || []).map(function (x) { return chip(x); }).join(' ') + '</p>';
    o += '<p><b>Equipo</b> · ' + h((L.eq || []).map(function (q) { return VP.BIB.equipos[q]; }).join(', ')) + (B ? ' · <b>En la sede</b> · ' + h(donde(k)) + ', ' + h(ubi(k)) : '') + '</p>';
    if (L.d) o += '<p>' + h(L.d) + '</p>';
    if ((L.p || []).length) o += '<span class="lbl">Cómo se hace</span><ol>' + L.p.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ol>';
    if ((L.c || []).length) o += '<span class="lbl">Qué mirar</span><ul>' + L.c.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul>';
    if ((L.er || []).length) o += '<span class="lbl">Errores comunes</span><ul>' + L.er.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul>';
    var su = (L.s || []).filter(function (s) { return VP.LIB[s]; }).slice(0, 4);
    if (su.length) o += '<span class="lbl">Para lo mismo</span><div class="bsus">' + su.map(function (s) { return '<button class="btn" data-a="bibFicha" data-k="' + s + '">' + h(VP.LIB[s].n) + '</button>'; }).join('') + '</div>';
    o += '<p class="muted">Base Vivapp · sin validar por un profe de Viva</p>';
    if (!B) o += '<p>' + chip(esCal(k) ? 'para la activación' : 'no está en la sede', 'de') + '</p>';
    else if (ya) o += '<p>' + chip('ya está en el día') + '</p>';
    else o += '<button class="btn pri alto" data-a="elegir" data-k="' + k + '">' + (H.modo === 'cambiar' ? 'Usar este' : 'Agregar al Día ' + h(d.clave)) + '</button>';
    return o + '</div></div>';
  }
  function hEj() {
    var H = S.hoja, e = S.ed, d = e.rut.dias[e.dia], x = d.ejercicios[e.sel], f = H.f || {}, v = H.vista || 'inicio';
    var tit = v === 'ficha' ? (VP.LIB[H.id] || {}).n : v === 'lista' ? (f.t === 'g' ? VP.BIB.grupos[f.v] : f.t === 'q' ? VP.BIB.equipos[f.v] : 'Calentamiento y movilidad') : (H.modo === 'cambiar' ? 'Cambiar ' + h(EJ[x.ejercicioId].n) : 'Agregar al Día ' + d.clave);
    var o = '<div class="hc gr bib"><div class="hh">' + ((H.pila || []).length ? '<button class="btn atras" data-a="bibVol">‹ Volver</button>' : '') + '<h2>' + h(tit) + '</h2><button class="btn" data-a="hojaX">Cerrar</button></div>';
    if (v !== 'ficha' && H.modo === 'cambiar' && v === 'lista') o += '<p class="muted">Para cambiar ' + h(EJ[x.ejercicioId].n.toLowerCase()) + ': las series y las repeticiones quedan como estaban.</p>';
    if (v === 'ficha') return o + '<div class="ejl1" data-sc="bfi">' + bibFichaH(H.id) + '</div></div>';
    o += '<input id="qEj" class="bus" type="search" placeholder="Buscar por nombre: prensa, remo, sentadilla…" autocomplete="off" aria-label="Buscar ejercicio por nombre o como le dicen en la sala" value="' + h(H.q || '') + '">';
    if (v === 'lista' && f.t !== 'q') {
      var C = {}; (f.t === 'c' ? Object.keys(VP.LIB).filter(esCal) : enSede().filter(function (k) { return gKey(k) === f.v; })).forEach(function (k) { (VP.LIB[k].eq || []).forEach(function (q) { if (q !== 'otro') C[q] = 1; }); });
      var Q = Object.keys(C); if (Q.length > 1) o += '<div class="bfil" role="group" aria-label="Filtrar por equipo"><button class="opt' + (!H.eq ? ' on' : '') + '" data-a="bibFil" data-v="" aria-pressed="' + !H.eq + '">Todos</button>' + Q.map(function (q) { return '<button class="opt' + (H.eq === q ? ' on' : '') + '" data-a="bibFil" data-v="' + q + '" aria-pressed="' + (H.eq === q) + '">' + VP.BIB.equipos[q] + '</button>'; }).join('') + '</div>';
    }
    return o + '<div class="ejl1" data-sc="ejl" id="ejLista">' + (v === 'inicio' && !H.q ? bibEntradas() : listaEj()) + '</div></div>';
  }
  function hOrigen() {
    var H = S.hoja, s = socio(S.socio), e = S.ed, rf = rutFirmada(s), mias = D.plantillas.filter(function (p) { return p.personaId === S.persona; });
    var o = '<div class="hc"><div class="hh">' + (H.paso ? '<button class="btn atras" data-a="orPaso" data-v="">‹ Volver</button>' : '') + '<h2>' + (H.paso === 'base' ? 'Base de Viva' : H.paso === 'mia' ? 'Mis rutinas' : H.paso === 'copia' ? 'Copiar la de otro alumno' : '¿De dónde arranca la rutina de ' + h(s.nombre) + '?') + '</h2><button class="btn" data-a="hojaX">Cerrar</button></div>';
    if (e && e.cambios) o += '<p class="avi">Elegir otro origen reemplaza lo que ajustaste hasta ahora.</p>';
    function op(a, v, t, sub, pri) { return '<button class="opc' + (pri ? ' rec' : '') + '" data-a="' + a + '" data-v="' + v + '"><b>' + t + '</b><span>' + sub + '</span></button>'; }
    o += '<div class="opcs" data-sc="opcs">';
    if (!H.paso) {
      if (rf && rutVigente(s)) o += op('orElige', 'actual', 'Ajustar la actual', h(nombre(rf)) + ' · firmada el ' + fch(rf.fecha), true);
      else if (rf) o += op('orElige', 'ultima', 'Desde su última', h(nombre(rf)) + ' · venció el ' + fch(rf.vigenteHasta) + ' · las cargas, a probar de nuevo', true);
      o += op('orPaso', 'mia', 'Desde una mía', mias.length + ' guardadas') + op('orPaso', 'copia', 'Copiar la de otro alumno', 'De tus alumnos con rutina firmada') + op('orElige', 'cero', 'De cero', 'Un día vacío para empezar') + op('orPaso', 'base', 'Base de Viva', hayBase(s) ? 'Arranque y Retomo, sin validar por un profe' : 'Arranque y Retomo: ninguna es para quien ' + VP.EXPERIENCIA[s.vivapp.perfil.experiencia].toLowerCase());
    } else if (H.paso === 'base') {
      var m = mejorBase(s);
      o += '<p class="fuente">General: para sentirse bien o estar en forma; termina con 15 min de cardio. Músculo: para ganar músculo; suma dos ejercicios por día y 5 min de cardio.</p>';
      VP.BASE.forEach(function (b) { o += op('orElige', 'base:' + b.id, b.titulo + ' · ' + b.diasPorSemana + ' días', b.bajada + (b === m ? ' · corresponde a lo que contó ' + h(s.nombre) : ''), b === m); });
    } else if (H.paso === 'mia') {
      if (!mias.length) o += '<p class="muted">Todavía no guardaste ninguna. Al firmar una rutina podés guardarla también como tuya.</p>';
      mias.forEach(function (r) { o += op('orElige', 'mia:' + r.id, h(nombre(r)), r.dias.map(function (d) { return d.clave + ' ' + nomDia(d).toLowerCase(); }).join(' · ')); });
    } else {
      D.socios.forEach(function (a) { var ra = rutFirmada(a); if (profeDe(a) === S.persona && a.socioEvoId !== s.socioEvoId && ra) o += op('orElige', 'copia:' + a.socioEvoId, h(nom(a)), h(nombre(ra)) + ' · firmada el ' + fch(ra.fecha)); });
    }
    return o + '</div></div>';
  }
  var VIG = [4, 6, 8, 12];
  function hFirma() {
    var H = S.hoja, e = S.ed, s = socio(e.socio), r = e.rut, c = cuida(s), av = [], vacio = r.dias.some(function (d) { return !d.ejercicios.length; }), nz = 0, rotas = [];
    r.dias.forEach(function (d) {
      if (!d.ejercicios.length) av.push('El Día ' + d.clave + ' no tiene ejercicios: agregale alguno o quitá el día.');
      else if (minDia(d, true) > 30) av.push('La versión corta del Día ' + d.clave + ' da ≈ ' + minDia(d, true) + ' min: más de 30.');
      d.ejercicios.forEach(function (x) { if (tocaZona(x.ejercicioId, c)) nz++; if (fuera(x.ejercicioId)) rotas.push('Día ' + d.clave + ': ' + EJ[x.ejercicioId].n); });
    });
    if (rotas.length) av.push('Usa una máquina que hoy está fuera de servicio. ' + rotas.join(' · ') + '.');
    if (nz) av.push((nz === 1 ? 'Queda 1 ejercicio que carga' : 'Quedan ' + nz + ' ejercicios que cargan') + ' el ' + c.zona + ' que pidió cuidar.');
    var mt = s.vivapp.perfil.diasPorSemana;   // T-R v192: la meta que eligió el socio; si no coincide con los días de la rutina, el aviso es del profe (al socio, nada)
    if (mt && mt !== r.dias.length) av.push('Eligió ' + mt + (mt === 1 ? ' visita' : ' visitas') + ' por semana; esta rutina tiene ' + r.dias.length + (r.dias.length === 1 ? ' día' : ' días') + '.');
    var o = '<div class="hc gr"><div class="hh"><h2>Firmar la rutina de ' + h(s.nombre) + '</h2><button class="btn" data-a="hojaX">Seguir ajustando</button></div><div class="fg" data-sc="fg"><div class="fa">';
    o += '<label class="lbl" for="fTit">Nombre</label><div class="ftit"><input id="fTit" value="' + h(r.titulo) + '" maxlength="40" autocomplete="off"><span>· ' + r.dias.length + (r.dias.length === 1 ? ' día' : ' días') + '</span></div>';
    o += '<div class="resu">' + r.dias.map(function (d) { return '<div><b>' + d.clave + '</b><span>' + nomDia(d) + ' · ' + d.ejercicios.length + ' ejercicios</span><span>' + minDia(d) + ' min' + (nCorta(d) ? ' · corta ' + minDia(d, true) : '') + '</span></div>'; }).join('') + '</div>';
    if (av.length) o += '<div class="avs">' + av.map(function (a) { return '<div class="avi">' + a + '</div>'; }).join('') + '</div>';
    o += '<span class="lbl">Vale por</span><div class="seg" role="group" aria-label="Vigencia">' + VIG.map(function (n) { return '<button class="' + (H.sem === n ? 'on' : '') + '" data-a="vig" data-v="' + n + '" aria-pressed="' + (H.sem === n) + '">' + n + ' semanas</button>'; }).join('') + '</div><span class="fuente">Hasta el ' + fchL(mas(hoy(), H.sem * 7)) + '. Antes de esa fecha te aparece en Por hacer para renovarla.</span>';
    o += '<label class="lbl" for="fNota">Una nota para ' + h(s.nombre) + ' (si querés)</label><textarea id="fNota" rows="2" maxlength="200" placeholder="Por ejemplo: las primeras dos semanas, cargas livianas; la técnica primero.">' + h(H.nota || '') + '</textarea><span class="fuente">La lee arriba de su rutina, con tu nombre y la fecha.</span>';
    o += '<button class="tg' + (H.mia ? ' on' : '') + '" data-a="mia" role="switch" aria-checked="' + H.mia + '"><span class="sw' + (H.mia ? ' on' : '') + '"><i></i></span>Guardarla también en Mis rutinas</button>';
    o += '</div><div class="fb"><span class="lbl">Así la ve ' + h(s.nombre) + ' en Vivapp</span>' + vistaSocio(r, e.dia) + '</div></div>';
    o += '<div class="hf"><span class="fuente">Guardar es firmar: queda con tu nombre y la anterior se guarda como reemplazada.</span><button class="btn pri alto" data-a="firmarOk"' + (vacio ? ' disabled' : '') + '>Firmar como ' + h(nom(persona(S.persona))) + '</button></div></div>';
    return o;
  }

  // ---------- Entrar y salir (simulado: en Viva lo resuelve Viva Gestión) ----------
  var LOGO = '<svg class="logo" viewBox="0 0 344.8 167.9" aria-label="Viva" role="img"><use href="#vLogo"/></svg>';
  function vEspera() {
    var o = '<div class="esph">' + LOGO + '<span class="ft"><b>Rutinas · sede ' + VP.SEDE.nombre + '</b><span>' + fchL(Date.now()) + '</span></span></div>';
    if (!S.pinDe) {
      o += '<h1>¿Quién entra?</h1><div class="quien">' + VP.PERSONAS.map(function (p) { return '<button data-a="prof" data-id="' + p.personaId + '"><span class="av g">' + ini(p) + '</span><b>' + h(nom(p)) + '</b></button>'; }).join('') + '</div>';
      o += '<p class="pie">' + (S.cerro ? 'Se cerró la sesión. Lo que estaba a medio hacer quedó guardado.' : 'Tocá tu nombre y poné tu PIN.') + '</p>';
    } else {
      var p = persona(S.pinDe), pts = '';
      for (var i = 0; i < 4; i++) pts += '<i class="' + (i < S.pin.length ? 'on' : '') + '"></i>';
      o += '<h1>Hola, ' + h(p.nombre) + '</h1><div class="pts' + (S.pinMal ? ' mal' : '') + '" aria-label="PIN, ' + S.pin.length + ' de 4">' + pts + '</div><p class="pie' + (S.pinMal ? ' mal' : '') + '" role="status">' + (S.pinMal ? 'Ese no es tu PIN. Probá de nuevo.' : 'Tu PIN de 4 números') + '</p><div class="pad">';
      [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) { o += '<button data-a="pin" data-n="' + n + '">' + n + '</button>'; });
      o += '<button class="aux" data-a="pinX">No soy ' + h(p.nombre) + '</button><button data-a="pin" data-n="0">0</button><button class="aux" data-a="pinB" aria-label="Borrar">Borrar</button></div><p class="dem">Demo: el PIN de todos es ' + PIN_DEMO + '</p>';
    }
    return o;
  }
  function entrar(id) { S.persona = id; S.pinDe = null; S.pin = ''; S.pinMal = false; S.cerro = false; S.vista = 'hacer'; S.socio = null; S.ed = null; S.hoja = null; uso = Date.now(); render(); }
  function cerrar(sola) { S.persona = null; S.ed = null; S.hoja = null; S.socio = null; S.pinDe = null; S.pin = ''; S.cerro = !!sola; S.vista = 'hacer'; $('#toast').hidden = true; render(); }

  // ---------- Pintar ----------
  var pintando = false;
  function render() { pintando = true; try { render0(); } finally { pintando = false; } }
  function render0() {
    var sc = {}, m = $('#main'), hj = $('#hoja');
    var fab = $('#demoFab'); if (S.persona && !document.body.classList.contains('enmarco')) { if (fab.parentNode !== $('#menu')) $('#menu').insertBefore(fab, $('#reloj')); } else if (fab.parentNode !== document.body) document.body.insertBefore(fab, $('#demo'));   // tanda 3: con sesión, Demo va en el menú y no tapa nada
    Array.prototype.forEach.call(document.querySelectorAll('[data-sc]'), function (n) { sc[n.dataset.sc] = n.scrollTop; });
    $('#aviso').hidden = true;
    if (!S.persona) { m.innerHTML = ''; hj.innerHTML = ''; hj.hidden = true; $('#menu').hidden = true; $('#barra').hidden = true; $('#quien').textContent = ''; $('#espera').hidden = false; $('#espera').innerHTML = vEspera(); if (T2.despues) T2.despues(); return; }
    $('#espera').hidden = true; $('#espera').innerHTML = ''; $('#menu').hidden = false; $('#barra').hidden = !$('#app').classList.contains('tel');
    var p = persona(S.persona); $('#quien').innerHTML = '<span class="av">' + ini(p) + '</span><b>' + h(nom(p)) + '</b>';
    m.innerHTML = S.vista === 'alumno' ? vAlumno() : S.vista === 'armar' ? vArmar() : T2.vistas[S.vista] ? T2.vistas[S.vista]() : vHacer();
    if (S.hoja) { hj.innerHTML = S.hoja.t === 'ej' ? hEj() : S.hoja.t === 'origen' ? hOrigen() : S.hoja.t === 'firma' ? hFirma() : T2.hojas[S.hoja.t](); hj.hidden = false; var tH = hj.querySelector('h2'); if (tH) { tH.id = 'hojaT'; hj.setAttribute('aria-labelledby', 'hojaT'); } else hj.removeAttribute('aria-labelledby'); } else { hj.innerHTML = ''; hj.hidden = true; }
    Array.prototype.forEach.call(document.querySelectorAll('[data-sc]'), function (n) { if (sc[n.dataset.sc]) n.scrollTop = sc[n.dataset.sc]; });
    if (S.ed && S.ed.notaEd && $('#notaTxt') && document.activeElement !== $('#notaTxt')) $('#notaTxt').focus();
    if (T2.despues) T2.despues();
  }
  var tt;
  function toast(t) { var n = $('#toast'); n.textContent = t; n.hidden = false; clearTimeout(tt); tt = setTimeout(function () { n.hidden = true; }, 4500); }

  // ---------- Acciones ----------
  function Dd() { return S.ed.rut.dias[S.ed.dia]; }
  function X() { return Dd().ejercicios[S.ed.sel]; }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function poner(c, v) {   // un valor escrito o movido con − y +
    var x = X(), d = Dd();
    if (c === 'actmin') d.activacion.minutos = lim(v, 3, 15);
    else if (c === 'carmin') d.cardio.minutos = lim(v, 5, 45);
    else if (!x) return;
    else if (c === 'sr') { x.series = lim(Math.round(v), 1, 8); if (x.cargasKg) x.cargasKg = Array.from({ length: x.series }, function (q, j) { return x.cargasKg[Math.min(j, x.cargasKg.length - 1)]; }); }
    else if (/^kgs\d$/.test(c)) {   // arrastra: las series siguientes que tenían el mismo peso cambian con esta (50 · 50 · 50 · 50 → 50 · 60 · 60 · 60)
      var j = +c.slice(3), k = x.cargasKg, viejo = k[j], nuevo = v > 0 ? Math.min(400, Math.round(v * 2) / 2) : 0;
      k[j] = nuevo; for (var q = j + 1; q < k.length && k[q] === viejo; q++) k[q] = nuevo;
      x.cargaKg = k[0] || null;
    }
    else if (c === 'rep' && x.conteo === 'por_tiempo') x.segundos = lim(Math.round(v), 5, 300);
    else if (c === 'rep') { x.repeticiones = lim(Math.round(v), 1, 50); if (x.conteo === 'rango' && x.repeticionesHasta <= x.repeticiones) x.repeticionesHasta = x.repeticiones + 1; }
    else if (c === 'rep2') x.repeticionesHasta = lim(Math.round(v), x.repeticiones + 1, 60);
    else if (c === 'kg') x.cargaKg = v > 0 ? Math.min(400, Math.round(v * 2) / 2) : null;
    else if (c === 'desc') x.descansoSeg = lim(Math.round(v), 0, 300);
    cambio();
  }
  function abrirEditor(s, motivo) {
    S.socio = s.socioEvoId;
    var b = (BORR[S.persona] || {})[s.socioEvoId], r = rutVigente(s) || rutIA(s);
    if (b) { S.ed = b; S.vista = 'armar'; return; }
    if (!r && rutFirmada(s)) nuevoEd(s, rutDeUltima(s), motivo || 'armar');   // vuelve: arranca desde su última, vencida
    else if (!r && !hayBase(s)) { nuevoEd(s, { titulo: 'Rutina', origen: { tipo: 'cero' }, dias: [VP.dia('A', [])] }, motivo || 'armar'); S.hoja = { t: 'origen', paso: '' }; }   // habitual, avanzado o voluntario: no hay base (R1)
    else if (!r) nuevoEd(s, rutDeBase(mejorBase(s)), motivo || 'armar');
    else { nuevoEd(s, r, motivo || (r.estado === 'firmada' ? 'ajustar' : 'validar')); if (r.estado === 'firmada') S.ed.rut.origen = { tipo: 'actual' }; }
  }
  var A = {
    prof: function (d) { S.pinDe = d.id; S.pin = ''; S.pinMal = false; },
    pinX: function () { S.pinDe = null; S.pin = ''; },
    pinB: function () { S.pin = S.pin.slice(0, -1); S.pinMal = false; },
    pin: function (d) {
      if (S.pin.length >= 4) return; S.pinMal = false; S.pin += d.n;
      if (S.pin.length === 4) { if (S.pin === PIN_DEMO) { entrar(S.pinDe); return true; } S.pin = ''; S.pinMal = true; }
    },
    salir: function () { cerrar(false); return true; },
    seguir: function () { uso = Date.now(); $('#aviso').hidden = true; return true; },
    aHacer: function () { S.vista = 'hacer'; S.socio = null; S.ed = null; },
    atras: function () { S.vista = T2.vistas[S.desde] ? S.desde : 'hacer'; S.socio = null; S.ed = null; },
    aAlumno: function () { S.vista = 'alumno'; S.ed = null; },
    abrir: function (d) {
      var s = socio(d.id); S.socio = s.socioEvoId; S.motivo = d.m; S.desde = 'hacer';
      if (d.m === 'armar' || d.m === 'validar') { abrirEditor(s, d.m); prueba(s, 'abre'); } else S.vista = 'alumno';
    },
    tomar: function (d) {   // la asignación socio–profe nace acá: hoy no existe en Viva Gestión
      var s = socio(d.id);
      D.asignaciones.push({ id: 'asi_n' + (++nid), socioEvoId: s.socioEvoId, sedeId: s.sedeId, personaId: S.persona, desde: hoy(), hasta: null, origen: 'alta_tomada', creadoPor: S.persona, creadoEn: Date.now() });
      toast(s.nombre + ' queda con vos. Su rutina pasó a tu lista.');
    },
    borr: function (d) { S.socio = +d.id; S.ed = BORR[S.persona][d.id]; S.vista = 'armar'; },
    borrX: function (d) { delete BORR[S.persona][d.id]; toast('Borrador descartado.'); },
    armar: function () { abrirEditor(socio(S.socio)); },
    ajustar: function () { abrirEditor(socio(S.socio), S.motivo === 'revision' ? 'revision' : 'ajustar'); },
    nueva: function () { S.hoja = { t: 'origen', paso: '' }; },
    origen: function () { var s = socio(S.socio); S.hoja = { t: 'origen', paso: rutFirmada(s) || !hayBase(s) ? '' : 'base' }; },
    orPaso: function (d) { S.hoja.paso = d.v; },
    orElige: function (d) {
      var s = socio(S.socio), v = d.v.split(':'), r, m = S.ed ? S.ed.motivo : (S.motivo === 'renovar' ? 'renovar' : 'ajustar'), a, p;
      if (v[0] === 'actual') { r = clon(rutFirmada(s)); r.origen = { tipo: 'actual' }; }
      else if (v[0] === 'ultima') r = rutDeUltima(s);
      else if (v[0] === 'cero') r = { titulo: 'Rutina', origen: { tipo: 'cero' }, dias: [VP.dia('A', [])] };
      else if (v[0] === 'base') r = rutDeBase(baseDe(v[1]));
      else if (v[0] === 'mia') { p = D.plantillas.filter(function (q) { return q.id === v[1]; })[0]; r = { titulo: p.titulo, origen: { tipo: 'plantilla', id: p.id, de: p.titulo }, dias: clon(p.dias) }; }
      else { a = socio(v[1]); r = clon(rutFirmada(a)); r.origen = { tipo: 'copia', de: a.nombre }; r.dias.forEach(function (dd) { dd.ejercicios.forEach(function (x) { x.cargaKg = null; sinKgs(x); }); }); }
      if (BORR[S.persona]) delete BORR[S.persona][s.socioEvoId];
      nuevoEd(s, r, m); S.hoja = null;
    },
    sigue: function () { var s = socio(S.socio), rv = revDe(s); rv.estado = 'cerrada'; rv.resultado = 'sigue_igual'; rv.personaId = S.persona; rv.cerradoEn = Date.now(); S.motivo = null; toast('Revisión cerrada: la rutina de ' + s.nombre + ' sigue igual.'); },
    dia: function (d) { S.ed.dia = +d.i; S.ed.sel = 0; S.ed.notaEd = false; S.ed.det = false; },
    sel: function (d) { S.ed.sel = +d.i; S.ed.notaEd = false; S.ed.det = TEL(); },
    addDia: function () { var r = S.ed.rut; r.dias.push(VP.dia('ABCDEF'[r.dias.length], [])); S.ed.dia = r.dias.length - 1; S.ed.sel = 0; cambio(); },
    delDia: function () { var r = S.ed.rut; r.dias.splice(S.ed.dia, 1); r.dias.forEach(function (d, i) { d.clave = 'ABCDEF'[i]; }); S.ed.dia = Math.min(S.ed.dia, r.dias.length - 1); S.ed.sel = 0; cambio(); },
    st: function (d) {
      var x = X(), c = d.c, s = +d.d, B = x && EJ[x.ejercicioId];
      if (c === 'actmin') poner(c, Dd().activacion.minutos + s);
      else if (c === 'carmin') poner(c, Dd().cardio.minutos + s * 5);
      else if (/^kgs\d$/.test(c)) poner(c, (x.cargasKg[+c.slice(3)] || 0) + s * B.paso);
      else if (c === 'kg') poner(c, x.cargaKg ? x.cargaKg + s * B.paso : (s > 0 ? (B.kg0 || B.paso) : 0));
      else if (c === 'desc') poner(c, x.descansoSeg + s * 15);
      else if (c === 'rep') poner(c, x.conteo === 'por_tiempo' ? x.segundos + s * 5 : x.repeticiones + s);
      else if (c === 'rep2') poner(c, x.repeticionesHasta + s);
      else poner(c, x.series + s);
    },
    obj: function (d) {
      var x = X(), B = EJ[x.ejercicioId]; if (x.conteo === d.v) return true; x.conteo = d.v; x.repeticionesHasta = null;
      if (d.v === 'por_tiempo') { x.segundos = x.segundos || (B.t ? B.rep : 30); } else { x.repeticiones = x.repeticiones || (B.t ? 12 : B.rep); x.segundos = null; }
      if (d.v === 'rango') x.repeticionesHasta = x.repeticiones + 2;
      cambio();
    },
    vari: function (d) {   // T50: serie por serie arranca con el peso del ejercicio en todas; al salir, queda el de la primera
      var x = X(), B = EJ[x.ejercicioId], k0; x.variante = d.v || null;
      if (x.variante === 'por_serie') { k0 = x.cargaKg || B.kg0 || B.paso; x.cargasKg = Array.from({ length: x.series }, function () { return k0; }); x.cargaKg = k0; } else delete x.cargasKg;
      cambio();
    },
    detX: function () { S.ed.det = false; S.ed.notaEd = false; },
    sesVer: function (d) { S.hoja = { t: 'ses', i: +d.i }; },
    tog: function (d) { var x = X(), dd = Dd(); if (d.c === 'act') dd.activacion.activa = !dd.activacion.activa; else if (d.c === 'car') dd.cardio.activo = !dd.cardio.activo; else x[d.c] = !x[d.c]; cambio(); },
    carmaq: function () { var m = ['Cinta', 'Bici', 'Elíptico', 'Remo'], c = Dd().cardio; c.equipo = m[(m.indexOf(c.equipo) + 1) % m.length]; cambio(); },
    mover: function (d) { var ex = Dd().ejercicios, i = S.ed.sel, j = i + (+d.d); if (j < 0 || j >= ex.length) return true; var t = ex[i]; ex[i] = ex[j]; ex[j] = t; S.ed.sel = j; ex[ex.length - 1].unidoAlSiguiente = false; cambio(); },
    quitar: function () { var ex = Dd().ejercicios; S.ed.det = false; ex.splice(S.ed.sel, 1); S.ed.sel = Math.max(0, Math.min(S.ed.sel, ex.length - 1)); if (ex.length) ex[ex.length - 1].unidoAlSiguiente = false; S.ed.notaEd = false; cambio(); },
    cambiar: function () { var g = gKey(X().ejercicioId); S.hoja = { t: 'ej', modo: 'cambiar', g: EJ[X().ejercicioId].g, vista: g ? 'lista' : 'inicio', f: g ? { t: 'g', v: g } : null, pila: g ? [{ vista: 'inicio', f: null, q: '', eq: '', id: null }] : [] }; },   // T53: abre en la lista de su grupo
    agregar: function () { var tiene = Dd().ejercicios.map(function (x) { return EJ[x.ejercicioId].g; }), g = VP.GRUPOS.filter(function (q) { return tiene.indexOf(q) < 0; })[0] || VP.GRUPOS[0]; S.hoja = { t: 'ej', modo: 'agregar', g: g, vista: 'inicio', pila: [] }; },   // T53: abre en las tres entradas
    grupo: function (d) { S.hoja.g = d.v; S.hoja.q = ''; },
    bibEnt: function (d) { var H = S.hoja; H.pila = (H.pila || []).concat([{ vista: H.vista, f: H.f, q: H.q, eq: H.eq, id: H.id }]); H.vista = 'lista'; H.f = { t: d.t, v: d.v }; H.q = ''; H.eq = ''; },
    bibFicha: function (d) { var H = S.hoja; H.pila = (H.pila || []).concat([{ vista: H.vista, f: H.f, q: H.q, eq: H.eq, id: H.id }]); H.vista = 'ficha'; H.id = d.k; },
    bibVol: function () { var H = S.hoja, p = (H.pila || []).pop(); if (p) { H.vista = p.vista; H.f = p.f; H.q = p.q; H.eq = p.eq; H.id = p.id; } },
    bibFil: function (d) { S.hoja.eq = d.v; },
    elegir: function (d) {
      var ex = Dd().ejercicios, v;
      if (S.hoja.modo === 'cambiar') { v = X(); ex[S.ed.sel] = VP.ej(d.k, { series: v.series, enVersionCorta: v.enVersionCorta, unidoAlSiguiente: v.unidoAlSiguiente }); }
      else { ex.push(VP.ej(d.k)); S.ed.sel = ex.length - 1; S.ed.det = TEL(); }   // T50: en el teléfono, se abre el ejercicio recién agregado
      S.hoja = null; S.ed.notaEd = false; cambio();
    },
    notaEd: function () { var x = X(); S.ed.notaEd = true; S.ed.notaTxt = x.indicacion || (T2.miInd && T2.miInd(x.ejercicioId)) || EJ[x.ejercicioId].ind; },
    notaX: function () { S.ed.notaEd = false; },
    notaBase: function () { var x = X(); x.indicacion = null; x.indicacionPor = null; S.ed.notaEd = false; cambio(); },
    notaOk: function () { var x = X(), t = (S.ed.notaTxt || '').trim(); if (t && t !== EJ[x.ejercicioId].ind) { x.indicacion = t; x.indicacionPor = S.persona; } else { x.indicacion = null; x.indicacionPor = null; } S.ed.notaEd = false; cambio(); },
    cargasOk: function () { S.ed.cargasOk = true; guardar(); },
    firmar: function () { if (vuelveCargas(S.ed, socio(S.ed.socio)) && !S.ed.cargasOk) { toast('Primero revisá las cargas de ' + socio(S.ed.socio).nombre + ' y tocá «Ya las revisé».'); return; } S.ed.notaEd = false; S.hoja = { t: 'firma', sem: S.ed.rut.origen.tipo === 'base' ? 4 : 8, mia: false }; },   // de la base: vale lo que su fase (tanda 3)
    vig: function (d) { S.hoja.sem = +d.v; },
    mia: function () { S.hoja.mia = !S.hoja.mia; },
    hojaX: function () { S.hoja = null; },
    firmarOk: function () {   // guardar es firmar: la nueva queda firmada y la anterior, reemplazada (borrado lógico)
      var e = S.ed, s = socio(e.socio), r = e.rut, H = S.hoja, ahora = Date.now();
      if (T2.miInd) r.dias.forEach(function (d) { d.ejercicios.forEach(function (x) { var mi = T2.miInd(x.ejercicioId); if (!x.indicacion && mi) { x.indicacion = mi; x.indicacionPor = S.persona; } }); });   // mi indicación de siempre viaja firmada
      D.rutinas.forEach(function (x) { if (x.socioEvoId === s.socioEvoId && x.estado !== 'reemplazada') x.estado = 'reemplazada'; });
      D.rutinas.push({ id: 'rut_n' + (++nid), socioEvoId: s.socioEvoId, sedeId: s.sedeId, personaId: S.persona, fecha: hoy(), vigenteHasta: mas(hoy(), H.sem * 7), estado: 'firmada', creadoPor: S.persona, creadoEn: e.t0, firmadaEn: ahora, titulo: r.titulo, origen: r.origen, dias: r.dias, nota: (H.nota || '').trim() ? { texto: H.nota.trim(), personaId: S.persona, fecha: hoy() } : null });
      if (H.mia) D.plantillas.push({ id: 'pla_n' + (++nid), personaId: S.persona, titulo: r.titulo, creadoEn: ahora, dias: clon(r.dias).map(function (d) { d.ejercicios.forEach(function (x) { x.cargaKg = null; sinKgs(x); }); return d; }) });
      if (!asig(s)) D.asignaciones.push({ id: 'asi_n' + (++nid), socioEvoId: s.socioEvoId, sedeId: s.sedeId, personaId: S.persona, desde: hoy(), hasta: null, origen: 'alta_tomada', creadoPor: S.persona, creadoEn: ahora });
      pedidosDe(s).forEach(function (p) { if (p.estado !== 'cerrado' && p.tipo === 'cambio_rutina') { p.estado = 'cerrado'; p.cerradoEn = ahora; p.cierre = 'cambie_la_rutina'; p.personaId = S.persona; } });
      var rv = revDe(s); if (rv) { rv.estado = 'cerrada'; rv.resultado = 'rutina_ajustada'; rv.personaId = S.persona; rv.cerradoEn = ahora; }
      prueba(s, 'firma');
      delete BORR[S.persona][s.socioEvoId]; S.ed = null; S.hoja = null; S.motivo = null; S.vista = 'alumno';
      toast('Firmada. ' + s.nombre + ' ya la ve en su app, con tu nombre.');
    }
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
    var f = A[b.dataset.a] || AD[b.dataset.a]; if (!f) return;
    $('#toast').hidden = true;   // un aviso dura hasta el toque siguiente, o 4,5 s
    if (f(b.dataset, b) !== true) render();
  });
  document.addEventListener('click', function (ev) { if (ev.target.id === 'hoja') { S.hoja = null; render(); } });
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'notaTxt' && S.ed) S.ed.notaTxt = t.value;
    if (t.id === 'qEj' && S.hoja) { S.hoja.q = t.value; $('#ejLista').innerHTML = (S.hoja.vista || 'inicio') === 'inicio' && !t.value ? bibEntradas() : listaEj(); }   // T53
    if (t.id === 'fNota' && S.hoja) { S.hoja.nota = t.value; Array.prototype.forEach.call(document.querySelectorAll('.tel .tnota span'), function (v) { v.textContent = t.value || '—'; }); }
    if (t.id === 'fTit' && S.ed) { S.ed.rut.titulo = t.value.trim() || 'Rutina'; guardar(); }
  });
  document.addEventListener('change', function (ev) {   // en la computadora los valores también se escriben
    var t = ev.target; if (!t.dataset || !t.dataset.in || !S.ed) return;
    var v = parseFloat(String(t.value).replace(',', '.'));
    if (isNaN(v)) v = 0; if (!/^kg/.test(t.dataset.in) && v <= 0 && t.dataset.in !== 'desc') { if (pintando) setTimeout(render, 0); else render(); return; }
    poner(t.dataset.in, v); if (pintando) setTimeout(render, 0); else render();   // T50: si el cambio llega al borrar el campo (blur durante el pintado), se pinta después
  });
  document.addEventListener('keydown', function (ev) {
    if (!S.persona && S.pinDe) {
      if (/^[0-9]$/.test(ev.key)) { if (A.pin({ n: ev.key }) !== true) render(); }
      else if (ev.key === 'Backspace') { A.pinB(); render(); }
      else if (ev.key === 'Escape') { A.pinX(); render(); }
    } else if (ev.key === 'Escape' && S.hoja) { S.hoja = null; render(); }
  });

  // ---------- Cierre solo ----------
  ['pointerdown', 'keydown'].forEach(function (n) {
    document.addEventListener(n, function (ev) {
      if (ev.target.closest && ev.target.closest('#demo, #demoFab')) return;
      uso = Date.now();
      if (n === 'pointerdown' && DEMO.prueba && DEMO.prueba.t0) DEMO.prueba.toques++;
    }, true);
  });
  function reloj(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  setInterval(function () {
    var p = DEMO.prueba, rc = $('#reloj');
    rc.hidden = !(DEMO.reloj && p && p.t0); if (!rc.hidden) rc.textContent = reloj(Date.now() - p.t0);
    if (!S.persona) return;
    if (TEL()) { $('#aviso').hidden = true; return; }   // T-R v187 (ítem 6, Juanjo 13/12): en el teléfono del profe no se cierra sola (lo protege el bloqueo del teléfono); la tablet compartida, a los 3 minutos
    var q = DEMO.cierre * 1000 - (Date.now() - uso), av = $('#aviso');
    if (q <= 0) cerrar(true);
    else if (q <= Math.min(30000, DEMO.cierre * 500)) { av.hidden = false; $('#avisoS').textContent = Math.ceil(q / 1000); }
    else av.hidden = true;
  }, 500);

  // ---------- Panel de demo: forma, tema, cierre, reloj de la prueba ----------
  var PRUEBA = 512044;   // la socia nueva de la prueba de los 5 minutos
  function prueba(s, que) {
    var p = DEMO.prueba; if (!p || s.socioEvoId !== PRUEBA) return;
    if (que === 'abre' && !p.t0) { p.t0 = Date.now(); p.toques = 0; }
    if (que === 'firma' && p.t0) {
      var e = S.ed, queda = 0, total = 0, n = 0;
      e.base.forEach(function (ks, i) { total += ks.length; var d = e.rut.dias[i]; if (d) ks.forEach(function (k) { if (d.ejercicios.some(function (x) { return x.ejercicioId === k; })) queda++; }); });
      e.rut.dias.forEach(function (d) { n += d.ejercicios.length; });
      DEMO.res.push({ profe: persona(S.persona).nombre, ms: Date.now() - p.t0, toques: p.toques, ej: n, dias: e.rut.dias.length, queda: queda, total: total, cambios: e.cambios });
      DEMO.prueba = null; pintarDemo();
    }
  }
  function resTxt(r, i) { return 'Prueba ' + (i + 1) + ' · ' + reloj(r.ms) + ' · ' + r.toques + ' toques · ' + r.ej + ' ejercicios en ' + r.dias + ' días · de la base quedaron ' + r.queda + ' de ' + r.total + ' · ' + r.cambios + (r.cambios === 1 ? ' cambio' : ' cambios'); }
  function pintarDemo() {
    function seg(a, vs, act) { return '<div class="seg">' + vs.map(function (v) { return '<button class="' + (act === v[0] ? 'on' : '') + '" data-a="' + a + '" data-v="' + v[0] + '" aria-pressed="' + (act === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div>'; }
    var p = DEMO.prueba, o = '<div class="hh"><h2>Demo · versión ' + V + '</h2><button class="btn" data-a="demo">Cerrar</button></div>';
    o += '<span class="lbl">Forma</span>' + seg('dForma', [['auto', 'Según la ventana'], ['tel', 'Teléfono 390 × 844'], ['tablet', 'Tablet 1024 × 768'], ['pc', 'Computadora']], DEMO.forma);
    o += '<span class="lbl">Tema (los dos de Viva Gestión)</span>' + seg('dTema', [['oscuro', 'Oscuro'], ['claro', 'Claro']], DEMO.tema);
    o += '<span class="lbl">La sesión se cierra sola a</span>' + seg('dCierre', [['180', '3 minutos'], ['20', '20 segundos']], String(DEMO.cierre));
    o += '<span class="lbl">Prueba de los 5 minutos</span><p>' + (p ? (p.t0 ? 'Corriendo: ' + reloj(Date.now() - p.t0) + '. Para al firmar.' : 'Lista. El reloj arranca cuando el profe abre a Valentina desde Por hacer y para cuando firma.') : 'Deja la demo como recién abierta, con Valentina (alta de ayer) sin rutina.') + '</p><div class="fl"><button class="btn pri" data-a="dPrueba">' + (p ? 'Cancelar la prueba' : 'Preparar la prueba') + '</button><button class="tg' + (DEMO.reloj ? ' on' : '') + '" data-a="dReloj" role="switch" aria-checked="' + DEMO.reloj + '"><span class="sw' + (DEMO.reloj ? ' on' : '') + '"><i></i></span>Reloj a la vista</button></div>';
    if (DEMO.res.length) o += '<div class="res">' + DEMO.res.map(function (r, i) { return '<div class="' + (r.ms <= 3e5 ? 'ok' : 'no') + '">' + resTxt(r, i) + '</div>'; }).join('') + '</div><button class="btn" data-a="dCopiar">Copiar resultados</button>';
    o += (T2.demo ? T2.demo() : '') + '<span class="lbl">Todo de nuevo</span><button class="btn" data-a="dReset">Reiniciar la demo</button>';
    o += '<span class="lbl">Qué es simulado</span><ul><li>El ingreso: en Viva lo resuelve Viva Gestión (usuario, PIN y tablet compartida). Acá, una lista inventada y un PIN de demo.</li><li>El menú: en Viva Gestión, Rutinas es una pestaña más entre las suyas.</li><li>Socios, asignaciones, rutinas, pedidos y máquinas: inventados, con la forma que pasó Viva Gestión.</li><li>Lo marcado "de Vivapp": hoy no hay canal entre Vivapp y Viva Gestión.</li><li>La base de Viva, los ejercicios y las indicaciones: los escribió el prototipo; ningún profe los validó.</li></ul>';
    $('#demo').innerHTML = o;
  }
  function barra(tel) {   // T50: en el teléfono, los cuatro lugares van abajo, al alcance del pulgar (la barra de Viva Gestión)
    var b = $('#barra'), m = $('#menu'), esp = m.querySelector('.esp');
    Array.prototype.forEach.call(document.querySelectorAll('.mi'), function (n) { if (tel && n.parentNode !== b) b.appendChild(n); else if (!tel && n.parentNode !== m) m.insertBefore(n, esp); });
    b.hidden = !tel || m.hidden;
  }
  function forma() {
    var w = innerWidth, hh = innerHeight, f = DEMO.forma, app = $('#app'), tel = f === 'tel' || (f === 'auto' && w < 700), marco = (f === 'tablet' && (w > 1060 || hh > 800)) || (f === 'tel' && (w > 430 || hh > 932)), pc = !tel && ((f === 'pc' && w >= 1100) || (f === 'auto' && w >= 1180));
    app.classList.toggle('pc', pc); app.classList.toggle('tel', tel); document.body.classList.toggle('btel', tel && !marco); app.classList.toggle('tab', !pc && !tel);
    document.body.classList.toggle('enmarco', marco);
    document.documentElement.classList.toggle('claro', DEMO.tema === 'claro');
    app.style.zoom = marco ? (tel ? Math.min(1, (hh - 40) / 864) : Math.min(1, (w - 40) / 1044, (hh - 40) / 788)).toFixed(4) : '';
    barra(tel);
  }
  var AD = {
    demo: function () { var d = $('#demo'); d.hidden = !d.hidden; if (!d.hidden) pintarDemo(); return true; },
    dForma: function (d) { DEMO.forma = d.v; forma(); pintarDemo(); },
    dTema: function (d) { DEMO.tema = d.v; forma(); pintarDemo(); return true; },
    dCierre: function (d) { DEMO.cierre = +d.v; uso = Date.now(); pintarDemo(); return true; },
    dReloj: function () { DEMO.reloj = !DEMO.reloj; pintarDemo(); return true; },
    dPrueba: function () { if (DEMO.prueba) DEMO.prueba = null; else { reiniciar(); DEMO.prueba = { t0: 0, toques: 0 }; } pintarDemo(); },
    dReset: function () { reiniciar(); DEMO.prueba = null; pintarDemo(); },
    dCopiar: function (d, b) {
      var t = DEMO.res.map(resTxt).join('\n');
      try { navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copiado'; }, function () { b.textContent = 'No se pudo copiar'; }); } catch (e) { b.textContent = 'No se pudo copiar'; }
      return true;
    }
  };
  window.VPdemo = function () { return { S: S, D: D, DEMO: DEMO, BORR: BORR }; };   // para las pruebas
  Object.defineProperties(T2, { S: { get: function () { return S; } }, D: { get: function () { return D; } } });
  T2.api = { revDe: revDe, plan: plan, $: $, h: h, chip: chip, nom: nom, ini: ini, clon: clon, socio: socio, persona: persona, profeDe: profeDe, rutFirmada: rutFirmada, rutIA: rutIA, rutDe: rutDe, pedidosDe: pedidosDe, cuida: cuida, edad: edad, semana: semana,
    fch: fch, hace: hace, haceD: haceD, vence: vence, mas: mas, hoy: hoy, entre: entre, nombre: nombre, donde: donde, ubi: ubi, fuera: fuera, maqDe: maqDe, DEV: DEV, A: A, AD: AD, DEMO: DEMO, render: render, toast: toast, abrirEditor: abrirEditor, pintarDemo: pintarDemo, minDia: minDia };

  reiniciar(); forma(); addEventListener('resize', function () { var antes = PC(); forma(); if (antes !== PC()) render(); });
  render();
})();
