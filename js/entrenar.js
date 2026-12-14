/* Vivapp · Entrenar: rutinas, IA, sesión con carga, maniquí 3D, clases, asesor y la v41/v42 (Hoy, modo sala, cierre).
   Bloques de la función principal: cargar.js los une por número (//#bloque NNN), en orden.
   No borrar ni renumerar las marcas; código nuevo, dentro de un bloque o en uno nuevo con número intermedio. */
//#bloque 030
  // Tabs rutinas
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => {
    $$('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
    $('#tab-act').hidden = b.dataset.tab !== 'act';
    $('#tab-hist').hidden = b.dataset.tab !== 'hist';
    $('#tab-bib').hidden = b.dataset.tab !== 'bib';
    if (b.dataset.tab === 'bib') bibPag();   // T-R v189: la biblioteca, tercer segmento (bibnav.js)
  }));

  // IA
  $$('.opts').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || !g.dataset.group) return;
    $$('.opt', g).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  const val = g => $('.opts[data-group="'+g+'"] .opt[aria-pressed="true"]').textContent;
  const planes = {
    '2': [['Día A · Full body', 7], ['Día B · Full body', 7]],
    '3': [['Día A · Tren inferior', 6], ['Día B · Empuje', 6], ['Día C · Tracción', 6]],
    '4': [['Día A · Tren inferior', 6], ['Día B · Empuje', 6], ['Día C · Tracción', 6], ['Día D · Full body', 7]],
    '5': [['Día A · Piernas', 6], ['Día B · Pecho y hombros', 6], ['Día C · Espalda', 6], ['Día D · Brazos y core', 6], ['Día E · Full body', 7]],
    '6': [['Día A · Empuje', 6], ['Día B · Tracción', 6], ['Día C · Piernas', 6], ['Día D · Empuje', 6], ['Día E · Tracción', 6], ['Día F · Piernas', 6]]
  };
  $('#genBtn').addEventListener('click', () => {
    if (!IA.obj.length) { toast('Elegí qué buscás'); return; }
    if (!IA.exp) { toast('Contanos cuánto venís entrenando'); return; }
    const dias = val('dias'), tiempo = val('tiempo'), obj = OBJS.find(o => o[0] === IA.obj[0])[1], ex = OB_EXP.find(x => x[0] === IA.exp)[1];
    $('#resTitle').textContent = obj + ' · ' + dias + ' días';
    $('#resSub').textContent = (IA.obj[1] ? 'También: ' + OBJS.find(o => o[0] === IA.obj[1])[1].toLowerCase() + ' · ' : '') + ex + ' · ' + tiempo + ' por sesión';
    $('#resDays').innerHTML = planes[dias].map(([n, c]) => '<div><span style="flex:1;font-weight:700">' + n + '</span><span class="small muted">' + c + ' ejercicios</span></div>').join('');
    $('#iaForm').hidden = true; $('#iaLoading').hidden = false;
    setTimeout(() => { $('#iaLoading').hidden = true; $('#iaResult').hidden = false; prepLead(); }, 1400);
  });
  $('#rehacerBtn').addEventListener('click', () => { $('#iaResult').hidden = true; $('#iaForm').hidden = false; });
//#bloque 060
  // Activar rutina generada con IA: queda activa y en curso
  function crearRutinaIA(){
    const dias = val('dias'), keys = Object.keys(lib);
    return { tipo:'ia', nombre:$('#resTitle').textContent, by:iaDeProfes() ? 'De los profes de Viva' : 'Generada con IA', sub:'Creada hoy · ' + val('tiempo') + ' por sesión', next:0,
      dias: planes[dias].map(([n], i) => ({ k:String.fromCharCode(65 + i), n:n.split(' · ')[1], ex:[keys[i % 7], keys[(i + 2) % 7], keys[(i + 4) % 7]], lbl:['Lun','Mar','Mié','Jue','Vie','Sáb'][i] })) };
  }
  $('#activarBtn').addEventListener('click', () => {
    const nueva = crearRutinaIA();
    if (modo === 'ppu') { rutinas.ppu = nueva; $('#iaResult').hidden = true; $('#iaForm').hidden = false; renderPpuTrain(); go('ppuTrain'); toast('Rutina activada'); return; }
    nueva.valida = false; rutinas.ia = nueva;
    $('#iaResult').hidden = true; $('#iaForm').hidden = false;
    renderRoutines(); renderToday();
    go('rutinas'); toast('Se la mandamos a Lucas: la usás cuando la valide');
    setTimeout(() => { if (rutinas.ia !== nueva) return; nueva.valida = true; renderRoutines(); toast('Lucas validó tu rutina · respuesta simulada'); }, PED_T);
  });

  // ===== Sesión de entrenamiento: carga de kg y repeticiones =====
  const num = t => { const v = parseFloat(String(t).replace(',', '.')); return isNaN(v) ? null : v; };
  const fmtN = v => v == null ? '—' : String(Math.round(v * 10) / 10).replace('.', ',');
  const hoyLbl = (() => { const d = ahora(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); })();
  // Historial de ejemplo: mejor marca por sesión (kg; en plancha, segundos)
  // Días atrás de cada sesión, alineados con los ingresos simulados: B (espalda) miércoles, A (piernas) viernes, C (hombros) lunes
  const hs = (dias, vals) => dias.map((d, i) => [dmLbl(diaAtras(d)), vals[i]]), dB = [35, 28, 21, 14, 7], dA = [33, 26, 19, 12, 5], dC = [30, 23, 16, 9, 2];
  const hist = {
    remo:hs([63].concat(dB), [35, 37.5, 40, 40, 40, 40]),
    jalon:hs(dB, [40, 42.5, 45, 45, 45]),
    curl:hs(dB, [15, 17.5, 17.5, 20, 20]),  // T17: el curl del Día B es en máquina (20 kg), no con mancuernas
    pecho:hs(dB, [25, 27.5, 30, 30, 30]),
    sentadilla:hs(dA, [12, 14, 14, 14, 14]),
    press:hs(dC, [6, 8, 8, 8, 8]),
    puente:hs(dA, [0, 0, 5, 10, 10]),
    plancha:hs(dA, [25, 30, 30, 35, 35])
  };
  const esTiempo = k => k === 'plancha';
  const unidad = k => esTiempo(k) ? 's' : 'kg';
  // T37: el mejor registrado antes de hoy, desde el registro de la sesión (sin registro, -Infinity: no hay récord)
  const prevBest = k => { let H = []; try { H = (histReg()[k] || []).filter(h => h[0] !== hoyLbl).map(h => h[1]); } catch (_) {} return H.length ? Math.max.apply(null, H) : -Infinity; };
  const metric = (k, v) => esTiempo(k) ? v.reps : v.kg;

  let ses = { rid:'profe', di:1, idx:0, done:[[true,true,false,false]], vals:[], prs:{}, motivos:[] };
  let editSet = null, pendiente = null;
  function startDay(rid, di, pv){
    if (!pv && modo === 'socio' && typeof salaStart === 'function') { actual = rid; rutinas[rid].next = di; salaStart(); return; }
    preview = !!pv; $('#exPrev').hidden = !preview; $('#clock').textContent = '0:00';
    $('#finish').textContent = preview ? (leadSaved ? 'Listo' : 'Guardar mi rutina') : 'Terminar';
    ses = { rid:rid, di:di, idx:0, done:[], vals:[], prs:{}, motivos:[] };
    secs = 0; stopRest(); renderEx();
    if (!preview && modo === 'socio' && curScr !== 'ppuTrain') { if (MOM !== 'sala' && MOM !== 'sesion') setMom('sala', true); MOM = 'sesion'; renderAcc(); renderToday(); renderHoy(); }
    go('entrenando');
  }
  const curKey = () => rutinas[ses.rid].dias[ses.di].ex[ses.idx];
  function ensure(i){
    const k = rutinas[ses.rid].dias[ses.di].ex[i], ex = lib[k];
    if (!ses.done[i]) ses.done[i] = ex.sets.map(() => false);
    if (!ses.vals[i]) ses.vals[i] = ex.sets.map(s => { const kg = num(s[1]); return { kg: kg && ((lastFeel && lastFeel <= 2) || prepBaja()) ? Math.max(2.5, Math.round(kg * 0.9 / 2.5) * 2.5) : kg, reps: num(s[2]) }; });
  }
  function renderEx(){
    const r = rutinas[ses.rid], d = r.dias[ses.di], key = d.ex[ses.idx], ex = lib[key];
    ensure(ses.idx);
    const done = ses.done[ses.idx], vals = ses.vals[ses.idx], pb = prevBest(key);
    $('#exDay').textContent = d.n;
    $('#exName').textContent = ex.n; $('#exTip').textContent = ex.grupo + ' · Tip: ' + ex.tip; $('#exSugTxt').textContent = !preview && lastFeel && lastFeel <= 2 ? 'Te bajamos un poco la carga porque la última sesión te costó. Si hoy te sentís bien, subila.' : !preview && prepBaja() ? 'Te bajamos un 10% la carga porque tu preparación de hoy está baja.' : ex.sug; $('#vidBtn').hidden = preview;
    $('#exCount').textContent = 'Ejercicio ' + (ses.idx + 1) + ' de ' + d.ex.length;
    $('#prog').style.gridTemplateColumns = 'repeat(' + d.ex.length + ',minmax(0,1fr))';
    $('#prog').innerHTML = d.ex.map((_, i) => '<i class="' + (i < ses.idx ? 'on' : i === ses.idx ? 'cur' : '') + '"></i>').join('');
    $('#sets').innerHTML = '<div class="setrow head"><span style="text-align:center">SERIE</span><span>ANTERIOR</span><span style="text-align:center">' + (esTiempo(key) ? 'EXTRA' : 'KG') + '</span><span style="text-align:center">' + (esTiempo(key) ? 'SEG' : 'REPS') + '</span><span></span></div>' +
      ex.sets.map((s, i) => {
        const v = vals[i], pr = done[i] && metric(key, v) > pb;
        return '<div class="setrow' + (done[i] ? ' isdone' : '') + (pr ? ' pr' : '') + '"><span style="font-weight:700;text-align:center">' + (pr ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Récord"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>' : (i + 1)) + '</span>' +
          '<span class="small muted">' + s[0] + '</span>' +
          '<button class="v vb" data-edit="' + i + '" aria-label="Editar peso de la serie ' + (i + 1) + '">' + (v.kg ? fmtN(v.kg) : '—') + '</button>' +
          '<button class="v vb" data-edit="' + i + '" aria-label="Editar repeticiones de la serie ' + (i + 1) + '">' + fmtN(v.reps) + '</button>' +
          '<button class="chk" data-set="' + i + '" aria-pressed="' + done[i] + '" aria-label="Serie ' + (i + 1) + (done[i] ? ' hecha' : ' pendiente') + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></button></div>';
      }).join('') +
      '<span class="small muted" style="text-align:center">Tocá el peso o las repeticiones para cargar lo que hiciste.</span>';
    const nxt = d.ex[ses.idx + 1];
    $('#nextEx').textContent = nxt ? 'Siguiente: ' + lib[nxt].n.split(' ')[0] : 'Último ejercicio';
    setAnim(ex);
  }
  function marcar(i, valor){
    const key = curKey(), done = ses.done[ses.idx], v = ses.vals[ses.idx][i];
    done[i] = valor; renderEx();
    if (!valor) return;
    startRest(90);
    const m = metric(key, v), pb = prevBest(key);
    if (m > pb && !(ses.prs[key] >= m)) {
      ses.prs[key] = m;
      setTimeout(() => toast('¡Nuevo récord en ' + lib[key].n + ': ' + fmtN(m) + ' ' + unidad(key) + '!'), 50);
    }
  }
  $('#sets').addEventListener('click', e => {
    const c = e.target.closest('.chk'); if (c) { const i = +c.dataset.set; marcar(i, !ses.done[ses.idx][i]); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) abrirSerie(+ed.dataset.edit);
  });

  // Hoja para cargar una serie
  function abrirSerie(i){
    const key = curKey(), ex = lib[key], v = ses.vals[ses.idx][i];
    editSet = i;
    $('#ssEx').textContent = ex.n; $('#ssTitle').textContent = 'Serie ' + (i + 1);
    $('#ssKgLbl').textContent = esTiempo(key) ? 'Peso extra (kg)' : 'Peso (kg)';
    $('#ssRepsLbl').textContent = esTiempo(key) ? 'Segundos' : 'Repeticiones';
    $('#ssKg').value = fmtN(v.kg || 0); $('#ssReps').value = fmtN(v.reps || 0);
    $('#ssPrev').textContent = 'La vez anterior: ' + ex.sets[i][0] + ' · Tu mejor marca: ' + fmtN(prevBest(key)) + ' ' + unidad(key);
    $('#ssDone').hidden = ses.done[ses.idx][i];
    $('#setSheet').hidden = false;
  }
  $$('[data-step-kg]').forEach(b => b.addEventListener('click', () => { const v = Math.max(0, (num($('#ssKg').value) || 0) + num(b.dataset.stepKg)); $('#ssKg').value = fmtN(v); }));
  $$('[data-step-reps]').forEach(b => b.addEventListener('click', () => { const step = esTiempo(curKey()) ? 5 * Math.sign(num(b.dataset.stepReps)) : num(b.dataset.stepReps); const v = Math.max(0, (num($('#ssReps').value) || 0) + step); $('#ssReps').value = fmtN(v); }));
  function guardarSerie(){
    const v = ses.vals[ses.idx][editSet];
    v.kg = num($('#ssKg').value) || 0; v.reps = num($('#ssReps').value) || 0;
    $('#setSheet').hidden = true;
  }
  $('#ssSave').addEventListener('click', () => { guardarSerie(); renderEx(); });
  $('#ssDone').addEventListener('click', () => { guardarSerie(); marcar(editSet, true); });
  $('#setSheet').addEventListener('click', e => { if (e.target.id === 'setSheet') $('#setSheet').hidden = true; });

  // Series sin marcar: preguntar antes de avanzar
  function faltantes(){ ensure(ses.idx); return ses.done[ses.idx].filter(x => !x).length; }
  function avanzar(){
    const d = rutinas[ses.rid].dias[ses.di];
    if (pendiente === 'next') { if (ses.idx < d.ex.length - 1) { ses.idx++; renderEx(); $('#entrenando .body').scrollTop = 0; } }
    else cerrarSesion();
    pendiente = null;
  }
  function pedirMotivo(accion){
    const n = faltantes();
    if (!n) { pendiente = accion; avanzar(); return; }
    pendiente = accion;
    $('#msTitle').textContent = n === 1 ? 'Te quedó 1 serie sin marcar' : 'Te quedaron ' + n + ' series sin marcar';
    $('#missSheet').hidden = false;
  }
  $('#msOpts').addEventListener('click', e => {
    const b = e.target.closest('[data-motivo]'); if (!b) return;
    const m = b.dataset.motivo; $('#missSheet').hidden = true;
    if (m === 'olvido') { ses.done[ses.idx] = ses.done[ses.idx].map(() => true); toast('Series marcadas como hechas'); }
    else {
      ses.motivos.push({ ej: curKey(), motivo: m, series: faltantes() });
      toast(m === 'dolor' ? 'Registrado. Si la molestia sigue, avisale a tu profe.' : m === 'maquina' ? 'Gracias. Avisamos a mantenimiento' : 'Registrado para ajustar tu próxima rutina');
    }
    avanzar();
  });
  $('#msBack').addEventListener('click', () => { $('#missSheet').hidden = true; pendiente = null; });
  $('#nextEx').addEventListener('click', () => {
    const d = rutinas[ses.rid].dias[ses.di];
    if (ses.idx < d.ex.length - 1) pedirMotivo('next');
  });
  $('#finish').addEventListener('click', () => { if (preview) { stopRest(); if (leadSaved) go('nuevo'); else $('#lpSave').click(); return; } pedirMotivo('finish'); });
  function terminar(){
    // Guardar la mejor marca de hoy de cada ejercicio hecho
    rutinas[ses.rid].dias[ses.di].ex.forEach((k, i) => {
      if (!ses.done[i] || !hist[k]) return;
      const ms = ses.vals[i].filter((_, j) => ses.done[i][j]).map(v => metric(k, v));
      if (!ms.length) return;
      const m = Math.max.apply(null, ms), h = hist[k], last = h[h.length - 1];
      if (last[0] === hoyLbl) last[1] = Math.max(last[1], m); else h.push([hoyLbl, m]);
      avKey = k;
    });
    const r = rutinas[ses.rid];
    if (ses.di === r.next) r.next = (r.next + 1) % r.dias.length;
    const sum = { min: Math.max(1, Math.round(secs / 60)), series: 0, total: 0, kg: 0 };
    rutinas[ses.rid].dias[ses.di].ex.forEach((k, i) => { if (!ses.vals[i]) { sum.total += lib[k].sets.length; return; } sum.total += lib[k].sets.length; ses.vals[i].forEach((v, j) => { if (ses.done[i] && ses.done[i][j]) { sum.series++; if (!esTiempo(k)) sum.kg += (v.kg || 0) * (v.reps || 0); } }); });
    if (modo !== 'ppu') { cargaHist[cargaHist.length - 1] += sum.kg; showSum(sum); semSesion(); MOM = 'despues'; sesHecha = true; syncMomPick(); renderForma(); renderHoy(); renderAcc(); }
    stopRest(); renderRoutines(); renderToday(); renderAvance(); renderRecords(); renderProg();
    if (modo === 'ppu') renderPpuTrain(); else renderDesafios();
    go(modo === 'ppu' ? 'ppuTrain' : 'progreso'); toast(feelMsg || (modo !== 'ppu' && Object.keys(ses.prs).length ? '¡Récord! Guardado en tu progreso' : 'Entrenamiento guardado')); feelMsg = null;
  }

//#bloque 080
  // ===== Animación del ejercicio: maniquí 3D =====
  const rad = a => a * Math.PI / 180;
  const mix = (a, b, p) => a + (b - a) * p;
  const L3 = 0.45;
  let curEx = null, playing = false, t0 = 0, frozenP = 0.35, rig = null, lastW = 0;

  function build3D(){
    const host = $('#fig3d');
    if (!window.THREE) { host.innerHTML = '<p class="small muted" style="padding:24px;text-align:center">No se pudo cargar el visor 3D en este dispositivo.</p>'; return; }
    const T = THREE, W = host.clientWidth || 320, H = host.clientHeight || 240;
    const renderer = new T.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W, H);
    if (renderer.outputEncoding !== undefined) renderer.outputEncoding = T.sRGBEncoding;
    host.appendChild(renderer.domElement); lastW = W;
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(30, W / H, 0.1, 50);
    scene.add(new T.HemisphereLight(0xdfe7f5, 0x161b24, 0.85));
    const key = new T.DirectionalLight(0xffffff, 0.95); key.position.set(2, 3, 2); scene.add(key);
    const rimL = new T.DirectionalLight(0x9fc2ff, 0.5); rimL.position.set(-2, 2, -2.5); scene.add(rimL);
    const floor = new T.Mesh(new T.CircleGeometry(1.25, 48), new T.MeshBasicMaterial({ color:0x1d2430 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const geo = new T.SphereGeometry(1, 28, 20);
    const skin = new T.MeshStandardMaterial({ color:0x8a93a3, roughness:0.55, metalness:0.05 });
    const musP = new T.MeshStandardMaterial({ color:0x7a1d57, emissive:0xff3fb4, emissiveIntensity:0.2, roughness:0.45 });
    const musS = new T.MeshStandardMaterial({ color:0x4d5f22, emissive:0x9cc43a, emissiveIntensity:0.1, roughness:0.5 });
    const steel = new T.MeshStandardMaterial({ color:0xd8dde6, metalness:0.7, roughness:0.3 });
    const dark = new T.MeshStandardMaterial({ color:0x262c36, roughness:0.7 });
    const muscles = [];
    const ell = (par, sx, sy, sz, x, y, z, m) => { const o = new T.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); par.add(o); return o; };
    const mus = (k, par, sx, sy, sz, x, y, z, rz) => { const o = ell(par, sx, sy, sz, x, y, z, skin); if (rz) o.rotation.z = rz; muscles.push({ k, o }); return o; };

    const root = new T.Group(); root.rotation.y = -0.75; scene.add(root);
    const pelvis = new T.Group(); root.add(pelvis);
    ell(pelvis, 0.17, 0.11, 0.12, 0, 0, 0, skin);
    [-1, 1].forEach(s => mus('gluteos', pelvis, 0.09, 0.09, 0.06, s * 0.08, -0.03, -0.085));
    const spine = new T.Group(); pelvis.add(spine);
    ell(spine, 0.15, 0.15, 0.10, 0, 0.15, 0, skin);
    ell(spine, 0.20, 0.22, 0.13, 0, 0.38, 0, skin);
    ell(spine, 0.05, 0.07, 0.05, 0, 0.61, 0, skin);
    ell(spine, 0.10, 0.12, 0.11, 0, 0.73, 0.02, skin);
    mus('abdomen', spine, 0.09, 0.14, 0.04, 0, 0.17, 0.075);
    [-1, 1].forEach(s => {
      mus('pecho', spine, 0.085, 0.07, 0.04, s * 0.09, 0.44, 0.105);
      mus('dorsales', spine, 0.075, 0.17, 0.04, s * 0.11, 0.33, -0.1, -s * 0.25);
    });
    mus('trapecio', spine, 0.13, 0.07, 0.04, 0, 0.53, -0.09);
    const arms = {}, legs = {}, hands = {};
    [-1, 1].forEach(s => {
      const sh = new T.Group(); sh.position.set(s * 0.25, 0.52, 0); spine.add(sh);
      mus('hombros', sh, 0.078, 0.078, 0.078, 0, 0, 0);
      ell(sh, 0.055, 0.16, 0.055, 0, -0.15, 0, skin);
      mus('biceps', sh, 0.04, 0.1, 0.035, 0, -0.16, 0.035);
      mus('triceps', sh, 0.04, 0.1, 0.035, 0, -0.15, -0.035);
      const el = new T.Group(); el.position.set(0, -0.31, 0); sh.add(el);
      mus('antebrazo', el, 0.047, 0.14, 0.047, 0, -0.14, 0);
      ell(el, 0.04, 0.05, 0.03, 0, -0.3, 0, skin);
      const hand = new T.Object3D(); hand.position.set(0, -0.3, 0); el.add(hand);
      arms[s] = { sh, el }; hands[s] = hand;
      const hip = new T.Group(); hip.position.set(s * 0.1, -0.05, 0); pelvis.add(hip);
      ell(hip, 0.085, 0.24, 0.09, 0, -0.22, 0, skin);
      mus('cuads', hip, 0.06, 0.18, 0.04, 0, -0.22, 0.06);
      mus('isquios', hip, 0.06, 0.18, 0.04, 0, -0.22, -0.06);
      const kn = new T.Group(); kn.position.set(0, -L3, 0); hip.add(kn);
      ell(kn, 0.062, 0.23, 0.066, 0, -0.22, 0, skin);
      ell(kn, 0.05, 0.035, 0.11, 0, -0.46, 0.06, skin);
      legs[s] = { hip, kn };
    });

    // Equipamiento
    const mkDb = () => { const g = new T.Group(); const h = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.18, 12), steel); g.add(h); [-0.075, 0.075].forEach(y => { const p = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.035, 20), dark); p.position.y = y; g.add(p); }); return g; };
    const dbs = { '-1': mkDb(), '1': mkDb() }; hands[-1].add(dbs['-1']); hands[1].add(dbs['1']);
    const goblet = mkDb(); goblet.scale.set(1.4, 1.4, 1.4); root.add(goblet);
    const barbell = new T.Group(); root.add(barbell);
    { const rod = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1.5, 16), steel); rod.rotation.z = Math.PI / 2; barbell.add(rod);
      [-0.6, 0.6].forEach(x => { const pl = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.045, 36), dark); pl.rotation.z = Math.PI / 2; pl.position.x = x; barbell.add(pl); }); }
    const cable = new T.Group(); root.add(cable);
    const cbar = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1.0, 16), steel); cbar.rotation.z = Math.PI / 2; cable.add(cbar);
    const cline = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 1, 8), steel); root.add(cline);
    const seat = new T.Mesh(new T.BoxGeometry(0.5, 0.08, 0.45), dark); seat.position.set(0, 0.46, -0.02); root.add(seat);
    const seatLeg = new T.Mesh(new T.BoxGeometry(0.08, 0.42, 0.08), dark); seatLeg.position.set(0, 0.21, -0.02); root.add(seatLeg);

    // Arrastrar para girar (vertical sigue haciendo scroll)
    let drag = null;
    host.addEventListener('pointerdown', e => { drag = e.clientX; });
    host.addEventListener('pointermove', e => { if (drag !== null) { root.rotation.y += (e.clientX - drag) * 0.012; drag = e.clientX; } });
    const end = () => { drag = null; };
    host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end); host.addEventListener('pointerleave', end);

    rig = { T, renderer, scene, cam, root, pelvis, spine, arms, legs, hands, muscles, skin, musP, musS, dbs, goblet, barbell, cable, cline, seat, seatLeg, host };
  }

  // Posturas (ángulos en grados). Ver convenciones: brazo y pierna cuelgan; x>0 lleva hacia atrás.
  function stand(a, k){ const A = rad(a), K = rad(a + k); return { y: 0.10 + L3 * (Math.cos(A) + Math.cos(K)), z: L3 * (Math.sin(A) + Math.sin(K)) }; }
  function setLegs(a, k){ [-1, 1].forEach(s => { rig.legs[s].hip.rotation.set(rad(a), 0, 0); rig.legs[s].kn.rotation.set(rad(k), 0, 0); }); }
  function setArmsX(x, e){ [-1, 1].forEach(s => { rig.arms[s].sh.rotation.set(rad(x), 0, 0); rig.arms[s].el.rotation.set(rad(e), 0, 0); }); }
  function setArmsZ(g, extraZ){ [-1, 1].forEach(s => { rig.arms[s].sh.rotation.set(0, 0, rad(s * g)); rig.arms[s].el.rotation.set(0, 0, rad(s * (extraZ != null ? extraZ : 180 - g))); }); }
  const poses = {
    squat(p){ const a = -95 * p, k = 130 * p, sp = 15 + 30 * p, f = stand(a, k);
      rig.pelvis.rotation.set(0, 0, 0); rig.pelvis.position.set(0, f.y, f.z); rig.spine.rotation.x = rad(sp);
      setLegs(a, k); setArmsX(-35 - sp, -120); return { eq:'goblet', target:0.7 }; },
    bridge(p){ rig.pelvis.rotation.set(rad(-90 - 28 * p), 0, 0); rig.pelvis.position.set(0, 0.12 + 0.26 * p, 0.15); rig.spine.rotation.x = 0;
      setLegs(mix(-45, 20, p), mix(108, 80, p)); [-1, 1].forEach(s => { rig.arms[s].sh.rotation.set(rad(28 * p), 0, rad(s * 8)); rig.arms[s].el.rotation.set(0, 0, 0); }); return { eq:null, target:0.3 }; },
    plank(p){ rig.pelvis.rotation.set(rad(78 + 1.5 * (p - 0.5)), 0, 0); rig.pelvis.position.set(0, 0.30, 0.12); rig.spine.rotation.x = 0;
      setLegs(0, 0); setArmsX(-78, -90); return { eq:null, target:0.3 }; },
    row(p){ const a = -20, k = 35, f = stand(a, k);
      rig.pelvis.rotation.set(0, 0, 0); rig.pelvis.position.set(0, f.y, f.z - 0.05); rig.spine.rotation.x = rad(55);
      setLegs(a, k); setArmsX(70 * p - 55, -60 * p); return { eq:'barbell', target:0.72 }; },
    pulldown(p){ rig.pelvis.rotation.set(0, 0, 0); rig.pelvis.position.set(0, 0.58, 0); rig.spine.rotation.x = rad(-8);
      setLegs(-90, 90); setArmsZ(mix(165, 45, p)); return { eq:'cable', target:0.95 }; },
    press(p){ const f = stand(0, 0); rig.pelvis.rotation.set(0, 0, 0); rig.pelvis.position.set(0, f.y, 0); rig.spine.rotation.x = 0;
      setLegs(0, 0); setArmsZ(mix(95, 165, p)); return { eq:'dbx', target:0.95 }; },
    curl(p){ const f = stand(0, 0); rig.pelvis.rotation.set(0, 0, 0); rig.pelvis.position.set(0, f.y, 0); rig.spine.rotation.x = rad(3);
      setLegs(0, 0); setArmsX(4, -140 * p); return { eq:'dbz', target:0.8 }; }
  };
  const tmpA = () => new rig.T.Vector3();
  function placeEquip(eq){
    const { root, hands, barbell, cable, cline, goblet, seat, seatLeg, dbs } = rig;
    barbell.visible = eq === 'barbell'; cable.visible = cline.visible = eq === 'cable'; goblet.visible = eq === 'goblet';
    seat.visible = seatLeg.visible = eq === 'cable';
    [-1, 1].forEach(s => { dbs[s].visible = eq === 'dbx' || eq === 'dbz'; dbs[s].rotation.set(eq === 'dbz' ? Math.PI / 2 : 0, 0, eq === 'dbx' ? Math.PI / 2 : 0); });
    if (eq === 'barbell' || eq === 'cable' || eq === 'goblet') {
      root.updateMatrixWorld(true);
      const a = hands[-1].getWorldPosition(tmpA()), b = hands[1].getWorldPosition(tmpA());
      const m = a.add(b).multiplyScalar(0.5); root.worldToLocal(m);
      const o = eq === 'barbell' ? barbell : eq === 'cable' ? cable : goblet;
      o.position.copy(m);
      if (eq === 'cable') { const top = 2.4, h = top - m.y; cline.position.set(m.x, m.y + h / 2, m.z); cline.scale.set(1, h, 1); }
    }
  }
  function paintMuscles(ex, p){
    rig.muscles.forEach(({ k, o }) => { o.material = ex.mus.includes(k) ? rig.musP : ex.sec.includes(k) ? rig.musS : rig.skin; });
    const plank = ex.anim === 'plank';
    rig.musP.emissiveIntensity = plank ? 0.45 + 0.7 * p : 0.18 + 1.1 * p;
    rig.musS.emissiveIntensity = plank ? 0.2 + 0.3 * p : 0.08 + 0.5 * p;
  }
  function draw3D(p){
    if (!rig || !curEx) return;
    if (!poses[curEx.anim]) return;   // T40: un ejercicio sin dibujo no tiene demostración 3D (la caja no la usa; medido el 4/12)
    const r = poses[curEx.anim](p);
    placeEquip(r.eq); paintMuscles(curEx, p);
    const tgt = r.target, lying = tgt < 0.5;
    rig.cam.position.set(lying ? 2.9 : 2.7, lying ? 1.5 : 1.45 + (tgt - 0.75), lying ? 2.6 : 2.5);
    rig.cam.lookAt(0, tgt, 0);
    rig.renderer.render(rig.scene, rig.cam);
  }
  function resize3D(){
    if (!rig) return; const W = rig.host.clientWidth, H = rig.host.clientHeight;
    if (W && H && W !== lastW) { rig.renderer.setSize(W, H); rig.cam.aspect = W / H; rig.cam.updateProjectionMatrix(); lastW = W; }
  }
  const PER = 2800;
  function setAnim(ex){
    curEx = ex;
    $$('#bodymap .m').forEach(m => { const k = m.dataset.m; m.setAttribute('class', 'm' + (ex.mus.includes(k) ? ' p' : ex.sec.includes(k) ? ' s' : '')); });
    $('#musTxt').textContent = ex.mus.map(k => musName[k]).join(' · ');
    $('#cue').textContent = playing ? ex.cues[0] : 'Arrastrá para girar · tocá Play';
    $('#repN').textContent = 'Rep ' + (playing ? 1 : 0);
    if (playing) t0 = performance.now();
    frozenP = 0.35; requestAnimationFrame(() => { resize3D(); draw3D(playing ? 0 : frozenP); });
  }
  function loop3D(now){
    if (rig && curEx && rig.host.offsetParent !== null) {
      resize3D();
      const t = (now - t0) / PER;
      const p = playing ? 0.5 - 0.5 * Math.cos(2 * Math.PI * (t % 1)) : frozenP;
      draw3D(p);
      if (playing) { $('#cue').textContent = curEx.cues[(t % 1) < 0.5 ? 0 : 1]; $('#repN').textContent = 'Rep ' + (Math.floor(t) + 1); }
    }
    requestAnimationFrame(loop3D);
  }
  $('#animPlay').addEventListener('click', () => {
    const now = performance.now();
    if (playing) { const t = (now - t0) / PER; frozenP = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t % 1)); playing = false; $('#cue').textContent = 'Pausado · arrastrá para girar'; }
    else { t0 = now; playing = true; }
    $('#animPlay').querySelector('span').textContent = playing ? 'Pausa' : 'Play';
    $('#animPlay').querySelector('svg').innerHTML = playing ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M7 4.5v15l12-7.5z"/>';
  });
  // El 3D no se descarga al abrir la app: arranca como vista fija y se activa con un toque
  function enable3D(){
    if (rig) return;
    const off = $('#figOff');
    off.innerHTML = '<div class="spin" aria-hidden="true"></div><span class="small muted">Cargando 3D…</span>';
    const fail = () => { off.innerHTML = '<span class="small muted" style="line-height:1.45">No se pudo cargar el 3D. Revisá tu conexión y probá de nuevo.</span><button class="btn ghost sm" id="fig3dOn" style="width:auto;padding:0 20px">Reintentar</button>'; rig = null; };
    const build = () => { try { build3D(); if (!rig) return fail(); off.hidden = true; $('#cue').hidden = false; $('#repN').hidden = false; $('#animPlay').hidden = false; if (curEx) setAnim(curEx); } catch (e) { fail(); } };
    if (window.THREE) return build();
    const sc = document.createElement('script'); sc.src = 'js/vendor/three.min.js?v=' + (typeof V !== 'undefined' ? V : '72'); sc.onload = build; sc.onerror = fail; document.head.appendChild(sc);
  }
  $('#figOff').addEventListener('click', e => { if (e.target.closest('#fig3dOn')) enable3D(); });
  requestAnimationFrame(loop3D);


  renderRoutines(); renderToday();

  let restLeft = 0, restTimer;
  const fmt = s => Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  function startRest(s){ restLeft = s; $('#rest').classList.add('live'); paintRest(); clearInterval(restTimer); restTimer = setInterval(() => { restLeft--; paintRest(); if (restLeft <= 0) { stopRest(); toast('Descanso terminado'); } }, 1000); }
  function stopRest(){ clearInterval(restTimer); $('#rest').classList.remove('live'); restLeft = 0; $('#restT').textContent = '1:30'; }
  function paintRest(){ $('#restT').textContent = fmt(Math.max(0, restLeft)); }
  $('#restMinus').addEventListener('click', () => { if (restLeft > 0) { restLeft = Math.max(0, restLeft - 15); paintRest(); } });
  $('#restPlus').addEventListener('click', () => { if (restLeft > 0) { restLeft += 15; paintRest(); } else startRest(15); });

  let secs = 32*60 + 14, clockTimer;
  function startClock(){ if (clockTimer) return; clockTimer = setInterval(() => { secs++; $('#clock').textContent = fmt(secs); }, 1000); }

//#bloque 150
  // ===== ¿Cómo te sentiste? =====
  const caras = ['M8 16.5q4-3 8 0','M8.5 16q3.5-1.5 7 0','M8.5 15.5h7','M8.5 14.5q3.5 1.8 7 0','M8 14q4 3.5 8 0'];
  const feelCol = ['#f6485d','#ff7a45','#f5a623','#8fd13a','#6fbf1f'], feelLbl = ['Muy mal','Mal','Normal','Bien','Genial'];
  $('#feelOpts').innerHTML = caras.map((m, i) => '<button type="button" data-feel="' + (i + 1) + '"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="' + feelCol[i] + '" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="' + feelCol[i] + '"/><circle cx="15" cy="10" r=".9" fill="' + feelCol[i] + '"/><path d="' + m + '"/></svg>' + feelLbl[i] + '</button>').join('');
  let sesN = 0;
  function cerrarSesion(){
    const micro = sesN % 2 === 1; sesN++;
    $('#fsTitle').textContent = micro ? '¿Te sirvió la rutina de hoy?' : '¿Cómo te sentiste hoy?';
    $('#fsSub').textContent = micro ? 'Un toque. Nos ayuda a mejorar las rutinas.' : 'Un toque. ' + (rutEstado().profe ? 'Le llega a ' + pN() + ' con tu sesión.' : 'Queda en tu registro.');   // T37: lo que pasa, no que lo vio
    $('#feelOpts').hidden = micro; $('#microOpts').hidden = !micro;
    $('#feelSheet').hidden = false;
  }
  $('#microOpts').addEventListener('click', e => {
    const b = e.target.closest('[data-micro]'); if (!b) return;
    $('#feelSheet').hidden = true; ses.rutinaUtil = b.dataset.micro;
    feelMsg = b.dataset.micro === 'no' ? 'Gracias. Tu profe la va a revisar' : null;
    terminar();
  });
  $('#feelOpts').addEventListener('click', e => {
    const b = e.target.closest('[data-feel]'); if (!b) return;
    const n = +b.dataset.feel; ses.feel = n; lastFeel = n; $('#feelSheet').hidden = true;
    feelMsg = n <= 2 ? 'Gracias. La próxima sesión va más liviana' : null;
    terminar();
  });
  $('#feelSkip').addEventListener('click', () => { $('#feelSheet').hidden = true; terminar(); });

//#bloque 170
  // ===== Clases (agenda de ejemplo; en producción sale de la agenda de EVO) =====
  const clasesBase = [ ['07:30','Funcional','Carla','Sarmiento',20,12], ['09:00','Yoga','Sofía','Sarmiento',16,9], ['12:30','Spinning','Diego','López y Planes',25,25], ['18:00','Funcional','Carla','Sarmiento',20,20], ['19:00','Spinning','Diego','Sarmiento',25,17], ['19:30','Localizada','Lucas','Corrientes',18,7], ['20:30','Boxeo recreativo','Martín','Santa Ana',14,10] ];
  let cDay = 1, cFil = 'mia';
  const reservas = new Set(['1-4']), espera = new Set();
  const clasesDe = n => clasesBase.map((c, i) => ({ id:n + '-' + i, h:c[0], n:c[1], prof:c[2], sede:c[3], cap:c[4], ocup:Math.max(0, Math.min(c[4], c[5] + ((n * 7 + i * 3) % 6) - 2)) }));
  const claseId = id => { const [n, i] = id.split('-').map(Number); return Object.assign({ dia:n }, clasesDe(n)[i]); };
  function renderClases(){
    $('#clsDays').innerHTML = [0,1,2,3,4].map(n => '<button class="opt" data-cday="' + n + '" aria-pressed="' + (n === cDay) + '" style="min-height:44px;font-size:13px">' + diaLbl(n) + '</button>').join('');
    const list = clasesDe(cDay).filter(c => cFil === 'todas' || c.sede === miSede);
    $('#clsList').innerHTML = list.length ? list.map(c => {
      const res = reservas.has(c.id), esp = espera.has(c.id), libres = c.cap - c.ocup, lleno = !res && libres <= 0;
      const est = res ? '<span class="small lvt low">Tenés tu lugar</span>' : lleno ? '<span class="small lvt full">' + (esp ? 'Estás en lista de espera' : 'Clase llena') + '</span>' : '<span class="small ' + (libres <= 3 ? 'lvt mid' : 'muted') + '">' + (libres === 1 ? 'Queda 1 lugar' : 'Quedan ' + libres + ' lugares') + '</span>';
      const acc = res ? ['cancel', 'Cancelar', ''] : lleno ? (esp ? ['salir', 'Salir', ''] : ['avisar', 'Avisarme', '']) : ['reservar', 'Reservar', 'go'];
      return '<div class="cls' + (res ? ' res' : '') + '"><span class="t">' + c.h + '</span><span class="stack" style="gap:2px;flex:1;min-width:0"><span style="font-weight:700">' + c.n + '</span><span class="small muted">' + c.prof + ' · ' + c.sede + '</span>' + est + '</span><button data-cls="' + c.id + '" data-acc="' + acc[0] + '" class="' + acc[2] + '">' + acc[1] + '</button></div>';
    }).join('') : '<p class="muted" style="text-align:center">No hay clases este día.</p>';
    const mis = [...reservas].map(claseId).sort((a, b) => a.dia - b.dia || a.h.localeCompare(b.h));
    $('#myRes').innerHTML = mis.length ? '<span class="lbl">Tus reservas</span>' + mis.map(c => '<div class="note"><span><strong>' + diaLbl(c.dia) + ' · ' + c.h + '</strong> · ' + c.n + ' en ' + c.sede + '</span></div>').join('') : '';
    const nx = mis[0], card = $('#nextCls'); card.hidden = true; // Viva no tiene clases
    if (false) card.innerHTML = '<div class="between"><span class="lbl">Tu próxima clase</span><button class="link lime" data-go="clases" style="padding:0;font-size:14px">Ver clases</button></div><span class="h2">' + diaLbl(nx.dia) + ' · ' + nx.h + ' · ' + nx.n + '</span><span class="small muted">Prof. ' + nx.prof + ' · Sede ' + nx.sede + '</span>';
  }
  $('#clsDays').addEventListener('click', e => { const b = e.target.closest('[data-cday]'); if (b) { cDay = +b.dataset.cday; renderClases(); } });
  $('#clsFil').addEventListener('click', e => { const b = e.target.closest('[data-cfil]'); if (b) { cFil = b.dataset.cfil; renderClases(); } });
  $('#clsList').addEventListener('click', e => {
    const b = e.target.closest('[data-cls]'); if (!b) return;
    const id = b.dataset.cls, a = b.dataset.acc;
    if (a === 'cancel') { reservas.delete(id); toast('Cancelaste tu reserva'); }
    else if (a === 'avisar') { espera.add(id); toast('Te avisamos si se libera un lugar'); }
    else if (a === 'salir') { espera.delete(id); toast('Saliste de la lista de espera'); }
    else { reservas.add(id); toast('¡Reservado! Te recordamos 1 h antes'); }
    renderClases();
  });

//#bloque 200
  // ===== Asesor IA: mapa de recuperación, correcciones del profe y ajuste por sensación =====
  if ($('#recMap')) $('#recMap').innerHTML = $('#bodymap').innerHTML;
  const recState = { cuads:'mid', gluteos:'mid', isquios:'mid', abdomen:'ok', dorsales:'ok', trapecio:'ok', biceps:'ok', triceps:'ok', hombros:'ok', pecho:'ok', antebrazo:'ok' };
  $$('#recMap .m').forEach(m => m.setAttribute('class', 'm ' + (recState[m.dataset.m] || '')));
  const correcciones = [ { ex:'Sentadilla goblet', fecha:'Sáb', txt:'Bajá un poco más y mantené el pecho arriba. ¡La espalda está perfecta!', ok:true } ];
  function renderCorr(){
    $('#corrList').innerHTML = correcciones.map(c => '<div class="note" style="align-items:flex-start"><span class="avatar" style="width:30px;height:30px;font-size:11px">LP</span><span class="stack" style="gap:2px"><span class="small" style="font-weight:700">' + c.ex + ' · ' + c.fecha + '</span><span class="small">' + (c.ok ? '"' + c.txt + '"' : 'Video enviado. Lucas te responde en 48 h.') + '</span></span></div>').join('');
  }
  $('#vidBtn').addEventListener('click', () => $('#vidFile').click());
  $('#vidFile').addEventListener('change', e => {
    if (!e.target.files || !e.target.files[0]) return;
    correcciones.unshift({ ex:lib[curKey()].n, fecha:'Hoy', ok:false }); e.target.value = ''; renderCorr();
    toast('Video enviado a Prof. Lucas');
  });

//#bloque 300
  // ===== v41 · Entrenar (claude/instruccion-prototipo-entrenar.md): Hoy, modo sala y cierre =====
  // Datos de la demo con la forma de EVO (ejercicios y cargas a validar por los profes de Viva)
  const ACT_B = [['Movilidad de hombros con banda', '10 por lado'], ['Escápulas en la pared', '12'], ['Bisagra de cadera', '10'], ['Plancha', '20 s']];
  // T17 · activación de 5 minutos sin accesorios para quien arranca (borrador: la valida el profe) y el cómo de cada movimiento
  const ACT_NUEVO = [['Marcha en el lugar', '1 min', 'Levantá las rodillas a la altura de la cadera y acompañá con los brazos.'], ['Círculos de hombros', '10 por lado', 'Brazos al costado: dibujá círculos grandes, despacio.'], ['Bisagra de cadera', '10', 'Rodillas apenas flexionadas: llevá la cadera atrás con la espalda derecha y volvé.'], ['Sentadilla al banco', '10', 'Sentate apenas en el banco y levantate empujando con los talones.'], ['Plancha con rodillas apoyadas', '20 s', 'Codos debajo de los hombros; el cuerpo en línea de las rodillas a la cabeza.']];
  const ACT_COMO = { 'Movilidad de hombros con banda':'Con la banda tomada ancha, pasala de adelante hacia atrás por arriba de la cabeza, sin doblar los codos.', 'Escápulas en la pared':'Espalda contra la pared y brazos en W: subilos y bajalos sin despegar los codos.', 'Bisagra de cadera':'Rodillas apenas flexionadas: llevá la cadera atrás con la espalda derecha y volvé.', 'Plancha':'Codos debajo de los hombros, el cuerpo en línea recta; la cadera no cae.' };
  const SALA_B = {
    act:{ min:8, items:ACT_B },
    fue:[
      { k:'remo', n:'Remo sentado', maq:'remo', zona:'Zona espalda · al fondo, a la izquierda', sr:3, rep:12, kg:42.5, prev:40, t:270, ctl:'Bajá en 2 o 3 segundos sin soltar el peso', tempo:[3,1,1,0], mirar:['Espalda derecha: no vayas para atrás', 'Llevá los codos pegados hasta el final'], alt:[{ n:'Remo con apoyo de pecho', zona:'Zona espalda · al fondo, a la derecha', kg:35, maq:'remo' }, { n:'Remo en polea baja', zona:'Zona poleas · junto a la columna', kg:40, maq:'polea' }], acc:{ n:'Agarre triangular', ico:'tri', alt:'Barra corta', altArt:'la barra corta', altIco:'corta' } },
      { k:'jalon', n:'Jalón al pecho', maq:'jalon', zona:'Zona espalda · al fondo, al centro', sr:3, rep:12, kg:45, prev:45, t:270, ctl:'Llevá la barra al pecho sin balancearte', tempo:[3,0,1,0], mirar:['Pecho arriba: la barra va a la clavícula', 'Subí controlando, que no te tire'], alt:[{ n:'Jalón con agarre neutro', zona:'Zona espalda · al fondo, al centro', kg:42.5, maq:'jalon' }, { n:'Dominadas asistidas', zona:'Zona espalda · contra la pared', kg:null, maq:'jalon' }], acc:{ n:'Barra larga', ico:'barra', alt:'Agarre triangular', altArt:'el agarre triangular', altIco:'tri' }, hombro:{ n:'Remo con apoyo de pecho', zona:'Zona espalda · al fondo, a la derecha', kg:35, maq:'remo' } },
      { k:'pecho', n:'Press de pecho en máquina', maq:'generic', zona:'Zona pecho · junto a la entrada', sr:3, rep:12, kg:30, prev:30, t:240, ctl:'Bajá en 2 segundos y empujá sin trabar los codos', tempo:[2,0,1,0], mirar:['La espalda apoyada en el respaldo', 'Las manos a la altura del pecho'], alt:[{ n:'Press con mancuernas en banco', zona:'Zona peso libre', kg:12, maq:'generic' }, { n:'Flexiones con apoyo en el banco', zona:'Zona peso libre', kg:null, maq:'generic' }] },
      { k:'curl', n:'Curl de bíceps en máquina', maq:'curl', zona:'Zona brazos · junto a los espejos', sr:3, rep:12, kg:20, prev:20, t:240, ctl:'Despacio, sin despegar los codos del apoyo', tempo:[3,0,1,1], mirar:['Los codos quietos en el apoyo', 'Bajá hasta estirar casi del todo'], alt:[{ n:'Curl con mancuernas', zona:'Zona peso libre', kg:10, maq:'curl' }, { n:'Curl en polea', zona:'Zona poleas · junto a la columna', kg:15, maq:'polea' }] }
    ],
    car:{ maq:'Cinta', min:12, txt:'caminata en subida', zona:'Zona cardio · frente a las ventanas' }
  };
  const ALT_G = { sentadilla:['Prensa de piernas', 'Sentadilla en máquina Smith'], puente:['Hip thrust en máquina', 'Puente a una pierna'], plancha:['Plancha con rodillas apoyadas', 'Dead bug en colchoneta'], press:['Press de hombros en máquina', 'Press con mancuernas sentado'] };
  var SALA = null, CORTO = false, CUIDA = null;
  // v42 · cuidar completo y estados de la demo (instrucción de Entrenar, secciones 7 y 11)
  // MOLESTIA: la molestia guardada con consentimiento (dato de salud). CUIDA: lo que se cuida HOY. CHK: la respuesta de hoy.
  var MOLESTIA = null, PEOR = false, CHK = null, RESOLVER = false, AVISO_PROFE = false;
  var ETAPA = 'normal', EXP = 'arranco', SALA_LLENA = false, SIN_SENAL = false, NOENT = false, LIM = {}, CIERRE_K = [], CIERRE_REC = null, ALT_KG = false;
  var esMenor = () => ETAPA === 'menor';
  var zonaTxt = z => z === 'Otra' ? 'lo que nos contaste' : 'tu ' + String(z).toLowerCase();
  // La carga sugerida no sube: primeras 4 semanas (Arranco), al volver de una pausa, con molestia y en menores (va la del profe)
  var noSube = () => EXP === 'arranco' || ETAPA === 'vuelvo' || ETAPA === 'menor' || !!CUIDA || !!MOLESTIA;
  function chkReset(){
    prep.done = false; prep.skip = false; prep.resp = {}; prep.score = null;
    CHK = null; PEOR = false; RESOLVER = false; AVISO_PROFE = false;
    CUIDA = MOLESTIA && !esMenor() ? MOLESTIA.zona : null; // con una molestia guardada, por defecto se cuida
  }
  function chkHtml(enSala){
    const zq = MOLESTIA && !esMenor();
    const q = zq ? '¿Cómo está ' + zonaTxt(MOLESTIA.zona) + ' hoy?' : '¿Cómo venís hoy?';
    const op = zq ? [['bien', 'Bien'], ['igual', 'Igual'], ['peor', 'Peor']] : [['todo', 'Con todo'], ['normal', 'Normal'], ['sinen', 'Sin energía'], ['cuidar', 'Con algo para cuidar']];
    const h = '<div class="between' + (enSala || zq ? '' : ' chkcab') + '"><span class="schq">' + (enSala || zq ? q : '') + '</span><button class="link lime" data-ck="skip" style="min-height:44px;padding:0 4px;font-size:14px">Saltear</button></div>' +
      '<div class="opts ' + (zq ? 'g3' : 'g2') + ' chkopts">' + op.map(o => '<button class="opt" data-ck="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>';
    return enSala ? '<div class="schk">' + h + '</div>' : h;
  }
  function chkFuHtml(){
    if (RESOLVER) return '<div class="schk chkfu"><span class="schq">¿Lo damos por resuelto?</span><span class="small muted">Dos veces seguidas nos dijiste que está bien.</span><div class="grid2" style="gap:8px"><button class="btn sm" data-fu="res">Sí</button><button class="btn ghost sm" data-fu="nores">Todavía no</button></div></div>';
    if (AVISO_PROFE) return '<div class="schk chkfu"><span class="schq">¿Le avisamos a tu profe?</span><div class="grid2" style="gap:8px"><button class="btn sm" data-fu="avisa">Avisale a ' + pN() + '</button><button class="btn ghost sm" data-fu="noavisa">No, gracias</button></div></div>';
    return '';
  }
  function salaRehacer(){ if (!SALA) return; const k = SALA, N = salaNew(); N.step = k.step; N.actDone = k.actDone; N.saludo = k.saludo; N.t0 = k.t0; N.tIni = k.tIni; N.pzTot = k.pzTot; N.chk = false; SALA = N; }
  function chkFin(v){
    const x = { todo:20, normal:13, sinen:5, bien:17, igual:13, peor:8, cuidar:13, profe:13, menor:13 }[v];
    if (v === 'skip') { prep.skip = true; CHK = 'skip'; }
    else { prep.resp = { pSueno:x, pDolor:x, pEnergia:x }; prep.skip = false; CHK = v; }
    if (SALA) { SALA.chk = false; salaRehacer(); }
    calcPrep(); renderEntHoy(); if (SALA && salaVis()) renderSala();
  }
  function chkAnswer(v){
    if (v === 'cuidar') {
      if (esMenor()) { $('#salaSheetIn').innerHTML = '<span class="h2">Contale a tu profe</span><span class="muted" style="line-height:1.45">Le dejamos el aviso para que lo hablen en la sala. No guardamos nada de esto.</span><button class="btn" data-mz="avisa">Avisale a ' + pN() + '</button><button class="btn ghost" data-mz="no">Ahora no</button>'; $('#salaSheet').hidden = false; return; }
      $('#salaSheetIn').innerHTML = '<span class="h2">¿Qué querés cuidar hoy?</span><span class="muted" style="line-height:1.45">Hoy armamos la sesión sin cargar esa zona. Es solo por hoy, salvo que nos pidas recordarlo.</span><div class="opts g2" id="sZona">' + ['Hombro', 'Codo', 'Muñeca', 'Espalda', 'Cadera', 'Rodilla', 'Tobillo', 'Otra'].map(z => '<button class="opt" data-z="' + z + '">' + z + '</button>').join('') + '</div><button class="link lime" data-z="profe" style="min-height:44px">Prefiero hablarlo con mi profe</button>'; $('#salaSheet').hidden = false; return;
    }
    if (v === 'bien') { MOLESTIA.bien = (MOLESTIA.bien || 0) + 1; CUIDA = null; PEOR = false; RESOLVER = MOLESTIA.bien >= 2; }
    if (v === 'igual') { MOLESTIA.bien = 0; CUIDA = MOLESTIA.zona; PEOR = false; }
    if (v === 'peor') { MOLESTIA.bien = 0; CUIDA = MOLESTIA.zona; PEOR = true; AVISO_PROFE = true; }
    chkFin(v);
    if (v === 'sinen' && !CORTO) toast('¿Pocas pilas? En Hoy tenés la versión de 30 min');
    if (v === 'peor') toast('Hoy evitamos lo que carga ' + zonaTxt(CUIDA));
  }
  function chkClick(e){
    const ck = e.target.closest('[data-ck]'); if (ck) { chkAnswer(ck.dataset.ck); return true; }
    const fu = e.target.closest('[data-fu]'); if (!fu) return false;
    const v = fu.dataset.fu, zt = MOLESTIA ? zonaTxt(MOLESTIA.zona) : '';
    if (v === 'res') { MOLESTIA = null; CUIDA = null; RESOLVER = false; toast('Resuelto. Borramos el dato y no te preguntamos más'); }
    if (v === 'nores') { RESOLVER = false; toast('Dale, te seguimos preguntando'); }
    if (v === 'avisa') { AVISO_PROFE = false; toast('Listo. Le dejamos el aviso a ' + pN() + ': hoy ' + zt + ' está peor'); }
    if (v === 'noavisa') { AVISO_PROFE = false; }
    if (SALA) salaRehacer();
    renderHoy(); renderEntHoy(); if (SALA && salaVis()) renderSala();
    return true;
  }
  const fmtKg = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  function salaPlan(){
    const r = rutinas[actual], d = r.dias[r.next];
    let P = actual === 'profe' && d.k === 'B' && !USO_RUT ? JSON.parse(JSON.stringify(SALA_B)) : {   // T40: con la rutina recibida, el día B es el del profe
      act:{ min:8, items:ACT_B },
      fue:d.ex.map(k => { const st = lib[k].sets[0], kg = parseFloat(String(st[1]).replace(',', '.')); return { k:k, n:lib[k].n, maq:'generic', zona:'Zona musculación', sr:lib[k].sets.length, rep:parseInt(String(st[2]), 10) || 12, kg:isNaN(kg) ? null : kg, prev:null, seg:esTiempo(k), alt:(ALT_G[k] || []).map(n => ({ n:n, zona:'Zona musculación', kg:null, maq:'generic' })) }; }),
      car:{ maq:'Cinta', min:12, txt:'caminata en subida', zona:'Zona cardio · frente a las ventanas' } };
    if (EXP === 'arranco') P.act = { min:5, items:ACT_NUEVO, nuevo:true };  // T17 · activación para quien arranca
    if (rutEstado().e === 'base') { P.fue.forEach(f => { f.pideKg = f.kg != null && f.kg > 0; if (f.pideKg) f.kg = null; f.prev = null; delete f.kgs; }); if (!P.car.int) P.car.int = CARDIO_DEMO.int; }   // T36: la base va sin kilos y sin variantes (R5)
    else varOverlay(P, d.k);  // T15 · el modelo con variantes, una sola fuente para Hoy, el motor, la planilla y Rutinas
    P.fue.forEach(f => { if (f.prev && !regUlt(f.k)) f.prev = null; });   // T36: sin registro en Vivapp no hay vez pasada (V4)
    if (CORTO && P.fue.some(f => f.corta)) { P.act = { min:5, items:P.act.items.slice(0, 2) }; P.fue = P.fue.filter(f => f.corta); P.car.min = 8; }   // T51: la versión corta es la que marcó el profe; sin marca no hay versión corta
    if (CUIDA === 'Hombro' && PEOR) { P.fue = P.fue.filter(f => f.k !== 'remo' && f.k !== 'jalon'); P.car.min += 8; }
    else if (CUIDA === 'Hombro') P.fue = P.fue.map(f => f.hombro ? Object.assign({}, f.hombro, { k:f.k + 'H', sr:f.sr, rep:f.rep, prev:null, alt:[], cambiado:f.n }) : Object.assign(f, { kg:f.prev || f.kg }));
    // Regla de la carga sugerida (seguridad física): sube un escalón solo si la última vez completó todo y no fue "Al límite"
    const ns = noSube();
    P.fue.forEach(f => {
      if (!f.prev || f.kg === null) return;
      if (ETAPA === 'vuelvo') { f.kg = Math.max(2.5, Math.round(f.prev * 0.8 / 2.5) * 2.5); f.vuelvo = true; return; }
      if (f.kg > f.prev && (ns || (LIM[f.k] || 0) >= 2)) { if (!ns) f.lim = true; f.kg = f.prev; }
    });
    P.fue.forEach(f => { const a = RUT_AJ && RUT_AJ[f.k]; if (!a) return; if (a.kg != null && f.kg != null) { if (f.kgs) { const dd = a.kg - f.kgs[0]; f.kgs = f.kgs.map(x => Math.max(0, x + dd)); } f.kg = a.kg; f.aj = true; f.lim = false; } if (a.desc) f.desc = a.desc; });
    cambiosYajustes(P, d.k);  // T15 · cambios de rutina (Avanzado y respuestas de Lucas) y ediciones del día desde Hoy
    return P;
  }
  const planMin = P => P.minFirma || (P.act.on === false ? 0 : P.act.min) + P.fue.length * 8 + (P.car.on === false ? 0 : P.car.min);   // T-R v186: con la duración que firmó el profe, esa
  function salaProg(){ if (!SALA) return [0, 0, 0]; const n = SALA.F.length; return [SALA.actDone ? 1 : 0, n ? SALA.F.filter(f => f.done).length / n : 0, SALA.carDone ? 1 : 0]; }
  // ---- Hoy ----
  let hOpen = -1;
  var HB = { ses:false, cue:null, para:true, rep:false }, HR = -1; // v57 · bloques plegables de Hoy (cue null = abierto si falta responder)
  // ===== T47 · Entrenar · Hoy, etapa 1 (10/12; docs/conceptos/entrenar-repaso.md, "Etapa 1 · para construir" y "piso gráfico") =====
  // Dos cajas: TU RUTINA HOY (el día por lo que trabaja, Cambiar, la firma, el último) y TU SESIÓN (Activación · Fuerza · Cardio, desplegables).
  // Marcar una serie o "todas hechas" desde la lista usa la misma sesión (SALA) y el mismo registro que la caja guiada (regTodas, al cerrar).
  var HET = {}, HSW = {}, HGRID = null;
  // Los pedidos y cambios guardan la letra del día; se muestran con su nombre.
  function diaDeK(k){ const d = rutinas[actual].dias.find(x => x.k === k); return d ? d.n : ''; }
  // En los chips (TU SEMANA, Rutinas, la hoja de arranque) entra la zona que trabaja el día; si no hay, el nombre.
  function diaChip(d){ let z = ''; try { z = zonasDia(d)[0] || ''; } catch (_) {} return z || d.n; }
  function diaCortoDa(da){ const d = diaAtras(da); return ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getDay()] + ' ' + dmCorto(d); }
  // El día se nombra por lo que trabaja; si dos días se llaman igual, se numeran (Piernas 1, Piernas 2).
  function diaEtq(r, i){ const n = r.dias[i].n, ig = r.dias.map((x, k) => k).filter(k => r.dias[k].n === n); return ig.length > 1 ? n + ' ' + (ig.indexOf(i) + 1) : n; }
  function tocaIdx(r){ const u = ultSesion(), i = u ? r.dias.findIndex(d => d.k === u.dk) : -1; return i < 0 ? 0 : (i + 1) % r.dias.length; }
  function hch(up){ return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6') + '"/></svg>'; }
  function horaIni(){ const d = new Date(SALA.t0); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }
  // Lo que subió, solo de lo registrado: el mejor kilo de la última sesión contra el de la anterior con ese ejercicio.
  function ultSubio(){
    const L = regTodas().filter(Boolean); if (L.length < 2) return ''; const u = L[L.length - 1], mx = s => Math.max.apply(null, s.map(x => x.seg ? 0 : x.kg || 0)); let n = 0;
    u.ej.forEach(e => { if (!e.k || !e.series.length) return; for (let i = L.length - 2; i >= 0; i--) { const p = L[i].ej.find(x => x.k === e.k && x.series.length); if (p) { if (mx(e.series) > mx(p.series)) n++; break; } } });
    return n ? 'Subiste carga en ' + n + (n === 1 ? ' ejercicio' : ' ejercicios') + '.' : '';
  }
  // La dosis, de una sola forma: series × repeticiones · kilos. Lo que no entra, en palabras (sin jerga), con tope de dos líneas.
  function dosisHoy(f, F){
    const I = F.ind0 || F, u = f.seg ? ' s' : '', n = f.sr, kgs = I.kgs, kg = I.kg, cam = F.swap || f.cambiado;
    if (f.gt === 'circuito') return n + ' vueltas';
    if (!cam && (f.esq === 'asc' || f.esq === 'desc') && kgs && kgs.length > 1) return n + ' series · ' + (f.esq === 'asc' ? 'sube de ' : 'baja de ') + fmtKg(kgs[0]) + ' a ' + fmtKg(kgs[kgs.length - 1]) + ' kg';
    const r = f.obj === 'rango' ? f.rango[0] + '–' + f.rango[1] : f.obj === 'amrap' && !f.amrapUlt ? 'las que salgan' : I.reps.every(x => x === I.reps[0]) ? I.reps[0] + u : I.reps.join('/') + u;
    let h = n + ' × ' + r;
    if (kg != null && kg > 0) h += ' · ' + (kgs && kgs.some(x => x !== kg) ? kgs.map(fmtKg).join('/') : fmtKg(kg)) + ' kg';
    else if (F.pideKg || f.pideKg) h += ' · a probar';
    const vt = cam ? '' : varPal(f); if (vt) h += ' · ' + vt.charAt(0).toLowerCase() + vt.slice(1);
    if (f.obj === 'amrap' && f.amrapUlt) h += ' · la última, las que salgan';
    if (f.obj === 'rir') h += ' · pará cuando te queden ' + f.rir;
    return h;
  }
  // T-R v178 (7d, 10b): lo que dice "Hecho" es lo anotado, no lo indicado. Iguales: "3 × 12 · 40 kg"; kilos distintos: "40, 50, 40 kg × 12".
  function dosisHecha(f, F){
    const H = (F.hecho || []).filter(Boolean); if (!H.length || H.length < F.sets.length || f.gt === 'circuito' || F.swap) return dosisHoy(f, F);
    const u = f.seg ? ' s' : '', rp = H.map(h => h.reps), kg = H.map(h => h.kg || 0), rU = rp.every(x => x === rp[0]), kU = kg.every(x => x === kg[0]);
    const r = rU ? String(rp[0]) : rp.join(', ');
    if (!kg.some(x => x > 0)) return H.length + ' × ' + r + u;
    return kU ? H.length + ' × ' + r + u + ' · ' + fmtKg(kg[0]) + ' kg' : kg.map(fmtKg).join(', ') + ' kg × ' + r + u;
  }
  // "La vez pasada": una cifra por serie, del registro. Sin registro en Vivapp, sin línea.
  function vezHoy(f, F){
    if (F.swap || f.cambiado || f.gt === 'circuito') return '';
    const e = regUlt(f.k); if (!e || !e.series.length) return '';
    const S = e.series, kg = S.map(x => x.kg), rp = S.map(x => x.reps).join(', ');
    if (S[0].seg) return rp + ' s';
    if (kg.every(x => !x)) return rp + ' reps';
    return (kg.every(x => x === kg[0]) ? fmtKg(kg[0]) : kg.slice(0, -1).map(fmtKg).join(', ') + ' y ' + fmtKg(kg[kg.length - 1])) + ' kg × ' + rp;
  }
  function notaHtml(por, cuando, txt){ return '<div class="hnotaf">' + caraHtml(por, 'sm') + '<span class="hntx"><span class="hleg"><span class="hv">' + por + '</span> · ' + cuando + '</span><span>' + String(txt).replace(/</g, '&lt;') + '</span></span></div>'; }
  // La nota del profe va en la fila del ejercicio al que se refiere, con su cara y su fecha (solo si un profe la escribió para este socio).
  function notaFila(f){
    const RE = rutEstado(); if (RE.e !== 'firmada' || NOTA_ON === false || actual !== 'profe' || USO_RUT) return '';
    const d = rutinas[actual].dias[rutinas[actual].next];
    return d.k === 'B' && kBase(f.k) === 'remo' ? notaHtml(RE.firmo, dmCorto(diaAtras(2)), 'En el remo, bajá un punto el asiento.') : '';
  }
  function notaUso(){ const P = USO_RUT; return P && P.nota && NOTA_ON !== false ? notaHtml(P.nota.por || P.firmo, usoDM(P.nota.fecha), P.nota.texto) : ''; }
  // Sin rutina, tres casos: espera la firma (el pedido, a la vista), habitual sin profe (pedirla) y avanzado (armar la suya o pedirla).
  function hoySinRut(){
    const RE = rutEstado(), av = EXP === 'avanzado' && !esMenor(), pend = (PEDIDOS || []).filter(p => p.tipo === 'rutina' && p.estado === 'pendiente').pop(), sala = salaProfes();
    const st = sala.length ? '<span class="hleg">En la sala ahora: ' + nombresY(sala) + '</span>' : '';
    let h = '<p class="hnr">Todavía no tenés rutina.</p>';
    if (pend) h += '<span class="hleg">Pediste tu rutina el ' + pend.fecha + '. Queda a la vista hasta que ' + (RE.profe || 'un profe') + ' la tome y la firme.</span>' + st;
    else if (av) h += '<div class="hacc2"><button class="sacb" data-hrut="armar">Armar la mía</button><button class="sacb" data-hrut="pedir">Pedírsela a un profe</button></div>' + st;
    else h += '<button class="sacb" data-hrut="pedir">Pedirle una rutina a ' + pN() + '</button>' + st;
    return h;
  }
  function renderEntHoy(){
    const r = rutinas[actual], d = r.dias[r.next], ses = esSes(), P = ses ? SALA.P : salaPlan(), tot = planMin(P);
    const RL = rutLinea(), RE = rutEstado(), nada = RE.e === 'nada', u = ultSesion();
    $('#hRut').classList.toggle('sinrut', nada); $('#hSes').hidden = nada;
    $('#hName').textContent = diaEtq(r, r.next);
    $('#hCamb').hidden = ses || nada || r.dias.length < 2;
    const nEj = P.fue.length;
    $('#hMeta').innerHTML = nada ? '' : (ses ? 'En curso desde <span class="hv">' + horaIni() + '</span> · ' : '<span class="hv">' + nEj + '</span>' + (nEj === 1 ? ' ejercicio' : ' ejercicios') + ' · ') + '<span class="hv">' + tot + ' min</span>' + (ses ? '' : ' estimados') + (CORTO ? ' · versión corta' : '');
    // T-R v191: la firma (quién y cuándo) vive en Rutinas; acá queda, al pie, quién ve lo que anotás (es el aviso de privacidad, no la firma)
    $('#hFirma').innerHTML = nada ? '' : RE.ia ? RL.t : RE.e === 'firmada' ? '<span class="hv">' + RE.firmo + '</span> ve lo que anotás.' : 'Rutina de arranque de Viva · tu profe ve lo que anotás.';
    $('#hEst').innerHTML = nada ? hoySinRut() : RL.sub; $('#hEst').hidden = !$('#hEst').innerHTML;
    const ab = ULT_AB === 'hoy', det = ab && u ? ultHtml('hoy').replace(/<button class="ultb"[\s\S]*?<\/button>/, '') : '', sub = ab && u ? ultSubio() : '';
    $('#hUlt').innerHTML = !u || nada ? '' : '<div class="hultr"><span class="hleg">Último: <span class="hv">' + diaCortoDa(u.da) + ' · ' + u.dn + (estuvoDe(u.da) ? ' · ' + estuvoDe(u.da).por + ' estuvo con vos' : '') + '</span></span><button class="hver" type="button" data-ult="hoy" aria-expanded="' + ab + '">' + (ab ? 'Ocultar' : 'Ver') + '</button></div>' + (ab ? (sub ? '<p class="hleg">' + sub + '</p>' : '') + det : '');
    $('#hUlt').hidden = !$('#hUlt').innerHTML;
    $('#hGuia').hidden = !(exArr() && !nada);
    $('#hCuida').hidden = !CUIDA; if (CUIDA) $('#hCuida').textContent = CUIDA === 'Hombro' && PEOR ? 'Hoy tu hombro descansa: sacamos el remo y el jalón y sumamos 8 minutos de cardio.' : CUIDA === 'Hombro' ? 'Hoy cuidamos tu hombro: cambiamos el jalón por remo con apoyo de pecho y la carga no sube.' : CUIDA === 'Otra' ? 'Hoy cuidamos lo que nos contaste: si algo molesta, pará y avisale a tu profe.' : 'Hoy cuidamos ' + zonaTxt(CUIDA) + ': evitamos los ejercicios que la cargan.';
    const nota = ETAPA === 'vuelvo' ? '<p class="sv">' + SV_BOLT + '<span>' + (RE.e !== 'nada' && !RE.vencida && P.fue.some(f => f.vuelvo) ? 'Volviste ⚡ Arrancamos al 80% de lo que hiciste la última vez.' : 'Volviste ⚡') + '</span></p>' : NOENT && MOM !== 'sesion' ? '<span class="small muted">Todavía no vimos tu entrada. Podés empezar igual: la visita se suma cuando llegue.</span>' : '';
    const fat = fatigaTxt(), nota2 = (fat ? '<p class="sv">' + SV_BOLT + '<span>' + fat + '</span></p>' : '') + nota; $('#hNota').innerHTML = nota2; $('#hNota').hidden = !nota2; descansoHrec();
    obHoy();
    const b = $('#hEmpezar');
    b.parentElement.hidden = !!pausa || (typeof estUni === 'function' && estUni());   // T31: un solo arranque, el círculo de la barra
    b.className = 'accbtn' + (ses ? ' on' : ' go');
    b.innerHTML = (ses ? ICO_SES : ICO_PLAY).replace('<svg ', '<svg width="20" height="20" ') + '<span>' + (ses ? 'Volver a tu sesión' : 'Comenzar rutina · ' + diaEtq(r, r.next)) + '</span>';
    hbRender(P, d, tot);
    if (typeof arrRefresh === 'function') arrRefresh();
  }
  // T15 · Hoy = la herramienta de la sala: para hoy (solo si hay algo), tu rutina hoy y tu sesión
  function hbRender(P, d, tot){
    const ses = esSes();
    $('#hPend').innerHTML = pendHtml();
    $('#hbPara').hidden = $('#hCuida').hidden && !$('#hPend').innerHTML;
    $('#hEt').innerHTML = hoyEtapas(ses ? SALA.P : P);
    $('#hRutAdd').innerHTML = false ? '<button class="link lime" data-hadd="1" style="min-height:44px;padding:0;font-size:14px;align-self:flex-start">+ Agregar un ejercicio</button>' : '';
    $('#hEmpezar').classList.remove('big');
  }
  // Las tres etapas, desplegables: abierta la que toca; lo hecho se pliega solo. Al que arranca, solo la etapa en curso.
  function hoyEtapas(P){
    const ses = esSes(), S = ses ? SALA : null, nuevo = exArr(), nF = P.fue.length, hF = ses ? S.F.filter(F => F.done || F.salteado).length : 0;
    const actOff = P.act.on === false, carOff = P.car.on === false, actOk = actOff || !!(ses && S.actDone), carOk = carOff || !!(ses && S.carDone);
    const toca = !ses ? (nuevo ? 'act' : 'fue') : (nuevo && !actOk ? 'act' : hF < nF ? 'fue' : !carOk ? 'car' : '');
    const abre = k => HET[k] != null ? HET[k] : toca === k;
    const et = (k, nom, res, ok, cuerpo, col) => '<div class="het"><button class="hetb' + (ok ? ' hecha' : '') + '" data-het="' + k + '" aria-expanded="' + abre(k) + '"><i class="hbar" style="background:var(--m-' + col + ')"></i><span class="hetn">' + nom + '</span><span class="hetr"> · ' + res + '</span><span class="hetc">' + (ok ? '<i class="hck" aria-label="hecha">✓</i>' : '') + hch(abre(k)) + '</span></button>' + (abre(k) ? '<div class="hetcu">' + cuerpo + '</div>' : '') + '</div>';
    const okBtn = (k, ok, txt) => nuevo ? '' : '<button class="hok" data-hok="' + k + '" aria-pressed="' + ok + '"><i></i><span>' + txt + '</span></button>';
    const act = '<div class="hact">' + P.act.items.map(x => '<span class="hacr"><span class="hrnm">' + x[0] + '</span><span class="hleg">' + x[1] + '</span></span>').join('') + '</div>' + okBtn('act', actOk, 'La hice');
    const seen = {};
    const fue = notaUso() + P.fue.map((f0, i) => {
      const f = ses ? fx(i) : f0, F = ses ? S.F[i] : fNuevo(f0); let g = '';
      if (f.grp && !seen[f.grp]) { seen[f.grp] = 1; const n = P.fue.filter(x => x.grp === f.grp).length; g = '<div class="hgrp">' + n + ' seguidos' + (f.gt === 'circuito' ? ' · ' + f.vueltas + ' vueltas' : '') + ' · sin descanso entre ellos</div>'; }
      return g + hoyFila(f, F, i, ses, nuevo, ses && F.swap ? S.P.fue[i].n : '');
    }).join('');
    const cam = P.car.txt || (typeof cardioInt === 'function' ? cardioInt(P.car) : '');
    const car = '<div class="hact"><span class="hrnm">' + P.car.maq + ' · ' + P.car.min + ' min</span>' + (cam ? '<span class="hleg">' + cam + '</span>' : '') + (zonaSede(P.car.zona) ? '<span class="hleg">' + P.car.zona + '</span>' : '') + '</div>' + okBtn('car', carOk, 'Lo hice');
    return (actOff ? '' : et('act', 'Activación', (actOk ? (ses && S.actDesp ? 'anotada después · ' : 'hecha · ') : '') + P.act.min + ' min', actOk, act, 'act')) +
      et('fue', 'Fuerza', ses ? hF + ' de ' + nF + ' · ~' + (nF - hF) * 8 + ' min' : nF + (nF === 1 ? ' ejercicio' : ' ejercicios') + ' · ~' + nF * 8 + ' min', ses && hF >= nF && nF > 0, fue, 'fue') +
      (carOff ? '' : et('car', 'Cardio', (carOk ? (ses && S.carDesp ? 'anotado después · ' : 'hecho · ') : '') + P.car.min + ' min', carOk, car, 'car'));
  }
  // Una fila por ejercicio: nombre (una línea) con una flecha chica (tocar el renglón abre las series), dosis, "La vez pasada" en gris, la nota del profe y un solo control, el círculo de "todas hechas" (T-R v191).
  function hoyFila(f, F, i, ses, nuevo, cambiado){
    const kb = kBase(f.k), L = kb ? lib[kb] : null, op = HR === i, hechas = ses ? F.sets.filter(Boolean).length : 0, todas = ses && F.sets.length > 0 && hechas === F.sets.length, vez = vezHoy(f, F), cam = cambiado || f.cambiado;
    // T-R v193 (ítem 15, decisión del 14/12): "Empezar acá" / "Hacer ahora", un enlace chico al final de la línea de la dosis, cerrado y abierto, una sola vez.
    // La línea de la dosis sale del botón del renglón (un botón no puede llevar otro adentro); tocarla sigue abriendo las series (data-hr).
    const dz = hoyDesde(f, F, i, ses, nuevo), lg = (f.cam ? '<span class="hleg rcam">' + f.cam + '</span>' : cam ? '<span class="hleg">Solo por hoy, en lugar de ' + String(cam).toLowerCase() + '</span>' : '') +
      (hechas && !todas ? '<span class="hleg"><span class="hd">' + hechas + ' de ' + F.sets.length + ' series hechas</span></span>' : '') +
      (vez ? '<span class="hleg">La vez pasada: ' + vez + '</span>' : '');
    return '<div class="hrep hrw hrw3' + (todas ? ' done' : '') + '"><button class="hrb2" data-hr="' + i + '" aria-expanded="' + op + '" aria-label="' + f.n + ': ' + (op ? 'cerrar las series' : 'ver las series') + '"><span class="hrt"><span class="hrnm">' + f.n + '</span><span class="hrser" aria-hidden="true">' + hch(op) + '</span></span></button>' +
      '<div class="hrdl"><span class="hrdos' + (todas ? ' hd' : '') + '" data-hr="' + i + '">' + (todas ? 'Hecho: ' + dosisHecha(f, F) : dosisHoy(f, F)) + '</span>' + (dz ? '<span class="hdlsep" aria-hidden="true"> · </span>' + dz.replace('class="hdesde"', 'class="hdesde hdl"') : '') + '</div>' +
      (lg ? '<div class="hrlg" data-hr="' + i + '">' + lg + '</div>' : '') +
      (nuevo ? '' : '<button class="hall" data-hall="' + i + '" aria-pressed="' + todas + '" aria-label="' + f.n + ': todas las series hechas"><i></i></button>') +
      notaFila(f) + (op ? hrDet(f, F, i, L, ses) : '') + '</div>';
  }
  // T-R v183 · "Empezar acá" y "Hacer ahora" (decisiones.md 12/12; tanda "Empezar por este"). Adaptar el orden del día no cambia la rutina (10/12).
  // Solo el habitual y el avanzado: el socio nuevo y el menor de 18 siguen el orden de su profe (11/12). Nunca en el primero pendiente (ya es el que arranca)
  // ni adentro de una superserie o un circuito (moverlo partiría el grupo). Reordena, no salta: el elegido pasa adelante y el resto sigue en el orden del profe.
  function hoyDesde(f, F, i, ses, nuevo){
    if (nuevo || esMenor() || f.grp) return '';
    if (!ses) return i === 0 ? '' : '<button class="hdesde" data-hdesde="' + i + '" aria-label="Empezar acá: ' + f.n + '">Empezar acá</button>';
    const S = SALA, c = curF(); if (c < 0 || i === c || F.done || F.salteado) return '';
    return '<button class="hdesde" data-hdesde="' + i + '" aria-label="Hacer ahora: ' + fx(i).n + '">Hacer ahora</button>';   // T-R v191: va adentro del renglón abierto (hrDet), no en la fila
  }
  // Pone el ejercicio x adelante: al principio de la fuerza ('empezar') o antes del que está en curso ('ahora'; si el que está en curso es de un grupo, antes del grupo).
  // Mueve el ejercicio y sus series anotadas juntos (lo que hacía "Otro de tu rutina", data-bcam). Devuelve el lugar nuevo, o -1.
  function salaAdelante(x, por){
    const S = SALA; if (!S || !S.F[x]) return -1;
    let c = por === 'empezar' ? 0 : curF(); if (c < 0) return -1;
    if (por !== 'empezar') { const g = grupoDe(c); if (g && g.length > 1) c = Math.min.apply(null, g); }
    if (x === c) return c;
    const f = S.P.fue.splice(x, 1)[0], F = S.F.splice(x, 1)[0]; if (x < c) c--;
    S.P.fue.splice(c, 0, f); S.F.splice(c, 0, F); S.desh = null; S.volver = null;
    return c;
  }
  function hoyHacerAhora(x){
    const S = SALA, c = salaAdelante(x, 'ahora'); if (c < 0) return;
    S.F[c].go = true; S.step = steps().indexOf('f' + c); S.pan = null; S.saludo = false; HR = -1; HPAN = null; HGRID = null;
    toast('Ahora: ' + fx(c).n.toLowerCase()); avisoSoloHoy();
    cajaAbrir(); renderSala(); renderEntHoy();
  }
  $('section#hoy').addEventListener('click', hoyClick);
  $('#hEmpezar').addEventListener('click', () => { if (MOM === 'sesion') { if (!SALA) salaDemo(); renderSala(); cajaAbrir(); } else salaStart(); });
  // ---- Modo sala ----
  function salaNew(){ const P = salaPlan(); return { ind0:P.fue.reduce((a, f) => a + (f.sr || 0), 0), car0:P.car.on === false ? 0 : P.car.min, corto:!!CORTO, P:P, step:0, actDone:false, F:P.fue.map((f, i) => Object.assign(fNuevo(f), { pos:i + 1 })), carDone:false, carMin:P.car.min, t0:+ahora(), tIni:Date.now(), pzTot:0, saludo:true, chk:false, rest:0, crono:0, el:0, vence:false, repreg:false, pausa:false, mtStep:null, hito:'' }; }
  function salaStart(){
    if (MOM !== 'sala' && MOM !== 'sesion' && !NOENT) setMom('sala', true);
    SALA = salaNew(); SALA.chk = false; // v57 · la pregunta del día vive solo en Hoy (§ 11.7)
    MOM = 'sesion'; syncMomPick();
    audUnlock(); wlPedir();   // T-R v174: el sonido y la pantalla encendida se habilitan con el toque de Comenzar; la pantalla se vuelve a pedir en visibilitychange
    renderForma(); renderHoy(); renderToday(); renderAcc(); renderEntHoy();
    renderSala(); cajaAbrir();
    hablar(mtSaludo(), 'inicio');
  }
  // Estado "sesión abierta" de la demo: activación y el primer ejercicio hechos
  function salaDemo(){ SALA = salaNew(); SALA.actDone = true; SALA.F[0].done = true; SALA.F[0].sets = SALA.F[0].sets.map(() => true); SALA.step = 2; SALA.saludo = false; }
  const steps = () => (SALA.P.act.on === false ? [] : ['act']).concat(SALA.F.map((_, i) => 'f' + i), SALA.P.car.on === false ? [] : ['car']);   // T-R v178: sin Activación o Cardio indicados, no hay paso
  const curF = () => { const st = steps()[SALA.step]; return st[0] === 'f' ? +st.slice(1) : -1; };
  const fx = i => { const f = SALA.P.fue[i], F = SALA.F[i]; return F.swap ? Object.assign({}, f, F.swap, { prev:null }) : f; };
  // Ilustración de línea de la máquina (en producción: la foto de la máquina Harmony de la sede)
  function maqSvg(kind){
    const st = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    const M = {
      remo:'<path d="M30 120h150M50 120V70h40M90 70v50M120 120V40M120 40h40v80M40 60h50M150 55l-45 20"/><circle cx="105" cy="75" r="6"/>',
      jalon:'<path d="M40 125h140M110 125V20M110 20H70M70 20v10M50 32h50M60 100h50M60 100v25M70 85h30"/><circle cx="110" cy="60" r="7"/>',
      curl:'<path d="M40 125h140M70 125V80h50v45M60 70h70l15-25M120 80l20-15M140 40l15 10"/><circle cx="148" cy="44" r="6"/>',
      polea:'<path d="M50 125h120M150 125V20M150 30l-50 70M60 110h40M100 100l-15 10"/><circle cx="150" cy="30" r="7"/>',
      cinta:'<path d="M25 115l130-18M30 125l135-18M155 97V40l15-6M150 45h30M40 112l-5 12M150 98l5 12"/>',
      generic:'<path d="M40 125h140M60 125V60h100v65M60 80h100M110 60V30"/><circle cx="110" cy="30" r="6"/>'
    };
    return '<svg class="maqsvg" viewBox="0 0 210 140" aria-hidden="true"><g ' + st + '>' + (M[kind] || M.generic) + '</g></svg>';
  }
  function renderSala(){
    if (!SALA) return;
    const S = SALA, st = steps()[S.step], P = S.P, prog = salaProg();
    if (curScr !== 'sala') { if (S.mtStep !== S.step) mtCambio(S); cajaRender(); return; }  // T17: la sesión vive en la caja
    $('#salaProg').innerHTML = ['Activación', 'Fuerza', 'Cardio'].map((n, i) => '<span class="sp' + (prog[i] >= 1 ? ' full' : '') + '"><i style="width:' + Math.round(prog[i] * 100) + '%"></i></span>').join('');
    const fi = curF();
    $('#salaPos').textContent = st === 'act' ? 'Activación' : st === 'car' ? 'Cardio' : 'Fuerza · ' + (fi + 1) + ' de ' + S.F.length; mtPos(st);
    const voz = t => '<p class="sv"><span>' + t + '</span></p>';
    let h = '';
    if (SIN_SENAL) h += '<p class="snosig"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M3 3l18 18"/></svg>Sin señal: guardamos todo y lo subimos después.</p>';
    const dk = rutinas[actual].dias[rutinas[actual].next].k;
    if (S.saludo && st === 'act' && !S.vence) h += voz(mtSaludo());
    if (S.chk && st === 'act') h += chkHtml(true);
    else if (st === 'act') h += chkFuHtml();
    if (st === 'act') {
      h += '<h2 class="sname">Activación · ' + P.act.min + "'</h2><ul class=\"sact\">" + P.act.items.map(x => '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>').join('') + '</ul>';
    } else if (st === 'car') {
      const C = P.car, m = Math.floor(S.crono / 60), sg = S.crono % 60;
      h += '<div class="smaq">' + maqSvg('cinta') + '<span class="sfoto">Foto de la sede</span></div>' + (zonaSede(C.zona) ? '<span class="szona">' + C.zona + '</span>' : '') +
        '<h2 class="sname">' + C.maq + ' · ' + C.txt + '</h2><div class="sload"><b>' + S.carMin + '</b> min</div>' +
        '<p class="shint">' + cardioInt(C) + '</p>' +
        '<div class="srow"><button class="btn ghost sm" id="sCrono">' + (S.cronoOn ? 'Pausar' : 'Arrancar') + ' cronómetro · ' + m + ':' + String(sg).padStart(2, '0') + '</button><button class="link lime" id="sAjCar">Ajustar</button></div>';
    } else {
      const f = fx(fi), F = S.F[fi];
      const llena = SALA_LLENA && fi === 0 && !S.llenaOk && S.P.fue.length > 1 && S.P.fue.some(x => x.k === 'curl') && S.P.fue[0].k !== 'curl';
      if (llena) h += '<div class="schk sllena"><span class="schq">¿' + f.n + ' está ocupada?</span><span class="small muted">Si está ocupada, podés empezar por bíceps.</span><div class="grid2" style="gap:8px"><button class="btn sm" data-ll="dale">Dale</button><button class="btn ghost sm" data-ll="no">No, sigo así</button></div><button class="link lime" data-ll="otra" style="min-height:40px;padding:0;font-size:14px;align-self:flex-start">Ver otras de tu sede</button></div>';
      else h += '<div class="smaq">' + maqSvg(f.maq) + '<span class="sfoto">Foto de la sede</span></div>';
      h += (zonaSede(f.zona) ? '<span class="szona">' + f.zona + '</span>' : '') +
        '<h2 class="sname">' + f.n + '</h2>' + varHtml(f, fi) +
        (ETAPA === '60' ? '<div class="sload s60">' + cargaTxt(f, F) + '</div>'
          : '<div class="sload">' + cargaTxt(f, F) + '</div>');
      if (f.prev && f.kg > f.prev && F.kg === f.kg && !f.aj && !F.swap) h += voz('La vez pasada: ' + fmtKg(f.prev) + ' kg, todas las series completas. Hoy, ' + fmtKg(F.kg) + ' kg.');
      else if (f.lim && !F.swap) h += voz('La vez pasada fue al límite: hoy repetís ' + fmtKg(F.kg) + ' kg.');
      else if (f.vuelvo && !F.swap) h += '<p class="shint">Al 80% de la vez pasada (' + fmtKg(f.prev) + ' kg).</p>';
      if (f.cambiado) h += '<p class="shint">Hoy en lugar de ' + f.cambiado.toLowerCase() + ', para cuidar tu hombro.</p>';
      h += exCue(f, fi);
      if (S.rest > 0) {
        h += '<div class="srest" role="timer"><span class="srt">' + Math.floor(S.rest / 60) + ':' + String(S.rest % 60).padStart(2, '0') + '</span><span class="small muted">' + restSig(S, F, f, fi) + '</span><span class="sradj"><button class="opt" data-rst="-15" aria-label="15 segundos menos">−15 s</button><button class="link lime" id="sSkipRest">Saltar</button><button class="opt" data-rst="15" aria-label="15 segundos más">+15 s</button></span></div>';
      } else {
        h += '<div class="sdots"><span class="small muted">Series</span>' + F.sets.map((x, j) => '<button class="sdot' + (x ? ' on' : '') + '" data-set="' + j + '" aria-label="Serie ' + (j + 1) + (x ? ', hecha' : '') + '">' + (j + 1) + '</button>').join('') + '<button class="link lime" id="sCambiar">Cambiar</button></div>' +
          '<div class="slt">' + (MANUAL && F.sets.includes(true) && F.sets.includes(false) ? '<button class="link lime" id="sDescGo">Descanso ' + descDe(f) + ' s</button>' : '<span></span>') + (F.sets.includes(false) ? '<button class="link" id="sListoTodo">Listo todo, como estaba</button>' : '') + '</div>';
      }
      h += exAcc(f, fi);
    }
    if (enPrep(st)) h = prepHtml(st);
    h = mtHtml(st) + h;
    $('#salaBody').innerHTML = h; exMount();
    $('#salaListo').textContent = enPrep(st) ? (st === 'car' ? 'Empezar cardio' : 'Empezar ejercicio') : st === 'car' ? 'Listo · terminar' : st[0] === 'f' ? listoTxt(S) : 'Listo';
    mtFoot();
  }
  function salaListo(todo){
    if (enPrep(steps()[SALA.step])) return prepEmpezar();
    audUnlock();
    { const S0 = SALA, st0 = steps()[S0.step], i0 = st0[0] === 'f' ? +st0.slice(1) : -1;   // T-R v174: serie por tiempo; Empezar la arranca, Listo la corta y anota lo que hizo
      if (i0 >= 0 && todo !== true && S0.rest <= 0 && fx(i0).seg) { const j0 = S0.F[i0].sets.indexOf(false);
        if (j0 >= 0) { if (!sGoEs(i0, j0)) return sEmpezar(); S0.sReal = S0.sAuto ? null : Math.max(1, S0.sGo.dur - sFalta()); S0.sAuto = false; } } }
    const S = SALA, st = steps()[S.step]; S.saludo = false; S.chk = false;
    // T15 v74 · Listo es por serie: marca la siguiente y arranca el descanso del profe. Durante el descanso, Listo lo saltea. "Listo todo" registra el ejercicio entero.
    if (st[0] === 'f' && todo !== true) {
      if (S.rest > 0) { S.rest = 0; clearInterval(restT); volverAlGrupo(); return renderSala(); }
      const F = S.F[curF()], jx = F.sets.indexOf(false), antes = S.step;
      if (jx >= 0) { WK.reg = true; marcarSerie(jx); if (F.sets.includes(false) || S.step !== antes || S.rest > 0) return; }
    }
    S.rest = 0; clearInterval(restT); S.volver = null;
    WK.reg = true;
    if (st === 'act') { S.actDone = true; S.actSeg = S.etapaT || 0; WK.act++; }
    else if (st === 'car') { S.carReal = Math.round(S.crono / 60); S.carDone = S.carReal > 0; WK.car += S.carReal; S.cronoOn = false; renderForma(); return salaCerrar(); }
    else { const F = S.F[curF()]; F.sets.forEach((ok, x) => { if (!F.hecho || !F.hecho[x]) hechoAnotar(curF(), x); }); F.sets = F.sets.map(() => true); F.done = true; if (S.F.every(x => x.done || x.salteado) && !S.fueSumada) { S.fueSumada = true; WK.fue++; } }
    if (st[0] === 'f' && S.step >= steps().length - 1) { renderForma(); return salaCerrar(); }   // T-R v178: sin cardio indicado, la última serie de la fuerza cierra la sesión
    S.step = Math.min(steps().length - 1, S.step + 1);
    renderForma(); renderToday(); renderSala(); $('#salaBody').scrollTop = 0;
  }
  $('#salaListo').addEventListener('click', () => salaListo());
  let restT = null, cronoT = null;
  $('#salaBody').addEventListener('click', e => {
    const S = SALA; if (!S) return;
    if (chkClick(e)) return;
    if (exClick(e)) return;
    const ll = e.target.closest('[data-ll]');
    if (ll) { const v = ll.dataset.ll; S.llenaOk = true;
      if (v === 'dale') { const i = S.P.fue.findIndex(x => x.k === 'curl'); const pf = S.P.fue.splice(i, 1)[0], pF = S.F.splice(i, 1)[0]; S.P.fue.unshift(pf); S.F.unshift(pF); toast('Arrancamos por bíceps. Espalda, cuando se libere'); }
      if (v === 'otra') { renderSala(); return salaCambiarOcupada(); }
      renderSala(); return; }
    const sd = e.target.closest('[data-set]');
    if (sd) { marcarSerie(+sd.dataset.set); return; }
    if (e.target.closest('#sSkipRest')) { S.rest = 0; clearInterval(restT); volverAlGrupo(); renderSala(); return; }
    if (e.target.closest('#sAjustar')) return salaAjustar();
    if (e.target.closest('#sAjCar')) { $('#salaSheetIn').innerHTML = '<span class="h2">Minutos de cardio</span><div class="sadj"><button class="opt" data-cm="-5">−5</button><b id="sCarMin">' + S.carMin + ' min</b><button class="opt" data-cm="5">+5</button></div><button class="btn" data-close>Listo</button>'; $('#salaSheet').hidden = false; return; }
    if (e.target.closest('#sCrono')) { S.cronoOn = !S.cronoOn; clearInterval(cronoT); if (S.cronoOn) cronoT = setInterval(() => { if (!SALA || !SALA.cronoOn) { clearInterval(cronoT); return; } if (SALA.pausa) return; SALA.crono += mtVel(); if (salaVis()) renderSala(); if (BLOQ) lockRen(); }, 1000); renderSala(); return; }
    if (e.target.closest('#sCambiar')) return salaCambiar();
  });
  // Deslizar a la derecha vuelve al ejercicio anterior
  let tx = null;
  $('#salaBody').addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive:true });
  $('#salaBody').addEventListener('touchend', e => { if (tx === null || !SALA) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (dx > 70 && SALA.step > 0) { SALA.step--; SALA.rest = 0; renderSala(); } else if (dx < -70 && SALA.step < steps().length - 1) { SALA.step++; SALA.rest = 0; renderSala(); } });
  function salaAjustar(){
    const F = SALA.F[curF()], f = fx(curF());
    $('#salaSheetIn').innerHTML = '<span class="h2">' + f.n + '</span><span class="small muted">Corregí solo lo que cambió. Sin teclado.</span>' +
      F.reps.map((r, j) => '<div class="sadjrow"><span class="small muted">Serie ' + (j + 1) + '</span>' + (F.kg ? '<span class="sadj"><button class="opt" data-ak="-2.5">−</button><b>' + fmtKg(F.kg) + ' kg</b><button class="opt" data-ak="2.5">+</button></span>' : '') + '<span class="sadj"><button class="opt" data-ar="' + j + ':-1">−</button><b>' + r + ' rep</b><button class="opt" data-ar="' + j + ':1">+</button></span></div>').join('') +
      '<button class="btn" data-close>Listo</button>';
    $('#salaSheet').hidden = false;
  }
  function salaCambiarOcupada(){
    const base = SALA.P.fue[curF()];
    $('#salaSheetIn').innerHTML = '<span class="h2">Otras de tu sede</span><span class="small muted">' + 'Trabajan lo mismo. Es solo por hoy y el registro sigue.</span>' + (actual === 'profe' && rutEstado().e !== 'nada' && base.alt.length ? '<button class="link lime" data-siempre="1" style="min-height:44px;align-self:flex-start;padding:0">¿Siempre está ocupada? Pedile a ' + pN() + ' que la cambie</button>' : '') + (base.alt.length ? base.alt.map((a, i) => '<button class="scmb" data-alt="' + i + '"><b>' + a.n + '</b><span>' + [zonaSede(a.zona), ALT_KG && a.kg ? fmtKg(a.kg) + ' kg' : ''].filter(Boolean).join(' · ') + '</span></button>').join('') : '<span class="muted">Hoy no tenemos otra igual en tu sede.</span>') + (curF() < SALA.F.length - 1 ? '<button class="scmb" data-despues="1"><b>Hacerlo después</b><span>Va al final de la fuerza</span></button>' : '');
    $('#salaSheet').hidden = false;
  }
  function salaCambiar(){
    const f = fx(curF());
    $('#salaSheetIn').innerHTML = '<span class="h2">¿Qué pasa con ' + f.n.toLowerCase() + '?</span>' +
      '<button class="scmb" data-cm2="ocupada"><b>Está ocupada</b><span>Te damos otra de tu sede que trabaja lo mismo</span></button>' +
      '<button class="scmb" data-cm2="molesta"><b>Me molesta</b><span>Avisarle a un profe o saltearlo</span></button>' +
      '<button class="link" data-cm2="saltear" style="min-height:44px">Saltear este ejercicio</button>';
    $('#salaSheet').hidden = false;
  }
  $('#salaSheet').addEventListener('click', e => {
    const S = SALA, close = () => { $('#salaSheet').hidden = true; renderSala(); renderEntHoy(); };
    if (e.target.id === 'salaSheet' || e.target.closest('[data-close]')) return close();
    if (e.target.closest('[data-salud]')) { SALUD_OK = true; SALUD_NO = false; CTA.saludF = ahora(); chkAnswer('cuidar'); return; }   // T36: el consentimiento de salud, antes del primer dato
    const z = e.target.closest('[data-z]');
    if (z) { $('#salaSheet').hidden = true;
      if (z.dataset.z === 'profe') { CUIDA = null; chkFin('profe'); toast('Listo. Le dejamos el aviso a ' + pN() + ': querés hablarlo'); }
      else { CUIDA = z.dataset.z; PEOR = false; chkFin('cuidar'); toast(CUIDA === 'Hombro' ? 'Cambiamos el jalón por remo con apoyo de pecho' : 'Hoy evitamos lo que carga ' + zonaTxt(CUIDA)); }
      return close(); }
    const mz = e.target.closest('[data-mz]');
    if (mz) { $('#salaSheet').hidden = true; CUIDA = null; chkFin('menor'); if (mz.dataset.mz === 'avisa') { if (enSala()) pfPedir('molesta', true); else toast('Listo. Le dejamos el aviso a ' + pN()); } return close(); }
    if (e.target.closest('[data-guardar]')) { MOLESTIA = { zona:CUIDA, bien:0 }; toast('Guardado. La próxima te preguntamos cómo está ' + zonaTxt(CUIDA)); return close(); }
    if (e.target.closest('[data-noguardar]')) { CUIDA = null; toast('No lo guardamos. Era por hoy'); return close(); }
    const ak = e.target.closest('[data-ak]'); if (ak) { const F = S.F[curF()]; kgsShift(F, +ak.dataset.ak); if (difiereHoy(S.P.fue[curF()], F)) avisoSoloHoy(); return salaAjustar(); }
    const ar = e.target.closest('[data-ar]'); if (ar) { const [j, d] = ar.dataset.ar.split(':').map(Number), F = S.F[curF()]; F.reps[j] = Math.max(1, F.reps[j] + d); if (difiereHoy(S.P.fue[curF()], F)) avisoSoloHoy(); return salaAjustar(); }
    const cm = e.target.closest('[data-cm]'); if (cm) { S.carMin = Math.max(5, S.carMin + +cm.dataset.cm); $('#sCarMin').textContent = S.carMin + ' min'; return; }
    const c2 = e.target.closest('[data-cm2]');
    if (c2) { const f = fx(curF()), base = S.P.fue[curF()], v = c2.dataset.cm2;
      if (v === 'ocupada') { return salaCambiarOcupada(); }
      if (v === 'ocupada-old') { $('#salaSheetIn').innerHTML = '<span class="h2">Otras de tu sede</span><span class="small muted">Trabajan lo mismo. Es solo por hoy y el registro sigue.</span>' + base.alt.map((a, i) => '<button class="scmb" data-alt="' + i + '"><b>' + a.n + '</b><span>' + [zonaSede(a.zona), ALT_KG && a.kg ? fmtKg(a.kg) + ' kg' : ''].filter(Boolean).join(' · ') + '</span></button>').join(''); return; }
      if (v === 'molesta') { $('#salaSheetIn').innerHTML = '<span class="h2">Si duele, pará</span><span class="muted" style="line-height:1.45">No hace falta forzar. Una alternativa te la da un profe: en la app solo aparecen las que un profe validó para este ejercicio.</span>' + (salaProfes().length ? '<button class="btn" data-avisa="1">Avisarle a un profe</button>' : '<span class="small muted">Buscá a un profe en la sala o acercate al mostrador.</span>') + '<button class="btn ghost" data-cm2="saltear-mol">Saltear este ejercicio</button>'; return; }   // T36 fila 30
      if (v === 'saltear' || v === 'saltear-mol') { const F = S.F[curF()]; F.salteado = true; F.mol = v === 'saltear-mol'; /* T42: lo salteado por molestia sale de la cuenta */ if (S.F.every(x => x.done || x.salteado) && !S.fueSumada && S.F.some(x => x.done)) { S.fueSumada = true; WK.fue++; } S.step = Math.min(steps().length - 1, S.step + 1); toast('Salteado. Seguimos'); renderForma(); return close(); } }
    const al = e.target.closest('[data-alt]'); if (al) { const F = S.F[curF()], a = S.P.fue[curF()].alt[+al.dataset.alt]; F.swap = a; F.kg = ALT_KG ? a.kg : null; avHoyMarca(); toast('Listo: hoy hacés ' + a.n.toLowerCase() + (ALT_KG ? '' : '. La carga la anotás después de la serie') + '. Solo hoy · tu rutina, en Rutinas'); return close(); }
    if (e.target.closest('[data-avisa]')) { close(); pfPedir('molesta', true); return; }   // T18: un pedido con respuesta, no un "Listo" sin nadie del otro lado
    if (e.target.closest('[data-como]')) { S.pan = 'como'; S.panStep = S.step; return close(); }
    if (e.target.closest('[data-fin]')) { $('#salaSheet').hidden = true; return salaCerrar(); }
  });
  $('#salaMenu').addEventListener('click', () => { $('#salaSheetIn').innerHTML = '<span class="h2">Tu sesión</span><button class="btn ghost" data-close>Seguir entrenando</button>' + (typeof USO !== 'undefined' && USO.on ? '<button class="btn ghost" data-usoanot="1">Anotar</button>' : '') + '<button class="btn ghost" data-fin="1">Terminar acá</button><span class="small muted" style="line-height:1.45">Guardamos lo que marcaste. Si la dejás abierta, se cierra sola a las 3 horas.</span>'; $('#salaSheet').hidden = false; });
  // ---- Cierre: una pantalla y una pregunta ----
  function salaCerrar(){
    const S = SALA; if (!S) return;
    const SES = regAnotar(S);  // T36: lo hecho hoy pasa al registro; de ahí sale "la vez pasada" de la próxima. T42: con sus tres partes
    clearInterval(restT); clearInterval(cronoT); try { if (S.lock) S.lock.release(); } catch (_) {} S.cerrada = true;
    const completa = sesCompleta(SES), r = rutinas[actual], d = r.dias[r.next];   // T42: la vara de Cómo entrenaste, no las tres barras de la caja
    S.tFin = Date.now(); const min = Math.max(1, Math.round(segReal(S) / 60));
    // T37 (fila 37): récord solo si lo hecho hoy supera el mejor registrado antes; sin registro previo no hay récord. Ni Arranco ni menores.
    const rec = EXP === 'arranco' || esMenor() ? null : S.P.fue.map((f, i) => { const F = S.F[i], k = kBase(f.k); if (!F.done || F.decl || F.swap || !k) return null;
      const H = (F.hecho || []).filter(Boolean); if (!H.length) return null; const v = Math.max.apply(null, H.map(h => h.seg ? h.reps || 0 : h.kg || 0)), p = prevBest(k);
      return v > 0 && p > 0 && v > p ? { k:k, n:f.n, v:v, u:unidad(k) } : null; }).filter(Boolean)[0] || null;
    CIERRE_REC = rec;
    CIERRE_K = S.P.fue.filter((f, i) => S.F[i].done && !S.F[i].decl && !S.F[i].swap).map(f => f.k);
    r.next = (r.next + 1) % r.dias.length; const nx = r.dias[r.next];
    MOM = 'despues'; sesHecha = true; syncMomPick();
    renderForma(); renderHoy(); renderToday(); renderAcc(); renderEntHoy(); renderRoutines(); PROG_MIN = min; renderAvance(); renderRecords(); renderProg();
    const lect = cierreLect(S, completa, min, rec);  // T17: nombra lo hecho, no reprocha lo que faltó
    renderSemana(); const sv = $('#wkBox .eqsvg'), comp = semCompleta(), cump = semCumplida();
    $('#cierreBody').innerHTML = '<span class="tagi m cbig"><span>' + (completa ? '¡Listo!' : 'Guardado') + '</span></span>' +
      '<p class="sv big">' + SV_BOLT + '<span>' + lect + '</span></p>' + tiemposHtml(S) + cierreExtra(S) +
      (SES ? '<div class="card cmbox" id="ciComo">' + comoHtml(SES) + estuvoHtml(0) + '</div>' : '') +   // T42: Tu semana sale del cierre; queda la sesión recién hecha
      (rec ? '<div class="card cilog"><span style="font-weight:700">Récord en ' + rec.n.toLowerCase() + ': ' + fmtN(rec.v) + ' ' + rec.u + ' ⚡</span><button class="flowshare" id="ciShare"><svg class="bolt-ico" viewBox="0 0 16 24" aria-hidden="true"><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z" fill="currentColor"/></svg> Contalo en tus historias</button></div>' : '') +
      '<span class="small muted cinoent">Tu sesión quedó registrada. ' + (hoyEntreno ? 'Tu visita de hoy ya está anotada.' : 'Tu visita se suma cuando llegue tu entrada.') + '</span>' +
      (CHK === 'cuidar' && CUIDA && !MOLESTIA && !esMenor() ? '<div class="card ciq"><span style="font-weight:700">¿Querés que tengamos en cuenta tu ' + CUIDA.toLowerCase() + ' las próximas veces?</span><div class="grid2" style="gap:8px"><button class="btn sm" data-cq="si">Sí, tenelo en cuenta</button><button class="btn ghost sm" data-cq="no">No, era por hoy</button></div></div>'
        : (CI_ESF ? '<div class="card ciq"><span style="font-weight:700">¿Cómo estuvo?</span><span class="small muted">' + (rutEstado().profe ? 'Le llega a ' + pN() + ' con tu sesión.' : 'Queda en tu registro.') + '</span><div class="opts g3" id="ciFeel"><button class="opt" data-fl="liviana">Liviana</button><button class="opt" data-fl="justa">Justa</button><button class="opt" data-fl="limite">Al límite</button></div></div>' : '')) +   // T-R v166: sin la pregunta de esfuerzo (D15, 6/12); en el panel, con ella
      '<div class="cinext"><span class="small muted">Tu próxima</span><span style="font-weight:700;font-size:17px">' + nx.n + '</span></div>' +
      '<button class="btn" data-go="inicio">Volver a tu inicio</button>';
    hablar(vozResumen(S, rec), 'cierre');
    SALA = null; cajaCerrar();
    go('cierre');
  }
  $('#cierreBody').addEventListener('click', e => {
    if (e.target.closest('[data-cjcar]')) { $('#cardioSheet').hidden = false; return; }
    const fl = e.target.closest('[data-fl]'); if (fl) { $$('#ciFeel .opt').forEach(x => x.setAttribute('aria-pressed', x === fl));
      toast('Anotado'); return; }   // T37 (fila 40): lo declara el socio y viaja con la sesión; no mueve la carga (V31, 24/11)
    const cq = e.target.closest('[data-cq]'); if (cq) { if (cq.dataset.cq === 'si') { $('#salaSheetIn').innerHTML = '<span class="h2">Un dato de salud</span><span class="muted" style="line-height:1.5">Esto es un dato de salud. Lo guardamos solo para cuidarte en la rutina; lo ve tu profe solo si vos querés, y se borra cuando lo das por resuelto.</span><div class="grid2" style="gap:8px"><button class="btn sm" data-guardar="1">Guardar</button><button class="btn ghost sm" data-noguardar="1">No guardar</button></div>'; $('#salaSheet').hidden = false; } else { CUIDA = null; renderEntHoy(); toast('Listo, era por hoy'); } cq.closest('.ciq').innerHTML = '<span class="small muted">Gracias.</span>'; return; }
    if (e.target.closest('#ciShare') && CIERRE_REC) { const r = CIERRE_REC; openStory({ type:'ach', a:{ big:fmtN(r.v), unit:(r.u === 's' ? 'SEGUNDOS' : 'KG') + ' EN ' + r.n.toUpperCase() + ' ⚡', cap:'mi récord en ' + r.n.toLowerCase(), feedT:'Récord en ' + r.n.toLowerCase() }, noSede:true }); }
  });
//#bloque 302
  // ===== T36 · tanda 2 (v135): el estado de la rutina y el registro de la sesión, cada uno en un solo lugar =====
  // rutEstado(): sin nada · con la base · firmada; quién firmó y cuándo; profe asignado o no. Lo leen Hoy, la hoja de arranque
  // y el final del onboarding (R5: tres lugares, un texto). Datos de Viva Gestión, supuestos disponibles (decisiones, 1/12).
  var RUT_E = 'firmada', PROFE_ASIG = true, REG_ON = null, REG_HOY = [], REG_SEM = null, ULT_AB = false, EN_SALA = 3, SALUD_OK = false, SALUD_NO = false, NOTA_ON = true, BETA_OK = false;
  const PLAN_SEM = 8, PROFE = { n:'Lucas', firmaDa:16 }, PROFES_SALA = [{ n:'Lucas' }, { n:'Caro' }, { n:'Nico' }];
  const dmCorto = d => d.getDate() + '/' + (d.getMonth() + 1);
  function rutEstado(rid){
    const pr = rutinas[rid || actual]; if (pr && pr.tipo === 'propia') return { e:'propia', ia:false, profe:PROFE_ASIG !== false ? PROFE.n : null, firmo:null, cuando:dmCorto(new Date(pr.en)), val:pr.val || null, vencida:false, sem:null, vence:null };   // T52: armada por vos, sin firma
    const ia = rutinas[rid || actual].tipo === 'ia', v = RUT_E === 'vencida', e = SIN_RUT ? 'nada' : ia ? 'firmada' : v ? 'firmada' : (RUT_E || 'firmada'), fi = e === 'firmada' && !ia;
    // T37 (fila 43): semana del plan y vencimiento, desde la firma y la duración (8 semanas; Viva Gestión, supuesto). Vencida: firmada hace 62 días.
    const fd = v ? 62 : PROFE.firmaDa, dv = fd - PLAN_SEM * 7;
    return { e:e, ia:ia, profe:PROFE_ASIG !== false ? PROFE.n : null, firmo:fi ? PROFE.n : null, cuando:fi ? dmCorto(diaAtras(fd)) : null,
      vencida:fi && dv >= 0, sem:fi ? Math.min(PLAN_SEM, Math.floor(fd / 7) + 1) : null, vence:fi ? dmCorto(diaAtras(dv)) : null };
  }
  // Una cara: un círculo con la inicial. En la maqueta, nunca una foto de una persona real (pieza "cara" del kit).
  function caraHtml(n, t){ return '<span class="cara' + (t ? ' ' + t : '') + '" aria-hidden="true">' + String(n).charAt(0).toUpperCase() + '</span>'; }
  // El mismo texto en los tres lugares: t, la línea; sub, lo que la completa. Ninguno da un plazo ni firma lo que un profe no firmó.
  function rutLinea(rid){
    const R = rutEstado(rid);
    if (R.ia) return { t:'Generada con IA', sub:'' };
    if (R.e === 'propia') return { t:'Armada por vos el ' + R.cuando, sub:R.val ? 'Validó ' + R.val.por + ' el ' + dmCorto(new Date(R.val.en)) + '.' : 'Sin validar por un profe.' + (R.profe ? ' ' + R.profe + ' la ve.' : '') };   // T52
    if (R.e === 'firmada' && R.vencida) return { t:caraHtml(R.firmo, 'sm') + 'Firmada por ' + R.firmo + (R.cuando ? ' el ' + R.cuando : ''), sub:'Venció' + (R.vence ? ' el ' + R.vence : '') + '. ' + (R.profe ? R.profe + ' la renueva.' : 'Pedile a un profe en la sala que te la renueve.') };
    if (R.e === 'firmada') return { t:caraHtml(R.firmo, 'sm') + 'Firmada por ' + R.firmo + (R.cuando ? ' el ' + R.cuando : ''), sub:'' };
    if (R.e === 'base') return { t:'Rutina de arranque de Viva', sub:(R.profe || 'Un profe de Viva') + ' la ajusta y la firma. La carga la probás en la sala.' };
    return { t:'Todavía no tenés rutina', sub:(R.profe ? 'Te la arma ' + R.profe + '. ' : '') + 'Hoy podés pedirle a un profe en la sala que te muestre por dónde empezar.' };
  }
  // T36 · tanda 3: a quién se nombra. El profe asignado, si lo hay (rutEstado); si no, "un profe". Nunca un nombre que Viva no asignó.
  function pAut(){ try { const p = rutEstado().profe; return p ? 'Prof. ' + p : 'un profe'; } catch (_) { return 'tu profe'; } }
  function pN(){ try { return rutEstado().profe || 'un profe'; } catch (_) { return 'tu profe'; } }
  // Los profes que están en la sala ahora (dato de Viva Gestión: turnos o asistencia). En la demo, "Uno" es un profe que no es el tuyo.
  function salaProfes(){ const n = EN_SALA == null ? 3 : EN_SALA; return n === 1 ? [PROFES_SALA[1]] : PROFES_SALA.slice(0, n); }
  function nombresY(L){ const n = L.map(p => p.n || p); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1]; }
  // Dónde está cada máquina: solo con el catálogo de la sede validado por un profe (fila 18; V15, P10). En la demo no hay: no se dice.
  var CATALOGO_SEDE = false;
  const zonaSede = z => CATALOGO_SEDE && z ? z : '';
  // La meta del onboarding vale desde hoy y elegirla no prende ni cumple nada (fila 12): si las visitas de la semana ya la alcanzan,
  // rige desde el lunes y la semana en curso cierra con la anterior (la regla de T11, META_PROX).
  const metaHoy = n => semCumplida() || WK.vis < n;
  function metaElegir(n){ const antes = META_SEM; if (metaHoy(n)) { META_SEM = n; META_PROX = null; } else META_PROX = n; if (antes !== META_SEM) renderForma(); }
  // ---- El registro de la sesión, un dato solo ----
  // { da (días atrás), dk, dn, modo ('guiada' | 'solo'), ej:[{ k, n, mus, series:[{ kg, reps, seg }] }] }, de la más vieja a la más nueva.
  // De acá salen "la vez pasada", las veces, "Último entrenamiento" y la figura. En producción, base propia: EVO no lo guarda.
  // En la demo: sembrado con el historial de ejemplo para el socio con historia; vacío para la alta y para "Sin registros" (panel).
  function regSembrar(){
    const DD = { A:dA, B:dB, C:dC }, out = [];
    rutinas.profe.dias.forEach(d => { (DD[d.k] || []).forEach((da, i) => {
      const ej = d.ex.map(k => {
        const b = d.k === 'B' ? SALA_B.fue.find(f => f.k === k) : null, L = lib[k], v = (VARIANTES[d.k] || {})[k] || {}, H = hist[k] || [];
        const val = H.length ? H[Math.max(0, Math.min(H.length - 1, H.length - DD[d.k].length + i))][1] : null, seg = esTiempo(k), n = b ? b.sr : L.sets.length;
        const series = Array.from({ length:n }, (_, j) => {
          const base = b ? b.rep : parseInt(String(L.sets[Math.min(j, L.sets.length - 1)][2]), 10) || 12;
          const reps = seg ? val : v.repsS ? v.repsS[Math.min(j, v.repsS.length - 1)] : v.obj === 'rango' ? Math.max(v.rango[0], v.rango[1] - j) : v.obj === 'amrap' && j === n - 1 ? base - 1 : base;
          return { kg:seg || !val ? null : val, reps:reps, seg:seg };
        });
        return { k:k, n:b ? b.n : L.n, mus:L.mus.slice(), series:series };
      });
      // T42: las tres partes, contra lo que el profe puso ese día. El día C de la demo va sin activación; algunas del A, con el cardio acortado.
      const nS = ej.reduce((a, e) => a + e.series.length, 0);
      out.push({ da:da, dk:d.k, dn:d.n, modo:'guiada', ej:ej, partes:{ act:{ ind:d.k !== 'C', hecha:true }, fue:{ ind:nS, hechas:nS, decl:false }, car:{ ind:12, min:d.k === 'A' && i % 2 === 1 ? 8 : 12, afuera:null } } });
    }); });
    return out.sort((a, b) => b.da - a.da);
  }
  // T-R v169 (7/12): la alta que ya vino trae una sesión por cada visita (días atrás, como las entradas). La más nueva es el día A, así Hoy toca el B.
  // Las series, las de las primeras sesiones del historial de ejemplo; partes completas (lo indicado por el profe, hecho).
  function regDeEntradas(das){
    const D = rutinas.profe.dias, ord = das.slice().sort((a, b) => b - a), n = ord.length;
    return ord.map((da, i) => { const d = D[(((i - (n - 1)) % D.length) + D.length) % D.length];
      const ej = d.ex.map(k => {
        const b = d.k === 'B' ? SALA_B.fue.find(f => f.k === k) : null, L = lib[k], H = hist[k] || [], seg = esTiempo(k), nn = b ? b.sr : L.sets.length, val = H.length ? H[Math.min(H.length - 1, i)][1] : null;
        const series = Array.from({ length:nn }, (_, j) => ({ kg:seg || !val || NUEVO != null ? null : val,   /* T-R v193: la alta solo marca Listo, sin kilos (11/12) */ reps:seg ? val : b ? b.rep : parseInt(String(L.sets[Math.min(j, L.sets.length - 1)][2]), 10) || 12, seg:seg }));
        return { k:k, n:b ? b.n : L.n, mus:L.mus.slice(), series:series }; });
      const nS = ej.reduce((a, e) => a + e.series.length, 0);
      return { da:da, dk:d.k, dn:d.n, modo:'guiada', ej:ej, partes:{ act:{ ind:d.k !== 'C', hecha:true }, fue:{ ind:nS, hechas:nS, decl:false }, car:{ ind:12, min:12, afuera:null } } }; });
  }
  function regTodas(){
    let nueva = false; try { nueva = antAct() === 'nueva'; } catch (_) {}   // antAct es del panel (bloque 310): antes de que corra, no hay alta
    const on = REG_ON == null ? !nueva : REG_ON;
    if (on && !REG_SEM) REG_SEM = regSembrar();
    // T37: una sesión registrada no puede ser más nueva que la última entrada (quien no vino en 90 días no tiene registros de este mes)
    const aus = typeof AUS_N === 'number' ? AUS_N : 0;
    let ad = 9999; try { if (NUEVO != null) ad = nvAltaDa(); } catch (_) {}   // T-R v193 (ítem 2): en la alta, nada anterior a su alta
    return (on ? REG_SEM.filter(s => s.da >= aus && s.da <= ad) : []).concat(REG_HOY || []);
  }
  function regUlt(k){ const R = regTodas(); for (let i = R.length - 1; i >= 0; i--) { const e = R[i].ej.find(x => x.k === k && x.series.length); if (e) return e; } return null; }
  function regVeces(k){ return regTodas().filter(s => s.ej.some(x => x.k === k)).length; }
  function regHist(k){ return regTodas().filter(s => s.da > 0).map(s => { const e = s.ej.find(x => x.k === k); return e && e.series.length ? [dmLbl(diaAtras(s.da)), Math.max.apply(null, e.series.map(x => x.seg ? x.reps || 0 : x.kg || 0))] : null; }).filter(Boolean); }
  function ultSesion(){ const R = regTodas(); return R.length ? R[R.length - 1] : null; }
  // T37 (fila 46 y siguientes): Progreso con la forma del historial viejo ({ k: [[dd/mm, mejor hecho], …] }, de la más vieja a la más nueva),
  // armada desde el registro. Hoy incluido. Un ejercicio que está en dos días cuenta igual que en Hoy (regHist).
  function histReg(){
    const o = {}; regTodas().filter(Boolean).slice().sort((a, b) => b.da - a.da).forEach(s => { const lbl = dmLbl(diaAtras(s.da));
      s.ej.forEach(e => { const k = e.k && kBase(e.k); if (!k || !e.series.length) return; (o[k] = o[k] || []).push([lbl, Math.max.apply(null, e.series.map(x => x.seg ? x.reps || 0 : x.kg || 0))]); }); });
    return o;
  }
  // Semanas desde la primera sesión registrada en Vivapp (no desde el alta en EVO: los dos relojes, 29/11)
  function semReg(){ const R = regTodas().filter(Boolean); return R.length ? Math.floor(Math.max.apply(null, R.map(s => s.da)) / 7) : 0; }
  function nSes(){ return regTodas().filter(Boolean).length; }
  // T-R v193 (ítem 6): "Hecho" = hay una sesión registrada de ese día de la rutina en esta semana (no el orden de los días)
  function diasHechos(r){ const H = new Set(); let off = 0; try { off = (todayWd + 6) % 7; } catch (_) { return H; } if (typeof semKey !== 'undefined' && semKey === 'sinreg') return H; let R = []; try { R = regTodas(); } catch (_) {}
    R.forEach(s => { if (s && s.modo !== 'solo' && s.da >= 0 && s.da <= off) { const i = r.dias.findIndex(d => d.k === s.dk); if (i >= 0) H.add(i); } }); return H; }
  // Al cerrar: lo hecho (no lo indicado) pasa al registro. "Voy solo" guarda el día, sin ejercicios. Si cambió de máquina, el nombre de lo que hizo.
  function regAnotar(S){
    const r = rutinas[actual], d = r.dias[r.next], decl = S.F.some(F => F.decl);
    const ej = S.P.fue.map((f, i) => { const F = S.F[i], H = (F.hecho || []).filter(Boolean), L = lib[kBase(f.k)]; if (!H.length || F.decl) return null;
      return Object.assign({ k:F.swap ? null : f.k, n:F.swap ? F.swap.n : f.n, pos:F.pos || i + 1, mus:L ? L.mus.slice() : [], series:H.map(h => ({ kg:h.kg, reps:h.reps, seg:h.seg, hora:h.hora, origen:h.origen })) }, F.swap && F.swap.tipo ? { sinValidar:true, libre:F.swap.tipo === 'libre', bib:F.swap.bib || null, pidio:!!F.swap.pidio, en:f.k } : {}); }).filter(Boolean);   // T51: lo que eligió el socio queda marcado   // T-R v178: cada serie guarda su hora y de dónde se marcó
    const h0 = e => Math.min.apply(null, e.series.map(x => x.hora || Infinity)); ej.sort((a, b) => h0(a) - h0(b) || a.pos - b.pos); ej.forEach((e, x) => { e.ord = x + 1; });   // T-R v183: el orden en que se hizo
    if (!ej.length && !decl && !S.actDone && !S.carDone && !S.carAfuera) return null;   // no hizo nada: no hay sesión que registrar
    // T42: las tres partes. Lo indicado es lo del arranque (la versión de 30 min, si la eligió); "Acortar" no lo baja. Lo salteado por molestia sale de lo indicado.
    let hechas = 0, mol = 0; S.F.forEach(F => { const h = F.sets.filter(Boolean).length; hechas += h; if (F.mol) mol += F.sets.length - h; });
    const ind0 = S.ind0 != null ? S.ind0 : S.P.fue.reduce((a, f) => a + (f.sr || 0), 0);
    const partes = { act:{ ind:S.P.act.on !== false, hecha:!!S.actDone, despues:!!(S.actDone && S.actDesp), no:!!(S.actNo && !S.actDone) },
      fue:{ ind:Math.max(0, ind0 - mol), hechas:hechas, decl:decl, declTodo:decl && !(S.recorte && S.recorte.length) && S.F.every(F => F.done || F.mol), mol:mol },
      car:{ ind:S.P.car.on === false ? 0 : S.car0 != null ? S.car0 : S.P.car.min, min:S.carDone ? S.carReal || 0 : 0, no:!!(S.carNo && !S.carDone && !S.carAfuera), afuera:S.carAfuera ? 'pend' : null, cuando:S.carAfuera && CAR_PEND ? CAR_PEND.cuando : null, despues:!!(S.carDone && S.carDesp) } };
    const s = { da:0, dk:d.k, dn:d.n, modo:ej.length || !decl ? 'guiada' : 'solo', ej:ej, partes:partes, corto:!!S.corto, ini:S.tIni || null, fin:Date.now() };
    REG_HOY.push(s); return s;
  }
  // T42 · una sola vara para "completa" (concepto abrir-tu-ritmo, D4 a D12): las partes que el profe puso ese día.
  // Activación hecha si estaba; fuerza con todas las series indicadas (sin las de "Me molesta") o declarada entera; cardio con los minutos o afuera confirmado.
  // La usan la caja Cómo entrenaste, la marca del historial y el cierre de la sesión.
  function sesCompleta(s){
    const p = s && s.partes; if (!p) return false;
    const a = !p.act.ind || p.act.hecha, f = !p.fue.ind || (p.fue.decl ? !!p.fue.declTodo : p.fue.hechas >= p.fue.ind), c = !p.car.ind || p.car.afuera === 'si' || p.car.min >= p.car.ind;
    return a && f && c;
  }
  // T42 · Cómo entrenaste: tres filas (nombre, barra, valor), en el color de cada medida. Nada nombra lo que faltó (brief C14).
  const medCol = k => MED_UNO ? 'var(--m-uno)' : 'var(--m-' + k + ')';
  const medColT = k => MED_UNO ? 'var(--m-uno)' : 'var(--m-' + k + '-t, var(--m-' + k + '))';   // T43: la cifra, en el tono legible
  const carN = m => m <= 20 ? m : Math.ceil(m / 5);   // una celda por minuto hasta 20; más, una cada 5
  function comoFilas(s, o){
    o = o || {}; const p = s.partes, R = [];
    const row = (k, n, bar, v, sr, extra, cls) => '<div class="cmrow" data-cmk="' + k + '"><span class="cmn">' + n + '</span><span class="cmbar">' + bar + '</span><span class="cmv' + (cls ? ' ' + cls : '') + '" style="color:' + medColT(k) + '">' + v + (sr ? '<span class="vh">' + sr + '</span>' : '') + '</span>' + (extra || '') + '</div>';
    if (COMO_COL) { const B = [];
      if (p.act.ind) B.push({ k:'act', n:'Activación', N:1, on:p.act.hecha ? 1 : 0, val:0, meta:1, txt:p.act.hecha ? 'Hecha' : p.act.no ? 'Hoy no' : '' });
      if (p.fue.decl) B.push({ k:'fue', n:'Fuerza', N:1, on:1, val:0, meta:1, txt:'Declarada' }); else if (p.fue.ind) B.push({ k:'fue', n:'Fuerza', N:Math.min(p.fue.ind, 15), on:Math.round(Math.min(1, p.fue.hechas / p.fue.ind) * Math.min(p.fue.ind, 15)), val:p.fue.hechas, meta:p.fue.ind, txt:p.fue.hechas ? Math.min(p.fue.hechas, p.fue.ind) + ' de ' + p.fue.ind : '' });
      if (p.car.ind) { const c = p.car, N = carN(c.ind), m = Math.min(c.min, c.ind); B.push({ k:'car', n:'Cardio', N:N, on:c.afuera === 'si' ? N : c.ind <= 20 ? m : m ? Math.max(1, Math.floor(m / 5)) : 0, val:m, meta:c.ind, txt:c.afuera === 'si' ? 'Afuera' : c.afuera === 'pend' ? 'Pendiente' : m ? m + '/' + c.ind + ' min' : c.no ? 'Hoy no' : '' }); }
      return '<div class="cmcols">' + eqSemanaSvg(B, { est:EQ_EST, col:MED_UNO ? 'var(--m-uno)' : 'var(--z3)', reg:true, nums:true, sinRayo:true, p:'cm' + (++eqUid) + '_' }) + (p.car.afuera === 'pend' && o.confirmar ? '<div class="cmpend"><span>¿Hiciste el cardio afuera?</span><button class="cmsi" data-afsi="1">Sí</button></div>' : '') + '</div>'; }
    if (p.act.ind) R.push(row('act', 'Activación', eqFila(1, p.act.hecha ? 1 : 0, medCol('act')), p.act.hecha ? 'Hecha' : p.act.no ? 'Hoy no' : '', p.act.hecha || p.act.no ? '' : 'sin registrar'));
    if (p.fue.decl) R.push(row('fue', 'Fuerza', eqFila(1, 1, medCol('fue'), 8, true), 'Declarada'));
    else if (p.fue.ind) { const n = Math.min(p.fue.hechas, p.fue.ind); R.push(row('fue', 'Fuerza', eqFila(p.fue.ind, n, medCol('fue')), n ? n + ' de ' + p.fue.ind + ' series' : '', n ? '' : 'sin registrar')); }
    if (p.car.ind) { const c = p.car, N = carN(c.ind);
      if (c.afuera === 'si') R.push(row('car', 'Cardio', eqFila(1, 1, medCol('car'), 8, true), 'Afuera'));
      else if (c.afuera === 'pend') R.push(row('car', 'Cardio', eqFila(N, 0, medCol('car')), 'Afuera · por confirmar', ({ ahora:', al salir', tarde:', más tarde hoy', otro:', otro día' }[c.cuando] || ', el cardio, afuera'), o.confirmar ? '<div class="cmpend"><span>Cardio afuera · ' + c.ind + ' min</span><button class="cmsi" data-afsi="1" aria-label="Lo hice: el cardio afuera, ' + c.ind + ' minutos">Lo hice</button></div>' : '', 'pend'));
      else { const m = Math.min(c.min, c.ind), on = c.ind <= 20 ? m : m > 0 ? Math.max(1, Math.min(N, Math.floor(m / 5))) : 0;
        R.push(row('car', 'Cardio', eqFila(N, on, medCol('car')), m ? m + ' de ' + c.ind + ' min' : c.no ? 'Hoy no' : '', m || c.no ? '' : 'sin registrar')); } }
    return '<div class="cmrows">' + R.join('') + '</div>';
  }
  function comoHtml(s, o){
    o = o || {}; if (!s || !s.partes) return '';
    const comp = sesCompleta(s);
    return '<div class="between cmh">' + (o.sinTit ? '' : '<span class="wktit"><span class="sig"><b>Tu</b> <i>entrenamiento</i></span></span>') + (comp ? '<span class="tagi sm"><span>Sesión completa ⚡</span></span>' : '') + '</div>' +
      (o.fecha ? '<span class="small muted">' + ultCuando(s.da) + ' · ' + s.dn + '</span>' + estuvoHtml(s.da) : '') + comoFilas(s, o);
  }
  // T42 (D9): "Lo hago afuera" queda pendiente hasta que el socio confirma con un toque; entonces se enciende como declarado y cuenta para completa.
  function regAfueraSi(){ const R = regTodas(); for (let i = R.length - 1; i >= 0; i--) { const c = R[i] && R[i].partes && R[i].partes.car; if (c && c.afuera === 'pend') { c.afuera = 'si'; CAR_PEND = null; return R[i]; } } return null; }
  // ---- "Último entrenamiento" (fila 71; Juanjo, 2/12): la leyenda y "Ver", que despliega a voluntad lo que hizo ----
  // Sale solo del registro: sin registros no aparece. Lleva la fecha y no reprocha. En Hoy suma la figura con lo registrado (fila 6).
  const DIAS_N = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const ultCuando = da => da === 0 ? 'Hoy' : da === 1 ? 'Ayer' : da <= 6 ? 'El ' + DIAS_N[diaAtras(da).getDay()] : 'El ' + dmCorto(diaAtras(da));
  function ultHtml(donde){
    const u = ultSesion(); if (!u) return '';
    const ab = ULT_AB === donde;
    let h = '<button class="ultb" type="button" data-ult="' + donde + '" aria-expanded="' + ab + '"><span>Último entrenamiento</span><b>' + (ab ? 'Ocultar' : 'Ver') + '</b></button>';
    if (!ab) return h;
    h += '<div class="ultd"><p class="ultq">' + ultCuando(u.da) + ' · ' + u.dn + '</p>' + estuvoHtml(u.da);
    if (!u.ej.length) h += '<p class="ultn">' + (u.modo === 'solo' ? 'Fuiste por tu cuenta, sin anotar los ejercicios.' : 'No quedaron ejercicios anotados.') + '</p>';
    else {
      h += '<ul class="ultl">' + u.ej.map(e => '<li>' + e.n + '</li>').join('') + '</ul>';
      const M = []; u.ej.forEach(e => (e.mus || []).forEach(m => { if (!M.includes(m)) M.push(m); }));
      if (donde === 'hoy' && M.length) { const mt = M.map(m => musName[m].toLowerCase()).join(', ');
        h += '<div class="ultf"><svg class="bmap" viewBox="0 0 160 150" role="img" aria-label="Lo que registraste: ' + mt + '">' + bmapSvg(M, [], []) + '</svg><span class="small muted">Lo que registraste: ' + mt + '.</span></div>'; }
    }
    return h + '</div>';
  }
  // ---- La hoja de arranque: quién está en la sala ahora (el hecho y la acción, sin promesa) y "¿Alguna molestia?" (fila 5) ----
  function salaAhoraHtml(){
    const n = EN_SALA == null ? 3 : EN_SALA; if (!n) return '';   // sin el dato o fuera de horario, no aparece
    return '<div class="arrsala"><span class="small muted">En la sala ahora</span><span class="caras">' + salaProfes().map(p => '<span class="carai">' + caraHtml(p.n) + p.n + '</span>').join('') + '</span><span class="small muted">En la sesión los llamás con el botón Profe.</span></div>';
  }
  function betaTexto(){ return '<p class="obsub" style="margin:0">Estás probando Vivapp con Viva. Para que funcione, guardamos:</p>' +
        '<ul class="obl"><li><b>Tus entradas al gimnasio.</b> Viva ya las registra en el molinete; acá las ves vos, hasta el día anterior.</li><li><b>Lo que anotás al entrenar:</b> las series y las cargas.</li><li><b>Lo que nos contás de vos:</b> qué buscás, tu experiencia y tu meta.</li></ul>' +
        '<p class="obsub" style="margin:0">Lo ves vos y lo pueden ver los profes de Viva. Lo bajás o lo borrás cuando quieras, en Tu cuenta.</p>' +
        '<p class="obsub" style="margin:0">De tu salud no guardamos nada, salvo que nos lo cuentes vos: ahí te preguntamos aparte.</p>'; }   // T39: el mismo texto en el onboarding y en Tu cuenta
  function saludTexto(){ return 'Lo usamos solo para armar tu sesión de hoy sin cargar esa zona. No lo guardamos para otro día ni lo ve nadie más, salvo que vos lo pidas.'; }
  function molHtml(){
    if (SALUD_NO) return '<div class="arrmol"><span>Si algo te molesta, avisale a un profe en la sala</span></div>';   // T39: retiró el permiso de salud (la cura 7)
    const fu = chkFuHtml();
    if (MOLESTIA && !esMenor() && !prep.done) return '<div class="arrmol q">' + chkHtml(true) + '</div>';   // con una molestia guardada: cómo está hoy
    if (CUIDA) return '<div class="arrmol"><span>Hoy cuidamos ' + zonaTxt(CUIDA) + '</span><button class="link lime" type="button" data-mol="no">Quitar</button></div>' + fu;
    if (MOLESTIA) return fu;
    return '<button class="arrmol" type="button" data-mol="si"><span>¿Alguna molestia?</span><b>Contar</b></button>';
  }
  // El consentimiento de salud va aparte, la primera vez que el socio declara algo (piso; R8). Menores: no se guarda nada.
  function molClick(v){
    if (v === 'no') { chkReset(); if (!MOLESTIA) CUIDA = null; if (SALA) salaRehacer(); renderEntHoy(); return; }
    if (!SALUD_OK && !esMenor()) { $('#salaSheetIn').innerHTML = '<span class="h2">Es un dato de salud</span><span class="muted" style="line-height:1.45">' + saludTexto() + '</span><button class="btn" data-salud="si">Dale, te cuento</button><button class="btn ghost" data-close>Ahora no</button>'; $('#salaSheet').hidden = false; return; }
    chkAnswer('cuidar');
  }
//#bloque 305
  // ===== v44 · Onboarding de Entrenar (instrucción, sección 9; propuesta 4 bis) =====
  // Se propone completo la primera vez y decide el socio. Cada pregunta se puede saltear. "Después vemos" lo reofrece una sola vez (en Hoy).
  // Sin peso ni altura: el cuerpo entra por el Índice FIT. Edad y género vienen de EVO. Nunca en medio de una sesión.
  var OB = { step:'inv', obj:[], zonaAbierta:false, zona:null, meta:3, later:0, reofrecer:false, hecho:false, res:{}, salt:[], only:null };
  var OB_STEPS = ['obj', 'exp', 'cui', 'meta'];
  // T2 (12/11): "Retomo" es la cuarta opción; activa lo que ya existe para el que vuelve (etapa "vuelvo": 80 %, sin carga sugerida)
  var OB_EXP = [['arranco', 'Recién arranco', 'Nunca entrené'], ['retomo', 'Retomo', 'Entrené antes, dejé y vuelvo a arrancar'], ['habitual', 'Entreno hace un tiempo', 'Ya conozco las máquinas'], ['avanzado', 'Entreno hace años', 'Sé armar mi rutina']];
  var OB_DEP = ['Fútbol', 'Pádel', 'Running', 'Tenis', 'Básquet', 'Hockey', 'Otro'];
  const obSteps = () => OB.only || OB_STEPS;
  function obExp(k){   // Retomo = experiencia Habitual + etapa "vuelvo"
    EXP = k === 'retomo' ? 'habitual' : k; OB.res.exp = k;
    if (k === 'retomo') { ETAPA = 'vuelvo'; $('.app').dataset.etapa = ETAPA; $$('#etPick [data-et]').forEach(y => y.setAttribute('aria-pressed', y.dataset.et === 'vuelvo')); }
    try { renderProg(); } catch (e) {} $$('#expPick [data-exp]').forEach(y => y.setAttribute('aria-pressed', y.dataset.exp === EXP));
  }
  var OB_ZONAS = ['Hombro', 'Codo', 'Muñeca', 'Espalda', 'Cadera', 'Rodilla', 'Tobillo', 'Otra'];
  var OB_BOLT = '<svg class="vbolt" viewBox="0 0 16 24" aria-hidden="true"><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z" fill="currentColor"/></svg>';
  function obAbrir(solo){
    if (MOM === 'sesion') { toast('Nunca en medio de una sesión: primero cerrala'); return; }
    if (solo) { OB.only = OB_STEPS.filter(s => OB.salt.includes(s)); OB.step = OB.only[0]; OB.zonaAbierta = false; OB.zona = null; obRender(); go('onbE'); return; }
    OB.dia1 = false; OB.only = null; OB.salt = []; OB.e60 = ETAPA === '60';   // la edad viene de EVO; en la demo, de la etapa "60 o más" al abrir
    OB.step = 'inv'; OB.obj = []; OB.zonaAbierta = false; OB.zona = null; OB.meta = 2; OB.res = {};   // T36: 2 marcada (fila 12)
    obRender(); go('onbE');
  }
  function obTop(){
    const S = obSteps(), i = S.indexOf(OB.step);
    return '<div class="obtop"><button class="iconbtn" data-ob="back" aria-label="Volver"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>' +
      '<span class="obdots" aria-label="Pregunta ' + (i + 1) + ' de ' + S.length + '">' + S.map((s, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</span>' +
      '<button class="link" data-ob="skip" style="padding:0 4px">Saltear</button></div>';
  }
  function obRender(){
    const b = $('#obBody'), f = $('#obFoot'); let h = '', ft = '';
    if (OB.step === 'ing') {   // T36 · el primer día (R8): ingreso con la cuenta que creó Viva Gestión. Cómo se entra no está definido: va rotulado
      h = '<div style="height:24px"></div><span class="wktit"><span class="sig">' + firma('Entrá a Vivapp') + '</span></span>' +
        '<p class="sv big">' + OB_BOLT + '<span>Viva te creó una cuenta para la prueba. Entrás con ella y en un minuto estás adentro.</span></p>' +
        '<p class="obsub" style="margin:0">En esta maqueta no hay clave: cómo se ingresa lo define Viva Gestión.</p>';
      ft = '<button class="accbtn on" data-ob="ing"><span>Entrar</span></button>';
    } else if (OB.step === 'beta') {   // el consentimiento del beta: qué se guarda, quién lo ve, cómo se baja y se borra; nombra las entradas antes de Inicio
      h = '<div style="height:24px"></div><span class="wktit"><span class="sig">' + firma('Antes de empezar') + '</span></span>' +
        betaTexto();
      ft = '<button class="accbtn on" data-ob="beta"><span>Acepto y sigo</span></button><button class="link obsec" data-ob="betano" style="width:100%">Ahora no</button>';
    } else if (OB.step === 'inv') {
      h = '<div style="height:24px"></div><span class="wktit"><span class="sig">' + firma('Armemos tu entrenamiento') + '</span></span>' +
        '<p class="sv big">' + OB_BOLT + '<span>Cuatro preguntas, menos de un minuto. Es lo que tu profe necesita saber para tu rutina.</span></p>' +
        '<p class="obsub" style="margin:0">Sin peso ni medidas. Podés saltear cualquier pregunta.</p>';
      ft = '<button class="accbtn on" data-ob="dale"><span>Dale</span></button><button class="link obsec" data-ob="later" style="width:100%">Después vemos</button>';
    } else if (OB.step === 'obj') {
      const L = OBJS.filter(o => !(esMenor() && o[0] === 'ver'));
      h = obTop() + '<span class="h2 obq">¿Qué buscás?</span><p class="obsub">Tu profe lo usa para armar tu rutina. Elegí hasta dos; la primera es la principal.</p>' +
        '<div class="oblist">' + L.map(o => { const i = OB.obj.indexOf(o[0]);
          return '<button class="objopt" data-obo="' + o[0] + '" aria-pressed="' + (i >= 0) + '"><span style="font-weight:700;font-size:16px">' + o[1] + '</span><small>' + o[2] + '</small>' + (i === 0 ? '<em>Principal</em>' : i === 1 ? '<em>Segundo</em>' : '') + '</button>'; }).join('') + '</div>' +
        (OB.obj.includes('rend') ? '<span class="small muted" style="font-weight:700;margin-top:6px">¿En qué deporte? <span style="font-weight:400">· opcional</span></span><div class="opts">' + OB_DEP.map(d => '<button class="opt" data-obd="' + d + '" aria-pressed="' + (OB.res.dep === d) + '">' + d + '</button>').join('') + '</div>' : '');
      ft = '<button class="accbtn' + (OB.obj.length ? ' on' : '') + '" data-ob="next"' + (OB.obj.length ? '' : ' disabled') + '><span>Seguir</span></button>';
    } else if (OB.step === 'exp') {
      h = obTop() + '<span class="h2 obq">¿Cuánto venís entrenando?</span><p class="obsub">Así sabemos cuánto explicarte.</p>' +
        '<div class="oblist">' + OB_EXP.map(x => '<button class="objopt" data-obx="' + x[0] + '" aria-pressed="' + (OB.res.exp === x[0]) + '"><span style="font-weight:700;font-size:16px">' + x[1] + '</span><small>' + x[2] + '</small></button>').join('') + '</div>';
    } else if (OB.step === 'cui') {
      if (esMenor()) {
        h = obTop() + '<span class="h2 obq">¿Hay algo que tengamos que cuidar?</span><p class="obsub">Una lesión, un dolor o algo que te molesta. Si hay algo, contáselo a tu profe en la sala.</p>' +
          '<div class="oblist"><button class="objopt" data-obc="no"><span style="font-weight:700;font-size:16px">No, nada</span></button><button class="objopt" data-obc="profe"><span style="font-weight:700;font-size:16px">Sí, quiero contarle a mi profe</span><small>No guardamos nada en la app</small></button></div>';
      } else if (OB.zona) {
        h = obTop() + '<span class="h2 obq">' + (OB.zona === 'Otra' ? 'Lo cuidamos' : 'Cuidamos ' + zonaTxt(OB.zona)) + '</span><div class="obcons"><span class="h2">Un dato de salud</span><span class="muted" style="line-height:1.5">Esto es un dato de salud. Lo guardamos solo para cuidarte en la rutina y se borra cuando lo das por resuelto. Vos elegís si lo puede ver tu profe.</span>' +
          '<div class="stack" style="gap:8px"><button class="btn sm" data-obg="1p">Guardar y que lo vea mi profe</button><button class="btn ghost sm" data-obg="1">Guardar solo para mí</button><button class="btn ghost sm" data-obg="0">No guardar</button></div></div>';
      } else {
        h = obTop() + '<span class="h2 obq">¿Hay algo que tengamos que cuidar?</span><p class="obsub">Una lesión, un dolor o una zona que te molesta.</p>' +
          (OB.zonaAbierta
            ? '<div class="opts g2" id="obZ">' + OB_ZONAS.map(z => '<button class="opt" data-obz="' + z + '" style="min-height:52px">' + z + '</button>').join('') + '</div><button class="link lime" data-obc="profe" style="min-height:44px">Prefiero hablarlo con mi profe</button>'
            : '<div class="oblist"><button class="objopt" data-obc="no"><span style="font-weight:700;font-size:16px">No, nada</span></button><button class="objopt" data-obc="si"><span style="font-weight:700;font-size:16px">Sí, hay algo</span><small>Elegís la zona; la rutina la evita</small></button>' +
              (OB.e60 ? '<button class="objopt" data-obc="edad"><span style="font-weight:700;font-size:16px">Adaptala a mi edad</span><small>Queda anotado para tu profe</small></button>' : '') + '</div>');
      }
    } else if (OB.step === 'meta') {
      const n = OB.meta;
      h = obTop() + '<span class="h2 obq">¿Nos ponemos una meta?</span>' +
        '<div class="obmeta"><button data-obm="-1" aria-label="Una vez menos"' + (n <= 2 ? ' disabled' : '') + '>−</button><b>' + n + '</b><button data-obm="1" aria-label="Una vez más"' + (n >= 7 ? ' disabled' : '') + '>+</button></div>' +
        '<p class="sv big">' + OB_BOLT + '<span>Venir ' + n + ' veces por semana. ' + (metaHoy(n) ? 'Vale desde hoy.' : 'Esta semana ya viniste ' + WK.vis + ': vale desde el lunes.') + '</span></p>' +
        '<p class="obsub" style="margin:0">La cambiás cuando quieras.</p>';
      ft = '<button class="accbtn on" data-ob="next"><span>Dale</span></button>';
    } else if (OB.step === 'fin') {
      const r = OB.res, o = r.obj && r.obj.length ? r.obj.map(k => OBJS.find(x => x[0] === k)[1] + (k === 'rend' && r.dep ? ' (' + r.dep.toLowerCase() + ')' : '')).join(' · ') : 'Lo vemos con tu profe';
      const ex = r.exp ? OB_EXP.find(x => x[0] === r.exp)[1] : 'Lo vemos con tu profe';
      const cu = r.cui === 'no' ? 'Nada' : r.cui === 'profe' ? 'Lo hablás con tu profe' : r.cui === 'edad' ? 'Tu edad' : r.cui === 'guardado' ? zonaTxt(r.zona).replace(/^tu /, '').replace(/^./, c => c.toUpperCase()) + (MOLESTIA && MOLESTIA.profe ? ' · lo puede ver tu profe' : ' · solo vos') : r.cui === 'hoy' ? 'Solo hoy' : 'Sin responder';
      const nada = OB_STEPS.every(s => OB.salt.includes(s));
      const d = rutinas[actual].dias[rutinas[actual].next];
      // T36 · fila 13: dice lo que pasó, con el estado de la rutina del mismo lugar que Hoy y la hoja (R5) y sin prometer lo que no consta (R4)
      const RL = rutLinea(), RE = rutEstado();
      h = '<div style="height:24px"></div><span class="wktit"><span class="sig">' + firma(RE.ia ? 'Tu rutina' : RE.e === 'nada' ? 'Listo, ya nos contaste' : RE.e === 'base' ? 'Arrancás con la rutina de Viva' : 'Tu rutina está firmada') + '</span></span>' +
        (RE.e === 'nada' ? '' : '<p class="sv big">' + OB_BOLT + '<span>Hoy toca ' + d.n.toLowerCase() + '.</span></p>') +
        '<p class="obsub obrut" style="margin:0">' + RL.t + (RL.sub ? '. ' + RL.sub : '') + '</p>' +
        '<div class="obres"><div><span>Buscás</span><b>' + o + '</b></div><div><span>Experiencia</span><b>' + ex + '</b></div><div><span>Cuidamos</span><b>' + cu + '</b></div><div><span>Tu meta</span><b>' + (r.meta ? r.meta + ' por semana' : META_SEM + ' por semana') + '</b></div></div>' +
        '<p class="obsub" style="margin:0">' + (nada ? 'Cuando quieras, contanos de vos desde Hoy.' : (RE.profe || 'El profe que arme tu rutina') + ' puede ver lo que nos contaste.') + '</p>';
      ft = '<button class="accbtn on" data-ob="ver"><span>' + (OB.dia1 || RE.e === 'nada' ? 'Ir a tu inicio' : 'Ver tu rutina') + '</span></button>';
    }
    b.innerHTML = h; f.innerHTML = ft; f.hidden = !ft; b.scrollTop = 0;
  }
  function obNext(){
    const S = obSteps(), i = S.indexOf(OB.step);
    OB.salt = OB.salt.filter(s => s !== OB.step);
    if (OB.step === 'obj' && OB.obj.length) { OBJ = OB.obj.slice(); OB.res.obj = OBJ.slice(); }
    if (OB.step === 'meta') { metaElegir(OB.meta); OB.res.meta = OB.meta; }
    OB.step = i < S.length - 1 ? S[i + 1] : 'fin';
    if (OB.step === 'fin') obFin(); obRender();
  }
  function obFin(){
    OB.hecho = true; OB.reofrecer = false; OB.only = null;
    try { if (NUEVO != null) nvRefresh(); renderForma(); renderSemanaDet(); renderAcc(); renderHoy(); renderToday(); } catch (e) {}
  }
  $('#obBody').addEventListener('click', e => {
    const a = e.target.closest('[data-ob]');
    const S = obSteps();
    if (a && a.dataset.ob === 'back') { const i = S.indexOf(OB.step); if (OB.step === 'cui' && (OB.zona || OB.zonaAbierta)) { OB.zona = null; OB.zonaAbierta = false; } else if (i <= 0 && OB.only) { OB.only = null; go('hoy'); return; } else OB.step = i <= 0 ? 'inv' : S[i - 1]; obRender(); return; }
    if (a && a.dataset.ob === 'skip') { if (!OB.salt.includes(OB.step)) OB.salt.push(OB.step); if (OB.step === 'obj') OB.obj = []; if (OB.step === 'cui') { OB.zona = null; OB.zonaAbierta = false; } if (OB.step === 'meta') { if (OB.dia1) metaElegir(2); OB.meta = META_SEM; } S.indexOf(OB.step) === S.length - 1 ? (OB.step = 'fin', obFin()) : (OB.step = S[S.indexOf(OB.step) + 1]); obRender(); return; }
    const dp = e.target.closest('[data-obd]'); if (dp) { OB.res.dep = OB.res.dep === dp.dataset.obd ? null : dp.dataset.obd; obRender(); return; }
    const o = e.target.closest('[data-obo]'); if (o) { const k = o.dataset.obo, i = OB.obj.indexOf(k); if (i >= 0) OB.obj.splice(i, 1); else { if (OB.obj.length >= 2) OB.obj.pop(); OB.obj.push(k); } obRender(); return; }
    const x = e.target.closest('[data-obx]'); if (x) { obExp(x.dataset.obx); x.setAttribute('aria-pressed', 'true'); setTimeout(obNext, 220); return; }
    const c = e.target.closest('[data-obc]'); if (c) { const k = c.dataset.obc;
      if (k === 'si') { OB.zonaAbierta = true; obRender(); return; }
      OB.res.cui = k; if (k === 'profe') toast('Listo. Queda anotado para tu profe'); if (k === 'edad') toast('Listo. Queda anotado para tu profe'); obNext(); return; }
    const z = e.target.closest('[data-obz]'); if (z) { OB.zona = z.dataset.obz; obRender(); return; }
    const g = e.target.closest('[data-obg]'); if (g) {
      if (g.dataset.obg !== '0') { MOLESTIA = { zona:OB.zona, bien:0, profe:g.dataset.obg === '1p' }; OB.res.cui = 'guardado'; OB.res.zona = OB.zona; ETAPA = 'molestia'; $('.app').dataset.etapa = ETAPA; $$('#etPick [data-et]').forEach(y => y.setAttribute('aria-pressed', y.dataset.et === 'molestia')); try { chkReset(); } catch (e2) {} toast('Guardado. Te vamos a preguntar cómo está ' + zonaTxt(OB.zona)); }
      else { OB.res.cui = 'hoy'; CUIDA = OB.zona; toast('No lo guardamos. Hoy lo cuidamos igual'); }
      OB.zona = null; OB.zonaAbierta = false; obNext(); return; }
    const m = e.target.closest('[data-obm]'); if (m) { OB.meta = Math.max(2, Math.min(7, OB.meta + +m.dataset.obm)); obRender(); return; }
  });
  $('#obFoot').addEventListener('click', e => {
    const a = e.target.closest('[data-ob]'); if (!a || a.disabled) return; const k = a.dataset.ob;
    if (k === 'ing') { OB.step = 'beta'; obRender(); }
    else if (k === 'beta') { BETA_OK = true; CTA.beta = { ok:true, f:ahora(), rev:null }; OB.step = 'inv'; obRender(); }
    else if (k === 'betano') { toast('Sin tu acuerdo no guardamos nada. Cuando quieras, volvé a entrar'); OB.step = 'ing'; obRender(); }
    else if (k === 'later' && OB.dia1) { OB.dia1 = false; metaElegir(2); try { renderHoy(); renderToday(); } catch (_) {} toast('Dale. Tu meta es de 2 por semana: la cambiás cuando quieras'); go('inicio'); }   // el que saltea llega a un Inicio con meta 2 (R8)
    else if (k === 'dale') { OB.step = 'obj'; obRender(); }
    else if (k === 'next') obNext();
    else if (k === 'later') { OB.later++; OB.reofrecer = OB.later === 1; toast(OB.reofrecer ? 'Dale. Te lo volvemos a ofrecer una sola vez' : 'Listo, no te lo preguntamos más'); go('hoy'); }
    else if (k === 'ver') { const ini = OB.dia1 || rutEstado().e === 'nada'; OB.dia1 = false; go(ini ? 'inicio' : 'hoy'); }
  });
  // "Contanos de vos · 30 s" (T2): con el onboarding hecho y algo salteado, una tarjeta discreta y fija en Hoy que pregunta solo lo salteado
  function obHoy(){ const el = $('#hOnb'); if (!el) return; const contame = OB.hecho && OB.salt.length > 0;
    el.hidden = MOM === 'sesion' || !(contame || (OB.reofrecer && !OB.hecho));
    $('span', el).innerHTML = contame ? '<b>Contanos de vos</b> · 30 s. ' + (OB.salt.length === 1 ? 'Una pregunta' : OB.salt.length + ' preguntas') + ' que salteaste.' : '<b>¿Armamos tu entrenamiento?</b> Son 4 preguntas.';
    $('#hOnbNo').hidden = contame; }
  $('#hOnbSi').addEventListener('click', () => { if (OB.hecho && OB.salt.length) { obAbrir(true); return; } OB.reofrecer = false; obAbrir(); OB.step = 'obj'; obRender(); });
  $('#hOnbNo').addEventListener('click', () => { OB.reofrecer = false; OB.later = 2; obHoy(); toast('Listo. Te lo volvemos a preguntar más adelante');   /* T42: Tu semana ya no es un lugar de Inicio */ });
  // ---- T2 · Formulario de la rutina (captación, pago por uso y socio): objetivo y experiencia desde OBJS y OB_EXP ----
  var IA = { obj:[], exp:null };
  function iaDeProfes(){ return leadMode || modo === 'ppu'; }   // al que no es socio, la rutina se elige entre las plantillas de los profes (piso, dueno.md 35)
  function iaForm(){
    const prof = iaDeProfes();
    $('#iaPillT').textContent = prof ? 'RUTINAS DE LOS PROFES' : 'RUTINA CON IA';
    $('#iaLoadT').textContent = prof ? 'Buscando entre las rutinas de los profes…' : 'Armando tu rutina…';
    $('#resProfe').hidden = !prof;
    $('#resProfeTxt').textContent = leadMode ? 'Elegida entre las rutinas que armaron los profes de Viva. Un profe la revisa con vos en tu primera visita.' : 'Elegida entre las rutinas que armaron los profes de Viva. Un profe la revisa con vos en la sala.';
    $('#iaObj').innerHTML = OBJS.map(o => { const i = IA.obj.indexOf(o[0]); return '<button class="objopt" data-iao="' + o[0] + '" aria-pressed="' + (i >= 0) + '"><span style="font-weight:700">' + o[1] + '</span><small>' + o[2] + '</small>' + (i === 0 ? '<em>Principal</em>' : i === 1 ? '<em>Segundo</em>' : '') + '</button>'; }).join('');
    $('#iaExp').innerHTML = OB_EXP.map(x => '<button class="objopt" data-iax="' + x[0] + '" aria-pressed="' + (IA.exp === x[0]) + '"><span style="font-weight:700">' + x[1] + '</span><small>' + x[2] + '</small></button>').join('');
  }
  $('#iaForm').addEventListener('click', e => {
    const o = e.target.closest('[data-iao]'); if (o) { const k = o.dataset.iao, i = IA.obj.indexOf(k); if (i >= 0) IA.obj.splice(i, 1); else { if (IA.obj.length >= 2) IA.obj.pop(); IA.obj.push(k); } iaForm(); return; }
    const x = e.target.closest('[data-iax]'); if (x) { IA.exp = x.dataset.iax; iaForm(); }
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-go="ia"],#leadStart,#nLead')) setTimeout(iaForm, 0); });
  iaForm();
//#bloque 306
  // ===== v46 · T7 El acompañante (docs/tickets/T7-el-acompanante.md) =====
  // Quien lleva la sesión es este motor determinista: rutina, tiempos, registro "como estaba indicado" y plantillas.
  // El modelo de lenguaje sería solo intérprete de lo que el socio dice (en la demo, frases pretranscriptas), siempre con confirmación.
  // Al vencer el tiempo de un paso, propone el siguiente; a los 5 minutos repregunta una sola vez; NUNCA avanza solo (decisión de Juanjo, 1/11).
  var VOZ = false, AURIC = true, MANUAL = false, RAPIDO = true, DSEG = 2;
  var MT_REPREG = 300;
  var mtVel = () => RAPIDO ? 10 : 1;  // reloj de la demo: real o rápido ×10
  // Tiempo esperado (s): el que define el profe por ejercicio (t) o el valor por defecto series × reps × 3 s + descansos de 60 s + 30 s
  var tEx = f => f.t || (f.sr * (f.seg ? f.rep : f.rep * 3) + (f.sr - 1) * 60 + 30);
  function mtDur(st){ const P = SALA.P; if (st === 'act') return P.act.min * 60; if (st === 'car') return SALA.carMin * 60; return tEx(fx(+st.slice(1))); }
  const ART = { dominadas:'las', sentadilla:'la', prensa:'la', plancha:'la', cinta:'la', bici:'la', elíptica:'la' };
  function pasoCorto(st){ if (st === 'act') return 'la activación'; const w = (st === 'car' ? SALA.P.car.maq : fx(+st.slice(1)).n).split(' ')[0].toLowerCase(); return (ART[w] || 'el') + ' ' + w; }
  const exTxt = i => { const f = fx(i), F = SALA.F[i]; return f.n.toLowerCase() + ', ' + f.sr + ' × ' + F.reps[0] + (f.seg ? ' segundos' : '') + (F.kg ? ' con ' + fmtKg(F.kg) + ' kg' : ''); };
  function mtProx(){ const S = SALA, nx = steps()[S.step + 1]; if (!nx) return ''; if (nx === 'car') return 'Sigue ' + S.P.car.maq.toLowerCase() + ' · ' + S.carMin + ' min'; const i = +nx.slice(1), F = S.F[i]; return 'Sigue ' + fx(i).n.toLowerCase() + (F.kg ? ' · ' + fmtKg(F.kg) + ' kg' : ''); }
  function mtPropTxt(st){ return st === 'car' ? '¿Terminaste ' + pasoCorto(st) + '? Tocá Listo y cerramos' : '¿Listo con ' + pasoCorto(st) + '? ' + mtProx(); }
  function mtRepTxt(st){ return '¿Seguís con ' + pasoCorto(st) + '? Cuando termines, tocá Listo.'; }
  // ---- Descanso y fatiga (regla de Juanjo, 1/11): Arranco y Habitual. Parámetros de demo; E3 verifica la evidencia ----
  // v52 · T9: la frase sale del mismo cálculo que "Tu cuerpo hoy" (bloque 307), no de una tabla fija
  function descansoTxt(){ if (EXP === 'avanzado') return ''; const c = cuerpoHoy(); return c.rec.length ? recFrase(c.rec) : ''; }
  // Nunca "no vengas" a quien viene menos que su meta: el descanso total se propone solo con la semana ya cumplida
  function fatigaTxt(){ return EXP !== 'avanzado' && DSEG >= 5 && semCumplida() && MOM !== 'sesion' ? 'Venís ' + DSEG + ' días seguidos y ya cumpliste tu semana ⚡' + (CHK === 'todo' ? '' : CHK === 'sinen' ? ' Hoy venís sin energía: si mañana seguís así, descansar también cuenta.' : ' Si sentís el cuerpo cargado, mañana podés descansar: también cuenta.') : ''; }
  function mtSaludo(){
    const P = SALA.P, d = rutinas[actual].dias[rutinas[actual].next], ds = descansoTxt();
    return (NOENT ? 'Arrancamos.' : 'Llegaste a Sarmiento.') + (ETAPA === 'vuelvo' && P.fue.some(f => f.vuelvo) ? ' Volviste: hoy vamos al 80% de lo que hiciste la última vez.' : ' Hoy toca ' + d.n.toLowerCase() + (ds ? ' y ' + ds.charAt(0).toLowerCase() + ds.slice(1) : '') + ': arrancamos con ' + P.act.min + ' minutos de activación.');
  }
  // ---- La voz (escalón 1): plantillas, síntesis del teléfono, solo con auriculares. Sin síntesis, solo texto ----
  const vozTxt = t => String(t).replace(/<[^>]+>/g, '').replace(/\s*⚡\s*(?=\S)/g, '. ').replace(/⚡/g, '').replace(/([.?!])\. /g, '$1 ').replace(/(\d+),5/g, '$1 y medio').replace(/(\d+) × (\d+)/g, '$1 series de $2').replace(/\bkg\b/g, 'kilos').replace(/\bmin\b/g, 'minutos').replace(/·/g, ',').replace(/\s+/g, ' ').trim();
  var vozES = null;
  // v47: entre las voces en español del teléfono, primero la calidad (premium, mejorada) y después la región; las voces locales antes que las de red
  function vozElegir(){ try { const q = v => { const n = v.name + ' ' + (v.voiceURI || ''); return (/premium|enhanced|mejorad|neural|natural/i.test(n) ? 0 : 10) + (/compact/i.test(n) ? 3 : 0) + (v.localService === false ? 5 : 0) + (/^es[-_](AR|UY)/i.test(v.lang) ? 0 : /^es[-_](419|US|MX)/i.test(v.lang) ? 1 : 2); }; vozES = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)).sort((a, b) => q(a) - q(b))[0] || null; } catch (_) {} }
  try { if (window.speechSynthesis) { vozElegir(); speechSynthesis.onvoiceschanged = vozElegir; } } catch (_) {}
  const vozHay = () => { try { return !!window.speechSynthesis; } catch (_) { return false; } };
  // Reglas duras en el motor, no en el prompt: solo los momentos fijos y nunca lo de la lista "nunca por voz" (una más, dolor, cambiar cargas, datos sensibles). Nunca por parlante: solo con auriculares
  var VOZ_MOMENTOS = { inicio:1, ejercicio:1, descanso:1, cierre:1, respuesta:1, sistema:1 };
  var NUNCA_VOZ = /\buna m[aá]s\b|duel|dolor|molest|lesi[oó]n|\b(sub[ií]|prob[aá]|subimos|bajamos|sum[aá]|sac[aá])\b|\bbaj[aá] (a|la carga|el peso)\b|salud|consentimiento|menor de|calor[ií]/i;
  function hablar(t, k){ if (!(VOZ && AURIC && vozHay()) || !t || !VOZ_MOMENTOS[k] || NUNCA_VOZ.test(vozTxt(t))) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(vozTxt(t)); u.lang = vozES ? vozES.lang : 'es-AR'; if (vozES) u.voice = vozES; u.rate = 1; speechSynthesis.speak(u); } catch (_) {} }
  const callar = () => { try { speechSynthesis.cancel(); } catch (_) {} };
  // ---- Cambio de paso (cualquiera sea el modo: toque, pantalla bloqueada o deslizar) ----
  // ---- v51 · Voz en momentos fijos (docs/entrenar-propuesta.md § 3): al arrancar, antes de cada ejercicio, fin del descanso y resumen al cerrar. Entre medio, silencio ----
  function vozEj(st){
    const S = SALA; if (st === 'car') return S.P.car.maq + ', ' + S.carMin + ' min, ' + S.P.car.txt + '. Podés hablar, pero no cantar.';
    const i = +st.slice(1), f = fx(i), F = S.F[i];
    return f.n + ': ' + prescVoz(f, F) + '.' + (f.ctl && !F.swap ? ' ' + f.ctl + '.' : '');  // T17: la misma prescripción que la pantalla
  }
  function vozFinDescanso(){ const S = SALA, i = curF(); if (!S || i < 0) return; const F = S.F[i], j = F.sets.indexOf(false); hablar('Descanso terminado.' + (j >= 0 ? ' ' + serieAhora(fx(i), F, j, true) + '.' : ''), 'descanso'); }
  function vozResumen(S, recKg){
    const nF = S.F.filter(f => f.done && !f.decl).length, p = [];
    if (S.actDone) p.push('la activación'); if (S.F.some(f => f.decl)) p.push('la fuerza'); else if (nF) p.push(nF + (nF === 1 ? ' ejercicio' : ' ejercicios') + ' de fuerza'); if (S.carDone) p.push(S.carReal + ' min de ' + S.P.car.maq.toLowerCase());
    return (p.length ? 'Hiciste ' + (p.length > 1 ? p.slice(0, -1).join(', ') + ' y ' + p[p.length - 1] : p[0]) + '.' : 'Cerramos la sesión.') + (recKg ? ' En ' + recKg.n.toLowerCase() + ' subiste a ' + fmtN(recKg.v) + (recKg.u === 's' ? ' segundos.' : ' kilos.') : '');
  }
  // ---- Cambio de paso (cualquiera sea el modo: toque, pantalla bloqueada o deslizar) ----
  function mtCambio(S){
    const sts = steps(), a = S.mtStep, b = S.step;
    S.mtStep = b; S.el = 0; S.vence = false; S.repreg = false; S.hito = '';
    if (a === null || a === undefined || b <= a) return;
    const sa = sts[a], sb = sts[b];
    if (sb === 'car' && !MANUAL) cronoArrancar();
    if (sa[0] === 'f') { const i = +sa.slice(1), F = S.F[i], f = fx(i); if (F.done && !F.swap && f.prev && F.kg > f.prev && EXP !== 'arranco' && !esMenor()) S.hito = 'Récord en ' + f.n.toLowerCase() + ''; } // solo en pantalla
    hablar(vozEj(sb), 'ejercicio');
  }
  function mtHtml(st){
    const S = SALA; if (S.mtStep !== S.step) mtCambio(S);
    const b = t => '<p class="sv smt"><span>' + t + '</span></p>';
    if (S.pausa) return b('En pausa: el reloj de la sesión te espera.');
    if (!MANUAL && S.vence) return b(S.repreg ? mtRepTxt(st) : mtPropTxt(st));
    return S.hito ? b(S.hito) : '';
  }
  function mtPos(st){ const S = SALA; $('#salaPos').textContent += S.pausa ? ' · en pausa' : !MANUAL && st !== 'car' ? ' · ≈ ' + Math.max(1, Math.round(mtDur(st) / 60)) + "'" : ''; }
  const ICO_PAU = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>', ICO_SEG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  function mtFoot(){
    const S = SALA;
    const p = $('#salaPausa'); p.hidden = MANUAL; p.innerHTML = S && S.pausa ? ICO_SEG : ICO_PAU; p.setAttribute('aria-label', S && S.pausa ? 'Seguir la sesión' : 'Pausar la sesión'); p.setAttribute('aria-pressed', !!(S && S.pausa));
    acSync();
  }
  function cronoArrancar(){ const S = SALA; if (!S || S.cronoOn) return; S.cronoOn = true; clearInterval(cronoT); cronoT = setInterval(() => { if (!SALA || !SALA.cronoOn) { clearInterval(cronoT); return; } if (SALA.pausa) return; SALA.crono += mtVel(); if (salaVis()) renderSala(); if (BLOQ) lockRen(); }, 1000); }
  function mtTic(){
    const S = SALA; if (!S || S.pausa || MANUAL) { if (BLOQ && S) lockRen(); return; }
    const st = steps()[S.step]; if (S.mtStep !== S.step) return;
    if (enPrep(st) || st[0] === 'f') { if (BLOQ) lockRen(); return; }  // v54: no corre mientras se prepara; T-R v174: tampoco en fuerza (la serie no tiene reloj)
    S.el += mtVel(); const d = mtDur(st);
    if (!S.vence && S.el >= d) { S.vence = true; if (salaVis()) renderSala(); } // la propuesta va en pantalla y en la pantalla bloqueada, en silencio
    else if (S.vence && !S.repreg && S.el >= d + MT_REPREG) { S.repreg = true; if (salaVis()) renderSala(); }
    if (BLOQ) lockRen();
  }
  setInterval(mtTic, 1000);
  function acSync(){
    const set = (k, on) => { const b = document.querySelector('[data-ac="' + k + '"]'); if (b) b.setAttribute('aria-pressed', on); };
    set('voz1', VOZ); set('voz0', !VOZ); set('au1', AURIC); set('au0', !AURIC); set('rap1', RAPIDO); set('rap0', !RAPIDO); set('man1', MANUAL); set('man0', !MANUAL);
    $$('#dsPick [data-ds]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.ds === DSEG));
    const a = $('#anotarYo'); if (a) a.checked = MANUAL;
    const v = $('#salaVoz'); if (v) { v.setAttribute('aria-pressed', VOZ); v.setAttribute('aria-label', VOZ ? 'Voz: con auriculares' : 'Voz: solo en pantalla'); }
  }
  function vozCambiar(on){
    VOZ = on; acSync();
    if (VOZ && !AURIC) toast('Conectá tus auriculares: mientras, te escribimos acá');
    else if (VOZ && !vozHay()) toast('Este teléfono no tiene voz: te escribimos acá');
    else { vozElegir(); toast(VOZ ? 'Voz: ' + (vozES ? vozES.name : 'la del teléfono') : 'Voz: solo en pantalla'); if (VOZ) hablar('Dale, te hablo al empezar cada ejercicio.', 'sistema'); else callar(); }
  }
  $('#salaVoz').addEventListener('click', () => { vozCambiar(!VOZ); if (SALA) renderSala(); });
  $('#salaPausa').addEventListener('click', () => { if (!SALA) return; SALA.pausa = !SALA.pausa; callar(); toast(SALA.pausa ? 'En pausa: el reloj te espera' : 'Seguimos'); renderSala(); });
  $('#anotarYo').addEventListener('change', e => { MANUAL = e.target.checked; if (SALA) { SALA.vence = false; SALA.repreg = false; } acSync(); toast(MANUAL ? 'Anotás vos: sin reloj, pasás con Listo' : 'La app te lleva: marca los tiempos'); });
  acSync();
//#bloque 307
  // ===== v52 · T9 Modo estándar (docs/tickets/T9-modo-estandar.md) =====
  // Pantalla del ejercicio: indicación del profe con su tempo y Ritmo (metrónomo visual, apagado por defecto),
  // y tres accesos del mismo peso, plegados: Cómo se hace (video y 3D: cajas hasta decidir con el dueño) · Músculos · Planilla.
  var TEMPO_DEF = [2, 0, 1, 0];  // por defecto, si el profe no fijó uno (demo)
  var ANIMFIG = document.querySelector('#entrenando .animfig'), ANIMPAR = ANIMFIG ? ANIMFIG.parentNode : null, ANIMNEXT = ANIMFIG ? ANIMFIG.nextSibling : null;
  var BMAP = $('#bodymap') ? $('#bodymap').innerHTML : '';
  const baseK = i => { const k = SALA.P.fue[i].k; return lib[k] ? k : lib[k.replace(/H$/, '')] ? k.replace(/H$/, '') : null; };
  const exLib = i => { const k = baseK(i); return k ? lib[k] : null; };
  const exArr = () => EXP === 'arranco' || esMenor();
  const tempoTxt = t => 'Bajá en ' + t[0] + ' s' + (t[1] ? ' · pausa ' + t[1] + ' s' : '') + ' · subí en ' + t[2] + ' s' + (t[3] ? ' · pausa ' + t[3] + ' s' : '');   // T-R v192: con su unidad (nada tácito)
  function bmapSvg(p, s, r){
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.innerHTML = BMAP;
    g.querySelectorAll('.m').forEach(m => { const k = m.getAttribute('data-m'); m.setAttribute('class', 'm' + (p.includes(k) ? ' p' : s.includes(k) ? ' s' : r.includes(k) ? ' r' : '')); });
    return g.innerHTML;
  }
  function mtrHtml(t){
    const T = t[0] + t[1] + t[2] + t[3], p = x => Math.round(x / T * 1000) / 10, a = p(t[0]), b = p(t[0] + t[1]), c = p(t[0] + t[1] + t[2]), id = 'mtr' + t.join('');
    return '<style>@keyframes ' + id + '{0%{transform:scaleY(1)}' + a + '%{transform:scaleY(.1)}' + b + '%{transform:scaleY(.1)}' + c + '%{transform:scaleY(1)}100%{transform:scaleY(1)}}</style>' +
      '<div class="smtr"><span class="tubo" aria-hidden="true"><i style="animation:' + id + ' ' + T + 's linear infinite"></i></span><span class="small muted">Seguí la barra: baja y sube con el peso. No hace falta contar.</span></div>';
  }
  function exCue(f, i){
    const L = exLib(i), F = SALA.F[i], ctl = f.ctl || (L ? L.tip : ''), t = f.tempo || TEMPO_DEF;
    return '<div class="scue' + (exArr() ? ' big' : '') + '"><p><b>' + (f.ctl && actual === 'profe' && rutEstado().firmo ? rutEstado().firmo : 'Equipo de Viva') + ':</b> ' + ctl + '</p>' +
      '<div class="sctl"><span class="stmp">' + tempoTxt(t) + '</span><button class="stbtn" data-mtr="1" aria-pressed="' + !!F.ritmo + '">' + (F.ritmo ? 'Apagar ritmo' : 'Ritmo') + '</button></div>' +
      (F.ritmo ? mtrHtml(t) : '') + '</div>';
  }
  function exAcc(f, i){
    const S = SALA; if (S.panStep !== S.step) { S.pan = null; S.panStep = S.step; }
    const B = [['como', 'Cómo se hace'], ['mus', 'Músculos'], ['plan', 'Planilla']];
    return '<div class="sacc">' + B.map(b => '<button class="sacb' + (b[0] === 'como' && exArr() && !S.pan ? ' pri' : '') + '" data-pan="' + b[0] + '" aria-expanded="' + (S.pan === b[0]) + '">' + b[1] + '</button>').join('') + '</div>' +
      (S.pan ? '<div class="span">' + exPan(S.pan, f, i) + '</div>' : '');
  }
  function exPan(v, f, i){
    const L = exLib(i), F = SALA.F[i];
    if (v === 'como') {
      const mi = f.mirar || (L ? [L.tip] : []);
      return '<span class="spt">Qué mirar</span><ul class="smira">' + mi.map(x => '<li>' + x + '</li>').join('') + '</ul>' +
        (esMenor() ? '<p class="shint">Tu profe te lo muestra en la sala.</p>' : '') +
        '<div class="svid"><span class="sfoto">Video de tu profe · muestra</span><svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg><span class="small">' + f.n + ' · 20 s, guardado en el teléfono</span></div>' +
        (L && ANIMFIG ? '<div class="s3d" id="s3dHost"></div>' : '');
    }
    if (v === 'mus') {
      if (!L) return '<p class="shint">Tu profe te muestra qué trabaja.</p>';
      return '<div class="smus"><svg class="bmap" viewBox="0 0 160 150" role="img" aria-label="Músculos que trabaja" data-mini="1" data-hoy="' + L.mus.join(',') + '" data-rec="' + L.sec.join(',') + '">' + bmapSvg(L.mus, L.sec, []) + '</svg><div class="stack" style="gap:6px"><span><b>Principal:</b> ' + L.mus.map(k => musName[k]).join(' · ') + '</span>' +
        (L.sec.length ? '<span class="muted">También: ' + L.sec.map(k => musName[k]).join(' · ') + '</span>' : '') + '<span class="legend" style="justify-content:flex-start"><i class="lp"></i>Principal <i class="ls"></i>Secundario</span>' +
        '<button class="link lime hcver" data-vercuerpo="sesion" data-tipo="mus" data-titulo="' + f.n + '" data-hoy="' + L.mus.join(',') + '" data-rec="' + L.sec.join(',') + '">Ver</button></div></div>';
    }
    let h = f.prev && !F.swap ? '<span class="small muted">La vez pasada: ' + fmtKg(f.prev) + ' kg' + (f.esq || (f.obj && f.obj !== 'reps') ? '' : ' · ' + f.sr + ' × ' + f.rep) + '</span>' : '';
    if (F.kg) h += '<div class="sprow"><span>Carga</span><span class="sadj"><button class="opt" data-pk="-2.5" aria-label="Bajar 2,5 kg">−</button><b>' + fmtKg(F.kg) + ' kg</b><button class="opt" data-pk="2.5" aria-label="Subir 2,5 kg">+</button></span><span class="spgap"></span></div>';
    h += F.reps.map((r, j) => '<div class="sprow"><span>' + serieLbl(f, F, j) + (F.kgs && F.kgs[j] !== F.kg ? ' · ' + fmtKg(F.kgs[j]) + ' kg' : '') + '</span><span class="sadj"><button class="opt" data-pr="' + j + ':-1" aria-label="Menos">−</button><b>' + r + (f.seg ? ' s' : ' rep') + '</b><button class="opt" data-pr="' + j + ':1" aria-label="Más">+</button></span><button class="spchk' + (F.sets[j] ? ' on' : '') + '" data-set="' + j + '" aria-pressed="' + F.sets[j] + '" aria-label="Serie ' + (j + 1) + (F.sets[j] ? ', hecha' : '') + '">✓</button></div>').join('');
    return h + '<span class="small muted">Listo anota lo que está acá.</span>';
  }
  function exClick(e){
    const S = SALA, pn = e.target.closest('[data-pan]');
    if (pn) { S.pan = S.pan === pn.dataset.pan ? null : pn.dataset.pan; S.panStep = S.step; renderSala(); return true; }
    const i = curF(); if (i < 0) return false;
    const F = S.F[i], f = fx(i);
    if (e.target.closest('[data-mtr]')) { F.ritmo = !F.ritmo; renderSala(); return true; }
    const pk = e.target.closest('[data-pk]'); if (pk) { kgsShift(F, +pk.dataset.pk); renderSala(); return true; }
    const pr = e.target.closest('[data-pr]'); if (pr) { const [j, d] = pr.dataset.pr.split(':').map(Number); F.reps[j] = Math.max(1, F.reps[j] + d * (f.seg ? 5 : 1)); renderSala(); return true; }
    return false;
  }
  // El 3D es un solo nodo: se muda a la caja de "Cómo se hace" y vuelve a la pantalla vieja cuando se cierra
  function exMount(){
    if (!ANIMFIG) return;
    const host = document.getElementById('s3dHost');
    if (host) { host.appendChild(ANIMFIG); const i = curF(), L = i >= 0 ? exLib(i) : null; if (L && curEx !== L) setAnim(L); }
    else if (ANIMFIG.parentNode !== ANIMPAR) ANIMPAR.insertBefore(ANIMFIG, ANIMNEXT);
  }
  $('#salaSheet').addEventListener('click', e => { if (!e.target.closest('[data-siempre]')) return; $('#salaSheet').hidden = true;   // T36 fila 31: queda pendiente a la vista, en la lista de pedidos que ya existe
    const f = SALA.P.fue[curF()], dk = rutinas[actual].dias[rutinas[actual].next].k, p = { id:Date.now(), k:f.k, n:f.n, dia:dk, tipo:'cambiar', txt:'cambiar ' + f.n.toLowerCase() + ', que suele estar ocupada', fecha:hoyLbl, estado:'pendiente' };
    PEDIDOS.push(p); setTimeout(() => pedidoResp(p.id), PED_T); renderSala(); renderEntHoy(); toast('Pedido a ' + pN() + ': queda pendiente en Hoy'); });
  // ---- Tu cuerpo hoy (Hoy): rutina de hoy encendida, lo trabajado como principal hace menos de 72 h atenuado. Estimación con el registro ----
  var DIAS_ULT = { A:dA[dA.length - 1], B:dB[dB.length - 1], C:dC[dC.length - 1] };  // días desde la última sesión registrada de cada día (demo)
  function cuerpoHoy(){
    const r = rutinas[actual], d = r.dias[r.next], hoy = [], rec = [], DU = DIAS_ULT || {};
    salaPlan().fue.forEach(f => { const k = lib[f.k] ? f.k : f.k.replace(/H$/, ''); if (lib[k]) lib[k].mus.forEach(m => { if (!hoy.includes(m)) hoy.push(m); }); });
    if (actual === 'profe') r.dias.forEach(x => { const da = DU[x.k]; if (x.k === d.k || da == null || da >= 3) return; x.ex.forEach(k => { if (lib[k]) lib[k].mus.forEach(m => { if (!hoy.includes(m) && !rec.includes(m)) rec.push(m); }); }); });
    return { hoy:hoy, rec:rec, d:d };
  }
  function recFrase(rec){
    const n = rec.map(k => musName[k].toLowerCase()), sing = rec.length === 1 && ['pecho', 'abdomen', 'antebrazo', 'trapecio'].includes(rec[0]);
    return (sing ? 'Tu ' : 'Tus ') + (n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0]) + (sing ? ' se recupera' : ' se recuperan');
  }
  function descansoHrec(){
    const el = $('#hCuerpo'); if (!el || !DIAS_ULT || el.closest('[hidden]')) return;  // antes de que corra el bloque 307, nada · T36: la tarjeta salió de Hoy
    const c = cuerpoHoy(), fr = (c.rec.length ? recFrase(c.rec) + ': hoy ' : 'Hoy ') + c.d.n.toLowerCase();
    el.innerHTML = '<svg class="bmap" viewBox="0 0 160 150" role="img" aria-label="' + fr + '">' + bmapSvg(c.hoy, [], c.rec) + '</svg><div class="hcb"><span class="hct">Tu cuerpo hoy</span><span class="hcf">' + fr + '</span>' +
      '<div class="hcleg"><span class="legend"><i class="lp"></i>Hoy' + (c.rec.length ? ' <i class="lr"></i>Se recupera' : '') + '</span>' +
      '<button class="link lime hcver" data-vercuerpo="hoy" data-tipo="hoy" data-hoy="' + c.hoy.join(',') + '" data-rec="' + c.rec.filter(m => !c.hoy.includes(m)).join(',') + '">Ver</button></div><span class="small muted">Estimado con lo que registraste</span></div>';
    // T12 v69: miniaturas 3D (frente y espalda). Primero el 2D; las miniaturas se piden recién con Hoy a la vista y reemplazan el svg si llegan en menos de 2 s.
    // Si tardan más, queda el 2D y quedan en caché para la próxima vez que se dibuje Hoy (sin aviso).
    const pedir = () => { const t0 = performance.now(); try { cuerpoMiniHoy(c, r => { const svg = el.querySelector('svg.bmap'); if (!r || !svg || !el.isConnected) return;
      if (performance.now() - t0 > 2000) return;
      const fig = document.createElement('div'); fig.className = 'hc3d'; fig.setAttribute('role', 'img'); fig.setAttribute('aria-label', fr);
      fig.innerHTML = '<span><img src="' + r.frente + '" alt=""><i>Frente</i></span><span><img src="' + r.espalda + '" alt=""><i>Espalda</i></span>'; svg.replaceWith(fig); }); } catch (e) {} };
    if (el.offsetParent) setTimeout(pedir, 0);
    else { const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { io.disconnect(); pedir(); } }); io.observe(el); }
  }
  descansoHrec();
  // ---- v53 · Rutinas como subsección (entrenar-propuesta.md § 11.1): ver el día antes de entrenar, ajustar carga y descanso, pedir cambios ----
  var RUT_VER = null, RUT_AJ = {};
  function rutEx(rid, i){
    const r = rutinas[rid], d = r.dias[i];
    if (rid === 'profe' && d.k === 'B' && !USO_RUT) return SALA_B.fue.map(f => ({ k:f.k, n:f.n, sr:f.sr, rep:f.rep, kg:f.kg, seg:false }));
    return d.ex.map(k => { const st = lib[k].sets[0], kg = parseFloat(String(st[1]).replace(',', '.')); return { k:k, n:lib[k].n, sr:lib[k].sets.length, rep:parseInt(String(st[2]), 10) || 12, kg:isNaN(kg) ? null : kg, seg:esTiempo(k) }; });
  }
  function rutDetalle(rid, i){
    const r = rutinas[rid], d = r.dias[i];
    return '<div class="rdet"><span class="rdt">' + d.n + '</span>' + rutEx(rid, i).map(x => {
      const a = RUT_AJ[x.k] || {}, kg = a.kg != null ? a.kg : x.kg, ds = a.desc || 60, v = nvVer('variantes') ? (VARIANTES[d.k] || {})[x.k] : null, vt = varPal(v);
      return '<div class="rdex"><span class="rdn"><b>' + x.n + '</b>' + (vt ? '<span class="small vpal">' + vt + '</span>' : '') + '<span class="small muted">' + (v && v.gt === 'circuito' ? v.vueltas + ' vueltas' : x.sr + ' × ' + (v && v.obj === 'rango' ? v.rango.join('–') : v && v.repsS ? v.repsS.join('/') : x.rep)) + (x.seg || (v && v.seg) ? ' s' : '') + (v && v.kgs ? ' · ' + v.kgs.map(fmtKg).join(' → ') + ' kg' : '') + '</span></span>' +
        (kg != null ? '<span class="sadj"><button class="opt" data-rk="' + x.k + ':-2.5:' + kg + '" aria-label="Bajar 2,5 kg">−</button><b>' + fmtKg(kg) + ' kg</b><button class="opt" data-rk="' + x.k + ':2.5:' + kg + '" aria-label="Subir 2,5 kg">+</button></span>' : '<span class="small muted">Peso corporal</span>') +
        '<span class="sadj"><button class="opt" data-rd="' + x.k + ':-15:' + ds + '" aria-label="Menos descanso">−</button><b>' + ds + ' s</b><button class="opt" data-rd="' + x.k + ':15:' + ds + '" aria-label="Más descanso">+</button></span></div>';
    }).join('') + '<span class="small muted">' + (EXP === 'avanzado' && !esMenor() ? 'Series, ejercicios y descansos los cambiás en Hoy; quedan acá con fecha.' : 'Carga y descanso quedan para las próximas veces. Series y ejercicios: tu profe.') + '</span>' +
      '<button class="btn sm" data-start="' + rid + ':' + i + '">Empezar: ' + d.n.toLowerCase() + '</button>' +
      (r.tipo === 'profe' && rutEstado(rid).profe && rutEstado(rid).e === 'firmada' ? '<button class="btn ghost sm" data-rpide="1">Pedirle un cambio a ' + pN() + '</button>' : '') + '</div>';   // T37: solo con profe asignado
  }
  function rutClick(e){
    const v = e.target.closest('[data-ver]'); if (v) { RUT_VER = RUT_VER === v.dataset.ver ? null : v.dataset.ver; renderRoutines(); return true; }
    const k = e.target.closest('[data-rk]'); if (k) { const [x, d, b] = k.dataset.rk.split(':'); RUT_AJ[x] = Object.assign(RUT_AJ[x] || {}, { kg:Math.max(0, +b + +d) }); renderRoutines(); renderEntHoy(); return true; }
    const r = e.target.closest('[data-rd]'); if (r) { const [x, d, b] = r.dataset.rd.split(':'); RUT_AJ[x] = Object.assign(RUT_AJ[x] || {}, { desc:Math.min(300, Math.max(30, +b + +d)) }); renderRoutines(); return true; }
    if (e.target.closest('[data-rpide]')) { toast('Le llega a ' + pN() + ' en la tablet de la sala.'); return true; }   // T37: sin "lo ves contestado": profe/ no tiene cómo contestarlo
    return false;
  }
  // ---- v54 · Empezar ejercicio y transición cronometrada (entrenar-propuesta.md § 11.5) ----
  // Cada ejercicio de fuerza y el cardio arrancan en "Preparando": máquina, dónde está y tres acciones.
  // La transición se cronometra sumando, sin alarma; a los TRANS_MAX s la app ofrece otra máquina o hacerlo después, sin culpa.
  var TRANS_MAX = 180;
  function enPrep(st){ const S = SALA; if (!S || !st) return false; return st === 'car' && !S.carGo; }   // T-R v174 (8/12): la fuerza no tiene Preparando; el primer paso es la serie 1
  const trMmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function transTxt(){ return 'Entre ejercicios: ' + trMmss(SALA.trans || 0); }
  function prepHtml(st){
    const S = SALA, car = st === 'car', i = car ? -1 : +st.slice(1), f = car ? null : fx(i), F = car ? null : S.F[i];
    const ult = !car && i === S.F.length - 1;
    const llena = !car && SALA_LLENA && i === 0 && !S.llenaOk && S.P.fue.length > 1 && S.P.fue.some(x => x.k === 'curl') && S.P.fue[0].k !== 'curl';
    let h = '<span class="sprep">Preparando · ' + (car ? 'cardio' : 'ejercicio ' + (i + 1) + ' de ' + S.F.length) + '</span>';
    if (llena) h += '<div class="schk sllena"><span class="schq">¿' + f.n + ' está ocupada?</span><span class="small muted">Si está ocupada, podés empezar por bíceps.</span><div class="grid2" style="gap:8px"><button class="btn sm" data-ll="dale">Sí</button><button class="btn ghost sm" data-ll="no">No, sigo así</button></div></div>';
    h += '<div class="smaq">' + maqSvg(car ? 'cinta' : f.maq) + '<span class="sfoto">Foto de la sede</span></div>' + (zonaSede(car ? S.P.car.zona : f.zona) ? '<span class="szona">' + zonaSede(car ? S.P.car.zona : f.zona) + '</span>' : '') +
      '<h2 class="sname">' + (car ? S.P.car.maq + ' · ' + S.P.car.txt : f.n) + '</h2>' +
      (car ? '<div class="sload"><b>' + S.carMin + '</b> min</div>' : '<div class="sload">' + cargaTxt(f, F) + '</div>') +
      '<p class="strans" id="sTrans">' + transTxt() + '</p>';
    if ((S.esp || 0) >= TRANS_MAX && !car) h += '<div class="schk"><span class="schq">¿Probamos otra máquina o pasamos al siguiente?</span><div class="grid2" style="gap:8px"><button class="btn sm" data-pr2="ocup">Otra máquina</button>' + (ult ? '' : '<button class="btn ghost sm" data-pr2="desp">Hacerlo después</button>') + '</div></div>';
    if (!car) h += '<div class="grid2 sprepb"><button class="btn ghost sm" data-pr2="ocup">Está ocupada</button>' + (ult ? '' : '<button class="btn ghost sm" data-pr2="desp">Hacer después</button>') + '</div>';
    if (!car) { const L = lib[kBase(f.k)]; h += '<details class="sprepc"><summary>Cómo se hace</summary><ul class="smira">' + (f.mirar || (L ? [L.tip] : ['Tu profe te lo muestra en la sala.'])).map(x => '<li>' + x + '</li>').join('') + '</ul>' + (f.ctl ? '<p class="shint">' + f.ctl + '</p>' : '') + '</details>'; }
    return h;
  }
  function prepEmpezar(){
    const S = SALA, st = steps()[S.step];
    if (st === 'car') S.carGo = true; else S.F[+st.slice(1)].go = true;
    S.trLog = S.trLog || []; S.trLog.push({ paso:st === 'car' ? 'car' : fx(+st.slice(1)).k, seg:S.trans || 0 });
    S.trans = 0; S.el = 0; S.vence = false; S.repreg = false; S.llenaOk = true; S.ult = null;
    renderSala();
  }
  function hacerDespues(){
    const S = SALA, i = curF(); if (i < 0 || i >= S.F.length - 1) return;
    const pf = S.P.fue.splice(i, 1)[0], pF = S.F.splice(i, 1)[0]; S.P.fue.push(pf); S.F.push(pF);
    S.el = 0; S.vence = false; S.repreg = false; S.pan = null; S.esp = 0;
    $('#salaSheet').hidden = true; renderSala(); toast('Lo dejamos para el final de la fuerza');
  }
  $('#salaBody').addEventListener('click', e => {
    const b = e.target.closest('[data-pr2]'); if (!b || !SALA) return;
    if (b.dataset.pr2 === 'ocup') salaCambiarOcupada(); else hacerDespues();
  });
  $('#salaSheet').addEventListener('click', e => { if (e.target.closest('[data-despues]')) hacerDespues(); else if (e.target.closest('[data-alt]') && SALA) SALA.esp = 0; });  // otra máquina: la espera vuelve a cero
  // Reloj de la sesión: entrenando · descansando · entre ejercicios (no cuenta la pausa). Con la demo rápida, ×10
  setInterval(() => {
    { const S0 = SALA, nw = Date.now(); if (S0 && !S0.cerrada) { if (S0.tick && nw - S0.tick > 5000) S0.corte = true; S0.tick = nw; } }   // T37 (fila 38): el reloj se cortó (pantalla bloqueada y la app detenida)
    const S = SALA; if (!S || S.pausa || MOM !== 'sesion' || S.cerrada) return;
    const st = steps()[S.step], v = mtVel();
    if (S.trStep !== S.step) { S.trStep = S.step; S.esp = 0; if (enPrep(st)) S.trans = 0; }
    S.tEj = S.tEj || 0; S.tDesc = S.tDesc || 0; S.tTrans = S.tTrans || 0;
    if (enPrep(st)) {
      const antes = S.esp || 0; S.trans = (S.trans || 0) + v; S.esp = antes + v; S.tTrans += v;
      if (salaVis()) { if (antes < TRANS_MAX && S.trans >= TRANS_MAX) renderSala(); else { const el = $('#sTrans'); if (el) el.textContent = transTxt(); } }
    } else if (st[0] === 'f' && S.rest > 0) S.tDesc += v;
    else S.tEj += v;
  }, 1000);
  function tiemposHtml(S){
    const tot = (S.tEj || 0) + (S.tDesc || 0) + (S.tTrans || 0), real = segReal(S); if (real < 60 || S.corte) return '';   // T37 (fila 38): con un corte, ningún tiempo
    const m = x => Math.round(x / 60);
    if (Math.abs(real - tot) > Math.max(60, real * .1)) return '<p class="ctiempos">' + m(real) + ' min en total.</p>';   // T-R v178: si los contadores no llegan al total, solo el total
    if (SEG === 'solo') return '<p class="ctiempos">' + m(tot) + ' min en la sala.</p>';
    return '<p class="ctiempos">' + m(tot) + ' min: ' + m(S.tEj) + ' entrenando, ' + m(S.tDesc) + ' descansando, ' + m(S.tTrans) + ' entre ejercicios.</p>';
  }
//#bloque 308
  // ===== T15 · Hoy, la herramienta de la sala (docs/tickets/T15-hoy-la-herramienta-de-la-sala.md) =====
  // Una fuente (salaPlan + VARIANTES + CAMBIOS + HOY_AJ), dos formas: la lista de Hoy y el motor. Edición por experiencia; pedidos al profe.
  var HOY_AJ = {}, CAMBIOS = [], PEDIDOS = [], HPAN = null, PED_T = 20000;
  window.vivaDbg = function (src) { return eval(src); };  // solo para tools/probar*.py: evalúa dentro del ámbito de la app (no es un control de demo)
  var CHEV = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;color:var(--muted)"><path d="M6 9l6 6 6-6"/></svg>';
  function esSes(){ return MOM === 'sesion' && !!SALA && !SALA.cerrada; }
  const kBase = k => lib[k] ? k : lib[String(k).replace(/H$/, '')] ? String(k).replace(/H$/, '') : null;
  function fueDeLib(k){ const st = lib[k].sets[0], kg = parseFloat(String(st[1]).replace(',', '.')); return { k:k, n:lib[k].n, maq:'generic', zona:'Zona musculación', sr:lib[k].sets.length, rep:parseInt(String(st[2]), 10) || 12, kg:isNaN(kg) ? null : kg, prev:null, seg:esTiempo(k), alt:(ALT_G[k] || []).map(n => ({ n:n, zona:'Zona musculación', kg:null, maq:'generic' })) }; }
  function varOverlay(P, dk){
    const VD = (nvVer('variantes') && typeof VARIANTES !== 'undefined' && VARIANTES[dk]) || {};   // T11 · el socio nuevo: series simples
    P.fue.forEach(f => { const v = VD[f.k]; if (v) Object.assign(f, JSON.parse(JSON.stringify(v))); if (f.gt === 'circuito' && f.vueltas) f.sr = f.vueltas; if (f.kgs) f.kg = f.kgs[0]; });
    if (!P.car.int) P.car.int = CARDIO_DEMO.int;
  }
  function cambiosYajustes(P, dk){
    camAplicar(P.fue, dk);   // T52: la capa de cambios (T15) con fecha, rutina y validación; marca lo cambiado por el socio (bloque 316)
    P.fue.forEach(f => { const a = (HSW || {})[dk + ':' + f.k]; if (!a) return; const n0 = f.n; Object.assign(f, a, { cambiado:n0, prev:null, alt:[], k:f.k + 'S' }); f.kg = ALT_KG ? a.kg : null; f.pideKg = f.kg == null && !f.seg; delete f.kgs; delete f.esq; delete f.repsS; delete f.drop; });
    P.fue.forEach(f => { const a = (HOY_AJ || {})[f.k]; if (!a) return;
      if (a.kgs && f.kg != null) { f.kgs = a.kgs.slice(0, f.sr); f.kg = f.kgs[0]; f.aj = true; f.lim = false; }
      if (a.reps) f.repsS = a.reps.slice(0, f.sr); });
  }
  function fNuevo(f){ const n = f.sr, at = (A, x) => A[Math.min(x, A.length - 1)];
    return { sets:Array(n).fill(false), hecho:Array(n).fill(null), pideKg:!!f.pideKg, done:false, salteado:false, kg:f.kg, kgs:f.kgs ? Array.from({ length:n }, (_, x) => at(f.kgs, x)) : null, reps:f.repsS ? Array.from({ length:n }, (_, x) => at(f.repsS, x)) : Array(n).fill(f.obj === 'rango' ? f.rango[1] : f.rep), swap:null }; }
  function kgsShift(F, d){ F.kg = Math.max(0, F.kg + d); if (F.kgs) F.kgs = F.kgs.map(x => Math.max(0, x + d)); }
  // ---- la carga y la variante, dichas en una línea (motor, Hoy y Rutinas) ----
  function cargaTxt(f, F){
    const u = f.seg ? ' s' : '', kg = F.kg, kgs = F.kgs, reps = F.reps, K = x => '<b>' + fmtKg(x) + '</b>';
    if (f.esq === 'asc' || f.esq === 'desc') return kgs.map(fmtKg).join(' → ') + ' kg · ' + reps.join('/') + ' reps';
    if (f.esq === 'drop') return f.sr + ' × ' + reps[0] + ' · ' + K(kg) + ' kg · última: ' + [kg].concat(f.drop).map(fmtKg).join(' → ');
    const r = f.obj === 'rango' ? f.rango[0] + '–' + f.rango[1] : f.obj === 'amrap' && !f.amrapUlt ? 'las que salgan' : reps[0] + u;
    let h = (f.gt === 'circuito' ? f.sr + ' vueltas × ' : f.sr + ' × ') + r + (f.obj === 'amrap' && f.amrapUlt ? ', la última las que salgan' : '') + (f.obj === 'rir' ? ' · pará cuando te queden ' + f.rir : '');
    if (kg != null && kg > 0) h += ' · ' + (kgs && kgs.some(x => x !== kg) ? kgs.map(fmtKg).join(' / ') : K(kg)) + ' kg';
    return h;
  }
  function serieLbl(f, F, j){ const ult = j === F.reps.length - 1; let s = (f.gt === 'circuito' ? 'Vuelta ' : 'Serie ') + (j + 1);
    if (f.obj === 'rango') s += ' · ' + f.rango.join('–'); if (f.obj === 'amrap' && (!f.amrapUlt || ult)) s += ' · las que salgan'; if (f.obj === 'rir') s += ' · RIR ' + f.rir;
    if (f.esq === 'drop' && ult) s += ' · drop ' + f.drop.map(fmtKg).join(' → '); if (f.esq === 'restpause' && ult) s += ' · rest-pause 15 s'; if (f.esq === 'cluster') s += ' · cluster, 20 s entre bloques'; return s; }
  function cardioInt(C){ if (C.int === false) return '';   // T-R v186: Uso real, el profe solo puso minutos
    const i = C.int || 'habla'; return i === 'habla' ? 'Intensidad: podés hablar, pero no cantar.' : 'Velocidad ' + fmtKg(i.vel) + ' · inclinación ' + i.inc + ' %.'; }
  function grupoDe(i){ const S = SALA, f = S.P.fue[i]; if (!f || !f.grp) return null; return S.P.fue.map((x, k) => x.grp === f.grp ? k : -1).filter(k => k >= 0 && !S.F[k].salteado); }
  function varHtml(f, fi){
    const S = SALA; if (f.grp) { const g = grupoDe(fi) || [fi], otros = g.filter(x => x !== fi).map(x => fx(x).n.toLowerCase());
      return '<p class="shint">' + GT_N[f.gt] + (otros.length ? ' con ' + otros.join(' y ') : '') + ': sin descanso entre ellos, ' + (f.descG || 90) + ' s al terminar' + (f.gt === 'circuito' ? ' la vuelta' : '') + '.</p>'; }
    if (f.esq === 'asc' || f.esq === 'desc') return '<p class="shint">' + ESQ_N[f.esq] + ': cada serie ' + (f.esq === 'asc' ? 'más peso y menos reps' : 'menos peso y más reps') + '. Descanso normal entre series.</p>';
    if (f.esq === 'drop') return '<p class="shint">Última serie drop: ' + [S.F[fi].kg].concat(f.drop).map(fmtKg).join(' → ') + ' kg sin descansar.</p>';
    if (f.obj === 'amrap') return '<p class="shint">' + (f.amrapUlt ? 'La última serie' : 'Cada serie') + ', las que salgan: anotá las reps en la planilla.</p>';
    if (f.obj === 'rir') return '<p class="shint">Pará cuando te queden ' + f.rir + ' repeticiones.</p>';
    return '';
  }
  // ---- series con grupos: superserie y circuito alternan sin descanso; descanso del grupo al terminar el último ----
  function descansar(seg){ const S = SALA; clearInterval(restT); if (!seg) { volverAlGrupo(); return; } restNuevo(seg); restT = setInterval(restTick, 500); }
  // ===== T-R v174 · El ciclo de registro (8/12; docs/conceptos/entrenar-registrar.md, "Lo mínimo del registro") =====
  // El descanso y la serie por tiempo se cuentan por hora de fin, no restando segundos: si la pantalla se apaga o se cambia de app, al volver muestra lo que falta de verdad.
  // La pausa de la sesión corre el fin lo que dure. El reloj de la demo (×10) escala los segundos que faltan, no la hora.
  var RST_LOCK = 0, AUD = null;
  function relojPausa(){ const S = SALA; if (!S) return; const n = Date.now();
    if (S.pausa) { if (!S.pz) S.pz = S.pausaT0 || n; }
    else if (S.pz) { const d = n - S.pz; S.pz = null; S.pzTot = (S.pzTot || 0) + d; if (S.rFin) S.rFin += d; if (S.sGo) S.sGo.fin += d; } }
  const tAhora = () => { const S = SALA; return S && S.pausa && S.pz ? S.pz : Date.now(); };
  const faltaDe = fin => Math.max(0, Math.ceil((fin - tAhora()) / 1000 * mtVel()));
  function restNuevo(seg){ const S = SALA; S.rest = seg; S.rPausa = false; S.rFin = Date.now() + seg * 1000 / mtVel(); RST_LOCK = Date.now() + 900; }
  function restFalta(){ const S = SALA; if (!S || S.rest <= 0 || S.rPausa) return; S.rest = faltaDe(S.rFin); }
  function restAjuste(d){ const S = SALA; if (!S || S.rest <= 0) return; restFalta(); S.rest = Math.max(1, S.rest + d); if (!S.rPausa) S.rFin = tAhora() + S.rest * 1000 / mtVel(); }
  function restPausar(){ const S = SALA; if (!S || S.rest <= 0 || Date.now() < RST_LOCK) return; restFalta(); S.rPausa = !S.rPausa; if (!S.rPausa) S.rFin = tAhora() + S.rest * 1000 / mtVel(); renderSala(); }
  function restTick(){
    const S = SALA; if (!S || S.rest <= 0) { clearInterval(restT); return; }
    relojPausa(); if (S.pausa || S.rPausa) return;
    const antes = S.rest; restFalta();
    if (S.rest <= 0) {
      const aTiempo = Date.now() - S.rFin < 2000;   // si la app estaba dormida, no avisa tarde: muestra la serie que sigue
      clearInterval(restT); S.rPausa = false;
      if (aTiempo) { if (AVISO_DESC) { bip(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (_) {} } vozFinDescanso(); }
      volverAlGrupo();
    } else if (S.rest === antes) return;
    if (salaVis()) renderSala(); if (BLOQ) lockRen();
  }
  // La serie por tiempo: cuenta hacia atrás desde Empezar; en cero se anota sola.
  const sGoEs = (i, j) => { const g = SALA && SALA.sGo; return !!g && g.i === i && g.j === j; };
  const sFalta = () => SALA && SALA.sGo ? faltaDe(SALA.sGo.fin) : 0;
  function sEmpezar(){ const S = SALA, i = curF(), F = S.F[i], j = F.sets.indexOf(false), dur = F.reps[j]; audUnlock(); S.saludo = false; WK.reg = true; S.sGo = { i:i, j:j, dur:dur, fin:Date.now() + dur * 1000 / mtVel() }; renderSala(); }
  function sTick(){
    const S = SALA; if (!S || !S.sGo || S.cerrada) return; relojPausa();
    const i = curF(); if (i < 0 || !sGoEs(i, S.F[i].sets.indexOf(false))) { S.sGo = null; return; }   // se cambió de ejercicio o de serie
    if (S.pausa) return;
    if (sFalta() > 0) return;
    const aTiempo = Date.now() - S.sGo.fin < 2000; S.sAuto = true; if (aTiempo) { bip(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (_) {} }
    salaListo();
  }
  setInterval(sTick, 500);
  // El aviso: sonido corto (la web del iPhone no vibra). El iPhone no deja sonar sin un toque previo: se habilita en Comenzar y en cada toque de la caja.
  function audUnlock(){ try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; if (!AUD) AUD = new C(); if (AUD.state !== 'running') AUD.resume(); } catch (_) {} }
  function bip(){
    try { audUnlock(); if (!AUD) return; const t = AUD.currentTime;
      [[0, 880], [.2, 1320]].forEach(x => { const o = AUD.createOscillator(), g = AUD.createGain(); o.type = 'sine'; o.frequency.value = x[1];
        g.gain.setValueAtTime(.0001, t + x[0]); g.gain.exponentialRampToValueAtTime(.6, t + x[0] + .02); g.gain.exponentialRampToValueAtTime(.0001, t + x[0] + .28);
        o.connect(g); g.connect(AUD.destination); o.start(t + x[0]); o.stop(t + x[0] + .3); }); } catch (_) {}
  }
  // La pantalla no se apaga durante la sesión: el teléfono suelta el seguro al cambiar de app o apagar la pantalla; se vuelve a pedir al volver.
  function wlPedir(){ const S = SALA; if (!S || S.cerrada) return;
    try { if (navigator.wakeLock && (!S.lock || S.lock.released)) navigator.wakeLock.request('screen').then(l => { if (SALA === S && !S.cerrada) S.lock = l; else { try { l.release(); } catch (_) {} } }).catch(() => {}); } catch (_) {} }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (SALA && !SALA.cerrada && MOM === 'sesion') { wlPedir(); audUnlock(); restTick(); sTick(); if (SALA && !SALA.cerrada) renderSala(); }
  });
  function volverAlGrupo(){ const S = SALA; if (S && S.volver != null) { S.step = S.volver; S.volver = null; S.pan = null; } }
  function marcarSerie(j){
    const S = SALA, i = curF(), F = S.F[i], f = fx(i);
    F.sets[j] = !F.sets[j]; if (!F.sets[j]) { if (F.hecho) F.hecho[j] = null; return renderSala(); }
    hechoAnotar(i, j, barraOn(S, steps()[S.step]) ? 'barra' : 'lista');
    if (!F.sets.includes(false)) F.done = true;
    const g = grupoDe(i);
    if (g && g.length > 1) { const pos = g.indexOf(i);
      if (pos < g.length - 1) { const nx = g[pos + 1]; S.F[nx].go = true; S.step = steps().indexOf('f' + nx); S.rest = 0; S.pan = null; toast('Sin descanso: ' + fx(nx).n.toLowerCase()); return renderSala(); }
      const first = g.find(x => S.F[x].sets.includes(false));
      if (first != null) { S.volver = steps().indexOf('f' + first); if (MANUAL) { S.step = S.volver; S.volver = null; } else descansar(f.descG || 90); }
      else { S.rest = 0; }
      return renderSala(); }
    if (F.sets.includes(false) && !MANUAL) descansar(descDe(f));
    else if (!MANUAL && steps()[S.step + 1] && steps()[S.step + 1][0] === 'f') {   // T-R v178 (item 5): toda marca arranca el descanso, también la última serie del ejercicio; la barra ya muestra la serie 1 del que sigue
      if (S.F.every(x => x.done || x.salteado) && !S.fueSumada) { S.fueSumada = true; WK.fue++; }
      S.step++; S.pan = null; descansar(descDe(f)); }
    renderSala();
  }
  function restSig(S, F, f, fi){
    if (S.volver != null) { const v = +steps()[S.volver].slice(1), Fv = S.F[v]; return 'Siguiente: ' + fx(v).n.toLowerCase() + ' · ' + (f.gt === 'circuito' ? 'vuelta ' : 'serie ') + (Fv.sets.indexOf(false) + 1); }
    return F.sets.indexOf(false) >= 0 ? 'Siguiente: serie ' + (F.sets.indexOf(false) + 1) + ' de ' + f.sr : 'Siguiente: ' + (fi + 1 < S.F.length ? fx(fi + 1).n : 'el cardio');
  }
  // ---- miniatura de evolución por ejercicio, según experiencia ----
  function miniEvo(k){
    const h = k ? regHist(k).slice(-6) : [];   // T36: las veces cuentan desde el primer registro en Vivapp (V4)
    if (!h.length) return '<span class="hmini vac" aria-label="Sin registros"><svg viewBox="0 0 60 22" aria-hidden="true"><path d="M2 17h56" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/></svg><i>sin registros</i></span>';
    if (exArr()) return '<span class="hmini" aria-label="Hoy es tu ' + (regVeces(k) + 1) + '.ª vez"><b class="hmx">' + (regVeces(k) + 1) + '.ª</b><i>vez hoy</i></span>';
    const L = lib[k], rp = L ? parseInt(String(L.sets[0][2]), 10) || 10 : 10, rm = EXP === 'avanzado' && !esTiempo(k);
    const vals = rm ? h.map(x => Math.round(x[1] * (1 + rp / 30))) : h.map(x => x[1]), mn = Math.min(...vals), mx = Math.max(...vals), sp = mx - mn || 1;
    const pts = vals.map((v, i) => [2 + i * 56 / Math.max(1, vals.length - 1), 19 - (v - mn) / sp * 15]), la = pts[pts.length - 1];
    return '<span class="hmini" aria-label="' + (rm ? '1RM estimado' : 'Mejor serie') + ': ' + vals.join(', ') + '"><svg viewBox="0 0 60 22" aria-hidden="true"><polyline points="' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="none" stroke="var(--lime)" stroke-width="1.8" stroke-linejoin="round"/><circle cx="' + la[0].toFixed(1) + '" cy="' + la[1].toFixed(1) + '" r="2.2" fill="var(--lime)"/></svg><i>' + (rm ? '1RM ~' + vals[vals.length - 1] + ' kg' : 'mejor ' + fmtKg(vals[vals.length - 1]) + (esTiempo(k) ? ' s' : ' kg')) + '</i></span>';
  }
  function sinRegistros(P){ return EXP === 'arranco' || P.fue.some(f => { const k = kBase(f.k); return !k || !regVeces(k); }); }
  function zonaBloq(f){ if (!CUIDA) return false; const L = lib[kBase(f.k)]; if (!L) return false;
    const Z = { Hombro:['hombros', 'pecho', 'dorsales', 'trapecio'], Codo:['biceps', 'triceps', 'antebrazo'], 'Muñeca':['antebrazo', 'biceps'], Espalda:['dorsales', 'trapecio', 'abdomen'], Cadera:['gluteos', 'isquios', 'cuads'], Rodilla:['cuads', 'gluteos', 'isquios'], Tobillo:['cuads'] }[CUIDA] || [];
    return L.mus.some(m => Z.includes(m)); }
  // ---- El ejercicio abierto (T47): la pieza de la v174, en grilla; kilos y repeticiones con − y +; el número de serie marca la hecha ----
  function hrDet(f, F, i, L, ses){
    if (ses) barPre(i);   // T48: en sesión, el habitual ve cada serie cargada con la vez pasada
    const av = EXP === 'avanzado' && !esMenor(), men = esMenor(), bloq = zonaBloq(f), RE = rutEstado(), prof = RE.e === 'firmada' && !RE.ia ? RE.firmo : null, nuevo = exArr(), ed = !bloq && !F.done;
    const dsc = f.grp ? (f.descG || 90) + ' s al terminar el grupo' : (f.desc != null ? f.desc : 60) + ' s', cam = (ses && F.swap) || f.cambiado;
    const rp = 'de ' + (f.obj === 'rango' ? f.rango[0] + ' a ' + f.rango[1] : (F.ind0 || F).reps.every((x, _, A) => x === A[0]) ? (F.ind0 || F).reps[0] : (F.ind0 || F).reps.join('/')) + (f.seg ? ' s' : ' rep');
    const ind = ['descanso ' + dsc].concat(f.tempo ? [tempoTxt(f.tempo).toLowerCase()] : [], f.fallo && !exArr() ? ['al fallo'] : []);   // T-R v192: las series y las repeticiones ya están en el renglón y en la grilla; acá, lo que no
    let h = '<div class="hrd">' + (ind.length ? '<p class="hleg"><span class="hv">' + (prof ? prof + ' indicó' : 'La rutina indica') + ':</span> ' + ind.join(' · ') + '</p>' : '');
    if (bloq) h += '<p class="hlock">Hoy cuidamos ' + zonaTxt(CUIDA) + ': este ejercicio no se toca.</p>';
    h += '<div class="hgh"><span>Serie</span><span>Peso, kg</span><span>Repeticiones' + (f.obj === 'rango' ? ', ' + f.rango[0] + ' a ' + f.rango[1] : '') + '</span></div>';
    let hayProbar = false;
    h += F.reps.map((r, j) => { const kg = F.kgs ? F.kgs[j] : F.kg, hecha = ses && F.sets[j], un = f.seg ? ' s' : '';
      const num = nuevo ? '<span class="hsn n">' + (j + 1) + '</span>' : '<button class="hsn' + (hecha ? ' on' : '') + '" data-hset="' + i + ':' + j + '" aria-pressed="' + !!hecha + '" aria-label="Serie ' + (j + 1) + (hecha ? ', hecha' : ': marcar como hecha') + '">' + (hecha ? '✓' : j + 1) + '</button>';
      const pk = pasoDe(f), pkt = fmtKg(pk);   // T-R v186: el mismo salto que la barra (decisiones.md 12/12: manda el grupo si el profe no lo fijó)
      let kc; if (kg != null && kg > 0) kc = ed ? '<span class="hst"><button data-hk="' + i + ':' + j + ':-' + pk + '" aria-label="Bajar ' + pkt + ' kg">−</button><b>' + fmtKg(kg) + '</b><button data-hk="' + i + ':' + j + ':' + pk + '" aria-label="Subir ' + pkt + ' kg">+</button></span>' : '<b class="hst1">' + fmtKg(kg) + '</b>';
      else if ((F.pideKg || f.pideKg) && ed) { hayProbar = true; kc = '<button class="hprobar" data-hgrid="' + i + ':' + j + '" aria-expanded="' + (HGRID === i + ':' + j) + '">a probar</button>'; }
      else kc = '<span class="hleg hst1">' + (f.seg ? '—' : 'peso corporal') + '</span>';
      const rc = ed && !men ? '<span class="hst"><button data-hrp="' + i + ':' + j + ':-1" aria-label="Menos">−</button><b>' + r + un + '</b><button data-hrp="' + i + ':' + j + ':1" aria-label="Más">+</button></span>' : '<b class="hst1">' + r + un + '</b>';
      const gr = HGRID === i + ':' + j ? '<div class="hvals"><span class="hleg">Serie ' + (j + 1) + ' · la carga que probaste, en kg</span><div class="hvg">' + [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map(v => '<button data-hpick="' + i + ':' + j + ':' + v + '">' + v + '</button>').join('') + '</div></div>' : '';
      return '<div class="hsr">' + num + kc + rc + '</div>' + gr; }).join('');
    if (hayProbar) h += '<p class="hleg">La carga, a probar: empezá liviano. La primera vez la elegís de la lista; después, con − y +.</p>';
    if (false) h += '<div class="hprow"><span>Series · descanso</span><span class="sadj"><button class="opt" data-hsr="' + i + ':-1" aria-label="Una serie menos">−</button><b>' + f.sr + '</b><button class="opt" data-hsr="' + i + ':1" aria-label="Una serie más">+</button></span><span class="sadj"><button class="opt" data-hds="' + i + ':-15" aria-label="Menos descanso">−</button><b>' + (f.grp ? (f.descG || 90) : (f.desc != null ? f.desc : 90)) + ' s</b><button class="opt" data-hds="' + i + ':15" aria-label="Más descanso">+</button></span><span class="spgap"></span></div>';
    const cb = '<button class="sacb" data-hpan="como" aria-expanded="' + (HPAN === 'como') + '">Cómo se hace ›</button>', cp = '<button class="sacb" data-hpan="cambiar" aria-expanded="' + (HPAN === 'cambiar') + '">Cambiar por otro</button>';
    const dz = '';   // T-R v193 (ítem 15): sale el botón ancho; el enlace vive en la línea de la dosis (hoyFila)
    h += nuevo ? '<div class="hacc2"><button class="sacb go" data-hstart="' + i + '">Empezar acá</button>' + cb + '</div><div class="hacc1">' + cp + '</div>' : (dz ? '<div class="hacc1 hdz">' + dz + '</div>' : '') + '<div class="hacc2">' + cb + cp + '</div>';
    if (HPAN === 'como') h += '<div class="span"><span class="spt">Qué mirar</span><ul class="smira">' + (miraDe(f).length ? miraDe(f) : ['Tu profe te lo muestra en la sala.']).map(x => '<li>' + x + '</li>').join('') + '</ul>' + (men ? '<p class="shint">Tu profe te lo muestra en la sala.</p>' : '') + '<div class="svid"><span class="sfoto">Video de tu profe · muestra</span><svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg><span class="small">' + f.n + ' · 20 s, guardado en el teléfono</span></div>' +
      (L ? '<span class="spt">Qué trabaja</span><div class="smus"><svg class="bmap" viewBox="0 0 160 150" role="img" aria-label="Músculos que trabaja" data-mini="1" data-hoy="' + L.mus.join(',') + '" data-rec="' + L.sec.join(',') + '">' + bmapSvg(L.mus, L.sec, []) + '</svg><div class="stack" style="gap:6px"><span><b>Principal:</b> ' + L.mus.map(k => musName[k]).join(' · ') + '</span>' + (L.sec.length ? '<span class="muted">También: ' + L.sec.map(k => musName[k]).join(' · ') + '</span>' : '') + '<button class="link lime hcver" data-vercuerpo="ficha" data-tipo="mus" data-titulo="' + f.n + '" data-hoy="' + L.mus.join(',') + '" data-rec="' + L.sec.join(',') + '">Ver</button></div></div>' : '') + (bibFichaId(f) ? '<button class="link lime" data-bibficha="' + bibFichaId(f) + '">Ver la ficha completa ›</button>' : '') + '</div>';
    if (HPAN === 'cambiar') { const al = (f.alt || []).map((a, x) => '<button class="scmb" data-halt="' + i + ':' + x + '"><b>' + a.n + '</b><span>Usar hoy · mismas series y repeticiones, la carga a probar</span></button>').join('');
      const volver = cam && !(ses && F.sets.some(Boolean)) ? '<button class="scmb" data-hvolver="' + i + '"><b>Volver a ' + String(ses ? S_N(i) : f.cambiado).toLowerCase() + '</b><span>El de tu rutina</span></button>' : '';
      h += '<div class="span"><span class="spt">Otras de tu sede · trabajan lo mismo</span>' + (al || '<span class="hleg">Ahora no hay otra cargada para este ejercicio.</span>') + volver + '<span class="hleg">Tu rutina no cambia: es solo por hoy.' + (actual === 'profe' && RE.e !== 'nada' ? ' Si ninguna sirve, <button class="link lime hlk" data-hpide="' + i + '">preguntale a ' + pN() + '</button>.' : '') + '</span></div>'; }
    if (men) h += '<span class="hleg">Hoy ajustás solo el peso. Lo demás, con tu profe en la sala.</span>';   // T-R v192: sale el párrafo de los adultos; el aviso "Solo hoy" sale en el momento del cambio (avisoSoloHoy)
    if (false) {}   // T52: "Sacar de hoy" y "Series · descanso" salen de Hoy: la rutina se cambia en Rutinas › Cambiar este día
    else if (!av && actual === 'profe' && RE.e !== 'nada') h += '<button class="link lime hlk" data-hpide="' + i + '">Pedirle un cambio a ' + pN() + ' ›</button>';
    return h + '</div>';
  }
  function S_N(i){ return SALA && SALA.P.fue[i] ? SALA.P.fue[i].n : ''; }
  // ---- T47: marcar desde la lista. Sin sesión abierta, la primera marca la abre en silencio (sin caja); el descanso y la pastilla son los de la v174 ----
  function hoyTocaAbre(k){ const ses = esSes(), S = SALA, nuevo = exArr(), nF = planHoy().fue.length, hF = ses ? S.F.filter(F => F.done || F.salteado).length : 0;
    return k === (!ses ? (nuevo ? 'act' : 'fue') : (nuevo && !S.actDone ? 'act' : hF < nF ? 'fue' : !S.carDone && S.P.car.on !== false ? 'car' : '')); }
  function hoyAsegurar(){
    if (esSes()) return;
    if (MOM !== 'sala' && MOM !== 'sesion' && !NOENT) setMom('sala', true);
    SALA = salaNew(); SALA.chk = false; SALA.saludo = false; MOM = 'sesion'; syncMomPick(); audUnlock(); wlPedir();
    renderForma(); renderHoy(); renderToday(); renderAcc();
  }
  function hoyIrA(i){ const k = steps().indexOf('f' + i); if (k >= 0) SALA.step = k; }
  function hoyMarcar(i, j){
    hoyAsegurar(); const S = SALA, F = S.F[i], f = fx(i); S.saludo = false; HET = {}; barPre(i);
    F.sets[j] = !F.sets[j]; F.go = true; WK.reg = true;
    if (!F.sets[j]) { if (F.hecho) F.hecho[j] = null; F.done = false; return renderEntHoy(); }
    hechoAnotar(i, j, 'lista'); F.done = !F.sets.includes(false); hoyIrA(i); if (F.done) HR = -1;
    CAJA.abierta = true; CAJA.chica = true; cajaRender();   // T48: el círculo es "la anoto": no arranca el descanso (eso es Listo, en la barra); la pastilla deja volver a ella
    renderEntHoy();
  }
  function hoyTodas(i){
    hoyAsegurar(); const S = SALA, F = S.F[i]; S.saludo = false; HET = {}; barPre(i);
    if (F.sets.every(Boolean)) { F.sets = F.sets.map(() => false); if (F.hecho) F.hecho = F.hecho.map(() => null); F.done = false; return renderEntHoy(); }
    F.sets.forEach((x, j) => { if (!x) { F.sets[j] = true; hechoAnotar(i, j, 'lista'); } });
    F.go = true; F.done = true; WK.reg = true; hoyIrA(i); HR = -1; renderEntHoy();   // "todas hechas" no arranca descanso
  }
  function hoyEtapaOk(k){
    hoyAsegurar(); const S = SALA; HET = {};
    if (k === 'act') { S.actDone = !S.actDone; S.actDesp = S.actDone; } else { S.carDone = !S.carDone; S.carReal = S.carDone ? S.carMin : 0; S.carDesp = S.carDone; }   // T51: lo indicado, marcado "anotado después"
    WK.reg = true; renderEntHoy();
  }
  // La primera carga: la grilla de valores de la v174 (5 a 60 kg, de a 5). La serie elegida y las que siguen sin carga toman ese valor.
  function hoyPick(v){
    const [i, j, kg] = v.split(':').map(Number); hoyAsegurar(); const F = SALA.F[i]; if (!F.kgs) F.kgs = Array(F.sets.length).fill(F.kg);
    for (let k = j; k < F.kgs.length; k++) if (k === j || F.kgs[k] == null) F.kgs[k] = kg;
    F.kg = F.kgs.find(x => x != null) != null ? F.kgs.find(x => x != null) : kg; HGRID = null; renderEntHoy();
  }
  function hoyDia(i){ const R = rutinas[actual]; R.next = i; HR = -1; HET = {}; HPAN = null; HGRID = null; renderEntHoy(); renderToday(); renderRoutines(); toast('Hoy hacés ' + diaEtq(R, i).toLowerCase()); }
  function hoyDiaHoja(){
    const r = rutinas[actual], toca = tocaIdx(r), R = regTodas().filter(Boolean);
    $('#salaSheetIn').innerHTML = '<span class="h2">¿Qué día hacés hoy?</span>' + r.dias.map((d, i) => { const s = R.filter(x => x.dk === d.k).pop();
      return '<button class="scmb' + (i === r.next ? ' sel' : '') + '" data-hdia="' + i + '" aria-pressed="' + (i === r.next) + '"><b>' + diaEtq(r, i) + '</b><span>' + (i === toca ? 'Te toca · ' : '') + (s ? 'Último: ' + diaCortoDa(s.da) : 'Todavía no lo hiciste') + '</span></button>'; }).join('');
    $('#salaSheet').hidden = false;
  }
  // T-R v192 · "Solo hoy": el aviso en el momento en que el socio cambia algo de lo indicado (peso, repeticiones, el orden, otro ejercicio). Una vez por sesión.
  var AV_HOY = null;
  function avHoyMarca(){ AV_HOY = SALA || 'dia'; }
  function avisoSoloHoy(){ if (AV_HOY === (SALA || 'dia')) return; avHoyMarca(); toast('Solo hoy · tu rutina, en Rutinas'); }
  function ef(F, n, k, uno){ return Array.from({ length:n }, (_, j) => F[k] ? F[k][j] : uno); }
  function difiereHoy(f, F){ const o = fNuevo(f), n = F.reps.length; return ef(F, n, 'kgs', F.kg).join() !== ef(o, n, 'kgs', o.kg).join() || F.reps.join() !== o.reps.join(); }
  function hoyAlt(i, x){
    const dk = rutinas[actual].dias[rutinas[actual].next].k; let a;
    if (esSes()) { const F = SALA.F[i]; a = SALA.P.fue[i].alt[x]; F.swap = a; F.kg = ALT_KG ? a.kg : null; F.kgs = null; F.pideKg = F.kg == null; }
    else { const f = planHoy().fue[i]; a = f.alt[x]; HSW[dk + ':' + f.k] = a; }
    HPAN = null; HGRID = null; $('#salaSheet').hidden = true; renderEntHoy(); avHoyMarca(); toast('Listo: hoy hacés ' + a.n.toLowerCase() + '. Solo hoy · tu rutina, en Rutinas');
  }
  function hoyVolver(i){
    const dk = rutinas[actual].dias[rutinas[actual].next].k;
    if (esSes()) { const o = fNuevo(SALA.P.fue[i]), F = SALA.F[i]; F.swap = null; F.kg = o.kg; F.kgs = o.kgs; F.pideKg = o.pideKg; }
    else { const f = planHoy().fue[i]; Object.keys(HSW).forEach(k => { if (k.indexOf(dk + ':') === 0 && HSW[k].n === f.n) delete HSW[k]; }); }
    HPAN = null; renderEntHoy();
  }
  function planHoy(){ return esSes() ? SALA.P : salaPlan(); }
  function ajusteDia(f, F){ const a = HOY_AJ[f.k] || (HOY_AJ[f.k] = {}); if (!a.kgs) a.kgs = F.kgs ? F.kgs.slice() : Array(f.sr).fill(F.kg); if (!a.reps) a.reps = F.reps.slice(); return a; }
  function cambio(dk, k, n, txt, ap, autor){ CAMBIOS.push({ fecha:hoyLbl, dia:dk, k:k, n:n, txt:txt, ap:ap, autor:autor || 'vos' }); }
  function hoyClick(e){
    const ul = e.target.closest('[data-ult]'); if (ul) { ULT_AB = ULT_AB === 'hoy' ? false : 'hoy'; renderEntHoy(); return true; }
    const r = e.target.closest('[data-hr]'); if (r) { HR = HR === +r.dataset.hr ? -1 : +r.dataset.hr; HPAN = null; HGRID = null; renderEntHoy(); return true; }
    const pn = e.target.closest('[data-hpan]'); if (pn) { HPAN = HPAN === pn.dataset.hpan ? null : pn.dataset.hpan; renderEntHoy(); return true; }
    const dd = e.target.closest('[data-hdia]'); if (dd) { hoyDia(+dd.dataset.hdia); return true; }
    const hd = e.target.closest('[data-hdesde]'); if (hd) { const i = +hd.dataset.hdesde; if (esSes()) hoyHacerAhora(i); else if (estUni()) arrAbrir({ ex:i, por:'fila' }); else { salaStart(); salaAdelante(i, 'empezar'); renderSala(); renderEntHoy(); avisoSoloHoy(); } return true; }
    const st = e.target.closest('[data-hstart]'); if (st) { const i = +st.dataset.hstart; if (estUni()) { arrAbrir({ ex:i }); return true; } salaStart(); if (SALA) { SALA.step = Math.max(0, steps().indexOf('f' + i)); SALA.saludo = false; renderSala(); } return true; }
    const het = e.target.closest('[data-het]'); if (het) { const k = het.dataset.het, ab = HET[k] != null ? HET[k] : hoyTocaAbre(k); HET[k] = !ab; renderEntHoy(); return true; }
    if (e.target.closest('[data-hcambiar]')) { hoyDiaHoja(); return true; }
    const ha = e.target.closest('[data-hall]'); if (ha) { hoyTodas(+ha.dataset.hall); return true; }
    const hk0 = e.target.closest('[data-hok]'); if (hk0) { hoyEtapaOk(hk0.dataset.hok); return true; }
    const hg = e.target.closest('[data-hgrid]'); if (hg) { HGRID = HGRID === hg.dataset.hgrid ? null : hg.dataset.hgrid; renderEntHoy(); return true; }
    const hp = e.target.closest('[data-hpick]'); if (hp) { hoyPick(hp.dataset.hpick); return true; }
    const hv = e.target.closest('[data-hvolver]'); if (hv) { hoyVolver(+hv.dataset.hvolver); return true; }
    const hal = e.target.closest('[data-halt]'); if (hal) { const [i, x] = hal.dataset.halt.split(':').map(Number); hoyAlt(i, x); return true; }
    const hrt = e.target.closest('[data-hrut]'); if (hrt) { if (hrt.dataset.hrut === 'pedir') { PEDIDOS.push({ id:Date.now(), k:null, n:'', dia:null, tipo:'rutina', txt:'una rutina', fecha:hoyLbl, estado:'pendiente' }); renderEntHoy(); toast('Pedido a ' + pN() + ': queda pendiente acá'); } else toast('Armar tu rutina todavía no se puede desde acá: pedísela a un profe'); return true; }
    const P = planHoy(), ses = esSes(), dk = rutinas[actual].dias[rutinas[actual].next].k;
    const hk = e.target.closest('[data-hk]'); if (hk) { const [i, j, d] = hk.dataset.hk.split(':').map(Number), f = P.fue[i]; if (ses) { const F = SALA.F[i]; if (!F.kgs) F.kgs = Array(f.sr).fill(F.kg); F.kgs[j] = Math.max(0, F.kgs[j] + d); F.kg = F.kgs[0]; const h = F.hecho && F.hecho[j]; if (h) { h.kg = F.kgs[j]; h.corr = true; } } else { const a = ajusteDia(f, fNuevo(f)); a.kgs[j] = Math.max(0, a.kgs[j] + d); if (difiereHoy(f, { kg:a.kgs[0], kgs:a.kgs, reps:a.reps })) avisoSoloHoy(); } if (ses && difiereHoy(f, SALA.F[i])) avisoSoloHoy(); renderEntHoy(); return true; }
    const hr = e.target.closest('[data-hrp]'); if (hr) { const [i, j, d] = hr.dataset.hrp.split(':').map(Number), f = P.fue[i], paso = f.seg ? 5 : 1; if (ses) { const F = SALA.F[i]; F.reps[j] = Math.max(1, F.reps[j] + d * paso); const h = F.hecho && F.hecho[j]; if (h) { h.reps = F.reps[j]; h.corr = true; } } else { const a = ajusteDia(f, fNuevo(f)); a.reps[j] = Math.max(1, a.reps[j] + d * paso); if (difiereHoy(f, { kg:a.kgs ? a.kgs[0] : fNuevo(f).kg, kgs:a.kgs, reps:a.reps })) avisoSoloHoy(); } if (ses && difiereHoy(f, SALA.F[i])) avisoSoloHoy(); renderEntHoy(); return true; }
    const hs = e.target.closest('[data-hset]'); if (hs) { const [i, j] = hs.dataset.hset.split(':').map(Number); hoyMarcar(i, j); return true; }
    const sr = e.target.closest('[data-hsr]'); if (sr) { const [i, d] = sr.dataset.hsr.split(':').map(Number), f = P.fue[i], n = Math.min(6, Math.max(1, f.sr + d)); if (n !== f.sr) cambio(dk, f.k, f.n, 'Series: ' + f.sr + ' → ' + n, { sr:n }); renderEntHoy(); return true; }
    const ds = e.target.closest('[data-hds]'); if (ds) { const [i, d] = ds.dataset.hds.split(':').map(Number), f = P.fue[i], cur = f.grp ? (f.descG || 90) : (f.desc != null ? f.desc : 60), n = Math.min(300, Math.max(30, cur + d)); if (n !== cur) cambio(dk, f.k, f.n, 'Descanso: ' + cur + ' → ' + n + ' s', { desc:n }); renderEntHoy(); return true; }
    const q = e.target.closest('[data-hquitar]'); if (q) { const f = P.fue[+q.dataset.hquitar]; cambio(dk, f.k, f.n, 'Sacaste ' + f.n.toLowerCase(), { quitar:true }); HR = -1; renderEntHoy(); toast('Fuera de hoy. Queda en Rutinas, cambiado por vos'); return true; }
    if (e.target.closest('[data-hadd]')) { const en = P.fue.map(f => kBase(f.k)), libres = Object.keys(lib).filter(k => !en.includes(k));
      $('#salaSheetIn').innerHTML = '<span class="h2">Agregar un ejercicio</span><span class="small muted">De la biblioteca de Viva. Queda en tu rutina de hoy, cambiado por vos.</span>' + (libres.length ? libres.map(k => '<button class="scmb" data-hlib="' + k + '"><b>' + lib[k].n + '</b><span>' + lib[k].grupo + '</span></button>').join('') : '<span class="muted">Ya están todos los de la biblioteca de la demo.</span>'); $('#salaSheet').hidden = false; return true; }
    const pd = e.target.closest('[data-hpide]'); if (pd) { const i = +pd.dataset.hpide, f = P.fue[i];
      $('#salaSheetIn').innerHTML = '<span class="h2">Pedirle a ' + pN() + '</span><span class="small muted">' + f.n + '. Le llega a ' + pN() + ' y queda pendiente acá hasta que lo tome; mientras, seguís con lo que está.</span>' + [['mas', 'Una serie más'], ['menos', 'Una serie menos'], ['cambiar', 'Cambiarlo por otro ejercicio'], ['desc', 'Más descanso'], ['otra', 'Otra cosa: se lo cuento en la sala']].map(o => '<button class="scmb" data-hped="' + i + ':' + o[0] + '"><b>' + o[1] + '</b></button>').join(''); $('#salaSheet').hidden = false; return true; }
    return false;
  }
  $('#salaSheet').addEventListener('click', e => {
    const hd = e.target.closest('[data-hdia]'); if (hd) { $('#salaSheet').hidden = true; hoyDia(+hd.dataset.hdia); return; }
    const lb = e.target.closest('[data-hlib]'); if (lb) { const dk = rutinas[actual].dias[rutinas[actual].next].k, k = lb.dataset.hlib; cambio(dk, k, lib[k].n, 'Agregaste ' + lib[k].n.toLowerCase(), { agregar:k }); $('#salaSheet').hidden = true; renderEntHoy(); toast('Agregado a hoy. Queda en Rutinas, cambiado por vos'); return; }
    const pd = e.target.closest('[data-hped]'); if (pd) { const [i, tipo] = pd.dataset.hped.split(':'), P = planHoy(), f = P.fue[+i], dk = rutinas[actual].dias[rutinas[actual].next].k;
      const txt = { mas:'una serie más en ' + f.n.toLowerCase(), menos:'una serie menos en ' + f.n.toLowerCase(), cambiar:'cambiar ' + f.n.toLowerCase(), desc:'más descanso en ' + f.n.toLowerCase(), otra:'hablar de ' + f.n.toLowerCase() + ' en la sala' }[tipo];
      const p = { id:Date.now(), k:f.k, n:f.n, dia:dk, tipo:tipo, txt:txt, fecha:hoyLbl, en:+ahora(), estado:'pendiente' }; PEDIDOS.push(p); camGuardar();
      $('#salaSheet').hidden = true; renderEntHoy(); renderRoutines(); toast('Pedido a ' + pN() + ': queda pendiente acá');
      if (!(typeof USO !== 'undefined' && USO.on)) setTimeout(() => pedidoResp(p.id), PED_T); return; }   // T52: la respuesta simulada es de la demo
  });
  // En la demo, Lucas responde solo a los 20 s (marcado como respuesta simulada). En producción: su tablero (E6).
  function pedidoResp(id){
    const p = PEDIDOS.find(x => x.id === id); if (!p || p.estado !== 'pendiente') return;
    const P = salaPlan(), f = P.fue.find(x => x.k === p.k) || {}, sr = f.sr || 3, alt = f.alt && f.alt[0];
    p.estado = 'respondido';
    if (p.tipo === 'mas') { p.resp = 'Dale: desde hoy ' + (sr + 1) + ' series.'; cambio(p.dia, p.k, p.n, 'Series: ' + sr + ' → ' + (sr + 1), { sr:sr + 1 }, pAut()); }
    else if (p.tipo === 'menos') { p.resp = 'Dale: desde hoy ' + Math.max(1, sr - 1) + ' series.'; cambio(p.dia, p.k, p.n, 'Series: ' + sr + ' → ' + Math.max(1, sr - 1), { sr:Math.max(1, sr - 1) }, pAut()); }
    else if (p.tipo === 'cambiar' && alt) { p.resp = 'Dale: te lo cambié por ' + alt.n.toLowerCase() + '.'; cambio(p.dia, p.k, p.n, 'Cambiado por ' + alt.n.toLowerCase(), { swap:alt }, pAut()); }
    else if (p.tipo === 'desc') { const cur = f.grp ? (f.descG || 90) : (f.desc != null ? f.desc : 60); p.resp = 'Dale: ' + (cur + 30) + ' s de descanso.'; cambio(p.dia, p.k, p.n, 'Descanso: ' + cur + ' → ' + (cur + 30) + ' s', { desc:cur + 30 }, pAut()); }
    else p.resp = 'Lo vemos en la sala.';
    if (!esSes()) { renderEntHoy(); renderRoutines(); }
    toast(pN().replace(/^un/, 'Un') + ' respondió tu pedido · respuesta simulada');
  }
  function pendHtml(){
    const L = (PEDIDOS || []).slice(-4).reverse(); if (!L.length) return '';
    return '<div class="hpend">' + L.map(p => p.estado === 'pendiente' ? '<span><b>Pedido a ' + pN() + ':</b> ' + p.txt + ' · pendiente</span>' : (p.real ? '<span><b>' + (p.por || pN()) + ':</b> ' + p.resp + '</span>' : '<span><b>' + pN().replace(/^un/, 'Un') + ':</b> ' + p.resp + ' <em>(respuesta simulada en la demo)</em></span>')).join('') + '</div>';
  }
  function renderCambios(){
    const el = $('#cambiosCard'); if (!el) return; const C = (CAMBIOS || []), Pd = (PEDIDOS || []);
    el.hidden = !C.length && !Pd.length; if (el.hidden) return;
    $('#cambiosList').innerHTML = Pd.slice().reverse().map(p => '<div class="hped"><span><b>Pedido:</b> ' + p.txt + '</span><span class="small">' + p.fecha + (p.dia ? ' · ' + diaDeK(p.dia) : '') + ' · ' + (p.estado === 'pendiente' ? 'pendiente' : p.real ? (p.por || pN()) + ': ' + p.resp : pN().replace(/^un/, 'Un') + ': ' + p.resp + ' (respuesta simulada)') + '</span></div>').join('') +
      C.slice().reverse().map(c => '<div class="hped"><span><b>' + c.n + ':</b> ' + c.txt + '</span><span class="small">' + c.fecha + (c.dia ? ' · ' + diaDeK(c.dia) : '') + ' · ' + (c.autor === 'vos' ? (c.val ? 'cambiado por vos · validó ' + c.val.por + ' el ' + dmMs(c.val.en) : 'cambiado por vos · sin validar') : 'cambiado por ' + c.autor) + '</span></div>').join('');
  }
//#bloque 309
  // ===== T15 v74 · descanso prescrito por serie (observaciones de Dirección 1 y 7) =====
  var MULTI = ['sentadilla', 'press', 'pesomuerto', 'hipthrust'];
  function descDe(f){ if (f.grp) return f.descG || 90; if (f.desc != null) return f.desc; return 60; }   // T48 (8/12): 60 s para todos cuando el profe no lo fijó; antes 90 s y 150 s en los multiarticulares
  function listoTxt(S){ const i = curF(); if (i < 0) return 'Listo'; const F = S.F[i], f = fx(i), jx = F.sets.indexOf(false);
    if (S.rest > 0) return 'Saltar descanso'; if (jx < 0) return 'Listo'; return 'Listo · ' + (f.gt === 'circuito' ? 'vuelta ' : 'serie ') + (jx + 1) + ' de ' + F.sets.length; }
  $('#salaBody').addEventListener('click', e => {
    if (!SALA) return;
    const r = e.target.closest('[data-rst]'); if (r) { restAjuste(+r.dataset.rst); renderSala(); return; }
    if (e.target.closest('#sListoTodo')) { salaListo(true); toast('Anotado como estaba indicado'); return; }
    if (e.target.closest('#sDescGo')) { descansar(descDe(fx(curF()))); renderSala(); }
  });
//#bloque 311
  // ===== T17 · La caja de seguimiento (docs/tickets/T17-la-caja-de-seguimiento.md) =====
  // La sesión es una caja sobria encima de la pantalla actual: un dato grande y tres botones (Pausa · principal · Profe).
  // El motor sigue siendo el de T7/T9/T15 (SALA, salaListo, marcarSerie, descansar); la caja es solo cómo se muestra.
  // SEG: 'guiame' (serie por serie) · 'solo' (un aviso por etapa, declarado) · null (se pregunta una vez y se recuerda).
  var CAJA = { abierta:false, chica:false }, SEG = null, SEG_DICHO = false, CAR_PEND = null;
  var PORQUE_ACT = 'Tomate 5 minutos para calentar: tu cuerpo recién se está adaptando; en caliente todo sale mejor.';  // texto de Juanjo; lo firma y valida el profe
  var REC_TXT = 'Te quedó el cardio de hoy. Cuando lo hagas, sumalo con un toque.';  // propuesta; la aprueba Juanjo
  var ICO_PROFE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  var ICO_MAS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
  var ICO_ABAJO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function salaVis(){ return curScr === 'sala' || !!(CAJA && CAJA.abierta && !CAJA.chica); }
  function cajaAbrir(){ if (!SALA || !CAJA) return; CAJA.abierta = true; CAJA.chica = false; if (SEG === null) SEG = 'guiame'; cajaRender(); }   // T48: el habitual cae en la barra, sin la pregunta (Voy solo salió como modo, 8/12)
  function cajaCerrar(){ if (!CAJA) return; CAJA.abierta = false; CAJA.chica = false; cajaRender(); }
  // Qué hacer ahora, dicho igual en la caja, la pastilla y la voz: "Serie 2 · 42,5 kg · 10"
  function serieAhora(f, F, j, voz){
    const ult = j === F.reps.length - 1, kg = F.kgs ? F.kgs[j] : F.kg;
    const r = f.obj === 'rango' ? (voz ? 'de ' + f.rango[0] + ' a ' + f.rango[1] : f.rango.join('–')) : f.obj === 'amrap' && (!f.amrapUlt || ult) ? 'las que salgan' : F.reps[j] + (f.seg ? (voz ? ' segundos' : ' s') : '');
    return (f.gt === 'circuito' ? 'Vuelta ' : 'Serie ') + (j + 1) + (kg ? ' · ' + fmtKg(kg) + ' kg' : '') + ' · ' + r + (f.esq === 'drop' && ult ? ' · después ' + f.drop.map(fmtKg).join(' y ') + ' kg' : '');
  }
  // La prescripción entera, en palabras, para la voz (pirámide y rango incluidos)
  function prescVoz(f, F){
    const R = F.reps, n = R.length, uni = f.gt === 'circuito' ? ' vueltas' : ' series', u = f.seg ? ' segundos' : '';
    let t = f.obj === 'rango' ? n + uni + ' de ' + f.rango[0] + ' a ' + f.rango[1]
      : f.obj === 'amrap' && !f.amrapUlt ? n + uni + ', las que salgan'
      : R.every(r => r === R[0]) ? n + uni + ' de ' + R[0] + u : n + uni + ': ' + R.slice(0, -1).join(', ') + ' y ' + R[n - 1];
    if (f.obj === 'amrap' && f.amrapUlt) t += ', la última las que salgan';
    const K = F.kgs && F.kgs.some(x => x !== F.kgs[0]) ? F.kgs.map(fmtKg) : null;
    if (K) t += '. Con ' + K.slice(0, -1).join(', ') + ' y ' + K[K.length - 1] + ' kg'; else if (F.kg) t += '. Con ' + fmtKg(F.kg) + ' kg';
    if (f.esq === 'drop') t += '; la última, drop a ' + f.drop.map(fmtKg).join(' y ') + ' kg';
    return t;
  }
  const etapaDe = st => st === 'act' ? 'act' : st === 'car' ? 'car' : 'fue';
  const ETAPA_N = { act:'Activación', fue:'Fuerza', car:'Cardio' };
  function cajaQue(){ const S = SALA, st = steps()[S.step]; if (st === 'act') return 'la activación'; if (st === 'car') return 'el cardio';
    const i = curF(), F = S.F[i], j = F.sets.indexOf(false); return fx(i).n.toLowerCase() + (j >= 0 && SEG !== 'solo' ? ', serie ' + (j + 1) : ''); }
  const movComo = x => x[2] || ACT_COMO[x[0]] || 'Tu profe te lo muestra en la sala.';
  const links = L => '<div class="cjlinks">' + L.map(x => '<button data-cj="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  // ===== T36 · núcleo y una sola puerta (docs/tickets/T36-entrenar-la-sesion.md) =====
  // Núcleo: qué hago ahora · el número · una acción · un reloj. Lo demás, detrás de "Más" (cajaMenu).
  // CJ_LOCK: hasta cuándo el botón principal no responde. "La vez pasada" sale del registro de la sesión (bloque 302).
  var CJ_LOCK = 0, CJ_MAIN = '', CJ_CORR = null, VID = true;
  const arranca = () => antAct() === 'nueva';   // la alta, en sus primeras 8 semanas (30/11, D2)
  const PLAY28 = () => ICO_PLAY.replace('<svg ', '<svg width="28" height="28" ');
  const miraDe = f => { const L = lib[kBase(f.k)]; if (f.mirar) return f.mirar; if (L && L.tip) return [L.tip]; const x = bibE(bibFichaId(f)); return x && x[11].length ? x[11].slice(0, 3) : []; };   // T53: si no, "Qué mirar" de la biblioteca
  // La demostración (fila 25): "qué mirar" primero; el video, si existe (en la maqueta, un marco rotulado). Texto sin firma: nadie lo validó.
  function demoHtml(f, grande){
    const M = miraDe(f); if (!M.length && !VID) return '';
    if (grande) return (M.length ? '<p class="cjl cjmira"><b>Qué mirar:</b> ' + M.join('. ') + '.</p>' : '') + (VID ? '<div class="cjvideo" aria-label="Video de un profe de Viva">' + PLAY28() + '<span>Video de un profe de Viva</span></div>' : '');
    return '<button class="cjtira" data-cj="como" aria-label="Cómo se hace">' + (VID ? '<span class="cjvmini" aria-hidden="true">' + PLAY28() + '</span>' : '') + '<span><b>Qué mirar:</b> ' + (M[0] || 'el video de un profe de Viva') + '</span></button>';
  }
  const kgInd = (F, j) => (F.kgs ? F.kgs[j] : F.kg) || null;
  const repsLibre = (f, F, j) => f.obj === 'amrap' && (!f.amrapUlt || j === F.reps.length - 1);
  const repsInd = (f, F, j) => f.obj === 'rango' || repsLibre(f, F, j) ? null : F.reps[j];
  // El número de la serie, solo: "45 kg · 8–10"
  function numAhora(f, F, j){
    const kg = kgInd(F, j), libre = repsLibre(f, F, j), r = f.obj === 'rango' ? f.rango.join('–') : String(F.reps[j]);
    if (kg) return fmtKg(kg) + ' kg · ' + (libre ? 'las que salgan' : r + (f.seg ? ' s' : ''));
    return libre ? 'Las que salgan' : r + (f.seg ? ' s' : ' rep');
  }
  const kgVengo = F => { const H = (F.hecho || []).filter(h => h && h.kg); return H.length ? H[H.length - 1].kg : null; };
  const hechoTxt = h => !h ? '' : h.kg && h.reps != null ? fmtKg(h.kg) + ' kg × ' + h.reps + (h.seg ? ' s' : '') : h.kg ? fmtKg(h.kg) + ' kg' : h.reps != null ? h.reps + (h.seg ? ' s' : ' rep') : 'hecha';
  // Listo guarda lo hecho: lo indicado queda aparte (h.ind) y no se toca. Rango y "las que salgan" no tienen número hasta que el socio lo dice.
  function hechoAnotar(i, j, origen){
    const S = SALA, F = S.F[i], f = fx(i); if (!F.hecho) F.hecho = Array(F.sets.length).fill(null);
    // T48: con F.ind0 (el habitual, con la serie ya cargada) se anota lo que muestra la serie; lo indicado por el profe queda en ind. Cada marca lleva su hora y su origen (barra, lista o caja).
    const I = F.ind0, kgI = I ? (I.kgs ? I.kgs[j] : I.kg) || null : kgInd(F, j), repsI = I ? (f.obj === 'rango' || repsLibre(f, F, j) ? null : I.reps[j]) : repsInd(f, F, j);
    const reps = I ? F.reps[j] : repsInd(f, F, j), kg = kgInd(F, j) || (F.pideKg ? kgVengo(F) : null);   // sin kilos del profe: sigue con los que ya anotó hoy
    F.hecho[j] = { kg:kg, reps:reps, seg:!!f.seg, ind:{ kg:kgI, reps:repsI }, hora:Date.now(), origen:origen || 'lista' };
    if (f.seg && S.sReal != null) F.hecho[j].reps = S.sReal;   // T-R v174: si cortó antes, lo que hizo
    S.sReal = null; S.sGo = null;
    S.ult = { F:F, f:f, j:j };
  }
  // La vez pasada: lo último que hizo en ese ejercicio y esa serie. Sin registro, no hay línea.
  function vezDe(f, F, j){
    if (F.swap || j < 0) return null; const e = regUlt(f.k);
    return e ? e.series[Math.min(j, e.series.length - 1)] : null;
  }
  const vezHtml = (f, F, j) => { const v = vezDe(f, F, j); return v ? '<p class="cjl cjprev">La vez pasada: <b>' + hechoTxt(v) + '</b></p>' : ''; };
  // Lo recién anotado, a la vista hasta la próxima acción: un toque abre "¿Qué hiciste?"
  function anotLinea(enDescanso){
    const S = SALA, U = S.ult; if (!U || !U.F.hecho || !U.F.hecho[U.j]) return ''; const h = U.F.hecho[U.j];
    const que = h.kg || h.reps != null ? hechoTxt(h) : 'serie ' + (U.j + 1) + ' hecha';
    return '<button class="cjanot" data-cj="corr"><span>' + (enDescanso ? 'Anotado: ' : U.f.n + ', serie ' + (U.j + 1) + ': ') + que + '</span><b>' + (h.reps == null ? '¿Cuántas hiciste?' : !h.kg && U.F.pideKg ? '¿Con cuántos kilos?' : 'Corregir') + '</b></button>';
  }
  function cajaHtml(){
    const S = SALA, st = steps()[S.step], P = S.P, solo = SEG === 'solo', et = etapaDe(st);
    if (barraOn(S, st)) return barraHtml(S, st);   // T48: la fuerza del habitual
    const pos = et === 'fue' && !solo ? 'Fuerza · ' + (curF() + 1) + ' de ' + S.F.length : ETAPA_N[et];
    let h = '<div class="cjtop"><span class="cjpos">' + pos + '</span><button class="cjmas" data-cj="menu" aria-label="Más opciones de la sesión">Más' + ICO_MAS + '</button><button class="cjic" data-cj="chica" aria-label="Achicar la sesión">' + ICO_ABAJO + '</button></div>' +
      '<div class="cjprog" aria-hidden="true">' + salaProg().filter((p, k) => k === 1 || (k === 0 ? S.P.act.on !== false : S.P.car.on !== false)).map(p => '<i><b style="width:' + Math.round(p * 100) + '%"></b></i>').join('') + '</div>';
    let b = '', main = '', slot = '';
    if (S.retomar) {
      b = '<p class="cjbig">' + S.retomar + ' min en pausa</p><p class="cjl">Seguimos con ' + cajaQue() + '.</p>'; main = 'Retomar';
    } else if (S.pausa) {
      b = '<p class="cjej">En pausa</p><p class="cjl">Seguimos con ' + cajaQue() + '.</p>'; main = 'Seguir';
    } else if (SEG === null) {
      b = '<p class="cjq">¿Cómo te acompañamos?</p><button class="cjop" data-seg="guiame"><b>Guiame</b><span>Serie por serie, con el descanso.</span></button><button class="cjop" data-seg="solo"><b>Voy solo</b><span>Avisás cuando terminás cada parte.</span></button><p class="cjnota">Lo cambiás cuando quieras desde Más.</p>';
    } else if (solo) {
      const desc = et === 'act' ? P.act.items.map(x => x[0]).join(' · ') : et === 'car' ? P.car.maq + ' · ' + S.carMin + ' min' : S.F.map((F, i) => F.done || F.salteado ? '' : fx(i).n).filter(Boolean).join(' · ');
      b = '<p class="cjej">' + ETAPA_N[et] + '</p><p class="cjbig">' + trMmss(S.etapaT || 0) + '</p><p class="cjl">' + desc + '</p>' + (SEG_DICHO ? '' : '<p class="cjnota">Tu profe puede ver que entrenaste, no cuánto levantaste.</p>');
      main = 'Terminé ' + (et === 'act' ? 'la activación' : et === 'car' ? 'el cardio' : 'la fuerza');
      if (et === 'act') b += links([['actno', 'Hoy no']]); if (et === 'car') b += links([['caraf', 'Lo hago afuera'], ['carno', 'Hoy no']]);
    } else if (st === 'act') {
      if (!S.actGo) {
        b = '<p class="cjej">Activación · ' + P.act.min + ' min</p>' + (EXP === 'arranco' ? '<p class="cjl">' + PORQUE_ACT + '</p>' : '') + '<p class="cjl cjmuted">' + P.act.items.map(x => x[0]).join(' · ') + '</p>' + links([['actno', 'Hoy no']]);
        main = 'La hago';
      } else {
        b = '<p class="cjej">Activación</p><p class="cjbig">' + trMmss(S.etapaT || 0) + ' <small>de ' + P.act.min + ' min</small></p>' + P.act.items.map(x => '<p class="cjl cjit"><span>' + x[0] + '</span><span class="cjmuted">' + x[1] + '</span></p>').join('');
        main = 'Listo';
      }
    } else if (st === 'car') {
      const C = P.car;
      if (!S.carGo) { b = anotLinea() + '<p class="cjej">' + C.maq + ' · ' + C.txt + '</p><p class="cjbig">' + S.carMin + ' min</p><p class="cjl">' + cardioInt(C) + '</p>' + links([['caraf', 'Lo hago afuera'], ['carno', 'Hoy no']]); main = 'Lo hago acá'; }
      else { b = '<p class="cjej">' + C.maq + ' · ' + C.txt + '</p><p class="cjbig">' + trMmss(S.crono) + ' <small>de ' + S.carMin + ' min</small></p><p class="cjl">' + cardioInt(C) + '</p>'; main = 'Listo'; }
    } else {
      const i = curF(), f = fx(i), F = S.F[i], j = F.sets.indexOf(false), n = F.reps.length, un = f.gt === 'circuito' ? 'vuelta' : 'serie';
      if (enPrep(st)) {
        b = anotLinea() + '<p class="cjej">' + f.n + ' · ' + n + ' ' + un + 's</p>' + (arranca() ? demoHtml(f, true) : '') + '<p class="cjbig cjnum">' + numAhora(f, F, 0) + '</p>' + vezHtml(f, F, 0) +
          (F.pideKg && !kgInd(F, 0) ? '<p class="cjl cjvez">Probá la carga en la sala. La anotás después de la serie.</p>' : '') +
          (f.acc && !F.swap ? '<p class="cjl">Necesitás ' + f.acc.n.toLowerCase() + '. Si no está, usá ' + f.acc.altArt + '.</p>' : '') +
          ((S.esp || 0) >= TRANS_MAX ? '<p class="cjl cjinfo">Hace 3 min que esperás. En Más tenés otras de tu sede.</p>' : '');
        main = 'Empezar';
      } else if (S.rest > 0) {
        let sig = '';
        if (S.volver != null) { const v = +steps()[S.volver].slice(1), Fv = S.F[v]; sig = fx(v).n + ' · ' + serieAhora(fx(v), Fv, Fv.sets.indexOf(false)).toLowerCase(); }
        else sig = j >= 0 ? serieAhora(f, F, j).toLowerCase() : (i + 1 < S.F.length ? fx(i + 1).n : 'el cardio');
        b = '<p class="cjej">Descanso · ' + f.n + '</p>' + anotLinea(true) + '<p class="cjl">Sigue: ' + sig + '</p>' +
          '<div class="cjrst"><button class="opt" data-rst="-15" aria-label="15 segundos menos">−15 s</button><button class="opt" data-rst="15" aria-label="15 segundos más">+15 s</button><button class="opt" data-cj="saltar" aria-label="Saltear el descanso">Saltear</button></div>';
        slot = '<button class="cjslot cjrp" data-cj="rpausa" aria-label="' + (S.rPausa ? 'Seguir el descanso' : 'Pausar el descanso') + '">' + (S.rPausa ? ICO_SEG : ICO_PAU).replace('width="20" height="20"', 'width="30" height="30"') + '<span class="cjrpc"><span class="cjrpt">' + trMmss(S.rest) + '</span>' + (S.rPausa ? '<small>En pausa</small>' : '') + '</span></button>';
      } else {
        const tiempo = !!f.seg && j >= 0, tgo = tiempo && sGoEs(i, j);   // T-R v174: la serie por tiempo se empieza y cuenta hacia atrás; la de repeticiones, un toque (Listo)
        b = (j === 0 ? anotLinea() : '') + '<p class="cjej">' + f.n + (j >= 0 ? ' · ' + un + ' ' + (j + 1) + ' de ' + n : '') + '</p><p class="cjbig cjnum">' + (tgo ? trMmss(sFalta()) + ' <small>de ' + SALA.sGo.dur + ' s</small>' : j >= 0 ? numAhora(f, F, j) : 'Listo') + '</p>' +
          (f.esq === 'drop' && j === n - 1 ? '<p class="cjl">Después, sin descanso: ' + f.drop.map(fmtKg).join(' y ') + ' kg</p>' : '') + vezHtml(f, F, j) +
          (F.pideKg && !kgInd(F, j) && kgVengo(F) ? '<p class="cjl cjvez">Venís con ' + fmtKg(kgVengo(F)) + ' kg</p>' : '') +
          (j === 0 && F.pideKg && !kgInd(F, 0) ? '<p class="cjl cjvez">Probá la carga en la sala. La anotás después de la serie.</p>' : '') +
          (j === 0 && f.acc && !F.swap ? '<p class="cjl">Necesitás ' + f.acc.n.toLowerCase() + '. Si no está, usá ' + f.acc.altArt + '.</p>' : '') + (arranca() && j >= 0 ? demoHtml(f, false) : '') +
          (f.grp ? varHtml(f, i).replace('class="shint"', 'class="cjl"') : '') +
          (!MANUAL && S.vence ? '<p class="cjl cjinfo">' + (S.repreg ? mtRepTxt(st) : mtPropTxt(st)) + '</p>' : S.hito ? '<p class="cjl cjinfo">' + S.hito + '</p>' : '');
        main = tiempo && !tgo ? 'Empezar' : 'Listo';
      }
    }
    if (main !== CJ_MAIN) { CJ_MAIN = main; if (main) CJ_LOCK = Date.now() + 900; }   // el botón cambió de sentido: 0,9 s sin responder (doble toque)
    h += '<div class="cjbody">' + b + '</div>' + pfLinea();
    h += '<div class="cjbtns">' + (main ? '<button class="cjb1' + (Date.now() < CJ_LOCK ? ' cjarm' : '') + '" data-cj="main">' + main + '</button>' : slot || '<span></span>') +
      '<button class="cjb2' + (PF ? ' pf-' + PF.est : '') + '" data-cj="profe" aria-label="' + (PF ? 'Llamar a mi profe. ' + pfTxt() : 'Llamar a mi profe') + '">' + ICO_PROFE + '<span>Profe</span>' + (PF ? '<i class="pfdot" aria-hidden="true"></i>' : '') + '</button></div>';
    return h;
  }
  function cajaPillTxt(){
    const S = SALA, st = steps()[S.step], et = etapaDe(st);
    if (S.pausa) return 'En pausa · ' + cajaQue();
    if (SEG === 'solo') return ETAPA_N[et] + ' · ' + trMmss(S.etapaT || 0);
    if (st === 'act') return 'Activación' + (S.actGo ? ' · ' + trMmss(S.etapaT || 0) : '');
    if (st === 'car') return S.P.car.maq + (S.carGo ? ' · ' + trMmss(S.crono) + ' de ' + S.carMin + ' min' : ' · ' + S.carMin + ' min');
    const i = curF(), f = fx(i), F = S.F[i], j = F.sets.indexOf(false);
    if (S.rest > 0) return 'Descanso ' + trMmss(S.rest) + ' · ' + f.n;
    return f.n + (j >= 0 && !enPrep(st) ? ' · ' + numAhora(f, F, j) : '');
  }
  function cajaRender(){
    const el = $('#caja'), pl = $('#cajaPill'); if (!el || !CAJA) return; pfFab();
    const S = SALA, on = CAJA.abierta && !!S && !S.cerrada && MOM === 'sesion';
    el.hidden = !(on && !CAJA.chica); pl.hidden = !(on && CAJA.chica); $('.app').classList.toggle('ensesion', on);   // T51: solo vertical
    if (!on) return;
    if (CJ_CORR && CJ_CORR.auto && S.rest <= 0) { if ($('#salaSheetIn [data-hr]')) $('#salaSheet').hidden = true; CJ_CORR = null; }   // "¿Qué hiciste?" se cierra sola al terminar el descanso
    if (CAJA.chica) { pl.innerHTML = barraOn(S, steps()[S.step]) ? barPill(S) : '<span class="cjpd" aria-hidden="true"></span><span class="cjpt">' + cajaPillTxt() + '</span>' + pillProfe() + ICO_ARR; return; }
    { const hb = cajaHtml(), bar = barraOn(S, steps()[S.step]);   // T48: la barra se redibuja solo si cambió (un toque no se pierde a mitad de un segundo)
      if (!bar || CAJA.hb !== hb || !$('#cajaIn').firstChild) $('#cajaIn').innerHTML = hb;
      CAJA.hb = hb; $('#cajaIn').classList.toggle('cjbar', bar); }
  }
  function cajaComo(){
    const i = curF(); if (!SALA || i < 0) return; const f = fx(i), M = miraDe(f);
    $('#salaSheetIn').innerHTML = '<span class="h2">' + f.n + '</span>' +
      (M.length ? '<span class="cjgrp">Qué mirar</span><ul class="smira">' + M.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '') + (f.ctl ? '<p class="shint">' + f.ctl + '</p>' : '') +
      (VID ? '<div class="cjvideo" aria-label="Video de un profe de Viva">' + PLAY28() + '<span>Video de un profe de Viva</span></div>' : !M.length ? '<span class="muted" style="line-height:1.45">Pedile a un profe en la sala que te lo muestre.</span>' : '') +
      (bibFichaId(f) ? '<button class="link lime" data-bibficha="' + bibFichaId(f) + '" data-bibv="sala">Ver la ficha completa ›</button>' : '') +
      '<button class="btn" data-close>Listo</button>';
    $('#salaSheet').hidden = false;
  }
  function cajaMenu(){
    const S = SALA, st = steps()[S.step], solo = SEG === 'solo', i = curF(), i0 = Math.max(0, i);
    const quedan = S.F.filter((F, x) => x >= i0 && !F.done && !F.salteado).length, corto = st !== 'car' && (quedan > 2 || S.carMin > 8);
    const row = (attr, t, d) => '<button class="cjrow" ' + attr + '><b>' + t + '</b>' + (d ? '<span>' + d + '</span>' : '') + '</button>';
    let h = '<span class="h2">Más</span>';
    if (st[0] === 'f' && !solo && SEG !== null && i >= 0 && !S.pausa) {
      const F = S.F[i], enDesc = S.rest > 0;
      h += '<span class="cjgrp">Este ejercicio</span><div class="cjlist">' + row('data-cjcomo="1"', 'Cómo se hace') +
        ((F.hecho || []).some(Boolean) ? row('data-cjplan="1"', 'Corregir lo anotado') : '') +
        (enDesc ? '' : row('data-cm2="ocupada"', 'Está ocupada') + row('data-cm2="molesta"', 'Me molesta') +
          (i < S.F.length - 1 ? row('data-despues="1"', 'Hacerlo después') : '') + row('data-cm2="saltear"', 'Saltear este ejercicio')) + '</div>';
    } else if (st === 'act' && S.actGo && !solo && !S.pausa) h += '<span class="cjgrp">La activación</span><div class="cjlist">' + row('data-cjcomoact="1"', 'Cómo se hace') + '</div>';
    h += '<span class="cjgrp">La sesión</span><div class="cjlist">' + (S.pausa || S.retomar ? '' : row('data-cjpausa="1"', 'Pausa')) +
      (SEG !== null ? row('data-cjseg="' + (solo ? 'guiame' : 'solo') + '"', solo ? 'Guiame' : 'Voy solo', solo ? 'Serie por serie, con el descanso.' : 'Avisás cuando terminás cada parte.') : '') +
      (corto ? row('data-cjacort="1"', 'Acortar lo que queda', acortTxt()) : '') +
      (typeof USO !== 'undefined' && USO.on ? row('data-usoanot="1"', 'Anotar', 'Una nota para la bitácora de la prueba.') : '') +
      row('data-fin="1"', 'Terminar acá', 'Guardamos lo que hiciste.') + '</div>' +
      '<button class="btn ghost" data-close>Volver</button>';
    $('#salaSheetIn').innerHTML = h; $('#salaSheet').hidden = false;
  }
  // "Corregir lo anotado": una fila por serie; corregir una no mueve las otras
  function cajaAnotado(){
    const S = SALA, i = curF(); if (i < 0) return; const F = S.F[i], f = fx(i), H = F.hecho || [];
    $('#salaSheetIn').innerHTML = '<span class="h2">Lo anotado</span><span class="small muted">' + f.n + '. Tocá una serie para corregirla.</span><div class="cjlist">' +
      F.sets.map((ok, j) => H[j] ? '<button class="cjrow cjrow2" data-cjset="' + j + '"><b>Serie ' + (j + 1) + '</b><span>' + hechoTxt(H[j]) + '</span></button>' : '<div class="cjrow cjrow2 cjpend"><b>Serie ' + (j + 1) + '</b><span>falta</span></div>').join('') +
      '</div><button class="btn ghost" data-close>Volver</button>';
    CJ_CORR = null; $('#salaSheet').hidden = false;
  }
  // "¿Qué hiciste?": kilos y repeticiones de una serie, sin teclado. Tocar un valor lo guarda; lo indicado no cambia.
  function cajaCorr(F, f, j, auto){
    const h = F.hecho && F.hecho[j]; if (!h) return; CJ_CORR = { F:F, f:f, j:j, auto:!!auto };
    const kc = h.kg || h.ind.kg, K = kc ? [-5, -2.5, 0, 2.5, 5].map(d => kc + d).filter(x => x > 0) : F.pideKg ? Array.from({ length:12 }, (_, x) => 5 + x * 5) : null, paso = f.seg ? 5 : 1;
    const rc = h.reps != null ? h.reps : h.ind.reps;
    const R = rc != null ? [-2, -1, 0, 1, 2].map(d => rc + d * paso).filter(x => x > 0) : f.obj === 'rango' ? Array.from({ length:f.rango[1] - f.rango[0] + 4 }, (_, x) => Math.max(1, f.rango[0] - 2) + x) : Array.from({ length:12 }, (_, x) => x + 4);
    const chip = (attr, v, sel, t) => '<button class="opt cjchip" ' + attr + '="' + v + '" aria-pressed="' + sel + '">' + t + '</button>';
    $('#salaSheetIn').innerHTML = '<span class="h2">¿Qué hiciste?</span><span class="small muted">' + f.n + ' · serie ' + (j + 1) + '. Tocá lo que cambió.</span>' +
      (K ? '<span class="cjgrp">Kilos</span><div class="cjchips">' + K.map(v => chip('data-hk', v, h.kg === v, fmtKg(v))).join('') + '</div>' : '') +
      '<span class="cjgrp">' + (f.seg ? 'Segundos' : 'Repeticiones') + '</span><div class="cjchips">' + R.map(v => chip('data-hr', v, h.reps === v, v)).join('') + '</div>' +
      '<button class="btn" data-close>Listo</button>';
    $('#salaSheet').hidden = false;
  }
  function cajaComoAct(){
    $('#salaSheetIn').innerHTML = '<span class="h2">Cómo se hace</span>' + SALA.P.act.items.map(x => '<p class="cjl"><b>' + x[0] + '</b> · ' + x[1] + '<br><span class="cjmuted">' + movComo(x) + '</span></p>').join('') + '<button class="btn" data-close>Listo</button>';
    $('#salaSheet').hidden = false;
  }
  // Recortar con la sesión en curso: la regla de la versión corta del profe (dos de fuerza, 8 min de cardio), aplicada a lo que falta
  function acortQueda(){ const S = SALA, i0 = Math.max(0, curF()); return S.F.map((F, i) => i).filter(i => i >= i0 && !S.F[i].done && !S.F[i].salteado).slice(0, 2); }
  function acortTxt(){ const k = acortQueda().map(i => fx(i).n.split(' ')[0].toLowerCase()); return 'Quedan ' + (k.length ? k.join(' y ') + ' y ' : '') + Math.min(8, SALA.carMin) + ' min de cardio.'; }
  function acortar(){
    const S = SALA, keep = acortQueda(), i0 = Math.max(0, curF()), fuera = [];
    for (let i = S.F.length - 1; i >= i0; i--) if (!S.F[i].done && !S.F[i].salteado && !keep.includes(i)) { fuera.unshift(S.P.fue[i].n); S.P.fue.splice(i, 1); S.F.splice(i, 1); }
    S.carMin = Math.min(8, S.carMin); S.recorte = fuera; toast('Listo. ' + acortTxt());
  }
  function soloTermine(st){
    const S = SALA, t = S.etapaT || 0, et = etapaDe(st); SEG_DICHO = true; WK.reg = true; callar();
    if (et === 'act') { S.actDone = true; S.actSeg = t; WK.act++; S.step = 1; }
    else if (et === 'car') { S.carGo = true; S.carReal = Math.round(t / 60); S.carDone = S.carReal > 0; WK.car += S.carReal; renderForma(); return salaCerrar(); }
    else { S.F.forEach(F => { if (!F.done && !F.salteado) { F.done = true; F.decl = true; } }); S.fueSeg = t; if (!S.fueSumada) { S.fueSumada = true; WK.fue++; } S.step = steps().indexOf('car'); }
    S.etapaT = 0; renderForma(); renderToday(); renderSala();
  }
  function cajaMain(){
    const S = SALA; if (!S) return; const st = steps()[S.step];
    if (Date.now() < CJ_LOCK) return;   // T36: recién cambió de sentido
    audUnlock();
    if (S.retomar) { S.retomar = 0; return renderSala(); }
    if (S.pausa) { S.pausa = false; const m = Math.round((Date.now() - (S.pausaT0 || Date.now())) / 1000 * mtVel() / 60); if (m >= 5) S.retomar = m; return renderSala(); }
    if (SEG === 'solo') return soloTermine(st);
    if (st === 'act' && !S.actGo) { S.actGo = true; S.etapaT = 0; return renderSala(); }
    if (st === 'car' && !S.carGo) { S.carGo = true; S.crono = 0; S.trans = 0; S.el = 0; S.vence = false; cronoArrancar(); return renderSala(); }
    salaListo();
  }
  // Cierre: nombra lo hecho, no reprocha lo que faltó; si el cardio quedó para afuera, lo dice
  function cierreLect(S, completa, min, recKg){
    const nF = S.F.filter(F => F.done && !F.decl).length, decl = S.F.some(F => F.decl), p = [];
    if (S.actDone) p.push('la activación');
    if (decl) p.push('la fuerza'); else if (nF) p.push(nF + (nF === 1 ? ' ejercicio' : ' ejercicios') + ' de fuerza');
    if (S.carDone) p.push(S.carReal + ' min de ' + S.P.car.maq.toLowerCase());
    const lista = p.length > 1 ? p.slice(0, -1).join(', ') + ' y ' + p[p.length - 1] : p[0] || '';
    const tOk = !S.corte;   // T37 (fila 38): sin un reloj que corrió sin cortes, no se dice cuánto duró
    let t = completa ? (S.corto ? 'Hiciste la versión corta' : 'Sesión completa') + (tOk ? ' en ' + min + (min === 1 ? ' minuto.' : ' minutos.') : '.') + (recKg ? ' En ' + recKg.n.toLowerCase() + ' subiste a ' + fmtN(recKg.v) + ' ' + recKg.u + ' ⚡' : ' ⚡')
      : lista ? 'Guardamos lo que hiciste: ' + lista + ' ⚡' : 'Guardamos tu visita.';
    if (S.carAfuera) t += ' El cardio queda para afuera.';
    if (decl) t += ' Lo anotamos como lo contaste: tu profe puede ver que entrenaste.';
    return t;
  }
  function cierreExtra(S){
    if (!S.carAfuera) return '';
    const c = CAR_PEND && CAR_PEND.cuando;
    return '<div class="card ciq"><span style="font-weight:700">El cardio, afuera · por confirmar</span><span class="small muted" style="line-height:1.45">' + ({ ahora:'Lo hacés al salir.', tarde:'Lo hacés más tarde hoy.', otro:'Lo hacés otro día.' }[c] || '') + ' La próxima vez que abras la app lo confirmás con un toque: «Lo hice».</span></div>';
  }
  $('#caja').addEventListener('click', e => {
    const S = SALA; if (!S) return;
    const sg = e.target.closest('[data-seg]'); if (sg) { SEG = sg.dataset.seg; sgSync(); return renderSala(); }
    const mv = e.target.closest('[data-mov]'); if (mv) { S.movAb = S.movAb === +mv.dataset.mov ? null : +mv.dataset.mov; return cajaRender(); }
    const r = e.target.closest('[data-rst]'); if (r) { restAjuste(+r.dataset.rst); return renderSala(); }
    const b = e.target.closest('[data-cj]'); if (!b) return; const v = b.dataset.cj;
    if (v === 'main') return cajaMain();
    if (v === 'saltar') { S.rest = 0; clearInterval(restT); volverAlGrupo(); return renderSala(); }
    if (v === 'rpausa') return restPausar();   // T-R v174: la cuenta del descanso es el botón de pausa y play
    if (v === 'corr') { const U = S.ult; if (U) cajaCorr(U.F, U.f, U.j, S.rest > 0); return; }
    if (v === 'chica') { CAJA.chica = true; return cajaRender(); }
    if (v === 'menu') return cajaMenu();
    if (v === 'pausa') {
      if (!S.pausa) { S.pausa = true; S.pausaT0 = Date.now(); callar(); }
      else { S.pausa = false; const m = Math.round((Date.now() - (S.pausaT0 || Date.now())) / 1000 * mtVel() / 60); if (m >= 5) S.retomar = m; }
      return renderSala();
    }
    if (v === 'profe') return pfAbrir();   // T18
    if (v === 'actno') { S.actNo = true; S.step = 1; S.etapaT = 0; return renderSala(); }  // sin hacer y sin decir nada más
    if (v === 'carno') { S.carNo = true; S.cronoOn = false; return salaCerrar(); }
    if (v === 'caraf') { $('#salaSheetIn').innerHTML = '<span class="h2">El cardio, afuera</span><span class="muted" style="line-height:1.45">¿Cuándo?</span><button class="scmb" data-cjrec="ahora"><b>Ahora, al salir</b></button><button class="scmb" data-cjrec="tarde"><b>Más tarde hoy</b></button><button class="scmb" data-cjrec="otro"><b>Otro día</b></button><button class="btn ghost" data-close>Volver</button>'; $('#salaSheet').hidden = false; return; }   // T51 (12/12): ¿Cuándo? y se confirma después con "Lo hice"
    if (v === 'ocup') return salaCambiarOcupada();
    if (v === 'como') return cajaComo();
    if (v === 'plan') return salaAjustar();
    if (v === 'camb') return salaCambiar();
  });
  $('#cajaPill').addEventListener('click', e => { if (e.target.closest('[data-cj="profe"]')) { e.stopPropagation(); return pfAbrir(); } CAJA.chica = false; cajaRender(); });
  $('#cajaPill').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === $('#cajaPill')) { e.preventDefault(); CAJA.chica = false; cajaRender(); } });
  $('#salaSheet').addEventListener('click', e => {
    const S = SALA;
    if (e.target.closest('[data-cjcomo]')) return cajaComo();
    const rc = e.target.closest('[data-cjrec]'); if (rc && S) { const v = rc.dataset.cjrec; CAR_PEND = { cuando:v }; S.carAfuera = true; S.cronoOn = false; $('#salaSheet').hidden = true; return salaCerrar(); }
    const sg = e.target.closest('[data-cjseg]'); if (sg && S) { SEG = sg.dataset.cjseg; sgSync(); $('#salaSheet').hidden = true; return renderSala(); }
    if (e.target.closest('[data-cjacort]') && S) { acortar(); $('#salaSheet').hidden = true; renderEntHoy(); return renderSala(); }
    const hk = e.target.closest('[data-hk]'), hr = e.target.closest('[data-hr]');
    if ((hk || hr) && CJ_CORR) { const C = CJ_CORR, h = C.F.hecho[C.j]; if (hk) h.kg = +hk.dataset.hk; else h.reps = +hr.dataset.hr; h.corr = true; cajaCorr(C.F, C.f, C.j, C.auto); if (CAJA.abierta) cajaRender(); return; }
    const cs = e.target.closest('[data-cjset]'); if (cs && S && curF() >= 0) return cajaCorr(S.F[curF()], fx(curF()), +cs.dataset.cjset, false);
    if (e.target.closest('[data-cjplan]') && S) return cajaAnotado();
    if (e.target.closest('[data-cjcomoact]') && S) return cajaComoAct();
    if (e.target.closest('[data-cjpausa]') && S) { S.pausa = true; S.pausaT0 = Date.now(); callar(); $('#salaSheet').hidden = true; return renderSala(); }
  });
  // Panel de demo: seguimiento (preguntar · Guiame · Voy solo)
  function sgSync(){ $$('#sgPick [data-sgm]').forEach(x => x.setAttribute('aria-pressed', x.dataset.sgm === (SEG || 'p'))); }
  $('#sgPick').addEventListener('click', e => { const b = e.target.closest('[data-sgm]'); if (!b) return; SEG = b.dataset.sgm === 'p' ? null : b.dataset.sgm; SEG_DICHO = false; sgSync(); toast(SEG === null ? 'La caja va a preguntar cómo acompañar' : SEG === 'solo' ? 'Seguimiento: Voy solo' : 'Seguimiento: Guiame'); if (SALA) renderSala(); });
  // Panel de demo: videos de los profes (no existen: P11). "No" es el caso real de hoy: texto, sin marco de video.
  $('#vidPick').addEventListener('click', e => { const b = e.target.closest('[data-vid]'); if (!b) return; VID = b.dataset.vid === '1'; $$('#vidPick [data-vid]').forEach(x => x.setAttribute('aria-pressed', x === b)); toast(VID ? 'Con videos de los profes (marco de demo)' : 'Sin videos: solo el texto'); if (SALA) renderSala(); });
  // Reloj de la etapa (activación guiada y Voy solo) y refresco de la caja
  setInterval(() => {
    const S = SALA; if (!S || S.cerrada || MOM !== 'sesion') { if (CAJA.abierta && !S) cajaCerrar(); return; }
    const st = steps()[S.step], k = SEG === 'solo' ? etapaDe(st) : st;
    if (S.etK !== k) { S.etK = k; S.etapaT = 0; }
    if (!S.pausa && (SEG === 'solo' || (st === 'act' && S.actGo))) S.etapaT = (S.etapaT || 0) + mtVel();
    if (CAJA.abierta) cajaRender();
  }, 1000);
  // ===== T48 · La barra de la serie, para el habitual (docs/tickets/T48-entrenar-la-barra-de-la-serie.md; docs/conceptos/entrenar-repaso.md, etapa 3) =====
  // Reemplaza la caja guiada de la v175 en la fuerza del habitual: "Peso" y "Repeticiones" con − y +, "La vez pasada", "Llevás N min", Listo, Profe y Más.
  // Listo es "acabo de hacerla": anota y arranca el descanso. El círculo de la lista es "la anoto": anota y no arranca nada. Las dos escriben en el mismo registro (F.hecho).
  // El descanso va en la misma barra: la cuenta en amarillo (sin pausa), −15 s, +15 s y Terminar descanso. No entran: grupos, tramos y circuito (siguen con la caja de la v175) ni el socio nuevo.
  const barraOn = (S, st) => {
    if (SEG !== 'guiame' || arranca() || S.retomar || S.pausa || !st) return false;
    if (st === 'act' || st === 'car') return true;   // T51: la activación y el cardio, en la misma barra, con "Minutos"
    if (st[0] !== 'f') return false;
    const f = fx(+st.slice(1)); return !f.grp && f.esq !== 'drop' && f.esq !== 'restpause' && f.esq !== 'cluster';
  };
  // Cada serie viene cargada con lo que hizo la vez pasada en esa misma serie; sin registro, con lo del profe (F.ind0 lo guarda). Una vez por ejercicio.
  function barPre(i){
    const S = SALA; if (!S || arranca()) return; const F = S.F[i]; if (!F) return; const key = F.swap ? F.swap.n : 1; if (F.pre === key) return; F.pre = key;
    F.ind0 = { kg:F.kg, kgs:F.kgs ? F.kgs.slice() : null, reps:F.reps.slice() };
    if (F.swap) return; const f = fx(i);
    F.sets.forEach((ok, j) => { if (ok) return; const v = vezDe(f, F, j); if (!v) return;
      if (v.kg) { if (!F.kgs) F.kgs = Array(F.sets.length).fill(F.kg || 0); F.kgs[j] = v.kg; }
      if (v.reps != null) F.reps[j] = v.reps; });
    if (F.kgs) F.kg = F.kgs[0];
  }
  // T-R v178 (10a; decidido el 8/12): los minutos salen de la hora de inicio contra la hora de ahora (menos lo que duró la pausa), nunca de un contador que se corta con la pantalla apagada.
  // La demo corre ×10: ahí el reloj de la sala es el rápido.
  const segReal = S => { const fin = S.tFin || Date.now(), pz = S.pausa && S.pz ? Date.now() - S.pz : 0; return Math.max(0, (fin - (S.tIni || fin) - (S.pzTot || 0) - pz) / 1000 * mtVel()); };
  const llevasMin = S => 'Llevás ' + Math.floor(segReal(S) / 60) + ' min';
  function barraHtml(S, st){
    if (st[0] !== 'f') return barraEtapaHtml(S, st);
    const i = +st.slice(1), F = S.F[i], f = fx(i); barPre(i);
    const n = F.sets.length, j = F.sets.indexOf(false), desc = S.rest > 0 && j >= 0, jj = j >= 0 ? j : n - 1, tiempo = !!f.seg && j >= 0, tgo = tiempo && sGoEs(i, j);
    const kg = kgInd(F, jj), conPeso = !!kg || F.pideKg || !!f.pideKg, pk = pasoDe(f);
    const campo = (tit, v, uni, atr, paso, lbl) => '<div class="bcamp"><span class="bcl">' + tit + '</span><div class="bst"><button data-bar="' + atr + ':-' + paso + '" aria-label="Menos ' + lbl + '">−</button><b>' + v + '<small>' + uni + '</small></b><button data-bar="' + atr + ':' + paso + '" aria-label="Más ' + lbl + '">+</button></div></div>';
    const campos = j < 0 ? '<p class="cjl">Las ' + n + ' series están anotadas.</p>' : tgo ? '<div class="bcuenta" role="timer">' + trMmss(sFalta()) + '<small> de ' + S.sGo.dur + ' s</small></div>'
      : '<div class="bcampos' + (conPeso ? '' : ' uno') + '">' + (conPeso ? campo(ROT_KG[eqDe(f)], kg ? fmtKg(kg) : '—', 'kg', 'kg', pk, 'peso') : '') + campo(f.seg ? 'Segundos' : ladoDe(f) ? 'Repeticiones por lado' : 'Repeticiones', F.reps[jj], f.seg ? 's' : 'rep', 'rp', f.seg ? 5 : 1, f.seg ? 'segundos' : 'repeticiones') + '</div>';
    const ini = j === 0 && !desc && !S.sGo;   // T51: "Saltear" y "Cambiar" a la vista antes de empezar el ejercicio
    const serie = j < 0 ? 'Hecho' : desc ? 'Sigue: ' + sigDe(S, F, f, j, n) : 'Serie ' + (j + 1) + ' de ' + n;
    const U = S.ult, h = desc && U && U.F && U.F.hecho && U.F.hecho[U.j], v = desc ? null : vezDe(f, F, jj);
    const izq = desc && h ? '<span><i class="bok" aria-hidden="true">✓</i> ' + (U.F === F ? '' : U.f.n + ', ') + 'serie ' + (U.j + 1) + ': <b>' + hechoTxt(h) + '</b> <button class="bcor" data-bar="corr">Corregir</button></span>' : v ? '<span>La vez pasada: <b>' + hechoTxt(v) + '</b></span>' : '<span></span>';
    const main = j < 0 ? 'Seguir' : desc ? '' : tiempo && !tgo ? 'Empezar' : 'Listo';
    if (main !== CJ_MAIN) { CJ_MAIN = main; if (main) CJ_LOCK = Date.now() + 900; }   // el botón cambió de sentido: 0,9 s sin responder (doble toque)
    const rst = desc ? '<div class="bsal"><button class="opt" data-rst="-15" aria-label="15 segundos menos">−15 s</button><button class="opt" data-rst="15" aria-label="15 segundos más">+15 s</button><button class="bterm" data-cj="saltar">Terminar descanso</button></div>' : '';
    const b1 = main ? '<button class="cjb1' + (Date.now() < CJ_LOCK ? ' cjarm' : '') + '" data-cj="main">' + main + '</button>' : '<div class="bcron" role="timer" aria-label="Descanso">' + trMmss(S.rest) + '</div>';
    const D = S.desh && Date.now() < S.desh.hasta && S.F[S.desh.i] && S.F[S.desh.i].salteado ? '<div class="bdesh"><span>Salteaste ' + fx(S.desh.i).n.toLowerCase() + '.</span><button data-bar="deshs">Deshacer</button></div>' : '';
    const L = F.swap && F.swap.tipo === 'libre' && j === 0 && !desc && !F.swap.pidio ? '<div class="bdesh bsv"><span>Elegido por vos · sin validar.</span><button data-bar="pide">Pedirle a ' + pN() + ' que lo mire</button></div>' : F.swap && j === 0 && !desc ? '<div class="bdesh bsv"><span>' + (F.swap.tipo === 'libre' ? 'Elegido por vos · sin validar.' : 'Sin validar por un profe.') + '</span></div>' : '';
    return barLinea(S) + D + '<div class="btop"><span class="btit">' + (desc ? 'Descanso' : f.n) + '</span><button class="cjic" data-cj="chica" aria-label="Achicar la sesión">' + ICO_ABAJO + '</button></div>' + (ini ? '<div class="bacc"><button class="bcamb" data-bar="salt">Saltear</button><button class="bcamb" data-bar="camb">Cambiar</button></div>' : '') +
      '<p class="bserie">' + serie + '</p>' + (L || (S.P.fue[i] && S.P.fue[i].cam && j === 0 && !desc ? '<div class="bdesh bsv"><span>' + S.P.fue[i].cam + '.</span></div>' : '')) + campos + '<div class="bmeta">' + izq + '<span>' + llevasMin(S) + '</span></div>' + pfLinea() + rst +
      '<div class="cjbtns bbtns">' + b1 + '<button class="cjb2' + (PF ? ' pf-' + PF.est : '') + '" data-cj="profe" aria-label="' + (PF ? 'Llamar a mi profe. ' + pfTxt() : 'Llamar a mi profe') + '">' + ICO_PROFE + '<span>Profe</span>' + (PF ? '<i class="pfdot" aria-hidden="true"></i>' : '') + '</button>' +
      '<button class="cjb2" data-cj="menu" aria-label="Más opciones de la sesión">' + ICO_MAS + '<span>Más</span></button></div>';
  }
  // T-R v178: lo que sigue después del descanso. Si es la serie 1 de otro ejercicio (el descanso cayó al terminar el anterior), lo nombra.
  function sigDe(S, F, f, j, n){ return (j === 0 && S.volver == null && S.ult && S.ult.F && S.ult.F !== F && !(F.hecho || []).some(Boolean) ? f.n + ', ' : '') + 'serie ' + (j + 1) + ' de ' + n; }
  // La pastilla: ejercicio, serie y "Llevás N min"
  const ICO_ARR = '<svg class="cjpa" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  function barPill(S){
    const st = steps()[S.step];
    if (st[0] !== 'f') { const act = st === 'act', go = act ? S.actGo : S.carGo, min = actMinDe(S, act), falta = Math.max(0, Math.ceil(min * 60 - (act ? S.etapaT || 0 : S.crono || 0)));
      return '<span class="cjpd" aria-hidden="true"></span><span class="cjpt bp"><small>' + (act ? 'Activación' : S.P.car.maq) + ' · ' + llevasMin(S) + '</small><b>' + (go ? trMmss(falta) : min + ' min') + '</b></span>' + pillProfe() + ICO_ARR; }
    const i = +st.slice(1), F = S.F[i], f = fx(i), j = F.sets.indexOf(false), n = F.sets.length, desc = S.rest > 0 && j >= 0;
    const l1 = (desc ? 'Descanso ' + trMmss(S.rest) + ' · ' : '') + f.n + ' · ' + llevasMin(S), l2 = j < 0 ? 'Hecho' : desc ? 'Sigue: ' + sigDe(S, F, f, j, n) : 'Serie ' + (j + 1) + ' de ' + n;
    return '<span class="cjpd" aria-hidden="true"></span><span class="cjpt bp"><small>' + l1 + '</small><b>' + l2 + '</b></span>' + pillProfe() + ICO_ARR;
  }
  const pillProfe = () => '<button class="cjpp' + (PF ? ' pf-' + PF.est : '') + '" data-cj="profe" aria-label="' + (PF ? 'Llamar a mi profe. ' + pfTxt() : 'Llamar a mi profe') + '">' + ICO_PROFE.replace('width="22" height="22"', 'width="20" height="20"') + '<span>Profe</span></button>';
  // "Corregir": la misma edición de la fila de serie de la lista (achica la barra y abre el ejercicio)
  function barCorregir(){
    const S = SALA, U = S.ult; if (!U) return; const i = S.F.indexOf(U.F); if (i < 0) return;
    CAJA.chica = true; HR = i; HPAN = null; HGRID = null; go('hoy'); renderEntHoy(); cajaRender();
  }
  $('#caja').addEventListener('click', e => {
    const S = SALA; if (!S || S.cerrada) return;
    const b = e.target.closest('[data-bar]'); if (!b) return; const [k, d] = b.dataset.bar.split(':'), i = curF(); audUnlock();
    if (k === 'camb') return barCambiar();
    if (k === 'corr') return barCorregir();
    if (k === 'min') { const st = steps()[S.step]; if (st === 'act' && !S.actGo) S.actMin = Math.max(1, actMinDe(S, true) + (+d)); else if (st === 'car' && !S.carGo) S.carMin = Math.max(1, S.carMin + (+d)); return cajaRender(); }
    if (k === 'salt') return barSaltear();
    if (k === 'deshs') return barDeshacer();
    if (k === 'pide') return barPedir();
    const F = i >= 0 ? S.F[i] : null; if (!F) return; const j = F.sets.indexOf(false); if (j < 0) return; barPre(i);
    barCambio(F, j, k, +d);
    cajaRender(); renderEntHoy();
  });
  $('#salaSheet').addEventListener('click', e => {
    const S = SALA; if (!S) return;
    if (e.target.closest('[data-bcamno]')) return salaCambiarOcupada();
    if (barHoja(e)) return;
  });
//#bloque 312
  // ===== T18 · Llamar a mi profe (docs/tickets/T18-llamar-a-mi-profe.md) =====
  // Un botón con palabra: en la sesión es el tercer botón de la caja ("Profe"); en Hoy, flotante, con la sesión abierta o la sala (no depende de la entrada: llega con 3 a 27 h de atraso).
  // T36 · tanda 3 (filas 32 a 34): el pedido les llega a los profes que están en la sala, en su tablet (dato de Viva Gestión); recepción no.
  // "Necesito ayuda ya" les llega a los profes de la sala y también a recepción (Juanjo, 13/12; reemplaza la del 1/12; recepción no tiene pantalla en el prototipo: es de Viva Gestión). El socio lee a quién le llegó, con su cara, y quién lo tomó; si nadie, lo dice. Nunca minutos.
  // Sin el dato de quién está en la sala, no se afirma ningún aviso: dice dónde encontrar a un profe. El estado vive en el botón y en la caja.
  var PF = null, PF_RESP = 'tomado';
  var PF_MOT = [['mirar', '¿Me mirás?', 'Que te mire cómo lo hacés'], ['busco', 'No encuentro algo', 'Una máquina, un accesorio'], ['anda', 'No funciona', 'Una máquina o un accesorio que no anda'], ['molesta', 'Me molesta', 'Algo duele o molesta']];
  var PF_LLEGA = { tomado:30, cerrado:30, nadie:null }, PF_NADIE = 180, PF_CIERRA = 45, PF_EMERG = 20;   // segundos (simulados, solo mueven el panel de demo; nunca se le dicen al socio)
  var ACC_ICO = {
    barra:'<svg viewBox="0 0 64 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22l7-8h42l7 8"/><path d="M32 14V4"/><circle cx="32" cy="4" r="1.6" fill="currentColor"/></svg>',
    tri:'<svg viewBox="0 0 64 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 4v5M32 9L20 28h24z"/><path d="M24 22h16"/></svg>',
    corta:'<svg viewBox="0 0 64 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 22h32"/><path d="M32 22V6"/><path d="M16 18v8M48 18v8"/></svg>'
  };
  function enSala(){ return MOM === 'sesion' || MOM === 'sala'; }
  function pfEnSesion(){ return !!(SALA && MOM === 'sesion' && !SALA.cerrada); }
  function pfDonde(){ return pfEnSesion() ? cajaQue() : 'la sala'; }
  function pfMotN(k){ const m = PF_MOT.find(x => x[0] === k); return m ? m[1] : 'Ayuda ya'; }
  function pfTxt(){
    if (!PF) return ''; const e = PF.est;
    const q = PF.quien ? caraHtml(PF.quien, 'sm') + PF.quien : '';
    if (e === 'env') return 'Le llegó a ' + nombresY(PF.a) + ' · ' + pfMotN(PF.mot);
    if (e === 'va') return 'Lo tomó ' + q + '.';
    if (e === 'cer') return q + ' lo cerró.';
    if (e === 'nadie') return 'Todavía nadie lo tomó. Si podés, acercate al mostrador.';
    return PF.quien ? 'Lo tomó ' + q + '.' : 'Le llegó a ' + nombresY(PF.a) + '.';
  }
  function pfLinea(){
    if (!PF) return ''; const e = PF.est;
    const A = e === 'env' ? [['cancel', 'Cancelar']] : e === 'va' ? [['vino', 'Ya vino']] : e === 'nadie' ? [['deja', 'Cerrar']] : e === 'cer' ? [['listo', 'Listo']] : [['emerg', 'Ver']];
    return '<div class="cjped pf-' + e + ' pfest" role="status"><i class="pfdot" aria-hidden="true"></i><span class="cjpt">' + pfTxt() + '</span><span class="pfacts">' + A.map(x => '<button data-pfx="' + x[0] + '">' + x[1] + '</button>').join('') + '</span></div>';
  }
  // La hoja de motivos: un toque elige y además confirma (evita el pedido por error)
  function pfHoja(){
    const L = salaProfes();
    if (!L.length) {   // sin el dato de quién está en la sala: dónde encontrar a uno, sin afirmar un aviso
      $('#salaSheetIn').innerHTML = '<span class="h2">Llamar a un profe</span><span class="muted" style="line-height:1.45">Ahora no sabemos quién está en la sala. Buscá a un profe con la remera de Viva o acercate al mostrador.</span>' +
        '<div class="pfem pfest"><b>Si tenés dolor de pecho, mareo o falta de aire</b><span>Pará y avisá ya a quien tengas cerca.</span></div><button class="btn ghost" data-close>Cerrar</button>';
      $('#salaSheet').hidden = false; return;
    }
    $('#salaSheetIn').innerHTML = '<span class="h2">Llamar a un profe</span>' +
      '<span class="small muted">Le llega a quienes están en la sala ahora</span><span class="caras">' + L.map(p => '<span class="carai">' + caraHtml(p.n) + p.n + '</span>').join('') + '</span>' +
      PF_MOT.map(m => '<button class="scmb" data-pfm="' + m[0] + '"><b>' + m[1] + '</b><span>' + m[2] + '</span></button>').join('') +
      '<button class="pfemerg" data-pfm="emerg"><b>Necesito ayuda ya</b><span>Dolor de pecho, mareo o falta de aire: pará y avisá ya. Les llega a los profes de la sala y a recepción.</span></button>' +
      '<span class="small muted pfsim">En la demo, la respuesta de los profes es simulada.</span>' +
      '<button class="btn ghost" data-close>Ahora no</button>';
    $('#salaSheet').hidden = false;
  }
  function pfEstadoHoja(){
    if (PF.est === 'emerg') return pfEmergHoja();
    $('#salaSheetIn').innerHTML = '<span class="h2">Llamar a un profe</span>' + pfLinea() + '<button class="btn ghost" data-close>Cerrar</button>';
    $('#salaSheet').hidden = false;
  }
  function pfEmergHoja(){
    $('#salaSheetIn').innerHTML = '<div class="pfem pfest" id="pfemAlert" role="alert" tabindex="-1"><span class="h2">' + (PF.quien ? 'Lo tomó ' + PF.quien : 'Le llegó a los profes y a recepción') + '</span>' +
      '<span class="caras">' + (PF.quien ? [PF.quien] : PF.a.map(p => p.n)).map(n => '<span class="carai">' + caraHtml(n) + n + '</span>').join('') + '</span>' +
      '<span>' + (PF.quien ? PF.quien + ' va para donde estás' : 'Le llegó a ' + nombresY(PF.a) + ', en su tablet, y a recepción') + (pfEnSesion() ? '. Tu sesión quedó en pausa' : '') + '.</span>' +
      '<p>Con dolor de pecho, mareo o falta de aire: pará y avisá ya a quien tengas cerca.</p></div>' +
      '<button class="btn" data-pfx="bien">Ya estoy bien</button><button class="link" data-pfx="cancel" style="min-height:44px">Fue sin querer</button>';
    $('#salaSheet').hidden = false; { const a = $('#pfemAlert'); if (a) a.focus(); }   // T38: foco al abrir (el aviso se lee y la hoja no se pierde)
  }
  function pfAbrir(){ if (PF) return pfEstadoHoja(); pfHoja(); }
  function pfPedir(mot, sinHoja){
    const a = salaProfes(); if (!a.length) { $('#salaSheet').hidden = true; return pfHoja(); }   // sin profes en sala, no hay a quién mandarlo
    PF = { mot:mot, t:0, a:a, est:mot === 'emerg' ? 'emerg' : 'env', quien:null, donde:pfDonde() };
    if (mot === 'emerg') {
      if (pfEnSesion() && !SALA.pausa) { SALA.pausa = true; SALA.pausaT0 = Date.now(); callar(); }
      pfPintar(); return pfEmergHoja();
    }
    toast('Le llegó a ' + nombresY(a));
    pfPintar();
    if (sinHoja) return;
    const fi = pfEnSesion() ? curF() : -1, st = pfEnSesion() ? steps()[SALA.step] : '';
    if (mot === 'anda' && fi >= 0 && st !== 'act' && st !== 'car') return salaCambiarOcupada();   // mientras, las otras de la sede que eligió el profe
    if (mot === 'molesta') {   // el protocolo de molestia que ya existe: si duele, pará; la alternativa del profe
      const base = fi >= 0 && st !== 'act' && st !== 'car' ? SALA.P.fue[fi] : null;
      $('#salaSheetIn').innerHTML = '<span class="h2">Si duele, pará</span><span class="muted" style="line-height:1.45">No hace falta forzar. Le llegó a ' + nombresY(a) + '.</span>' +
        (base ? '<button class="btn ghost" data-cm2="saltear-mol">Saltear este ejercicio</button>' : '') +
        '<button class="btn ghost" data-close>Espero a un profe</button>';   // T36 fila 30: ninguna alternativa sin un profe que la valide
      $('#salaSheet').hidden = false;
    }
  }
  function pfAccion(v){
    if (!PF) return;
    if (v === 'emerg') return pfEmergHoja();
    { const em = PF.est === 'emerg'; PF = null;
      if (v === 'cancel') toast(em ? 'Les avisamos que fue sin querer' : 'Cancelamos el pedido');
      if (v === 'bien') toast('Les avisamos que estás bien'); }
    pfPintar();
  }
  function pfFab(){
    const b = $('#profeFab'); if (!b) return;
    const on = curScr === 'hoy' && enSala() && !(CAJA && CAJA.abierta) && !$('#nav').hidden;   // T51: durante la sesión, "Profe" va en la barra y en la pastilla
    if (b.hidden === on) b.hidden = !on; if (!on) return;
    const lbl = !PF ? 'Llamar a un profe' : PF.est === 'env' ? 'Pedido enviado' : PF.est === 'va' ? 'Lo tomó ' + PF.quien : PF.est === 'cer' ? 'Cerrado' : PF.est === 'nadie' ? 'Sin respuesta' : 'Ayuda pedida';
    const cls = 'profefab' + (PF ? ' pf-' + PF.est : ''), h = ICO_PROFE + '<span>' + lbl + '</span>' + (PF ? '<i class="pfdot" aria-hidden="true"></i>' : '');
    if (b.className !== cls) b.className = cls;
    if (b.dataset.h !== h) { b.innerHTML = h; b.dataset.h = h; b.setAttribute('aria-label', PF ? 'Llamar a un profe. ' + pfTxt().replace(/<[^>]+>/g, '') : 'Llamar a un profe'); }
  }
  function pfPintar(){
    if (CAJA && CAJA.abierta) cajaRender();
    pfFab();
    const sh = $('#salaSheet'); if (!sh.hidden && $('#salaSheetIn .pfest')) { if (PF) pfEstadoHoja(); else sh.hidden = true; }
  }
  // Accesorios (T18 punto 7): el nombre y el dibujo en Preparando; si no está, la alternativa del profe, y se anota cuál usó
  function pfAccHtml(f, F){
    if (!f.acc || F.swap) return ''; const usa = F.accUsa;
    return '<div class="cjacc">' + ACC_ICO[usa ? f.acc.altIco : f.acc.ico] + '<span class="cjacct"><small>' + (usa ? 'Hoy usás' : 'Necesitás') + '</small><b>' + (usa || f.acc.n) + '</b></span>' +
      '<button data-pfacc="1">' + (usa ? 'Apareció ' + (f.acc.ico === 'barra' ? 'la ' : 'el ') + f.acc.n.toLowerCase() : '¿No está? Usá ' + f.acc.altArt) + '</button></div>';
  }
  function pfAcc(){
    const i = curF(); if (!SALA || i < 0) return; const F = SALA.F[i], f = fx(i); if (!f.acc) return;
    F.accUsa = F.accUsa ? null : f.acc.alt;
    if (F.accUsa) toast('Anotado: hoy con ' + f.acc.altArt); cajaRender();
  }
  // Reloj de la simulación (el reloj rápido del panel lo acelera, como al resto de la sesión)
  setInterval(() => {
    if (PF && MOM !== 'sala' && MOM !== 'sesion') PF = null;
    if (PF) {
      PF.t += mtVel(); const t = PF.t, llega = PF_LLEGA[PF_RESP];
      if (PF.est === 'env' && llega != null && t >= llega) { PF.est = 'va'; PF.quien = PF.a[0].n; PF.tva = t; toast('Lo tomó ' + PF.quien); pfPintar(); }
      else if (PF.est === 'env' && llega == null && t >= PF_NADIE) { PF.est = 'nadie'; toast('Todavía nadie lo tomó'); pfPintar(); }
      else if (PF.est === 'va' && PF_RESP === 'cerrado' && t - PF.tva >= PF_CIERRA) { PF.est = 'cer'; toast(PF.quien + ' lo cerró'); pfPintar(); }
      else if (PF.est === 'cer' && t - PF.tva >= PF_CIERRA + 120) { PF = null; pfPintar(); }
      else if (PF.est === 'emerg' && !PF.quien && t >= PF_EMERG) { PF.quien = PF.a[0].n; toast('Lo tomó ' + PF.quien); pfPintar(); }
    }
    pfFab();
  }, 1000);
  $('#profeFab').addEventListener('click', pfAbrir);
  $('#salaProfe').addEventListener('click', pfAbrir);
  $('#caja').addEventListener('click', e => {
    const x = e.target.closest('[data-pfx]'); if (x) return pfAccion(x.dataset.pfx);
    if (e.target.closest('[data-pfacc]')) pfAcc();
  });
  $('#salaSheet').addEventListener('click', e => {
    const m = e.target.closest('[data-pfm]'); if (m) { $('#salaSheet').hidden = true; return pfPedir(m.dataset.pfm); }
    const x = e.target.closest('[data-pfx]'); if (x) { $('#salaSheet').hidden = true; pfAccion(x.dataset.pfx); }
  });
  // Panel de demo: su profe en el turno o no, y quién contesta
  function pfSync(){
    $$('#pfResp [data-pfr]').forEach(x => x.setAttribute('aria-pressed', x.dataset.pfr === PF_RESP));
  }
  $('#pfResp').addEventListener('click', e => { const b = e.target.closest('[data-pfr]'); if (!b) return; PF_RESP = b.dataset.pfr; PF = null; pfSync(); pfPintar();
    toast({ tomado:'Un profe de la sala toma el pedido', cerrado:'Un profe de la sala lo toma y lo cierra', nadie:'Ningún profe lo toma' }[PF_RESP]); });
  $('#pfVer').addEventListener('click', () => { $('#demoSheet').hidden = true; if (MOM !== 'sesion') setMom('sesion'); go('hoy'); if (SEG === null) { SEG = 'guiame'; sgSync(); } renderSala(); cajaAbrir(); pfHoja(); });
  pfSync();
//#bloque 313
  // ===== T51 · Entrenar, etapas 2 y 3 (docs/tickets/T51-entrenar-etapas-2-y-3.md; docs/conceptos/entrenar-repaso.md, "Cierre de la etapa 3") =====
  // Lo que el socio prefiere (la voz y el aviso del descanso) se recuerda en el teléfono: son ajustes de la persona, no del registro de la prueba.
  var PREF = (() => { try { return JSON.parse(localStorage.getItem('vivapp.pref')) || {}; } catch (e) { return {}; } })();
  function prefGuardar(){ try { localStorage.setItem('vivapp.pref', JSON.stringify(PREF)); } catch (e) {} }
  var AVISO_DESC = PREF.aviso !== false;   // "Aviso al terminar el descanso": prendido por defecto y recordado (12/12). En la maqueta, solo sonido: la web del iPhone no vibra.
  if (PREF.voz) VOZ = true;                // la voz del beta: apagada por defecto, se prende en la hoja de arranque (10/12)
  // ---- El peso: qué es, de a cuánto se mueve y cómo se dice (decisiones.md 12/12) ----
  const MUS_5 = ['cuads', 'isquios', 'gluteos', 'pecho', 'dorsales', 'trapecio'];   // piernas, glúteos, pecho y espalda: de a 5; bíceps, tríceps y hombros: de a 2,5
  const ROT_KG = { mancuerna:'Peso por mancuerna', barra:'Peso total', maquina:'Peso' };
  // El equipo sale del dato de la rutina (`elem`) y, si la rutina no lo trae, del nombre. Dato supuesto: para-gestion.md 29.
  function eqDe(f){
    const e = String((f && f.elem) || ''), n = String((f && f.n) || '');
    if (/mancuerna/i.test(e) || /mancuerna/i.test(n)) return 'mancuerna';
    if (/barra|smith/i.test(e) || (/\bbarra\b|smith|peso muerto/i.test(n) && !/barra fija|polea|jal[oó]n/i.test(n))) return 'barra';
    return 'maquina';
  }
  // El salto es del ejercicio si el profe lo fijó (`paso`); si no, del grupo muscular. Mancuernas, siempre de a 2,5.
  function pasoDe(f){
    if (eqDe(f) === 'mancuerna') return 2.5;
    if (f && f.paso > 0) return f.paso;
    const L = f && lib[kBase(f.k)], m = L && L.mus && L.mus[0];
    return MUS_5.includes(m) ? 5 : 2.5;
  }
  const ladoDe = f => !!(f && f.lado) || /unilateral|a una mano|un brazo|una pierna|b[uú]lgara|estocada|zancada|alternad|por lado/i.test(String((f && f.n) || ''));
  // − y +: el cambio se arrastra a las series que faltan de ese ejercicio, con la misma diferencia, así la pirámide del profe queda como es (12/12)
  function barCambio(F, j, k, d){
    const n = F.sets.length;
    if (k === 'kg') { if (!F.kgs) F.kgs = Array(n).fill(F.kg || 0); const a = F.kgs[j] || 0, b = Math.max(0, a + d), dif = b - a; F.kgs[j] = b;
      for (let x = j + 1; x < n; x++) if (!F.sets[x]) F.kgs[x] = Math.max(0, (F.kgs[x] || 0) + dif);
      F.kg = F.kgs[0]; }
    else if (k === 'rp') { const a = F.reps[j], b = Math.max(1, a + d), dif = b - a; F.reps[j] = b;
      for (let x = j + 1; x < n; x++) if (!F.sets[x]) F.reps[x] = Math.max(1, F.reps[x] + dif); }
  }
  // La línea de colores: un tramo por etapa, y uno por cada ejercicio de fuerza (activación, fuerza y cardio, cada una con su color)
  function barLinea(S){
    const cur = steps()[S.step];
    return '<div class="blin" role="img" aria-label="Tu sesión: ' + steps().filter(s => s[0] === 'f' && S.F[+s.slice(1)].done).length + ' de ' + S.F.length + ' ejercicios de fuerza hechos">' + steps().map(s => {
      let p, c, sk = false;
      if (s === 'act') { p = S.actDone ? 1 : 0; c = 'a'; sk = !!S.actNo; }
      else if (s === 'car') { p = S.carDone || S.carAfuera ? 1 : 0; c = 'c'; sk = !!S.carNo; }
      else { const F = S.F[+s.slice(1)]; p = F.done ? 1 : F.salteado ? 0 : F.sets.filter(Boolean).length / F.sets.length; c = 'f'; sk = !!F.salteado; }
      return '<i class="l' + c + (s === cur ? ' cur' : '') + (sk ? ' sk' : '') + '"><b style="width:' + Math.round(p * 100) + '%"></b></i>'; }).join('') + '</div>';
  }
  // ---- Saltear: un toque, con "Deshacer" ----
  function barSaltear(){
    const S = SALA, i = curF(); if (!S || i < 0) return; const F = S.F[i];
    F.salteado = true; F.mol = false; S.desh = { i:i, hasta:Date.now() + 12000 };
    if (S.F.every(x => x.done || x.salteado) && !S.fueSumada && S.F.some(x => x.done)) { S.fueSumada = true; WK.fue++; }
    renderForma();
    if (S.step + 1 >= steps().length) return salaCerrar();
    S.step++; S.rest = 0; S.volver = null; clearInterval(restT); S.saludo = false;
    renderSala(); renderEntHoy();
  }
  function barDeshacer(){
    const S = SALA, d = S && S.desh; if (!d || !S.F[d.i]) return;
    S.F[d.i].salteado = false; S.desh = null; S.step = steps().indexOf('f' + d.i); S.rest = 0; S.volver = null; clearInterval(restT);
    renderForma(); renderSala(); renderEntHoy();
  }
  // ---- Cambiar: otra máquina o manera para lo mismo · otro ejercicio libre del mismo músculo (por hoy). "Otro de tu rutina" salió (T-R v183): el orden, desde la lista ----
  var BAR_LST = { alts:[], libres:[] };
  const bibPorId = id => (BIBC.e.find(x => x[0] === id) || null);
  const GRUPO_MUS = { cuads:'piernas', isquios:'piernas', gluteos:'gluteos', dorsales:'espalda', trapecio:'espalda', pecho:'pecho', hombros:'hombros', biceps:'biceps', triceps:'triceps', antebrazo:'antebrazo', abdomen:'abdomen' };
  function bibGrupo(base){
    const k = String(base.k || ''), e = /^[rb]_/.test(k) ? bibPorId(k.slice(2).replace(/S$/, '')) : null; if (e) return e[2];   // T52: también los de la biblioteca (b_)
    const L = lib[kBase(base.k)]; return L && L.mus && GRUPO_MUS[L.mus[0]] || null;
  }
  // La lista de "otra máquina o manera": las que ya traía la rutina (alt) y los sustitutos de la biblioteca (E18), sin repetir lo que ya está en la sesión de hoy
  function barAlts(base){
    const S = SALA, hoy = new Set(S.P.fue.map(x => x.n.toLowerCase())), L = [], vistos = new Set();
    const poner = a => { const k = a.n.toLowerCase(); if (hoy.has(k) || vistos.has(k)) return; vistos.add(k); L.push(a); };
    (base.alt || []).forEach(a => poner({ n:a.n, tipo:'maquina', bib:a.bib || null, elem:a.elem || null }));
    const k = String(base.k || ''), e = k.indexOf('r_') === 0 ? bibPorId(k.slice(2)) : null;
    if (e) e[4].forEach(id => { const s = bibPorId(id); if (s) poner({ n:s[1], tipo:'maquina', bib:s[0], elem:s[3] }); });
    return L;
  }
  function barLibres(base, alts){
    const S = SALA, g = bibGrupo(base); if (!g) return [];
    const uso = new Set(S.P.fue.map(x => x.n.toLowerCase()).concat(alts.map(a => a.n.toLowerCase())));
    // T-R v189 (12c, decisión del 12/12): la lista es corta, los más afines (mismo equipo, o sustituto del que se deja), como mucho 6; el resto, en "Buscar en la biblioteca"
    const bid = (() => { try { return bibIdDe(base.k); } catch (_) { return null; } })(), b0 = bid ? bibE(bid) : null, eq0 = b0 ? bibEq(b0) : [];
    const pt = x => (b0 && b0[4].indexOf(x[0]) >= 0 ? 3 : 0) + bibEq(x).filter(q => eq0.indexOf(q) >= 0).length * 2;
    return BIBC.e.filter(x => x[2] === g && bibVis(x) && !uso.has(x[1].toLowerCase())).map(x => ({ n:x[1], tipo:'libre', bib:x[0], elem:x[3], pt:pt(x) })).sort((a, b) => b.pt - a.pt || a.n.localeCompare(b.n, 'es')).slice(0, 6);
  }
  function barCambiar(){
    const S = SALA, i = curF(); if (!S || i < 0) return; const base = S.P.fue[i];
    const alts = barAlts(base), libres = barLibres(base, alts), g = bibGrupo(base);
    BAR_LST = { alts:alts, libres:libres };
    $('#salaSheetIn').innerHTML = '<span class="h2">Cambiar ' + fx(i).n.toLowerCase() + '</span><span class="small muted">Es solo por hoy. Lo que dejás sigue en tu rutina.</span>' +
      '<span class="cjgrp">Otra máquina o manera para lo mismo</span>' + (alts.length ? alts.map((a, x) => '<button class="scmb" data-balt="' + x + '"><b>' + a.n + '</b><span>Sin validar por un profe</span></button>').join('') : '<span class="muted">Hoy no tenemos otra igual en la lista.</span>') +
      (libres.length ? '<span class="cjgrp">Otro de ' + BIBC.g[g].toLowerCase() + ', por hoy</span><span class="small muted">Elegido por vos · sin validar. ' + (pN().replace(/^un/, 'Un')) + ' lo ve y puede validarlo.</span>' + libres.map((a, x) => '<button class="scmb" data-blib="' + x + '"><b>' + a.n + '</b></button>').join('') : '') +
      '<button class="scmb bibbus" data-bbib="1"><b>Buscar en la biblioteca</b><span>Todos los ejercicios, por músculo o por equipo</span></button>' +
      '<button class="btn ghost" data-close>Volver</button>';
    $('#salaSheet').hidden = false;
  }
  function barHoja(e){
    const a = e.target.closest('[data-balt]'), l = e.target.closest('[data-blib]'); if (!a && !l) return false;
    const S = SALA, i = curF(), it = a ? BAR_LST.alts[+a.dataset.balt] : BAR_LST.libres[+l.dataset.blib]; if (!S || i < 0 || !it) return false;
    const F = S.F[i];
    F.swap = { n:it.n, zona:'Zona musculación', kg:null, maq:'generic', tipo:it.tipo, bib:it.bib || null, elem:it.elem || null, paso:0, lado:false, pidio:false };
    F.kg = null; F.kgs = null; F.pideKg = true; F.pre = undefined;
    $('#salaSheet').hidden = true; avHoyMarca(); toast('Hoy hacés ' + it.n.toLowerCase() + '. Queda marcado: sin validar · Solo hoy, tu rutina, en Rutinas');
    renderSala(); renderEntHoy(); return true;
  }
  // "Pedirle a {profe} que lo mire": se ofrece una sola vez, en la serie 1 del ejercicio elegido
  function barPedir(){
    const S = SALA, i = curF(); if (!S || i < 0 || !S.F[i].swap) return; const F = S.F[i], f = fx(i); F.swap.pidio = true;
    const p = { id:Date.now(), k:S.P.fue[i].k, n:f.n, dia:rutinas[actual].dias[rutinas[actual].next].k, tipo:'validar', txt:'que mire ' + f.n.toLowerCase() + ', que elegí hoy', fecha:hoyLbl, estado:'pendiente' };
    PEDIDOS.push(p); if (!(typeof USO !== 'undefined' && USO.on)) setTimeout(() => pedidoResp(p.id), PED_T);   // la respuesta simulada es de la demo: en Uso real no hay nadie que responda
    toast('Pedido a ' + pN() + ': lo ve y puede validarlo'); cajaRender(); renderEntHoy();
  }
  // ---- La activación y el cardio, en la misma barra: "Minutos" (− y +), Empezar cuenta hacia atrás lo indicado, y al llegar a cero o con "Terminé" anota lo que corrió ----
  const actMinDe = (S, act) => act ? (S.actMin != null ? S.actMin : S.P.act.min) : S.carMin;
  function barraEtapaHtml(S, st){
    const act = st === 'act', P = S.P, C = P.car, go = act ? !!S.actGo : !!S.carGo, min = actMinDe(S, act), t = act ? S.etapaT || 0 : S.crono || 0, falta = Math.max(0, Math.ceil(min * 60 - t));
    const sub = act ? P.act.items.map(x => x[0]).join(' · ') : [C.txt, cardioInt(C)].filter(Boolean).join(' · ');
    const campo = '<div class="bcampos uno"><div class="bcamp"><span class="bcl">Minutos</span><div class="bst"><button data-bar="min:-1" aria-label="Un minuto menos">−</button><b>' + min + '<small>min</small></b><button data-bar="min:1" aria-label="Un minuto más">+</button></div></div></div>';
    const cuenta = '<div class="bcuenta" role="timer" aria-label="Lo que falta">' + trMmss(falta) + '<small> de ' + min + ' min</small></div>';
    const main = go ? 'Terminé' : 'Empezar';
    if (main !== CJ_MAIN) { CJ_MAIN = main; CJ_LOCK = Date.now() + 900; }
    const salidas = go ? '' : '<div class="bsal2"><button class="bsx" data-cj="' + (act ? 'actno' : 'carno') + '">Hoy no</button>' + (act ? '' : '<button class="bsx" data-cj="caraf">Lo hago afuera</button>') + '</div>';
    const D = S.desh && Date.now() < S.desh.hasta && S.F[S.desh.i] && S.F[S.desh.i].salteado ? '<div class="bdesh"><span>Salteaste ' + fx(S.desh.i).n.toLowerCase() + '.</span><button data-bar="deshs">Deshacer</button></div>' : '';
    return barLinea(S) + D + '<div class="btop"><span class="btit">' + (act ? 'Activación' : C.maq) + '</span><button class="cjic" data-cj="chica" aria-label="Achicar la sesión">' + ICO_ABAJO + '</button></div>' +
      (sub ? '<p class="cjl cjmuted bsub">' + sub + '</p>' : '') + (go ? cuenta : campo) + '<div class="bmeta"><span></span><span>' + llevasMin(S) + '</span></div>' + pfLinea() +
      '<div class="cjbtns bbtns"><button class="cjb1' + (Date.now() < CJ_LOCK ? ' cjarm' : '') + '" data-cj="main">' + main + '</button><button class="cjb2' + (PF ? ' pf-' + PF.est : '') + '" data-cj="profe" aria-label="' + (PF ? 'Llamar a mi profe. ' + pfTxt() : 'Llamar a mi profe') + '">' + ICO_PROFE + '<span>Profe</span>' + (PF ? '<i class="pfdot" aria-hidden="true"></i>' : '') + '</button>' +
      '<button class="cjb2" data-cj="menu" aria-label="Más opciones de la sesión">' + ICO_MAS + '<span>Más</span></button></div>' + salidas;
  }
  // Al llegar a cero, anota lo indicado (como la serie por tiempo) y sigue; con la pantalla apagada no avisa tarde, solo anota
  function etapaTick(){
    const S = SALA; if (!S || S.cerrada || MOM !== 'sesion' || S.pausa || SEG !== 'guiame') return; const st = steps()[S.step]; if (!st || !barraOn(S, st)) return;
    if (st === 'act' && S.actGo && (S.etapaT || 0) >= actMinDe(S, true) * 60) { bip(); salaListo(); }
    else if (st === 'car' && S.carGo && (S.crono || 0) >= S.carMin * 60) { bip(); salaListo(); }
  }
  setInterval(etapaTick, 500);

//#bloque 314
  // ---- T51 · "Estuve con": vale para todos los socios. Sale de un acto de un profe (nombre y día); nunca "tu profe miró" ----
  // Demo: dato supuesto (ver para-gestion.md). Uso real: solo lo que trae el enlace de la rutina (campo "estuvo"); sin él, no se muestra nada.
  var ESTUVO = [{ por:'Lucas', da:1 }];
  function estuvoDe(da){ const l = (ESTUVO || []).filter(x => x.da === da); return l.length ? l[l.length - 1] : null; }
  function estuvoHtml(da){ const x = estuvoDe(da); return x ? '<p class="estuvo">' + x.por + ' estuvo con vos</p>' : ''; }

//#bloque 316
  // ===== T52 (12/12) · Rutinas: "Cambiar este día" (habitual y avanzado) y "Armar la mía" (avanzado), sin validar =====
  // decisiones.md 12/12: el habitual cambia su rutina firmada sin esperar firma; lo cambiado queda "Cambiado por vos · fecha · sin validar",
  // su profe lo ve en su app y lo valida con un toque (todos juntos) o lo habla en la sala; nada se bloquea. El avanzado arma la suya:
  // rige, la firmada queda en el historial y "Volver a la de {profe}" la recupera. El socio nuevo (guiado) y el menor de 18 no modifican nada.
  // Buscar antes de agregar (CLAUDE.md § 3): reusa la capa CAMBIOS de T15 (agregar, quitar, series, descanso), el catálogo de "Cambiar" (BIBC, T51)
  // y la marca "sin validar" de la barra. Suma a cada cambio su id, su fecha, su rutina y su validación; repeticiones; cambio por otro de la biblioteca.
  // Para gestión (supuesto, para-gestion.md 29): cada cambio { qué, de qué a qué, cuándo, validado por quién y cuándo } y la rutina propia.
  var RUT_ED = null, CAM_HABLAR = null, CAM_HOJA = null;
  // La base de Viva para "Armar la mía": las rutinas "Retomo" de rutinas-base (E20), fase 1. Sin validar por un profe de Viva (rutinas-base/LEEME.md).
  // [id, bajada, [[día, [[ejercicio, series, repeticiones, por tiempo]]]]]. Lo arma tools/app_base_t52.py; no editar a mano.
  var BASEC = [["ret2-gen","Cuerpo completo, con peso libre · General",[["A",[["sentadilla-smith",3,12,0],["press-plano-mancuernas",3,12,0],["remo-sentado-polea",3,12,0],["peso-muerto-rumano-mancuernas",3,12,0],["plancha",2,12,1]]],["B",[["prensa",3,12,0],["jalon-pecho",3,12,0],["press-hombros-sentado",3,12,0],["hip-thrust-maquina",3,12,0],["plancha-lateral",2,12,1]]]]],["ret2-mus","Cuerpo completo, con peso libre · Músculo",[["A",[["sentadilla-smith",3,12,0],["press-plano-mancuernas",3,12,0],["remo-sentado-polea",3,12,0],["peso-muerto-rumano-mancuernas",3,12,0],["plancha",2,12,1],["curl-mancuernas",2,15,0],["extension-triceps-polea",2,15,0]]],["B",[["prensa",3,12,0],["jalon-pecho",3,12,0],["press-hombros-sentado",3,12,0],["hip-thrust-maquina",3,12,0],["plancha-lateral",2,12,1],["vuelos-laterales",2,15,0],["curl-martillo",2,15,0]]]]],["ret3-gen","Cuerpo completo, con peso libre · General",[["A",[["sentadilla-smith",3,12,0],["press-plano-mancuernas",3,12,0],["remo-sentado-polea",3,12,0],["peso-muerto-rumano-mancuernas",3,12,0],["plancha",2,12,1]]],["B",[["prensa",3,12,0],["jalon-pecho",3,12,0],["press-hombros-sentado",3,12,0],["hip-thrust-maquina",3,12,0],["plancha-lateral",2,12,1]]],["C",[["sentadilla-dividida",3,12,0],["press-inclinado-mancuernas",3,12,0],["remo-mancuerna",3,12,0],["curl-femoral-sentado",2,15,0],["dead-bug",2,10,0]]]]],["ret3-mus","Cuerpo completo, con peso libre · Músculo",[["A",[["sentadilla-smith",3,12,0],["press-plano-mancuernas",3,12,0],["remo-sentado-polea",3,12,0],["peso-muerto-rumano-mancuernas",3,12,0],["plancha",2,12,1],["curl-mancuernas",2,15,0],["extension-triceps-polea",2,15,0]]],["B",[["prensa",3,12,0],["jalon-pecho",3,12,0],["press-hombros-sentado",3,12,0],["hip-thrust-maquina",3,12,0],["plancha-lateral",2,12,1],["vuelos-laterales",2,15,0],["curl-martillo",2,15,0]]],["C",[["sentadilla-dividida",3,12,0],["press-inclinado-mancuernas",3,12,0],["remo-mancuerna",3,12,0],["curl-femoral-sentado",2,15,0],["dead-bug",2,10,0],["face-pull",2,15,0],["extension-triceps-soga",2,15,0]]]]],["ret4-gen","Torso y piernas, dos veces cada uno · General",[["A",[["press-plano-mancuernas",3,12,0],["remo-sentado-polea",3,12,0],["press-hombros-sentado",3,12,0],["jalon-pecho",3,12,0],["plancha",2,12,1]]],["B",[["sentadilla-smith",3,12,0],["peso-muerto-rumano-mancuernas",3,12,0],["sentadilla-dividida",3,12,0],["curl-femoral-sentado",2,15,0],["dead-bug",2,10,0]]],["C",[["dominadas-asistidas-maquina",3,12,0],["press-inclinado-mancuernas",3,12,0],["remo-mancuerna",3,12,0],["vuelos-laterales",2,15,0],["plancha-lateral",2,12,1]]],["D",[["prensa",3,12,0],["hip-thrust-maquina",3,12,0],["estocadas-mancuernas",3,12,0],["curl-femoral-acostado",2,15,0],["bird-dog",2,10,0]]]]],["ret4-mus","Torso y piernas, dos veces cada uno · Músculo",[["A",[["press-plano-mancuernas",3,12,0],["remo-sentado-polea",3,12,0],["press-hombros-sentado",3,12,0],["jalon-pecho",3,12,0],["plancha",2,12,1],["curl-mancuernas",2,15,0],["extension-triceps-polea",2,15,0]]],["B",[["sentadilla-smith",3,12,0],["peso-muerto-rumano-mancuernas",3,12,0],["sentadilla-dividida",3,12,0],["curl-femoral-sentado",2,15,0],["dead-bug",2,10,0],["extension-cuadriceps",2,15,0],["gemelos-parado",2,15,0]]],["C",[["dominadas-asistidas-maquina",3,12,0],["press-inclinado-mancuernas",3,12,0],["remo-mancuerna",3,12,0],["vuelos-laterales",2,15,0],["plancha-lateral",2,12,1],["curl-martillo",2,15,0],["extension-triceps-soga",2,15,0]]],["D",[["prensa",3,12,0],["hip-thrust-maquina",3,12,0],["estocadas-mancuernas",3,12,0],["curl-femoral-acostado",2,15,0],["bird-dog",2,10,0],["abductores-maquina",2,15,0],["crunch-polea",2,15,0]]]]]];
  function dmMs(t){ return dmCorto(new Date(t)); }
  function camPuede(){ return EXP !== 'arranco' && !esMenor(); }   // socio nuevo y menor de 18: no modifican (decisiones 11/12 y 12/12)
  function camRid(rid){ const r = rutinas[rid || actual]; return r && r.tipo === 'propia' ? 'propia' : (typeof USO_RUT !== 'undefined' && USO_RUT) ? USO_RUT.id : 'profe'; }
  function camDe(dk, rid){ const R = camRid(rid); return (CAMBIOS || []).filter(c => c.dia === dk && (c.rid || 'profe') === R); }
  function camSinVal(rid){ const R = camRid(rid); return (CAMBIOS || []).filter(c => c.autor === 'vos' && (c.rid || 'profe') === R && !c.val); }
  function camTodos(rid){ const R = camRid(rid); return (CAMBIOS || []).filter(c => c.autor === 'vos' && (c.rid || 'profe') === R); }
  // Qué, quién y cuándo (nada tácito): "Cambiado por vos · 12/12 · sin validar" o "Cambiado por vos · validó Lucas el 13/12"
  function camMarca(c){ return 'Cambiado por vos · ' + (c.val ? 'validó ' + c.val.por + ' el ' + dmMs(c.val.en) : dmMs(c.en || +ahora()) + ' · sin validar'); }
  // Un ejercicio de la biblioteca como ejercicio de la app (clave b_<id>). Con src, toma las series y repeticiones de otro.
  function camLib(k, src){
    if (lib[k] || String(k).indexOf('b_') !== 0) return !!lib[k];
    const e = BIBC.e.find(x => x[0] === k.slice(2)); if (!e) return false; const g = BIBC.g[e[2]] || '';
    lib[k] = { n:e[1], grupo:g, mus:(MUS_G[g] || []).slice(), sec:[], tip:'', sug:'', sets:src && lib[src] ? lib[src].sets.map(s => s.slice()) : [['—', '', '12'], ['—', '', '12'], ['—', '', '12']], cues:['', ''] };
    return true;
  }
  // La capa de cambios sobre una lista de ejercicios del día (la usan salaPlan, por cambiosYajustes, y Rutinas). Marca lo que cambió el socio.
  function camAplicar(fue, dk, rid){
    const pro = camRid(rid) === 'propia';
    camDe(dk, rid).forEach(c => { const a = c.ap || {}, m = c.autor === 'vos' && !pro ? camMarca(c) : null;
      if (a.agregar) { if (!fue.some(f => f.k === a.agregar) && (lib[a.agregar] || camLib(a.agregar))) { const f = fueDeLib(a.agregar); if (m) f.cam = m; fue.push(f); } return; }
      const i = fue.findIndex(f => f.k === c.k); if (i < 0) return; const f = fue[i];
      if (a.quitar) { fue.splice(i, 1); return; }
      if (a.bib) { if (!camLib(a.bib)) return; const nf = fueDeLib(a.bib); nf.sr = f.sr; nf.rep = f.rep; if (f.seg !== nf.seg) nf.rep = nf.seg ? 30 : 12; if (m) nf.cam = m; fue[i] = nf; return; }
      if (a.sr) { f.sr = a.sr; if (f.kgs) f.kgs = Array.from({ length:a.sr }, (_, x) => f.kgs[Math.min(x, f.kgs.length - 1)]); if (f.repsS) f.repsS = Array.from({ length:a.sr }, (_, x) => f.repsS[Math.min(x, f.repsS.length - 1)]); }
      if (a.rep) { f.rep = a.rep; delete f.repsS; if (f.obj === 'rango') { delete f.obj; delete f.rango; } }
      if (a.desc != null) { if (f.grp) f.descG = a.desc; else f.desc = a.desc; }
      if (a.swap) Object.assign(f, a.swap, { cambiado:f.n, prev:null, alt:[], k:f.k + 'S' });
      if (m) f.cam = m; });
    return fue;
  }
  // Lo que se ve de un día en Rutinas, con los cambios puestos (mismos datos que la sesión)
  function camDia(rid, i){
    const r = rutinas[rid], d = r.dias[i];
    const fue = (rid === 'profe' && d.k === 'B' && !USO_RUT ? SALA_B.fue.map(f => ({ k:f.k, n:f.n, sr:f.sr, rep:f.rep, kg:f.kg, seg:false })) : d.ex.filter(k => lib[k] || camLib(k)).map(k => fueDeLib(k)));
    return camAplicar(fue, d.k, rid);
  }
  // Los días se nombran por lo que trabajan (10/12): en la propia, de los grupos de sus ejercicios, con los cambios puestos
  function camNomDia(L, j){
    const g = []; L.forEach(f => { const k = kBase(f.k) || f.k, x = lib[k] ? lib[k].grupo : ''; if (x && g.indexOf(x) < 0) g.push(x); });
    if (!g.length) return 'Tu día ' + (j + 1);
    const inf = ['Piernas', 'Glúteos'], sup = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Antebrazo'];   // los nombres formales del 10/12
    if (g.length >= 4 && g.every(x => sup.includes(x) || x === 'Abdomen')) return 'Tren superior';
    if (g.length >= 3 && g.every(x => inf.includes(x) || x === 'Abdomen')) return 'Tren inferior';
    if (g.length >= 4) return 'Cuerpo completo';
    const t = (g.length < 2 ? g[0] : g.slice(0, -1).join(', ') + ' y ' + g[g.length - 1]).toLowerCase(); return t[0].toUpperCase() + t.slice(1);
  }
  function camPropiaDias(dias){
    return dias.map((d, j) => { const o = { k:d.k, ex:d.ex.slice(), lbl:'' };
      Object.defineProperty(o, 'n', { enumerable:true, get(){ try { return camNomDia(camAplicar(o.ex.filter(k => lib[k] || camLib(k)).map(k => fueDeLib(k)), o.k, 'propia'), j); } catch (_) { return 'Tu día ' + (j + 1); } } });
      return o; });
  }
  // La rutina propia del avanzado (decisiones 12/12): { origen, baseN, en, val }. Rige al armarla.
  function camPropiaPoner(o){
    if (!o) { delete rutinas.propia; if (actual === 'propia') actual = 'profe'; return; }
    rutinas.propia = { tipo:'propia', nombre:'Tu rutina', by:'', sub:'', next:o.next || 0, origen:o.origen, baseN:o.baseN || '', en:o.en, mod:o.mod || o.en, val:o.val || null, dias:camPropiaDias(o.dias) };
  }
  function camPropiaDato(){ const p = rutinas.propia; return p ? { origen:p.origen, baseN:p.baseN, en:p.en, mod:p.mod || p.en, val:p.val, next:p.next, dias:p.dias.map(d => ({ k:d.k, ex:d.ex.slice() })) } : null; }
  function camArmar(origen, x){
    let dias = [], baseN = '';
    if (origen === 'base') { const b = BASEC[x]; baseN = b[1];
      dias = b[2].map((d, j) => ({ k:'P' + (j + 1), ex:d[1].map(e => { const k = 'b_' + e[0]; if (camLib(k)) lib[k].sets = Array.from({ length:e[1] }, () => ['—', '', String(e[2])]); return k; }).filter(k => lib[k]) })); }
    else if (origen === 'profe') { const r = rutinas.profe;   // copia la firmada con los cambios que tenía; en Uso real, los ejercicios de la biblioteca (b_), que no se borran al recibir otra
      dias = r.dias.map((d, j) => ({ k:'P' + (j + 1), ex:camDia('profe', j).map(f => { const kb = kBase(f.k) || f.k; if (String(kb).indexOf('r_') === 0) { const k = 'b_' + kb.slice(2); camLib(k, kb); if (lib[k] && f.sr) lib[k].sets = Array.from({ length:f.sr }, (_, z) => ['—', (lib[kb].sets[Math.min(z, lib[kb].sets.length - 1)] || [])[1] || '', String(f.rep || 12)]); return k; } return kb; }).filter(k => lib[k]) })); }
    else dias = [{ k:'P1', ex:[] }];
    // T-R v189: el avanzado sin rutina tocó "Sumar a mi rutina" en la biblioteca: el ejercicio entra ya cargado (de cero, al día 1; desde la del profe, al día que toca)
    const pre = CAM_PRE && camLib(CAM_PRE) ? CAM_PRE : null; CAM_PRE = null;
    if (pre) { const j = origen === 'profe' ? Math.min(rutinas.profe.next || 0, dias.length - 1) : 0; if (dias[j] && dias[j].ex.indexOf(pre) < 0) dias[j].ex.push(pre); }
    camPropiaPoner({ origen:origen, baseN:baseN, en:+ahora(), val:null, mod:+ahora(), next:0, dias:dias });
    actual = 'propia'; RUT_VER = 'propia:0'; RUT_ED = origen === 'cero' ? 'propia:0' : null;
    camGuardar(); camPintar(); try { bibRepintar(); } catch (_) {}
    toast(origen === 'cero' ? (pre ? 'Armada por vos con ' + lib[pre].n.toLowerCase() + '. Sumale más ejercicios' : 'Armada por vos. Sumale ejercicios al día') : 'Armada por vos · sin validar. ' + pN().replace(/^un/, 'Un') + ' la ve');
  }
  function camPintar(){ [renderRoutines, renderToday, renderEntHoy, renderCambios].forEach(f => { try { f(); } catch (e) {} }); try { if (typeof renderSemana === 'function') renderSemana(); } catch (e) {} }
  function camGuardar(){ try { if (typeof USO !== 'undefined' && USO.on && typeof usoGuardar === 'function') usoGuardar(); } catch (e) {} }

  // ---- Rutinas: el día abierto, con "Cambiar este día" ----
  // El esquema que la sesión hace, dicho igual en Rutinas (T-R v190, 13/12; misma fuente: VARIANTES, como varOverlay): pirámide y drop set.
  // Devuelve null si el ejercicio es de series simples (ahí vale "3 × 12 · 42,5 kg") y, si no, la línea y las repeticiones en texto.
  function rutEsq(dk, f){
    const v = nvVer('variantes') && (VARIANTES[dk] || {})[f.k]; if (!v || f.seg) return null;
    const n = f.sr, at = (a, j) => a[Math.min(j, a.length - 1)], kgs = v.kgs ? Array.from({ length:n }, (_, j) => at(v.kgs, j)) : null;
    const reps = v.repsS ? Array.from({ length:n }, (_, j) => at(v.repsS, j)) : null, piram = !!(kgs && kgs.some(x => x !== kgs[0])), drop = v.esq === 'drop' && v.drop;
    if (!piram && !drop) return null;
    const rt = reps ? reps.join(' · ') : String(v.rep != null ? v.rep : f.rep), ser = n + (n === 1 ? ' serie' : ' series');
    if (drop) return { txt:ser + ' · ' + rt + ' reps · ' + fmtKg(f.kg != null ? f.kg : v.kg) + ' kg · última, drop set: ' + [f.kg != null ? f.kg : v.kg].concat(v.drop).map(fmtKg).join(' → ') + ' kg', reps:rt };
    const mn = Math.min.apply(null, kgs), mx = Math.max.apply(null, kgs), baja = kgs[kgs.length - 1] < kgs[0];
    return { txt:ser + ' · ' + (baja ? 'pirámide inversa de ' + fmtKg(mx) + ' a ' + fmtKg(mn) : 'pirámide de ' + fmtKg(mn) + ' a ' + fmtKg(mx)) + ' kg · ' + (reps ? rt : rt + ' reps'), reps:rt };
  }
  const rutDetalle0 = rutDetalle;
  rutDetalle = function(rid, i){
    const r = rutinas[rid], RE = rutEstado(rid), puede = camPuede() && rid === actual && (RE.e === 'firmada' || RE.e === 'propia') && !RE.ia;
    if (!puede && r.tipo !== 'propia') return rutDetalle0(rid, i);
    const d = r.dias[i], L = camDia(rid, i), ed = RUT_ED === rid + ':' + i, pro = r.tipo === 'propia';
    let h = '<div class="rdet"><span class="rdt">' + d.n + '</span>';
    if (!L.length) h += '<span class="small muted">Todavía no tiene ejercicios.</span>';
    h += L.map((f, x) => {
      const esq = rutEsq(d.k, f), dos = esq ? esq.txt : f.sr + ' × ' + (f.obj === 'rango' && f.rango ? f.rango.join('–') : f.rep) + (f.seg ? ' s' : '') + (f.kg != null && !f.seg ? ' · ' + fmtKg(f.kg) + ' kg' : '');
      let o = '<div class="rdex' + (ed ? ' rded' : '') + '"><span class="rdn rdn2"><b>' + f.n + '</b><span class="small muted">' + dos + '</span>' + (f.cam ? '<span class="hleg rcam">' + f.cam + '</span>' : '') + '</span>';
      if (ed) o += '<span class="rcrow"><span class="rclb">Series</span><span class="sadj"><button class="opt" data-rsr="' + x + ':-1" aria-label="Una serie menos en ' + f.n + '">−</button><b>' + f.sr + '</b><button class="opt" data-rsr="' + x + ':1" aria-label="Una serie más en ' + f.n + '">+</button></span></span>' +
        (esq ? '<span class="rcrow"><span class="rclb">Repeticiones</span><b class="rcesq">' + esq.reps + '</b></span>' : '<span class="rcrow"><span class="rclb">' + (f.seg ? 'Segundos' : 'Repeticiones') + '</span><span class="sadj"><button class="opt" data-rrp="' + x + ':-1" aria-label="Menos ' + (f.seg ? 'segundos' : 'repeticiones') + ' en ' + f.n + '">−</button><b>' + f.rep + '</b><button class="opt" data-rrp="' + x + ':1" aria-label="Más ' + (f.seg ? 'segundos' : 'repeticiones') + ' en ' + f.n + '">+</button></span></span>') +
        '<span class="rcbt"><button class="btn ghost sm" data-rsw="' + x + '">Cambiar</button><button class="btn ghost sm" data-rq="' + x + '">Sacar</button></span>';
      return o + '</div>'; }).join('');
    if (ed) h += '<button class="link lime rcadd" data-radd="1">+ Agregar un ejercicio</button><span class="small muted">' + (pro ? 'Es tu rutina: la armaste vos, sin validar por un profe.' : 'Lo que cambies queda marcado con la fecha, sin validar, y ' + pN() + ' lo ve en su app.') + '</span><button class="btn sm" data-red="">Listo</button>';
    else h += '<button class="btn sm" data-start="' + rid + ':' + i + '">Empezar: ' + d.n.toLowerCase() + '</button>' + (L.length || pro ? '<button class="btn ghost sm" data-red="' + rid + ':' + i + '">Cambiar este día</button>' : '') +
      (!pro && RE.profe ? '<button class="btn ghost sm" data-rpide="1">Pedirle un cambio a ' + pN() + '</button>' : '');
    return h + '</div>';
  };
  // Arriba de la rutina: los cambios sin validar, la validación y "Volver a la de {profe}"
  function camResumen(rid){
    let R = null; try { R = rutEstado(rid); } catch (_) { return ''; }
    const r = rutinas[rid]; if (!r || R.e === 'nada' || R.ia) return '';
    let h = '';
    if (r.tipo === 'propia') {
      h += '<span class="small muted rcres">' + (r.origen === 'base' ? 'Desde la base de Viva: ' + r.baseN.split(' · ')[0].toLowerCase() : r.origen === 'profe' ? 'Desde la que te firmó ' + (rutEstado('profe').firmo || 'tu profe') : 'Armada de cero') + '.</span>';
      if (rid !== actual) return h;
      if (CAM_HABLAR) h += '<span class="hleg rcres">' + CAM_HABLAR.por + ' quiere verla con vos en la sala · ' + dmMs(CAM_HABLAR.en) + '</span>';
      return h + (rutinas.profe && rutEstado('profe').e === 'firmada' ? '<button class="link lime rcvol" data-rvol="profe">Volver a la de ' + (rutEstado('profe').firmo || 'tu profe') + '</button>' : '');
    }
    if (rid !== actual) return '';
    const T = camTodos(rid), sv = T.filter(c => !c.val);
    if (T.length) h += '<span class="hleg rcres">' + (sv.length ? sv.length + (sv.length === 1 ? ' cambio tuyo sin validar' : ' cambios tuyos sin validar') + ' · ' + (R.profe || 'tu profe') + (sv.length === 1 ? ' lo ve' : ' los ve') : (T.length === 1 ? 'Tu cambio' : 'Tus ' + T.length + ' cambios') + ': validó ' + T[T.length - 1].val.por + ' el ' + dmMs(T[T.length - 1].val.en)) + '</span>';
    if (CAM_HABLAR && T.length) h += '<span class="hleg rcres">' + CAM_HABLAR.por + ' quiere verlos con vos en la sala · ' + dmMs(CAM_HABLAR.en) + '</span>';
    const btn = [];
    if (T.length && camPuede()) btn.push('<button class="link lime rcvol" data-rvol="deshacer">Volver a la de ' + (R.firmo || 'tu profe') + '</button>');
    if (camPuede() && EXP === 'avanzado' && R.e === 'firmada') btn.push(rutinas.propia ? '<button class="link lime rcvol" data-use="propia">Seguir la tuya</button>' : '<button class="link lime rcvol" data-rarmar="1">Armar la mía</button>');
    return h + btn.join('');
  }
  // El botón de la rutina que no rige: la firmada queda en el historial (decisiones 12/12)
  function camIntro(){ const el = $('#rutIntro'); if (!el) return; try { camPuede(); } catch (_) { return; } try { camSeg(); } catch (_) {} el.textContent = camPuede() ? 'Tocá un día para ver sus ejercicios. Con «Cambiar este día» cambiás ejercicios y series: queda marcado, sin validar, y tu profe lo ve. En Biblioteca están todos los de Viva.' : 'Tocá un día para ver sus ejercicios. Ajustás carga y descanso; los ejercicios y las series los define tu profe.'; }
  function camUsar(rid){ return rid === 'profe' && rutinas.propia ? 'Volver a la de ' + (rutEstado('profe').firmo || 'tu profe') : rid === 'propia' ? 'Seguir la tuya' : 'Seguir esta rutina'; }
  function camPill(rid, cur){ return !cur && rid === 'profe' && rutinas.propia ? '<span class="pill gris">HISTORIAL</span>' : null; }

  // ---- Las hojas: cambiar por otro, agregar, armar la mía, volver ----
  function camHojaBib(modo, x){
    const r = rutinas[actual], i = +(RUT_VER || '').split(':')[1], L = camDia(actual, i), f = modo === 'cambiar' ? L[x] : null;
    const kb = f ? (kBase(f.k) || f.k) : null, bid = kb ? String(kb).replace(/^[rb]_/, '') : null, e0 = bid ? BIBC.e.find(e => e[0] === bid) : null;
    let g0 = e0 ? e0[2] : null; if (!g0 && f) { try { g0 = bibGrupo(f); } catch (_) {} }   // el mismo grupo que el que deja (bibGrupo, T51)
    const en = new Set(L.map(z => String(kBase(z.k) || z.k).replace(/^[rb]_/, '')));
    CAM_HOJA = { modo:modo, x:x, i:i, g:CAM_HOJA && CAM_HOJA.modo === modo && CAM_HOJA.x === x ? CAM_HOJA.g : g0 };
    // T53: la hoja es la biblioteca navegable; el botón Elegir lleva data-rcb y lo resuelve el manejador de T52, sin cambios
    bibAbrir({ modo:'elegir', titulo:f ? 'Cambiar ' + f.n.toLowerCase() : 'Agregar un ejercicio', sub:'De la biblioteca de Viva. Queda en tu rutina' + (rutinas[actual].tipo === 'propia' ? '' : ', marcado "cambiado por vos · sin validar", y ' + pN() + ' lo ve') + '.', g0:CAM_HOJA.g, attr:'data-rcb', cta:f ? 'Usar este' : 'Agregar a tu día', excl:x => en.has(x[0]) || L.some(z => bibIdDe(z.k) === x[0]) });
  }
  function camHojaArmar(){
    const RE = rutEstado('profe'), fi = RE.e === 'firmada' && !RE.ia;
    // T-R v189 (13/12, Juanjo): sin rutinas predefinidas de la base de Viva; quedan "De cero" y "Desde la de {profe}" (el rediseño de fondo es del DIS · Armar rutinas)
    const pre = CAM_PRE && camLib(CAM_PRE) ? lib[CAM_PRE].n : null;
    $('#salaSheetIn').innerHTML = '<span class="h2">Armar la mía</span><span class="small muted">' + (pre ? 'Armás tu rutina con ' + pre.toLowerCase() + ' ya cargado. ' : '') + 'Queda armada por vos, sin validar por un profe, y pasa a ser la que seguís. ' + (fi ? 'La de ' + RE.firmo + ' queda en el historial y podés volver a ella.' : '') + ' ' + pN().replace(/^un/, 'Un') + ' la ve en su app.</span>' +
      (fi ? '<button class="scmb" data-rao="profe"><b>Desde la de ' + RE.firmo + '</b><span>Con tus cambios, para seguir armándola</span></button>' : '') + '<button class="scmb" data-rao="cero"><b>De cero</b><span>' + (pre ? 'Un día con ' + pre.toLowerCase() + '; le sumás más de la biblioteca' : 'Un día vacío; le sumás ejercicios de la biblioteca') + '</span></button>' +
      '<button class="btn ghost" data-close>Volver</button>';
    $('#salaSheet').hidden = false;
  }
  function camHojaVolver(){
    const R = rutEstado(), n = camTodos().length;
    $('#salaSheetIn').innerHTML = '<span class="h2">¿Volver a la de ' + (R.firmo || 'tu profe') + '?</span><span class="small muted">Se ' + (n === 1 ? 'borra tu cambio' : 'borran tus ' + n + ' cambios') + ' y la rutina queda como la firmó. Tus sesiones no se tocan.</span>' +
      '<button class="btn" data-rvok="1">Volver a la de ' + (R.firmo || 'tu profe') + '</button><button class="btn ghost" data-close>Quedarme con mis cambios</button>';
    $('#salaSheet').hidden = false;
  }
  function camPedido(){   // "Pedile un cambio a {profe}" desde Rutinas: llega a su app (en Uso real, con el enlace) y vuelve con su respuesta
    const d = rutinas[actual].dias[+(RUT_VER || '0:0').split(':')[1]] || rutinas[actual].dias[rutinas[actual].next];
    const p = { id:Date.now(), k:null, n:d.n, dia:d.k, tipo:'cambio', txt:'un cambio en ' + d.n.toLowerCase(), fecha:hoyLbl, en:+ahora(), estado:'pendiente' }; PEDIDOS.push(p);
    if (!(typeof USO !== 'undefined' && USO.on)) setTimeout(() => pedidoResp(p.id), PED_T);
    camGuardar(); camPintar(); toast('Pedido a ' + pN() + ': le llega a su app y queda pendiente acá');
  }
  const rutClick0 = rutClick;
  // Accesibilidad (WCAG 2.4.3): − y + redibujan la lista; el foco vuelve al mismo botón para seguir tocando sin perder el lugar
  function camFoco(attr, v){ setTimeout(() => { const b = document.querySelector('#rutList [' + attr + '="' + v + '"]'); if (b) b.focus({ preventScroll:true }); }, 0); }
  rutClick = function(e){
    const t = e.target;
    const fz = t.closest('[data-rsr],[data-rrp]'); if (fz) { const at = fz.hasAttribute('data-rsr') ? 'data-rsr' : 'data-rrp'; camFoco(at, fz.getAttribute(at)); }
    const ed = t.closest('[data-red]'); if (ed) { const v = ed.dataset.red; if (!v && RUT_ED) { const n = camSinVal().length; if (n && rutinas[actual].tipo !== 'propia') toast(n === 1 ? 'Queda 1 cambio sin validar. ' + pN().replace(/^un/, 'Un') + ' lo ve' : 'Quedan ' + n + ' cambios sin validar. ' + pN().replace(/^un/, 'Un') + ' los ve'); } RUT_ED = v || null; renderRoutines(); return true; }
    if (t.closest('[data-rarmar]')) { camHojaArmar(); return true; }
    const vo = t.closest('[data-rvol]'); if (vo) { if (vo.dataset.rvol === 'profe') { actual = 'profe'; RUT_VER = null; RUT_ED = null; camGuardar(); camPintar(); toast('Seguís la de ' + (rutEstado('profe').firmo || 'tu profe') + '. La tuya queda guardada'); } else camHojaVolver(); return true; }
    if (t.closest('[data-rpide]')) { camPedido(); return true; }
    if (!RUT_ED) return rutClick0(e);
    const [rid, i] = RUT_ED.split(':'), L = camDia(rid, +i), dk = rutinas[rid].dias[+i].k;
    const sr = t.closest('[data-rsr]'); if (sr) { const [x, d] = sr.dataset.rsr.split(':').map(Number), f = L[x], n = Math.min(8, Math.max(1, f.sr + d)); if (n !== f.sr) cambio(dk, f.k, f.n, 'Series: ' + f.sr + ' → ' + n, { sr:n }); camGuardar(); camPintar(); return true; }
    const rp = t.closest('[data-rrp]'); if (rp) { const [x, d] = rp.dataset.rrp.split(':').map(Number), f = L[x], paso = f.seg ? 5 : 1, n = Math.min(f.seg ? 300 : 50, Math.max(f.seg ? 5 : 1, (+f.rep || 12) + d * paso)); if (n !== f.rep) cambio(dk, f.k, f.n, (f.seg ? 'Segundos: ' : 'Repeticiones: ') + f.rep + ' → ' + n, { rep:n }); camGuardar(); camPintar(); return true; }
    const sw = t.closest('[data-rsw]'); if (sw) { CAM_HOJA = null; camHojaBib('cambiar', +sw.dataset.rsw); return true; }
    const q = t.closest('[data-rq]'); if (q) { const f = L[+q.dataset.rq]; cambio(dk, f.k, f.n, 'Sacaste ' + f.n.toLowerCase(), { quitar:true }); camGuardar(); camPintar(); toast('Sacaste ' + f.n.toLowerCase() + (rutinas[rid].tipo === 'propia' ? '' : '. Queda marcado, sin validar')); return true; }
    if (t.closest('[data-radd]')) { CAM_HOJA = null; camHojaBib('agregar', -1); return true; }
    return rutClick0(e);
  };
  $('#salaSheet').addEventListener('click', e => {
    const t = e.target;
    const g = t.closest('[data-rcg]'); if (g && CAM_HOJA) { CAM_HOJA.g = g.dataset.rcg; camHojaBib(CAM_HOJA.modo, CAM_HOJA.x); return; }
    const b = t.closest('[data-rcb]'); if (b && CAM_HOJA && RUT_ED) { const [rid, i] = RUT_ED.split(':'), L = camDia(rid, +i), dk = rutinas[rid].dias[+i].k, k = 'b_' + b.dataset.rcb; camLib(k); const n = lib[k].n;
      if (CAM_HOJA.modo === 'cambiar') { const f = L[CAM_HOJA.x]; cambio(dk, f.k, f.n, 'Cambiaste ' + f.n.toLowerCase() + ' por ' + n.toLowerCase(), { bib:k }); }
      else cambio(dk, k, n, 'Agregaste ' + n.toLowerCase(), { agregar:k });
      CAM_HOJA = null; $('#salaSheet').hidden = true; camGuardar(); camPintar(); toast(rutinas[rid].tipo === 'propia' ? 'Listo: ' + n.toLowerCase() : 'Listo. Queda marcado: cambiado por vos, sin validar'); return; }
    const ab = t.closest('[data-rab]'); if (ab) { $('#salaSheet').hidden = true; camArmar('base', +ab.dataset.rab); return; }
    const ao = t.closest('[data-rao]'); if (ao) { $('#salaSheet').hidden = true; camArmar(ao.dataset.rao); return; }
    if (t.closest('[data-rvok]')) { const R = camRid(); for (let x = CAMBIOS.length - 1; x >= 0; x--) if (CAMBIOS[x].autor === 'vos' && (CAMBIOS[x].rid || 'profe') === R) CAMBIOS.splice(x, 1);
      RUT_ED = null; CAM_HABLAR = null; $('#salaSheet').hidden = true; camGuardar(); camPintar(); toast('Volviste a la de ' + (rutEstado().firmo || 'tu profe')); return; }
  });
  // "Armar la mía" desde Hoy sin rutina (el aviso de la v175 pasa a ser la función)
  document.addEventListener('click', e => { const a = e.target.closest('[data-hrut="armar"]'); if (!a) return; e.stopImmediatePropagation(); CAM_PRE = null; camHojaArmar(); }, true);

  // ---- Cada cambio, con id, fecha, rutina y validación ----
  const cambio0 = cambio;
  cambio = function(dk, k, n, txt, ap, autor){
    cambio0(dk, k, n, txt, ap, autor); const c = CAMBIOS[CAMBIOS.length - 1];
    c.id = 'c' + Date.now().toString(36) + CAMBIOS.length; c.en = +ahora(); c.rid = camRid();
    c.val = autor && autor !== 'vos' ? { por:String(autor).replace(/^Prof\. /, ''), en:+ahora() } : null;   // lo que cambia un profe ya viene validado
    if (c.rid === 'propia' && rutinas.propia) { rutinas.propia.val = null; rutinas.propia.mod = +ahora(); }   // la propia cambiada pide otra mirada (T-R v189, 12b: con la fecha del último cambio)
  };
  // ---- Lo que vuelve de la app del profe (Uso real): validaciones, "lo hablamos en la sala" y las respuestas a los pedidos ----
  function camRecibir(P, misma){
    if (!misma && USO_RUT) { const viejo = USO_RUT.id; for (let x = CAMBIOS.length - 1; x >= 0; x--) if (CAMBIOS[x].rid === viejo) CAMBIOS.splice(x, 1); CAM_HABLAR = null; }   // otra rutina firmada reemplaza los cambios: el profe los tomó o los corrigió
    const V = P.val || {};
    (CAMBIOS || []).forEach(c => { const v = (V.cam || {})[c.id]; if (v && !c.val) c.val = { por:v.por, en:v.en }; });
    if (V.propia && rutinas.propia && (rutinas.propia.mod || rutinas.propia.en) <= V.propia.de) rutinas.propia.val = { por:V.propia.por, en:V.propia.en };   // v189 (12b): contra el último cambio, no contra cuándo se armó
    if (V.hablar) CAM_HABLAR = { por:V.hablar.por, en:V.hablar.en };
    (P.resp || []).forEach(x => { const p = (PEDIDOS || []).find(y => String(y.id) === String(x.id)); if (p && p.estado === 'pendiente') { p.estado = 'respondido'; p.resp = x.txt; p.real = true; p.por = x.por; } });
  }
  // ---- Uso real (T40): lo de T52 se guarda en el teléfono y viaja en el enlace para la app del profe ----
  function camTomar(){
    if (typeof USO === 'undefined') return;
    USO.cam = (CAMBIOS || []).map(c => Object.assign({}, c)); USO.ped = (PEDIDOS || []).map(p => Object.assign({}, p));
    USO.propia = camPropiaDato(); USO.actual = actual; USO.hablar = CAM_HABLAR;
    const bl = {}; Object.keys(lib).filter(k => k.indexOf('b_') === 0).forEach(k => { bl[k] = lib[k].sets; }); USO.blib = bl;
  }
  function camPoner(){
    if (typeof USO === 'undefined') return;
    Object.keys(USO.blib || {}).forEach(k => { if (camLib(k)) lib[k].sets = USO.blib[k]; });
    CAMBIOS.length = 0; (USO.cam || []).forEach(c => CAMBIOS.push(c));
    PEDIDOS.length = 0; (USO.ped || []).forEach(p => PEDIDOS.push(p));
    camPropiaPoner(USO.propia || null); CAM_HABLAR = USO.hablar || null;
    actual = USO.actual === 'propia' && rutinas.propia ? 'propia' : 'profe';
  }
  function camDiaN(k){ const d = (rutinas.profe.dias || []).find(x => x.k === k); return d ? d.n : ''; }
  function camEjSv(k){   // en la sesión que va al profe: lo hecho que salió de un cambio del socio
    const c = (CAMBIOS || []).filter(x => x.autor === 'vos' && x.ap && (x.ap.bib === k || x.ap.agregar === k)).pop();
    return c ? 'cambiado por él el ' + dmMs(c.en) + (c.val ? ' · validó ' + c.val.por : ' · sin validar') : null;
  }
  function camParaProfe(){
    const R = USO_RUT ? USO_RUT.id : 'profe', P = rutinas.propia;
    return { cambios:(CAMBIOS || []).filter(c => c.autor === 'vos' && c.rid === R).map(c => ({ id:c.id, dia:c.dia, diaN:camDiaN(c.dia), txt:c.txt, en:c.en, val:c.val || null })),
      propia:P ? { en:P.en, mod:P.mod || P.en, origen:P.origen, baseN:P.baseN, rige:actual === 'propia', val:P.val || null, dias:P.dias.map((d, j) => ({ n:d.n, ex:camDia('propia', j).map(f => f.n + ' · ' + f.sr + ' × ' + f.rep + (f.seg ? ' s' : '')) })) } : null,
      pedidos:(PEDIDOS || []).map(p => ({ id:String(p.id), tipo:p.tipo, txt:p.txt, en:p.en || null, estado:p.estado })) };
  }
