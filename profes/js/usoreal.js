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
  // T-R v182 (ítem 1, el profe referente): el socio de prueba se llama como quiera quien prueba. Por defecto, Juanjo Colombo. Vive en este equipo (U.nom).
  function NOM() { return (U.on && U.nom) || 'Juanjo'; }
  function limpio(t) { return String(t || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
  function poneNombre() { var s = a.socio(JID); if (!s) return; var n = NOM(); s.nombre = n; s.apellido = n === 'Juanjo' ? 'Colombo' : ''; poneYo(); }
  // T-R v187 (ítem 1): en Uso real, el profe que prueba (el que entró en este equipo) se llama como el apodo de "¿Cómo te llamamos?" y firma con él, en las dos apps. Los otros profes siguen con su nombre.
  var ORIG = {};
  function poneYo() {
    if (U.on && U.nom && T2.S && T2.S.persona) U.yo = T2.S.persona;
    Object.keys(ORIG).forEach(function (id) { var p = a.persona(id); if (p && !(U.on && U.nom && U.yo === id)) { p.nombre = ORIG[id][0]; p.apellido = ORIG[id][1]; delete ORIG[id]; } });
    if (U.on && U.nom && U.yo) { var p = a.persona(U.yo); if (p) { if (!ORIG[U.yo]) ORIG[U.yo] = [p.nombre, p.apellido]; p.nombre = U.nom; p.apellido = ''; } }
  }
  function guardarLS() { try { localStorage.setItem(LS, JSON.stringify(U)); } catch (e) {} }
  function J() { return a.socio(JID); }
  function D() { return T2.D; }

  // ---------- Lo guardado: se toma después de cada toque y se vuelve a poner al abrir y al reiniciar la demo ----------
  function tomar() {
    if (!U.on) return;
    var d = D(), B = window.VPdemo().BORR, borr = {};
    Object.keys(B).forEach(function (p) { if (B[p] && B[p][JID]) borr[p] = B[p][JID]; });
    U.rutinas = d.rutinas.filter(function (r) { return r.socioEvoId === JID && SEMILLA.indexOf(r.id) < 0; });
    U.asignaciones = d.asignaciones.filter(function (x) { return x.socioEvoId === JID; });
    U.borr = borr;
    guardarLS();
  }
  // T-R v13 (M7, la prueba de Papu): la ficha del que prueba no trae la vida de la demo (edad, una rutina de otro profe de mayo, la vuelta después de 13 semanas)
  var SEMILLA = (function () { var d = D(); return d && d.rutinas ? d.rutinas.filter(function (r) { return r.socioEvoId === JID; }).map(function (r) { return r.id; }) : []; })();
  function sinHistoria() {
    var d = D(), s = J(); if (!s) return;
    s.fechaNacimiento = null; s.ultimaEntrada = null; s.entradaAnterior = null; s.entradas4Semanas = 0;
    d.rutinas = d.rutinas.filter(function (r) { return !(r.socioEvoId === JID && SEMILLA.indexOf(r.id) >= 0); });
    d.asignaciones = d.asignaciones.filter(function (x) { return !(x.socioEvoId === JID && x.hasta); });
  }
  function poner() {
    if (!U.on) return;
    var d = D(), s = J(), B = window.VPdemo().BORR;
    poneNombre(); sinHistoria();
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
    var est = []; try { est = a.estuvoPaquete ? a.estuvoPaquete(s) : []; } catch (_) {}
    return { t: 'rutina', v: 1, nom: NOM(), estuvo: est, socio: JID, id: r.id, firmo: p ? p.nombre : '', firmoAp: p ? p.apellido : '', fecha: r.fecha, hasta: r.vigenteHasta, firmadaEn: r.firmadaEn, titulo: r.titulo, origen: r.origen,
      nota: r.nota ? { texto: r.nota.texto, por: pn ? pn.nombre : '', fecha: r.nota.fecha } : null,
      dias: r.dias.map(function (d) {
        return { k: d.clave, n: nomDia(d), min: a.minDia ? a.minDia(d) : 0, act: { on: !!(d.activacion && d.activacion.activa), min: d.activacion ? d.activacion.minutos : 0 }, car: { on: !!(d.cardio && d.cardio.activo), eq: d.cardio ? d.cardio.equipo : '', min: d.cardio ? d.cardio.minutos : 0 },
          ex: d.ejercicios.map(function (x) {
            var b = EJ[x.ejercicioId], l = LIB[x.ejercicioId] || {}, ip = x.indicacionPor ? a.persona(x.indicacionPor) : null;
            return { id: x.ejercicioId, n: b.n, g: b.g, sr: x.series, con: x.conteo, rep: x.repeticiones, repH: x.repeticionesHasta, seg: x.segundos, kg: x.cargaKg, kgS: x.variante === 'por_serie' && x.cargasKg ? x.cargasKg.slice() : null, paso: x.pasoKg || 0, elem: b.elem || null, lado: !!b.lado, kg0: !!b.kg0,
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
      if (P) copiar(enlace(P), function () { T2.copiado = true; a.toast('Firmada. El enlace quedó copiado: pegalo en la app del socio.'); }, function () { T2.copiado = false; a.toast('Firmada. Tocá “Mandarle la rutina”, acá abajo, para llevarla a la app del socio.'); });
    }
    return r;
  };

  // ---------- Lo del socio: su app copia un enlace con lo que hizo ----------
  function recibir(o) {
    if (!o || o.t !== 'socio' || o.socio !== JID) return 'Eso no es lo de la app de ' + NOM() + '. Copialo de nuevo desde su app: al cerrar la sesión, tocá “Copiar para el profe”.';
    U.socio = { perfil: o.perfil || null, onboardingEn: o.onboardingEn || null, entradas: o.entradas || [], sesiones: o.sesiones || [], copiado: o.copiado || null };
    guardarLS(); poner(); a.render();
    return 'Listo: ' + o.sesiones.length + (o.sesiones.length === 1 ? ' sesión' : ' sesiones') + ' y ' + (o.entradas || []).length + (o.entradas && o.entradas.length === 1 ? ' entrada' : ' entradas') + ' de ' + NOM() + '.';
  }
  // T50: la dirección del profe que prueba con Juanjo (?uso=1) enciende Uso real la primera vez; nunca pisa una elección hecha
  if (/[?&]uso=1\b/.test(location.search) && U.on === undefined) { U.on = true; guardarLS(); }
  // En la copia instalable, abrir el enlace lo toma solo
  if (/#vivapp=/.test(location.hash)) { var o0 = decodificar(location.hash); if (o0 && o0.t === 'socio') { U.on = true; PEGA.msg = recibir(o0); } history.replaceState(null, '', location.pathname); }

  // ---------- Panel de demo: la sección Uso real ----------
  var demo0 = T2.demo;
  T2.demo = function () {
    var o = demo0 ? demo0() : '', s = J(), r = a.rutFirmada(s), so = U.socio;
    o += '<span class="lbl">Uso real · ' + h(NOM()) + ', socio de prueba (T40)</span>';
    o += '<p>Encendido, este equipo recuerda lo de ' + h(s ? a.nom(s) : NOM()) + ' (su rutina, quién la firmó, su borrador y lo que traiga de su app) al cerrar y abrir. Lo demás de la demo sigue inventado.</p>';
    o += '<div class="fl"><button class="tg' + (U.on ? ' on' : '') + '" data-a="uOn" role="switch" aria-checked="' + !!U.on + '"><span class="sw' + (U.on ? ' on' : '') + '"><i></i></span>Uso real</button></div>';
    if (U.on) {
      o += '<span class="lbl">Tu nombre en la prueba</span><div class="fl"><b>' + h(NOM()) + '</b><button class="btn" data-a="uNom">Cambiar</button></div>';
      o += '<span class="lbl">Su rutina, para su app</span><p>' + (r ? 'Firmada por ' + h(a.nom(a.persona(r.personaId))) + ' el ' + a.fch(r.fecha) + '. Al firmarla se copia sola; si no, desde acá.' : 'Todavía no hay una rutina firmada de ' + h(NOM()) + '.') + '</p>';
      if (r) o += '<div class="fl"><button class="btn pri" data-a="uCopiar">Copiar para la app del socio</button></div>';
      o += '<span class="lbl">Lo de su app</span><p>' + (so ? (so.sesiones.length + (so.sesiones.length === 1 ? ' sesión' : ' sesiones') + ' y ' + so.entradas.length + (so.entradas.length === 1 ? ' entrada' : ' entradas') + (so.copiado ? ', copiadas el ' + a.fch(so.copiado.slice(0, 10)) : '') + '.') : 'Todavía nada.') + ' En su app: Demo · Uso real · Copiar para el profe.</p>';
      o += '<div class="fl"><button class="btn" data-a="uPegar">Pegar lo del socio</button></div>';
      if (PEGA.abierto) o += '<textarea id="uTxt" rows="3" aria-label="El enlace que copió su app" placeholder="Pegá acá el enlace que copió su app"></textarea><div class="fl"><button class="btn pri" data-a="uTomar">Usar el enlace</button></div>';
      if (PEGA.msg) o += '<p role="status">' + h(PEGA.msg) + '</p>';
      o += '<span class="lbl">Borrar</span><div class="fl"><button class="btn" data-a="uBorrar">Borrar lo guardado en este equipo</button></div>';
    }
    return o;
  };
  var AD = a.AD;
  AD.uOn = function () { U.on = !U.on; PEGA = { abierto: false, msg: '' }; if (U.on) { tomar(); } guardarLS(); poneNombre(); a.pintarDemo(); };
  AD.uNom = function () { pedirNombre(); return true; };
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
    try { localStorage.removeItem(LS); } catch (e) {} U = {}; poneYo(); PEGA = { abierto: false, msg: 'Borrado. La demo vuelve a ser la de siempre.' };
    a.AD.dReset(); a.render(); return true;
  };
  function confirmar(b) {   // dos toques: el primero pide confirmación en el mismo botón (sin ventanas del navegador)
    if (b.dataset.ok === '1') return true;
    b.dataset.ok = '1'; b.textContent = 'Tocá de nuevo para borrar'; setTimeout(function () { if (b.isConnected) { b.dataset.ok = ''; b.textContent = 'Borrar lo guardado en este equipo'; } }, 4000);
    return false;
  }
  // ---------- T50 · En la ficha de Juanjo, con Uso real: mandarle la rutina y pegar lo que manda su app (sin pasar por el panel de demo) ----------
  // Es de la prueba, no del producto: en Viva Gestión la rutina y las sesiones viajan solas. En el teléfono, el enlace de Juanjo abre en el navegador,
  // no en la app instalada: por eso se pega.
  var PF = { abierto: false, msg: '' };
  T2.alumnoPrueba = function (s) {
    if (!U.on || s.socioEvoId !== JID) return '';
    var r = a.rutFirmada(s), so = U.socio, ult = so && so.sesiones && so.sesiones.length ? so.sesiones.slice().sort(function (x, y) { return x.fecha < y.fecha ? 1 : -1; })[0] : null;
    var n = h(NOM()), o = '<div class="caja prueba"><span class="lbl">Prueba con ' + n + ' · sin servidor</span><p class="fuente">Si la app del socio está en este mismo teléfono, el enlace queda copiado: abrí una pestaña nueva del navegador y pegalo en la barra de direcciones.</p>';
    o += '<div class="pf"><span class="ft"><b>Su rutina, para su app</b><span>' + (r ? 'Firmada por ' + h(a.nom(a.persona(r.personaId))) + ' el ' + a.fch(r.fecha) + '. Le llega como un enlace por WhatsApp.' : 'Todavía no le firmaste una rutina.') + '</span></span>' + (r ? '<button class="btn pri" data-a="uMandar">Mandarle la rutina</button>' : '') + '</div>';
    o += '<div class="pf"><span class="ft"><b>Lo que hizo, desde su app</b><span>' + (so ? so.sesiones.length + (so.sesiones.length === 1 ? ' sesión' : ' sesiones') + (ult ? ', la última el ' + a.fch(ult.fecha) : '') + (so.copiado ? ' · te lo mandó el ' + a.fch(so.copiado.slice(0, 10)) + ' a las ' + so.copiado.slice(11, 16) : '') : 'Todavía nada. Cuando ' + n + ' te mande su enlace, copialo y tocá Pegar.') + '</span></span><button class="btn" data-a="uPegarF">Pegar lo que te mandó</button></div>';
    if (PF.abierto) o += '<textarea id="uTxtF" rows="3" aria-label="El enlace que te mandó ' + n + '" placeholder="Pegá acá el enlace que te mandó ' + n + '"></textarea><button class="btn pri" data-a="uTomarF">Usar el enlace</button>';
    if (PF.msg) o += '<p role="status" class="fuente">' + h(PF.msg) + '</p>';
    return o + '</div>';
  };
  a.A.uMandar = function () {
    var P = paquete(); if (!P) return true;
    var u = enlace(P), t = NOM() + ': tu rutina de Viva, firmada por ' + P.firmo + '. Abrila con este enlace: ' + u;
    PF.msg = '';
    // T-R v182 (ítem 2): el enlace queda copiado siempre (mismo teléfono: se pega en la app del socio) y, si el teléfono lo ofrece, se abre además el menú de compartir
    copiar(u, function () { PF.msg = 'Copiada: pegala en la app del socio (en este teléfono) o en WhatsApp.'; a.render(); }, function () { PF.msg = 'No se pudo copiar.'; a.render(); });
    if (navigator.share) navigator.share({ text: t }).then(function () { PF.msg = 'Enviada.'; a.render(); }, function () {});
    return true;
  };
  a.A.uPegarF = function () {
    PF.msg = ''; var t = null;
    try { if (navigator.clipboard && navigator.clipboard.readText) t = navigator.clipboard.readText(); } catch (e) { t = null; }
    if (t && t.then) t.then(function (x) { var o = decodificar(x); if (o) { PF.msg = recibir(o); PF.abierto = false; } else { PF.abierto = true; PF.msg = 'Lo copiado no es el enlace de su app. Pegalo acá.'; } a.render(); }, function () { PF.abierto = true; a.render(); });
    else PF.abierto = true;
  };
  a.A.uTomarF = function () { var o = decodificar(($('#uTxtF') || {}).value); PF.msg = o ? recibir(o) : 'Eso no es el enlace de su app.'; if (o) PF.abierto = false; };
  // ---------- T-R v182 (ítem 1) · "¿Cómo te llamamos?": la primera vez que alguien entra con Uso real, y desde el panel. Sin respuesta no se cierra ----------
  var PIDE = false;
  function pedirNombre() {
    var el = document.getElementById('uNom');
    if (!el) { el = document.createElement('div'); el.id = 'uNom'; el.className = 'hoja'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'uNomT'); document.getElementById('hoja').parentNode.appendChild(el);
      el.addEventListener('click', function (ev) { if (ev.target.closest('[data-unom]')) guardarNombre(); });
      el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); guardarNombre(); } }); }
    PIDE = true;
    el.innerHTML = '<div class="hc"><div class="hh"><h2 id="uNomT">¿Cómo te llamamos?</h2></div><p class="fuente">Un apodo, solo para esta prueba. Queda en este equipo. No pongas el nombre de un socio tuyo.</p>' +
      '<input id="uNomIn" type="text" maxlength="20" autocomplete="off" autocapitalize="words" aria-label="Tu apodo" value="' + h(U.nom || 'Juanjo') + '"><button class="btn pri" data-unom>Listo</button></div>';
    el.hidden = false; setTimeout(function () { var i = document.getElementById('uNomIn'); if (i) { i.focus(); i.select(); } }, 50);
  }
  function guardarNombre() {
    U.nom = limpio((document.getElementById('uNomIn') || {}).value) || 'Juanjo'; PIDE = false; guardarLS(); poneNombre();
    document.getElementById('uNom').hidden = true; a.toast('Listo, ' + U.nom); a.render();
  }
  setInterval(function () { if (U.on && !U.nom && !PIDE && T2.S && T2.S.persona) pedirNombre(); if (U.on && U.nom && T2.S && T2.S.persona && U.yo !== T2.S.persona) { poneYo(); guardarLS(); a.render(); } }, 400);
  window.VPuso = { U: function () { return U; }, paquete: paquete, codificar: codificar, decodificar: decodificar, recibir: recibir };   // para las pruebas

  poner(); a.render();

  // ---------- T52 (12/12) · Lo que el socio cambió de su rutina, sin validar: verlo, validarlo con un toque, hablarlo o corregirlo ----------
  // decisiones.md 12/12: el habitual cambia su rutina firmada sin esperar firma y el avanzado arma la suya; el profe lo ve en la ficha y en Por hacer,
  // lo valida todo junto con un toque ("Validó {profe} · fecha", que el socio ve) o lo charla; nada se bloquea. Corregir abre el armado de siempre.
  // Los pedidos de cambio del socio entran al Buzón (tipo "Pedido de cambio") y la respuesta vuelve con la rutina.
  // Andamio de Uso real como el resto de este archivo: en el producto viaja por el servidor (para-gestion.md 29, supuesto).
  U.val = U.val || { cam: {}, propia: null, hablar: null }; U.ped = U.ped || {};
  function yoN() { var p = a.persona(T2.S.persona); return p ? p.nombre : 'Tu profe'; }
  function camPend() { var so = U.socio; return so && so.cambios ? so.cambios.filter(function (c) { return !c.val && !U.val.cam[c.id]; }) : []; }
  function propPend() { var p = U.socio && U.socio.propia; return p && !p.val && !(U.val.propia && U.val.propia.de >= (p.mod || p.en)) ? p : null; }   // T-R v189 (12b): se valida contra el último cambio (mod), no contra cuándo se armó (en)
  function camFecha(t) { return t ? a.fch(new Date(t).toISOString().slice(0, 10)) : ''; }
  // Los pedidos que trajo su app, en el Buzón (uno por pedido; su estado acá se guarda en este equipo)
  var RESP = { sigue_igual: 'Sigue igual: te cuento por qué', lo_vemos_en_la_sala: 'Lo vemos en tu próxima visita', cambie_la_rutina: 'Te cambié la rutina', si_dale: 'Sí, dale', mejor_no: 'Mejor no: te cuento por qué', no_sigue: 'No sigue en el gimnasio' };
  function pedPoner() {
    var so = U.socio, s = J(); if (!U.on || !so || !s) return;
    (so.pedidos || []).forEach(function (p) {
      var id = 'ux_' + p.id, g = U.ped[id], ya = D().pedidos.filter(function (x) { return x.id === id; })[0];
      if (ya) return; if (p.estado !== 'pendiente' && !g) return;
      D().pedidos.push({ id: id, socioEvoId: JID, sedeId: s.sedeId, tipo: 'cambio_rutina', estado: g ? g.estado : 'abierto', personaId: a.profeDe(s), tomadoPor: g ? g.tomadoPor : null, abiertoEn: p.en || Date.now(), tomadoEn: g ? g.tomadoEn : null,
        cerradoEn: g ? g.cerradoEn : null, cierre: g ? g.cierre : null, cerradoPor: g ? g.cerradoPor : null, zona: null, avisoId: null, textoVivapp: 'Desde su app: ' + p.txt + '.', lineaVivapp: g ? g.lineaVivapp : null });
    });
  }
  function pedTomar() { D().pedidos.forEach(function (p) { if (String(p.id).indexOf('ux_') === 0) U.ped[p.id] = { estado: p.estado, tomadoPor: p.tomadoPor, tomadoEn: p.tomadoEn, cerradoEn: p.cerradoEn, cierre: p.cierre, cerradoPor: p.cerradoPor, lineaVivapp: p.lineaVivapp }; }); }
  var tomar0 = tomar; tomar = function () { tomar0(); if (U.on) { pedTomar(); guardarLS(); } };
  var poner0 = poner; poner = function () { poner0(); if (U.on) sinHistoria(); pedPoner(); };
  // T-R v13 (C4, la prueba de Papu): al abrir, los pedidos que trajo su app vuelven al Buzón y a la ficha, como las sesiones (antes, el primer poner() corría antes de este gancho)
  if (U.on) { sinHistoria(); pedPoner(); a.render(); }
  // M6 (la prueba de Papu): en Uso real, la app recuerda al profe que entró en este teléfono; "Salir" lo olvida
  var tomarM6 = tomar; tomar = function () { tomarM6(); if (U.on && T2.S && T2.S.persona && U.persona !== T2.S.persona) { U.persona = T2.S.persona; guardarLS(); } };
  var salirM6 = a.A.salir; a.A.salir = function () { if (U.persona) { delete U.persona; guardarLS(); } return salirM6.apply(this, arguments); };
  if (U.on && U.persona && T2.S && !T2.S.persona && a.persona(U.persona)) { a.A.prof({ id: U.persona }); '1234'.split('').forEach(function (n) { a.A.pin({ n: n }); }); a.render(); }
  // C4 · "Contestar y cerrar" un pedido de su app copia el enlace solo (como Validar): la respuesta le llega cuando lo pega
  var buzCerrar0 = a.A.buzCerrar; a.A.buzCerrar = function () {
    var p = D().pedidos.filter(function (x) { return x.id === T2.S.buz; })[0], r = buzCerrar0.apply(this, arguments);
    if (U.on && p && String(p.id).indexOf('ux_') === 0) { tomar(); mandarSolo('Contestaste.'); }
    return r;
  };
  var recibir0 = recibir; recibir = function (o) {
    var r = recibir0(o);
    if (o && o.t === 'socio' && o.socio === JID) { U.socio.cambios = o.cambios || []; U.socio.propia = o.propia || null; U.socio.pedidos = o.pedidos || []; guardarLS(); pedPoner(); a.render(); }
    var n = camPend().length, pp = propPend();
    return r + (n ? ' ' + n + (n === 1 ? ' cambio a su rutina, sin validar.' : ' cambios a su rutina, sin validar.') : '') + (pp ? ' Armó la suya, sin validar.' : '');
  };
  // Lo que vuelve a su app con la rutina: las validaciones, "lo hablamos en la sala" y las respuestas a sus pedidos
  var paquete0 = paquete; paquete = function () {
    var P = paquete0(); if (!P) return P;
    P.val = { cam: U.val.cam, propia: U.val.propia, hablar: U.val.hablar };
    P.resp = D().pedidos.filter(function (p) { return String(p.id).indexOf('ux_') === 0 && p.estado === 'cerrado'; }).map(function (p) {
      var pr = a.persona(p.cerradoPor); return { id: String(p.id).slice(3), txt: (RESP[p.cierre] || 'Cerrado') + (p.lineaVivapp ? '. ' + p.lineaVivapp : ''), por: pr ? pr.nombre : '', en: p.cerradoEn };
    });
    return P;
  };
  function mandarSolo(msg) {   // el toque de Validar es el gesto que el navegador pide para copiar: el enlace sale solo, como al firmar
    tomar(); var P = paquete();
    if (P) copiar(enlace(P), function () { a.toast(msg + ' El enlace quedó copiado: pegalo en su app.'); }, function () { a.toast(msg + ' Tocá “Mandarle la rutina” para que lo vea.'); });
    else a.toast(msg);
  }
  a.A.t52Val = function () {
    var t = Date.now(), n = 0;
    camPend().forEach(function (c) { U.val.cam[c.id] = { por: yoN(), en: t }; n++; });
    var pp = propPend(); if (pp) U.val.propia = { por: yoN(), en: t, de: pp.mod || pp.en };
    guardarLS(); mandarSolo(pp ? 'Validaste la rutina que armó.' : n === 1 ? 'Validaste su cambio.' : 'Validaste sus ' + n + ' cambios.');
  };
  a.A.t52Hab = function () { U.val.hablar = { por: yoN(), en: Date.now() }; guardarLS(); mandarSolo('Le avisa que lo ven en la sala.'); };
  function listaCam(L) {
    return '<div class="ses">' + L.map(function (c) { return '<div class="se"><span class="sf">' + camFecha(c.en) + '</span><span class="st">' + h(c.diaN || ('Día ' + c.dia)) + ' · ' + h(c.txt) + '</span>' + (c.val || U.val.cam[c.id] ? a.chip('validado', 'exito') : a.chip('sin validar', 'aviso')) + '</div>'; }).join('') + '</div>';
  }
  function cajaCambios(s) {
    var so = U.socio; if (!so) return '';
    var C = so.cambios || [], pend = camPend(), P = so.propia, pp = propPend(), n = h(NOM()), o = '';
    if (!C.length && !P) return '';
    o += '<div class="caja t52"><span class="lbl">Su rutina, cambiada por ' + n + ' ' + (pend.length || pp ? a.chip('sin validar', 'aviso') : a.chip('validado', 'exito')) + '</span>';
    if (P) o += '<b>Armó la suya el ' + camFecha(P.en) + (P.rige ? ' y la sigue' : ', guardada') + '</b><span class="fuente">' + (P.origen === 'base' ? 'Desde la base de Viva (' + h(String(P.baseN || '').split(' · ')[0].toLowerCase()) + '), sin validar por un profe.' : P.origen === 'profe' ? 'Desde la rutina firmada.' : 'De cero.') + '</span>' +
      P.dias.map(function (d) { return '<p><b>' + h(d.n) + '</b>: ' + (d.ex.length ? h(d.ex.join(' · ')) : 'sin ejercicios') + '</p>'; }).join('');
    if (C.length) o += (P ? '<span class="lbl">Cambios a la firmada</span>' : '') + listaCam(C);
    var val = Object.keys(U.val.cam).map(function (k) { return U.val.cam[k]; }).sort(function (x, y) { return y.en - x.en; })[0];
    if (pend.length || pp) o += '<div class="fl"><button class="btn pri" data-a="t52Val">' + (pp && !pend.length ? 'Validar la suya' : pend.length === 1 && !pp ? 'Validar el cambio' : 'Validar todo') + '</button><button class="btn" data-a="t52Hab">Lo hablamos en la sala</button>' + (a.rutFirmada(s) ? '<button class="btn" data-a="ajustar">Corregir la rutina</button>' : '') + '</div>';
    else if (val) o += '<p class="fuente">Validaste el ' + camFecha(val.en) + '. ' + n + ' lo ve en su app cuando le mandás la rutina.</p>';
    if (U.val.hablar) o += '<p class="fuente">Le avisaste el ' + camFecha(U.val.hablar.en) + ' que lo ven en la sala.</p>';
    return o + '<p class="fuente">Lo cambió en su app sin esperar firma (decisión del 12/12). Validar no cambia la rutina: le dice que la miraste, con tu nombre y la fecha. Corregir abre el armado; al firmar, la nueva reemplaza sus cambios.</p></div>';
  }
  var aluPrueba0 = T2.alumnoPrueba;
  T2.alumnoPrueba = function (s) { var o = aluPrueba0(s); return U.on && s.socioEvoId === JID ? o + cajaCambios(s) : o; };
  var hacer0 = T2.hacerArriba;
  T2.hacerArriba = function () {
    var pend = U.on ? camPend() : [], pp = U.on ? propPend() : null, o = '';
    if (pend.length || pp) o = '<div class="caja medio"><b class="punto g">' + (pend.length + (pp ? 1 : 0)) + '</b><span class="ft"><b>' + h(NOM()) + (pp ? ' armó su rutina' : ' cambió su rutina') + '</b><span>' + (pend.length ? pend.length + (pend.length === 1 ? ' cambio sin validar' : ' cambios sin validar') + ', el más viejo del ' + camFecha(pend[0].en) : 'Sin validar, del ' + camFecha(pp.en)) + '</span></span><button class="btn pri" data-a="t52Val">Validar</button><button class="btn" data-a="aluAbrir" data-id="' + JID + '">Ver</button></div>';
    return o + (hacer0 ? hacer0() : '');
  };
  // T-R v13 (C2, la prueba de Papu): en Uso real, el que prueba va primero en Por hacer mientras está sin profe (antes, al fondo de "De la sede, sin profe",
  // a 3,4 pantallas en el teléfono); "Tomar" lo toma y abre el armado de su rutina, sin volver a buscarlo en la lista.
  function tuPrueba() {
    var s = J();
    return U.on && s && !a.profeDe(s) ? '<div class="caja filas" id="uPrimero"><div class="tit"><h2>Tu prueba</h2><span class="muted">Sin profe: tomalo y armale la rutina</span></div><div class="fila"><span class="av">' + a.ini(s) + '</span><span class="ft"><b>' + h(a.nom(s)) + '</b><span>Socio de prueba, en este teléfono</span></span><button class="btn pri" data-a="tomar" data-id="' + JID + '">Tomar</button></div></div>' : '';
  }
  (function (f) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); })(function () { var h1 = T2.hacerArriba; T2.hacerArriba = function () { return tuPrueba() + (h1 ? h1() : ''); }; if (U.on) a.render(); });   // arriba de todo: después de que nuevos.js sume lo suyo
  var tomarA = a.A.tomar;
  a.A.tomar = function (d) {
    var r = tomarA.apply(this, arguments);
    if (U.on && +d.id === JID) { var s = J(); T2.S.socio = JID; T2.S.desde = 'hacer'; T2.S.motivo = 'armar'; a.abrirEditor(s, 'armar'); tomar(); }
    else setTimeout(function () { var b = document.querySelector('[data-a="abrir"][data-id="' + d.id + '"]'); if (b) { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); } }, 60);   // la vista queda en el socio tomado
    return r;
  };
  window.VPuso.paquete = paquete; window.VPuso.recibir = recibir;   // T52: las pruebas usan los de arriba, con validaciones y pedidos
})();

