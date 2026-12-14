/* Vivapp · T53 · La biblioteca navegable del socio (decisiones.md 12/12: el formato que trajo Juanjo, con estética y contenido de Viva).
   Tres entradas (por músculo, con la figura y el grupo resaltado, la cantidad y tres ejemplos; por equipo; calentamiento y movilidad),
   la lista con buscador y filtros por equipo, y la ficha. No es sección: es el tercer segmento de Rutinas (Activas · Historial · Biblioteca; habitual y avanzado, 12/12 y 13/12), pintado en la página
   (#bibPag, modo 'pag'); y se abre en la hoja de la sesión (#salaSheet) desde "Cambiar este día" (agregar o cambiar, T52), desde "Cambiar" en la
   sesión ("Buscar en la biblioteca") y desde "Cómo se hace" (la ficha). El socio nuevo y el menor de 18 ven solo la ficha (11/12): el modo 'ver' no tiene "Elegir".
   T-R v189 (13/12): en la página, la ficha tiene "Sumar a mi rutina" (el mismo cambio "agregar" de "+ Agregar un ejercicio"); sin ruido para la prueba de Papu
   (no se muestran los equipos con menos de 3 ejercicios ni sus ejercicios); la figura femenina o masculina según el socio (Tu cuenta). Los datos, de BIBC (tools/app_biblioteca.py; biblioteca/ de E29).
   La figura es el mapa del cuerpo de Entrenar (#bodymap, bmapSvg): no se redibuja. La imagen: la aprobada por E30 (9 de 197 el 12/12) o un lugar reservado del mismo tamaño, sin dibujo. */
