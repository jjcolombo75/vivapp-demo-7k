/* Vivapp · App del profe (T30) · tanda 2: el buzón del profe (con cierre), mis alumnos y buscar, ejercicios de la sede, y los avisos que llegan de la app del socio.
   Se engancha en js/app.js por window.VPT2. Mismas reglas: datos simulados con la forma de Viva Gestión; nada de un profe queda a la vista del siguiente.
   El buzón no es un chat: una entrada por mensaje, pedido o llamado; se contesta con una opción (y una línea, si quiere) y se cierra.
   Ningún tiempo de respuesta por profe: cada entrada dice hace cuánto llegó, y nada más. */
(function () {
  var T = window.VPT2, VP = window.VP, EJ = VP.EJ, LIB = VP.LIB, MQ = VP.MAQUINAS, DIA = VP.DIA, a = T.api, $ = a.$, h = a.h, chip = a.chip, nom = a.nom, ini = a.ini, A = a.A, AD = a.AD, DEV = a.DEV, nid = 0;
  function S() { return T.S; }
  function D() { return T.D; }
  function yo() { return S().persona; }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function viejo(x, y) { return x.abiertoEn - y.abiertoEn; }
  function seccion(t, filas, vacio) { return '<span class="lbl sec">' + t + '</span>' + (filas.length ? filas.join('') : '<p class="muted">' + (vacio || '') + '</p>'); }

  // ---------- El buzón ----------
  // Las opciones de cierre son lo que el socio lee en su app. Claves en snake_case: es lo único del cierre que guarda Viva Gestión.
  var TIPO = {
    mensaje: { n: 'Mensaje', op: [['lo_vemos_en_la_sala', 'Lo vemos en tu próxima visita'], ['si_dale', 'Sí, dale'], ['mejor_no', 'Mejor no: te cuento por qué'], ['eso_lo_ve_recepcion', 'Eso lo ve recepción']] },
    cambio_rutina: { n: 'Pedido de cambio', op: [['sigue_igual', 'Sigue igual: te cuento por qué'], ['lo_vemos_en_la_sala', 'Lo vemos en tu próxima visita']] },
    para_cuidar: { n: 'Algo para cuidar', op: [['lo_tengo_en_cuenta', 'Lo tengo en cuenta'], ['ajuste_la_rutina', 'Te ajusté la rutina'], ['lo_vemos_en_la_sala', 'Lo vemos en tu próxima visita']] },
    llamado: { n: 'Llamado en la sala', sala: true, op: [['lo_ayude', 'Lo ayudé'], ['corregimos_la_tecnica', 'Corregimos la técnica'], ['cambiamos_el_ejercicio', 'Cambiamos el ejercicio'], ['no_lo_encontre', 'No lo encontré']] },
    ayuda_ya: { n: 'Ayuda ya', sala: true, op: [['lo_atendi', 'Lo atendí'], ['llamamos_a_emergencias', 'Llamamos a emergencias'], ['no_era_nada', 'No era nada']] },
    no_funciona: { n: 'No funciona', sala: true, op: [['reportada', 'Reportada a mantenimiento'], ['ya_anda', 'Ya anda'], ['no_era_la_maquina', 'No era la máquina']] }
  };
  function opTxt(k) { var t = k === 'cambie_la_rutina' ? 'Te cambié la rutina' : k === 'no_sigue' ? 'No sigue en el gimnasio' : null; Object.keys(TIPO).forEach(function (q) { TIPO[q].op.forEach(function (o) { if (o[0] === k) t = o[1]; }); }); return t; }
  function pasada(p) { return p.estado === 'abierto' && Date.now() - p.abiertoEn > 2 * DIA; }   // 48 horas sin respuesta: propuesto, sin medir
  function mia(p) { return !TIPO[p.tipo].sala && p.personaId === yo(); }
  // De la sede: lo de la sala, y el mensaje o pedido de otro profe que pasó 48 horas sin respuesta. Ese llega SIN el texto: el socio se lo escribió a su profe.
  // Lo que pidió cuidar no pasa nunca: lo consintió para su profe.
  function deSede(p) { return !!TIPO[p.tipo].sala || (p.personaId !== yo() && p.tipo !== 'para_cuidar' && pasada(p)); }
  function visibles() { return D().pedidos.filter(function (p) { return mia(p) || deSede(p); }); }
  function pend() { return visibles().filter(function (p) { return p.estado !== 'cerrado'; }).sort(viejo); }
  function ped(id) { return D().pedidos.filter(function (p) { return p.id === id; })[0]; }
  function menor(s) { var e = a.edad(s); return e != null && e < 18; }
  function zonaTxt(p) { var m = MQ[p.zona]; return m ? m.nombre + ' · ' + m.codigo + ' · ' + m.ubicacion : p.zona; }
  function estado(p) {
    if (p.estado === 'cerrado') return chip('cerrado', 'exito');
    if (p.estado === 'tomado') return chip(p.tomadoPor === yo() ? 'lo tomaste' : 'lo tomó ' + a.persona(p.tomadoPor).nombre);
    if (p.tipo === 'ayuda_ya') return chip('ahora', 'peligro');
    return pasada(p) ? chip('más de 2 días', 'peligro') : chip('sin contestar', 'aviso');
  }
  function filaB(p) {
    var s = a.socio(p.socioEvoId), t = TIPO[p.tipo];
    return '<button class="ex' + (S().buz === p.id ? ' on' : '') + '" data-a="buzSel" data-id="' + p.id + '"><span class="av">' + ini(s) + '</span><span class="ft"><b>' + h(nom(s)) + '</b><span>' + t.n + (t.sala && p.zona ? ' · ' + h(MQ[p.zona] ? MQ[p.zona].nombre : p.zona) : '') + ' · ' + a.hace(p.abiertoEn) + '</span></span>' + estado(p) + '</button>';
  }
  function detalle(p) {
    var s = a.socio(p.socioEvoId), t = TIPO[p.tipo], r = a.rutFirmada(s), c = s.vivapp.cuidar, para = p.personaId && p.personaId !== yo() ? a.persona(p.personaId) : null, o = '';
    o += '<div class="dt"><span class="av g">' + ini(s) + '</span><span class="ft"><h2>' + h(nom(s)) + '</h2><span>' + t.n + ' · ' + a.hace(p.abiertoEn) + (para ? ' · era para ' + h(para.nombre) + ' y pasó a la sede' : '') + '</span></span><button class="btn" data-a="buzFicha" data-id="' + s.socioEvoId + '">Su ficha</button></div>';
    if (t.sala) o += '<div class="caja' + (p.tipo === 'ayuda_ya' ? ' urg' : '') + '"><span class="lbl">Dónde</span><b>' + h(zonaTxt(p)) + '</b><span class="fuente">De la sala llega quién y dónde, nunca el motivo.' + (p.tipo === 'ayuda_ya' ? ' Llega a todos los profes de la sede, en la tablet; recepción no lo recibe.' : p.tipo === 'no_funciona' && MQ[p.zona] ? ' Queda como reporte de la máquina.' : '') + '</span></div>';
    else if (p.tipo === 'para_cuidar' && c) o += '<div class="caja cuidar"><span class="lbl">Pidió que lo cuides ' + DEV + '</span><b>' + c.zona[0].toUpperCase() + c.zona.slice(1) + ' ' + c.lado + ' · desde el ' + a.fch(c.desde) + '</b><p>“' + h(c.texto) + '”</p></div>';
    else if (para) o += '<div class="caja"><span class="lbl">Lo que escribió</span><p class="muted">Se lo escribió a ' + h(para.nombre) + ': el texto lo ve solo su profe. Acá llega que está esperando respuesta.</p></div>';
    else o += '<div class="caja"><span class="lbl">Lo que escribió ' + DEV + '</span><p>“' + h(p.textoVivapp) + '”</p></div>';
    if (a.plan(s)) o += '<div class="avi">' + a.plan(s).txt + '. ' + (s.estadoPlan === 'baja' ? 'Lo que escribió no se borra: cerralo con una opción.' : 'Sigue siendo tu alumno.') + '</div>';
    o += '<p class="fuente">' + (r ? 'Su rutina: ' + h(a.nombre(r)) + ', hasta el ' + a.fch(r.vigenteHasta) + '.' : 'Todavía no tiene una rutina firmada.') + '</p>';
    if (p.estado === 'cerrado') return o + '<div class="caja"><span class="lbl">Respuesta ' + chip('cerrado', 'exito') + '</span><b>' + opTxt(p.cierre) + '</b>' + (p.lineaVivapp ? '<p>“' + h(p.lineaVivapp) + '” ' + DEV + '</p>' : '') + '<span class="fuente">Cerrado ' + a.hace(p.cerradoEn) + '. ' + h(s.nombre) + ' lo ve en su app. Si escribe de nuevo, es otra entrada.</span></div>';
    if (t.sala && p.estado === 'abierto') return o + '<button class="btn pri alto" data-a="buzVoy" data-id="' + p.id + '">Voy</button><p class="fuente">Al tocar “Voy”, ' + h(s.nombre) + ' ve en su app que un profe lo tomó, sin tu nombre.</p>';
    if (t.sala && p.tomadoPor !== yo()) return o + '<p class="muted">Lo tomó ' + h(a.persona(p.tomadoPor).nombre) + ' ' + a.hace(p.tomadoEn) + '.</p>';
    o += '<span class="lbl">' + (t.sala ? '¿Qué pasó?' : 'Contestale con una opción') + '</span><div class="ops">';
    if (p.tipo === 'cambio_rutina' && !para) o += '<button class="opb" data-a="buzArmar" data-id="' + p.id + '">Le cambio la rutina<span>Abre el armado; se cierra al firmar</span></button>';
    (s.estadoPlan === 'baja' ? [['no_sigue', 'No sigue en el gimnasio']] : []).concat(t.op).filter(function (q) { return !para || q[0] === 'lo_vemos_en_la_sala' || q[0] === 'no_sigue'; }).forEach(function (q) { o += '<button class="opb' + (S().buzOp === q[0] ? ' on' : '') + '" data-a="buzOp" data-v="' + q[0] + '" aria-pressed="' + (S().buzOp === q[0]) + '">' + q[1] + '</button>'; });
    o += '</div><label class="lbl" for="buzLinea">Una línea, si querés ' + DEV + '</label><textarea id="buzLinea" rows="2" maxlength="140">' + h(S().buzLinea || '') + '</textarea>';
    return o + '<button class="btn pri alto" data-a="buzCerrar"' + (S().buzOp ? '' : ' disabled') + '>' + (t.sala ? 'Cerrar' : 'Contestar y cerrar') + '</button>';
  }
  T.vistas.buzon = function () {
    var v = visibles(), mios = v.filter(function (p) { return mia(p) && p.estado !== 'cerrado'; }).sort(viejo), sede = v.filter(function (p) { return deSede(p) && p.estado !== 'cerrado'; }).sort(viejo),
      cer = v.filter(function (p) { return p.estado === 'cerrado'; }).sort(function (x, y) { return y.cerradoEn - x.cerradoEn; }).slice(0, 8);
    if (!ped(S().buz) || v.indexOf(ped(S().buz)) < 0) S().buz = (mios[0] || sede[0] || cer[0] || {}).id || null;
    var p = ped(S().buz);
    return '<div class="v buz"><div class="tit"><h1>Buzón</h1><span class="muted">Se contesta y se cierra. Si escribe de nuevo, es otra entrada.</span></div><div class="cols"><div class="col" data-sc="b1">' +
      seccion('Sin contestar', mios.map(filaB), 'Nada sin contestar.') + (sede.length ? seccion('De la sede', sede.map(filaB)) : '') + (cer.length ? seccion('Cerrados', cer.map(filaB)) : '') +
      '</div><div class="col" data-sc="b2">' + (p ? detalle(p) : '<div class="caja vacio"><b>El buzón está vacío.</b><span>Lo que tus alumnos te manden desde su app aparece acá.</span></div>') + '</div></div></div>';
  };
  T.hacerArriba = function () {
    var p = pend(); if (!p.length) return '';
    return '<div class="caja medio"><b class="punto g">' + p.length + '</b><span class="ft"><b>Buzón: ' + p.length + ' sin cerrar</b><span>La más vieja llegó ' + a.hace(p[0].abiertoEn) + '.</span></span><button class="btn" data-a="ir" data-v="buzon">Abrir</button></div>';
  };
  T.alumnoBuzon = function (s) {   // el historial del alumno, en su ficha
    var cab = '<div class="caja"><span class="lbl">Mensajes y pedidos ' + DEV + '</span>', pr = a.persona(a.profeDe(s));
    if (menor(s)) return cab + '<p class="muted">Es menor de 18: no tiene mensajes privados con su profe.</p></div>';
    if (a.profeDe(s) !== yo()) return cab + '<p class="muted">' + (pr ? 'Sus mensajes los ve ' + h(pr.nombre) + ', su profe.' : 'Sus mensajes los va a ver el profe que tome su alta.') + '</p></div>';
    var ps = a.pedidosDe(s).filter(function (p) { return !TIPO[p.tipo].sala; }).sort(function (x, y) { return y.abiertoEn - x.abiertoEn; });
    if (!ps.length) return cab + '<p class="muted">Todavía no te escribió.</p></div>';
    return cab + '<div class="ses">' + ps.map(function (p) { return '<button class="se" data-a="buzAbrir" data-id="' + p.id + '"><span class="sf">' + a.fch(p.abiertoEn) + '</span><span class="st">' + TIPO[p.tipo].n + (p.estado === 'cerrado' ? ' · ' + opTxt(p.cierre) : '') + '</span>' + estado(p) + '</button>'; }).join('') + '</div></div>';
  };
  function vuelta(p) { var u = T.ultimo; if (u && u.aviso.id === p.avisoId) { u.vuelta = { id: p.avisoId, estado: p.estado, tomadoEn: p.tomadoEn ? iso(p.tomadoEn) : null, cerradoEn: p.cerradoEn ? iso(p.cerradoEn) : null }; if (!$('#demo').hidden) a.pintarDemo(); } }
  A.ir = function (d) { var s = S(); s.vista = d.v; s.desde = d.v; s.socio = null; s.ed = null; s.motivo = null; };
  A.buzSel = function (d) { var s = S(); s.buz = d.id; s.buzOp = null; s.buzLinea = ''; };
  A.buzOp = function (d) { S().buzOp = d.v; };
  A.buzAbrir = function (d) { var s = S(); s.vista = 'buzon'; s.desde = 'buzon'; s.socio = null; s.buz = d.id; s.buzOp = null; s.buzLinea = ''; };
  A.buzFicha = function (d) { var s = S(); s.socio = +d.id; s.vista = 'alumno'; s.desde = 'buzon'; s.motivo = null; };
  A.buzArmar = function (d) { var s = S(), p = ped(d.id); s.desde = 'buzon'; a.abrirEditor(a.socio(p.socioEvoId), 'ajustar'); };
  A.buzVoy = function (d) { var s = S(), p = ped(d.id); p.estado = 'tomado'; p.tomadoPor = yo(); p.tomadoEn = Date.now(); vuelta(p); s.vista = 'buzon'; s.desde = 'buzon'; s.socio = null; s.ed = null; s.buz = p.id; s.buzOp = null; s.buzLinea = ''; };
  A.buzCerrar = function () {
    var s = S(), p = ped(s.buz), so = a.socio(p.socioEvoId);
    p.estado = 'cerrado'; p.cerradoEn = Date.now(); p.cierre = s.buzOp; p.cerradoPor = yo(); p.lineaVivapp = (s.buzLinea || '').trim() || null; vuelta(p);
    s.buzOp = null; s.buzLinea = ''; s.buz = (pend()[0] || p).id;
    a.toast('Cerrado. ' + so.nombre + ' lo ve en su app.');
  };

  // ---------- Mis alumnos y buscar ----------
  function estRut(s) {
    var r = a.rutFirmada(s), n, pl = a.plan(s);
    if (pl) return chip(pl.pausa ? 'en pausa hasta el ' + a.fch(s.planHasta) : 'dio de baja', pl.pausa ? 'aviso' : '');
    if (!r) return a.rutIA(s) ? chip('rutina por validar', 'aviso') : chip('sin rutina', 'aviso');
    n = a.entre(a.hoy(), r.vigenteHasta);
    return n < 0 ? chip('rutina vencida', 'peligro') : n < 7 ? chip(n === 0 ? 'vence hoy' : 'vence en ' + n + ' días', 'aviso') : chip('rutina al día', 'exito');
  }
  function venir(s) { return s.sueleVenir ? 'Suele venir ' + s.sueleVenir : s.ultimaEntrada ? 'Vino el ' + a.fch(s.ultimaEntrada.fecha) + (s.ultimaEntrada.hora ? ' a las ' + s.ultimaEntrada.hora : '') : 'Todavía no vino'; }
  function filaA(s, deQuien) {
    var r = a.rutFirmada(s), pr = a.persona(a.profeDe(s));
    return '<button class="ex" data-a="aluAbrir" data-id="' + s.socioEvoId + '"><span class="av">' + ini(s) + '</span><span class="ft"><b>' + h(nom(s)) + '</b><span>' + (r ? h(a.nombre(r)) + ' · ' : '') + venir(s) + '</span></span>' + (deQuien ? chip(!pr ? 'sin profe' : pr.personaId === yo() ? 'tuyo' : 'de ' + h(pr.nombre)) : '') + estRut(s) + '</button>';
  }
  function listaA() {
    var q = norm(S().q || '').trim(), res, mios, nuevos;
    if (q) { res = D().socios.filter(function (s) { return norm(nom(s)).indexOf(q) >= 0; }); return res.length ? seccion('En la sede', res.map(function (s) { return filaA(s, true); })) : '<p class="muted">Nadie con ese nombre en la sede.</p>'; }
    mios = D().socios.filter(function (s) { return a.profeDe(s) === yo(); }).sort(function (x, y) { return x.apellido < y.apellido ? -1 : 1; });
    nuevos = mios.filter(function (s) { return a.entre(s.fechaAlta, a.hoy()) <= 7; });
    return (nuevos.length ? seccion('Nuevos de la semana', nuevos.map(function (s) { return filaA(s); })) : '') + seccion('Todos', mios.filter(function (s) { return nuevos.indexOf(s) < 0; }).map(function (s) { return filaA(s); }), 'Todavía no tenés alumnos asignados.') +
      '<p class="fuente">Cuándo vienen sale de las entradas del molinete de días anteriores: llega hasta ayer, no dice quién está ahora en la sala.</p>';
  }
  T.vistas.alumnos = function () {
    return '<div class="v alus"><div class="tit"><h1>Mis alumnos</h1></div><input id="q" class="busca" type="search" placeholder="Buscar a cualquier socio de la sede" value="' + h(S().q || '') + '" autocomplete="off" aria-label="Buscar un socio de la sede"><div class="col" id="alLista" data-sc="al">' + listaA() + '</div></div>';
  };
  A.aluAbrir = function (d) { var s = S(); s.socio = +d.id; s.vista = 'alumno'; s.desde = 'alumnos'; s.motivo = null; };

  // ---------- Ejercicios de la sede ----------
  function aj(k) { return D().ajustes.filter(function (x) { return x.personaId === yo() && x.ejercicioId === k; })[0]; }
  function ajO(k) { var x = aj(k); if (!x) { x = { personaId: yo(), ejercicioId: k, indicacion: null, oculto: false, actualizadoEn: Date.now() }; D().ajustes.push(x); } x.actualizadoEn = Date.now(); return x; }
  T.miInd = function (k) { var x = aj(k); return (x && x.indicacion) || null; };
  T.oculto = function (k) { var x = aj(k); return !!(x && x.oculto); };
  function grupos() { var g = VP.GRUPOS.slice(); Object.keys(EJ).forEach(function (k) { if (g.indexOf(EJ[k].g) < 0) g.push(EJ[k].g); }); return g; }
  function ejDet(k) {
    var B = EJ[k], l = LIB[k], x = aj(k), m = a.maqDe(k), sus = l.s.filter(function (id) { return EJ[id]; }), s = S(), o = '';
    o += '<div class="dt"><span class="ft"><h2>' + h(B.n) + '</h2><span>' + h(a.donde(k)) + ' · ' + h(a.ubi(k)) + '</span></span></div>';
    if (a.fuera(k)) o += '<div class="avi pel">' + h(m.nombre) + ' (' + m.codigo + ') está fuera de servicio desde el ' + a.fch(m.fueraDesde) + '.</div>';
    if (B.estado === 'propuesto') o += '<div class="avi">Lo sumó ' + (B.creadoPor === yo() ? 'vos' : h(a.persona(B.creadoPor).nombre)) + '. Se puede usar ya; falta que el referente de la sede lo confirme.</div>';
    o += '<div class="caja"><span class="lbl">Cómo se hace ' + chip('Base Vivapp, sin validar') + '</span>' + (l.nuc ? (l.d ? '<p>' + h(l.d) + '</p>' : '') + '<ol class="pasos">' + l.p.map(function (t) { return '<li>' + h(t) + '</li>'; }).join('') + '</ol>' + (l.c.length ? '<p class="fuente"><b>Mirá:</b> ' + h(l.c.join(' ')) + '</p>' : '') + (l.er.length ? '<p class="fuente"><b>Errores comunes:</b> ' + h(l.er.join(' ')) + '</p>' : '') : '<p class="muted">La base todavía no tiene el paso a paso de este ejercicio.</p>') + '</div>';
    o += '<div class="caja"><span class="lbl">Si está ocupada o rota, se reemplaza con</span>' + (sus.length ? '<div class="ses">' + sus.map(function (id) { return '<button class="se" data-a="ejSel" data-k="' + id + '"><span class="st">' + h(EJ[id].n) + '</span><span class="muted">' + h(a.donde(id)) + '</span></button>'; }).join('') + '</div>' : '<p class="muted">La base no propone un reemplazo que esta sede tenga.</p>') + '</div>';
    if (s.ejEd) o += '<div class="ind ed"><label class="lbl" for="ejNota">Mi indicación</label><textarea id="ejNota" rows="3" maxlength="160">' + h(s.ejNota || '') + '</textarea><div class="indb"><button class="btn" data-a="ejNotaX">Cancelar</button>' + (x && x.indicacion ? '<button class="btn" data-a="ejNotaQuitar">Usar la de la base</button>' : '') + '<button class="btn pri" data-a="ejNotaOk">Guardar</button></div></div>';
    else o += '<div class="ind"><div class="indb"><span class="lbl fir">Mi indicación</span><button class="btn chico" data-a="ejNotaEd">' + (x && x.indicacion ? 'Cambiarla' : 'Escribir la mía') + '</button></div><p>' + (x && x.indicacion ? h(x.indicacion) : '<span class="muted">Usás la de la base' + (B.ind ? ': “' + h(B.ind) + '”' : ', que todavía no tiene') + '.</span>') + '</p><span class="fuente">Va en todas tus rutinas, firmada por vos, salvo que la cambies en una.</span></div>';
    o += '<button class="tg' + (T.oculto(k) ? ' on' : '') + '" data-a="ejOculto" role="switch" aria-checked="' + T.oculto(k) + '"><span class="sw' + (T.oculto(k) ? ' on' : '') + '"><i></i></span>No lo uso con mis alumnos</button><span class="fuente">Sale de tu selector al armar. Los demás profes lo siguen viendo.</span>';
    return o;
  }
  T.vistas.ejercicios = function () {
    var s = S(), gs = grupos(), ks, o;
    if (gs.indexOf(s.ejG) < 0) s.ejG = gs[0];
    ks = Object.keys(EJ).filter(function (k) { return EJ[k].g === s.ejG; });
    if (ks.indexOf(s.ejK) < 0) { s.ejK = ks[0]; s.ejEd = false; }
    o = '<div class="v ejs"><div class="cab"><span class="ft"><h1>Ejercicios de la sede</h1><span>De la biblioteca de Vivapp, con la máquina y el lugar de esta sede.</span></span><button class="btn pri" data-a="ejSumar">Sumar uno que falta</button></div>';
    o += '<div class="seg gru" role="group" aria-label="Grupo">' + gs.map(function (g) { return '<button class="' + (s.ejG === g ? 'on' : '') + '" data-a="ejG" data-v="' + g + '" aria-pressed="' + (s.ejG === g) + '">' + g + '</button>'; }).join('') + '</div><div class="cols"><div class="col" data-sc="e1">';
    ks.forEach(function (k) {
      var B = EJ[k];
      o += '<button class="ex' + (k === s.ejK ? ' on' : '') + '" data-a="ejSel" data-k="' + k + '"><span class="ft"><b>' + h(B.n) + '</b><span>' + h(a.donde(k)) + ' · ' + h(a.ubi(k)) + '</span></span>' + (a.fuera(k) ? chip('fuera de servicio', 'peligro') : '') + (B.estado === 'propuesto' ? chip(B.creadoPor === yo() ? 'tuyo, a la espera' : 'a la espera', 'aviso') : '') + (T.oculto(k) ? chip('no lo usás') : '') + '</button>';
    });
    return o + '</div><div class="col" data-sc="e2">' + ejDet(s.ejK) + '</div></div></div>';
  };
  A.ejG = function (d) { var s = S(); s.ejG = d.v; s.ejK = null; s.ejEd = false; };
  A.ejSel = function (d) { var s = S(); s.ejG = EJ[d.k].g; s.ejK = d.k; s.ejEd = false; };
  A.ejNotaEd = function () { var s = S(), x = aj(s.ejK); s.ejEd = true; s.ejNota = (x && x.indicacion) || ''; };
  A.ejNotaX = function () { S().ejEd = false; };
  A.ejNotaQuitar = function () { ajO(S().ejK).indicacion = null; S().ejEd = false; };
  A.ejNotaOk = function () { var s = S(); ajO(s.ejK).indicacion = (s.ejNota || '').trim() || null; s.ejEd = false; };
  A.ejOculto = function () { var x = ajO(S().ejK); x.oculto = !x.oculto; };
  // Sumar uno que falta: se busca en la biblioteca, se dice con qué se hace acá, y queda a la espera del referente
  function listaSum() {
    var q = norm(S().hoja.q || '').trim(), r = VP.BIB.ejercicios.filter(function (l) { return !EJ[l.id] && (!q || norm(l.n + ' ' + l.o.join(' ')).indexOf(q) >= 0); }).slice(0, 40);
    return r.length ? r.map(function (l) { return '<button class="ejb" data-a="sumElige" data-k="' + l.id + '"><b>' + h(l.n) + '</b><span>' + VP.BIB.grupos[l.g] + (l.eq.length ? ' · ' + h(l.eq.join(', ').replace(/_/g, ' ')) : '') + '</span></button>'; }).join('') : '<p class="muted">No está en la biblioteca. Pedile al referente de la sede que lo sume.</p>';
  }
  T.hojas.sumar = function () {
    var H = S().hoja, o = '<div class="hc gr"><div class="hh">' + (H.id ? '<button class="btn atras" data-a="sumVolver">‹ Volver</button>' : '') + '<h2>' + (H.id ? '¿Con qué se hace acá ' + h(LIB[H.id].n) + '?' : 'Sumar un ejercicio que falta') + '</h2><button class="btn" data-a="hojaX">Cerrar</button></div>';
    if (!H.id) return o + '<input id="qb" class="busca" type="search" placeholder="Buscar en la biblioteca: el nombre, o como le dicen en la sala" value="' + h(H.q || '') + '" autocomplete="off" aria-label="Buscar en la biblioteca"><div class="ejl" id="sumLista" data-sc="sum">' + listaSum() + '</div></div>';
    o += '<div class="ejl" data-sc="sum2"><button class="ejb" data-a="sumCon" data-v="libre"><b>Mancuernas, barra o disco</b><span>Zona peso libre</span></button><button class="ejb" data-a="sumCon" data-v="piso"><b>En el piso, con colchoneta</b><span>Zona de piso · colchonetas</span></button>';
    Object.keys(MQ).forEach(function (c) { o += '<button class="ejb" data-a="sumCon" data-v="' + c + '"><b>' + h(MQ[c].nombre) + ' · ' + c + '</b><span>' + h(MQ[c].ubicacion) + '</span>' + (MQ[c].estado !== 'operativa' ? chip('fuera de servicio', 'peligro') : '') + '</button>'; });
    return o + '</div></div>';
  };
  A.ejSumar = function () { S().hoja = { t: 'sumar', q: '', id: null }; };
  A.sumElige = function (d) { S().hoja.id = d.k; };
  A.sumVolver = function () { S().hoja.id = null; };
  A.sumCon = function (d) {
    var s = S(), id = s.hoja.id, v = d.v, c = v === 'libre' ? VP.s(null, 'Mancuernas', 'Zona peso libre', 3, 12, 60, 6, 2, []) : v === 'piso' ? VP.s(null, 'Colchoneta', 'Zona de piso · colchonetas', 3, 12, 45, 0, 0, []) : VP.s(v.slice(4), null, null, 3, 12, 60, 20, 2.5, []);
    VP.sumar(id, c, 'propuesto', yo());   // ejerciciosSede: estado propuesto, creadoPor el profe
    s.hoja = null; s.ejG = EJ[id].g; s.ejK = id; s.ejEd = false;
    a.toast('Sumado. Lo podés usar ya; queda a la espera del referente.');
  };
  function limpiar() { Object.keys(EJ).forEach(function (k) { if (EJ[k].estado === 'propuesto') delete EJ[k]; }); T.ultimo = null; }
  ['dReset', 'dPrueba'].forEach(function (n) { var f = AD[n]; AD[n] = function () { limpiar(); return f.apply(this, arguments); }; });

  // ---------- Lo que escribe el profe ----------
  document.addEventListener('input', function (ev) {
    var t = ev.target, s = S();
    if (t.id === 'buzLinea') s.buzLinea = t.value;
    else if (t.id === 'ejNota') s.ejNota = t.value;
    else if (t.id === 'q') { s.q = t.value; $('#alLista').innerHTML = listaA(); }
    else if (t.id === 'qb' && s.hoja) { s.hoja.q = t.value; $('#sumLista').innerHTML = listaSum(); }
  });

  // ---------- Después de pintar: el círculo rojo, dónde estoy en el menú y "ayuda ya" arriba de cualquier pantalla ----------
  T.despues = function () {
    var s = S(), n = s.persona ? pend().length : 0, pt = $('#mPunto'), sec = s.vista === 'alumno' || s.vista === 'armar' ? s.desde : s.vista, al = $('#alerta');
    pt.hidden = !n; pt.textContent = n || '';
    Array.prototype.forEach.call(document.querySelectorAll('#menu .mi'), function (b) { b.classList.toggle('on', b.dataset.v === sec); });
    var ay = D().pedidos.filter(function (p) { return p.tipo === 'ayuda_ya' && p.estado === 'abierto'; })[0];
    al.hidden = !ay;   // en la espera se ve solo dónde: sin nombre, y hay que entrar para tomarlo
    al.innerHTML = ay ? '<span><b>Ayuda ya</b> · ' + h(MQ[ay.zona] ? MQ[ay.zona].nombre + ' · ' + MQ[ay.zona].ubicacion : ay.zona) + (s.persona ? ' · ' + h(nom(a.socio(ay.socioEvoId))) : '') + '</span>' + (s.persona ? '<button class="btn" data-a="buzVoy" data-id="' + ay.id + '">Voy</button>' : '<span>Entrá para tomarlo</span>') : '';
  };

  // ---------- El envío (función 8): no tiene pantalla. El panel de demo hace llegar un aviso y muestra lo que viaja ----------
  function iso(t) { var d = new Date(t - 3 * 36e5); return d.toISOString().slice(0, 19) + '-03:00'; }   // hora de Argentina, como pide Viva Gestión
  T.demo = function () {
    var u = T.ultimo;
    return '<span class="lbl">Llega un aviso desde la app del socio</span><div class="fl">' + [['llamado', 'Llamado'], ['ayuda_ya', 'Ayuda ya'], ['no_funciona', 'No funciona'], ['mensaje', 'Mensaje']].map(function (q) { return '<button class="btn" data-a="dLlega" data-v="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '</div>' +
      (u ? '<span class="lbl">Lo que viaja: sin motivo ni texto</span><pre>' + h(JSON.stringify(u.aviso, null, 1)) + '</pre><span class="lbl">Lo que Vivapp consulta de vuelta</span><pre>' + h(JSON.stringify(u.vuelta, null, 1)) + '</pre>' : '');
  };
  AD.dLlega = function (d) {
    var caso = { llamado: [511320, 'SAR-12', 'ya', null], ayuda_ya: [487655, 'Zona peso libre', 'ya', null], no_funciona: [509877, 'SAR-09', 'puede_esperar', null], mensaje: [509877, null, 'puede_esperar', '¿Puedo sumar un día de piernas a la semana?'] }[d.v];
    var s = a.socio(caso[0]), id = 'vivapp_' + Math.random().toString(36).slice(2, 12).toUpperCase(), sala = !!TIPO[d.v].sala, ahora = Date.now();
    D().pedidos.push({ id: 'ped_n' + (++nid), socioEvoId: s.socioEvoId, sedeId: s.sedeId, tipo: d.v, estado: 'abierto', personaId: sala ? null : a.profeDe(s), tomadoPor: null, abiertoEn: ahora, tomadoEn: null, cerradoEn: null, cierre: null, zona: caso[1], avisoId: id, textoVivapp: caso[3], lineaVivapp: null });
    T.ultimo = { aviso: { id: id, tipo: d.v, socioId: s.vivapp.socioId, sedeId: s.sedeId, zona: caso[1], urgencia: caso[2], personaId: a.profeDe(s), creadoEn: iso(ahora) }, vuelta: { id: id, estado: 'abierto', tomadoEn: null, cerradoEn: null } };
    a.pintarDemo();
  };

  a.render();
})();