/* T30 v6 (4/12) · "Tu opinión": la bitácora de T40 (app/js/usoreal.js, "Anotar") para los profes de Viva que exploran la app con permiso del dueño.
   La misma pieza: guarda sola la pantalla y el momento, una calificación de un toque y una línea; la misma forma de nota y la misma tabla al copiar.
   Cambia la calificación (¿Te sirve? sí · más o menos · no), suma tres tareas opcionales y "Mandarle a Juanjo" (compartir del sistema; sin servidor, nada sale solo).
   Pide un código de profe (P1, P2…), nunca el nombre. ANDAMIO DE LA PRUEBA: se apaga en el panel de demo y no va al paquete de entrega. */
(function () {
  var T2 = window.VPT2, a = T2.api, h = a.h, $ = a.$, JID = 401233;
  var LS = 'vivapp.profe.opinion', T0 = Date.now();
  var O = (function () { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
  if (O.on === undefined) O.on = true;
  O.notas = O.notas || []; O.tareas = O.tareas || {}; O.enc = O.enc || {};
  // ---- La encuesta (v7): diez pasos cortos, ninguno obligatorio; cada toque se guarda y se retoma donde quedó. Frases revisadas con user-research (ticket T30) ----
  var AC = ['Nada de acuerdo', 'Poco', 'Ni sí ni no', 'Bastante', 'Muy de acuerdo'];
  var SUS = ['Creo que usaría esta app seguido.', 'La encontré más complicada de lo necesario.', 'Me resultó fácil de usar.', 'Creo que necesitaría que alguien me ayude para poder usarla.',
    'Las distintas partes de la app están bien conectadas entre sí.', 'Encontré cosas que funcionan distinto en distintos lugares.', 'Me imagino que la mayoría de los profes aprendería a usarla muy rápido.',
    'Me resultó engorrosa de usar.', 'Me sentí con confianza usándola.', 'Tuve que aprender muchas cosas antes de poder arrancar.'];
  var FUN = [['armar', 'Armar la rutina'], ['alumnos', 'Mis alumnos'], ['buzon', 'Buzón'], ['llamados', 'Llamados de la sala'], ['hacer', 'Por hacer']];
  var PANTS = ['En ninguna', 'Entrada (nombre y PIN)', 'Por hacer', 'Armar la rutina', 'Ficha del alumno', 'Buzón', 'Mis alumnos', 'Ejercicios'];
  function q1(k, t, ops, multi) { return { k: k, t: t, ops: ops, multi: !!multi }; }
  function qt(k, t) { return { k: k, t: t, txt: true }; }
  var PASOS = [
    { t: 'Tu trabajo hoy', p: 'Para leer el resto de tus respuestas.', q: [q1('t_alumnos', '¿A cuántos alumnos les armás rutina por semana?', ['Ninguno', '1 a 5', '6 a 15', 'Más de 15']),
      q1('t_como', '¿Cómo la armás hoy? (podés marcar varias)', ['Papel', 'Planilla', 'Una app', 'De memoria', 'Otra'], true), q1('t_tiempo', '¿Cuánto te lleva armar una?', ['Menos de 5 min', '5 a 15 min', '15 a 30 min', 'Más de 30 min'])] },
    { t: 'Facilidad · 1 de 2', p: 'Cuánto estás de acuerdo con cada frase, de 1 (nada) a 5 (muy de acuerdo).', sus: [0, 1, 2, 3, 4] },
    { t: 'Facilidad · 2 de 2', p: 'Cuánto estás de acuerdo con cada frase, de 1 (nada) a 5 (muy de acuerdo).', sus: [5, 6, 7, 8, 9] },
    { t: 'Cada parte de la app', p: 'Si no la probaste, marcá "No lo probé".', fun: true },
    { t: 'Moverte por la app', q: [qt('nav_busco', '¿Hubo algo que buscaste y no encontraste?'), q1('nav_perdi', '¿Hubo alguna pantalla donde no supiste qué hacer? (podés marcar varias)', PANTS, true)] },
    { t: 'El tiempo', q: [q1('tiempo', 'Armar una rutina acá, comparado con cómo lo hacés hoy:', ['Más rápido', 'Igual', 'Más lento', 'No armé ninguna'])] },
    { t: 'Agregar y sacar', q: [qt('sirvio', '¿Qué te sirvió, si algo?'), qt('sacarias', '¿Qué sacarías?'), qt('falta', '¿Qué le falta, si le falta algo?')] },
    { t: 'Tu criterio', q: [qt('criterio', '¿Algo de la app te pide hacer algo que, como profe, no harías?')] },
    { t: 'Dónde la usarías', q: [q1('donde', '¿Dónde la usarías? (podés marcar varias)', ['Tablet de la sala', 'Teléfono', 'Computadora en casa'], true)] },
    { t: 'Una sola, al final', q: [q1('usaria', 'Si mañana estuviera en la sala, ¿la usarías?', ['Sí', 'Solo si me obligan', 'No'])] }
  ];
  var ENC = null;   // paso abierto de la encuesta, o null
  function nomSocioPrueba() { var s = a.socio(JID); return s ? a.nom(s) : 'Juanjo Colombo'; }
  function respondido(i) {
    var P = PASOS[i], e = O.enc;
    if (P.sus) return P.sus.some(function (j) { return e['sus' + (j + 1)]; });
    if (P.fun) return FUN.some(function (f) { return e['f_' + f[0] + '_uso']; });
    return P.q.some(function (q) { var v = e[q.k]; return q.multi ? v && v.length : !!v; });
  }
  function nResp() { return PASOS.filter(function (x, i) { return respondido(i); }).length; }
  function sus() {   // SUS: solo con las 10 respondidas (regla del método). Impares: valor − 1; pares: 5 − valor; la suma × 2,5
    var t = 0; for (var j = 1; j <= 10; j++) { var v = O.enc['sus' + j]; if (!v) return null; t += j % 2 ? v - 1 : 5 - v; } return t * 2.5;
  }
  var ABIERTA = false, PEND = null, MSG = '', VERSION = (document.querySelector('script[src*="app.js?v="]') || { src: '' }).src.split('v=')[1] || '';
  function guardar() { try { localStorage.setItem(LS, JSON.stringify(O)); } catch (e) {} }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dm(f) { return +f.slice(8) + '/' + +f.slice(5, 7); }

  // ---- Dónde estaba y qué hacía: se anota solo ----
  var PANT = { hacer: 'Por hacer', buzon: 'Buzón', alumnos: 'Mis alumnos', ejercicios: 'Ejercicios', armar: 'Armar la rutina', alumno: 'Ficha del alumno' };
  var HOJA = { firma: 'firmar', origen: 'de dónde arranca', ej: 'elegir un ejercicio', demo: '' };
  function contexto() {
    var S = T2.S || {}, s, m;
    if (!S.persona) return { pant: 'Entrada (nombre y PIN)', mom: 'antes de entrar' };
    var p = PANT[S.vista] || S.vista || '—';
    if (S.hoja && HOJA[S.hoja.t] !== '') p += ' · ' + (HOJA[S.hoja.t] || S.hoja.t);
    s = S.ed ? a.socio(S.ed.socio) : S.socio ? a.socio(S.socio) : null;
    m = S.ed && s ? 'armando la rutina de ' + s.nombre : s ? 'mirando a ' + s.nombre : 'sin un alumno abierto';
    return { pant: p, mom: m };
  }

  // ---- Las tres tareas: se tildan solas cuando pasan ----
  var TAREAS = [
    ['rutina', 'Armarle la rutina a Juanjo Colombo', 'Vuelve después de 3 meses. Entrá con cualquier profe: está en Por hacer, en "De la sede". Tomalo, armale la rutina y firmala.'],
    ['mensaje', 'Contestar un mensaje del buzón', 'Entrá con Lucas o con Carolina, abrí el Buzón, elegí un mensaje y contestalo con una opción.'],
    ['llamado', 'Tomar un llamado de la sala', 'Tocá "Empezar": en unos segundos te llega un llamado de un socio. Tomalo con "Voy".']
  ];
  Object.defineProperty(TAREAS[0], 1, { get: function () { return 'Armarle la rutina a ' + nomSocioPrueba(); } });   // T-R v182: con apodo, la tarea dice el apodo
  function revisar() {
    var D = T2.D, nuevo = false, hoy = a.hoy();
    if (!D) return;
    function hecha(k) { if (!O.tareas[k]) { O.tareas[k] = new Date().toTimeString().slice(0, 5); nuevo = k; } }
    if (D.rutinas.some(function (r) { return r.socioEvoId === JID && r.estado === 'firmada' && r.fecha === hoy && r.firmadaEn >= T0; })) hecha('rutina');
    if (D.pedidos.some(function (p) { return p.tipo === 'mensaje' && p.estado === 'cerrado' && p.cerradoEn >= T0; })) hecha('mensaje');
    if (D.pedidos.some(function (p) { return (p.tipo === 'llamado' || p.tipo === 'ayuda_ya') && p.tomadoEn && p.tomadoEn >= T0; })) hecha('llamado');
    if (nuevo) { guardar(); a.toast('Tarea hecha.' + (nuevo === 'rutina' ? (T2.copiado ? ' El enlace de la rutina quedó copiado: pegalo en la app del socio.' : ' Para llevarla a la app del socio, tocá “Mandarle la rutina”.') : '') + ' Si querés, contá qué te pareció en "Tu opinión".'); pintarBoton(); }
  }

  // ---- El botón: en el menú, arriba de Demo; en la entrada, chico y abajo a la derecha ----
  var st = document.createElement('style');
  st.textContent = '#opBtn{position:fixed;right:12px;bottom:12px;z-index:45;min-height:44px;padding:0 14px;border-radius:8px;border:1px dashed var(--borde);background:var(--panel);color:var(--texto);font-size:13px;font-weight:600;opacity:.92}' +
    '#opBtn[hidden]{display:none}.menu #opBtn{position:static;flex:none;width:100%;padding:0 6px;opacity:1}.pc .menu #opBtn{width:auto;align-self:flex-start}' +
    '#opBtn .punto{margin-left:6px}#opHoja{align-items:center}#opHoja .hc{max-width:620px;max-height:calc(100% - 24px);overflow-y:auto;box-sizing:border-box}#opHoja .opcal{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#opHoja .opcal .btn{min-height:52px}' +
    '#opHoja input[type=text]{width:100%;box-sizing:border-box;min-height:48px;padding:0 12px;border-radius:8px;border:1px solid var(--borde);background:var(--fondo);color:var(--texto);font-size:16px}' +
    '#opHoja .optar{display:flex;flex-direction:column;gap:8px}#opHoja .opt1{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--borde);border-radius:8px}' +
    '#opHoja .opt1 .ft{flex:1}#opHoja .opt1 .btn{min-height:44px;font-size:14px}#opHoja .opok{color:var(--exito);font-weight:700}#opHoja p{margin:0;color:var(--tenue);line-height:1.4}#opHoja .opsec{display:flex;flex-direction:column;gap:10px;margin-top:14px}' +
    '#opHoja .opch{display:flex;flex-wrap:wrap;gap:8px}#opHoja .opch .btn{min-height:48px;font-size:15px}#opHoja .opch .btn[aria-pressed=true]{background:var(--acento);border-color:var(--acento);color:var(--fondo)}' +
    '#opHoja .opsus{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#opHoja .opsus .btn{min-height:48px;padding:0}#opHoja .opq{display:flex;flex-direction:column;gap:8px;padding:12px 0;border-top:1px solid var(--borde)}' +
    '#opHoja .opq b{font-size:16px}#opHoja .opesc{display:flex;justify-content:space-between;font-size:12px;color:var(--tenue)}#opHoja textarea{width:100%;box-sizing:border-box;min-height:64px;padding:10px 12px;border-radius:8px;border:1px solid var(--borde);background:var(--fondo);color:var(--texto);font:inherit;font-size:16px;resize:none}' +
    '#opHoja .opnav{display:flex;gap:8px;justify-content:space-between;margin-top:14px;position:sticky;bottom:-20px;background:var(--panel);padding:10px 0}';
  document.head.appendChild(st);
  var btn = document.createElement('button');
  btn.id = 'opBtn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Tu opinión: anotar qué te parece esta pantalla y mandárselo a Juanjo');
  document.body.appendChild(btn);
  var hoja = document.createElement('div');
  hoja.id = 'opHoja'; hoja.className = 'hoja'; hoja.hidden = true; hoja.setAttribute('role', 'dialog'); hoja.setAttribute('aria-labelledby', 'opT'); hoja.style.zIndex = 40;
  $('#hoja').parentNode.appendChild(hoja);
  function pintarBoton() {
    var n = TAREAS.filter(function (t) { return O.tareas[t[0]]; }).length;
    btn.innerHTML = 'Tu opinión' + (O.notas.length ? '<b class="punto">' + O.notas.length + '</b>' : '');
    btn.title = O.notas.length + ' notas · ' + n + ' de 3 tareas';
  }
  function ubicar() {
    var S = T2.S || {}, menu = $('#menu'), en = S.persona && menu && !menu.hidden && !document.body.classList.contains('enmarco');
    if (en) { if (btn.parentNode !== menu) menu.insertBefore(btn, $('#demoFab').parentNode === menu ? $('#demoFab') : $('#reloj')); }
    else if (btn.parentNode !== document.body) document.body.appendChild(btn);
    btn.hidden = !O.on || ABIERTA || !$('#demo').hidden;
    revisar();
  }
  setInterval(ubicar, 400);

  // ---- La hoja ----
  function ch(k, v, multi, lbl) {
    var e = O.enc[k], on = multi ? (e || []).indexOf(v) >= 0 : e === v;
    return '<button class="btn" data-op="r" data-k="' + k + '" data-v="' + h(String(v)) + '"' + (multi ? ' data-m="1"' : '') + ' aria-pressed="' + on + '">' + h(lbl || String(v)) + '</button>';
  }
  function pintarEnc() {
    var P = PASOS[ENC], o = '<div class="hc"><div class="hh"><h2 id="opT">Encuesta · ' + (ENC + 1) + ' de ' + PASOS.length + '</h2><button class="btn" data-op="encX">Seguir después</button></div>';
    o += '<b>' + h(P.t) + '</b>' + (P.p ? '<p>' + h(P.p) + '</p>' : '');
    if (P.sus) P.sus.forEach(function (j) {
      o += '<div class="opq"><b>' + h(SUS[j]) + '</b><div class="opch opsus" role="group" aria-label="' + h(SUS[j]) + '">' + [1, 2, 3, 4, 5].map(function (v) { return ch('sus' + (j + 1), v, false, String(v)); }).join('') + '</div><span class="opesc"><span>1 · nada de acuerdo</span><span>5 · muy de acuerdo</span></span></div>';
    });
    if (P.fun) FUN.forEach(function (f) {
      var u = O.enc['f_' + f[0] + '_uso'];
      o += '<div class="opq"><b>' + h(f[1]) + '</b><span>¿Lo usarías en un turno real?</span><div class="opch" role="group">' + ['Sí', 'A veces', 'No', 'No lo probé'].map(function (v) { return ch('f_' + f[0] + '_uso', v); }).join('') + '</div>' +
        (u && u !== 'No lo probé' ? '<span>¿Te ahorra o te suma trabajo?</span><div class="opch" role="group">' + ['Ahorra', 'Igual', 'Suma'].map(function (v) { return ch('f_' + f[0] + '_trab', v); }).join('') + '</div>' : '') + '</div>';
    });
    (P.q || []).forEach(function (q) {
      o += '<div class="opq"><b>' + h(q.t) + '</b>' + (q.txt ? '<textarea data-ek="' + q.k + '" maxlength="300" rows="2" aria-label="' + h(q.t) + '">' + h(O.enc[q.k] || '') + '</textarea>' :
        '<div class="opch" role="group" aria-label="' + h(q.t) + '">' + q.ops.map(function (v) { return ch(q.k, v, q.multi); }).join('') + '</div>') + '</div>';
    });
    o += '<div class="opnav"><button class="btn" data-op="encP" data-v="-1"' + (ENC ? '' : ' disabled') + '>‹ Atrás</button>' + (ENC < PASOS.length - 1 ? '<button class="btn pri" data-op="encP" data-v="1">Siguiente ›</button>' : '<button class="btn pri" data-op="encX">Terminar</button>') + '</div></div>';
    hoja.innerHTML = o;
  }
  function pintar() {
    if (ENC !== null) { pintarEnc(); return; }
    var c = PEND || contexto(), o = '<div class="hc"><div class="hh"><h2 id="opT">Tu opinión</h2><button class="btn" data-op="x">Cerrar</button></div>';
    if (!O.codigo) {
      o += '<p>Esto es para que le cuentes a Juanjo qué te parece la app, pantalla por pantalla. Lo que anotes queda en este equipo hasta que se lo mandes.</p>' +
        '<div class="opsec"><label class="lbl" for="opCod">Tu código de profe (te lo pasa Juanjo: P1, P2…). No pongas tu nombre.</label><input id="opCod" type="text" maxlength="3" autocomplete="off" placeholder="P1" style="max-width:140px">' +
        '<button class="btn pri" data-op="cod">Seguir</button>' + (MSG ? '<p role="status">' + h(MSG) + '</p>' : '') + '</div></div>';
      hoja.innerHTML = o; return;
    }
    o += '<p>' + h(c.pant) + ' · ' + h(c.mom) + '. Se anota solo, con la hora.</p>' +
      '<div class="opsec"><input id="opTx" type="text" maxlength="200" placeholder="Qué te parece (si querés)" aria-label="Qué te parece"><span class="lbl">¿Te sirve?</span>' +
      '<div class="opcal" role="group" aria-label="¿Te sirve?"><button class="btn" data-op="cal" data-v="si">Sí</button><button class="btn" data-op="cal" data-v="masomenos">Más o menos</button><button class="btn" data-op="cal" data-v="no">No</button></div></div>';
    o += '<div class="opsec"><span class="lbl">Tres tareas, si querés probarlas</span><div class="optar">' + TAREAS.map(function (t) {
      var ok = O.tareas[t[0]];
      return '<div class="opt1"><span class="ft"><b>' + (ok ? '<span class="opok">✓ </span>' : '') + h(t[1]) + '</b><p>' + (ok ? 'Hecha a las ' + ok + '.' : h(t[2])) + '</p></span>' +
        (ok ? '<button class="btn" data-op="sobre" data-v="' + t[0] + '">Opinar sobre esta</button>' : t[0] === 'llamado' ? '<button class="btn" data-op="llamado">Empezar</button>' : '') + '</div>';
    }).join('') + '</div></div>';
    var nr = nResp();
    o += '<div class="opsec"><span class="lbl">La encuesta · unos 5 minutos, una sola vez</span><p>' + (nr === PASOS.length ? '✓ Completa. Va con tus notas.' : nr ? 'Respondiste ' + nr + ' de ' + PASOS.length + ' pasos. Seguís donde quedaste.' : 'Diez pasos cortos, ninguno obligatorio. Podés dejarla a medias y seguir otro día.') + '</p>' +
      '<button class="btn" data-op="enc">' + (nr === PASOS.length ? 'Revisarla' : nr ? 'Seguir la encuesta' : 'Empezar la encuesta') + '</button></div>';
    o += '<div class="opsec"><span class="lbl">Tus notas: ' + O.notas.length + ' · código ' + h(O.codigo) + '</span><button class="btn pri" data-op="mandar"' + (O.notas.length || nResp() || TAREAS.some(function (t) { return O.tareas[t[0]]; }) ? '' : ' disabled') + '>Mandarle a Juanjo</button>' +
      (MSG ? '<p role="status">' + MSG + '</p>' : '') +
      '<div class="fl"><button class="btn" data-op="borrar">Borrar todo</button><button class="btn" data-op="otro">Cambiar el código</button></div></div></div>';
    hoja.innerHTML = o;
  }
  function abrir(sobre) {
    PEND = sobre ? { pant: 'Tarea: ' + sobre, mom: 'después de hacerla' } : contexto(); MSG = ''; ABIERTA = true; hoja.hidden = false; pintar(); ubicar();
    var f = $('#opCod') || $('#opTx'); if (f) f.focus();
  }
  function cerrar() { ENC = null; ABIERTA = false; PEND = null; MSG = ''; hoja.hidden = true; ubicar(); }
  var CAL = { si: 'Sí', masomenos: 'Más o menos', no: 'No' };
  function texto() {
    var n = TAREAS.filter(function (t) { return O.tareas[t[0]]; });
    return 'Vivapp Profes · opinión de ' + O.codigo + ' · v' + VERSION + ' · ' + dm(ymd(new Date())) + '\n\n' +
      'Tareas: ' + TAREAS.map(function (t) { return t[1] + (O.tareas[t[0]] ? ' ✓' : ' —'); }).join(' · ') + ' (' + n.length + ' de 3)\n\n' +
      '| Fecha | Pantalla | Qué hacía | ¿Te sirve? | Qué le parece |\n|---|---|---|---|---|\n' +
      O.notas.map(function (b) { return '| ' + dm(b.f) + ' ' + b.h + ' | ' + b.pant + ' | ' + b.mom + ' | ' + CAL[b.cal] + ' | ' + (b.txt ? b.txt.replace(/\|/g, '/') : '—') + ' |'; }).join('\n') + encTexto();
  }
  function encTexto() {
    if (!nResp()) return '';
    var e = O.enc, v = function (k) { var x = e[k]; return x && x.length ? (Array.isArray(x) ? x.join(', ') : String(x)) : '—'; }, s = sus(), o = '\n\nEncuesta (' + nResp() + ' de ' + PASOS.length + ' pasos)\n';
    o += '1. Tu trabajo: alumnos por semana ' + v('t_alumnos') + ' · cómo arma ' + v('t_como') + ' · cuánto tarda ' + v('t_tiempo') + '\n';
    o += '2. Facilidad (SUS, 1 a 5): ' + SUS.map(function (x, j) { return (j + 1) + ':' + (e['sus' + (j + 1)] || '—'); }).join(' ') + ' → ' + (s === null ? 'incompleto (hacen falta las 10)' : s + ' de 100') + '\n';
    o += '3. Por parte: ' + FUN.map(function (f) { return f[1] + ' ' + v('f_' + f[0] + '_uso') + (e['f_' + f[0] + '_trab'] ? ' / ' + e['f_' + f[0] + '_trab'] : ''); }).join(' · ') + '\n';
    o += '4. Buscó y no encontró: ' + v('nav_busco') + ' · no supo qué hacer en: ' + v('nav_perdi') + '\n';
    o += '5. Tiempo, comparado con hoy: ' + v('tiempo') + '\n';
    o += '6. Le sirvió: ' + v('sirvio') + ' · sacaría: ' + v('sacarias') + ' · le falta: ' + v('falta') + '\n';
    o += '7. Algo que como profe no haría: ' + v('criterio') + '\n8. Dónde la usaría: ' + v('donde') + '\n9. Si mañana estuviera en la sala: ' + v('usaria');
    return o.replace(/\|/g, '/');
  }
  hoja.addEventListener('input', function (e) { var k = e.target.dataset && e.target.dataset.ek; if (k) { O.enc[k] = e.target.value.trim(); guardar(); } });
  hoja.addEventListener('click', function (e) {
    var b = e.target.closest('[data-op]');
    if (e.target === hoja) { cerrar(); return; }
    if (!b) return;
    var k = b.dataset.op;
    if (k === 'x') cerrar();
    else if (k === 'enc') { var i0 = 0; while (i0 < PASOS.length - 1 && respondido(i0)) i0++; ENC = nResp() === PASOS.length ? 0 : i0; pintar(); hoja.querySelector('.hc').scrollTop = 0; }
    else if (k === 'encP') { ENC = Math.max(0, Math.min(PASOS.length - 1, ENC + +b.dataset.v)); pintar(); hoja.querySelector('.hc').scrollTop = 0; }
    else if (k === 'encX') { ENC = null; MSG = ''; pintar(); pintarBoton(); }
    else if (k === 'r') {
      var kk = b.dataset.k, vv = /^sus/.test(kk) ? +b.dataset.v : b.dataset.v;
      if (b.dataset.m) { var arr = O.enc[kk] || [], i = arr.indexOf(vv); if (i >= 0) arr.splice(i, 1); else arr.push(vv);
        if (kk === 'nav_perdi') arr = vv === 'En ninguna' && i < 0 ? ['En ninguna'] : arr.filter(function (x) { return x !== 'En ninguna' || vv === 'En ninguna'; });
        O.enc[kk] = arr; }
      else O.enc[kk] = O.enc[kk] === vv ? null : vv;   // tocar de nuevo la misma, la saca: ninguna es obligatoria
      if (/_uso$/.test(kk) && O.enc[kk] === 'No lo probé') O.enc[kk.replace('_uso', '_trab')] = null;
      var sc = hoja.querySelector('.hc').scrollTop; guardar(); pintar(); hoja.querySelector('.hc').scrollTop = sc;
    }
    else if (k === 'cod') {
      var v = String(($('#opCod') || {}).value || '').trim().toUpperCase();
      if (!/^P\d{1,2}$/.test(v)) { MSG = 'El código es una P y un número: P1, P2… Te lo pasa Juanjo.'; pintar(); return; }
      O.codigo = v; MSG = ''; guardar(); pintar();
    } else if (k === 'cal') {
      var c = PEND || contexto(), d = new Date();
      O.notas.push({ f: ymd(d), h: d.toTimeString().slice(0, 5), pant: c.pant, mom: c.mom, cal: b.dataset.v, txt: (($('#opTx') || {}).value || '').trim() });
      guardar(); pintarBoton(); cerrar(); a.toast('Anotado. Cuando termines, "Mandarle a Juanjo".');
    } else if (k === 'sobre') { abrir(TAREAS.filter(function (t) { return t[0] === b.dataset.v; })[0][1]); }
    else if (k === 'llamado') {
      cerrar(); a.toast('En unos segundos te llega un llamado de la sala. Si no entraste, entrá con cualquier profe.');
      setTimeout(function () { a.AD.dLlega({ v: 'llamado' }); a.render(); }, 6000);
    } else if (k === 'mandar') {
      var t = texto(), ok = function (m) { MSG = m; pintar(); };
      if (navigator.share) navigator.share({ title: 'Vivapp Profes · opinión de ' + O.codigo, text: t }).then(function () { ok('Listo. Gracias.'); }, function () { ok('No se mandó. Probá de nuevo.'); });
      else {
        var wa = 'https://wa.me/?text=' + encodeURIComponent(t);
        try { navigator.clipboard.writeText(t).then(function () { ok('Copiado. Pegalo en un mensaje a Juanjo, o <a href="' + wa + '" target="_blank" rel="noopener">abrí WhatsApp</a>.'); }, function () { ok('<a href="' + wa + '" target="_blank" rel="noopener">Abrí WhatsApp</a> para mandárselo.'); }); }
        catch (e2) { ok('<a href="' + wa + '" target="_blank" rel="noopener">Abrí WhatsApp</a> para mandárselo.'); }
      }
    } else if (k === 'borrar') {
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Tocá de nuevo para borrar'; return; }
      O.notas = []; O.tareas = {}; O.enc = {}; T0 = Date.now(); guardar(); pintarBoton(); MSG = 'Borradas.'; pintar();
    } else if (k === 'otro') { O.codigo = null; guardar(); pintar(); }
  });
  hoja.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'opCod') hoja.querySelector('[data-op=cod]').click(); if (e.key === 'Escape') cerrar(); });
  btn.addEventListener('click', function () { abrir(); });

  // ---- Panel de demo: se apaga acá ----
  var demo0 = T2.demo;
  T2.demo = function () {
    return (demo0 ? demo0() : '') + '<span class="lbl">Tu opinión · para profes que exploran (T30)</span><p>Encendido, el botón "Tu opinión" está en el menú. Es de la prueba: no va al paquete de entrega.</p>' +
      '<div class="fl"><button class="tg' + (O.on ? ' on' : '') + '" data-a="opOn" role="switch" aria-checked="' + !!O.on + '"><span class="sw' + (O.on ? ' on' : '') + '"><i></i></span>Tu opinión</button></div>';
  };
  a.AD.opOn = function () { O.on = !O.on; guardar(); a.pintarDemo(); ubicar(); };
  window.VPop = { O: function () { return O; }, texto: texto, contexto: contexto, sus: sus };   // para las pruebas
  pintarBoton(); ubicar();
})();
