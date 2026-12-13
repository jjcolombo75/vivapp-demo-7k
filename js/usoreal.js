/* Vivapp · T40 (4/12) · Modo "Uso real": Juanjo usa la maqueta en el gimnasio. ANDAMIO DE LA PRUEBA: no es producto ni va al paquete de entrega.
   En el producto lo hace Viva Gestión (para-gestion.md § 13, puntos 8 a 11): la rutina firmada llega del servidor, las entradas de EVO de noche,
   el registro de la sesión vive en la base de Vivapp. Acá, sin servidor: el teléfono guarda lo de Juanjo (vivapp.uso) y nada sale de él salvo lo que copia.
   Encendido: la app vive en la fecha real (la demo vive el 18/11), arranca del escenario de Juanjo, apaga la historia simulada y recuerda
   el onboarding, la rutina recibida, sus sesiones, sus entradas y la bitácora. Apagado, la maqueta es la de siempre.
   Bloques de la función principal (cargar.js): 012 corre antes que todo lo que lee la fecha (la fecha del encabezado sale en el 015); 996, después del escenario inicial (995). */
//#bloque 012
  // T40 · Uso real: si está encendido, la app vive en la fecha de hoy. Un enlace con una rutina (#vivapp=…) lo enciende.
  var USO_LS = 'vivapp.uso', USO_RUT = null, USO_ENTRA = null, USO_PEND = null, USO_LS_ERR = false;
  var USO = (() => { try { return JSON.parse(localStorage.getItem(USO_LS)) || {}; } catch (e) { return {}; } })();
  // T-R v182 (ítem 1, el profe referente): el socio de prueba se llama como quiera quien prueba. Por defecto, Juanjo. Solo en Uso real; vive en este teléfono (USO.nom).
  function socNom(){ return (USO.on && USO.nom) || 'Juanjo'; }
  function socIni(){ return socNom().charAt(0).toUpperCase(); }
  function socNomC(){ return socNom() === 'Juanjo' ? 'Juanjo Colombo' : socNom(); }
  function socMail(){ return socNom() === 'Juanjo' ? 'juanjo' : (socNom().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '') || 'socio'); }
  function usoNomLimpio(t){ return String(t || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
  function usoDec(t){
    const m = /vivapp=([A-Za-z0-9_-]+)/.exec(String(t || '')); if (!m) return null;
    let b = m[1].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
    try { return JSON.parse(decodeURIComponent(escape(atob(b)))); } catch (e) { return null; }
  }
  function usoEnc(o){ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function usoGuardarLS(){ try { localStorage.setItem(USO_LS, JSON.stringify(USO)); USO_LS_ERR = false; } catch (e) { USO_LS_ERR = true; } }   // T-R v179: si el teléfono no pudo guardar, el panel lo dice
  if (/vivapp=/.test(location.hash || '')) {   // abierto desde el enlace de la app del profe (en Safari; la copia instalada lo recibe pegando)
    const o = usoDec(location.hash); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (o && o.t === 'rutina') { USO.on = true; USO_ENTRA = o; usoGuardarLS(); }
  }
  if (USO.on) ahora = function(){ return new Date(); };
  if (USO.on) ESTUVO = ((USO_ENTRA && USO_ENTRA.estuvo) || []).map(x => ({ por:String(x.por || ''), da:+x.da || 0 })).filter(x => x.por);   // T51: en Uso real, solo lo que un profe anotó y trae el enlace
//#bloque 996
  if (USO.on) { RAPIDO = false; try { acSync(); } catch (_) {} }   // T-R v174: en el gimnasio el reloj es el real (el ×10 es de la demo)
  // ---- T40 · Uso real: fechas ----
  const usoYmd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const usoHoy = () => usoYmd(ahora());
  const usoF = s => { const p = String(s).slice(0, 10).split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); };
  const usoEntre = (a, b) => Math.round((usoF(b) - usoF(a)) / 864e5);
  const usoDM = s => { if (!s) return ''; const d = usoF(s); return isNaN(d) ? '' : d.getDate() + '/' + (d.getMonth() + 1); };   // T-R v178: sin fecha, nada (nunca NaN)
  const MUS_G = { 'Piernas':['cuads'], 'Glúteos':['gluteos'], 'Espalda':['dorsales'], 'Pecho':['pecho'], 'Hombros':['hombros'], 'Bíceps':['biceps'], 'Tríceps':['triceps'], 'Abdomen':['abdomen'], 'Antebrazo':['antebrazo'] };
  const OBJ_P = { bien:'sentirme_bien', forma:'estar_en_forma', ver:'verme_mejor', musc:'ganar_musculo', rend:'mejorar_rendimiento' };
  const CIE_P = { liviana:'liviana', justa:'justa', limite:'al_limite' };

  // ---- El traductor: la rutina que firmó un profe en profe/ (biblioteca de E18) → la forma de app/ (lib, rutinas.profe, VARIANTES) ----
  // Sin carga, sin "sug" (ninguna afirmación sin dato). Lo que la caja no sabe mostrar se lleva a lo más cercano y se anota en el ticket.
  function usoTraducir(P){
    Object.keys(lib).filter(k => k.indexOf('r_') === 0).forEach(k => delete lib[k]);
    Object.keys(VARIANTES).forEach(k => delete VARIANTES[k]);
    const dias = P.dias.map(d => {
      const V = VARIANTES[d.k] = {}; let g = 0, enG = false;
      const ex = d.ex.map(x => {
        const k = 'r_' + x.id, tiempo = x.con === 'por_tiempo', reps = tiempo ? x.seg : x.con === 'rango' ? x.repH : x.rep, kg = x.kg != null ? x.kg : null;
        const tip = x.base || x.ind || '', cl = (x.claves || []).filter(Boolean);
        lib[k] = { n:x.n, grupo:x.g, mus:(MUS_G[x.g] || []).slice(), sec:[], tip:tip, sug:'', sets:Array.from({ length:Math.max(1, x.sr) }, (_, j) => ['—', x.kgS && x.kgS[j] != null ? String(x.kgS[j]) : kg != null ? String(kg) : '', String(reps || '')]), cues:[cl[0] || tip, cl[1] || cl[0] || tip] };
        const v = { desc:x.desc, elem:x.elem || null, lado:!!x.lado, paso:x.paso > 0 ? x.paso : 0, corta:!!x.corta };   // T51: equipo, por lado, salto del peso y versión corta, como los fijó el profe
        if (tiempo) Object.assign(v, { obj:'tiempo', seg:true });
        else if (x.con === 'rango') Object.assign(v, { obj:'rango', rango:[x.rep, x.repH] });
        else if (x.con === 'las_que_salgan') Object.assign(v, { obj:'amrap' });
        if (x.kgS && x.kgS.length) v.kgs = Array.from({ length:x.sr }, (_, j) => x.kgS[Math.min(j, x.kgS.length - 1)]);   // T50: el peso de cada serie, como lo indicó el profe (la pirámide)
        else if (x.vari === 'sube' && kg != null && x.paso) Object.assign(v, { esq:'asc', kgs:Array.from({ length:x.sr }, (_, j) => kg + j * x.paso) });
        else if (x.vari === 'baja_ultima' && kg != null && x.paso) v.kgs = Array.from({ length:x.sr }, (_, j) => j === x.sr - 1 ? Math.max(0, kg - x.paso) : kg);
        else if (x.vari) v.nota = x.vari === 'sube' ? 'Subí el peso en cada serie.' : 'En la última serie, bajá el peso.';
        if (kg == null && x.kg0) v.pideKg = true;   // "carga a probar": la caja la pide en la primera serie
        if (x.ind) v.ctl = x.ind;                   // la indicación del profe, con su nombre (exCue la firma con quien firmó)
        if (x.unido || enG) { if (!enG) g++; v.grp = 'u' + g; }   // unido al siguiente: superserie, triserie o serie gigante
        enG = !!x.unido;
        V[k] = v; return k;
      });
      const grupos = {}; ex.forEach(k => { const v = V[k]; if (v.grp) (grupos[v.grp] = grupos[v.grp] || []).push(k); });
      Object.keys(grupos).forEach(gk => { const m = grupos[gk], n = m.length, ult = V[m[n - 1]].desc;
        m.forEach(k => Object.assign(V[k], { gt:n === 2 ? 'super' : n === 3 ? 'tri' : 'gigante', desc:0, descG:ult || 90 })); });
      return { k:d.k, n:d.n, ex:ex, lbl:'' };
    });
    const nx = Math.min(USO.next || 0, dias.length - 1);
    rutinas.profe = { tipo:'profe', nombre:P.titulo + ' · ' + dias.length + (dias.length === 1 ? ' día' : ' días'), by:'', sub:'', next:Math.max(0, nx), dias:dias };
    actual = 'profe'; USO_RUT = P;
    PROFE.n = P.firmo; RUT_E = 'firmada'; SIN_RUT = false; PROFE_ASIG = true;
  }
  // El estado de la rutina (R5) sale de la rutina recibida: quién firmó, cuándo, hasta cuándo
  const rutEstado0 = rutEstado;
  rutEstado = function(rid){
    const R = rutEstado0(rid), P = USO_RUT; if (!P || (rid || actual) !== 'profe') return R;   // T52: la propia del avanzado tiene su estado
    const h = usoHoy(), fd = P.fecha ? usoEntre(P.fecha, h) : 0, dv = P.hasta ? usoEntre(h, P.hasta) : 1, tot = P.fecha && P.hasta ? Math.max(1, Math.round(usoEntre(P.fecha, P.hasta) / 7)) : 1;
    return Object.assign(R, { e:'firmada', ia:false, profe:P.firmo, firmo:P.firmo, cuando:usoDM(P.fecha), vencida:dv < 0, sem:Math.min(tot, Math.floor(fd / 7) + 1), vence:usoDM(P.hasta) });
  };
  // Activación y cardio del día, como los dejó el profe (minutos y equipo)
  const salaPlan0 = salaPlan;
  salaPlan = function(){
    const P = salaPlan0(), R = USO_RUT; if (!R || actual !== 'profe') return P;
    const d = R.dias[rutinas.profe.next]; if (!d) return P;
    if (d.act && d.act.on && d.act.min && !CORTO) P.act.min = d.act.min;
    if (d.car && d.car.on && !CORTO) { P.car.maq = d.car.eq || P.car.maq; P.car.min = d.car.min || P.car.min; P.car.txt = ''; P.car.zona = ''; }
    // T-R v178 (Piso): si el profe no la puso, no existe: ni etapa, ni minutos, ni los valores de la demo
    if (!(d.act && d.act.on)) { P.act = Object.assign({}, P.act, { on:false, min:0, items:[] }); }
    if (!(d.car && d.car.on)) { P.car = Object.assign({}, P.car, { on:false, min:0 }); }
    return P;
  };
  // La nota de la firma, en el lugar que ya existe (#hProfe): con cara, nombre y fecha
  const renderEntHoy0 = renderEntHoy;
  renderEntHoy = function(){
    renderEntHoy0.apply(this, arguments);
    const P = USO_RUT, n = $('#hProfe'); if (!P || !n) return;
    n.innerHTML = P.nota && NOTA_ON !== false ? caraHtml(P.nota.por || P.firmo, 'sm') + '<b>' + (P.nota.por || P.firmo) + '</b>' + (usoDM(P.nota.fecha) ? ' · ' + usoDM(P.nota.fecha) : '') + '<br>' + String(P.nota.texto).replace(/</g, '&lt;') : '';
    n.hidden = !n.innerHTML;
  };

  // ---- El registro de la sesión dura: lo guardado vuelve a REG_HOY con sus días atrás; la historia simulada, apagada ----
  function usoReg(){ REG_ON = false; REG_SEM = null; const h = usoHoy();
    REG_HOY = (USO.ses || []).map(s => Object.assign({}, s, { da:usoEntre(s.fecha, h) })).filter(s => s.da >= 0); }
  const salaCerrar0 = salaCerrar;
  salaCerrar = function(){
    const S = SALA, n = REG_HOY.length; salaCerrar0.apply(this, arguments);
    if (!USO.on || REG_HOY.length <= n || !S) return;
    Object.assign(REG_HOY[REG_HOY.length - 1], { fecha:usoHoy(), de:S.P.fue.length, act:!!S.actDone, car:S.carReal || 0, min:typeof PROG_MIN === 'number' ? PROG_MIN : null });
    usoGuardar();
  };
  document.addEventListener('click', e => { if (!USO.on) return;
    const fl = e.target.closest('#ciFeel [data-fl]'); if (fl) { const s = REG_HOY.filter(x => x.da === 0).pop(); if (s) s.cierre = CIE_P[fl.dataset.fl] || null; }
    setTimeout(usoGuardar, 0); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) usoGuardar(); });

  // ---- Las entradas: "Pasé el molinete" las anota hoy y cuentan desde el día siguiente (R3: en el producto llegan de EVO de noche) ----
  function usoUnirEnt(){
    const s = new Set((USO.ent || []).concat((USO.ses || []).map(x => x.fecha).filter(Boolean))), l = Array.from(s).sort();
    if (l.length !== (USO.ent || []).length) { USO.ent = l; usoGuardarLS(); }
    return l;
  }
  function usoEntradas(){
    // T-R v178: la entrada de hoy cuenta al instante (molinete o sesión empezada). Todo día con una sesión guardada es una entrada.
    const h = usoHoy(), tod = usoUnirEnt(), cont = tod.filter(f => f <= h);
    USO_HOYE = cont.includes(h); hoyEntreno = USO_HOYE;
    sacados.length = 0; entrenoDia.clear(); cont.forEach(f => { const d = usoEntre(f, h); if (d >= 1) entrenoDia.add(d); });
    const ult = cont.length ? usoEntre(cont[cont.length - 1], h) : null;
    AUS_N = ult == null ? 90 : Math.max(0, ult - 1); ausente = AUS_N > 0; NV_VOLVIO = false;
    const lun = (ahora().getDay() + 6) % 7, sem = (USO.ses || []).concat(REG_HOY.filter(s => !s.fecha)).filter(s => usoEntre(s.fecha || h, h) <= lun);
    // Tu mes: las semanas cumplidas de este mes, antes de la actual, salen de las entradas (cada semana cuenta para el mes de su jueves)
    const Lm = []; for (let w = 1; w <= 5; w++) { const ini = lun + 7 * w; if (diaAtras(ini - 3).getMonth() !== ahora().getMonth()) continue; let n = 0; for (let c = 0; c < 7; c++) if (entrenoDia.has(ini - c)) n++; Lm.push(n >= META_SEM); }
    if (MUR) { MUR.prevMes = Lm.filter(Boolean).length; MUR.prevW = Lm.filter(Boolean).map(() => false); MUR.cerrado = false; }
    WK = { vis:cont.filter(f => usoEntre(f, h) <= lun).length, act:sem.filter(s => s.act).length, fue:sem.filter(s => s.ej && s.ej.length).length, car:sem.reduce((a, s) => a + (s.car || 0), 0), reg:sem.length > 0 };
  }

  // T-R v178 (item 2): empezar una sesión sin haber tocado "Pasé el molinete" anota la entrada de hoy sola y lo avisa en una línea. Atajo de la maqueta: en el producto la entrada llega de EVO.
  function usoPintar(){ [renderForma, renderHoy, renderAcc, renderToday, renderEntHoy, renderMuralHome, renderProg, renderSemana, renderAvisos, dmSync].forEach(f => { try { f(); } catch (e) {} }); }
  function usoEntrada(por){ const h = usoHoy(); USO.ent = USO.ent || []; if (USO.ent.includes(h)) return false; USO.ent.push(h); USO.ent.sort(); usoGuardarLS(); usoEntradas(); usoLog('entrada', { dia:h, por:por || 'molinete' }); return true; }
  const salaStart0 = salaStart;
  salaStart = function(){
    const nueva = USO.on && usoEntrada('sesion'); salaStart0.apply(this, arguments);
    if (nueva) { usoPintar(); toast('Anotamos tu entrada de hoy'); }
  };
  // ---- Guardar y aplicar ----
  function usoGuardar(){
    if (!USO.on) return; const h = usoHoy();
    USO.ses = REG_HOY.map(s => { const o = Object.assign({}, s); if (!o.fecha) o.fecha = h; delete o.da; return o; }); usoUnirEnt();
    if (USO_RUT) USO.next = rutinas.profe.next;
    if (OB.hecho && !USO.obEn) USO.obEn = Date.now();
    camTomar();   // T52: cambios, pedidos y la rutina propia
    USO.ob = { hecho:OB.hecho, res:OB.res, later:OB.later, obj:OBJ.slice(), meta:META_SEM, metaProx:META_PROX, exp:EXP, etapa:ETAPA, beta:BETA_OK, saludOk:SALUD_OK, saludNo:SALUD_NO, molestia:MOLESTIA, cuida:CUIDA };
    usoGuardarLS();
  }
  function usoAplicar(){
    const o = USO.ob;
    if (o) {
      OB.hecho = !!o.hecho; OB.res = o.res || {}; OB.later = o.later || 0; OBJ.length = 0; (o.obj || []).forEach(x => OBJ.push(x));
      if (o.meta) META_SEM = o.meta; META_PROX = o.metaProx || null; if (o.exp) EXP = o.exp; if (o.etapa) { ETAPA = o.etapa; $('.app').dataset.etapa = ETAPA; }
      BETA_OK = !!o.beta; SALUD_OK = !!o.saludOk; SALUD_NO = !!o.saludNo; MOLESTIA = o.molestia || null; CUIDA = o.cuida || null;
    }
    if (USO.rut) usoTraducir(USO.rut);
    camPoner();   // T52
    usoReg(); usoEntradas();
    [renderForma, renderHoy, renderAcc, renderToday, renderEntHoy, renderRoutines, rutPintar, renderAvisos, renderMuralHome, renderProg, renderSemana, dmSync].forEach(f => { try { f(); } catch (e) {} });
  }
  function usoRecibir(P){
    if (!P || P.t !== 'rutina' || !Array.isArray(P.dias) || !P.dias.length) return 'Eso no es una rutina de la app del profe. Copiala de nuevo desde su panel: Uso real · Copiar para la app del socio.';
    const misma = USO.rut && USO.rut.id === P.id;
    camRecibir(P, misma); camTomar();   // T52: validaciones, "lo hablamos en la sala" y respuestas a los pedidos
    USO.rut = P; if (!misma) USO.next = 0; usoGuardarLS(); usoAplicar(); usoGuardar();
    return 'Recibida: ' + P.titulo + ', firmada por ' + P.firmo + (usoDM(P.fecha) ? ' el ' + usoDM(P.fecha) : '') + '.';
  }

  // ---- Lo que vuelve al profe: sus sesiones, sus entradas y lo que contó en el onboarding ----
  function usoParaProfe(){
    usoGuardar(); const r = OB.res || {};
    return { t:'socio', v:1, socio:401233, nom:socNom(), copiado:usoHoy() + 'T' + ahora().toTimeString().slice(0, 5),
      perfil:OB.hecho ? { objetivos:(r.obj || OBJ).map(k => OBJ_P[k]).filter(Boolean), experiencia:r.exp || 'retomo', diasPorSemana:META_SEM } : null, onboardingEn:USO.obEn || null,
      entradas:(USO.ent || []).slice(), ...camParaProfe(),   // T52: cambios a la rutina, la propia y los pedidos
      sesiones:(USO.ses || []).map(s => { const c = {}; (s.ej || []).forEach(e => { const kg = Math.max.apply(null, e.series.map(x => x.kg || 0)); if (e.k && e.k.indexOf('r_') === 0 && kg > 0) c[e.k.slice(2)] = kg; });
        return { fecha:s.fecha, dia:s.dk, modo:s.modo === 'solo' ? 'voy_solo' : 'guiada', hechos:s.modo === 'solo' ? null : (s.ej || []).length, de:s.modo === 'solo' ? null : s.de || (s.ej || []).length, minutos:s.min || null, cargasKg:s.modo === 'solo' ? null : c,
          // T50: cada ejercicio con sus series [kg, repeticiones, segundos, hora del Listo] y la hora de inicio y de fin (corto, para que el enlace entre en WhatsApp)
          ini:usoHM(s.ini), fin:usoHM(s.fin), ej:s.modo === 'solo' ? null : (s.ej || []).filter(e => (e.k && /^[rb]_/.test(e.k)) || e.sinValidar).map(e => ({ id:e.k ? e.k.replace(/^[rb]_/, '').replace(/S$/, '') : (e.bib || e.n), n:e.n, sv:e.sinValidar ? (e.libre ? 'elegido por él, por hoy · sin validar' : 'otra máquina, por hoy · sin validar') : camEjSv(e.k), series:(e.series || []).map(x => [typeof x.kg === 'number' ? x.kg : null, typeof x.reps === 'number' ? x.reps : null, typeof x.seg === 'number' && x.seg > 0 ? x.seg : null, usoHM(x.hora)]) })) }; }) };
  }
  const usoHM = t => typeof t === 'number' && isFinite(t) ? new Date(t).toTimeString().slice(0, 5) : null;
  const usoBase = () => location.origin + location.pathname.replace(/index\.html$/, '');

  // ---- La bitácora: "Anotar", flotante, solo con el modo encendido. Guarda sola la pantalla y el momento ----
  const PANT = { inicio:'Inicio', hoy:'Entrenar', progreso:'Progreso', beneficios:'Club', comunidad:'Social', onbE:'Onboarding', plan:'Tu cuenta', entrenando:'Sesión' };
  const CAL = [['anduvo', 'Anduvo'], ['trabe', 'Me trabé'], ['rompio', 'Se rompió']];
  function usoContexto(){
    let m = MOM === 'sesion' ? 'en la sesión' : MOM === 'despues' ? 'después de entrenar' : MOM === 'descanso' ? 'día de descanso' : 'antes de entrenar';
    try { if (SALA && MOM === 'sesion') { const i = curF(); if (i >= 0) m += ' · ' + fx(i).n; } } catch (e) {}
    const e = curScr === 'onbE' ? 'entrar' : MOM === 'sesion' || (MOM === 'despues' && curScr === 'hoy') ? 'sesión' : '';
    return { pant:(PANT[curScr] || curScr) + (curScr === 'hoy' && typeof ENT_TAB !== 'undefined' ? ' · ' + ENT_TAB : ''), mom:m, etapa:e };
  }
  function usoAnotarAbrir(){
    const c = usoContexto(); USO_PEND = c;
    $('#usoIn').innerHTML = '<span class="h2" id="usoT">Anotar</span><span class="small muted">' + c.pant + ' · ' + c.mom + '. Queda en este teléfono, para la bitácora de la prueba.</span>' +
      '<input class="usotx" id="usoTx" type="text" maxlength="200" placeholder="Qué pasó (si querés)" aria-label="Qué pasó">' +
      '<div class="opts g3">' + CAL.map(x => '<button class="opt" type="button" data-usocal="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
      '<button class="btn ghost sm" type="button" data-usox>Cerrar</button>';
    $('#usoSheet').hidden = false;
  }
  function usoAnotar(cal){
    const c = USO_PEND || usoContexto(), d = ahora();
    (USO.bit = USO.bit || []).push({ f:usoYmd(d), h:d.toTimeString().slice(0, 5), etapa:c.etapa, pant:c.pant, mom:c.mom, cal:cal, txt:($('#usoTx') || {}).value || '' });
    usoGuardarLS(); USO_PEND = null; $('#usoSheet').hidden = true; toast('Anotado en la bitácora');
  }
  function usoBitacora(){
    const C = { anduvo:'Anduvo', trabe:'Me trabé', rompio:'Se rompió' };
    return '| Fecha | Etapa (entrar · rutina firmada · sesión · el profe la ve · volver) | Qué pasó | Dónde se rompió |\n|---|---|---|---|\n' +
      (USO.bit || []).map(b => '| ' + usoDM(b.f) + ' ' + b.h + ' | ' + (b.etapa || '—') + ' | ' + C[b.cal] + (b.txt ? ': ' + b.txt.replace(/\|/g, '/') : '') + ' | ' + (b.cal === 'anduvo' ? '—' : b.pant + ' · ' + b.mom) + ' |').join('\n');
  }
  // La pieza flotante y su hoja: andamio, con el borde punteado del panel de demo
  (() => {
    const st = document.createElement('style');
    st.textContent = '.usoanot{position:absolute;right:12px;bottom:104px;z-index:24;min-height:44px;min-width:44px;padding:0 14px;border-radius:22px;border:1px dashed var(--line2);background:var(--panel);color:var(--txt);font:600 13px/1 inherit;opacity:.92}' +
      '.usoanot[hidden]{display:none}.usotx{width:100%;min-height:48px;border-radius:12px;border:1px solid var(--line2);background:var(--panel);color:var(--txt);font-size:16px;padding:0 12px}' +
      '#usoBox .dmk b{color:var(--txt)} #usoBox textarea{width:100%;min-height:72px;border-radius:12px;border:1px solid var(--line2);background:var(--panel);color:var(--txt);font-size:16px;padding:10px}';
    document.head.appendChild(st);
    const app = $('.app'), b = document.createElement('button');
    b.className = 'usoanot'; b.id = 'usoAnotar'; b.type = 'button'; b.textContent = 'Anotar'; b.hidden = true; b.setAttribute('aria-label', 'Anotar algo para la bitácora de la prueba');
    app.appendChild(b); b.addEventListener('click', usoAnotarAbrir);
    const sh = document.createElement('div'); sh.className = 'sheet'; sh.id = 'usoSheet'; sh.hidden = true; sh.style.zIndex = 30; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'usoT');
    sh.innerHTML = '<div class="sheetin" id="usoIn"></div>'; $('#arrSheet').parentNode.appendChild(sh);
    document.addEventListener('click', e => { if (!USO.on || !e.target.closest('[data-usoanot]')) return; const s2 = $('#salaSheet'); if (s2) s2.hidden = true; usoAnotarAbrir(); });   // T-R v178 (6): "Anotar" desde Más, en la sesión
    sh.addEventListener('click', e => { if (USO_NOM_PIDE) { if (e.target.closest('[data-usonom]')) usoNombreGuardar(); return; } if (e.target === sh || e.target.closest('[data-usox]')) { sh.hidden = true; USO_PEND = null; return; } const c = e.target.closest('[data-usocal]'); if (c) usoAnotar(c.dataset.usocal); });
    // Nunca en medio de una serie: con la sesión abierta, el botón no está
    setInterval(() => { b.hidden = !USO.on || MOM === 'sesion' || curScr === 'login' || !$('#demoSheet').hidden || !$('#arrSheet').hidden || USO_NOM_PIDE;   // T-R v182 (4): ni sobre la hoja de arranque ni sobre la pregunta del nombre
     
      const df = $('#demoFab'), oc = USO.on && MOM === 'sesion'; if (df && df.dataset.oc !== String(oc)) { df.dataset.oc = String(oc); df.style.display = oc ? 'none' : ''; } }, 400);   // T-R v178 (7b): en la sesión, ni Anotar flotante (está en Más) ni Demo tapan la barra
  })();

  // ---- Panel de demo: la sección "Uso real", primera ----
  var USO_MSG = '', USO_PEGAR = false;
  function usoPanel(){
    const h = usoHoy(), R = USO.rut, ent = USO.ent || [], hoyE = ent.includes(h), cont = ent.filter(f => f < h).sort(), nb = (USO.bit || []).length, ns = (USO.ses || []).length;
    let o = '<span class="dmh">Uso real · ' + socNom() + ' en el gimnasio (T40)</span><span class="dmayu">Encendido, este teléfono recuerda lo tuyo al cerrar y abrir, y la app vive en la fecha de hoy. Es andamio de la prueba: nada sale del teléfono salvo lo que copiás.</span>' +
      '<div class="opts g2"><button class="opt" type="button" data-uso="off" aria-pressed="' + !USO.on + '">Apagado</button><button class="opt" type="button" data-uso="on" aria-pressed="' + !!USO.on + '">Encendido</button></div>';
    if (USO.on) {
      o += '<div class="dmrow"><span class="dmk">Tu nombre en la prueba: <b>' + socNom() + '</b></span><button class="btn sm ghost" type="button" data-uso="nom">Cambiar</button></div>';
      o += '<div class="dmrow"><span class="dmk">Entrada: ' + (hoyE ? '<b>la de hoy está anotada</b>' : cont.length ? 'la última contada, el ' + usoDM(cont[cont.length - 1]) : 'ninguna todavía') + '</span>' +
        '<button class="btn sm" type="button" data-uso="mol"' + (hoyE ? ' disabled' : '') + '>Pasé el molinete</button></div>' +
        '<div class="dmrow"><span class="dmk">Rutina: ' + (R ? '<b>' + R.titulo + '</b>, firmada por ' + R.firmo + (usoDM(R.fecha) ? ' el ' + usoDM(R.fecha) : '') + (usoDM(R.hasta) ? ' · vale hasta el ' + usoDM(R.hasta) : '') : 'todavía no recibiste una') + '</span>' +
        '<button class="btn sm" type="button" data-uso="pegar">Recibir rutina · Pegar</button>' +
        (USO_PEGAR ? '<textarea id="usoPega" aria-label="El enlace que copió la app del profe" placeholder="Pegá acá el enlace de la rutina"></textarea><button class="btn sm" type="button" data-uso="tomar">Tomar</button>' : '') + '</div>' +
        (USO_MSG ? '<span class="dmayu" role="status">' + USO_MSG + '</span>' : '') +
        '<div class="dmrow"><span class="dmk">Onboarding: ' + (OB.hecho ? 'hecho' : 'sin hacer') + ' · sesiones guardadas: ' + ns + '</span>' +
        '<button class="btn sm ghost" type="button" data-uso="dia1">Hacer el primer día (consentimiento y onboarding)</button>' +
        '<button class="btn sm ghost" type="button" data-uso="profe">Copiar para el profe</button></div>' +
        '<div class="dmrow"><span class="dmk">Bitácora: ' + nb + (nb === 1 ? ' nota' : ' notas') + ' (botón "Anotar", abajo a la derecha)</span>' +
        '<button class="btn sm ghost" type="button" data-uso="bit">Copiar la bitácora</button></div>' +
        '<div class="dmrow"><span class="dmk">' + usoLogTxt() + '</span></div>' +
        '<button class="btn sm ghost" type="button" data-uso="todo">Copiar todo lo de la prueba</button>' +
        '<button class="btn sm ghost" type="button" data-uso="borrar">Borrar lo guardado en este teléfono</button>' +
        '<span class="dmayu">Sigue simulado: los profes en la sala, Tu ritmo en letras y lo que no sale de tus sesiones ni de tus entradas.</span>';
    }
    $('#usoBox').innerHTML = o;
  }
  (() => { const box = document.createElement('div'); box.className = 'dmsec'; box.id = 'usoBox'; const h = $('#dmHerr'); h.insertBefore(box, h.firstChild); })();   // T45: Uso real es andamio: va en Herramientas, no arriba
  function usoCopiar(t, b, ok){ try { navigator.clipboard.writeText(t).then(() => { b.textContent = ok; }, () => { b.textContent = 'No se pudo copiar'; }); } catch (e) { b.textContent = 'No se pudo copiar'; } }
  $('#usoBox').addEventListener('click', e => {
    const b = e.target.closest('[data-uso]'); if (!b || b.disabled) return; const v = b.dataset.uso;
    if (v === 'on' || v === 'off') { if ((v === 'on') === !!USO.on) return; USO.on = v === 'on'; usoGuardarLS(); location.reload(); return; }   // la fecha y el escenario se ponen al abrir
    if (v === 'mol') { usoEntrada('molinete'); usoPintar(); USO_MSG = 'Anotada tu entrada de hoy.'; usoPanel(); return; }
    if (v === 'pegar') { USO_MSG = '';
      try { navigator.clipboard.readText().then(t => { const o = usoDec(t); if (o) { USO_MSG = usoRecibir(o); USO_PEGAR = false; } else { USO_PEGAR = true; USO_MSG = 'En el portapapeles no hay una rutina. Pegala acá.'; } usoPanel(); }, () => { USO_PEGAR = true; usoPanel(); }); }
      catch (_) { USO_PEGAR = true; usoPanel(); }
      return; }
    if (v === 'tomar') { const o = usoDec(($('#usoPega') || {}).value); USO_MSG = o ? usoRecibir(o) : 'No es un enlace de la app del profe.'; if (o) USO_PEGAR = false; usoPanel(); return; }
    if (v === 'nom') { usoNombrePedir(); return; }
    if (v === 'dia1') { primerDia(); return; }
    if (v === 'profe') { usoCopiar(usoBase() + 'profes/#vivapp=' + usoEnc(usoParaProfe()), b, 'Copiado: pegalo en la app del profe'); return; }
    if (v === 'bit') { usoCopiar(usoBitacora(), b, 'Copiada: pegala en el chat de T40'); return; }
    if (v === 'todo') { usoGuardar(); usoCopiar(usoTodo(), b, 'Copiado: pegalo en el chat de T40'); return; }
    if (v === 'borrar') { if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Tocá de nuevo: se borra todo lo tuyo'; setTimeout(() => { if (b.isConnected) { b.dataset.ok = ''; b.textContent = 'Borrar lo guardado en este teléfono'; } }, 4000); return; }
      try { localStorage.removeItem(USO_LS); } catch (_) {} location.reload(); return; }
  });
  $('#demoFab').addEventListener('click', usoPanel);
  window.vivaUso = { USO:() => USO, recibir:usoRecibir, paraProfe:usoParaProfe, bitacora:usoBitacora, enc:usoEnc, dec:usoDec, todo:usoTodo, log:() => USO.log || [] };   // para tools/probar_t40.py
  // ---- T-R v182 (ítem 1) · "¿Cómo te llamamos?": la primera vez, y desde el panel. El nombre no entra al registro crudo (es texto que escribe la persona) ----
  var USO_NOM_PIDE = false;
  function usoNombrePedir(){
    const pre = USO.nom || (USO_ENTRA && usoNomLimpio(USO_ENTRA.nom)) || 'Juanjo'; USO_NOM_PIDE = true;
    $('#usoIn').innerHTML = '<span class="h2" id="usoT">¿Cómo te llamamos?</span><span class="small muted">Un apodo, solo para esta prueba. Queda en este teléfono. No pongas el nombre de un socio tuyo.</span>' +
      '<input class="usotx" id="usoNomIn" type="text" maxlength="20" autocomplete="off" autocapitalize="words" aria-label="Tu apodo" value="' + pre + '">' +
      '<button class="btn" type="button" data-usonom>Listo</button>';
    $('#usoSheet').hidden = false; setTimeout(() => { const i = $('#usoNomIn'); if (i) { i.focus(); i.select(); } }, 50);
    $('#usoNomIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); usoNombreGuardar(); } });
  }
  function usoNombreGuardar(){
    USO.nom = usoNomLimpio(($('#usoNomIn') || {}).value) || 'Juanjo'; USO_NOM_PIDE = false; usoGuardarLS(); $('#usoSheet').hidden = true;
    usoNombrePoner(); usoPanel(); toast('Listo, ' + USO.nom);
  }
  // Donde el socio de prueba tiene nombre: el saludo, Tu cuenta, Social ("vos"), la inicial y la insignia
  function usoNombrePoner(){
    if (!USO.on) return; const n = socNom(), otro = n !== 'Juanjo';
    try { const t = $('#inicio .title'); if (t) t.textContent = 'Hola, ' + n; } catch (_) {}
    try { const c = $('#cuNom'); if (c) c.textContent = socNomC(); const m = $('#cuMail'); if (m) m.textContent = socMail() + '@correo.ejemplo'; const p = $('#perfNom'); if (p) p.textContent = otro ? n + ' · Sarmiento' : 'Juanjo, 51 · Sarmiento'; } catch (_) {}
    try { if (typeof SH_PER === 'object' && SH_PER.Juanjo) SH_PER.Juanjo[0] = socIni(); } catch (_) {}
    try { if (otro) { const i = AV_ORD.indexOf('jj'); if (i >= 0) AV_ORD.splice(i, 1); if (AV_K === 'jj') { CTA_AV = 'ini'; } } cuentaRender(); } catch (_) {}
  }
  // Al abrir: con el modo encendido, lo guardado se aplica sobre el escenario de Juanjo (bloque 995)
  if (USO.on) { usoAplicar(); if (USO_ENTRA) { USO_MSG = usoRecibir(USO_ENTRA); toast(USO_MSG); } }
  usoNombrePoner();
  if (USO.on && !USO.nom) setTimeout(usoNombrePedir, 400);
  usoPanel();

//#bloque 997
  // ===== T-R v179 · El registro crudo (ítems 12 y 13 de "La letra de hoy"; decisiones.md 11/12) =====
  // USO.log: una lista que SOLO SE AGREGA y nunca se corrige. Cada renglón: { t: hora exacta (ms), e: qué pasó, ...datos }.
  // Es lo que pasó, no lo que dice el resumen: si el resumen falla, el dato sigue acá, y de acá se rehacen minutos, series y descansos.
  // No guarda nada de lo que escribe el socio (ni de un campo de texto ni de la bitácora). Qué medir se decide después (DIS · Medición del beta).
  // Se engancha envolviendo las funciones de la sesión (como lo hace el resto de este archivo): entrenar.js, comun.js e inicio.js no se tocan.
  // Con Uso real apagado no hace nada. Todo gancho va con try/catch: el registro nunca rompe la app.
  function usoLog(e, d, t){
    if (!USO.on) return;
    try { const r = { t:t || Date.now(), e:e }; if (d) Object.keys(d).forEach(k => { if (d[k] !== undefined) r[k] = d[k]; });
      (USO.log = USO.log || []).push(r); usoGuardarLS(); } catch (_) {}
  }
  function usoLogTxt(){
    const L = USO.log || [], kb = Math.round(JSON.stringify(L).length / 1024), d = L.length ? usoDM(usoYmd(new Date(L[0].t))) : '';
    return 'Registro crudo (USO.log): ' + L.length + (L.length === 1 ? ' renglón' : ' renglones') + (d ? ', desde el ' + d : '') + ', ' + kb + ' KB en este teléfono.' +
      (USO_LS_ERR ? ' <b>El teléfono no pudo guardar más: copiá todo y borrá.</b>' : (kb > 1500 ? ' Se está llenando: copiá todo y borrá.' : ''));
  }
  // "Copiar todo lo de la prueba": lo guardado (sin el registro) y el registro aparte, un renglón por línea (un chat no se traga 800 renglones con sangría)
  function usoTodo(){
    const U = Object.assign({}, USO), L = U.log || []; delete U.log;
    const cab = JSON.stringify({ copiado:usoHoy() + 'T' + ahora().toTimeString().slice(0, 5), uso:U, bitacora:usoBitacora() }, null, 1);
    return cab.slice(0, cab.lastIndexOf('}')).replace(/\s+$/, '') + ',\n "log": [\n' + L.map(r => '  ' + JSON.stringify(r)).join(',\n') + '\n ]\n}';
  }
  const usoTxt = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  // Lo que la persona tenía en la barra de la serie (la que está por hacer): ejercicio, serie, peso y repeticiones. Igual que lo que anota Listo (hechoAnotar).
  function usoBarra(){
    try { const S = SALA; if (!S || S.cerrada || MOM !== 'sesion') return null;
      const i = curF(); if (i < 0) return null; const F = S.F[i], f = fx(i), j = F.sets.indexOf(false); if (j < 0) return null;
      return { F:F, j:j, ej:f.n, kg:kgInd(F, j) || (F.pideKg ? kgVengo(F) : null), reps:F.ind0 ? F.reps[j] : repsInd(f, F, j) };
    } catch (_) { return null; }
  }
  // ---- Cada toque en un control, con su nombre (id y data-*; el texto del botón) y lo que había en pantalla. Nunca el valor de un campo de texto ----
  const USO_CTL = 'button,a,input,select,textarea,summary,label,[role="button"],[role="tab"],[role="switch"],[role="checkbox"],[role="radio"],[data-go],[data-cj],[data-bar],.opt,.chk,.day,.hday,.choice,.sede,.hrw,.sheet,#caja';
  function usoTap(el){
    if (!el || !el.closest) return null;
    const c = el.closest(USO_CTL); if (!c) return null;
    if ((c.classList.contains('sheet') || c.id === 'caja') && el !== c) return null;   // el fondo de una hoja o de la barra cuenta; un toque en blanco adentro, no
    const d = []; Array.prototype.forEach.call(c.attributes, a => { if (a.name.indexOf('data-') === 0 && a.value.length <= 40) d.push(a.name.slice(5) + (a.value ? '=' + a.value : '')); });
    const o = { c:(c.id ? '#' + c.id : '') + (c.id && d.length ? ' ' : '') + d.join(' ') }, campo = /^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName);
    if (campo) { if (!o.c) o.c = c.tagName.toLowerCase() + ':' + (usoTxt(c.getAttribute('aria-label')) || c.type || ''); }
    else if (!c.classList.contains('sheet') && c.id !== 'caja') { const x = usoTxt(c.getAttribute('aria-label') || c.innerText || c.textContent); if (x) o.x = x; if (!o.c) o.c = c.tagName.toLowerCase(); }
    else if (!o.c) o.c = c.id ? '' : '.sheet';
    o.p = curScr; o.m = MOM; const b = usoBarra(); if (b) o.s = { ej:b.ej, j:b.j + 1, kg:b.kg, reps:b.reps };
    if (c.closest('#demoSheet,#demoFab')) o.demo = 1;
    return o;
  }
  // ---- Lo que cambia sin que nadie lo diga: se compara el estado de la sesión antes y después de cada toque, de cada tick del descanso y una vez por segundo ----
  var USO_SNAP = null, USO_RN = 0, USO_OCULTA = 0; const USO_UID = new WeakMap(); let usoN = 0;
  const usoId = F => { let u = USO_UID.get(F); if (!u) USO_UID.set(F, u = ++usoN); return u; };
  const usoPasoN = st => { try { return st === 'act' ? 'Activación' : st === 'car' ? 'Cardio' : st && st[0] === 'f' ? fx(+st.slice(1)).n : st || null; } catch (_) { return st || null; } };
  function usoSnap(){
    const S = SALA, o = { ses:false, rest:false, rFin:0, rPausa:false, pausa:false, paso:null, pasoN:null, bar:null, hechos:{}, rn:USO_RN };
    try { if (S && !S.cerrada) { o.ses = true; o.rest = S.rest > 0; o.rFin = S.rFin || 0; o.rPausa = !!S.rPausa; o.pausa = !!S.pausa; o.paso = steps()[S.step] || null; o.pasoN = usoPasoN(o.paso);
      const b = usoBarra(); if (b) o.bar = { u:usoId(b.F), j:b.j, ej:b.ej, kg:b.kg, reps:b.reps };
      S.F.forEach((F, i) => (F.hecho || []).forEach((h, j) => { if (h) o.hechos[usoId(F) + '#' + j] = { ej:fx(i).n, j:j + 1, kg:h.kg, reps:h.reps }; })); } } catch (_) {}
    return o;
  }
  function usoDiff(){
    if (!USO.on) return;
    try { const A = USO_SNAP, B = usoSnap(); USO_SNAP = B; if (!A || !A.ses || !B.ses) return;
      if (A.rest && (!B.rest || B.rn !== A.rn)) usoLog('descanso_fin', { por:!A.rPausa && Date.now() >= A.rFin - 400 ? 'tiempo' : 'toque', prevista:A.rFin, n:A.rn });
      if (!A.pausa && B.pausa) usoLog('sesion_pausa', { p:curScr }); if (A.pausa && !B.pausa) usoLog('sesion_sigue', { p:curScr });
      if (B.rest && B.rn === A.rn) { if (!A.rPausa && B.rPausa) usoLog('descanso_pausa', { quedan:SALA.rest }); if (A.rPausa && !B.rPausa) usoLog('descanso_sigue', { quedan:SALA.rest }); }
      if (A.paso !== B.paso) usoLog('paso', { de:A.pasoN, a:B.pasoN });
      const a = A.bar, b = B.bar;
      if (a && b && a.u === b.u && a.j === b.j) { if (a.kg !== b.kg) usoLog('cambio_peso', { ej:b.ej, j:b.j + 1, de:a.kg, a:b.kg }); if (a.reps !== b.reps) usoLog('cambio_reps', { ej:b.ej, j:b.j + 1, de:a.reps, a:b.reps }); }
      Object.keys(B.hechos).forEach(k => { const x = A.hechos[k], y = B.hechos[k]; if (x && (x.kg !== y.kg || x.reps !== y.reps)) usoLog('serie_corregida', { ej:y.ej, j:y.j, kg:[x.kg, y.kg], reps:[x.reps, y.reps] }); });
      Object.keys(A.hechos).forEach(k => { if (!B.hechos[k]) usoLog('serie_desmarcada', { ej:A.hechos[k].ej, j:A.hechos[k].j }); });
    } catch (_) {}
  }
  // ---- Los ganchos de la sesión ----
  const hecho1 = hechoAnotar, restNuevo1 = restNuevo, restAjuste1 = restAjuste, restTick1 = restTick, salaStart1 = salaStart, salaCerrar1 = salaCerrar, go1 = go;
  hechoAnotar = function(i, j, origen){
    const r = hecho1.apply(this, arguments);
    if (USO.on) try { const F = SALA.F[i], f = fx(i), h = F.hecho[j]; usoLog('listo', { ej:f.n, k:f.k, j:j + 1, de:F.sets.length, kg:h.kg, reps:h.reps, seg:h.seg, origen:h.origen, hora:h.hora, ind:h.ind }, h.hora); } catch (_) {}
    return r; };
  restNuevo = function(seg){
    const r = restNuevo1.apply(this, arguments);
    if (USO.on) try { USO_RN++; usoLog('descanso_inicio', { seg:seg, fin:SALA.rFin, n:USO_RN }); } catch (_) {}
    return r; };
  restAjuste = function(d){
    const S = SALA, activo = !!S && S.rest > 0, r = restAjuste1.apply(this, arguments);
    if (USO.on && activo) try { usoLog('descanso_ajuste', { d:d, quedan:SALA.rest, fin:SALA.rFin }); } catch (_) {}
    return r; };
  restTick = function(){ const r = restTick1.apply(this, arguments); if (USO.on) usoDiff(); return r; };
  salaStart = function(){
    const r = salaStart1.apply(this, arguments);
    if (USO.on) try { const S = SALA, R = rutinas[actual], d = R && R.dias[R.next]; if (S) { usoLog('sesion_inicio', { dia:d ? d.n : null, ej:S.F.length, act:S.P.act.on !== false, car:S.P.car.on !== false, ini:S.tIni }, S.tIni); USO_SNAP = usoSnap(); } } catch (_) {}
    return r; };
  salaCerrar = function(){
    const S = SALA; usoDiff();
    const r = salaCerrar1.apply(this, arguments);
    if (USO.on && S) try { usoLog('sesion_fin', { ini:S.tIni, fin:S.tFin, min:typeof PROG_MIN === 'number' ? PROG_MIN : null, pausa_ms:S.pzTot || 0, series:S.F.reduce((a, F) => a + (F.hecho || []).filter(Boolean).length, 0), act:!!S.actDone, car:S.carReal || 0, afuera:!!S.carAfuera }); USO_SNAP = usoSnap(); } catch (_) {}
    return r; };
  // T-R v183: cada salto de orden, con el lugar que le dio el profe, el lugar nuevo y qué ejercicio deja (Hacer ahora)
  const adel1 = salaAdelante;
  salaAdelante = function(x, por){
    const S = SALA, ej = S && S.P.fue[x] ? (S.F[x].swap ? S.F[x].swap.n : S.P.fue[x].n) : null, pos = S && S.F[x] ? S.F[x].pos : null, c0 = por === 'ahora' && S ? curF() : -1, deja = c0 >= 0 ? fx(c0).n : undefined;
    const r = adel1.apply(this, arguments);
    if (USO.on && r >= 0) usoLog(por === 'empezar' ? 'empezar_por' : 'hacer_ahora', { ej:ej, pos:pos, lugar:r + 1, deja:deja });
    return r; };
  // ---- Ítem 13: toda la app. Pantallas, hojas, toques y la app que se abre, se oculta, vuelve y se cierra ----
  go = function(id){
    const ant = curScr, r = go1.apply(this, arguments);
    if (USO.on) usoLog('pantalla', { id:curScr, de:ant, m:MOM });
    return r; };
  document.addEventListener('click', e => { if (!USO.on) return; try { const o = usoTap(e.target); if (o) usoLog('toque', o); } catch (_) {} setTimeout(usoDiff, 0); }, true);
  new MutationObserver(ms => { if (!USO.on) return;
    ms.forEach(m => { try { const el = m.target; if (!el.classList || !(el.classList.contains('sheet') || /(Sheet|Overlay)$/.test(el.id))) return;
      const estaba = m.oldValue === null, esta = !el.hidden; if (estaba === esta) return;
      usoLog('hoja', { id:el.id || '.sheet', abre:esta, h:esta ? usoTxt((el.querySelector('.h2,h2,h3') || {}).textContent) || undefined : undefined, p:curScr }); } catch (_) {} });
  }).observe(document.body, { subtree:true, attributes:true, attributeFilter:['hidden'], attributeOldValue:true });
  document.addEventListener('visibilitychange', () => { if (!USO.on) return;
    if (document.hidden) { USO_OCULTA = Date.now(); usoLog('app_oculta', { p:curScr, m:MOM }); }
    else { usoLog('app_vuelve', { p:curScr, m:MOM, fuera_ms:USO_OCULTA ? Date.now() - USO_OCULTA : undefined }); setTimeout(usoDiff, 0); } });
  addEventListener('pagehide', () => usoLog('app_cierra', { p:curScr, m:MOM }));
  setInterval(usoDiff, 1000);
  USO_SNAP = usoSnap();
  usoLog('app_abre', { v:window.VK_V, p:curScr, m:MOM, ses:(USO.ses || []).length });
//#bloque 998
  // ===== T-R v185 · "La prueba de Papu" (auditorias/2026-12-12-recorrido-de-papu.md) =====
  // C1 · La sesión en curso se guarda en este teléfono en cada toque (una clave aparte, chica: vivapp.uso.ses) y vuelve al abrir, donde estaba.
  // cargar.js lee la misma clave: con una sesión en curso no recarga por versión nueva; la actualización espera al cierre.
  // Andamio de Uso real: en el producto la sesión en curso vive en la base de Vivapp (para-gestion.md, supuesto). En la demo no se guarda.
  var USO_SES_LS = 'vivapp.uso.ses', USO_SES_MAX = 3 * 3600e3;   // "si la dejás abierta, se cierra sola a las 3 horas" (Más, en la sesión)
  function usoSesLeer(){ try { return JSON.parse(localStorage.getItem(USO_SES_LS)); } catch (_) { return null; } }
  function usoSesBorrar(){ try { localStorage.removeItem(USO_SES_LS); } catch (_) {} }
  function usoSesGuardar(){
    if (!USO.on) return;
    try { const S = SALA;
      if (!S || S.cerrada || MOM !== 'sesion') { if (localStorage.getItem(USO_SES_LS) && !S) usoSesBorrar(); return; }
      const R = rutinas[actual];
      localStorage.setItem(USO_SES_LS, JSON.stringify({ v:1, t:Date.now(), fecha:usoHoy(), rut:USO.rut ? USO.rut.id : null, actual:actual, dia:R ? R.next : 0, cuida:CUIDA, peor:!!PEOR, corto:!!CORTO, seg:SEG, s:S }));
    } catch (_) {}
  }
  const usoHHMM = t => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function usoSesVolver(){
    const c = usoSesLeer(); if (!c) return;
    if (!USO.on || !c.s || c.fecha !== usoHoy() || (c.rut && (!USO.rut || USO.rut.id !== c.rut)) || !rutinas[c.actual]) { usoLog('sesion_descartada', { ini:c.s && c.s.tIni, por:c.fecha !== usoHoy() ? 'otro_dia' : 'otra_rutina' }); usoSesBorrar(); return; }
    try {
      actual = c.actual; rutinas[actual].next = Math.min(c.dia || 0, rutinas[actual].dias.length - 1); CUIDA = c.cuida || null; PEOR = !!c.peor; CORTO = !!c.corto; if (c.seg) SEG = c.seg;
      const S = SALA = c.s; S.cronoOn = false; S.sGo = null; S.sReal = null; S.lock = null; S.cerrada = false;
      if (S.rest > 0 && !S.rPausa) { restFalta(); if (S.rest > 0) restT = setInterval(restTick, 500); else { S.rest = 0; volverAlGrupo(); } }
      MOM = 'sesion'; syncMomPick(); try { wlPedir(); } catch (_) {}
      usoPintar(); try { renderRoutines(); } catch (_) {}
      const vieja = Date.now() - (c.t || 0) > USO_SES_MAX;
      usoLog('sesion_retoma', { ini:S.tIni, guardada:c.t, series:S.F.reduce((a, F) => a + (F.hecho || []).filter(Boolean).length, 0), vieja:vieja || undefined });
      if (vieja) { salaCerrar(); toast('Tu sesión de las ' + usoHHMM(S.tIni) + ' se cerró sola, con lo que marcaste'); return; }
      try { go('hoy'); } catch (_) {}
      renderSala(); cajaAbrir(); renderEntHoy();
      toast('Seguís tu sesión de las ' + usoHHMM(S.tIni) + ', con todo lo anotado');
    } catch (e) { SALA = null; MOM = 'antes'; usoSesBorrar(); usoLog('sesion_descartada', { por:'error', err:String(e).slice(0, 80) }); }
  }
  { const salaStart2 = salaStart, salaCerrar2 = salaCerrar, hecho2 = hechoAnotar;
    salaStart = function(){ const r = salaStart2.apply(this, arguments); usoSesGuardar(); return r; };
    salaCerrar = function(){ const r = salaCerrar2.apply(this, arguments); usoSesBorrar(); usoCierreProfe(); return r; };
    hechoAnotar = function(){ const r = hecho2.apply(this, arguments); usoSesGuardar(); return r; }; }
  document.addEventListener('click', () => { if (USO.on) setTimeout(usoSesGuardar, 0); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) usoSesGuardar(); });
  addEventListener('pagehide', usoSesGuardar);
  setInterval(() => { if (USO.on && SALA && MOM === 'sesion') usoSesGuardar(); }, 10000);
  // C3 · "Copiar para el profe" en el cierre de la sesión (además del panel). Copia el mismo enlace que el panel.
  function usoCierreProfe(){
    if (!USO.on) return; const cb = $('#cierreBody'); if (!cb || cb.querySelector('[data-usoci]')) return;
    const d = document.createElement('div'); d.className = 'card ciq';
    d.innerHTML = '<span style="font-weight:700">Para ' + (rutEstado().profe || 'tu profe') + '</span><span class="small muted">Copiá tu sesión y pegala en la app del profe. Nada sale del teléfono si no lo pegás.</span><button class="btn sm" type="button" data-usoci>Copiar para el profe</button>';
    const nx = cb.querySelector('.cinext'); cb.insertBefore(d, nx || null);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-usoci]'); if (!b || !USO.on) return; usoCopiar(usoBase() + 'profes/#vivapp=' + usoEnc(usoParaProfe()), b, 'Copiado: pegalo en la app del profe'); });
  // C3 · Pegar el enlace de la rutina en la pestaña donde la app ya está abierta solo cambia el "#": se recarga para que lo tome, como una pestaña nueva
  addEventListener('hashchange', () => { if (/vivapp=/.test(location.hash || '')) { usoSesGuardar(); location.reload(); } });
  // C3 · El apodo que trae el enlace: si este teléfono todavía no recibió una rutina, la primera pregunta viene con el apodo del enlace
  if (USO.on && USO_ENTRA && USO_ENTRA.nom && USO.nom === 'Juanjo' && usoNomLimpio(USO_ENTRA.nom) !== 'Juanjo' && (USO.ses || []).length === 0) { USO.nom = ''; usoGuardarLS(); setTimeout(usoNombrePedir, 400); }
  usoSesVolver();