//#bloque 317
  var BIBN = null, BIBP = null, FIG_ELEG = null;   // BIBN: la biblioteca que se está pintando (hoja o página); BIBP: la de la página, que conserva su lugar
  const BIB_ZONA = { pecho:['pecho'], espalda:['dorsales', 'trapecio'], hombros:['hombros'], piernas:['cuads', 'isquios'], gluteos:['gluteos'], biceps:['biceps'], triceps:['triceps'], antebrazo:['antebrazo'], abdomen:['abdomen'] };
  const BIB_MAPA = new Set(['pecho', 'hombros', 'biceps', 'triceps', 'antebrazo', 'abdomen', 'dorsales', 'trapecio', 'cuads', 'isquios', 'gluteos']);
  const bibE = id => BIBC.e.find(x => x[0] === id) || null;
  const bibNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const bibEsc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  const bibCal = x => x[2] === 'movilidad' || x[6].includes('Calentamiento');
  const bibElegible = x => x[2] !== 'cardio' && x[2] !== 'movilidad';
  const bibCant = n => n + (n === 1 ? ' ejercicio' : ' ejercicios');
  const bibEq = x => x[3] ? x[3].split(',') : [];
  // La figura (E30, 13/12): cada imagen con maniquí tiene versión femenina y masculina. Por defecto, el sexo que registra EVO (en la demo, GENERO del panel); el socio la cambia en Tu cuenta (FIG_ELEG).
  const bibFig = () => FIG_ELEG || (typeof GENERO !== 'undefined' && GENERO === 'F' ? 'F' : 'M');
  const bibPick = p => p ? ((bibFig() === 'F' && p[1]) || p[0]) : null;   // p = [masculina, femenina o null]
  const bibImgDe = x => x[14] ? ((bibFig() === 'F' && x[15]) || x[14]) : null;
  const bibPortEq = x => { const q = bibEq(x).find(z => BIBC.p.q[z]); return q ? bibPick(BIBC.p.q[q]) : null; };
  const bibSrcDe = x => bibImgDe(x) || bibPortEq(x);   // el ejercicio sin imagen muestra la portada de su equipo, no un cuadro vacío (13/12)
  // Sin ruido para la prueba de Papu (13/12): no se muestran los equipos con menos de 3 ejercicios ni sus ejercicios; se revisa con la biblioteca completa
  const BIB_POCOS = (function(){ const C = {}; BIBC.e.forEach(x => bibEq(x).forEach(q => { C[q] = (C[q] || 0) + 1; })); return new Set(Object.keys(C).filter(q => q !== 'otro' && C[q] < 3)); })();
  const bibVis = x => !bibEq(x).some(q => BIB_POCOS.has(q));
  // "Máquinas" muestra solo los ejercicios de las máquinas de Viva (maquinaHarmony, E30); si E30 todavía no marcó ninguno, todos los de máquina
  const BIB_MQ = BIBC.e.some(x => bibEq(x).includes('maquina') && x[16]);
  const bibDeFiltro = f => BIBC.e.filter(x => bibVis(x) && (f.t === 'g' ? x[2] === f.v : f.t === 'q' ? bibEq(x).includes(f.v) && (f.v !== 'maquina' || !BIB_MQ || x[16]) : f.t === 'c' ? bibCal(x) : true));
  // El id de la biblioteca de un ejercicio de la sesión o de la rutina: los de Uso real y los agregados llevan r_ o b_; los de la demo, su id de lib (BIBC.maq)
  function bibIdDe(k){ k = String(k || ''); if (/^[rb]_/.test(k)) { const id = k.slice(2).replace(/S$/, ''); return bibE(id) ? id : null; } const kb = kBase(k); return (kb && BIBC.maq[kb]) || (bibE(k) ? k : null); }
  function bibLista(){
    const B = BIBN, f = B.f || {}, q = bibNorm(B.q).trim();
    let L = bibDeFiltro(f);
    const base = L.length;
    if (q) L = L.filter(x => bibNorm(x[1] + ' ' + x[5].join(' ')).includes(q));
    if (B.eq) L = L.filter(x => bibEq(x).includes(B.eq));
    return { L:L, base:base };
  }
  function bibFila(x){
    const B = BIBN, ya = B.excl && B.excl(x), el = B.modo === 'elegir' && bibElegible(x) && !ya, src = bibSrcDe(x);
    return '<div class="bibrow"><button class="bibrb" data-bibid="' + x[0] + '">' + (src ? '<img class="bibimg' + (x[14] ? '' : ' port') + '" src="' + bibEsc(src) + '" alt="" loading="lazy">' : '<span class="bibimg" aria-hidden="true"></span>') + '<span class="bibrt"><b>' + x[1] + '</b>' +
      (x[5][0] ? '<span>' + x[5][0] + '</span>' : '') + '<small>' + x[6].join(' · ') + '</small></span></button>' +
      (ya ? '<span class="bibya">' + (B.ya || 'Ya está en tu día') + '</span>' : el ? '<button class="opt bibel" ' + B.attr + '="' + x[0] + '" aria-label="Elegir ' + x[1].toLowerCase() + '">Elegir</button>' : '') + '</div>';
  }
  function bibFilas(){
    const R = bibLista();
    return '<span class="small muted" id="bibN">' + (BIBN.eq || BIBN.q ? R.L.length + ' de ' + bibCant(R.base) : bibCant(R.L.length)) + '</span>' +
      (R.L.length ? R.L.map(bibFila).join('') : '<span class="muted">Ningún ejercicio se llama así. Probá con otra palabra.</span>');
  }
  // Los equipos que se muestran, con su cantidad de ejercicios visibles
  function bibEquipos(){ const C = {}; BIBC.e.filter(bibVis).forEach(x => bibEq(x).forEach(q => { if (q !== 'otro') C[q] = (C[q] || 0) + 1; })); Object.keys(C).forEach(q => { if (q === 'maquina') C[q] = bibDeFiltro({ t:'q', v:q }).length; }); return C; }
  // La entrada de la página (13/12): "Por músculo" en grilla de 3 × 3 con la portada del grupo, el nombre y la cantidad; "Por equipo" en dos columnas con su portada; sin ejemplos
  function bibEntradasPag(){
    const pic = p => { const s = bibPick(p); return s ? '<img class="bibpic" src="' + bibEsc(s) + '" alt="" loading="lazy">' : '<span class="bibpic" aria-hidden="true"></span>'; };
    let h = '<span class="cjgrp">Por músculo</span><div class="bibgrid">';
    Object.keys(BIB_ZONA).forEach(g => { h += '<button class="bibg" data-bibg="' + g + '">' + pic(BIBC.p.g[g]) + '<b>' + BIBC.g[g] + '</b><span>' + bibCant(bibDeFiltro({ t:'g', v:g }).length) + '</span></button>'; });
    h += '</div><span class="cjgrp">Por equipo</span><div class="bibeq2">';
    const C = bibEquipos();
    Object.keys(C).sort((a, b) => C[b] - C[a]).forEach(q => { h += '<button class="bibeqb" data-bibq="' + q + '">' + pic(BIBC.p.q[q]) + '<span class="bibrt"><b>' + BIBC.q[q] + '</b><span>' + bibCant(C[q]) + '</span></span></button>'; });
    return h + '</div><span class="cjgrp">Calentamiento y movilidad</span><button class="bibeqb ancho" data-bibc="1">' + pic(BIBC.p.c) + '<span class="bibrt"><b>Calentamiento y movilidad</b><span>' + bibCant(bibDeFiltro({ t:'c' }).length) + ' · para mirar: la activación la arma tu profe</span></span></button>';
  }
  function bibEntradas(){
    const ej = L => L.slice(0, 3).map(x => x[1]).join(' · ');
    let h = '<span class="cjgrp">Por músculo</span><div class="biblst">';
    Object.keys(BIB_ZONA).forEach(g => { const L = bibDeFiltro({ t:'g', v:g });
      h += '<button class="bibent" data-bibg="' + g + '"><svg class="bmap" viewBox="0 0 160 150" aria-hidden="true" focusable="false">' + bmapSvg(BIB_ZONA[g], [], []) + '</svg><span class="bibrt"><b>' + BIBC.g[g] + '</b><span>' + bibCant(L.length) + '</span><small>' + ej(L) + '</small></span></button>'; });
    h += '</div><span class="cjgrp">Por equipo</span><div class="bibeqs">';
    const C = bibEquipos();
    Object.keys(C).sort((a, b) => C[b] - C[a]).forEach(q => { h += '<button class="bibtile" data-bibq="' + q + '"><b>' + BIBC.q[q] + '</b><span>' + bibCant(C[q]) + '</span></button>'; });
    const Lc = bibDeFiltro({ t:'c' });
    return h + '</div><span class="cjgrp">Calentamiento y movilidad</span><div class="biblst"><button class="bibent sinfig" data-bibc="1"><span class="bibrt"><b>Calentamiento y movilidad</b><span>' + bibCant(Lc.length) + '</span><small>' +
      (BIBN.modo === 'elegir' ? 'Para mirar: la activación la arma tu profe' : ej(Lc)) + '</small></span></button></div>';
  }
  function bibFicha(x){
    const B = BIBN, P = x[7], S = x[8], nom = L => L.map(m => BIBC.m[m] || m).join(', ');
    const mp = P.filter(m => BIB_MAPA.has(m)), ms = S.filter(m => BIB_MAPA.has(m) && !mp.includes(m));
    const fr = (P.length ? 'Principal: ' + nom(P) + '.' : '') + (S.length ? ' Secundario: ' + nom(S) + '.' : '');
    const pag = B.modo === 'pag', ya = !pag && B.excl && B.excl(x), el = B.modo === 'elegir' && bibElegible(x) && !ya, img = bibSrcDe(x);
    let h = (img ? '<img class="bibimg big' + (x[14] ? '' : ' port') + '" src="' + bibEsc(img) + '" alt="' + (x[14] ? bibEsc(x[1]) : '') + '">' : '<span class="bibimg big" aria-hidden="true"></span>') +
      '<span class="h2" tabindex="-1">' + x[1] + '</span>' + (x[5].length ? '<span class="small muted">También: ' + x[5].slice(0, 3).join(', ') + '</span>' : '') +
      (pag ? bibSumarHtml(x) : '') + '<span class="bibtags">' + x[6].map(t => '<span>' + t + '</span>').join('') + '</span>';
    if (P.length || S.length) h += '<div class="bibmus"><svg class="bmap" viewBox="0 0 160 150" role="img" aria-label="' + fr.trim() + '">' + bmapSvg(mp, ms, []) + '</svg><span class="bibrt">' +
      (P.length ? '<span><i class="bibdot p" aria-hidden="true"></i><b>Principal</b> · ' + nom(P) + '</span>' : '') + (S.length ? '<span><i class="bibdot s" aria-hidden="true"></i><b>Secundario</b> · ' + nom(S) + '</span>' : '') + '</span></div>';
    if (x[3]) h += '<span class="bibkv"><b>Equipo</b> · ' + bibEq(x).map(q => BIBC.q[q]).join(', ') + (x[16] ? ' · ' + bibEsc(x[16]) : '') + '</span>';
    if (x[9]) h += '<p class="bibp">' + x[9] + '</p>';
    if (x[10].length) h += '<span class="cjgrp">Cómo se hace</span><ol class="bibol">' + x[10].map(p => '<li>' + p + '</li>').join('') + '</ol>';
    if (x[11].length) h += '<span class="cjgrp">Qué mirar</span><ul class="smira">' + x[11].map(p => '<li>' + p + '</li>').join('') + '</ul>';
    if (x[12].length) h += '<span class="cjgrp">Errores comunes</span><ul class="smira">' + x[12].map(p => '<li>' + p + '</li>').join('') + '</ul>';
    const su = x[4].map(bibE).filter(Boolean).slice(0, 4);
    if (su.length) h += '<span class="cjgrp">Para lo mismo</span>' + su.map(s => '<button class="scmb" data-bibid="' + s[0] + '"><b>' + s[1] + '</b><span>' + (bibEq(s).map(q => BIBC.q[q]).join(', ') || BIBC.g[s[2]]) + '</span></button>').join('');
    h += '<span class="small muted">Base Vivapp · sin validar por un profe de Viva</span>';
    if (ya) h += '<span class="bibya">' + (B.ya || 'Ya está en tu día') + '</span>';
    else if (el) h += '<button class="btn" ' + B.attr + '="' + x[0] + '">' + (B.cta || 'Elegir este') + '</button>';
    return h;
  }
  function bibPintar(foco){
    const B = BIBN, f = B.f || {}, vol = B.pila.length || B.volver, pag = B.modo === 'pag', D = pag ? $('#bibPag') : $('#salaSheetIn');
    if (pag) B.en = bibEnSet();   // lo que ya está en la rutina que rige: "En tu rutina"
    let h = vol ? '<button class="link lime bibvol" data-bibvol="1">‹ Volver</button>' : '';
    if (B.vista === 'ficha') h += bibFicha(bibE(B.id));
    else {
      const tit = B.vista === 'inicio' ? (B.titulo || 'Biblioteca') : f.t === 'g' ? BIBC.g[f.v] : f.t === 'q' ? BIBC.q[f.v] : 'Calentamiento y movilidad';
      if (pag && B.vista === 'inicio') h += '<p class="small muted bibintro">Todos los ejercicios de Viva, por músculo o por equipo. Desde la ficha sumás uno a tu rutina.</p>';
      else h += '<span class="h2" tabindex="-1">' + tit + '</span>' + (B.vista === 'inicio' && B.sub ? '<span class="small muted">' + B.sub + '</span>' : B.modo === 'elegir' && B.titulo ? '<span class="small muted">' + B.titulo + '. ' + (B.sub || '') + '</span>' : '');
      h +=
        '<input class="input bibq" id="bibQ" type="search" autocomplete="off" placeholder="Buscar: prensa, remo, sentadilla…" aria-label="Buscar ejercicio por nombre o como le dicen en la sala" value="' + bibEsc(B.q) + '">';
      if (B.vista === 'lista' && f.t !== 'q') {
        const C = {}; bibDeFiltro(f.t === 'g' ? f : { t:'c' }).forEach(x => bibEq(x).forEach(q => { if (q !== 'otro' && !BIB_POCOS.has(q)) C[q] = 1; }));
        const Q = Object.keys(C); if (Q.length > 1) h += '<div class="rcgr bibfil" role="group" aria-label="Filtrar por equipo"><button class="opt" data-bibf="" aria-pressed="' + !B.eq + '">Todos</button>' + Q.map(q => '<button class="opt" data-bibf="' + q + '" aria-pressed="' + (B.eq === q) + '">' + BIBC.q[q] + '</button>').join('') + '</div>';
      }
      h += '<div class="bibres" id="bibRes">' + (B.vista === 'inicio' && !B.q ? (pag ? bibEntradasPag() : bibEntradas()) : bibFilas()) + '</div>';
    }
    D.innerHTML = h + (pag ? '' : '<button class="btn ghost" data-close>Cerrar</button>');
    if (pag) { if (foco !== false) { const b = $('#rutinas .body'); if (b) b.scrollTop = 0; } } else D.scrollTop = 0;
    if (foco !== false) { const t = $('.h2', D) || $('.bibintro', D); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll:true }); } }
  }
  // o: { modo:'elegir'|'ver', titulo, sub, g0 (abre en la lista de ese grupo), id (abre en la ficha), excl(x), ya (el rótulo de lo excluido), cta (el botón de la ficha), attr (el atributo del botón Elegir), volver() }
  function bibAbrir(o){
    BIBN = Object.assign({ modo:'ver', vista:'inicio', q:'', eq:'', pila:[], attr:'data-bibsel' }, o);
    if (o.id) BIBN.vista = 'ficha'; else if (o.g0) { BIBN.vista = 'lista'; BIBN.f = { t:'g', v:o.g0 }; BIBN.pila = [{ vista:'inicio', f:null, q:'', eq:'', id:null }]; }
    bibPintar(); $('#salaSheet').hidden = false;
  }
  function bibIr(cambio){ const B = BIBN; B.pila.push({ vista:B.vista, f:B.f, q:B.q, eq:B.eq, id:B.id }); Object.assign(B, { q:'', eq:'' }, cambio); bibPintar(); }
  function bibClick(e, D){
    const t = e.target; let b;
    if ((b = t.closest('[data-bibvol]'))) { const B = BIBN; if (B.pila.length) { Object.assign(B, B.pila.pop()); bibPintar(); } else if (B.volver) { const v = B.volver; BIBN = null; v(); } return; }
    if ((b = t.closest('[data-bibg]'))) return bibIr({ vista:'lista', f:{ t:'g', v:b.dataset.bibg } });
    if ((b = t.closest('[data-bibq]'))) return bibIr({ vista:'lista', f:{ t:'q', v:b.dataset.bibq } });
    if ((b = t.closest('[data-bibc]'))) return bibIr({ vista:'lista', f:{ t:'c' } });
    if ((b = t.closest('[data-bibf]'))) { BIBN.eq = b.dataset.bibf; bibPintar(false); const q = $('#salaSheetIn [data-bibf="' + BIBN.eq + '"]'); if (q) q.focus(); return; }
    if ((b = t.closest('[data-bibid]'))) return bibIr({ vista:'ficha', id:b.dataset.bibid, q:BIBN.q, eq:BIBN.eq });
    if ((b = t.closest('[data-bibsel]')) && BIBN.alElegir) { const x = bibE(b.dataset.bibsel); if (x) { const fn = BIBN.alElegir; BIBN = null; fn(x); } return; }
    if (t.closest('[data-rcb]') || t.closest('[data-close]')) BIBN = null;
  }
  $('#salaSheet').addEventListener('click', e => {
    if (e.target.closest('[data-bbib]') && SALA) return barBiblioteca();
    if (!BIBN || BIBN.modo === 'pag' || !e.target.closest('#salaSheetIn') || !$('#salaSheetIn .bibvol, #salaSheetIn #bibQ, #salaSheetIn .bibimg')) return;
    bibClick(e);
  });
  // La página (el segmento Biblioteca de Rutinas): lo mismo, más "Sumar a mi rutina" (bloque 319)
  $('#bibPag').addEventListener('click', e => { if (!BIBP) return; BIBN = BIBP; if (bibSumClick(e)) return; bibClick(e); });
  // La ficha de un ejercicio de la sesión o de la lista de Hoy: el cambiado por hoy, por su id de la biblioteca (bib); si no, el de la rutina
  function bibFichaId(f){ if (!f) return null; if (f.bib) { const b = String(f.bib).replace(/^[rb]_/, ''); return bibE(b) ? b : null; } return 'pidio' in f ? null : bibIdDe(f.k); }   // 'pidio': un cambio por hoy sin id de la biblioteca
  // "Cómo se hace" › "Ver la ficha completa": la ficha sola, modo ver (también para el socio nuevo); desde la sesión, "Volver" vuelve a "Cómo se hace"
  document.addEventListener('click', e => { const fi = e.target.closest('[data-bibficha]'); if (!fi) return; bibAbrir({ modo:'ver', id:fi.dataset.bibficha, volver:fi.dataset.bibv === 'sala' ? cajaComo : null }); });
  // "Cambiar" en la sesión › "Buscar en la biblioteca": abre en el grupo del que se deja; lo elegido entra como "otro ejercicio libre" de T51 (barHoja), sin validar
  function barBiblioteca(){
    const S = SALA, i = curF(); if (!S || i < 0) return; const base = S.P.fue[i], g = bibGrupo(base), hoy = new Set(S.P.fue.map(x => x.n.toLowerCase()));
    bibAbrir({ modo:'elegir', titulo:'Cambiar ' + fx(i).n.toLowerCase(), sub:'Es solo por hoy. Elegido por vos · sin validar. ' + pN().replace(/^un/, 'Un') + ' lo ve y puede validarlo.', g0:g, volver:barCambiar, ya:'Ya está en la sesión de hoy', cta:'Hacer este hoy',
      excl:x => hoy.has(x[1].toLowerCase()), alElegir:x => { BAR_LST.libres.push({ n:x[1], tipo:'libre', bib:x[0], elem:x[3] }); const el = document.createElement('button'); el.dataset.blib = BAR_LST.libres.length - 1; barHoja({ target:el }); } });
  }
  $('#salaSheet').addEventListener('input', e => {
    if (!BIBN || e.target.id !== 'bibQ') return; BIBN.q = e.target.value;
    $('#bibRes').innerHTML = BIBN.vista === 'inicio' && !BIBN.q ? (BIBN.modo === 'pag' ? bibEntradasPag() : bibEntradas()) : bibFilas();
  });
  $('#bibPag').addEventListener('input', e => {
    if (!BIBP || e.target.id !== 'bibQ') return; BIBN = BIBP; BIBN.q = e.target.value;
    $('#bibRes').innerHTML = BIBN.vista === 'inicio' && !BIBN.q ? bibEntradasPag() : bibFilas();
  });
