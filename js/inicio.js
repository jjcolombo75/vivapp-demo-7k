/* Vivapp · Inicio: ocupación, NPS, Tu mes, detalle de la métrica, chequeo del día, aviso y momentos del día.
   Bloques de la función principal: cargar.js los une por número (//#bloque NNN), en orden.
   No borrar ni renumerar las marcas; código nuevo, dentro de un bloque o en uno nuevo con número intermedio. */
//#bloque 160
  // ===== Ocupación para todos los socios =====
  const lvTxt = { low:'Poca gente', mid:'Gente moderada', high:'Mucha gente', full:'Completa' };
  let occOpen = true;
  // Ocupación: mismo criterio de color que los tramos (amarillo · cian · magenta · espectro), por porcentaje
  const OCC_S = [ { n:'Sarmiento', occ:34, f:1 }, { n:'López y Planes', occ:57, f:1.12 }, { n:'Alberdi', occ:92, f:1.22 }, { n:'Corrientes', occ:74, f:1.18 }, { n:'Santa Ana', occ:22, f:0.9 }, { n:'Posadas', occ:41, f:1.05 } ];
  // Promedio por hora (simulado con la forma de las entradas de Viva: picos a la mañana temprano y de 18 a 21)
  const OCC_H = { lv:[[5,10],[6,28],[7,52],[8,60],[9,45],[10,35],[11,30],[12,34],[13,30],[14,18],[15,16],[16,24],[17,46],[18,72],[19,86],[20,80],[21,62],[22,34]],
                  sa:[[8,30],[9,48],[10,62],[11,58],[12,44],[13,30],[14,20],[15,18],[16,22],[17,16]],
                  do:[[9,26],[10,38],[11,42],[12,34],[13,22],[14,14]] };
  const occLv = o => o >= cfg.tope ? 'full' : o >= 70 ? 'high' : o >= 40 ? 'mid' : 'low';
  const OCC_C = { low:'var(--z1)', mid:'var(--z2)', high:'var(--z3)', full:'url(#ocFlow)' }, OCC_N = { low:1, mid:2, high:3, full:4 };
  const OCC_T = { low:'Poca gente', mid:'Gente moderada', high:'Mucha gente', full:'Completa' };
  let occHow = false, occDia = (() => { const d = ahora().getDay(); return d === 6 ? 'sa' : d === 0 ? 'do' : 'lv'; })(), occSede = miSede;
  const occBg = k => k === 'full' ? 'var(--zflow)' : OCC_C[k];
  // T38 (62): el porcentaje sale de la tabla por hora (la del gráfico) y del factor de la sede; fuera de la tabla (antes de las 5 o después de las 22) no hay dato.
  function occAhora(x){ const n = ahora(), d = n.getDay(), t = d === 6 ? 'sa' : d === 0 ? 'do' : 'lv', h = n.getHours(), r = OCC_H[t].find(p => p[0] === h); return r ? Math.min(99, Math.round(r[1] * x.f)) : null; }
  function renderOcc(){
    OCC_S.forEach(x => { x.occ = occAhora(x); });
    const mine = OCC_S.find(x => x.n === miSede), k = mine.occ == null ? null : occLv(mine.occ);
    $('#occLbl').textContent = mine.occ == null ? 'Fuera de horario' : 'Suele haber a esta hora';
    // Fila de Inicio: Tu sede · la sede · la ocupación
    const so = $('#sedeOcc');
    if (so) { so.hidden = k == null; if (k) { so.style.setProperty('--oc', occBg(k)); so.dataset.lv = k; so.querySelectorAll('i').forEach((i, n) => i.classList.toggle('on', n < OCC_N[k])); }
      $('#sedeChip').setAttribute('aria-label', 'Tu sede: ' + miSede + '. ' + (k ? 'Suele haber ' + OCC_T[k].toLowerCase() + ' a esta hora, ' + mine.occ + '%. ' : '') + 'Ver todas las sedes y la gente por hora.'); }
    // Lista de sedes
    $('#occList').innerHTML = mine.occ == null ? '<span class="small muted" style="line-height:1.45">Fuera del horario de las sedes. Mirá la gente por hora, abajo.</span>' : OCC_S.map(x => {
      const q = occLv(x.occ);
      return '<div class="occrow"><span class="ocn">' + x.n + (x.n === miSede ? ' <em>tu sede</em>' : '') + '</span><span class="ocb" style="--oc:' + occBg(q) + '"><i style="width:' + x.occ + '%"></i></span><span class="ocp" style="--oc:' + occBg(q) + '">' + x.occ + '%</span></div>';
    }).join('');
    // T38 (70): los profes que están ahora en la sala, con su cara y su nombre. Sin el dato (EN_SALA = 0) o fuera de horario no aparece. Sin especialidad, frase, contacto ni orden.
    let SP = []; try { if ((EN_SALA == null ? 3 : EN_SALA) && mine.occ != null) SP = salaProfes(); } catch (_) {}   // entrenar.js corre después: la primera vez, vacío
    const sa = $('#occSala'); sa.hidden = !SP.length;
    if (SP.length) sa.innerHTML = '<span class="small muted">En la sala ahora · ' + miSede + '</span><span class="caras">' + SP.map(p => '<span class="carai">' + caraHtml(p.n) + p.n + '</span>').join('') + '</span>' +
      (enSala() ? '<button class="btn ghost sm" type="button" data-llamar>Llamar a un profe</button>' : '<span class="small muted">En la sala los llamás con el botón Profe.</span>');
    $('#occHow').setAttribute('aria-expanded', occHow); $('#occHow').classList.toggle('open', occHow); $('#occChart').hidden = !occHow;
    if (occHow) renderOccChart();
  }
  function renderOccChart(){
    const sd = OCC_S.find(x => x.n === occSede), H = OCC_H[occDia].map(([h, v]) => [h, Math.min(99, Math.round(v * sd.f))]);
    $('#occSedes').innerHTML = OCC_S.map(x => '<button class="opt" data-os="' + x.n + '" aria-pressed="' + (x.n === occSede) + '">' + x.n + '</button>').join('');
    $$('#occDia [data-od]').forEach(b => b.setAttribute('aria-pressed', b.dataset.od === occDia));
    const W = 340, Hh = 150, top = 14, base = 118, n = H.length, bw = (W - 8) / n, now = ahora(), hoyT = (d => d === 6 ? 'sa' : d === 0 ? 'do' : 'lv')(now.getDay()), hNow = now.getHours();
    let g = '<defs><linearGradient id="ocFlow" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="var(--z1)"/><stop offset=".5" stop-color="var(--z2)"/><stop offset="1" stop-color="var(--z3)"/></linearGradient><filter id="ocGl" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>';
    [40, 70].forEach(t => { const y = base - (base - top) * t / 100; g += '<line x1="0" x2="' + W + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="var(--line)" stroke-dasharray="3 4"/>'; });
    H.forEach(([h, v], i) => {
      const q = occLv(v), x = 4 + i * bw + bw * .18, w = bw * .64, y = base - (base - top) * v / 100, c = OCC_C[q], cur = occDia === hoyT && h === hNow;
      if ($('.app').dataset.barras === 'eq') {
        const SH = 4.2, SG = 1.8, nOn = Math.max(1, Math.round((base - y) / (SH + SG))), nAll = Math.round((base - top) / (SH + SG));
        for (let q2 = 0; q2 < nAll; q2++) { const yy = base - (q2 + 1) * (SH + SG) + SG, on = q2 < nOn;
          g += on ? '<rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + SH + '" rx="1" fill="' + c + '" opacity=".5" filter="url(#ocGl)"/><rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + SH + '" rx="1" fill="' + c + '"/>'
                  : '<rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + SH + '" rx="1" fill="#fff" opacity=".05"/>'; }
        if (cur) g += '<rect x="' + (x - 2).toFixed(1) + '" y="' + (y - 2).toFixed(1) + '" width="' + (w + 4).toFixed(1) + '" height="' + (base - y + 3).toFixed(1) + '" rx="3" fill="none" stroke="#fff" stroke-width="1.4"/>';
      } else
      g += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (base - y).toFixed(1) + '" rx="2.5" fill="' + c + '" opacity=".55" filter="url(#ocGl)"/>' +
           '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (base - y).toFixed(1) + '" rx="2.5" fill="' + c + '"' + (cur ? ' stroke="#fff" stroke-width="1.6"' : ' opacity=".9"') + '/>';
      if (cur) g += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" class="ocnow">ahora</text>';
      if (i % 2 === 0 || n <= 8) g += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (base + 15) + '" text-anchor="middle" class="ocx">' + h + '</text>';
    });
    $('#occSvg').innerHTML = '<svg class="ocsvg" viewBox="0 0 ' + W + ' ' + (Hh - 10) + '" role="img" aria-label="Gente promedio por hora en ' + occSede + ', ' + { lv:'de lunes a viernes', sa:'los sábados', do:'los domingos' }[occDia] + '. ' + H.map(([h, v]) => h + ' h: ' + v + '%').join(', ') + '.">' + g + '</svg>';
    // La franja más tranquila de 2 horas (sin la primera hora de apertura)
    let best = 1; for (let i = 1; i < n - 1; i++) if (H[i][1] + H[i + 1][1] < H[best][1] + H[best + 1][1]) best = i;
    const pico = H.reduce((a, b) => b[1] > a[1] ? b : a);
    $('#occTip').innerHTML = 'Lo más tranquilo: <strong>de ' + H[best][0] + ' a ' + (H[best + 1][0] + 1) + ' h</strong>. Lo más lleno: alrededor de las ' + pico[0] + ' h.';
  }
  $('#occHow').addEventListener('click', () => { occHow = !occHow; renderOcc(); });
  $('#occSala').addEventListener('click', e => { if (e.target.closest('[data-llamar]')) { $('#occSheet').hidden = true; pfAbrir(); } });   // T38 (70): el camino a "Llamar a un profe"
  $('#occDia').addEventListener('click', e => { const b = e.target.closest('[data-od]'); if (!b) return; occDia = b.dataset.od; renderOccChart(); });
  $('#occSedes').addEventListener('click', e => { const b = e.target.closest('[data-os]'); if (!b) return; occSede = b.dataset.os; renderOccChart(); });

//#bloque 210
  // T38 (58): la encuesta del 0 al 10 salió de Inicio (IN23): Viva ya mide el NPS por WeHelp.

//#bloque 250
  // ----- Tu mes en Inicio: 4 segmentos, uno por semana del mes (apagado · tenue = cumplida · pleno con ⚡ = completa) -----
  // Semanas cumplidas de este mes, en orden, con si fueron completas (cada semana cuenta para el mes de su jueves)
  // Semanas cumplidas de este mes antes de la actual, de las entradas (cada semana cuenta para el mes de su jueves; T41, fila 2)
  function mesPrev(){ const lun = (todayWd + 6) % 7, L = []; for (let w = 5; w >= 1; w--) { const ini = lun + 7 * w; if (diaAtras(ini - 3).getMonth() !== ahora().getMonth()) continue; let n = 0; for (let c = 0; c < 7; c++) if (entrenoDia.has(ini - c)) n++; if (n >= META_SEM) L.push(true); } return L; }
  function mesSemanas(){
    if (!MUR) return [];
    const L = mesPrev().map((x, i) => (MUR.prevW || [])[i] || false);   // T41 (fila 2): de las entradas, la misma fuente que Tu ritmo
    if (semCumplida()) L.push(semCompleta());
    if (MUR.cerrado) { while (L.length < 3) L.push(false); }
    return L.slice(0, 4);
  }
  function renderMuralHome(){
    const c = $('#mesCard'); if (!c) return;
    todosOrden();   // T46
    c.hidden = !MUR || !nvVer('mes') || INI_DOS; if (c.hidden) return;   // T42: la cuenta hacia el Mes cumplido sale de Inicio (D2)   // T11 · Mes cumplido aparece en la semana 4
    const L = mesSemanas(), n = L.length, mes = meses[HOY_D.getMonth()];
    const col = eqFlow ? 'var(--z2)' : eqCol;
    $('#mesNm').textContent = MES_ABR[HOY_D.getMonth()];
    const bar = $('#mesBar'); bar.innerHTML = eqMesSvg(INI_NUM ? L.slice(0, 3) : L, { est:EQ_EST, col:eqCol, flow:eqFlow, N:INI_NUM ? 3 : 4 });   // T41 v155: tres casillas, las del Mes cumplido
    const nc = L.filter(x => x).length;
    bar.setAttribute('aria-label', 'Tu mes, ' + mes + ': ' + (n >= 3 ? 'Mes cumplido, ' + n + ' semanas cumplidas' : n + ' de 3 semanas cumplidas') + (nc ? ', ' + nc + (nc === 1 ? ' completa' : ' completas') : '') + '.');
    $('#mesTxt').innerHTML = pausa ? 'Plan en pausa: tu mes no pierde nada.'
      : n >= 3 ? '<strong>¡Mes cumplido!</strong>'
      : n === 0 ? 'Tu neón de ' + mes + ' arranca con tu primera semana cumplida ⚡'
      : 'Llevás <strong>' + n + ' de 3</strong> semanas cumplidas en ' + mes + ' ⚡';
  }
  const irMural = () => { renderMural(); go('muralScr'); };
  // ===== T42 · La tira de Tu ritmo: las últimas 4 semanas (esta y las tres anteriores), cada una contra la meta propia =====
  // De las mismas entradas que las letras (letSemanas). La meta de las semanas pasadas es la vigente: dato supuesto (para-gestion § 13).
  // Sin venir: apagada y sin cifra (brief C14). Con la sede cerrada o el plan en pausa la mayor parte (menos de 4 días): "Pausa".
  const RAYO_MAS = '<svg class="rtray" viewBox="0 0 14 24" aria-hidden="true"><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z"/></svg>';   // T44 (D7): el rayo oficial, al lado de la cifra
  const tiraN = () => NUEVO != null ? Math.max(1, Math.min(4, NUEVO)) : 4;   // T-R v169 (7/12): la alta dibuja solo las semanas desde su alta; ninguna anterior
  function tiraSem(){ const L = letLun(); return letSemanas().slice(-tiraN()).map(s => { const lu = diaAtras(L + 7 * s.w); return { e:s.e, d:s.d, w:s.w, pz:s.w > 0 && s.d < 4, f:s.w === 0 ? 'Esta semana' : lu.getDate() + '/' + (lu.getMonth() + 1) }; }); }
  function renderTira(){
    const el = $('#ritTira'); if (!el) return;
    const g = $('#formaGoal'); if (g) g.style.display = INI_DOS ? 'none' : '';   // la frase de Tu semana sale con ella
    renderComo();
    el.hidden = !INI_DOS || (typeof TODOS === 'function' && TODOS()); if (el.hidden) { el.innerHTML = ''; el.removeAttribute('aria-label'); return; }   // T-R v193 (ítem 11): si no se ve, no se anuncia
    // T44 (D6 a D8): cada semana, un bloque por visita de su meta (la de las semanas pasadas es la vigente: dato supuesto, para-gestion § 13, 20).
    // La visita de más se dice en la cifra ("5 de 4"), con la semana llena y un rayo, sin bloque extra. Solo "Esta semana" lleva rótulo.
    const m = META_SEM, S = tiraSem(), nS = S.length, col = eqFlow ? 'var(--txt)' : eqCol, gc = ' style="grid-template-columns:repeat(' + nS + ',minmax(0,1fr))"';
    el.innerHTML = '<span class="rtrow rtf"' + gc + ' aria-hidden="true">' + S.map(s => '<span' + (s.w ? '' : ' class="hoy"') + '>' + (s.w ? '' : 'Esta semana') + '</span>').join('') + '</span>' +
      eqMesSvg(S.map(() => true), { est:EQ_EST, col:eqCol, flow:eqFlow, N:nS, sub:S.map(s => ({ m:m, e:s.e, liso:s.pz || !s.e })) }) +
      '<span class="rtrow rtn"' + gc + ' aria-hidden="true">' + S.map(s => '<span' + (s.e >= m ? ' style="color:' + col + '"' : '') + '>' + (s.pz ? 'Pausa' : s.e ? s.e + ' de ' + m + (s.e > m ? RAYO_MAS : '') : '') + '</span>').join('') + '</span>';
    const rr = $('#resRit'), w0 = S[S.length - 1]; if (rr) { rr.hidden = INI_FORMA !== 'resumen' || NUEVO != null; rr.innerHTML = 'Esta semana: <b>' + (w0.pz ? 'en pausa' : w0.e + ' de ' + m + ' visitas') + '</b>' + (w0.e > m ? RAYO_MAS : ''); }   // T44 · Resumen
    el.setAttribute('aria-label', (nS === 1 ? 'Tu semana' : 'Tus últimas ' + nS + ' semanas') + ', contra tu meta de ' + m + ' por semana: ' + S.map(s => (s.w ? 'semana del ' + s.f : 'esta semana') + ', ' + (s.pz ? 'en pausa' : s.e ? s.e + ' de ' + m + (s.e > m ? ', ' + (s.e - m === 1 ? 'una visita' : (s.e - m) + ' visitas') + ' de más' : '') : 'sin visitas')).join('; ') + '. Ver el detalle de Tu ritmo.');
  }
  $('#ritTira').addEventListener('click', () => { renderFormaDet(); go('forma'); });
  // ===== T42 · Cómo entrenaste: la última sesión en tres filas y las marcas de esta semana; el historial, 12 semanas =====
  // Sale solo del registro de la sesión (regTodas); sin registros, la caja no existe (la invitación es Tu rutina hoy).
  const DIA3 = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var HIST_SEL = -1;
  function comoSes(){ let R = []; if (semKey === 'sinreg') return R; try { R = regTodas().filter(s => s && s.partes); } catch (_) {} return R; }   // T-R v193 (ítem 9): "Sin registros" no muestra sesiones en ningún lado
  function mkBtn(x, R, sel){ return '<button class="cmmkb' + (sel ? ' sel' : '') + '" data-hist="' + R.indexOf(x) + '" aria-pressed="' + !!sel + '" aria-label="' + ultCuando(x.da) + ', día ' + x.dk + (sesCompleta(x) ? ', sesión completa' : '') + '. Ver qué hiciste">' + eqMarca(x.partes, { col:medCol }) + '<small>' + DIA3[diaAtras(x.da).getDay()] + '</small></button>'; }
  function renderComo(){
    const c = $('#comoCard'); if (!c) return;
    const R = semKey === 'sinreg' ? [] : comoSes(), s = R[R.length - 1];   // T-R v169: sin registros, Inicio no inventa la última vez
    renderLlegada(R, s); renderResumen(R, s);
    c.hidden = !INI_DOS || INI_FORMA !== 'dos' || !s; if (c.hidden) return;
    const sem = R.filter(x => x.da <= letLun());
    const M = MUS_SEM && sem.length ? musSemana(sem) : null;   // T43
    c.innerHTML = comoHtml(s, { fecha:true, confirmar:true, corto:MUS_SEM }) +
      '<div class="cmsem">' + (sem.length ? '<span class="cmsl">Esta semana</span><span class="cmmk">' + sem.map(x => mkBtn(x, R)).join('') + '</span>' : '') + '<button class="link lime cmhl" data-hist="-1">Ver historial ›</button>' + (M ? musHtml(M) : '') + '</div>';
    const fz = c.querySelector('.cmrows, .cmcols'); if (fz) fz.dataset.hist = R.indexOf(s);
  }
  // ===== T44 · Llegada: la última sesión en una línea (abre el historial con esa sesión) y los músculos de la semana pegados a Tu rutina hoy =====
  const DIA_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const diaNom = da => da === 0 ? 'hoy' : da === 1 ? 'ayer' : DIA_L[diaAtras(da).getDay()];
  // T-R v166 · las zonas en palabras (las seis de Progreso, con sus nombres), de los ejercicios de un día o de una sesión registrada
  function zonaNom(m){ let Z; try { Z = ZONAS_PR; } catch (_) { return null; } const z = Z.find(x => x[2].includes(m)); return z ? z[1] : null; }
  function zonasEj(ks){ const out = []; (ks || []).forEach(k => { const L = lib[k] || lib[String(k).replace(/H$/, '')]; (L ? L.mus : []).forEach(m => { const n = zonaNom(m); if (n && out.indexOf(n) < 0) out.push(n); }); }); return out; }
  function zonasDia(d){ return zonasEj(d && d.ex); }
  function zonasSes(s){   // lo registrado: una zona cuenta con una serie hecha; en Voy solo, los ejercicios del día declarado
    const p = s.partes || {};
    if (p.fue && p.fue.decl) { const r = (rutinas[actual] && rutinas[actual].dias.some(x => x.k === s.dk)) ? rutinas[actual] : rutinas.profe, d = r.dias.find(x => x.k === s.dk); return zonasEj(d ? d.ex : []); }
    const out = []; (s.ej || []).forEach(e => { if (!e.series || !e.series.length) return; (e.mus || []).forEach(m => { const n = zonaNom(m); if (n && out.indexOf(n) < 0) out.push(n); }); }); return out;
  }
  function ultTxt(s){ const z = zonasSes(s), p = s.partes || {}; return z.length ? z.join(' · ') : (p.car && p.car.min ? 'Cardio · ' + p.car.min + ' min' : p.car && p.car.afuera ? 'Cardio, afuera' : 'Activación'); }
  function renderLlegada(R, s){
    const L = INI_FORMA === 'llegada', u = $('#todayUlt'), mu = $('#todayMus'); if (!u || !mu) return;
    const TR = L && INI_TRES;   // T-R v166: Hoy · La última vez · Esta semana, en ese orden
    if (TR) { if (mu.previousElementSibling !== u) mu.insertAdjacentElement('beforebegin', u); } else if (u.previousElementSibling !== mu) u.insertAdjacentElement('beforebegin', mu);
    u.hidden = !L || !s;
    if (!u.hidden && TR) { u.dataset.hist = R.indexOf(s);
      u.innerHTML = '<span class="tdut"><small>La última vez · ' + diaNom(s.da) + '</small><b>' + ultTxt(s) + '</b></span><span class="tdgo" aria-hidden="true">›</span>';
      u.setAttribute('aria-label', 'La última vez, ' + diaNom(s.da) + ': ' + ultTxt(s) + '. Ver qué hiciste'); }
    else if (!u.hidden) { const comp = sesCompleta(s); u.dataset.hist = R.indexOf(s);
      u.innerHTML = '<span class="tdumk">' + eqMarca(s.partes, { col:medCol }) + '</span><span class="tdut"><small>Última sesión</small><b>' + ultCuando(s.da) + ' · ' + s.dn + '</b>' + (comp ? '<em>Sesión completa ⚡</em>' : '') + '</span><span class="tdgo" aria-hidden="true">›</span>';
      u.setAttribute('aria-label', 'Última sesión: ' + ultCuando(s.da).toLowerCase() + ', día ' + s.dk + (comp ? ', sesión completa' : '') + '. Ver qué hiciste'); }
    const sem = R.filter(x => x.da <= letLun()), M = L && MUS_SEM && sem.length ? musSemana(sem) : null;
    mu.hidden = !M; mu.innerHTML = M ? (TR ? musHtml(M).replace('<span class="cmmt">', '<span class="cmmt"><small class="tdrot">Esta semana</small>').replace('<small>Lo que registraste</small>', '') : musHtml(M)) : '';
  }
  // ===== T44 · Resumen: tarjetas de una medida, con el período en el título =====
  function renderResumen(R, s){
    const RS = INI_FORMA === 'resumen', u = $('#resUlt'), w = $('#resSem'); if (!u || !w) return;
    u.hidden = !RS || !s;
    if (!u.hidden) { u.innerHTML = '<span class="wktit"><span class="sig"><b>Última sesión</b> <i>· ' + diaNom(s.da) + '</i></span></span><span class="small muted">' + s.dn + '</span>' + comoHtml(s, { sinTit:true, confirmar:true, corto:true });
      const fz = u.querySelector('.cmrows, .cmcols'); if (fz) fz.dataset.hist = R.indexOf(s); }
    const sem = R.filter(x => x.da <= letLun()), M = RS && MUS_SEM && sem.length ? musSemana(sem) : null;
    w.hidden = !RS || !sem.length;
    if (!w.hidden) w.innerHTML = '<span class="wktit"><span class="sig"><b>Esta semana</b> <i>· lun a dom</i></span></span><span class="cmmk">' + sem.map(x => mkBtn(x, R)).join('') + '</span>' + (M ? musHtml(M) : '') + '<button class="link lime cmhl" data-hist="-1">Ver historial ›</button>';
  }
  // T43 · Los músculos de la semana (concepto abrir-tu-ritmo, D16 a D18): de lunes a domingo, solo lo hecho, sin grados.
  // Una zona (las seis de Progreso) se enciende con una serie hecha de un ejercicio donde un músculo de la zona es principal (lib[k].mus); los secundarios no.
  // "Voy solo": las zonas de los ejercicios del día declarado, aparte (dec: el magenta apagado del maniquí; en palabras, "Contaste en Voy solo").
  // No es "Tu cuerpo hoy": nada de recuperación ni descanso. Sale solo del registro de la sesión.
  function musSemana(sem){
    let Z; try { Z = ZONAS_PR; } catch (_) { return null; }
    const zDe = m => (Z.find(z => z[2].includes(m)) || [null])[0], reg = new Set(), dec = new Set();
    sem.forEach(s => {
      if (s.partes && s.partes.fue && s.partes.fue.decl) {
        const r = (rutinas[actual] && rutinas[actual].dias.some(d => d.k === s.dk)) ? rutinas[actual] : rutinas.profe, d = r.dias.find(x => x.k === s.dk);
        (d ? d.ex : []).forEach(k => { const L = lib[k] || lib[String(k).replace(/H$/, '')]; (L ? L.mus : []).forEach(m => { const z = zDe(m); if (z) dec.add(z); }); });
        return; }
      (s.ej || []).forEach(e => { if (!e.series || !e.series.length) return; (e.mus || []).forEach(m => { const z = zDe(m); if (z) reg.add(z); }); });
    });
    const on = Z.filter(z => reg.has(z[0])), de = Z.filter(z => dec.has(z[0]) && !reg.has(z[0]));
    if (!on.length && !de.length) return null;
    const mus = L => [].concat.apply([], L.map(z => z[2]));
    return { on:on, de:de, hoy:mus(on), dec:mus(de) };
  }
  function musHtml(M){
    const low = L => { const n = L.map(z => z[1].toLowerCase()); return n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0]; };
    const fr = ((M.on.length ? 'Lo que registraste esta semana: ' + low(M.on) + '.' : '') + (M.de.length ? ' Contaste en Voy solo: ' + low(M.de) + '.' : '')).trim();
    return '<div class="cmmus">' +
      '<svg class="bmap" viewBox="0 0 160 150" role="img" aria-label="' + fr + '" data-mini="1" data-hoy="' + M.hoy.join(',') + '" data-dec="' + M.dec.join(',') + '">' + bmapSvg(M.hoy, M.dec, []) + '</svg>' +
      '<span class="cmmt">' + (M.on.length ? '<b>' + M.on.map(z => z[1]).join(' · ') + '</b><small>Lo que registraste</small>' : '') + (M.de.length ? '<small class="cmdec">Contaste en Voy solo: ' + low(M.de) + '</small>' : '') + '</span>' +
      '<button class="link lime cmver" data-vercuerpo="semana" data-tipo="sem" data-hoy="' + M.hoy.join(',') + '" data-dec="' + M.dec.join(',') + '" aria-label="Ver en grande los músculos de esta semana">Ver</button></div>';
  }
  function histAbrir(i){ HIST_SEL = i; histRender(); go('comoHist'); }
  function histRender(){
    const R = comoSes(), lun = letLun(); let h = '';
    for (let w = 0; w < 12; w++) {
      const a = w === 0 ? 0 : lun + 7 * (w - 1) + 1, b = w === 0 ? lun : lun + 7 * w, lu = diaAtras(lun + 7 * w), S = R.filter(x => x.da >= a && x.da <= b).sort((p, q) => q.da - p.da);
      h += '<div class="chw"><span class="chwl">' + (w ? 'Semana del ' + lu.getDate() + '/' + (lu.getMonth() + 1) : 'Esta semana') + '</span><span class="cmmk">' + S.map(x => mkBtn(x, R, R.indexOf(x) === HIST_SEL)).join('') + '</span></div>';
      const sel = S.find(x => R.indexOf(x) === HIST_SEL);
      if (sel) h += '<div class="chdet">' + comoHtml(sel, { fecha:true, confirmar:true, sinTit:true }) + (sel.ej.length ? '<ul class="ultl">' + sel.ej.map(e => '<li>' + e.n + '</li>').join('') + '</ul>' : '<p class="ultn">' + (sel.modo === 'solo' ? 'Fuiste por tu cuenta, sin anotar los ejercicios.' : 'No quedaron ejercicios anotados.') + '</p>') + '</div>';
    }
    $('#chList').innerHTML = h;
  }
  function comoClick(e){
    if (e.target.closest('[data-afsi]')) { if (regAfueraSi()) { toast('Anotado: el cardio, afuera ⚡'); renderComo(); if (curScr === 'comoHist') histRender(); } return; }
    const h = e.target.closest('[data-hist]'); if (!h) return;
    const i = +h.dataset.hist;
    if (curScr === 'comoHist') { HIST_SEL = HIST_SEL === i ? -1 : i; histRender(); } else histAbrir(i);
  }
  $('#comoCard').addEventListener('click', comoClick);
  $('#resUlt').addEventListener('click', comoClick); $('#resSem').addEventListener('click', comoClick);   // T44
  $('#todayUlt').addEventListener('click', e => { e.stopPropagation(); histAbrir(+e.currentTarget.dataset.hist); });   // T44: no lleva a Entrenar
  $('#comoHist').addEventListener('click', comoClick);
  $('#mtPick').addEventListener('click', e => {
    const b = e.target.closest('[data-mt]'); if (!b) return; MUR_TXT = b.dataset.mt;
    $$('#mtPick [data-mt]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#demoSheet').hidden = true; renderForma(); irMural();
  });

//#bloque 290
  // ===== Métrica principal · detalle =====
  // Semanas desde 0 hasta cada zona viniendo a la meta (no depende de la meta: la escala es relativa a ella)
  const lunesProx = () => { const d = new Date(+ahora() + (((8 - todayWd) % 7) || 7) * 864e5); return d.getDate() + '/' + (d.getMonth() + 1); };
  const semHasta = u => { const L = patMeta(400), vs = ritmoCorre(L, L.map(() => false)), k = vs.findIndex(v => v * 100 >= u); return Math.max(1, Math.ceil((k + 1 + (V().flow && u >= V().z[V().z.length - 1][0] ? FLOW_DIAS - 1 : 0)) / 7)); }; // T-R v107: VIVA Flow suma los 28 días seguidos
  function renderFormaDet(){
    const SR = sinRitmo();   // T38 (59): sin entradas en 4 semanas, ni tramo ni número
    const s = serie(), v = s[s.length - 1].f, dv = v - s[s.length - 8].f, z = zona(v, s), vt = tv(v, s), zs = zonas(), nom = V().nom;
    const pts = s.slice(-85), W = 320, H = 150, L = 26, R = 8, T = 8, B = 22, X = i => L + i * (W - L - R) / (pts.length - 1), Y = val => T + (1 - val / 100) * (H - T - B);
    let svg = '<svg class="fcurve" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + nom + ' en las últimas 12 semanas: ' + (SR ? 'sin entradas en las últimas 4 semanas.' : 'hoy ' + v + ', ' + z[0] + '.') + '">';
    zs.forEach((q, i) => { const top = i < zs.length - 1 ? zs[i + 1][0] : 100; svg += '<rect x="' + L + '" width="' + (W - L - R) + '" y="' + Y(top).toFixed(1) + '" height="' + (Y(q[0]) - Y(top)).toFixed(1) + '" fill="' + q[2] + '" opacity=".08"/>'; });
    zs.map(q => q[0]).concat([100]).forEach(t => svg += '<text x="' + (L - 6) + '" y="' + (Y(t) + 3).toFixed(1) + '" text-anchor="end">' + t + '</text>');
    pts.forEach((p, i) => { if (p.fr) svg += '<rect x="' + (X(i) - 2).toFixed(1) + '" width="4" y="' + T + '" height="' + (H - T - B) + '" fill="var(--blue)" opacity=".35"/>'; });
    const line = pts.map((p, i) => X(i).toFixed(1) + ',' + Y(p.f).toFixed(1)).join(' ');
    svg += '<polygon class="ca" points="' + X(0).toFixed(1) + ',' + (H - B) + ' ' + line + ' ' + X(pts.length - 1).toFixed(1) + ',' + (H - B) + '"/><polyline class="cl" points="' + line + '"/>';
    svg += '<circle cx="' + X(pts.length - 1).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="5" fill="var(--dat)"/>';
    svg += '<text x="' + L + '" y="' + (H - 6) + '">hace 12 semanas</text><text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">hoy</text></svg>';
    $('#fdHead').innerHTML = '<div class="between" style="align-items:flex-end"><span class="fhito' + (v >= zs[zs.length - 1][0] ? ' flow' : '') + '" style="color:' + (SR ? 'var(--muted)' : z[1]) + '">' + (SR ? 'Todavía sin ritmo' : z[0]) + '</span><span class="stack" style="gap:4px;align-items:flex-end;flex-shrink:0">' + (SR ? '' : '<span class="fnumsm">' + v + '<small> de 100</small></span>' + deltaTxt(dv)) + '</span></div>' + svg +
      '<div class="flegend"><span><i style="background:var(--txt)"></i>' + nom + '</span><span><i style="background:var(--blue);opacity:.5"></i>Feriado (no cuenta)</span></div>' +
      (!SR && !entrenoDia.has(50) && entrenoDia.has(44) && entrenoDia.has(58) ? '<span class="small muted" style="line-height:1.45">La caída de hace unas 7 semanas son tus 12 días de vacaciones. Si la próxima vez pausás tu plan, no baja.</span>' : '');
    if (LET_ON) { const LT = letEstado(), h = $('#fdHead .fhito'); h.innerHTML = letWord(LT); h.style.color = zs[LT.ci][2]; h.classList.toggle('flow', LT.ci === zs.length - 1); $$('#fdHead .fnumsm, #fdHead .fdelta').forEach(e => e.hidden = true); } // T32
    $$('#fdMeta .opt').forEach(b => { const m = +b.dataset.m; b.setAttribute('aria-pressed', m === (META_PROX || META_SEM)); b.disabled = PLAN_TOPE !== null && m > PLAN_TOPE; });
    $('#fdPlan').textContent = PLAN_TOPE ? 'Tu plan: ' + PLAN_TOPE + ' veces por semana' : 'Plan Mensual libre';
    $('#fdMetaTxt').textContent = Cap(V().tu) + vb(' se mide', ' se miden') + ' contra esta meta: 100 es venir ' + META_SEM + ' veces en 7 días. ' + (META_PROX ? 'Desde el lunes ' + lunesProx() + ', tu meta es ' + META_PROX + ': esta semana cierra con ' + META_SEM + '.' : 'Si la cambiás, rige desde el lunes: esta semana cierra con la meta con la que empezó.');
    $('#fdZonas').innerHTML = zs.map((q, i) => { const top = i < zs.length - 1 ? zs[i + 1][0] - 1 : 100, cur = !SR && vt >= q[0] && vt <= top, sem = q[0] ? semHasta(q[0]) : 0;
      return '<div class="zrow' + (cur ? ' cur' : '') + '"><i' + (i === zs.length - 1 ? ' class="flow"' : '') + ' style="background:' + q[2] + '"></i><span><b>' + q[1] + (cur ? ' · estás acá' : '') + '</b><small>' + (sem === 1 ? 'Con tu primera semana completa' : sem ? 'Viniendo a tu meta, desde cero: unas ' + sem + ' semanas' : 'Las primeras semanas') + '</small></span><span class="small muted">' + q[0] + '–' + top + '</span></div>'; }).join('');
    const row = (sym, col, t, d) => '<div class="howrow"><span style="color:' + col + ';font-weight:700;width:30px;flex-shrink:0;text-align:center">' + sym + '</span><span><b>' + t + '</b>' + d + '</span></div>';
    $('#fdHow').innerHTML = row('+', 'var(--dat)', V().subeT, 'Entrás por el molinete, en cualquier sede, y suma. Cuenta igual si entrenás liviano o pesado. Dos veces el mismo día cuentan como una.') +
      row('−', 'var(--orange)', V().bajaT, V().bajaD) +
      row('=', 'var(--blue)', 'No cuenta cuando no depende de vos', 'Con tu plan pausado, en los feriados y los días que tu sede está cerrada no ' + vb('baja', 'bajan') + '.') +
      row('100', 'var(--txt)', 'Es cumplir tu meta en los últimos 7 días', 'Tu primera semana completa ya es "' + zs[2][1] + '"' + (V().flow ? '; con 4 semanas seguidas en ' + zs[zs.length - 1][0] + ' o más, "VIVA Flow". Faltar una semana no te saca de ahí.' : '.')) +
      row('?', 'var(--muted)', 'Lo que no mide', V().noMide);
    $('#fdPausa').hidden = !pausa;
    if (pausa) $('#fdPausa').textContent = 'Tu plan está pausado del ' + ddmm(pausa.desde) + ' al ' + ddmm(pausa.hasta) + ': mientras tanto ' + V().tu + vb(' no baja', ' no bajan') + ' (' + v + ').';

    if (LET_ON) letDet();   // T41: el detalle, en letras
  }
  // T41 · El detalle de Tu ritmo en letras: la palabra, la regla en frases y las cuatro palabras. Sin número, sin curva, sin "de 100".
  function letDet(){
    const LT = letEstado(), zs = zonas(), nom = V().nom, last = zs.length - 1;
    $('#fdSub').textContent = 'Cuán seguido venís: cada entrada prende una letra';
    $('#fdHead').innerHTML = '<div class="stack" style="gap:8px;align-items:flex-start"><span class="fhito' + (LT.ci === last && LT.n ? ' flow' : '') + '" style="color:' + (LT.n ? zs[LT.ci][2] : 'var(--muted)') + '" role="img" aria-label="' + nom + ': ' + (LT.n ? zs[LT.ci][1] + ', ' + LT.lit + ' de ' + LET_T[LT.ci] + ' letras prendidas.' : 'todas las letras apagadas.') + '">' + letWord(LT) + '</span>' + letLinea(LT) +
      '<span class="small muted" style="line-height:1.45">' + letMsg(LT) + '</span></div>';
    $('#fdMetaTxt').textContent = (INI_DOS ? 'Tu meta es la de la tira de Tu ritmo: cada semana, tus visitas contra ella.' : 'Tu meta es para Tu semana y Tu mes.') + (LET.tope ? ' Las letras cuentan ' + letTopeTxt() + ' para todos: subir la meta no las acelera.' : '') + (META_PROX ? ' Desde el lunes ' + lunesProx() + ', tu meta es ' + META_PROX + '.' : ' Si la cambiás, rige desde el lunes.');
    $('#fdZonas').innerHTML = zs.map((q, i) => { const cur = LT.n > 0 && LT.ci === i, sem = Math.ceil(LET_A[i + 1] / Math.min(2, letTope()));
      return '<div class="zrow' + (cur ? ' cur' : '') + '"><i' + (i === last ? ' class="flow"' : '') + ' style="background:' + q[2] + '"></i><span><b>' + q[1] + (cur ? ' · estás acá' : '') + '</b><small>Viniendo dos veces por semana desde cero, se completa en la semana ' + sem + '</small></span><span class="small muted">' + LET_T[i] + ' letras</span></div>'; }).join('');
    const row = (sym, col, t, d) => '<div class="howrow"><span style="color:' + col + ';font-weight:700;width:30px;flex-shrink:0;text-align:center">' + sym + '</span><span><b>' + t + '</b>' + d + '</span></div>';
    $('#fdHow').innerHTML = row('+', 'var(--dat)', 'Cada entrada prende una letra', 'Entrás por el molinete, en cualquier sede.' + (LET.tope ? ' ' + Cap(letTopeTxt()) + '; las demás cuentan en Tu semana.' : '') + ' La letra se prende cuando llega tu entrada.') +
      row('−', 'var(--orange)', 'Una semana sin venir apaga tres', 'Nunca se apaga una letra en una semana en que viniste.') +
      row('=', 'var(--blue)', 'No cuenta cuando no depende de vos', 'Si tu sede cerró o pausaste tu plan la mayor parte de la semana, esa semana no apaga nada. Un feriado suelto no alcanza: quedan seis días para venir.') +
      row('13', 'var(--txt)', 'Tus primeros tres meses', 'Si recién te asociaste, en tus primeras 13 semanas no se apaga ninguna. Las semanas en pausa no las consumen.') +
      row('?', 'var(--muted)', 'Lo que no mide', V().noMide);
    if (pausa) $('#fdPausa').textContent = 'Tu plan está pausado del ' + ddmm(pausa.desde) + ' al ' + ddmm(pausa.hasta) + ': mientras tanto no se apaga ninguna letra.';
  }
  $('#fdMeta').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; const m = +b.dataset.m; if (m === (META_PROX || META_SEM)) return;
    META_PROX = m === META_SEM ? null : m; renderFormaDet(); renderForma();   // T11 · rige desde el lunes: el número de hoy no cambia
    toast(META_PROX ? 'Desde el lunes ' + lunesProx() + ', tu meta es ' + m + ' por semana. Esta semana cierra con ' + META_SEM + '.' : 'Tu meta sigue en ' + META_SEM + ' por semana');
  });

  // ===== Hoy: preparación del día (chequeo de 3 toques + cansancio de los últimos 7 días) =====
  const prep = { done:false, skip:false, score:null, resp:{} };
  function prepBaja(){ return prep.score !== null && prep.score < 45; }
  function cargaPts(){ // 0–40: cuánto vino en los últimos 7 días contra su meta (T11: sin modelo de fatiga aparte)
    let n = hoyEntreno ? 1 : 0; for (let d = 1; d <= 6; d++) if (entrenoDia.has(d)) n++;
    let p = n > META_SEM + 1 ? 18 : n > META_SEM ? 26 : 34; if (Object.values(recState).includes('mid')) p -= 4;
    return Math.max(0, Math.min(40, p));
  }
  function calcPrep(){
    const r = prep.resp, c = cargaPts();
    const sc = prep.skip ? Math.min(69, Math.round(c * 2.5)) : c + (r.pSueno || 0) + (r.pDolor || 0) + (r.pEnergia || 0);
    prep.score = Math.max(5, Math.min(100, sc)); prep.done = true; renderHoy(); renderToday(); updWhy();
  }
  function renderHoy(){
    // El chequeo del día es UNA pregunta (ficha de Inicio 2.2; instrucción de Entrenar, 7). Solo antes de ir o en la sala.
    const mm = typeof MOM === 'undefined' ? 'antes' : MOM, chq = mm === 'antes' || mm === 'sala';
    const fu = typeof chkFuHtml === 'function' ? chkFuHtml() : '';
    if (!chq) {
      $('#prepAsk').hidden = true;
      $('#hoyRow').innerHTML = mm === 'sesion' ? '' : '<span class="hdot" style="background:var(--dat)"></span><span style="flex:1">' + (mm === 'descanso' ? '<strong>Semana cumplida ⚡</strong> <span class="muted">Viniste ' + vez(WK.vis) + ' esta semana.</span>' : (INI_DOS ? '' : '<strong>Entrenaste hoy ⚡</strong> ') + '<span class="muted">' + (INI_DOS ? '' : hechoHoy()) + 'Tu visita se suma' + (letPromete() ? ' y prende una letra' : '') + ' cuando llegue tu entrada.</span>') + '</span>';
      $('#hoyRow').hidden = mm === 'sesion'; avisosLater(); return; }
    if (!prep.done) { $('#hoyRow').hidden = true; $('#prepAsk').hidden = false; $('#prepAsk').innerHTML = chkHtml(false); avisosLater(); return; }
    $('#prepAsk').hidden = !fu; $('#prepAsk').innerHTML = fu;
    $('#hoyRow').hidden = false;
    let dot = 'var(--muted)', txt;
    const zt = typeof zonaTxt === 'function' && CUIDA ? zonaTxt(CUIDA) : '';
    const res = { bien:MOLESTIA ? '<strong>Hoy: ' + zonaTxt(MOLESTIA.zona) + ' está bien.</strong> <span class="muted">Sesión normal.</span>' : '<strong>Resuelto ⚡</strong> <span class="muted">Hoy, sesión normal.</span>',
      igual:'<strong>Hoy cuidamos ' + zt + '.</strong> <span class="muted">Con alternativas y sin subir la carga.</span>',
      peor:'<strong>Hoy ' + zt + ' descansa.</strong> <span class="muted">Evitamos los ejercicios que la cargan.</span>',
      cuidar:'<strong>Hoy cuidamos ' + zt + '.</strong> <span class="muted">Ya cambiamos tu rutina.</span>',
      profe:'<strong>Hoy: lo hablás con ' + pN() + '.</strong> <span class="muted">Ya le avisamos.</span>',
      menor:'<strong>Hoy: contale a ' + pN() + '.</strong> <span class="muted">Te ayuda a cuidarte.</span>' }[CHK];
    if (res) txt = '<span style="flex:1">' + res + '</span>';
    else { const v = prep.score; dot = v >= 70 ? 'var(--dat)' : v >= 45 ? 'var(--orange)' : 'var(--pink)';
      txt = '<span style="flex:1"><strong>Hoy: ' + (prep.skip ? 'entrená normal' : v >= 70 ? 'estás para darlo todo' : v >= 45 ? 'entrená normal, sin buscar récords' : 'conviene algo suave') + '.</strong></span></span>'; }   // T37: sin el puntaje (nadie lo validó)
    $('#hoyRow').innerHTML = '<span class="hdot" style="background:' + dot + '"></span>' + txt + '<button class="link lime" id="prepRedo" style="min-height:44px;padding:0;font-size:13px">Cambiar</button>';
    avisosLater();
  }
  let askOpen = false;
  $('#hoyRow').addEventListener('click', e => {
    if (e.target.closest('#prepRedo')) { chkReset(); renderHoy(); updWhy(); renderEntHoy(); }
  });
  // T41 (fila 5): qué hizo hoy, de su registro (regTodas, como Hoy y Progreso). Sin registro, nada.
  function hechoHoy(){
    let s = null; try { s = regTodas().filter(x => x && x.da === 0).pop(); } catch (_) {} if (!s) return '';
    const ej = (s.ej || []).filter(e => e.series && e.series.length), se = ej.reduce((a, e) => a + e.series.length, 0);
    return ej.length ? s.dn + ' · ' + ej.length + (ej.length === 1 ? ' ejercicio' : ' ejercicios') + ' · ' + se + (se === 1 ? ' serie' : ' series') + (s.min ? ' · ' + s.min + ' min' : '') + '. ' : '';
  }
  function updWhy(){
    const v = prep.score;
    $('#todayWhy').textContent = v === null ? 'Elegida con lo que registraste: el lunes hiciste piernas.'
      : v >= 70 ? 'Elegida según cómo venís hoy (' + v + ') y lo que registraste: el lunes hiciste piernas.'
      : v >= 45 ? 'Preparación ' + v + ': hacela completa, pero sin buscar récords hoy.'
      : 'Preparación ' + v + ': te bajamos 10% las cargas. Si preferís, cambiá a una rutina de movilidad.';
    $('#todayWhy').style.color = v === null || v >= 70 ? 'var(--dat)' : v >= 45 ? 'var(--orange)' : 'var(--yel)';
  }
  $('#prepAsk').addEventListener('click', e => { if (typeof chkClick === 'function') chkClick(e); });

  // T38 (67): el aviso antes del horario salió del beta (IN27): lo define Viva Gestión cuando exista.

  // T41 (fila 7): sale renderCarga, que leía el historial viejo (hist) para #volList; ese elemento no existe desde la v58 (el volumen vive en Progreso).
  function showSum(sum){
    const kgTxt = sum.kg ? Math.round(sum.kg).toLocaleString('es-AR') + ' kg' : '—';
    PROG_MIN = sum.min;
    $('#sesSumGrid').innerHTML = '<span><b>' + sum.min + ' min</b>Duración</span><span><b>' + sum.series + ' de ' + sum.total + '</b>Series</span>' + (expProg() === 'arranco' ? '' : '<span><b>' + kgTxt + '</b>Levantados</span>');
    $('#sesKcal').textContent = !sum.series ? 'No registraste series hoy. Tocá el tilde de cada serie y acá ves lo que hiciste.' : '';
    $('#sesForma').hidden = false; $('#sesForma').innerHTML = '<span><strong>Tu visita se suma' + (letPromete() ? ' y prende una letra' : '') + ' cuando llegue tu entrada.</strong></span>';   // T41 (R1)
    $('#sesSum').hidden = false;
  }


  const SV_BOLT = '<svg class="vbolt" viewBox="0 0 16 24" aria-hidden="true"><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z" fill="currentColor"/></svg>';

//#bloque 320
  // ===== v38 · Inicio por momentos (claude/ficha-seccion-inicio.md, 2.1 y 3) =====
  var MOM = 'antes', visHoy = false, visWK = null, USO_HOYE = USO_HOYE || false, sesHecha = false, FIT_NOV = 'medicion', PREM_N = PREM_N || 0, PLAN_AV = !!PLAN_AV, avT = null;
  const ICO_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
  const ICO_SES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/></svg>';
  const ICO_ENT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/></svg>';
  function syncMomPick(){ $$('#momPick [data-mom]').forEach(x => x.setAttribute('aria-pressed', x.dataset.mom === MOM)); $('.app').dataset.mom = MOM; }
  function setMom(k, quiet){
    // T-R v178 (11/12): la entrada de hoy cuenta al instante. En la sala y después de entrenar la letra de hoy está prendida y Tu semana y Tu mes suman la visita; antes de ir, no.
    // En Uso real no manda el momento sino la entrada anotada (molinete o sesión empezada).
    const usoOn = typeof USO !== 'undefined' && !!USO.on, sumaHoy = k === 'sala' || k === 'sesion' || k === 'despues';
    if (!usoOn && visHoy && !sumaHoy) { if (WK === visWK) WK.vis = Math.max(0, WK.vis - 1); visHoy = false; visWK = null; }
    if (k === 'antes' && semCumplida() && !visHoy) { semKey = 'mitad'; WK = semPreset('mitad'); $$('#semPick [data-sem]').forEach(x => x.setAttribute('aria-pressed', x.dataset.sem === 'mitad')); }
    if (k === 'descanso') { if (visHoy) { WK.vis = Math.max(0, WK.vis - 1); visHoy = false; } if (!semCumplida()) { semKey = 'cumplida'; WK = semPreset('cumplida'); $$('#semPick [data-sem]').forEach(x => x.setAttribute('aria-pressed', x.dataset.sem === 'cumplida')); } }
    hoyEntreno = usoOn ? !!USO_HOYE : sumaHoy; if (!usoOn && sumaHoy && !(visHoy && WK === visWK)) { WK.vis++; visHoy = true; visWK = WK; }
    sesHecha = false; MOM = k; syncMomPick();
    if (k !== 'sesion' && k !== 'despues') SALA = null;
    if (k === 'sesion' && !SALA) salaDemo();
    if (!quiet) { renderForma(); renderHoy(); renderToday(); renderAcc(); avisosLater(); }
    if (typeof renderEntHoy === 'function') renderEntHoy();
  }
  function renderAcc(){
    const r = rutinas[actual], dk = r.dias[r.next].n;
    let lbl = null, cls = '', ico = '';
    if (!pausa) {
      if (MOM === 'antes' || MOM === 'sala') { lbl = 'Empezar · ' + dk; cls = 'on go'; ico = ICO_PLAY; }
      else if (MOM === 'sesion') { lbl = 'Volver a tu sesión'; cls = 'on'; ico = ICO_SES; }
    }
    const uni = typeof estUni === 'function' && estUni();   // T31: en la estructura única no hay botón fijo de arranque
    $('#accBar').hidden = !lbl || uni;
    if (lbl) { const b = $('#accBtn'); b.className = 'accbtn ' + cls; b.innerHTML = ico.replace('<svg ', '<svg width="20" height="20" ') + '<span>' + lbl + '</span>'; b.setAttribute('aria-label', lbl.replace(' ⚡', '')); }
    if (typeof circRender === 'function') circRender();
    $('.app').dataset.accbar = !$('#accBar').hidden && curScr === 'inicio' ? '1' : '0';
    if (typeof pfFab === 'function') pfFab();   // T18: el botón del profe sigue al momento y a la pantalla
  }
  function accGo(){ if (MOM === 'sesion') { if (!SALA) salaDemo(); renderSala(); go('sala'); } else go('hoy'); }
  $('#accBtn').addEventListener('click', accGo);
  $('#navAcc').addEventListener('click', () => circGo());
  $('#momPick').addEventListener('click', e => {
    const b = e.target.closest('[data-mom]'); if (!b) return; setMom(b.dataset.mom);
    $('#demoSheet').hidden = true; go('inicio');
    toast({ antes:'Antes de ir: todavía no vino hoy', sala:'En la sala: la entrada llega de noche', sesion:'Sesión abierta: está entrenando', despues:'Después: ya entrenó hoy', descanso:'Día sin entrenar: la semana ya está cumplida' }[MOM]);
  });
  $('.app').dataset.ah = 'espectro';
  // Ocupación: el chip de la sede abre el detalle
  $('#sedeChip').addEventListener('click', () => { renderOcc(); $('#occSheet').hidden = false; });
  $('#occX').addEventListener('click', () => { $('#occSheet').hidden = true; });
  $('#occSheet').addEventListener('click', e => { if (e.target.id === 'occSheet') $('#occSheet').hidden = true; });
  // ===== T41 (fila 6) · Tu evolución vuelve a Inicio (Juanjo, 4/12): la caja de antes del 29/11, arriba de Tu rutina hoy.
  // Con medición: primero el permiso (biometría, piso); con el sí, el dato contra la propia primera medición. Sin medición: la consulta con la nutricionista, cerrable y sin insistir.
  var EVO_IN = true, FIT_OK = false, fitOkNo = false;   // EVO_IN: en el panel, "Escondida" es lo del 29/11
  const IB_UF = () => IB[nIB - 1].f;
  function renderEvo(){
    if (!$('#fitBox')) return;
    $('#fitTrend').innerHTML = nIB ? fitTrendTxt() : '';
    $('#fitNov').textContent = FIT_NOV ? (nIB === 1 ? 'tu punto de partida' : 'medición nueva') : '';
    $('#fitBox').classList.toggle('nov', !!FIT_NOV);
    $('#fitOkSi').textContent = nIB === 1 ? 'Ver mi medición' : 'Ver mis mediciones';   // T41: la caja del permiso, sin frase (Juanjo, 4/12): el botón es el pedido; el aviso de privacidad va al confirmar
    $('#fitOkSi').setAttribute('aria-label', (nIB === 1 ? 'Ver mi medición InBody' : 'Ver mis ' + nIB + ' mediciones InBody') + ' acá. En la app solo las ves vos.');
    $('#fitPromoTxt').innerHTML = fitPedido ? '<strong>¡Pedida! ⚡</strong> Te escriben por WhatsApp para darte turno.' : 'Lo que la balanza no te cuenta, con la nutricionista.';
    $('#fitPromoGo').hidden = fitPedido; $('#fitPromoWhat').hidden = fitPedido; $('#fitPromoNo').setAttribute('aria-label', fitPedido ? 'Cerrar' : 'Ahora no');
  }
  $('#fitBox').addEventListener('click', () => { FIT_NOV = null; fitFrom = 'inicio'; renderFit(); go('fit'); avisosLater(); });
  $('#fitOkSi').addEventListener('click', () => { FIT_OK = true; renderEvo(); avisosLater(); toast('Listo. En la app solo las ves vos'); });
  $('#fitOkNo').addEventListener('click', () => { fitOkNo = true; avisosLater(); toast('Listo. No te lo volvemos a preguntar'); });
  $('#fitPromoNo').addEventListener('click', () => { fitPromoNo = true; avisosLater(); if (!fitPedido) toast('Listo. No vuelve a aparecer'); });
  $('#fitPromoWhat').addEventListener('click', () => { $('#fitSheet').hidden = false; });
  $('#fitPromoGo').addEventListener('click', () => { $('#fitSheet').hidden = false; });   // primero la hoja: qué incluye y que se paga aparte; el pedido sale de ahí
  // Paneles: Tu evolución en Inicio (sí · escondida) y el permiso (todavía no · dio el sí)
  $('#evoPick').addEventListener('click', e => { const b = e.target.closest('[data-evo]'); if (!b) return; EVO_IN = b.dataset.evo === '1'; $$('#evoPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); avisosLater(); });
  $('#fokPick').addEventListener('click', e => { const b = e.target.closest('[data-fok]'); if (!b) return; FIT_OK = b.dataset.fok === '1'; fitOkNo = false; $$('#fokPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); renderEvo(); avisosLater(); });
  // ===== T41 (fila 3) · La alta, en sus semanas 1 a 4, abre con "qué hago": Tu rutina hoy (con su profe) arriba de Tu ritmo. "Tu ritmo arriba" (v138) queda en el panel.
  // T44 · Pantalla de inicio: Llegada ✓ · Resumen · Dos cajas (v164). "Como la v155" y "Como la v154" salen del panel (quedan en git; INI_DOS = false sigue andando).
  function iniForma(f){ INI_FORMA = f; INI_DOS = true; INI_NUM = true; $('#inicio').dataset.ini = f; const k = { todos:'T', llegada:'L', resumen:'R', dos:'2' }[f]; $$('#iniNumPick .opt').forEach(x => x.setAttribute('aria-pressed', x.dataset.ininum === k)); renderForma(); renderMuralHome(); renderToday(); renderHoy(); avisosLater(); todosOrden(); }
  $('#iniNumPick').addEventListener('click', e => { const b = e.target.closest('[data-ininum]'); if (!b) return; iniForma({ T:'todos', L:'llegada', R:'resumen', 2:'dos' }[b.dataset.ininum] || 'todos'); });
  $('#comoColPick').addEventListener('click', e => { const b = e.target.closest('[data-cmcol]'); if (!b) return; COMO_COL = b.dataset.cmcol === '1'; $$('#comoColPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); renderComo(); });
  $('#medColPick').addEventListener('click', e => { const b = e.target.closest('[data-medcol]'); if (!b) return; MED_PAL = b.dataset.medcol; MED_UNO = MED_PAL === 'uno'; $$('.app').forEach(a => MED_PAL === 't42' ? a.setAttribute('data-med', 't42') : a.removeAttribute('data-med')); $$('#medColPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); renderComo(); if (curScr === 'comoHist') histRender(); });   // T43: marca · verde y violeta · uno solo
  $('#iniTresPick').addEventListener('click', e => { const b = e.target.closest('[data-initres]'); if (!b) return; INI_TRES = b.dataset.initres === '1'; $$('#iniTresPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); renderToday(); renderComo(); });   // T-R v166: la lista de la v165, para comparar
  $('#ciEsfPick').addEventListener('click', e => { const b = e.target.closest('[data-ciesf]'); if (!b) return; CI_ESF = b.dataset.ciesf === '1'; $$('#ciEsfPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); toast(CI_ESF ? 'La próxima sesión cierra con "¿Cómo estuvo?"' : 'El cierre sin la pregunta de esfuerzo'); });   // T-R v166 (D15)
  $('#musSemPick').addEventListener('click', e => { const b = e.target.closest('[data-mussem]'); if (!b) return; MUS_SEM = b.dataset.mussem === '1'; $$('#musSemPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); renderComo(); });   // T43: sin músculos = la v161
  $('#ultSesPick').addEventListener('click', e => { const b = e.target.closest('[data-ultses]'); if (!b) return; $$('#ultSesPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); ultDemo(b.dataset.ultses); });
  // T42 · panel: la última sesión registrada del escenario, en cinco formas (se guarda la original para volver)
  function ultDemo(k){
    const R = comoSes(), s = R[R.length - 1]; if (!s) { toast('Este escenario no tiene sesiones registradas'); return; }
    if (!s.orig) s.orig = JSON.parse(JSON.stringify(s.partes));
    const p = s.partes = JSON.parse(JSON.stringify(s.orig));
    if (k === 'incompleta') { p.car.min = Math.round(p.car.ind * 2 / 3); if (p.act.ind) p.act.hecha = false; else p.fue.hechas = Math.max(1, p.fue.ind - 3); }
    if (k === 'solo') { p.fue.decl = true; p.fue.declTodo = true; }
    if (k === 'pend' || k === 'conf') { p.car.min = 0; p.car.afuera = k === 'pend' ? 'pend' : 'si'; }
    renderComo(); if (curScr === 'comoHist') histRender();
  }

  var INI_ALTA = 'quehago';
  const altaQueHago = () => INI_ALTA === 'quehago' && INI_FORMA !== 'resumen' && INI_FORMA !== 'todos' && NUEVO != null && NUEVO >= 1 && NUEVO <= 4;   // T-R v169: en Resumen la alta abre con Tu ritmo
  $('#ialtaPick').addEventListener('click', e => { const b = e.target.closest('[data-ialta]'); if (!b) return; INI_ALTA = b.dataset.ialta; $$('#ialtaPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); avisosLater(); });
  // Avisos de contexto: como mucho 2 y solo cuando corresponden, en este orden
  function avisosLater(){ clearTimeout(avT); avT = setTimeout(renderAvisos, 0); }
  function renderAvisos(){
    const ref = $('#todayCard'); if (!ref) return;
    renderEvo();
    const vf = EVO_IN && nvVer('fit');
    $('#fitBox').hidden = !(vf && nIB > 0 && FIT_OK && !!FIT_NOV);
    $('#fitOk').hidden = !(vf && nIB > 0 && !FIT_OK && !fitOkNo);
    $('#fitPromo').hidden = !(vf && nIB === 0 && !fitPromoNo);
    { const fc = $('#formaCard'), nc = $('#nvCard'), top = nc && !nc.hidden && nc.nextElementSibling === fc ? nc : fc;
      if (altaQueHago()) { if (nvAlto() ? !(ref.compareDocumentPosition(fc) & Node.DOCUMENT_POSITION_FOLLOWING) : ref.nextElementSibling !== top) top.insertAdjacentElement('beforebegin', ref); }
      else { const mc = $('#mesCard'); if (mc.compareDocumentPosition(ref) & Node.DOCUMENT_POSITION_PRECEDING) mc.insertAdjacentElement('afterend', ref); }
      const ev = ['fitBox', 'fitOk', 'fitPromo'].map(i => $('#' + i)).find(e => !e.hidden);
      if (ev) { if (altaQueHago()) { if (ref.nextElementSibling !== ev) ref.insertAdjacentElement('afterend', ev); } else if (ref.previousElementSibling !== ev) ref.insertAdjacentElement('beforebegin', ev); } }   // Tu evolución: arriba de Tu rutina hoy (con la alta, debajo)
    const cands = [
      ['planAviso', PLAN_AV]
    ];
    let shown = 0, last = ref;
    cands.forEach(([id, ok]) => {
      const el = $('#' + id); if (!el) return;
      const vis = ok && shown < 2; el.hidden = !vis;
      if (vis) { shown++; if (last.nextElementSibling !== el) last.insertAdjacentElement('afterend', el); last = el; }
    });
    // T44 · Llegada: Tu ritmo, Tu rutina hoy, Tu evolución, avisos. Resumen: Tu ritmo, Última sesión, Esta semana, Tu evolución, Tu rutina hoy. En el DOM, para que el lector siga el mismo orden.
    if (INI_FORMA !== 'dos' && INI_FORMA !== 'todos' && !altaQueHago()) { let a = $('#formaCard'); (INI_FORMA === 'llegada' ? ['todayCard'].concat(nvAlto() ? ['nvCard'] : [], ['fitBox', 'fitOk', 'fitPromo', 'planAviso']) : (nvAlto() ? ['nvCard'] : []).concat(['resUlt', 'resSem', 'fitBox', 'fitOk', 'fitPromo', 'todayCard', 'planAviso'])).forEach(id => { const el = $('#' + id); if (el) { if (a.nextElementSibling !== el) a.insertAdjacentElement('afterend', el); a = el; } }); }
    nvUbicar();   // T-R v169: Tus primeras 8 semanas, a la primera vista hasta la revisión de la semana 4
    todosOrden();   // T46
    // T38: Inicio no muestra el puntaje de la pregunta del día (se filtra 'Preparación')
    const hr = $('#hoyRow'), ic = $('#iniChk'); if (hr && ic) { const sh = !hr.hidden && !!hr.textContent.trim() && !/Preparación/.test(hr.textContent); ic.hidden = !sh; if (sh) { const c = hr.cloneNode(true), x = c.querySelector('#prepRedo'); if (x) x.remove(); ic.innerHTML = c.innerHTML; } } // v57 · Inicio muestra el resultado del día, no la pregunta
  }
  muralRender(); renderMatches(); renderEvol(); renderCorr(); renderGente(); syncInt();
  renderOcc(); renderClases(); renderPlan(); renderNuevo(); renderFit(); renderForma(); renderHoy(); renderLanding();


//#bloque 318
  // ===== T11 · Primeras 8 semanas: un estado de la app, no otra app (tickets/T11-primeras-8-semanas.md, propuesta del 13/11) =====
  // Fuentes: fecha de alta (EVO members) + entries (un día de atraso) + base propia (meta, cómo se sintió, comentario y revisión del profe).
  // NUEVO = semana del programa (0 = día del alta … 8) o null fuera de la etapa. Lo que se esconde vuelve solo en su semana (revelado de a uno, registro 13/11).
  var NUEVO = null, NV_VOLVIO = false, NV_PREV = null, PR_MAS = false, VMN = { toca:0 }, NV_ARR = false;
  // T-R v169 (7/12): hasta la revisión de la semana 4 la caja "Tus primeras 8 semanas" va a la primera vista: en Llegada, debajo de Tu rutina hoy; en Resumen, debajo de Tu ritmo.
  // Desde la revisión (y en Dos cajas) vuelve a su lugar: arriba de Tu ritmo si hay algo que hacer o leer, y si no, arriba de Tu mes.
  function nvAlto(){ return NUEVO != null && NUEVO < 4 && INI_FORMA !== 'dos' && INI_FORMA !== 'todos'; }
  function nvUbicar(){ const c = $('#nvCard'); if (!c || INI_FORMA === 'todos') return;
    if (nvAlto()) { const a = INI_FORMA === 'resumen' ? $('#formaCard') : $('#todayCard'); if (a && a.nextElementSibling !== c) a.insertAdjacentElement('afterend', c); return; }
    const ref = NV_ARR ? $('#formaCard') : $('#mesCard'); if (ref && c.nextElementSibling !== ref) ref.insertAdjacentElement('beforebegin', c); }
  var NV_PROFE = 'Lucas', NV_COM = 'Vas muy bien con la sentadilla: bajás derecha y sin apuro. El jueves sumamos el remo.';
  function nvVer(k){ return NUEVO == null || ({ mes:4, fit:4, mas:4, bandas:4, sede:9, variantes:9 }[k] || 0) <= NUEVO; }
  function nvTiene(d){ return d === 0 ? hoyEntreno : entrenoDia.has(d); }
  function nvSemCount(a, b){ let n = 0; for (let d = a; d <= b; d++) if (nvTiene(d)) n++; return n; }   // entradas entre a y b días atrás
  function nvVino(){ return nvSemCount(0, NUEVO * 7) > 0; }
  function nvFecha(n){ const d = new Date(+ahora() + n * 864e5); return ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
  function nvRev(k){ return k === NUEVO ? 'mañana, ' + nvFecha(1) + ', 18 h' : nvFecha((k - NUEVO) * 7 + 1) + ', 18 h'; }   // el turno lo da Viva Gestión (simulado)
  // Disparadores (punto 7): día 7 sin primera visita → un mensaje · 14 → bandera · 7 ya viniendo → nada · 10 a 14 → un mensaje sin culpa + bandera · 28 → silencio · vuelve → "Volviste"
  function nvDisp(){
    if (NUEVO == null) return null;
    if (NV_VOLVIO) return 'volvio';
    if (!nvVino()) return NUEVO * 7 >= 14 ? 'sin14' : NUEVO * 7 >= 7 ? 'sin7' : 'alta';
    const a = AUS_N || 0; return a >= 28 ? 'silencio' : a >= 10 ? 'falta' : null;
  }
  function nvGoal(dv){   // el texto bajo Tu ritmo: en las primeras semanas, nunca "estás perdiendo ritmo"
    if (NUEVO == null) return null;
    if (!nvVino()) return 'Tu ritmo arranca con tu primera visita y sube rápido: tu primera semana completa ya es <strong>Firme</strong>.';
    if (dv < 0) return 'Sube rápido cuando venís y baja despacio cuando faltás.';
    return null;
  }
  // T-R v193 (ítem 14): el alta de la semana s del programa. Semana 1 = los 7 días desde el alta: en la semana 3, el alta fue hace 14 días (el miércoles 4/11).
  function nvAltaDa(){ const s = NUEVO; return s == null ? 9999 : s <= 0 ? 0 : s === 1 ? 3 : (s - 1) * 7; }
  function nvAltaW(){ const da = nvAltaDa(), L = letLun(); return da <= L ? 0 : Math.ceil((da - L) / 7); }   // semanas atrás de la semana del alta
  var NV_PREV0 = null;
  function nvAplicar(s){
    NV_PREV0 = null;
    if (s == null) { if (NUEVO != null) { NUEVO = null; NV_VOLVIO = false; PR_MAS = false; entrenoDia.clear(); NV_PREV.dias.forEach(d => entrenoDia.add(d)); META_SEM = NV_PREV.meta; PROFE.firmaDa = NV_PREV.firma; META_PROX = null;
      if (NV_PREV.rut) { rutinas.profe.dias = NV_PREV.rut.dias; rutinas.profe.nombre = NV_PREV.rut.nombre; rutinas.profe.next = Math.min(rutinas.profe.next, rutinas.profe.dias.length - 1); }
      if (NV_PREV.murk) { MURK = NV_PREV.murk; MUR = Object.assign(MURALES[MURK](), { cerrado:false }); muralNuevo = null; }
      NV_PREV0 = NV_PREV; NV_PREV = null; WK = semPreset(semKey); } }
    else {
      if (NUEVO == null) NV_PREV = { dias:[...entrenoDia], meta:META_SEM, firma:PROFE.firmaDa, murk:MURK, rut:{ dias:rutinas.profe.dias, nombre:rutinas.profe.nombre } };   // T-R v193: también la rutina y el mural, que vuelven al salir de la alta   // T-R v169: la firma del profe, dos días después del alta (a lo sumo la de siempre)
      NUEVO = s; NV_VOLVIO = false; META_SEM = 2; META_PROX = null; PROFE.firmaDa = Math.min(NV_PREV.firma, Math.max(1, s * 7 - 2)); sacados.length = 0; ausente = false; AUS_N = 0;
      // T-R v193 (ítems 2, 9 y 10): la alta ve solo lo suyo: su mural desde el alta, su rutina de 2 días (su meta, 2) y ninguna entrada anterior
      { const P0 = NV_PREV.rut; rutinas.profe.dias = P0.dias.slice(0, 2); rutinas.profe.nombre = 'Arranque · 2 días'; rutinas.profe.next = Math.min(rutinas.profe.next, 1); }
      MURK = 'nueva'; MUR = Object.assign(MURALES.nueva(), { alta:diaAtras(nvAltaDa()), sorp:[], cerrado:false }); muralNuevo = null;
      entrenoDia.clear(); for (let d = 1; d <= nvAltaDa(); d++) { const wd = ((todayWd - d) % 7 + 7) % 7; if ([1, 4].includes(wd) && !cerrado.has(d)) entrenoDia.add(d); }
    }
    if (s != null) { if (!('reg' in NV_PREV)) NV_PREV.reg = { on:REG_ON, sem:REG_SEM }; REG_ON = true; REG_SEM = regDeEntradas([...entrenoDia]); }   // T-R v193 (ítem 9): su registro, de sus visitas; el del escenario anterior no
    else if (NV_PREV0 && NV_PREV0.reg) { REG_ON = NV_PREV0.reg.on; REG_SEM = NV_PREV0.reg.sem; }
    nvRefresh(); if (typeof renderRoutines === 'function') { renderRoutines(); renderToday(); }
  }
  function nvVolvio(){ for (let d = 2; d <= 15; d++) if (entrenoDia.has(d)) { entrenoDia.delete(d); sacados.push(d); } entrenoDia.add(1); NV_VOLVIO = true; ausente = false; AUS_N = 0; nvRefresh(); }
  function nvRefresh(){
    if (NUEVO != null) { const m = semMetas(), off = (todayWd + 6) % 7; let c = hoyEntreno ? 1 : 0; for (let d = 1; d <= off; d++) if (entrenoDia.has(d)) c++;
      WK = { vis:c, act:Math.min(c, m.act), fue:Math.min(c, m.fue), car:Math.min(m.car, c * 20), reg:c > 0 }; }
    const db = $('#desafBox'); if (db) db.hidden = !nvVer('sede');   // La sede del mes, después de la semana 8
    renderForma(); renderMuralHome(); renderAvisos(); nvRender(); renderProg(); if (typeof renderEntHoy === 'function') renderEntHoy();
  }
  // T36 · el estado de la rutina en una frase (rutLinea, bloque 302 de entrenar.js). Antes de que ese bloque corra, nada.
  function nvRut(){ try { const R = rutEstado(), L = rutLinea(); return R.ia ? '' : R.e === 'firmada' ? 'Tu rutina: ' + L.t + '.' : L.t + '. ' + L.sub; } catch (_) { return ''; } }
  // La caja "Tus primeras 8 semanas": ocupa el lugar de Tu mes hasta la semana 4; después va arriba de Tu mes
  function nvRender(){
    let c = $('#nvCard'); if (!c) { c = document.createElement('div'); c.className = 'card'; c.id = 'nvCard'; c.style.gap = '10px'; $('#mesCard').insertAdjacentElement('beforebegin', c); }
    const dp = nvDisp(); c.hidden = NUEVO == null || dp === 'silencio'; if (c.hidden) return;
    if (INI_FORMA === 'todos') { llRender(c, dp); return; }   // T46: la caja de llegada de Inicio para todos
    const PA = (() => { try { return rutEstado().profe != null; } catch (_) { return true; } })();   // T38 (59): se nombra al profe solo si Viva lo asignó
    const s = NUEVO, P = 'tu profe <b>' + NV_PROFE + '</b>', rev = (s === 4 || s === 8) && PA;
    NV_ARR = !!dp || rev; nvUbicar();   // con algo que hacer o leer hoy, arriba de Tu ritmo (desde la revisión; antes, ver nvAlto)
    // T36 · la costura (2/12): el estado de la rutina, con el mismo texto que Hoy, la hoja de arranque y el final del onboarding (R5).
    // Nada que prometa a una persona: ni quién te recibe, ni que te espera, ni que sabe cuando llegás (fila 59 de T38).
    const RT = nvRut();
    const t = dp === 'alta' ? '<b>Te damos la bienvenida a Viva ⚡</b> ' + RT + ' Tu meta: <b>' + META_SEM + ' por semana</b>.'
      : dp === 'sin7' || dp === 'sin14' ? 'El día que te quede bien, arrancás. ' + RT
      : dp === 'falta' ? 'Cuando quieras volver, arrancás de nuevo. ' + RT
      : dp === 'volvio' ? '<b>Volviste ⚡</b> ' + RT
      : rev ? '<b>Tu revisión de la semana ' + s + '</b> con ' + P + ': ' + nvRev(s) + ', en tu sede. Tu resumen ya está armado.'
      : !PA ? RT
      : s === 6 ? 'Tus primeras 3 semanas: <b>' + nvSemCount(22, 42) + ' visitas</b>. Las últimas 3: <b>' + nvSemCount(0, 21) + '</b>. Tu próxima revisión: semana 8, ' + nvRev(8) + '.'
      : s < 4 ? 'Tu profe <b>' + NV_PROFE + '</b> te acompaña en tus primeras visitas. Tu revisión con él: <b>semana 4</b>, ' + nvRev(4) + '.'
      : 'Tu próxima revisión con ' + P + ': <b>semana 8</b>, ' + nvRev(8) + '.';
    c.innerHTML = '<div class="between"><span class="wktit"><span class="sig"><b>Tus</b> <i>primeras 8 semanas</i></span></span><span class="small muted">' + (s ? 'Semana ' + s + ' de 8' : 'Hoy arrancás') + '</span></div>' +
      '<span style="line-height:1.5">' + t + '</span>' + (rev && !dp ? '<button class="btn ghost sm" id="nvRevGo">Ver tu resumen</button>' : '');
  }
  // La revisión de las semanas 4 y 8 (reemplaza al premio "Tu punto de partida con tu profe"; registro 13/11)
  const nvSh = document.createElement('div'); nvSh.className = 'sheet'; nvSh.id = 'nvRevSheet'; nvSh.hidden = true; nvSh.setAttribute('role', 'dialog'); nvSh.setAttribute('aria-labelledby', 'nvRevT');
  nvSh.innerHTML = '<div class="sheetin" id="nvRevIn" style="gap:14px"></div>'; $('#demoSheet').insertAdjacentElement('beforebegin', nvSh);
  const NV_MIRA = { bien:'Tu movilidad: cómo te movés y qué conviene cuidar.', forma:'Tu rutina, y una medición InBody si la querés.', ver:'Tu primera medición InBody: tu punto de partida.', musc:'Tu primera medición InBody: tu punto de partida.', rend:'Una evaluación funcional pensada para tu deporte.' };
  function nvRevAbrir(){
    const k = NUEVO >= 8 ? 8 : 4, base = NUEVO * 7, W = []; for (let i = 1; i <= k; i++) W.push(nvSemCount(base - i * 7 + 1, base - (i - 1) * 7));
    const tot = W.reduce((a, b) => a + b, 0), pv = primerasVeces().length, fila = (l, n) => '<div class="between"><span>' + l + '</span><span><b>' + n + '</b> ' + (n === 1 ? 'visita' : 'visitas') + (n >= META_SEM ? ' ⚡' : '') + '</span></div>';
    const blk = (t, h) => '<div class="card" style="gap:8px"><span class="lbl">' + t + '</span>' + h + '</div>';
    $('#nvRevIn').innerHTML = '<div class="between"><h2 class="h2" id="nvRevT">Tu revisión de la semana ' + k + '</h2><button class="link lime" id="nvRevX" style="min-height:44px">Listo</button></div>' +
      '<span class="small muted" style="line-height:1.45">Con tu profe ' + NV_PROFE + ' · ' + nvRev(k) + ', en tu sede. La app arma este resumen y tu profe lo ve antes.</span>' +
      blk('Tus visitas · tu meta: ' + META_SEM + ' por semana', W.map((n, i) => fila('Semana ' + (i + 1), n)).join('')) +
      (k === 8 ? blk('Tu mes 1 y tu mes 2', '<span>Semanas 1 a 4: <b>' + W.slice(0, 4).reduce((a, b) => a + b, 0) + '</b> visitas · semanas 5 a 8: <b>' + W.slice(4).reduce((a, b) => a + b, 0) + '</b></span>') : '') +
      blk('Lo que hiciste', '<span style="line-height:1.5">' + tot + ' entrenamientos registrados · ' + pv + (pv === 1 ? ' primera vez' : ' primeras veces') + '.' + (CI_ESF ? ' Cómo te sentiste: casi siempre <b>Justa</b>; una vez <b>Al límite</b>.' : '') + '</span><span class="src">Ejemplo</span>') +
      blk('Qué miran juntos', '<span style="line-height:1.5">' + NV_MIRA[OBJ[0] || 'forma'] + (k === 4 ? ' Y tu profe te explica tu informe de Progreso: desde la revisión lo ves completo.' : '') + '</span>') +
      blk('Después, elegís tu meta', '<div class="opts" id="nvRevMeta" style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px">' + [2, 3, 4, 5, 6, 7].map(m => '<button class="opt" data-nvm="' + m + '" aria-pressed="' + (m === (META_PROX || META_SEM)) + '">' + m + '</button>').join('') + '</div><span class="small muted">Por semana. Rige desde el lunes ' + lunesProx() + '; bajarla también está bien.</span>') +
      (k === 8 ? '<span class="small" style="line-height:1.45">Tu próxima revisión, la de la semana 12, ya quedó agendada: ' + nvFecha(29) + ', 18 h.</span>' : '');
    nvSh.hidden = false;
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#nvRevGo')) { nvRevAbrir(); return; }
    if (e.target.closest('#nvRevX') || e.target === nvSh) { nvSh.hidden = true; return; }
    const b = e.target.closest('[data-nvm]'); if (b) { const m = +b.dataset.nvm; META_PROX = m === META_SEM ? null : m; nvRevAbrir(); renderForma(); toast(META_PROX ? 'Desde el lunes ' + lunesProx() + ', tu meta es ' + m + ' por semana' : 'Tu meta sigue en ' + META_SEM + ' por semana'); return; }
    if (e.target.closest('#vmnBtn')) { PR_MAS = !PR_MAS; if (PR_MAS) VMN.toca++; renderProg(); return; }
  });
  // Progreso: hasta la revisión de la semana 4, lo que hizo y su profe arriba; nada de bandas, "por debajo" ni ceros (punto 11)
  function expMas(){ const e = expProg(); return e === 'arranco' && PR_MAS && nvVer('mas') && !(typeof esMenor === 'function' && esMenor()) ? 'habitual' : e; }
  var NV_ANC = null;
  function nvProg(x){
    const pf = $('#prProfe'), bc = $('#bienCard'), mp = $('#prMapa'); if (!pf || !bc || !mp) return;
    if (!NV_ANC) { NV_ANC = [document.createComment('prProfe'), document.createComment('bienCard')]; pf.before(NV_ANC[0]); bc.before(NV_ANC[1]); }
    const ve = nvVer('bandas');
    mp.hidden = !ve; $('#prEq').hidden = !ve; if (!ve) { $('#prVol').hidden = true; mp.before(pf); mp.before(bc); bc.hidden = false; } else { NV_ANC[0].after(pf); NV_ANC[1].after(bc); }
    if (NUEVO != null) {
      $$('#pvList > div > .small').forEach(e => e.textContent = '');   // las fechas de la demo son anteriores al alta simulada: se omiten antes que mostrar algo que no pasó
      $('#prProfeF').textContent = '';
      $('#prProfeTxt').textContent = 'Tu profe ve lo que registrás y lo conversan en tu revisión.';
      $('#prProfeRev').innerHTML = NUEVO < 8 ? '<b>Tu revisión: semana ' + (NUEVO < 4 ? 4 : 8) + '</b><span>Con ' + NV_PROFE + ', en tu sede · ' + nvRev(NUEVO < 4 ? 4 : 8) + '.</span>' : '<b>Tu próxima revisión: semana 12</b><span>Con ' + NV_PROFE + ', ya agendada.</span>';
    }
    let vb = $('#vmnBtn'); if (!vb) { vb = document.createElement('button'); vb.className = 'link lime'; vb.id = 'vmnBtn'; vb.style.cssText = 'min-height:44px;align-self:center'; bc.parentElement.lastElementChild.insertAdjacentElement('beforebegin', vb); }
    const ar = expProg() === 'arranco' && !(typeof esMenor === 'function' && esMenor()) && nvVer('mas');
    vb.hidden = !ar; vb.textContent = PR_MAS ? 'Ver menos números' : 'Ver más números';
  }
  // Lo que ve el profe (punto 12): solo en el panel de demo
  function nvProfeTxt(){
    if (NUEVO == null) return 'Elegí una semana para ver lo que le llega al profe.';
    const dp = nvDisp(), s = NUEVO, L = [];
    if (dp === 'alta') L.push('Alta nueva asignada a vos: recibila en su primera visita y dejale la rutina cargada en 48 h.');
    else if (dp === 'sin7') L.push('Día 7 sin primera visita: el encargado la contacta. A vos no te llega nada todavía.');
    else if (dp === 'sin14') L.push('<b>Bandera:</b> 14 días desde el alta sin primera visita.');
    else if (dp === 'falta') L.push('<b>Bandera:</b> ' + AUS_N + ' días sin venir. A la socia le salió un mensaje sin culpa.');
    else if (dp === 'silencio') L.push('28 días sin venir: la app no le escribe más. Queda en la lista de gestión.');
    else if (dp === 'volvio') L.push('Aviso de entrada: volvió después de 14 días. Saludala como siempre, sin contar los días.');
    else if (AUS_N >= 7) L.push('7 días sin venir: nada. Es normal al arrancar.');
    else if (s <= 2) L.push('Aviso de entrada en cada visita de las dos primeras semanas: saludala y preguntale cómo le fue.');
    if (s === 3 && !dp) L.push('Pedido: una línea de comentario. La app te arma el dato: ' + nvSemCount(0, 21) + ' visitas y ' + primerasVeces().length + ' primeras veces.');
    if ((s === 4 || s === 8) && !dp) L.push('Revisión de la semana ' + s + ': resumen listo (visitas contra la meta, sesiones, cómo se sintió).');
    L.push('Avisos a la socia esta semana: ' + (s === 0 ? 'ninguno; la bienvenida está en la app.' : s <= 2 ? 'hasta 2 (la víspera del día que eligió y la pregunta del lunes).' : '1 (la pregunta del lunes).') + ' Nunca el fin de semana.');
    return L.join('<br>');
  }

//#bloque 326
  // ===== T31 · Estructura única (docs/conceptos/estructura-unica.md; decisiones 24/11, DIS D1 a D5) =====
  // Tres niveles: las cuatro secciones llevan título + círculo de Tu cuenta, y la barra con el círculo de acción en el centro;
  // lo que se abre desde ellas, flecha y título; la sesión, pantalla completa. Un solo arranque: la hoja de arranque.
  // El círculo sale de la rutina firmada y de las sesiones, nunca de la entrada (el molinete llega de noche).
  var EST = 'unica', CTA_AV = 'av', AV_K = 'jj', ANI = 'sesion', SIN_RUT = false, ARR = null, T31_OK = false;   // T31_OK: renderAcc corre antes de este bloque al arrancar
  // Set provisorio de avatares neón (lo define el brainstorming de Social): [color, trazo]
  const AVS = {
    rayo:['#ffe94a', 'M13 2 4 14h7l-1 8 9-12h-7z'],
    estrella:['#07b0f2', 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6l-5.4 2.9 1.2-6-4.5-4.2 6.1-.7z'],
    onda:['#f400a0', 'M2 13c2-3.5 4.5-3.5 6.5 0s4.5 3.5 6.5 0 4.5-3.5 6.5 0'],
    montana:['#07b0f2', 'M2.5 19l6.5-11 4 6.5 2.5-3.5 6 8z'],
    llama:['#ff8a3d', 'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2.5-5 .5 2 1.5 2.5 2.5 2.5C12 8 11 6 12 3z'],
    hoja:['#8cff6a', 'M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l8-8'],
    luna:['#ffe94a', 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
    corona:['#f400a0', 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z'],
    // T39 (Juanjo, 3/12): insignia con sus iniciales. Dos J de tubo de neón (cian y magenta), halo de su color y centro blanco
    jj:['#07b0f2', '', 'JJ']
  };
  const AV_JJ = (() => { const J1 = 'M7 4h6M11 4v9.5a3.5 3.5 0 0 1-7 0', J2 = 'M14 7h6M18 7v9.5a3.5 3.5 0 0 1-7 0';
    const tubo = (d, c) => '<path d="' + d + '" stroke="' + c + '" stroke-width="3.4" opacity=".35" filter="url(#avJJh)"/><path d="' + d + '" stroke="' + c + '" stroke-width="2.1"/><path d="' + d + '" stroke="#fff" stroke-width=".7" opacity=".85"/>';
    return '<defs><filter id="avJJh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".9"/></filter></defs>' + tubo(J2, '#f400a0') + tubo(J1, '#07b0f2'); })();
  const AV_ORD = Object.keys(AVS);
  const ICO_SEG2 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 6.5 5.5 5.5-5.5 5.5M12.5 6.5l5.5 5.5-5.5 5.5"/></svg>';   // T35: Seguir en el dock
  const ICO_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function estUni(){ return EST !== 'v122'; }
  function avSvg(k, s){ const a = AVS[k]; if (k === 'jj') return '<svg class="avjj" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + AV_JJ + '</svg>';
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + a[0] + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + a[1] + '"/></svg>'; }
  // ---- Encabezado de sección: título a la izquierda, Tu cuenta a la derecha (nivel 1: Inicio, Entrenar ×3 pestañas, Club, Social I)
  const SECC = ['inicio', 'hoy', 'rutinas', 'progreso', 'beneficios'];
  // T35: sedes (abre la hoja de ocupación que ya existe) y mensajes de Viva (solo dibujo para el dueño: no se toca, no abre nada).
  // Ocultos salvo con data-enc="iconos" (css/layout.css).
  const ENC_HTML = '<span class="encic"><button class="encb" type="button" data-encsede aria-label="Sedes y gente por hora"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.5s-7-6.2-7-11.8a7 7 0 0 1 14 0c0 5.6-7 11.8-7 11.8z"/><circle cx="12" cy="9.7" r="2.6"/></svg></button><span class="encb encmsj" role="img" aria-label="Mensajes de Viva: solo dibujo para mostrar al dueño"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.8 7 8.2 6 8.2-6"/></svg></span></span>';
  const CTA_HTML = ENC_HTML + '<button class="cuentac" data-go="plan" type="button"></button>';
  function cuentaPoner(){
    if (!T31_OK) return;
    SECC.forEach(id => {
      const sec = $('#' + id); if (!sec || sec.querySelector('.cuentac')) return;
      if (id === 'inicio') { $('.inihead').insertAdjacentHTML('beforeend', CTA_HTML); return; }
      const h = sec.querySelector('.body > .h1'); if (!h) return;
      const w = document.createElement('div'); w.className = 'sechead'; h.parentNode.insertBefore(w, h); w.appendChild(h); w.insertAdjacentHTML('beforeend', CTA_HTML);
    });
    const sb = $('#socialI .shbar'); if (sb && !sb.querySelector('.cuentac')) sb.insertAdjacentHTML('beforeend', CTA_HTML);
    cuentaRender();
  }
  // El punto: plan que vence en 5 días o saldo pendiente (PLAN_AV, de EVO vía Viva Gestión; simulado). "Falta un permiso": sin caso en la maqueta.
  function cuentaRender(){
    if (!T31_OK) return;
    const av = CTA_AV === 'av', p = !!PLAN_AV, c = AVS[AV_K][0];
    $$('.cuentac').forEach(b => {
      b.innerHTML = av ? avSvg(AV_K, 30) : '<span>' + socIni() + '</span>'; b.classList.toggle('jj', av && AV_K === 'jj');
      b.classList.toggle('av', av); b.style.setProperty('--avc', av ? c : 'var(--line2)'); b.classList.toggle('dot', p);
      b.setAttribute('aria-label', 'Tu cuenta: plan, datos y permisos' + (p ? '. Hay algo para mirar' : ''));
    });
    const pk = $('#avPick');
    if (pk) pk.innerHTML = AV_ORD.map(k => '<button class="avopt" type="button" data-av="' + k + '" style="--avc:' + AVS[k][0] + '" aria-pressed="' + (av && k === AV_K) + '" aria-label="' + (k === 'jj' ? 'Tu insignia JJ' : 'Avatar ' + k) + '">' + avSvg(k, k === 'jj' ? 30 : 24) + '</button>').join('') +
      '<button class="avopt" type="button" data-av="ini" aria-pressed="' + !av + '" aria-label="Tu inicial"><span>' + socIni() + '</span></button>';
    $$('#ctaPick [data-cta]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cta === CTA_AV));
  }
  $('#avPick').addEventListener('click', e => {
    const b = e.target.closest('[data-av]'); if (!b) return;
    if (b.dataset.av === 'ini') CTA_AV = 'ini'; else { CTA_AV = 'av'; AV_K = b.dataset.av; }
    cuentaRender(); toast(CTA_AV === 'ini' ? 'Listo: se ve tu inicial' : 'Listo: ese es tu avatar');
  });
  // ---- El círculo de la barra: cinco estados, de la rutina y las sesiones
  function circEstado(){
    let sin = SIN_RUT; try { sin = rutEstado().e === 'nada'; } catch (_) {}   // T39: el estado único de la rutina (Juanjo, el defecto, no tiene rutina y SIN_RUT es falso)
    if (pausa || sin) return 'off';
    if (MOM === 'sesion') return 'curso';
    if (MOM === 'despues' || sesHecha) return 'hecha';
    if (MOM === 'descanso') return 'nada';
    return 'toca';   // "Antes de ir" y "En la sala" son el mismo estado: la app no lee la entrada
  }
  function circRender(){
    const na = $('#navAcc'); if (!na || !T31_OK) return;
    const uni = estUni(); na.hidden = !uni; $('.app').dataset.est = EST;
    if (uni) {
      const e = circEstado(), ring = e === 'toca' || e === 'curso';
      const spin = ring && (ANI === 'siempre' || (ANI === 'sesion' && e === 'curso'));
      const hs = e === 'toca' && ANI !== 'quieto', cd = $('.app').dataset.dpal === 'd' && $('.app').dataset.barra === 'dock';   // T-R v163: Como Desafíos, la pieza .circesp
      na.className = 'navacc' + (ring ? ' ring' : '') + (spin ? ' spin' : '') + (hs ? ' hspin' : '') + (cd ? ' circesp' + (spin || hs ? '' : ' cequieto') : ''); na.dataset.ce = e;   // v125: con hoy toca, el halo del espectro gira y el anillo queda quieto
      na.querySelector('.nai').innerHTML = (e === 'curso' ? ($('.app').dataset.barra === 'dock' ? ICO_SEG2 : ICO_SES) : e === 'hecha' ? ICO_OK : ICO_PLAY) + '<i class="nvx" aria-hidden="true"></i>';
      na.querySelector('.nal').textContent = e === 'curso' ? 'Seguir' : e === 'hecha' ? 'Listo' : 'Comenzar';
      na.setAttribute('aria-label', { toca:'Comenzar: tu sesión de hoy', curso:'Seguir con tu sesión', hecha:'Listo: lo que hiciste hoy', nada:'Comenzar: tu semana ya está cumplida', off:'Comenzar: todavía no hay rutina para hoy' }[e]);
      na.removeAttribute('aria-current');
      $$('#cePick [data-ce]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ce === e));
    }
    cuentaPoner();
  }
  function circGo(){
    if (circEstado() === 'curso') { if (curScr !== 'hoy') go('hoy'); if (!SALA) salaDemo(); renderSala(); cajaAbrir(); return; }   // Seguir: vuelve a la sesión, sin hoja
    arrAbrir({});
  }
  // ---- La hoja de arranque: el día y cómo cambiarlo, la duración, Tu cuerpo hoy si falta, y el botón que comienza
  function arrAbrir(o){
    const rid = o.rid || actual;
    ARR = { rid:rid, dia:o.dia != null ? o.dia : rutinas[rid].next, ex:o.ex != null ? o.ex : null, por:o.por || null };
    if (ULT_AB === 'arr') ULT_AB = false;
    arrRender(); $('#arrSheet').hidden = false;
  }
  function arrCerrar(){ $('#arrSheet').hidden = true; ARR = null; }
  function arrRefresh(){ if (ARR && !$('#arrSheet').hidden) arrRender(); }
  function arrRender(){
    const e = circEstado(), R = rutinas[ARR.rid], d = R.dias[ARR.dia], X = '';
    let h;
    if (e === 'off') h = '<span class="h2" id="arrT">Todavía no hay sesión para comenzar</span><span class="muted arrtx">' +
      (pausa ? 'Tu plan está en pausa. Cuando vuelvas, tu rutina te espera acá.' : rutLinea(ARR.rid).t + '. ' + rutLinea(ARR.rid).sub) + '</span>' +
      (pausa ? '<button class="btn sm" data-go="plan" data-arrx type="button">Ver tu cuenta</button>' : '') + X;
    else if (e === 'hecha') h = '<span class="h2" id="arrT">Hoy ya entrenaste</span><span class="muted arrtx">' + d.n + '. Lo que registraste está en Progreso.</span>' +
      '<button class="btn sm" data-arrprog type="button">Ver en Progreso</button>' + X;
    else {
      // T51 · etapa 2: una sola hoja, igual desde cualquier pestaña. El día en una línea con "Cambiar"; la duración solo si el profe marcó la versión corta
      const sv = [actual, R.next, CORTO]; actual = ARR.rid; R.next = ARR.dia; CORTO = false;
      const P = salaPlan(), tot = planMin(P), hayCorta = P.fue.some(f => f.corta); actual = sv[0]; R.next = sv[1]; CORTO = sv[2];
      if (!hayCorta) CORTO = false;
      const sinRut = rutEstado().e === 'nada';
      const ex = ARR.ex != null && P.fue[ARR.ex] ? P.fue[ARR.ex].n : ''; ARR.exN = ex;
      const sw = (id, txt, on) => '<button class="arrsw" type="button" role="switch" aria-checked="' + on + '" data-arrsw="' + id + '"><span>' + txt + '</span><i aria-hidden="true"></i></button>';
      if (sinRut) h = '<span class="h2" id="arrT">Todavía no tenés rutina</span>' + hoySinRut() + '<button class="btn ghost sm" data-arrx type="button">Ahora no</button>';
      else h = '<div class="arrdia"><span class="h2" id="arrT">' + d.n + '</span>' + (R.dias.length > 1 ? '<button class="link lime" type="button" data-arrcamb aria-expanded="' + !!ARR.camb + '">Cambiar</button>' : '') + '</div>' +
        '<span class="small muted">' + P.fue.length + ' ejercicios · ' + tot + ' min, estimada</span>' +
        (ARR.camb && R.dias.length > 1 ? '<div class="arrdias" role="group" aria-label="Elegí el día">' + R.dias.map((x, i) => '<button class="hday' + (i === ARR.dia ? ' cur' : '') + '" type="button" data-arrdia="' + i + '" aria-pressed="' + (i === ARR.dia) + '" aria-label="' + x.n + '">' + diaChip(x) + '</button>').join('') + '</div>' : '') +
        (hayCorta ? '<div class="opts g2 arrdur"><button class="opt" type="button" data-arrcorto="0" aria-pressed="' + !CORTO + '">Completa · ~' + tot + ' min</button><button class="opt" type="button" data-arrcorto="1" aria-pressed="' + CORTO + '">Corta</button></div>' : '') +
        (ex ? '<span class="arrdesde">Empezás por ' + ex + '</span>' : '') +
        molHtml() + salaAhoraHtml() +
        '<div class="arrsws">' + sw('voz', 'Que la app me hable', !!VOZ) + sw('aviso', 'Avisarme cuando termina el descanso', AVISO_DESC) + '</div>' +
        '<button class="accbtn go arrgo" type="button" data-arrgo>' + ICO_PLAY.replace('<svg ', '<svg width="20" height="20" ') + '<span>Comenzar</span></button>';
    }
    h = '<button class="arrcruz" type="button" data-arrx aria-label="Cerrar">✕</button>' + h;
    $('#arrIn').innerHTML = h;
  }
  function arrComenzar(){
    const A = ARR; arrCerrar();
    actual = A.rid; rutinas[actual].next = A.dia; HR = -1;
    renderToday(); renderRoutines();
    if (curScr !== 'hoy') go('hoy');
    salaStart();
    if (A.ex != null && SALA && A.por === 'fila') { const x = SALA.P.fue.findIndex(f => f.n === A.exN); if (x > 0) { salaAdelante(x, 'empezar'); renderSala(); renderEntHoy(); } }   // T-R v183: reordena; la activación va igual
    else if (A.ex != null && SALA) { SALA.step = Math.max(0, steps().indexOf('f' + A.ex)); SALA.saludo = false; renderSala(); }   // la guía del socio nuevo ("Empezar acá"): sin tocar, al buzón de DIS · Socio nuevo
  }
  $('#arrSheet').addEventListener('click', e => {
    if (e.target.id === 'arrSheet' || e.target.closest('[data-arrx]')) { arrCerrar(); return; }
    if (e.target.closest('[data-ult]')) { ULT_AB = ULT_AB === 'arr' ? false : 'arr'; arrRender(); return; }
    const ml = e.target.closest('[data-mol]'); if (ml) { molClick(ml.dataset.mol); return; }
    if (e.target.closest('[data-arrcamb]')) { ARR.camb = !ARR.camb; arrRender(); return; }
    const sw = e.target.closest('[data-arrsw]'); if (sw) { if (sw.dataset.arrsw === 'voz') { vozCambiar(!VOZ); PREF.voz = VOZ; } else { AVISO_DESC = !AVISO_DESC; PREF.aviso = AVISO_DESC; } prefGuardar(); arrRender(); return; }
    const dd = e.target.closest('[data-arrdia]'); if (dd) { ARR.dia = +dd.dataset.arrdia; ARR.ex = null; arrRender(); return; }
    const c = e.target.closest('[data-arrcorto]'); if (c) { CORTO = c.dataset.arrcorto === '1'; renderEntHoy(); renderToday(); arrRender(); return; }
    if (e.target.closest('[data-arrprog]')) { arrCerrar(); go('progreso'); return; }
    if (e.target.closest('[data-arrgo]')) { arrComenzar(); return; }
    if (typeof chkClick === 'function' && chkClick(e)) arrRefresh();
  });
  $('.app').dataset.est = EST; T31_OK = true; renderAcc();

//#bloque 325
  // ===== T46 · tanda 1 · Inicio para todos (conceptos/inicio-para-todos.md, cerrado el 8/12; decisiones.md del 7 y 8/12) =====
  // Tu ritmo arriba, igual para todos · en la alta, la caja de llegada · TU MES · TU SEMANA. Regla transversal: nada tácito (producto § 1).
  // El Inicio anterior (v169) queda en el panel ('llegada'); Resumen y Dos cajas salieron del panel (su código sigue). Solo function y var acá: los llaman bloques anteriores.
  function TODOS(){ return INI_FORMA === 'todos'; }
  function fmtDM(d){ return d.getDate() + '/' + (d.getMonth() + 1); }
  // Qué día toca y de qué trata: la misma cuenta que Tu rutina hoy (datos.js, renderToday), para que ningún lugar diga otra cosa
  function diaTxt(d, hoy){
    const nEx = d.ex.length; let n = nEx, min = 8 + nEx * 8 + 12, z = [];
    try { if (hoy && typeof salaPlan === 'function') { const SP = salaPlan(); n = SP.fue.length; min = planMin(SP); } } catch (_) {}
    try { z = zonasDia(d); } catch (_) {}
    return { n:n, min:min, z:z };
  }
  function tsDias(){   // la rutina vigente: qué día toca, cuál hizo hoy y cuáles hizo esta semana
    const r = rutinas[actual], len = r.dias.length, des = MOM === 'despues', toca = des && !sesHecha ? (r.next + 1) % len : r.next;
    const hoyI = des ? (sesHecha ? (toca - 1 + len) % len : r.next) : -1, hechos = diasHechos(r);   // T-R v193 (ítem 6): del registro, no del orden de los días
    return { r:r, len:len, toca:toca, hoyI:hoyI, hechos:hechos };
  }
  // ---- TU MES: el mes calendario, el mismo del Mes cumplido (la semana es del mes en que cae su jueves) ----
  function tmSemanas(){
    const L = letLun(), th = w => diaAtras(L + 7 * w - 3), M = th(0).getMonth(), nv = NUEVO != null, S = letSemanas(), out = [];
    for (let w = 5; w >= -2; w--) {
      if ((nv && w > nvAltaW()) || th(w).getMonth() !== M) continue;   // T-R v193: la semana del alta, la de su día
      const s = S.find(x => x.w === w);
      out.push({ w:w, mon:diaAtras(L + 7 * w), dom:diaAtras(L + 7 * w - 6), e:s ? s.e : 0, pz:!!s && w > 0 && s.d < 4, fut:w < 0, hoy:w === 0 });
    }
    return { S:out.slice(0, 5), M:M };
  }
  function tmPer(s, M){ const a = s.mon, b = s.dom; if (a.getMonth() === b.getMonth()) return a.getDate() + '–' + b.getDate(); return a.getMonth() !== M ? fmtDM(a) + '–' + b.getDate() : a.getDate() + '–' + fmtDM(b); }
  function tmRender(){
    let c = $('#tmCard'); if (!c) { c = document.createElement('div'); c.className = 'card tmcard'; c.id = 'tmCard'; c.hidden = true; $('#mesCard').insertAdjacentElement('afterend', c); }
    c.hidden = !TODOS(); if (c.hidden) return;
    const T = tmSemanas(), S = T.S, nS = S.length, nv = NUEVO != null, m = META_SEM, mes = meses[T.M], ci = letEstado().ci;
    const col = eqFlow ? 'var(--txt)' : eqCol, gc = ' style="grid-template-columns:repeat(' + nS + ',minmax(0,1fr))"';
    const cumpl = !!MUR && nvVer('mes') && mesSemanas().length >= 3;   // "Mes cumplido ✓" solo al cumplirse (nunca un "1 de 3" a fin de mes, 13/11)
    const cif = s => s.pz ? 'Pausa' : s.fut ? '' : nv && s.w === nvAltaW() && s.e < m ? (s.e ? s.e + (s.e === 1 ? ' visita' : ' visitas') : '')
      : s.hoy && !s.e ? (letLun() === 0 ? 'arranca hoy' : '') : !s.e ? '' : nv && s.w === nvAltaW() ? s.e + ' visitas ✓' : s.e + ' de ' + m + (s.e > m ? RAYO_MAS : s.e === m ? ' ✓' : '');
    const sub = nv ? Cap(mes) + ', desde tu alta · meta: ' + m + ' por semana' : 'Visitas de ' + mes + ' · meta: ' + m + ' por semana';
    const svg = eqMesSvg(S.map(() => true), { p:'tm', est:EQ_EST, col:eqCol, flow:eqFlow, N:nS,   /* T-R v193 (ítem 13): su propio degradé; el de la tira oculta no se pinta */ bd:[.37, .55, .77, .8][ci], fl:.14, sub:S.map(s => ({ m:m, e:s.e, liso:s.pz || (!s.fut && !s.hoy && !s.e) })) });
    c.innerHTML = '<div class="tmh"><span class="wktit"><span class="sig"><b>Tu</b> <i>mes</i></span>' + (cumpl ? '<span class="tmok">Mes cumplido ✓</span><span class="tmcart" aria-hidden="true">' + piezaSvg({ tipo:'mes', m:T.M, y:new Date().getFullYear(), t:ci, id:'tm' }, false) + '</span>' : '') + '</span><button class="link lime vdet" data-vd="mes" aria-label="Ver el detalle de Tu mes">Ver detalle ›</button></div>' +
      '<span class="tmsub">' + sub + '</span>' +
      '<button class="tmhit" data-vd="mes" aria-label="' + Cap(mes) + ', meta de ' + m + ' visitas por semana: ' + S.map(s => 'semana del ' + tmPer(s, T.M) + ', ' + (s.pz ? 'en pausa' : s.fut ? 'todavía no llegó' : s.e ? s.e + ' de ' + m : 'sin visitas')).join('; ') + '. Ver el detalle.">' +
      '<span class="rtrow rtf"' + gc + ' aria-hidden="true">' + S.map(s => '<span class="' + (s.hoy ? 'hoy' : s.fut ? 'fut' : '') + '">' + tmPer(s, T.M) + '</span>').join('') + '</span>' + svg +
      '<span class="rtrow rtn"' + gc + ' aria-hidden="true">' + S.map(s => '<span' + (s.e >= m && !s.pz ? ' style="color:' + col + '"' : '') + '>' + cif(s) + '</span>').join('') + '</span></button>';
  }
  // ---- TU SEMANA: contra la rutina firmada, sin contador ----
  function tsRender(){
    let c = $('#tsCard'); if (!c) { c = document.createElement('div'); c.className = 'card tscard'; c.id = 'tsCard'; c.hidden = true; $('#tmCard').insertAdjacentElement('afterend', c); }
    c.hidden = !TODOS() || (NUEVO != null && NUEVO < 5); if (c.hidden) return;   // en la alta, desde la revisión de la semana 4 (8/12)
    let R = null; try { R = rutEstado(); } catch (_) {}
    const L = letLun(), lun = diaAtras(L), dom = diaAtras(L - 6), rango = lun.getMonth() === dom.getMonth() ? lun.getDate() + ' al ' + fmtDM(dom) : fmtDM(lun) + ' al ' + fmtDM(dom);
    const prof = R && R.profe, nada = !R || (R.e === 'nada' && !R.ia);
    // T-R v191 (13/12, curado): el período al lado del título; la firma sale (vive en Rutinas); queda una línea solo si la rutina no es de un profe
    const head = sub => '<div class="tsh"><span class="wktit"><span class="sig"><b>Tu</b> <i>semana</i></span></span><span class="tsper">' + rango + '</span><button class="link lime vdet" data-vd="sem" aria-label="Ver el detalle de Tu semana, del ' + rango + '">Ver detalle ›</button></div>' + (sub ? '<span class="tssub">' + sub + '</span>' : '');
    if (nada) { c.innerHTML = head(prof ? 'Tu profe: ' + prof : 'Sin rutina todavía') + '<span class="small muted" style="line-height:1.4">' + (prof ? 'Cuando ' + prof + ' te firme la rutina, acá vas a ver qué días hiciste y cuál te toca.' : 'Hoy podés pedirle a un profe en la sala que te muestre por dónde empezar.') + '</span>'; return; }
    const D = tsDias(), toca = D.r.dias[D.toca], tt = diaTxt(toca, D.toca === D.r.next && MOM !== 'despues'), hecho = D.hoyI >= 0 ? D.r.dias[D.hoyI] : null;
    const sub = R.ia ? 'Rutina generada con IA' : R.e === 'base' ? 'Rutina de arranque de Viva' : R.e === 'propia' ? 'Armada por vos' : '';
    const nom = i => typeof diaEtq === 'function' ? diaEtq(D.r, i) : D.r.dias[i].n, meta = tt.n + (tt.n === 1 ? ' ejercicio' : ' ejercicios') + ' · ~' + tt.min + ' min';
    // un renglón por día, en el orden de la rutina: hecho (✓ magenta), hoy (en negrita, con su línea de datos) y lo que falta (en gris, sin rótulo)
    const fila = (d, i) => { const hoyH = i === D.hoyI, st = hoyH || D.hechos.has(i) ? 'hecho' : i === D.toca ? (hecho ? 'prox' : 'hoy') : '';
      const rot = hoyH ? 'Hoy ✓' : st === 'hecho' ? 'Hecho' : st === 'hoy' ? 'Hoy' : st === 'prox' ? 'La próxima' : '';
      const lee = nom(i) + (hoyH ? ', hecho hoy' : st === 'hecho' ? ', hecho esta semana' : st === 'hoy' ? ', te toca hoy: ' + meta : st === 'prox' ? ', la próxima' : ', todavía no');
      return '<li class="tsd ' + st + '" aria-label="' + lee + '"><i class="tsm" aria-hidden="true">' + (st === 'hecho' ? '✓' : '') + '</i><span class="tsn">' + nom(i) + (st === 'hoy' ? '<small>' + meta + '</small>' : '') + '</span><span class="tsr" aria-hidden="true">' + rot + '</span></li>'; };
    c.innerHTML = head(sub) + '<ol class="tslist" aria-label="Los días de tu rutina">' + D.r.dias.map(fila).join('') + '</ol>';
  }
  // ---- La caja de llegada, en la alta (semanas 1 a 8) ----
  function llRender(c, dp){
    const s = NUEVO; let R = null; try { R = rutEstado(); } catch (_) {}
    const PA = !!(R && R.profe != null), prof = PA ? NV_PROFE : null, k = s <= 4 ? 4 : 8, rev = s === 4 || s === 8;
    const row = (lbl, cara, txt, apilada) => '<div class="llrow' + (apilada ? ' llap' : '') + '"><span class="lbl">' + lbl + '</span>' + (cara ? '<span class="llpf">' + caraHtml(cara) + '<span>' + txt + '</span></span>' : '<span class="llpf"><span>' + txt + '</span></span>') + '</div>';   // apilada: el rótulo arriba y la cara con el texto abajo (en Archivo no entran en un renglón)
    let h = '<div class="llhead"><span class="wktit"><span class="sig"><b>Tus</b> <i>primeras 8 semanas</i></span></span><span class="small muted">' + (s ? 'Semana ' + s + ' de 8' : 'Hoy arrancás') + '</span></div>';
    if (s <= 4) {
      const sinRut = !R || (R.e === 'nada' && !R.ia);
      if (sinRut) h += row('HOY', null, nvRut() || 'Hoy podés pedirle a un profe en la sala que te muestre por dónde empezar.');
      else { const D = tsDias(), d = D.r.dias[D.toca], tt = diaTxt(d, D.toca === D.r.next && MOM !== 'despues');
        h += row('HOY', R.e === 'firmada' && !R.ia ? R.firmo : null, R.e === 'firmada' && !R.ia ? 'Te la armó <b>' + R.firmo + '</b>' : 'Rutina de arranque de Viva') +
          '<span class="llz"><b>' + (typeof diaEtq === 'function' ? diaEtq(D.r, D.toca) : d.n) + '</b> · ' + tt.n + (tt.n === 1 ? ' ejercicio' : ' ejercicios') + ' · ~' + tt.min + ' min</span>'; }   // T-R v193 (ítem 10): el nombre del día, el de Hoy y Rutinas
    } else {
      const cum = semCerradas(26).filter(x => x.cu).length, v = nvSemCount(0, nvAltaDa());   // T-R v193: la misma cuenta que Tu mural y Progreso
      h += row('DESDE TU ALTA · ' + fmtDM(diaAtras(nvAltaDa())), null, '<b>' + v + (v === 1 ? ' visita' : ' visitas') + '</b> · ' + cum + (cum === 1 ? ' semana cumplida' : ' semanas cumplidas'));
    }
    const aviso = dp === 'volvio' ? 'Volviste ⚡' : s === 1 && nvVino() ? 'Welcome to the club ⚡ Tu primera visita ya prendió la T.' : '';
    h += '<hr class="llsep">' + (aviso ? '<div class="llav">' + aviso + '</div>' : row('TU REVISIÓN · SEMANA ' + k, prof, 'Con <b>' + (prof || 'un profe de Viva') + '</b> · ' + nvRev(k), true) +
      '<span class="llz">' + (k === 4 ? 'Miran juntos tus primeras 4 semanas y elegís tu meta.' : 'Miran juntos tus 8 semanas y la rutina que sigue.') + '</span>' + (rev && PA ? '<button class="link lime llgo" id="nvRevGo">Ver tu resumen ›</button>' : ''));
    c.innerHTML = h; todosOrden();
  }
  // ---- El orden, en el DOM y en pantalla: Tu ritmo · llegada (alta) · TU MES · TU SEMANA · avisos ----
  function todosOrden(){
    if (!TODOS()) { ['tmCard', 'tsCard'].forEach(id => { const e = $('#' + id); if (e) e.hidden = true; }); return; }
    tmRender(); tsRender();
    const seq = ['formaCard', NUEVO != null ? 'nvCard' : null, 'tmCard', 'tsCard', 'fitBox', 'fitOk', 'fitPromo', 'planAviso', 'nextCls'].filter(Boolean);
    let a = $('#formaCard'); if (!a) return;
    seq.slice(1).forEach(id => { const el = $('#' + id); if (el) { if (a.nextElementSibling !== el) a.insertAdjacentElement('afterend', el); a = el; } });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#inicio [data-vd]'); if (!b) return;
    if (b.dataset.vd === 'mes') irMural(); else if (b.dataset.vd === 'sem') openSemana();   // el detalle nuevo de TU SEMANA y de TU MES es de la tanda 2 y 3; mientras, los de la v169
  });

//#bloque 327
  // ===== T46 · tanda 2 · el detalle de TU SEMANA ("Ver detalle ›"): selector · Día por día · los cuadros · Músculos entrenados · Tus sesiones =====
  // Todo sale del registro (comoSes) y de las entradas (nvTiene); las series por zona, de Progreso (seriesZona: 1 el principal, ½ el secundario). Solo function acá (ver bloque 325).
  function sdW(){ const e = $('#semana'); return e ? (+e.dataset.w || 0) : 0; }
  function sdKg(n){ return Math.round(n).toLocaleString('es-AR'); }
  function sdS(n){ return (Math.round(n * 2) / 2).toString().replace('.', ','); }
  function sdHace(da){ return da === 0 ? 'hoy' : da === 1 ? 'ayer' : 'hace ' + da + ' días'; }
  function sdRango(monDa){ const a = diaAtras(monDa), b = diaAtras(monDa - 6); return a.getMonth() === b.getMonth() ? a.getDate() + ' al ' + fmtDM(b) : fmtDM(a) + ' al ' + fmtDM(b); }
  function sdMin(s){ if (s.modo === 'solo' || !s.partes) return 0; const n = s.ej.reduce((a, e) => a + e.series.length, 0); return (s.partes.act.hecha ? 8 : 0) + Math.round(n * 2.7) + (s.partes.car.min || 0); }
  function sdIr(id){ go('progreso'); setTimeout(() => { const c = $(id); if (c) c.scrollIntoView({ block:'start' }); }, 80); }
  function sdRender(){
    const host = $('#sdNew'), sc = $('#semana'); if (!host || !sc) return;
    const L = letLun(), nv = NUEVO != null, wMax = nv ? nvAltaW() : 7, w = Math.max(0, Math.min(sdW(), wMax)), monDa = L + 7 * w, m = META_SEM;
    sc.dataset.w = w; sc.classList.add('sdt'); host.hidden = false;
    const all = comoSes(), a = Math.max(0, monDa - 6), S = all.filter(x => x.da >= a && x.da <= monDa).sort((p, q) => q.da - p.da);
    const reg = S.filter(x => x.modo !== 'solo'), solo = S.filter(x => x.modo === 'solo'), col = eqFlow ? 'var(--txt)' : eqCol;
    let R = null; try { R = rutEstado(); } catch (_) {}
    const base = !!(R && R.e === 'base'), sinFza = nv && NUEVO < 5;
    // selector
    let h = '<div class="sdsel">' + (w < wMax ? '<button class="sdb" data-sdw="' + (w + 1) + '" aria-label="Ver la semana del ' + sdRango(monDa + 7) + '">‹ ' + sdRango(monDa + 7) + '</button>' : '<span class="sdb off" aria-hidden="true"></span>') +
      '<b class="sdcur">' + sdRango(monDa) + '</b>' + (w > 0 ? '<button class="sdb r" data-sdw="' + (w - 1) + '" aria-label="Ver la semana del ' + sdRango(monDa - 7) + '">' + (w === 1 ? 'Esta semana' : sdRango(monDa - 7)) + ' ›</button>' : '<span class="sdb r off" aria-hidden="true">La que viene</span>') + '</div>';
    // 1 · Día por día
    let v = 0; const LT = 'LMMJVSD';
    const cel = Array.from({ length:7 }, (_, i) => { const da = monDa - i, fut = da < 0, ses = S.find(x => x.da === da), vis = !fut && (nvTiene(da) || !!ses); if (vis) v++;
      return '<span class="sdd' + (da === 0 ? ' hoy' : '') + (fut ? ' fut' : '') + '"><span class="sdl">' + LT[i] + '</span><span class="sdn">' + diaAtras(da).getDate() + '</span><span class="sdk" style="color:' + col + '">' + (vis ? '✓' : '') + '</span></span>'; });
    const lu = diaAtras(monDa), dm = diaAtras(monDa - 6), DN = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    h += '<div class="card sdcard"><div class="between"><span class="lbl">Día por día</span><b class="sdv">' + v + ' de ' + m + (m === 1 ? ' visita' : ' visitas') + (v >= m ? ' ✓' : '') + '</b></div>' +
      '<span class="small muted">' + Cap(DN[lu.getDay()]) + ' ' + lu.getDate() + ' al ' + DN[dm.getDay()] + ' ' + fmtDM(dm) + '</span>' +
      '<div class="sddays" role="img" aria-label="' + v + ' de ' + m + ' visitas en la semana del ' + sdRango(monDa) + '">' + cel.join('') + '</div><span class="small muted">Meta: ' + m + (m === 1 ? ' visita' : ' visitas') + ' por semana.</span></div>';
    if (!S.length) {
      h += '<div class="card sdcard"><span class="small muted" style="line-height:1.45">' + (v ? 'Esa semana viniste pero no registraste sesiones. Fuerza, cardio y tiempo salen de lo que registrás en la sesión guiada.' : 'Sin sesiones registradas en esta semana.') + '</span></div>';
      host.innerHTML = h; return;
    }
    // 2 · Los cuadros
    const nS = reg.reduce((t, s) => t + s.ej.reduce((u, e) => u + e.series.length, 0), 0);
    const cu = (tit, cifra, sub, graf, href, lab) => { const t = href ? 'button' : 'div'; return '<' + t + ' class="sdc' + (href ? ' sdlink' : '') + '"' + (href ? (href === 'KG' ? ' data-sdkg="1"' : ' data-sdir="' + href + '"') + ' aria-label="' + lab + '"' : '') + '><span class="sdct">' + tit + (href ? '<i aria-hidden="true">›</i>' : '') + '</span><span class="sdcn">' + cifra + '</span><span class="sdcs">' + sub + '</span>' + (graf || '') + '</' + t + '>'; };
    const cs = [], Z = seriesZona(a, monDa + 1), zs = ZONAS_PR.map(z => [z[0], z[1], Z[z[0]] || 0]).filter(z => z[2] > 0).sort((p, q) => q[2] - p[2]), zt = zs.reduce((t, z) => t + z[2], 0);
    if (!sinFza) {
      if (reg.length) cs.push(cu('Fuerza', nS + (nS === 1 ? ' serie' : ' series'), 'Series hechas en la semana', '<span class="sdz" aria-hidden="true">' + zs.map((z, i) => '<i style="flex:' + z[2] + ';opacity:' + Math.max(.35, 1 - i * .16).toFixed(2) + '"></i>').join('') + '</span>', '#prVol', 'Fuerza: ' + nS + ' series. Ver el volumen por zona en Progreso'));
      else cs.push(cu('Fuerza', solo.length + (solo.length === 1 ? ' sesión' : ' sesiones'), 'Contaste que entrenaste; sin series', '<span class="sdbar">' + eqFila(1, 0, 'var(--m-fue)', 8, true) + '</span>'));
      const prev = {}; all.filter(x => x.da > monDa && x.modo !== 'solo').forEach(s => s.ej.forEach(e => { const kg = Math.max.apply(null, e.series.map(x => x.kg || 0)); if (kg) prev[e.k] = Math.max(prev[e.k] || 0, kg); }));
      const sube = []; reg.slice().reverse().forEach(s => s.ej.forEach(e => { const kg = Math.max.apply(null, e.series.map(x => x.kg || 0)); if (kg && prev[e.k] && kg > prev[e.k] && !sube.some(q => q.k === e.k)) sube.push({ k:e.k, n:e.n, de:prev[e.k], a:kg }); }));
      if (!base && sube.length) cs.push(cu('Subiste carga', sube.length + (sube.length === 1 ? ' ejercicio' : ' ejercicios'), sube[0].n + ' ' + String(sube[0].de).replace('.', ',') + ' → ' + String(sube[0].a).replace('.', ',') + ' kg' + (sube.length > 1 ? ' y ' + (sube.length - 1) + ' más' : ''), '', '#palCard', 'Subiste carga en ' + sube.length + ' ejercicios. Ver tu fuerza en Progreso'));
      let kg = 0; reg.forEach(s => s.ej.forEach(e => e.series.forEach(x => { if (x.kg && !x.seg) kg += x.kg * (x.reps || 0); })));
      if (!base && kg && !esMenor()) cs.push(cu('Kilos movidos',   /* T-R v193 (ítem 9): el menor no ve kilos movidos (8/12) */ sdKg(kg) + ' kg', KG_LUD ? (kgMas(kg).txt ? 'Más que ' + kgMas(kg).txt : 'Camino a una vaca: 600 kg') : 'Peso × repeticiones de lo que confirmaste.', '', KG_LUD ? 'KG' : '#palCard', 'Kilos movidos: ' + sdKg(kg) + ' kg. ' + (KG_LUD ? 'Ver el detalle' : 'Ver tu fuerza en Progreso')));
    }
    const car = reg.reduce((t, s) => t + (s.partes.car.min || 0), 0), afu = reg.filter(s => s.partes.car.afuera === 'si').length;
    if (reg.some(s => s.partes.car.ind || s.partes.car.min)) cs.push(cu('Cardio', car + ' min', afu ? 'En la sala · más ' + afu + (afu === 1 ? ' sesión afuera' : ' sesiones afuera') : 'En la sala', '<span class="sdbar">' + eqFila(Math.max(1, reg.reduce((t, s) => t + (s.partes.car.ind || 0), 0)), car, 'var(--m-car)', 8) + '</span>'));
    const ai = reg.filter(s => s.partes.act.ind), ah = ai.filter(s => s.partes.act.hecha).length;
    if (ai.length) cs.push(cu('Activación', ah + ' de ' + ai.length + (ai.length === 1 ? ' sesión' : ' sesiones'), 'Sesiones con la activación hecha', '<span class="sdbar">' + eqFila(ai.length, ah, 'var(--m-act)', 8) + '</span>'));
    const tAct = reg.reduce((t, s) => t + (s.partes.act.hecha ? 8 : 0), 0), tCar = car, tMin = reg.reduce((t, s) => t + sdMin(s), 0), tFue = Math.max(0, tMin - tAct - tCar);
    if (tMin) cs.push(cu('Tiempo', tMin + ' min', 'Con la app abierta de principio a fin.', '<span class="sdz sdt3" aria-hidden="true"><i style="flex:' + tAct + ';background:var(--m-act)"></i><i style="flex:' + tFue + ';background:var(--m-fue)"></i><i style="flex:' + tCar + ';background:var(--m-car)"></i></span><span class="sdl3" aria-hidden="true"><b style="color:var(--m-act)">■</b> Activación <b style="color:var(--m-fue)">■</b> Fuerza <b style="color:var(--m-car)">■</b> Cardio</span>'));
    h += '<div class="sdgrid">' + cs.join('') + '</div>';
    // 3 · Músculos entrenados
    let M = null; try { M = musSemana(S); } catch (_) {}
    if (M) {
      const sel = host.dataset.z || '', zl = M.on.concat(M.de), ult = z => { let d = null; reg.forEach(s => s.ej.forEach(e => { if (e.series.length && (e.mus || []).some(q => z[2].includes(q)) && (d == null || s.da < d)) d = s.da; })); return d; };
      h += '<div class="card sdcard"><div class="between"><span class="lbl">Músculos entrenados</span><span class="small muted">' + zl.length + (zl.length === 1 ? ' zona' : ' zonas') + '</span></div><span class="small muted">' + sdRango(monDa) + ' · lo que registraste</span>' +
        '<div class="sdmus"><div class="sdmq" id="sdMq" role="img" aria-label="Los músculos de la semana, de frente y de espalda"><svg class="bmap" viewBox="0 0 160 150" aria-hidden="true" data-mini="1" data-hoy="' + M.hoy.join(',') + '" data-dec="' + M.dec.join(',') + '">' + bmapSvg(M.hoy, M.dec, []) + '</svg></div>' +
        '<div class="sdlz">' + zl.map(z => { const on = M.on.includes(z), n = Z[z[0]] || 0, u = ult(z); return '<button class="sdzr' + (sel === z[0] ? ' sel' : '') + '" data-sdz="' + z[0] + '" aria-pressed="' + (sel === z[0]) + '"><b>' + z[1] + '</b><span class="small muted">' + (on ? sdS(n) + (n === 1 ? ' serie' : ' series') + (u != null ? ' · ' + sdHace(u) : '') : 'Voy solo') + '</span></button>'; }).join('') +
        '<span class="small muted sdnota">Cada serie suma 1 al músculo principal y ½ a los secundarios. Tocá una zona para verla.</span></div></div>' +
        (sinFza ? '' : '<button class="link lime" data-sdir="#prEq" style="align-self:flex-start;padding:0">Ver tu equilibrio · últimas 4 semanas ›</button>') + '</div>';
    }
    // 4 · Tus sesiones
    const DS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], op = host.dataset.s || '';
    h += '<div class="card sdcard"><div class="between"><span class="lbl">Tus sesiones</span><span class="small muted">' + S.length + (S.length === 1 ? ' sesión' : ' sesiones') + '</span></div>' + S.map((s, i) => {
      const d = diaAtras(s.da), abre = op === String(s.da), min = sdMin(s), p = s.partes;
      const det = s.modo === 'solo' ? '<p class="ultn">Fuiste por tu cuenta, sin anotar los ejercicios.</p>' : '<ul class="ultl">' + (p.act.ind ? '<li>Activación · ' + (p.act.hecha ? 'hecha' : 'sin hacer') + '</li>' : '') + s.ej.filter(e => e.series.length).map(e => { const x = e.series[0], kg = Math.max.apply(null, e.series.map(y => y.kg || 0)); return '<li>' + e.n + ' · ' + e.series.length + ' × ' + (x.seg ? x.reps + ' s' : x.reps) + (kg && !x.seg ? ' · ' + String(kg).replace('.', ',') + ' kg' : '') + '</li>'; }).join('') + (p.car.afuera === 'si' ? '<li>Cardio · lo hiciste afuera</li>' : p.car.min ? '<li>Cardio · ' + p.car.min + ' min</li>' : '') + '</ul>';
      return '<div class="sdses"><button class="sdsh" data-sdse="' + s.da + '" aria-expanded="' + abre + '"><span class="sdmk">' + eqMarca(p) + '</span><span class="stack" style="gap:2px;min-width:0;text-align:left"><b>' + DS[d.getDay()] + ' ' + d.getDate() + ' · ' + (s.modo === 'solo' ? 'Voy solo' : s.dn) + '</b><span class="small muted">' + (s.modo === 'solo' ? 'Sin ejercicios anotados' : (min ? min + ' min' : 'Sesión registrada')) + '</span></span><i aria-hidden="true" class="sdch">' + (abre ? '⌃' : '⌄') + '</i></button>' + (abre ? '<div class="sdsd">' + det + '</div>' : '') + '</div>'; }).join('') + '</div>';
    host.innerHTML = h;
    if (M) { const fig = $('#sdMq'), svg = fig && fig.querySelector('svg.bmap'), z = ZONAS_PR.find(q => q[0] === host.dataset.z);
      const c = z ? { hoy:z[2].slice(), rec:M.hoy.filter(k => !z[2].includes(k)), dec:[] } : { hoy:M.hoy.slice(), rec:[], dec:M.dec.slice() };
      try { cuerpoMiniHoy(c, r => { if (!r || !fig || !fig.isConnected) return; const g = document.createElement('div'); g.className = 'sd3d'; g.innerHTML = '<img alt="" width="130" height="256" src="' + r.frente + '"><img alt="" width="130" height="256" src="' + r.espalda + '">'; if (svg) svg.replaceWith(g); }); } catch (_) {} }
  }
  document.addEventListener('click', e => {
    const host = $('#sdNew'); if (!host || !host.contains(e.target)) return;
    let b = e.target.closest('[data-sdw]'); if (b) { $('#semana').dataset.w = b.dataset.sdw; host.dataset.s = ''; host.dataset.z = ''; sdRender(); return; }
    b = e.target.closest('[data-sdir]'); if (b) { sdIr(b.dataset.sdir); return; }
    b = e.target.closest('[data-sdz]'); if (b) { host.dataset.z = host.dataset.z === b.dataset.sdz ? '' : b.dataset.sdz; sdRender(); return; }
    b = e.target.closest('[data-sdse]'); if (b) { host.dataset.s = host.dataset.s === b.dataset.sdse ? '' : b.dataset.sdse; sdRender(); }
  });

//#bloque 328
  // ===== T46 · tanda 3 · el detalle de TU MES: Tu mural (solo carteles y Fichas; sin la pared de marcas ni las capas) =====
  // El dibujo es el del kit (piezaSvg, muralSvg, tramos [kit:mural] de progreso.js); acá solo se ordena. Solo function (ver bloque 325).
  function mdArt(f){ return f.nom.indexOf('tu ') === 0 ? f.nom : ({ mancuerna:'la ', welcome:'' }[f.k] != null ? { mancuerna:'la ', welcome:'' }[f.k] : 'el ') + f.nom; }
  function mdRender(){
    const host = $('#mdNew'), sc = $('#muralScr'); if (!host || !sc) return;
    sc.classList.add('mdt'); host.hidden = false;
    const evs = muralEventos().filter(e => e.tipo === 'mes'), n = semAcum(), al = MUR.alta, fx = fichaProx();
    let h = '<div class="card sdcard"><div class="between"><span class="mtitle sig"><b>Tu</b> <i>mural</i></span>' + (evs.length ? '<span class="small muted">' + evs.length + (evs.length === 1 ? ' mes' : ' meses') + '</span>' : '') + '</div>' +
      '<span class="lbl">Meses cumplidos</span>' +
      (evs.length ? '<span class="small muted">' + muralDesde() + '</span><div class="mural" id="mdMural">' + muralSvg(evs, 360, 11) + '</div>'
        : '<span class="small" style="line-height:1.45">Tu primer cartel se enciende el mes que cumplas 3 semanas en tu meta.</span>') +
      '<span class="small muted" style="line-height:1.45">Un mes se cumple con 3 semanas en tu meta. Cada mes cumplido enciende su cartel.</span></div>';
    const gan = FICHAS.filter(f => f.n <= n), ev = f => ({ tipo:'ficha', f:f, d:ahora(), id:'f' + f.n });
    h += '<div class="card sdcard"><div class="between"><span class="lbl">Fichas VIVA</span><span class="small muted">' + n + (n === 1 ? ' semana cumplida' : ' semanas cumplidas') + '</span></div>' +
      '<div class="mdfch" role="list">' + gan.map(f => '<span class="mdf" role="listitem">' + piezaSvg(ev(f), false) + '<span class="small">' + (f.n === 0 ? 'Bienvenida' : f.n) + '</span></span>').join('') +
      '<span class="mdf off" role="listitem" aria-label="Próxima, apagada">' + piezaSvg(ev(fx.f), false) + '<span class="small">' + fx.f.n + '</span></span></div>' +
      '<span class="small" style="line-height:1.4">Próxima: <b>' + mdArt(fx.f) + '</b> · ' + (fx.f.n - fx.falta) + ' de ' + fx.f.n + (fx.f.n === 1 ? ' semana' : ' semanas') + '</span>' +
      '<span class="sdbar">' + eqFila(Math.min(fx.f.n, 24), Math.round((fx.f.n - fx.falta) / fx.f.n * Math.min(fx.f.n, 24)), eqFlow ? 'var(--zflow)' : eqCol, 8) + '</span>' +
      '<span class="small muted" style="line-height:1.45">Una semana cumplida es una semana con tu meta de visitas. Nunca vuelve a cero.</span></div>';
    host.innerHTML = h;
  }

//#bloque 329
  // ===== T46 · tanda 4 · Kilos movidos, lo lúdico (alternativa del panel, apagada; la decide el dueño en la presentación) =====
  // Equivalencias, siempre "más que"; desde 80 t, ballenas. La comparte solo el socio (excepción a "hacia afuera, solo lo verificado", 8/12). Solo function (ver bloque 325).
  var KG_LUD = false;
  function kgEq(){ return [[600, 'una vaca'], [1000, 'un toro'], [3000, 'una ballena franca recién nacida'], [6000, 'un elefante'], [12000, 'veinte vacas'], [24000, 'cuatro elefantes'], [40000, 'una ballena franca adulta']]; }
  function kgMas(kg){   // la equivalencia más alta que se supera, y la próxima
    const E = kgEq(); let a = null, s = null;
    if (kg >= 80000) { const n = Math.floor(kg / 40000); return { txt:n + ' ballenas francas adultas', prox:{ kg:(n + 1) * 40000, txt:(n + 1) + ' ballenas' } }; }
    E.forEach(q => { if (kg >= q[0]) a = q; else if (!s) s = q; });
    return { txt:a ? a[1] : null, prox:s ? { kg:s[0], txt:s[1] } : { kg:80000, txt:'dos ballenas' } };
  }
  function kgT(kg){ if (kg < 1000) return sdKg(kg) + ' kg'; const t = Math.round(kg / 100) / 10; return t.toString().replace('.', ',') + (t === 1 ? ' tonelada' : ' toneladas'); }
  function kgDe(s){ let k = 0; (s.ej || []).forEach(e => e.series.forEach(x => { if (x.kg && !x.seg) k += x.kg * (x.reps || 0); })); return k; }
  function kgAcum(){ let k = 0; comoSes().filter(s => s.modo !== 'solo').forEach(s => { k += kgDe(s); }); return k; }
  function kgRender(){
    const host = $('#kgNew'); if (!host) return;
    const w = sdW(), monDa = letLun() + 7 * w, a = Math.max(0, monDa - 6), S = comoSes().filter(x => x.modo !== 'solo' && x.da >= a && x.da <= monDa).sort((p, q) => q.da - p.da), kg = S.reduce((t, s) => t + kgDe(s), 0);
    const ac = kgAcum(), eqS = kgMas(kg), eqA = kgMas(ac), DS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    let h = '<div class="card sdcard"><div class="between"><span class="lbl">Kilos movidos · ' + sdRango(monDa) + '</span></div><span class="sdcn" style="font-size:28px">' + sdKg(kg) + ' kg</span>' +
      '<span class="small" style="line-height:1.4">' + (eqS.txt ? 'Más que ' + eqS.txt + ' ⚡' : 'Camino a una vaca: 600 kg') + '</span><span class="small muted">Peso × repeticiones de lo que confirmaste.</span>' +
      S.map(s => '<div class="between kgrow"><span>' + DS[diaAtras(s.da).getDay()] + ' ' + diaAtras(s.da).getDate() + ' · ' + s.dn + '</span><b>' + sdKg(kgDe(s)) + ' kg</b></div>').join('') +
      (kg ? '<button class="btn ghost sm" id="kgShare">Compartir esta semana</button>' : '') + '</div>';
    h += '<div class="card sdcard"><span class="lbl">Lo que llevás en Viva</span><span class="sdcn" style="font-size:24px">' + kgT(ac) + ' movidas</span>' +
      '<span class="small" style="line-height:1.4">' + (eqA.txt ? 'Llevás ' + kgT(ac) + ' en Viva: más que ' + eqA.txt + ' ⚡' : 'Todavía no llegás a una vaca: 600 kg.') + '</span>' +
      '<ul class="kgesc">' + kgEq().map(q => '<li class="' + (ac >= q[0] ? 'ok' : '') + '"><span>' + (ac >= q[0] ? '✓ ' : '') + Cap(q[1]) + '</span><span class="muted">' + kgT(q[0]) + '</span></li>').join('') + '</ul>' +
      '<span class="small" style="line-height:1.4">Próxima: <b>' + eqA.prox.txt + '</b> · ' + kgT(Math.max(0, eqA.prox.kg - ac)) + ' más' + '</span>' +
      '<span class="small muted" style="line-height:1.45">El acumulado nunca vuelve a cero. Cada serie cuenta con la carga que confirmaste.</span></div>';
    host.innerHTML = h; host.dataset.kg = kg;
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-sdkg]')) { kgRender(); go('kgScr'); return; }
    if (e.target.closest('#kgShare')) { const kg = +$('#kgNew').dataset.kg || 0, q = kgMas(kg); openStory({ type:'ach', a:{ big:sdKg(kg), unit:'KILOS MOVIDOS ⚡', cap:(q.txt ? 'más que ' + q.txt + ' esta semana en Viva' : 'esta semana en Viva'), feedT:'Kilos movidos' }, noSede:true }); }
  });
  $('#kgPick').addEventListener('click', e => { const b = e.target.closest('[data-kgl]'); if (!b) return; KG_LUD = b.dataset.kgl === '1'; $$('#kgPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#demoSheet').hidden = true; if (curScr === 'semana') renderSemanaDet(); });
