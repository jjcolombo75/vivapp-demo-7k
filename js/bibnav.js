/* Vivapp · T53 · La biblioteca navegable del socio (decisiones.md 12/12: el formato que trajo Juanjo, con estética y contenido de Viva).
   Tres entradas (por músculo, con la figura y el grupo resaltado, la cantidad y tres ejemplos; por equipo; calentamiento y movilidad),
   la lista con buscador y filtros por equipo, y la ficha. Nunca es sección ni pestaña: se abre en la hoja de la sesión (#salaSheet) desde
   "Cambiar este día" (agregar o cambiar, T52), desde "Cambiar" en la sesión ("Buscar en la biblioteca") y desde "Cómo se hace" (la ficha).
   El socio nuevo solo ve la ficha (11/12): el modo 'ver' no tiene "Elegir". Los datos, de BIBC (tools/app_biblioteca.py; biblioteca/ de E29).
   La figura es el mapa del cuerpo de Entrenar (#bodymap, bmapSvg): no se redibuja. La imagen: la aprobada por E30 (9 de 197 el 12/12) o un lugar reservado del mismo tamaño, sin dibujo. */
//#bloque 317
  var BIBN = null;
  const BIB_ZONA = { pecho:['pecho'], espalda:['dorsales', 'trapecio'], hombros:['hombros'], piernas:['cuads', 'isquios'], gluteos:['gluteos'], biceps:['biceps'], triceps:['triceps'], antebrazo:['antebrazo'], abdomen:['abdomen'] };
  const BIB_MAPA = new Set(['pecho', 'hombros', 'biceps', 'triceps', 'antebrazo', 'abdomen', 'dorsales', 'trapecio', 'cuads', 'isquios', 'gluteos']);
  const bibE = id => BIBC.e.find(x => x[0] === id) || null;
  const bibNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const bibEsc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  const bibCal = x => x[2] === 'movilidad' || x[6].includes('Calentamiento');
  const bibElegible = x => x[2] !== 'cardio' && x[2] !== 'movilidad';
  const bibCant = n => n + (n === 1 ? ' ejercicio' : ' ejercicios');
  const bibEq = x => x[3] ? x[3].split(',') : [];
  // El id de la biblioteca de un ejercicio de la sesión o de la rutina: los de Uso real y los agregados llevan r_ o b_; los de la demo, su id de lib (BIBC.maq)
  function bibIdDe(k){ k = String(k || ''); if (/^[rb]_/.test(k)) { const id = k.slice(2).replace(/S$/, ''); return bibE(id) ? id : null; } const kb = kBase(k); return (kb && BIBC.maq[kb]) || (bibE(k) ? k : null); }
  function bibLista(){
    const B = BIBN, f = B.f || {}, q = bibNorm(B.q).trim();
    let L = BIBC.e.filter(x => f.t === 'g' ? x[2] === f.v : f.t === 'q' ? bibEq(x).includes(f.v) : f.t === 'c' ? bibCal(x) : true);
    const base = L.length;
    if (q) L = L.filter(x => bibNorm(x[1] + ' ' + x[5].join(' ')).includes(q));
    if (B.eq) L = L.filter(x => bibEq(x).includes(B.eq));
    return { L:L, base:base };
  }
  function bibFila(x){
    const B = BIBN, ya = B.excl && B.excl(x), el = B.modo === 'elegir' && bibElegible(x) && !ya;
    return '<div class="bibrow"><button class="bibrb" data-bibid="' + x[0] + '">' + (x[14] ? '<img class="bibimg" src="' + bibEsc(x[14]) + '" alt="" loading="lazy">' : '<span class="bibimg" aria-hidden="true"></span>') + '<span class="bibrt"><b>' + x[1] + '</b>' +
      (x[5][0] ? '<span>' + x[5][0] + '</span>' : '') + '<small>' + x[6].join(' · ') + '</small></span></button>' +
      (ya ? '<span class="bibya">' + (B.ya || 'Ya está en tu día') + '</span>' : el ? '<button class="opt bibel" ' + B.attr + '="' + x[0] + '" aria-label="Elegir ' + x[1].toLowerCase() + '">Elegir</button>' : '') + '</div>';
  }
  function bibFilas(){
    const R = bibLista();
    return '<span class="small muted" id="bibN">' + (BIBN.eq || BIBN.q ? R.L.length + ' de ' + bibCant(R.base) : bibCant(R.L.length)) + '</span>' +
      (R.L.length ? R.L.map(bibFila).join('') : '<span class="muted">Ningún ejercicio se llama así. Probá con otra palabra.</span>');
  }
  function bibEntradas(){
    const ej = L => L.slice(0, 3).map(x => x[1]).join(' · ');
    let h = '<span class="cjgrp">Por músculo</span><div class="biblst">';
    Object.keys(BIB_ZONA).forEach(g => { const L = BIBC.e.filter(x => x[2] === g);
      h += '<button class="bibent" data-bibg="' + g + '"><svg class="bmap" viewBox="0 0 160 150" aria-hidden="true" focusable="false">' + bmapSvg(BIB_ZONA[g], [], []) + '</svg><span class="bibrt"><b>' + BIBC.g[g] + '</b><span>' + bibCant(L.length) + '</span><small>' + ej(L) + '</small></span></button>'; });
    h += '</div><span class="cjgrp">Por equipo</span><div class="bibeqs">';
    const C = {}; BIBC.e.forEach(x => bibEq(x).forEach(q => { if (q !== 'otro') C[q] = (C[q] || 0) + 1; }));
    Object.keys(C).sort((a, b) => C[b] - C[a]).forEach(q => { h += '<button class="bibtile" data-bibq="' + q + '"><b>' + BIBC.q[q] + '</b><span>' + bibCant(C[q]) + '</span></button>'; });
    const Lc = BIBC.e.filter(bibCal);
    return h + '</div><span class="cjgrp">Calentamiento y movilidad</span><div class="biblst"><button class="bibent sinfig" data-bibc="1"><span class="bibrt"><b>Calentamiento y movilidad</b><span>' + bibCant(Lc.length) + '</span><small>' +
      (BIBN.modo === 'elegir' ? 'Para mirar: la activación la arma tu profe' : ej(Lc)) + '</small></span></button></div>';
  }
  function bibFicha(x){
    const B = BIBN, P = x[7], S = x[8], nom = L => L.map(m => BIBC.m[m] || m).join(', ');
    const mp = P.filter(m => BIB_MAPA.has(m)), ms = S.filter(m => BIB_MAPA.has(m) && !mp.includes(m));
    const fr = (P.length ? 'Principal: ' + nom(P) + '.' : '') + (S.length ? ' Secundario: ' + nom(S) + '.' : '');
    const ya = B.excl && B.excl(x), el = B.modo === 'elegir' && bibElegible(x) && !ya, img = x[14];
    let h = (img ? '<img class="bibimg big" src="' + bibEsc(img) + '" alt="' + bibEsc(x[1]) + '">' : '<span class="bibimg big" aria-hidden="true"></span>') +
      '<span class="h2" tabindex="-1">' + x[1] + '</span>' + (x[5].length ? '<span class="small muted">También: ' + x[5].slice(0, 3).join(', ') + '</span>' : '') +
      '<span class="bibtags">' + x[6].map(t => '<span>' + t + '</span>').join('') + '</span>';
    if (P.length || S.length) h += '<div class="bibmus"><svg class="bmap" viewBox="0 0 160 150" role="img" aria-label="' + fr.trim() + '">' + bmapSvg(mp, ms, []) + '</svg><span class="bibrt">' +
      (P.length ? '<span><i class="bibdot p" aria-hidden="true"></i><b>Principal</b> · ' + nom(P) + '</span>' : '') + (S.length ? '<span><i class="bibdot s" aria-hidden="true"></i><b>Secundario</b> · ' + nom(S) + '</span>' : '') + '</span></div>';
    if (x[3]) h += '<span class="bibkv"><b>Equipo</b> · ' + bibEq(x).map(q => BIBC.q[q]).join(', ') + '</span>';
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
    const B = BIBN, f = B.f || {}, vol = B.pila.length || B.volver;
    let h = vol ? '<button class="link lime bibvol" data-bibvol="1">‹ Volver</button>' : '';
    if (B.vista === 'ficha') h += bibFicha(bibE(B.id));
    else {
      const tit = B.vista === 'inicio' ? (B.titulo || 'Biblioteca') : f.t === 'g' ? BIBC.g[f.v] : f.t === 'q' ? BIBC.q[f.v] : 'Calentamiento y movilidad';
      h += '<span class="h2" tabindex="-1">' + tit + '</span>' + (B.vista === 'inicio' && B.sub ? '<span class="small muted">' + B.sub + '</span>' : B.modo === 'elegir' && B.titulo ? '<span class="small muted">' + B.titulo + '. ' + (B.sub || '') + '</span>' : '') +
        '<input class="input bibq" id="bibQ" type="search" autocomplete="off" placeholder="Buscar: prensa, remo, sentadilla…" aria-label="Buscar ejercicio por nombre o como le dicen en la sala" value="' + bibEsc(B.q) + '">';
      if (B.vista === 'lista' && f.t !== 'q') {
        const C = {}; BIBC.e.filter(x => f.t === 'g' ? x[2] === f.v : bibCal(x)).forEach(x => bibEq(x).forEach(q => { if (q !== 'otro') C[q] = 1; }));
        const Q = Object.keys(C); if (Q.length > 1) h += '<div class="rcgr bibfil" role="group" aria-label="Filtrar por equipo"><button class="opt" data-bibf="" aria-pressed="' + !B.eq + '">Todos</button>' + Q.map(q => '<button class="opt" data-bibf="' + q + '" aria-pressed="' + (B.eq === q) + '">' + BIBC.q[q] + '</button>').join('') + '</div>';
      }
      h += '<div class="bibres" id="bibRes">' + (B.vista === 'inicio' && !B.q ? bibEntradas() : bibFilas()) + '</div>';
    }
    $('#salaSheetIn').innerHTML = h + '<button class="btn ghost" data-close>Cerrar</button>';
    $('#salaSheetIn').scrollTop = 0;
    if (foco !== false) { const t = $('#salaSheetIn .h2'); if (t) t.focus({ preventScroll:true }); }
  }
  // o: { modo:'elegir'|'ver', titulo, sub, g0 (abre en la lista de ese grupo), id (abre en la ficha), excl(x), ya (el rótulo de lo excluido), cta (el botón de la ficha), attr (el atributo del botón Elegir), volver() }
  function bibAbrir(o){
    BIBN = Object.assign({ modo:'ver', vista:'inicio', q:'', eq:'', pila:[], attr:'data-bibsel' }, o);
    if (o.id) BIBN.vista = 'ficha'; else if (o.g0) { BIBN.vista = 'lista'; BIBN.f = { t:'g', v:o.g0 }; BIBN.pila = [{ vista:'inicio', f:null, q:'', eq:'', id:null }]; }
    bibPintar(); $('#salaSheet').hidden = false;
  }
  function bibIr(cambio){ const B = BIBN; B.pila.push({ vista:B.vista, f:B.f, q:B.q, eq:B.eq, id:B.id }); Object.assign(B, { q:'', eq:'' }, cambio); bibPintar(); }
  $('#salaSheet').addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-bbib]') && SALA) return barBiblioteca();
    if (!BIBN || !t.closest('#salaSheetIn') || !$('#salaSheetIn .bibvol, #salaSheetIn #bibQ, #salaSheetIn .bibimg')) return;
    let b;
    if ((b = t.closest('[data-bibvol]'))) { const B = BIBN; if (B.pila.length) { Object.assign(B, B.pila.pop()); bibPintar(); } else if (B.volver) { const v = B.volver; BIBN = null; v(); } return; }
    if ((b = t.closest('[data-bibg]'))) return bibIr({ vista:'lista', f:{ t:'g', v:b.dataset.bibg } });
    if ((b = t.closest('[data-bibq]'))) return bibIr({ vista:'lista', f:{ t:'q', v:b.dataset.bibq } });
    if ((b = t.closest('[data-bibc]'))) return bibIr({ vista:'lista', f:{ t:'c' } });
    if ((b = t.closest('[data-bibf]'))) { BIBN.eq = b.dataset.bibf; bibPintar(false); const q = $('#salaSheetIn [data-bibf="' + BIBN.eq + '"]'); if (q) q.focus(); return; }
    if ((b = t.closest('[data-bibid]'))) return bibIr({ vista:'ficha', id:b.dataset.bibid, q:BIBN.q, eq:BIBN.eq });
    if ((b = t.closest('[data-bibsel]')) && BIBN.alElegir) { const x = bibE(b.dataset.bibsel); if (x) { const fn = BIBN.alElegir; BIBN = null; fn(x); } return; }
    if (t.closest('[data-rcb]') || t.closest('[data-close]')) BIBN = null;
  });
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
    $('#bibRes').innerHTML = BIBN.vista === 'inicio' && !BIBN.q ? bibEntradas() : bibFilas();
  });
