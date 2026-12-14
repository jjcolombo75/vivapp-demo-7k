/* Vivapp · Datos simulados con la forma de EVO (biblioteca de ejercicios, rutinas activas).
   Bloques de la función principal: cargar.js los une por número (//#bloque NNN), en orden.
   No borrar ni renumerar las marcas; código nuevo, dentro de un bloque o en uno nuevo con número intermedio. */
//#bloque 040
  // ===== Biblioteca de ejercicios (ejemplo) =====
  const lib = {
    sentadilla:{ n:'Sentadilla goblet', grupo:'Cuádriceps y glúteos', mus:['cuads','gluteos'], sec:['abdomen'], tip:'Pecho arriba y rodillas en línea con la punta del pie.', sug:'Probá 16 kg: la última vez completaste todas las repeticiones.', sets:[['14 kg × 12','16','12'],['14 kg × 12','16','12'],['14 kg × 10','16','10']], anim:'squat', cues:['Bajá controlado, cadera atrás','Subí empujando el piso'] },
    puente:{ n:'Puente de glúteos', grupo:'Glúteos e isquiotibiales', mus:['gluteos'], sec:['isquios'], tip:'Apretá los glúteos arriba durante 1 segundo.', sug:'Sumá un disco de 10 kg sobre la cadera.', sets:[['Corporal × 15','10','15'],['Corporal × 15','10','15'],['Corporal × 15','10','12']], anim:'bridge', cues:['Subí la cadera','Bajá sin apoyar del todo'] },
    plancha:{ n:'Plancha frontal', grupo:'Abdomen y core', mus:['abdomen'], sec:['hombros'], tip:'Cuerpo en línea recta, sin levantar la cadera.', sug:'Sumá 5 segundos por serie respecto a la última vez.', sets:[['35 s','—','40 s'],['35 s','—','40 s'],['30 s','—','35 s']], anim:'plank', cues:['Sostené y respirá','Abdomen firme'] },
    remo:{ n:'Remo sentado', grupo:'Dorsales y espalda alta', mus:['dorsales','trapecio'], sec:['biceps'], tip:'Espalda neutra, llevá el agarre hacia el ombligo.', sug:'Probá 42,5 kg: la última vez completaste todas las repeticiones.', sets:[['40 kg × 10','40','10'],['40 kg × 10','42,5','10'],['40 kg × 9','42,5','9'],['40 kg × 8','42,5','8']], anim:'row', cues:['Tirá hacia el ombligo','Estirá los brazos controlado'] },
    jalon:{ n:'Jalón al pecho', grupo:'Dorsales', mus:['dorsales'], sec:['biceps','trapecio'], tip:'Bajá la barra a la clavícula, sin balancearte.', sug:'Mantené 45 kg y buscá llegar a 12 repeticiones.', sets:[['45 kg × 10','45','12'],['45 kg × 10','45','12'],['45 kg × 9','45','10']], anim:'pulldown', cues:['Bajá la barra al pecho','Subí controlado'] },
    curl:{ n:'Curl martillo', grupo:'Bíceps y antebrazo', mus:['biceps'], sec:['antebrazo'], tip:'Codos pegados al cuerpo, sin balanceo.', sug:'Subí a 12 kg por mancuerna en la primera serie.', sets:[['10 kg × 12','12','10'],['10 kg × 12','10','12'],['10 kg × 10','10','12']], anim:'curl', cues:['Subí sin mover el codo','Bajá lento'] },
    pecho:{ n:'Press de pecho en máquina', grupo:'Pecho y tríceps', mus:['pecho'], sec:['triceps','hombros'], tip:'Escápulas atrás y abajo; empujá sin despegar la espalda del respaldo.', sug:'Mantené 30 kg y buscá las 12 repeticiones en las tres series.', sets:[['30 kg × 12','30','12'],['30 kg × 12','30','12'],['30 kg × 11','30','12']], anim:'press', cues:['Empujá hasta casi estirar','Volvé despacio'] },
    press:{ n:'Press de hombros', grupo:'Hombros y tríceps', mus:['hombros'], sec:['triceps'], tip:'Abdomen firme, sin arquear la espalda.', sug:'Probá 10 kg por mancuerna.', sets:[['8 kg × 12','10','10'],['8 kg × 12','10','10'],['8 kg × 10','8','12']], anim:'press', cues:['Empujá hacia arriba','Bajá a la altura de las orejas'] }
  };
  const musName = { hombros:'Hombros', pecho:'Pecho', biceps:'Bíceps', antebrazo:'Antebrazo', abdomen:'Abdomen', cuads:'Cuádriceps', trapecio:'Espalda alta', dorsales:'Dorsales', triceps:'Tríceps', gluteos:'Glúteos', isquios:'Isquiotibiales' };

  // ===== Rutinas activas (ejemplo) =====
  const rutinas = {
    profe:{ tipo:'profe', nombre:'Hipertrofia · 4 días', by:'', sub:'', next:1,   // T37 (fila 43): quién, la semana y el vencimiento salen de rutEstado()
      dias:[ {k:'A', n:'Pierna y glúteos', ex:['sentadilla','puente','plancha'], lbl:'Lun'}, {k:'B', n:'Espalda, pecho y bíceps', ex:['remo','jalon','pecho','curl'], lbl:'Mar'}, {k:'C', n:'Hombros y core', ex:['press','plancha','curl'], lbl:'Jue'}, {k:'D', n:'Cuerpo completo', ex:['sentadilla','press','remo'], lbl:'Vie'} ] },
    // T37 (fila 44): sin la rutina generada con IA. En el beta la rutina llega del profe; cómo entrenar lo prescribe un profe (piso).
  };
  let actual = 'profe';

  // ===== T15 · Modelo de rutina con variantes (lo escribe el profe; en producción, la app del profe / Viva Gestión, E6) =====
  // Por día y ejercicio. grp + gt (super · tri · gigante · circuito) + vueltas: agrupación, descanso solo al terminar el grupo (descG).
  // esq (const · asc · desc · drop · restpause · cluster) + kgs por serie (+ drop: cargas de bajada sin descanso).
  // obj (reps · rango · amrap · rir · tiempo · dist · escalera) + rango / rir / seg. amrapUlt: solo la última serie.
  // desc (s por serie) · tempo · ctl · nota · prog (progresión semanal) · fallo (nunca para menores ni Arranco: exArr).
  const VARIANTES = {
    A:{ sentadilla:{ grp:'s1', gt:'super', desc:0, descG:90, obj:'rango', rango:[10, 12], nota:'Con el puente, seguido: sin descanso entre los dos.' },
        puente:{ grp:'s1', gt:'super', desc:0, descG:90, prog:'Cuando hagas 15 en las tres, sumá 5 kg de disco.' },
        plancha:{ obj:'tiempo', seg:true, desc:60, ctl:'Sostené sin que caiga la cadera; respirá.' } },
    B:{ remo:{ esq:'asc', kgs:[40, 42.5, 45], repsS:[12, 10, 8], nota:'Cada serie, más peso y menos repeticiones.' },
        jalon:{ obj:'rango', rango:[8, 10], prog:'Cuando hagas 10 en las tres, +2,5 kg.' },
        curl:{ esq:'drop', drop:[15, 10], desc:60, nota:'En la última, bajá a 15 y a 10 kg sin descansar.', fallo:true } },
    C:{ press:{ obj:'amrap', amrapUlt:true, nota:'La última, las que salgan con buena técnica.', fallo:true },
        plancha:{ obj:'tiempo', seg:true, desc:45 },
        curl:{ obj:'rir', rir:2, nota:'Pará cuando te queden 2 repeticiones en el tanque.' } },
    D:{ sentadilla:{ grp:'c1', gt:'circuito', vueltas:3, desc:0, descG:120 },
        press:{ grp:'c1', gt:'circuito', vueltas:3, desc:0, descG:120 },
        remo:{ grp:'c1', gt:'circuito', vueltas:3, desc:0, descG:120, nota:'Los tres seguidos y 2 minutos al terminar la vuelta.' } }
  };
  var CARDIO_DEMO = { min:12, int:'habla' };  // int: 'habla' (prueba del habla) o { vel:5.5, inc:6 }
  var GT_N = { super:'Superserie', tri:'Triserie', gigante:'Serie gigante', circuito:'Circuito' };
  var ESQ_N = { asc:'Pirámide', desc:'Pirámide invertida', drop:'Drop set', restpause:'Rest-pause', cluster:'Cluster' };
  // T36 · la variante dicha en palabras comunes (fila 7). Vacío cuando la línea de la carga ya lo dice (rango, las que salgan, por tiempo) o lo dice el grupo.
  function varPal(f){ if (!f || f.gt) return ''; return f.esq === 'asc' ? 'Subís el peso en cada serie' : f.esq === 'desc' ? 'Bajás el peso en cada serie' : f.esq === 'drop' ? 'En la última, bajás el peso sin descansar' : f.esq === 'restpause' ? 'Con pausas cortas adentro de la serie' : f.esq === 'cluster' ? 'En tandas cortas' : f.obj === 'escalera' ? 'Subiendo de a una repetición' : f.obj === 'dist' ? 'Por distancia' : ''; }
  // T36 · la costura: quién hizo la rutina, con el mismo estado que Entrenar (rutEstado, bloque 302). Antes de que corra, como antes.
  function rutPlano(r){ try { const R = rutEstado(); return R.ia ? 'Generada con IA' : R.e === 'firmada' ? 'Firmada por ' + R.firmo : R.e === 'propia' ? 'Armada por vos' : R.e === 'base' ? 'Rutina de arranque de Viva' : 'Sin rutina todavía'; } catch (_) { return r.tipo === 'profe' ? 'Prof. Lucas' : 'Generada con IA'; } }
  function varTxt(f){ if (!f) return ''; return f.gt ? GT_N[f.gt] : f.esq && ESQ_N[f.esq] ? ESQ_N[f.esq] : f.obj === 'amrap' ? 'Las que salgan' : f.obj === 'tiempo' ? 'Por tiempo' : f.obj === 'rango' ? 'Rango ' + f.rango.join('–') : f.obj === 'rir' ? 'RIR ' + f.rir : f.obj === 'escalera' ? 'Escalera' : f.obj === 'dist' ? 'Por distancia' : ''; }

  function renderRoutines(){
    const order = [actual].concat(Object.keys(rutinas).filter(k => k !== actual && k !== 'ppu' && k !== 'lead' && rutinas[k]));
    if (typeof renderCambios === 'function') renderCambios();
    if (typeof camIntro === 'function') camIntro();   // T52
    $('#rutList').innerHTML = order.map(rid => {
      const r = rutinas[rid], cur = rid === actual;
      // T37 (fila 43): la rutina dice quién la firmó y cuándo, su semana y su vencimiento, con el mismo estado que Hoy (rutEstado / rutLinea, R5)
      let RE = null, RL = null; try { RE = rutEstado(rid); RL = rutLinea(rid); } catch (_) {}
      if (RE && r.tipo === 'profe' && RE.e === 'nada') return '<div class="card rut"><span class="h2">' + RL.t + '</span><span class="small muted" style="line-height:1.45">' + RL.sub + '</span>' + (typeof camPuede === 'function' && EXP === 'avanzado' && camPuede() ? '<button class="btn ghost sm" data-hrut="armar">Armar la mía</button>' : '') + '</div>';
      const venc = !!(RE && RE.vencida), subR = RE && (r.tipo === 'profe' || r.tipo === 'propia') ? (RE.e === 'firmada' ? (venc ? RL.sub : 'Semana ' + RE.sem + ' de ' + PLAN_SEM + ' · vence el ' + RE.vence) : RL.sub) : r.sub;
      const head = r.tipo === 'profe' || r.tipo === 'propia'
        ? '<span class="stack" style="gap:0;flex:1"><span style="font-size:14px;font-weight:700">' + (RL ? RL.t : '') + '</span></span>'
        : '<span class="pill ia"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>GENERADA CON IA</span><span class="spacer"></span>';
      const HH = typeof diasHechos === 'function' ? diasHechos(r) : new Set();   // T-R v193 (ítem 6): hecho = sesión registrada esta semana
      const days = r.dias.map((d, i) => {
        const st = HH.has(i) && i !== r.next ? 'done' : i === r.next ? (cur ? 'today' : 'nextd') : '';
        const lab = HH.has(i) && i !== r.next ? 'Hecho' : i === r.next ? (cur ? 'Hoy' : 'Sigue') : d.lbl;
        return '<button class="day ' + st + (RUT_VER === rid + ':' + i ? ' sel' : '') + '" data-ver="' + rid + ':' + i + '" aria-expanded="' + (RUT_VER === rid + ':' + i) + '" aria-label="' + d.n + '"><b>' + d.n + '</b><span>' + lab + '</span></button>';
      }).join('');
      return '<div class="card rut' + (cur ? ' cur' : '') + '">' +
        '<div style="display:flex;align-items:center;gap:10px">' + head + (venc ? '<span class="pill gris">VENCIDA</span>' : typeof camPill === 'function' && camPill(rid, cur) ? camPill(rid, cur) : cur ? '<span class="pill">EN CURSO</span>' : '<span class="pill gris">ACTIVA</span>') + '</div>' +
        '<div class="stack" style="gap:4px"><span class="h2">' + r.nombre + '</span><span class="small muted" style="line-height:1.45">' + subR + '</span>' + (typeof camResumen === 'function' ? camResumen(rid) : '') + '</div>' +
        '<div class="days" style="grid-template-columns:repeat(' + r.dias.length + ',minmax(0,1fr))">' + days + '</div>' +
        (RUT_VER && RUT_VER.split(':')[0] === rid ? rutDetalle(rid, +RUT_VER.split(':')[1]) : '') +
        (r.tipo === 'ia' ? '<div class="note muted"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>' + (r.valida === false ? 'Sin validar: Lucas la está revisando. La usás cuando la valide.' : 'Generada con IA y validada por tu profe') + '</div>' : '') +
        (cur || r.valida === false ? '' : '<button class="btn ghost sm" data-use="' + rid + '">' + (typeof camUsar === 'function' ? camUsar(rid) : 'Seguir esta rutina') + '</button>') +
        '</div>';
    }).join('');
  }
  $('#rutList').addEventListener('click', e => {
    const u = e.target.closest('[data-use]');
    if (u) { actual = u.dataset.use; RUT_VER = null; RUT_ED = null; if (typeof camGuardar === 'function') { camGuardar(); camPintar(); } else { renderRoutines(); renderToday(); } toast(actual === 'propia' ? 'Seguís la tuya' : 'Ahora seguís: ' + rutinas[actual].nombre); return; }
    if (rutClick(e)) return;
    const s = e.target.closest('[data-start]');
    if (s) { const [rid, i] = s.dataset.start.split(':'); if (modo === 'socio' && estUni()) { arrAbrir({ rid:rid, dia:+i }); return; } startDay(rid, +i); }
  });

  function renderToday(){
    const r = rutinas[actual], mm = typeof MOM === 'undefined' ? 'antes' : MOM, prox = (mm === 'despues' && !sesHecha) || mm === 'descanso';
    const d = r.dias[mm === 'despues' && !sesHecha ? (r.next + 1) % r.dias.length : r.next];
    const LL = typeof INI_FORMA !== 'undefined' && INI_FORMA === 'llegada', HECHA = LL && mm === 'despues' && sesHecha;   // T44: Llegada, el mismo día después de entrenar
    const TRES = LL && (typeof INI_TRES === 'undefined' || INI_TRES);   // T-R v166: Llegada con la rutina en tres líneas
    $('#todayLbl').innerHTML = '<span class="sig">' + (HECHA ? '<b>Hecha</b> <i>hoy</i>' : firma(mm === 'sesion' ? 'Tu sesión' : prox || mm === 'despues' ? 'Tu próxima rutina' : 'Tu rutina hoy')) + '</span>';
    $('#todayCambiar').hidden = true; // v57 · Cambiar vive en Hoy y Rutinas
    $('#todayBy').textContent = rutPlano(r);
    $('#todayLetter').textContent = d.k; $('#todayName').textContent = d.n;
    // La sesión en tres partes (simulada: la prescribe el profe en EVO; activación y cardio según el objetivo)
    const nEx = d.ex.length, P = [['Activación', 8, "8'"], ['Fuerza', nEx * 8, nEx + ' ejercicios'], ['Cardio', 12, "12'"]], tot = P.reduce((a, x) => a + x[1], 0);
    $('#todayMeta').textContent = rutPlano(r) + ' · ' + tot + ' min';
    let prog = [0, 0, 0];
    if (mm === 'sesion') try { if (SALA) prog = salaProg(); else prog = [1, 1 / 3, 0]; } catch (_) {}
    const col = 'var(--lime)'; // cian = acción: lo que vas a hacer hoy
    $('#todayPlan').style.setProperty('--pc', col);
    $('#todayPlan').innerHTML = P.map((x, i) => '<span class="tdp" style="flex:' + x[1] + '"><span class="bar tdb' + (mm === 'sesion' ? ' live' : '') + '"><i style="width:' + Math.round(prog[i] * 100) + '%"></i></span><span class="tdl"><b>' + x[0] + '</b> ' + x[2] + '</span></span>').join('');
    $('#todayPlan').setAttribute('aria-label', 'Tu sesión: ' + P.map(x => x[0] + ' ' + x[2]).join(', ') + '.');
    $('#todayTags').innerHTML = d.ex.map(k => '<span class="tag">' + lib[k].n + '</span>').join('');
    // v57 · rutina en una línea + Empezar (entrenar-propuesta § 11.6); Empezar lleva a Hoy (§ 11.8)
    let nL = nEx, mL = tot; try { if (!prox && mm !== 'despues' && typeof salaPlan === 'function') { const SP = salaPlan(); nL = SP.fue.length; mL = planMin(SP); } } catch (_) {}
    let SPd = null; try { if (!prox && mm !== 'despues' && typeof salaPlan === 'function') SPd = salaPlan(); } catch (_) {}
    // T38 (57): el estado de la rutina es el de Entrenar (rutEstado / rutLinea, R5). Sin rutina: sin ejercicios. Series sí; repeticiones y kilos no: la prescripción por serie vive en Entrenar · Hoy, y dos lugares que la dicen distinto se contradicen.
    let RE = null, RL = null; try { RE = rutEstado(); RL = rutLinea(); } catch (_) {}
    const sinRut = !!RE && RE.e === 'nada' && !RE.ia;
    const fila = (a, b) => '<div><span>' + a + '</span><span>' + b + '</span></div>';
    let det = '';
    if (SPd) {
      det = '<div class="tdsec">Activación</div>' + fila(SPd.act.items.length + ' movimientos', SPd.act.min + "'")
        + '<div class="tdsec">Fuerza</div>' + SPd.fue.map(f => fila(f.n, f.sr + (f.sr === 1 ? ' serie' : ' series'))).join('')
        + '<div class="tdsec">Cardio</div>' + fila(SPd.car.maq + (SPd.car.txt ? ' · ' + SPd.car.txt : ''), SPd.car.min + "'");
    } else det = d.ex.map(k => fila(lib[k].n, lib[k].sets.length + ' series')).join('');
    $('#todayPlan').hidden = sinRut || HECHA;
    $('#todayLine').innerHTML = HECHA ? '' : sinRut ? '<b>' + RL.t + '</b><span>' + RL.sub + '</span>' : '<b>' + d.n + '</b><span>' + (LL && RE && RE.e === 'firmada' && !RE.ia ? '' : rutPlano(r) + ' · ') + nL + ' ejercicios · ~' + mL + ' min</span><div class="tdex">' + det + '</div>';
    // T-R v166 · Llegada, "Hoy · Día B": las zonas que tocan y la duración (la lista de ejercicios con sus series vive en Entrenar · Hoy). Sin zonas (solo cardio): la máquina y los minutos.
    if (TRES && !HECHA && !sinRut) { const ZH = typeof zonasDia === 'function' ? zonasDia(d) : [], car = SPd ? SPd.car.maq + (SPd.car.txt ? ' · ' + SPd.car.txt : '') : '';
      const PF = !!(RE && !RE.ia && RE.e === 'firmada' && RE.profe);   // con profe asignado, "te la armó" con su cara, en la línea del rótulo; sin profe, el estado como hoy (abajo)
      $('#todayLine').innerHTML = '<div class="tdhead"><small class="tdrot">' + (mm === 'sesion' ? 'Tu sesión' : prox ? 'Próxima' : 'Hoy') + ' · ' + d.n + '</small>' + (PF ? '<div class="tdpf">' + caraHtml(RE.profe) + '<span>Te la armó <b>' + RE.profe + '</b>' + (RE.vencida ? ' · venció el ' + RE.vence : '') + '</span></div>' : '') + '</div>'
        + '<div class="tdzm"><b>' + (ZH.length ? ZH.join(' · ') : car || d.n) + '</b><span>~' + mL + ' min</span></div>'; }
    $('#todayCard').classList.toggle('tres', !!TRES); $('#todayLbl').parentElement.hidden = !!(TRES && !HECHA && !sinRut);   // T-R v166: con los rótulos de cada línea, la caja no lleva título
    $('#iniAcc').hidden = true;  // T-R v85 · Empezar vive abajo, a todo el ancho
    // T41 (fila 4): tu profe, con su cara y la firma con fecha, solo si Viva se lo asignó. Sin profe asignado (Juanjo), nada: quién firmó lo dice el estado de la rutina.
    let tp = $('#todayProfe'); if (!tp) { tp = document.createElement('div'); tp.id = 'todayProfe'; tp.className = 'tdprofe'; $('#todayLine').parentElement.insertAdjacentElement('afterend', tp); }
    tp.hidden = !(RE && RE.profe && !RE.ia); if (!tp.hidden) tp.innerHTML = caraHtml(RE.profe) + '<span>Tu profe <b>' + RE.profe + '</b>' + (RE.firmo === RE.profe && RE.cuando ? ' · te armó la rutina el ' + RE.cuando : '') + '</span>';
    // T44 · Llegada: la cara de quien firmó, aunque no sea el profe asignado (la palanca del Norte, en la primera vista). Sin rutina firmada, nada: el estado lo dice la línea.
    if (LL && RE && !RE.ia && RE.e === 'firmada' && RE.firmo && RE.firmo !== RE.profe) { tp.hidden = false; tp.innerHTML = caraHtml(RE.firmo) + '<span>Firmada por <b>' + RE.firmo + '</b>' + (RE.cuando ? ' el ' + RE.cuando : '') + (RE.vencida ? ' · venció' + (RE.vence ? ' el ' + RE.vence : '') : '') + '</span>'; }
    if (TRES && !HECHA && RE && !RE.ia && RE.e === 'firmada' && RE.profe) tp.hidden = true;   // T-R v166: va dentro de la línea de Hoy
    if (HECHA) tp.hidden = true;
    { const tl = $('#todayLine').parentElement; if (LL && !TRES) { if (tp.nextElementSibling !== tl) tl.insertAdjacentElement('beforebegin', tp); } else if (tl.nextElementSibling !== tp) tl.insertAdjacentElement('afterend', tp); }   // T44: en Llegada, la firma arriba
  }
  // T38 (57): un toque en la tarjeta lleva a Entrenar (o a la sesión, si está abierta)
  $('#todayCard').addEventListener('click', e => { if (!e.target.closest('button, a')) accGo(); });
  $('#todayCard').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); accGo(); } });
  $('#startToday').addEventListener('click', () => startDay(actual, rutinas[actual].next));
  $('#iniEmpezar').addEventListener('click', () => go('hoy'));