//#bloque 999
  // ===== T-R v186 · "La prueba de Papu", ítems 5 a 10 (auditorias/2026-12-12-recorrido-de-papu.md; decisiones.md 12/12, las cuatro de la auditoría) =====
  // M3 (decisión 1): con la rutina recibida, el socio ve solo lo que escribió el profe: minutos, sin la lista fija de activación ni una intensidad que nadie puso.
  // La duración y el nombre del día, los que firmó el profe (viajan en el enlace: d.min y d.n).
  const salaPlan2 = salaPlan;
  salaPlan = function(){
    const P = salaPlan2(), R = USO_RUT; if (!R || actual !== 'profe') return P;
    const d = R.dias[rutinas.profe.next]; if (!d) return P;
    if (P.act.on !== false) P.act = Object.assign({}, P.act, { items:[] });
    if (P.car.on !== false) P.car = Object.assign({}, P.car, { int:false });
    if (d.min > 0 && !CORTO && !CUIDA) P.minFirma = d.min;
    return P;
  };
  const zonasDia0 = zonasDia;
  zonasDia = function(d){ try { if (USO_RUT && rutinas.profe && rutinas.profe.dias.indexOf(d) >= 0 && d.n) return [d.n]; } catch (_) {} return zonasDia0.apply(this, arguments); };
  // M2 (decisión 3): en Uso real el llamado no le llega a nadie: sin nombres de profes y con el aviso arriba. La demo queda igual.
  const USO_PF_AV = 'En esta prueba el llamado no le llega a nadie. Avisale a un profe en persona.';
  const pfHoja0 = pfHoja;
  pfHoja = function(){
    const r = pfHoja0.apply(this, arguments); if (!USO.on) return r;
    try { const s = $('#salaSheetIn'), t = s.querySelector('.h2');
      s.querySelectorAll('.caras, .pfsim').forEach(x => x.remove());
      Array.prototype.forEach.call(s.querySelectorAll('.small.muted'), x => { if (/Le llega a quienes/.test(x.textContent)) x.remove(); });
      Array.prototype.forEach.call(s.querySelectorAll('.pfemerg span'), x => { x.textContent = x.textContent.replace(' Les llega a los profes de la sala y a recepción.', ' Avisale a quien tengas cerca.'); });
      if (t && !s.querySelector('.usopf')) t.insertAdjacentHTML('afterend', '<p class="usopf" role="note">' + USO_PF_AV + '</p>'); } catch (_) {}
    return r;
  };
  // También donde la hoja de arranque y Hoy nombran a los profes de la sala
  const salaProfes0 = salaProfes;
  salaProfes = function(){ return USO.on ? [] : salaProfes0.apply(this, arguments); };
  // M5: "Estuve con" que trae el enlace se guarda con su fecha (antes se leía solo en la carga que abría el enlace)
  if (USO.on) {
    if (USO_ENTRA && Array.isArray(USO_ENTRA.estuvo)) { USO.estuvo = USO_ENTRA.estuvo.map(x => ({ por:String(x.por || ''), f:usoYmd(diaAtras(+x.da || 0)) })).filter(x => x.por); usoGuardarLS(); }
    ESTUVO = (USO.estuvo || []).map(x => ({ por:x.por, da:usoEntre(x.f, usoHoy()) })).filter(x => x.da >= 0);
    try { renderEntHoy(); } catch (_) {}
  }
  // M5: "Lo hice" del cardio de afuera, en la primera vista de Inicio (lo prometía el cierre y quedaba en una caja que no se ve)
  (() => { const hd = $('#inicio .inihead'); if (!hd) return; const c = document.createElement('div'); c.className = 'card ciq'; c.id = 'usoAfuera'; c.hidden = true;
    c.innerHTML = '<span style="font-weight:700">El cardio, afuera · por confirmar</span><div class="grid2" style="gap:8px"><button class="btn sm" type="button" data-afsi="1">Lo hice</button></div>';
    hd.insertAdjacentElement('afterend', c); c.addEventListener('click', e => { comoClick(e); usoAfueraPintar(); }); })();
  function usoAfueraPintar(){ const c = $('#usoAfuera'); if (!c) return; let p = false; try { p = USO.on && regTodas().some(s => s && s.partes && s.partes.car && s.partes.car.afuera === 'pend'); } catch (_) {} c.hidden = !p; }
  const renderComo1 = renderComo; renderComo = function(){ const r = renderComo1.apply(this, arguments); usoAfueraPintar(); return r; };
  usoAfueraPintar();
  // M8: en Uso real, "Demo" y "Anotar" no flotan sobre la app: van en Tu cuenta, en una caja "Esta prueba". En la sesión, "Anotar" sigue en Más.
  (() => { const st = document.createElement('style');
    st.textContent = '.app.usoon .demofab,.app.usoon .usoanot{display:none!important}.usopf{margin:0;padding:10px 12px;border-radius:12px;border:1px dashed var(--line2);line-height:1.4;font-weight:600}';
    document.head.appendChild(st);
    const pl = $('#plan .body'); if (!pl) return; const b = document.createElement('div'); b.id = 'usoCta'; b.hidden = !USO.on;
    b.innerHTML = '<span class="sect">Esta prueba</span><div class="card" style="gap:8px"><span class="small muted">Lo de la prueba queda en este teléfono.</span><button class="btn ghost" type="button" data-usocta="anotar">Anotar algo para la prueba</button><button class="btn ghost" type="button" data-usocta="demo">Herramientas de la prueba</button></div>';
    const h1 = pl.querySelector('h1'); (h1 ? h1 : pl.firstChild).insertAdjacentElement('afterend', b);
    b.addEventListener('click', e => { const x = e.target.closest('[data-usocta]'); if (!x) return; if (x.dataset.usocta === 'anotar') usoAnotarAbrir(); else $('#demoFab').click(); }); })();
  $('.app').classList.toggle('usoon', !!USO.on);
  const salaAhoraHtml0 = salaAhoraHtml;
  salaAhoraHtml = function(){ return USO.on ? '<div class="arrsala"><span class="small muted">' + USO_PF_AV + '</span></div>' : salaAhoraHtml0.apply(this, arguments); };