//#bloque 319
  // ===== T-R v189 (13/12) · Biblioteca del socio: el tercer segmento de Rutinas y "Sumar a mi rutina" (conceptos/biblioteca-del-socio.md) =====
  // "Sumar" es el mismo cambio "agregar" de "+ Agregar un ejercicio" (camLib le da 3 × 12, sin kilos; la marca y la capa de T52 son las de siempre): dos puertas, un mecanismo.
  var CAM_PRE = null;   // el ejercicio de la biblioteca que espera en "Armar la mía" (el avanzado sin rutina toca "Sumar a mi rutina")
  // La rutina que rige y si se puede sumar: vigente = firmada sin vencer, o la propia
  function bibSumEst(){
    const RE = rutEstado(), r = rutinas[actual], vig = !!(r && r.dias && r.dias.length && (RE.e === 'propia' || (RE.e === 'firmada' && !RE.ia && !RE.vencida)));
    return { RE:RE, rid:actual, vig:vig, pro:!!(r && r.tipo === 'propia'), av:EXP === 'avanzado' };
  }
  // Los días de la rutina que rige que ya tienen ese ejercicio (con los cambios puestos)
  function bibDiasCon(id){
    const E = bibSumEst(), out = []; if (!E.vig) return out;
    rutinas[E.rid].dias.forEach((d, i) => { try { if (camDia(E.rid, i).some(f => bibIdDe(f.k) === id)) out.push(i); } catch (_) {} });
    return out;
  }
  function bibEnSet(){
    const S = new Set(), E = bibSumEst(); if (!E.vig) return S;
    rutinas[E.rid].dias.forEach((d, i) => { try { camDia(E.rid, i).forEach(f => { const id = bibIdDe(f.k); if (id) S.add(id); }); } catch (_) {} });
    return S;
  }
  // Lo de la ficha, debajo del nombre: el botón, "En tu rutina · día" o lo que falta para sumar
  function bibSumarHtml(x){
    if (!bibElegible(x) || !camPuede()) return '';
    const E = bibSumEst(), D = bibDiasCon(x[0]), r = rutinas[E.rid];
    if (E.vig && D.length) {
      const c = !E.pro && (CAMBIOS || []).filter(z => z.autor === 'vos' && (z.rid || 'profe') === camRid() && z.ap && z.ap.agregar === 'b_' + x[0]).pop();
      return '<div class="bibsum"><span class="bibya bibsy">En tu rutina · ' + D.map(i => r.dias[i].n).join(' y ') + (c ? ' · sumado por vos el ' + dmMs(c.en) + (c.val ? ' · validó ' + c.val.por : ' · sin validar') : '') + '</span>' +
        '<button class="link lime" type="button" data-bver="' + D[0] + '">Ver el día ›</button></div>';
    }
    if (E.vig || E.av) return '<div class="bibsum"><button class="btn" type="button" data-bsum="' + x[0] + '">Sumar a mi rutina</button></div>';
    const pend = (PEDIDOS || []).filter(p => p.tipo === 'rutina' && p.estado === 'pendiente').pop();
    return '<div class="bibsum"><span class="small muted">' + (E.RE.vencida ? 'Tu rutina venció. Para sumarlo necesitás una vigente.' : 'Para sumarlo necesitás una rutina.') + '</span>' +
      (pend ? '<span class="hleg">Pediste tu rutina el ' + pend.fecha + '. Queda pendiente hasta que ' + pN() + ' la firme.</span>' : '<button class="btn ghost" type="button" data-bped="1">Pedirle una rutina a ' + pN() + '</button>') + '</div>';
  }
  // Repintar la página (la ficha queda abierta) después de sumar o de cambiar la figura
  function bibRepintar(){
    if (!BIBP || !$('#tab-bib') || $('#tab-bib').hidden) return;
    const b = BIBN; BIBN = BIBP; bibPintar(false); if (b !== BIBP) BIBN = b;
  }
  function bibPag(){
    if (!BIBP) BIBP = { modo:'pag', vista:'inicio', q:'', eq:'', pila:[], attr:'data-bibsel', ya:'En tu rutina', en:new Set(), excl:x => !!(BIBP.en && BIBP.en.has(x[0])) };
    BIBN = BIBP; bibPintar();
  }
  // "¿A qué día lo sumás?": con un solo día, va directo
  function bibSumar(id){
    const E = bibSumEst(), x = bibE(id); if (!x) return;
    if (!E.vig) { CAM_PRE = 'b_' + id; camHojaArmar(); return; }
    const r = rutinas[E.rid];
    if (r.dias.length === 1) return bibSumarA(id, 0);
    const D = bibDiasCon(id);
    $('#salaSheetIn').innerHTML = '<span class="h2">¿A qué día lo sumás?</span><span class="small muted">' + (E.pro ? 'Es tu rutina: entra sin marca. Si ' + pN() + ' ya la validó, vuelve a sin validar.' : 'Entra al final, 3 × 12 y sin kilos. Queda sin validar.') + '</span>' +
      r.dias.map((d, i, _a, HH = diasHechos(r)) => { const lab = HH.has(i) && i !== r.next ? 'Hecho' : i === r.next ? 'Hoy' : d.lbl, n = camDia(E.rid, i).length, ya = D.indexOf(i) >= 0;
        return '<button class="scmb"' + (ya ? ' disabled' : '') + ' data-bsd="' + id + ':' + i + '"><b>' + d.n + '</b><span>' + (ya ? 'Ya está' : [lab, n + (n === 1 ? ' ejercicio' : ' ejercicios')].filter(Boolean).join(' · ')) + '</span></button>'; }).join('') +
      '<button class="btn ghost" data-close>Cancelar</button>';
    $('#salaSheet').hidden = false;
  }
  function bibSumarA(id, i){
    const E = bibSumEst(), r = rutinas[E.rid], d = r && r.dias[i], k = 'b_' + id; if (!d || !E.vig || !camLib(k)) return;
    if (camDia(E.rid, i).some(f => bibIdDe(f.k) === id)) return;
    const n = lib[k].n; cambio(d.k, k, n, 'Agregaste ' + n.toLowerCase(), { agregar:k });
    $('#salaSheet').hidden = true; camGuardar(); camPintar(); bibRepintar();
    toast('Sumado a ' + d.n.toLowerCase() + (E.pro ? '' : '. Queda marcado: cambiado por vos, sin validar'));
  }
  function bibVerDia(i){
    const E = bibSumEst(); $('[data-tab="act"]').click(); RUT_VER = E.rid + ':' + i; RUT_ED = null; renderRoutines();
    const el = document.querySelector('#rutList .rdet'); if (el) el.scrollIntoView({ block:'center' });
  }
  function bibSumClick(e){
    const t = e.target, b = t.closest('[data-bsum]');
    if (b) { bibSumar(b.dataset.bsum); return true; }
    const v = t.closest('[data-bver]'); if (v) { bibVerDia(+v.dataset.bver); return true; }
    if (t.closest('[data-bped]')) { PEDIDOS.push({ id:Date.now(), k:null, n:'', dia:null, tipo:'rutina', txt:'una rutina', fecha:hoyLbl, estado:'pendiente' }); renderEntHoy(); bibRepintar(); toast('Pedido a ' + pN() + ': queda pendiente acá'); return true; }
    return false;
  }
  $('#salaSheet').addEventListener('click', e => { const d = e.target.closest('[data-bsd]'); if (!d || d.disabled) return; const [id, i] = d.dataset.bsd.split(':'); bibSumarA(id, +i); });
  // El segmento: Activas · Historial · Biblioteca para el habitual y el avanzado; el socio nuevo y el menor de 18 ven solo Activas e Historial
  function camSeg(){
    const b = $('#tabBib'); if (!b) return; const on = camPuede();
    b.hidden = !on; $('#segRut').classList.toggle('t3', on);
    if (!on && b.getAttribute('aria-selected') === 'true') $('[data-tab="act"]').click();
  }
  // La figura (Tu cuenta y panel de demo): cambia las imágenes y repinta la página
  function bibFigPoner(v){
    FIG_ELEG = v || null;
    $$('#ctaFig [data-fig]').forEach(x => x.setAttribute('aria-pressed', x.dataset.fig === bibFig()));
    $$('#figPick [data-fig]').forEach(x => x.setAttribute('aria-pressed', x.dataset.fig === (FIG_ELEG || '')));
    bibRepintar();
  }
  $('#ctaFig').addEventListener('click', e => { const b = e.target.closest('[data-fig]'); if (b) bibFigPoner(b.dataset.fig); });
  $('#figPick').addEventListener('click', e => { const b = e.target.closest('[data-fig]'); if (b) bibFigPoner(b.dataset.fig); });
  $('#genPick').addEventListener('click', () => setTimeout(() => bibFigPoner(FIG_ELEG), 0));   // el sexo en EVO (demo) cambia la figura por defecto
