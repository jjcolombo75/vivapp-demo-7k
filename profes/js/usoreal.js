/* Vivapp · App del profe · T40 (4/12): modo "Uso real". ANDAMIO DE LA PRUEBA DE JUANJO: no es producto ni va al paquete de entrega.
   En el producto, la rutina firmada viaja de Viva Gestión a Vivapp y las sesiones vuelven por el servidor (para-gestion.md § 13, puntos 8 a 11).
   Acá, sin servidor: el iPad guarda solo lo de Juanjo (sus rutinas, su asignación, su borrador y lo que trajo de su app) y lo vuelve a poner al abrir.
   La rutina sale hacia la app del socio como un enlace copiado (#vivapp=…); lo del socio entra pegando el enlace que copia su app.
   Apagado, la maqueta es la de siempre. Nada sale del iPad salvo lo que Juanjo copia. */
(function () {
  var T2 = window.VPT2, a = T2.api, VP = window.VP, EJ = VP.EJ, LIB = VP.LIB, BIB = VP.BIB;
  var LS = 'vivapp.profe.uso', JID = 401233, $ = a.$, h = a.h;
  var U = (function () { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
  var PEGA = { abierto: false, msg: '' };
  function guardarLS() { try { localStorage.setItem(LS, JSON.stringify(U)); } catch (e) {} }
  function J() { return a.socio(JID); }
  function D() { return T2.D; }

  // ---------- Lo guardado: se toma después de cada toque y se vuelve a poner al abrir y al reiniciar la demo ----------
  function tomar() {
    if (!U.on) return;
    var d = D(), B = window.VPdemo().BORR, borr = {};
    Object.keys(B).forEach(function (p) { if (B[p] && B[p][JID]) borr[p] = B[p][JID]; });
    U.rutinas = d.rutinas.filter(function (r) { return r.socioEvoId === JID; });
    U.asignaciones = d.asignaciones.filter(function (x) { return x.socioEvoId === JID; });
    U.borr = borr;
    guardarLS();
  }
  function poner() {
    if (!U.on) return;
    var d = D(), s = J(), B = window.VPdemo().BORR;
    if (U.rutinas) d.rutinas = d.rutinas.filter(function (r) { return r.socioEvoId !== JID; }).concat(a.clon(U.rutinas));
    if (U.asignaciones) d.asignaciones = d.asignaciones.filter(function (x) { return x.socioEvoId !== JID; }).concat(a.clon(U.asignaciones));
    Object.keys(U.borr || {}).forEach(function (p) { (B[p] = B[p] || {})[JID] = a.clon(U.borr[p]); });
    var so = U.socio;
    if (so) {   // lo que trajo de su app: lo que contó, sus sesiones y sus entradas (cuentan desde el día siguiente, como las de EVO)
      if (so.perfil) s.vivapp.perfil = a.clon(so.perfil);
      if (so.onboardingEn) s.vivapp.onboardingEn = so.onboardingEn;
      s.vivapp.sesiones = a.clon(so.sesiones || []).sort(function (x, y) { return x.fecha < y.fecha ? 1 : -1; });
      var en = (so.entradas || []).filter(function (f) { return f < a.hoy(); }).sort();
      if (en.length) {
        s.ultimaEntrada = { fecha: en[en.length - 1], hora: null };
        if (en.length > 1) s.entradaAnterior = en[en.length - 2];
        s.entradas4Semanas = en.filter(function (f) { return a.entre(f, a.hoy()) <= 28; }).length;
      }
    }
  }
  // Los dos lugares donde la demo se rearma
  ['dReset', 'dPrueba'].forEach(function (k) { var f = a.AD[k]; a.AD[k] = function (d, b) { var r = f(d, b); poner(); return r; }; });
  document.addEventListener('click', function () { setTimeout(tomar, 0); });
  document.addEventListener('input', function () { setTimeout(tomar, 0); });

  // ---------- La rutina, para la app del socio ----------
  function codificar(o) { var b = btoa(unescape(encodeURIComponent(JSON.stringify(o)))); return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decodificar(t) {
    var m = String(t || '').match(/#?vivapp=([A-Za-z0-9_-]+)/); if (!m) return null;
    var b = m[1].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
    try { return JSON.parse(decodeURIComponent(escape(atob(b)))); } catch (e) { return null; }
  }
  function enlace(o) {   // la app del socio vive un nivel arriba de profes/ en la copia instalable; en otro lugar, igual se pega
    return location.origin + location.pathname.replace(/profes\/(index\.html)?$/, '') + '#vivapp=' + codificar(o);
  }
  function nomDia(d) {
    var g = []; d.ejercicios.forEach(function (x) { var gg = EJ[x.ejercicioId].g; if (g.indexOf(gg) < 0) g.push(gg); });
    if (!g.length) return 'Sin ejercicios'; if (g.length >= 4) return 'Cuerpo completo';
    var t = g.length < 2 ? g[0] : g.slice(0, -1).join(', ') + ' y ' + g[g.length - 1]; t = t.toLowerCase(); return t[0].toUpperCase() + t.slice(1);
  }
  function paquete() {
    var s = J(), r = a.rutFirmada(s); if (!r) return null;
    var p = a.persona(r.personaId), pn = r.nota ? a.persona(r.nota.personaId) : null;
    return { t: 'rutina', v: 1, socio: JID, id: r.id, firmo: p ? p.nombre : '', firmoAp: p ? p.apellido : '', fecha: r.fecha, hasta: r.vigenteHasta, firmadaEn: r.firmadaEn, titulo: r.titulo, origen: r.origen,
      nota: r.nota ? { texto: r.nota.texto, por: pn ? pn.nombre : '', fecha: r.nota.fecha } : null,
      dias: r.dias.map(function (d) {
        return { k: d.clave, n: nomDia(d), act: { on: !!(d.activacion && d.activacion.activa), min: d.activacion ? d.activacion.minutos : 0 }, car: { on: !!(d.cardio && d.cardio.activo), eq: d.cardio ? d.cardio.equipo : '', min: d.cardio ? d.cardio.minutos : 0 },
          ex: d.ejercicios.map(function (x) {
            var b = EJ[x.ejercicioId], l = LIB[x.ejercicioId] || {}, ip = x.indicacionPor ? a.persona(x.indicacionPor) : null;
            return { id: x.ejercicioId, n: b.n, g: b.g, sr: x.series, con: x.conteo, rep: x.repeticiones, repH: x.repeticionesHasta, seg: x.segundos, kg: x.cargaKg, paso: b.paso || 0, kg0: !!b.kg0,
              vari: x.variante || null, desc: x.descansoSeg, corta: !!x.enVersionCorta, unido: !!x.unidoAlSiguiente, ind: x.indicacion || null, indPor: ip ? ip.nombre : null,
              base: b.ind || '', claves: (l.c || []).slice(0, 2), donde: a.donde(x.ejercicioId) };
          }) };
      }) };
  }
  function copiar(t, ok, mal) {
    try { navigator.clipboard.writeText(t).then(ok, mal); } catch (e) { mal(); }
  }
  // Al firmar a Juanjo con el modo encendido, se copia sola (el toque de Firmar es el gesto que el navegador pide para copiar)
  var firmarOk = a.A.firmarOk;
  a.A.firmarOk = function (d, b) {
    var s = T2.S.ed && a.socio(T2.S.ed.socio), esJ = U.on && s && s.socioEvoId === JID;
    var r = firmarOk(d, b);
    if (esJ) {
      tomar(); var P = paquete();
      if (P) copiar(enlace(P), function () { a.toast('Firmada. Uso real: el enlace de la rutina quedó copiado para pegar en tu app.'); }, function () { a.toast('Firmada. Uso real: copiala desde el panel de demo.'); });
    }
    return r;
  };

  // ---------- Lo del socio: su app copia un enlace con lo que hizo ----------
  function recibir(o) {
    if (!o || o.t !== 'socio' || o.socio !== JID) return 'Eso no es lo de la app de Juanjo. Copialo de nuevo desde su app: Demo · Uso real · Copiar para el profe.';
    U.socio = { perfil: o.perfil || null, onboardingEn: o.onboardingEn || null, entradas: o.entradas || [], sesiones: o.sesiones || [], copiado: o.copiado || null };
    guardarLS(); poner(); a.render();
    return 'Listo: ' + o.sesiones.length + (o.sesiones.length === 1 ? ' sesión' : ' sesiones') + ' y ' + (o.entradas || []).length + (o.entradas && o.entradas.length === 1 ? ' entrada' : ' entradas') + ' de Juanjo.';
  }
  // En la copia instalable, abrir el enlace lo toma solo
  if (/#vivapp=/.test(location.hash)) { var o0 = decodificar(location.hash); if (o0 && o0.t === 'socio') { U.on = true; PEGA.msg = recibir(o0); } history.replaceState(null, '', location.pathname); }

  // ---------- Panel de demo: la sección Uso real ----------
  var demo0 = T2.demo;
  T2.demo = function () {
    var o = demo0 ? demo0() : '', s = J(), r = a.rutFirmada(s), so = U.socio;
    o += '<span class="lbl">Uso real · Juanjo, socio de prueba (T40)</span>';
    o += '<p>Encendido, este iPad recuerda lo de Juanjo Colombo (su rutina, quién la firmó, su borrador y lo que traiga de su app) al cerrar y abrir. Lo demás de la demo sigue inventado.</p>';
    o += '<div class="fl"><button class="tg' + (U.on ? ' on' : '') + '" data-a="uOn" role="switch" aria-checked="' + !!U.on + '"><span class="sw' + (U.on ? ' on' : '') + '"><i></i></span>Uso real</button></div>';
    if (U.on) {
      o += '<span class="lbl">Su rutina, para su app</span><p>' + (r ? 'Firmada por ' + h(a.nom(a.persona(r.personaId))) + ' el ' + a.fch(r.fecha) + '. Al firmarla se copia sola; si no, desde acá.' : 'Todavía no hay una rutina firmada de Juanjo.') + '</p>';
      if (r) o += '<div class="fl"><button class="btn pri" data-a="uCopiar">Copiar para la app del socio</button></div>';
      o += '<span class="lbl">Lo de su app</span><p>' + (so ? (so.sesiones.length + (so.sesiones.length === 1 ? ' sesión' : ' sesiones') + ' y ' + so.entradas.length + (so.entradas.length === 1 ? ' entrada' : ' entradas') + (so.copiado ? ', copiadas el ' + a.fch(so.copiado.slice(0, 10)) : '') + '.') : 'Todavía nada.') + ' En su app: Demo · Uso real · Copiar para el profe.</p>';
      o += '<div class="fl"><button class="btn" data-a="uPegar">Pegar lo del socio</button></div>';
      if (PEGA.abierto) o += '<textarea id="uTxt" rows="3" aria-label="El enlace que copió su app" placeholder="Pegá acá el enlace que copió su app"></textarea><div class="fl"><button class="btn pri" data-a="uTomar">Tomar</button></div>';
      if (PEGA.msg) o += '<p role="status">' + h(PEGA.msg) + '</p>';
      o += '<span class="lbl">Borrar</span><div class="fl"><button class="btn" data-a="uBorrar">Borrar lo guardado en este iPad</button></div>';
    }
    return o;
  };
  var AD = a.AD;
  AD.uOn = function () { U.on = !U.on; PEGA = { abierto: false, msg: '' }; if (U.on) { tomar(); } guardarLS(); a.pintarDemo(); };
  AD.uCopiar = function (d, b) {
    var P = paquete(); if (!P) return true;
    copiar(enlace(P), function () { b.textContent = 'Copiado'; }, function () { b.textContent = 'No se pudo copiar'; });
    return true;
  };
  AD.uPegar = function () {
    PEGA.msg = '';
    var t = null;
    try { if (navigator.clipboard && navigator.clipboard.readText) t = navigator.clipboard.readText(); } catch (e) { t = null; }
    if (t && t.then) { t.then(function (x) { var o = decodificar(x); if (o) PEGA.msg = recibir(o); else { PEGA.abierto = true; PEGA.msg = 'En el portapapeles no hay un enlace de su app. Pegalo acá.'; } a.pintarDemo(); }, function () { PEGA.abierto = true; a.pintarDemo(); }); }
    else PEGA.abierto = true;
    a.pintarDemo(); return true;
  };
  AD.uTomar = function () { var o = decodificar(($('#uTxt') || {}).value); PEGA.msg = o ? recibir(o) : 'No es un enlace de la app del socio.'; if (o) PEGA.abierto = false; a.pintarDemo(); };
  AD.uBorrar = function (d, b) {
    if (!confirmar(b)) return true;
    try { localStorage.removeItem(LS); } catch (e) {} U = {}; PEGA = { abierto: false, msg: 'Borrado. La demo vuelve a ser la de siempre.' };
    a.AD.dReset(); a.render(); return true;
  };
  function confirmar(b) {   // dos toques: el primero pide confirmación en el mismo botón (sin ventanas del navegador)
    if (b.dataset.ok === '1') return true;
    b.dataset.ok = '1'; b.textContent = 'Tocá de nuevo para borrar'; setTimeout(function () { if (b.isConnected) { b.dataset.ok = ''; b.textContent = 'Borrar lo guardado en este iPad'; } }, 4000);
    return false;
  }
  window.VPuso = { U: function () { return U; }, paquete: paquete, codificar: codificar, decodificar: decodificar, recibir: recibir };   // para las pruebas

  poner(); a.render();
})();
