/* Vivapp · Utilidades, fecha, Tu ritmo (modelo de forma), Tu semana, sesión registrada y el arranque final.
   Bloques de la función principal: cargar.js los une por número (//#bloque NNN), en orden.
   No borrar ni renumerar las marcas; código nuevo, dentro de un bloque o en uno nuevo con número intermedio. */
//#bloque 010
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  let modo = 'socio';
  const withNav = ['inicio','hoy','rutinas','progreso','muralScr','comoHist','beneficios','social','socialB','socialC','socialD','socialE','socialF','socialH','socialI'];
  let curScr = 'login', prevScr = 'login';

//#bloque 015
  // T16 · SISTEMA: quién es cada componente visual. Única lista; css/sistema.css estiliza solo las clases k-*.
  // Markup nuevo: usá la clase k-* directamente. Para sacar algo de la lista, cambiá su markup, no esta lista.
  var SISTEMA = {
    'k-caja': '.card,.tile,.promo,.choice,.gcard,.slide,.passcard,.list,.post,.pcard,.ben,.cup,.sede,.wk,.slot,.rest,.smaq',
    'k-btn': '.btn:not(.ghost):not(.light),.qrbtn,.passbar,.sendb,.dbtn,.salalisto',
    'k-btn2': '.btn.ghost,.btn.light,.salamic,.qchip',
    'k-barra': '.bar,.occ,.ocb,.salaprog .sp,.msbar',
    'k-seg': '.tabs,.seg,.prvistas',   // T16 v82: selector segmentado (pestañas y su tamaño chico)
    'k-columnas': '.chart',
    'k-barra-dato': '.eqb',
    'k-elige': '.opt,.chk,.clap,.npsg button,.varopt,.tabs button,.seg button,.prvistas button,.day,.hday,.choice,.sede'
  };
  function sistemaEstampar(){ Object.keys(SISTEMA).forEach(k => { $$(SISTEMA[k]).forEach(el => { if (!el.classList.contains(k)) el.classList.add(k); }); }); }
  sistemaEstampar();
  new MutationObserver(sistemaEstampar).observe(document.querySelector('.app'), { childList:true, subtree:true });

  function go(id){
    if (id === 'social' && typeof SOC_V !== 'undefined' && SOC_V !== 'A') id = SOC_V === 'G' ? 'socialF' : 'social' + SOC_V;   // T21 · Versiones Social (T26: la G usa la pantalla de la F)
    if (id !== curScr) { prevScr = curScr; curScr = id; }
    $$('.scr').forEach(s => s.hidden = s.id !== id);
    $('#nav').hidden = !withNav.includes(id);
    const ppuIds = ['ppuHome','ppuTrain'];
    $('#nav2').hidden = !ppuIds.includes(id);
    if (withNav.includes(id)) modo = 'socio'; if (ppuIds.includes(id)) modo = 'ppu';
    $$('#nav2 button').forEach(b => { if (b.dataset.go === id) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
    $$('#nav button').forEach(b => { if (b.dataset.go === (['progreso','clases','rutinas','ia','entrenando'].includes(id) ? 'hoy' : id === 'muralScr' || id === 'comoHist' ? 'inicio' : /^social[BCDHI]$/.test(id) ? 'social' : id)) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
    const body = $('#'+id+' .body'); if (body) body.scrollTop = 0;
    if (id === 'entrenando') startClock();
    if (id === 'inicio' && typeof semMarcarVisto === 'function') semMarcarVisto();
    if (typeof renderAcc === 'function' && typeof MOM !== 'undefined') { renderAcc(); avisosLater(); }
    $('.app').dataset.scr = id; if (typeof fitTit === 'function') requestAnimationFrame(fitTit); if (typeof deudaFranja === 'function') deudaFranja(); if (id === 'hoy' && typeof renderEntHoy === 'function') renderEntHoy(); if (id === 'progreso') renderProg(); if (id === 'social' && typeof muralRender === 'function') muralRender(); if (id === 'socialB' && typeof sbRender === 'function') sbRender(); if (id === 'socialC' && typeof scRender === 'function') scRender(); if (id === 'socialD' && typeof sdRender === 'function') sdRender(); if (id === 'socialE' && typeof seRender === 'function') seRender(); if (id === 'socialF' && typeof sfRender === 'function') sfRender(); if (id === 'socialI' && typeof siRender === 'function') siRender();
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
    const t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast);
  });
  $('#qrClose').addEventListener('click', () => $('#qrOverlay').hidden = true);

  // T18 · Avisos (archivo/entrenar-estado § 7.6, decidido 12/11): copiar el comportamiento del teléfono, no su aspecto.
  // Uno por vez, nunca apilados: el que llega reemplaza al que ya tuvo 1,5 s a la vista; si no, espera (solo el último).
  // Duran lo que tarda en leerse (1 s + 18 caracteres por segundo, entre 2,5 y 6 s); un toque lo descarta.
  let tt, tq = [], tVer = 0;
  function toast(msg){ const el = $('#toast'); if (!el) return; if (!el.hidden && el.textContent === msg) return;
    if (!el.hidden && Date.now() - tVer < 1500) { tq = [msg]; clearTimeout(tt); tt = setTimeout(toastFin, 1500 - (Date.now() - tVer)); return; } toastVer(msg); }
  function toastVer(msg){ const el = $('#toast'); tVer = Date.now(); el.textContent = msg; el.hidden = false; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    clearTimeout(tt); tt = setTimeout(toastFin, Math.round(Math.max(2500, Math.min(6000, 1000 + msg.length * 1000 / 18)))); }
  function toastFin(){ const el = $('#toast'); clearTimeout(tt); el.hidden = true; const n = tq.shift(); if (n) tt = setTimeout(() => toastVer(n), 200); }
  $('#toast').addEventListener('click', toastFin);

  // ===== Calendario de la demo: la FECHA se fija acá y todo lo demás se deriva (la hora es la real del teléfono) =====
  // Miércoles 18/11/2026: tercera semana del mes, dos semanas cumplidas cerradas (Tu mes 2 de 3) y Mes cumplido todavía alcanzable.
  function ahora(){ const r = new Date(); return new Date(2026, 10, 18, r.getHours(), r.getMinutes(), r.getSeconds(), r.getMilliseconds()); }
  function diaAtras(n){ const d = ahora(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
  function dmLbl(d){ return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); }
  function mesTxt(i){ return ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][((i % 12) + 12) % 12]; }
  function diasDesde(lbl){ const p = lbl.split('/').map(Number), h = ahora(); h.setHours(12, 0, 0, 0); const d = new Date(h.getFullYear(), p[1] - 1, p[0], 12); if (d > h) d.setFullYear(d.getFullYear() - 1); return Math.round((h - d) / 864e5); }

  // Fecha de la demo
  try {
    const d = ahora();
    const s = d.toLocaleDateString('es-AR', { weekday:'long', day:'numeric', month:'long' });
    $('#hoyFecha').textContent = s.charAt(0).toUpperCase() + s.slice(1);
  } catch(_){}
  // Versión de la maqueta al lado de la fecha: referencia para el diseño (Juanjo, 2/12). No va al producto: el socio no la ve.
  try { if (window.VK_V) $('#hoyFecha').insertAdjacentHTML('beforeend', '<span class="maqver" aria-hidden="true" style="opacity:.6"> · v' + window.VK_V + '</span>'); } catch(_){}

//#bloque 230
  // ===== Tu forma · fuente: ingresos por molinete (entries de EVO) + base propia =====
  // T11 · Tu ritmo asimétrico (registro 13/11; auditorias/2026-11-13-tu-ritmo.md; referencia tools/simular_ritmo.py):
  // el número persigue "tus últimos 7 días contra tu meta"; sube con constante de 4 días y baja con 42. Sin modelo de fatiga aparte.
  const cargaHist = [9800, 11200, 10400, 11900, 7600];
  // Meta personal: con plan limitado, la de su plan; con plan libre, la elige el socio (2 a 5). Juanjo eligió 4.
  let META_SEM = 4; const TAU_SUBE = 4, TAU_BAJA = 42, TAU_F = TAU_BAJA, PLAN_TOPE = null;
  var META_PROX = null; // T11 · el cambio de meta rige desde el lunes siguiente: la semana en curso cierra con la meta con la que empezó
  // Variantes de nombre (decisión 45): el número y el modelo son los mismos; cambian nombre, zonas y textos.
  const ZC = ['var(--z1)', 'var(--z2)', 'var(--z3)', 'var(--z4)'];
  const VARS = {
    P:{ nom:'Tus pilas VIVA', tu:'tus pilas', pl:true, z:[[0,'Pila baja'],[30,'Con pila'],[60,'Pila cargada'],[85,'A full']], col:[0,1,2,3],
        sub:'Se cargan cada vez que venís', subeT:'Se cargan cada día que venís', bajaT:'Se gastan de a poco si dejás de venir', bajaD:'Suben rápido cuando venís y se gastan despacio: una semana sin venir se nota poco; un mes, sí.',
        paso2:'Cargá pila', baja:'bajaron', noMide:'No miden tu cuerpo ni cuánto levantás: miden cuán seguido venís. Tu cuerpo lo mide el Índice FIT, con tu medición InBody, que es voluntaria.' },
    R:{ nom:'Tu ritmo VIVA', tu:'tu ritmo', z:[[0,'Tranqui'],[30,'Parejo'],[60,'Firme'],[85,'Imparable']], col:[0,1,2,3],
        sub:'Sube cada vez que venís', subeT:'Sube cada día que venís', bajaT:'Baja de a poco si dejás de venir', bajaD:'Sube rápido cuando venís y baja despacio cuando faltás: una semana sin venir se nota poco; un mes, sí.',
        paso2:'Agarrá ritmo', baja:'bajó', noMide:'No mide tu cuerpo ni cuánto levantás: mide cuán seguido venís. Tu cuerpo lo mide el Índice FIT, con tu medición InBody, que es voluntaria.' }
  };
  VARS.F = Object.assign({}, VARS.R, { z:[[0,'Tranqui'],[30,'Parejo'],[60,'Firme'],[85,'VIVA Flow']], flow:true });
  // Los nombres de la métrica y de los tramos son configuración por gimnasio (white-label): se cambian acá sin tocar el diseño.
  const vb = (sing, plur) => V().pl ? plur : sing;
  let VAR = 'F'; const V = () => VARS[VAR], Cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const zonas = () => V().z.map((x, i) => [x[0], x[1], ZC[V().col[i]]]);
  // Posición visual (0 a 100): los cuatro tramos ocupan el mismo largo y, dentro de cada uno, la posición es proporcional al número
  const posV = v => { const zs = zonas(), n = zs.length; let i = 0; zs.forEach((q, k) => { if (v >= q[0]) i = k; }); const a = zs[i][0], b = i < n - 1 ? zs[i + 1][0] : 100; return (i + Math.max(0, Math.min(1, (v - a) / (b - a)))) * 100 / n; };
  const REFv = () => META_SEM / 7;
  const cerrado = new Map([[37, 'Feriado']]); // días atrás con la sede cerrada (calendario de la base propia): la forma se congela
  const todayWd = ahora().getDay();
  const entrenoDia = new Set(); // días atrás con ingreso (simulado como si viniera de entries)
  for (let d = 182; d >= 1; d--) {   // T41: 26 semanas, las que miran las letras
    const wd = ((todayWd - d) % 7 + 7) % 7;
    if (d >= 45 && d <= 56) continue; // 12 días de vacaciones: la forma cae y se ve
    if ([1, 3, 5].includes(wd) || (wd === 6 && d < 21)) entrenoDia.add(d);
  }
  cerrado.forEach((v, d) => entrenoDia.delete(d));
  { const o = (todayWd + 6) % 7; let t = 0; for (let d = o + 1; d <= o + 28; d++) if (entrenoDia.has(d)) t++; META_SEM = Math.min(META_SEM, Math.round(t / 4) + 1); } // T12: la meta simulada no supera lo que viene haciendo + 1
  let hoyEntreno = false, fFmt = 'aguja';
  function ritmoCorre(Ls, frs){ // v de 0 a 1 por día; los días congelados (feriado, pausa) no lo mueven
    let v = 0; const o = [];
    for (let i = 0; i < Ls.length; i++) {
      if (!frs[i]) { let n = 0; for (let j = Math.max(0, i - 6); j <= i; j++) n += Ls[j]; const r = Math.min(1, n / META_SEM); v += (r - v) / (r > v ? TAU_SUBE : TAU_BAJA); }
      o.push(v);
    }
    return o;
  }
  const patMeta = n => Array.from({ length:n }, (_, i) => Math.floor((i + 1) * META_SEM / 7) > Math.floor(i * META_SEM / 7) ? 1 : 0); // venir a la meta, repartido en la semana
  function serie(){
    const Ls = [], frs = [], ds = [];
    for (let d = 120; d >= 0; d--) { ds.push(d); Ls.push(d === 0 ? (hoyEntreno ? 1 : 0) : (entrenoDia.has(d) ? 1 : 0)); frs.push(cerrado.has(d)); }
    const vs = ritmoCorre(Ls, frs);
    return ds.map((d, i) => ({ d:d, ctl:vs[i], L:Ls[i], fr:frs[i], f:Math.min(100, Math.round(vs[i] * 100)) }));
  }
  // T-R v107 · VIVA Flow exige 4 semanas seguidas (28 días) con el número en 85 o más (registro 13/11): el número puede pasar 85 antes y el tramo sigue en Firme.
  // tv(v) es el número que decide el tramo; el que se muestra sigue siendo v. En las otras variantes (pilas, ritmo) no rige: el tope es el número.
  const FLOW_DIAS = 28;
  const enFlow = s => { s = s || serie(); const u = V().z[V().z.length - 1][0]; return V().flow ? s.length >= FLOW_DIAS && s.slice(-FLOW_DIAS).every(x => x.f >= u) : s[s.length - 1].f >= u; };
  const tv = (v, s) => { const u = V().z[V().z.length - 1][0]; return v >= u && !enFlow(s) ? u - 1 : v; };
  const zona = (v, s) => { v = tv(v, s); let r = zonas()[0]; zonas().forEach(q => { if (v >= q[0]) r = q; }); return [r[1], r[2]]; };
  // Semanas para llegar a un valor viniendo a la meta, desde el estado actual
  const semA = u => { const s = serie(), L = s.map(x => x.L).concat(patMeta(400)), vs = ritmoCorre(L, s.map(x => x.fr).concat(patMeta(400).map(() => false))), fl = V().flow && u >= V().z[V().z.length - 1][0];
    let k = -1; for (let i = s.length; i < vs.length; i++) { if (fl ? i >= FLOW_DIAS - 1 && vs.slice(i - FLOW_DIAS + 1, i + 1).every(x => x * 100 >= u) : vs[i] * 100 >= u) { k = i - s.length; break; } }
    return Math.max(1, Math.ceil((k < 0 ? 400 : k + 1) / 7)); };
  // InBody simulado (solo variante B): siempre contra la primera medición del socio
  const IB = [{ f:'12/08', m:24.1, g:31.0 }, { f:'18/09', m:24.6, g:29.8 }, { f:'20/10', m:25.0, g:28.9 }];
  let fitPromoNo = false, fitPedido = false;
  // Tendencia del Índice FIT para la caja de Inicio (siempre contra la propia primera medición)
  function fitTrendTxt(){
    if (nIB === 1) return 'Tu punto de partida: ' + IB[0].f;
    const a = IB[0], u = IB[nIB - 1], f = n => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(1).replace('.', ',');
    return inbodyOk() ? '<b>▲</b> músculo ' + f(u.m - a.m) + ' kg<br><b>▼</b> grasa ' + f(u.g - a.g) + ' %' : 'Todavía sin un cambio claro';
  }
  let nIB = 3; const IBv = () => IB.slice(0, nIB);
  const inbodyOk = () => nIB > 1 && IBv()[nIB - 1].m > IB[0].m && IBv()[nIB - 1].g < IB[0].g;
  // Simulación de ausencia: la socia deja de venir 10 días (para ver el mensaje de caída)
  let ausente = false; const sacados = [];
  let alTope = false; const sumados = [];
  const vez = n => n === 1 ? '1 vez' : n + ' veces';
  // Forma el domingo si entrena n veces más (en los últimos días que quedan)
  function alDomingo(n){
    const s = serie().slice(0, -1), dias = ((7 - todayWd) % 7) + 1, Ls = s.map(x => x.L), frs = s.map(x => x.fr);
    for (let i = 0; i < dias; i++) { Ls.push((i === 0 && hoyEntreno) ? 1 : (dias - i <= n && !(i === 0 && hoyEntreno) ? 1 : 0)); frs.push(false); }
    const vs = ritmoCorre(Ls, frs); return Math.min(100, Math.round(vs[vs.length - 1] * 100));
  }
  function metaSemana(v){
    const dias = ((7 - todayWd) % 7) + 1, libres = dias - (hoyEntreno ? 1 : 0);
    // La meta pide como mucho el ritmo de su meta semanal (no empuja a entrenar todos los días)
    const nRitmo = Math.min(libres, Math.max(1, Math.round(dias * META_SEM / 7))), xD = alDomingo(nRitmo), m5 = Math.floor(xD / 5) * 5, meta = m5 > v ? m5 : Math.round(xD);
    if (meta > v) { let n = 0; while (n < libres && alDomingo(n) < meta) n++; return { meta:meta, n:n, sube:true }; }
    let n = 0; while (n < libres && alDomingo(n) < v) n++; return { meta:v, n:n, sube:false };
  }
  const goalTick = (cx, cy, r1, r2, v) => { const a = (v * 3.6 - 90) * Math.PI / 180; return '<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a)).toFixed(1) + '" stroke="var(--txt)" stroke-width="3" stroke-linecap="round"/>'; };
  // Firma del manual: la primera palabra en Archivo Black, el resto en Archivo Expanded Light
  function firma(t){ const i = t.indexOf(' '); return i < 0 ? '<b>' + t + '</b>' : '<b>' + t.slice(0, i) + '</b> <i>' + t.slice(i + 1) + '</i>'; }
  // T38 (51 y 52): se compara solo con una semana que tuvo entradas, y una baja no se marca (sin flecha, sin "−7").
  function semPrevHubo(){ const off = (todayWd + 6) % 7; for (let d = off + 1; d <= off + 7; d++) if (entrenoDia.has(d)) return true; return false; }
  function deltaTxt(dv){ return semPrevHubo() && dv >= 0 ? '<span class="fdelta" style="color:var(--dat)">' + (dv > 0 ? '▲ +' + dv + ' contra la semana pasada' : '= igual que la semana pasada') + '</span>' : ''; }
  const $n = s => $(s) || document.createElement('div');   // T38: lo que salió de Inicio no tiene que romper a quien lo nombra
  // T38 (59): sin ninguna entrada en las últimas 4 semanas (ni la de hoy) no hay ritmo que decir: ni tramo ni número ("Tranqui · 0 de 100" era un dato que no existe).
  function sinRitmo(){ if (hoyEntreno) return false; for (let d = 1; d <= 28; d++) if (entrenoDia.has(d)) return false; return true; }
  function renderForma(){
    semAlinear();   // T-R v193: la semana en curso, una fuente
    const SR = !LET_ON && sinRitmo();   // T41: con letras, el estado sin ritmo es la palabra apagada
    const s = serie(), v0 = s[s.length - 1].f, dv0 = v0 - s[s.length - 8].f, g = metaSemana(v0), zs = zonas(), nom = V().nom;
    let v = v0, dv = dv0, z = zona(v0, s), vt = tv(v0, s); const LT = LET_ON ? letEstado() : null; // T41 · En letras por defecto; con 0 letras, la palabra apagada
    if (SR) { v = 0; vt = 0; dv = 0; }
    if (LT) { v = vt = LT.v; z = [zs[LT.ci][1], zs[LT.ci][2]]; dv = 0; }
    const W0 = SR ? '' : LT ? letWord(LT) : z[0];
    $$('[data-mname]').forEach(e => e.innerHTML = firma(nom)); $$('#estPick [data-est]').forEach((b, i) => b.textContent = zonas()[i][1]); $$('[data-mtu]').forEach(e => e.textContent = V().tu); $$('[data-msub]').forEach(e => e.textContent = V().sub); $$('[data-msubaja]').forEach(e => e.textContent = Cap(V().tu.replace('tu', 'su')) + ' ' + V().baja); $('#altaLbl').textContent = nom + vb(' arranca hoy', ' arrancan hoy'); $('#altaZ').textContent = zonas()[0][1]; $('#onbPaso2').textContent = V().paso2;
    { const TD = INI_FORMA === 'todos'; if (TD) $$('#formaCard [data-msub]').forEach(e => e.textContent = 'Cada visita prende una letra.'); const fh = $('#formaHow'); if (fh) fh.textContent = TD ? 'Ver detalle ›' : 'Ver detalle'; }   // T46
    const delta = deltaTxt(dv);
    const delL = LT ? letLinea(LT) : null;   // T41 (R1): solo la letra nueva y de qué visita salió
    const aria = SR ? nom + ': todavía sin ritmo. Arranca con tu primera visita.' : LT ? nom + ': ' + (LT.n ? z[0] + ', ' + LT.lit + ' de ' + LET_T[LT.ci] + ' letras prendidas.' + (LT.nueva ? ' ' + letNueva(LT) + ' se prendió con tu visita de ayer.' : '') + (INI_NUM ? ' ' + letRegla(LT) : '') : 'todas las letras apagadas. Cada visita prende una.') : nom + ': ' + z[0] + ', ' + v + ' de 100. ' + (semPrevHubo() && dv > 0 ? 'Subió ' + dv + ' contra la semana pasada. ' : '') + V().sub + '.';
    const top = vt >= zs[zs.length - 1][0], tr = dv > 1 ? 'tup' : 'tflat', hc = 'fhito ' + tr + (top ? ' flow' : '');
    const num = LT || SR ? '' : '<span class="fnumsm">' + v + '<small> de 100</small></span>';
    const sub = SR ? '' : LT ? delL : '<strong style="color:var(--txt)">' + v + '</strong> de 100' + (delta ? ' · ' + delta : '');
    const big = () => '<div class="between" style="align-items:flex-end"><span class="' + hc + '" style="color:' + z[1] + '" role="img" aria-label="' + aria + '">' + W0 + '</span><span class="stack" style="gap:4px;align-items:flex-end;flex-shrink:0">' + num + (LT ? delL : delta) + '</span></div>';
    let h = '';
    if (fFmt === 'anillo') {
      const C = 2 * Math.PI * 52;
      h = '<div class="frow"><svg class="fring" viewBox="0 0 128 128" role="img" aria-label="' + aria + '"><circle cx="64" cy="64" r="52" class="fbg"/><circle cx="64" cy="64" r="52" class="farc" style="stroke:' + z[1] + ';stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - v / 100)).toFixed(1) + '"/>' + goalTick(64, 64, 42, 62, g.meta) + '<text x="64" y="74" text-anchor="middle" class="fnum" style="font-size:30px">' + v + '</text></svg>' +
        '<span class="stack" style="gap:6px"><span class="' + hc + '" style="color:' + z[1] + ';font-size:36px">' + W0 + '</span>' + (LT ? delL : delta + '<span class="small muted">' + v + ' de 100 · la marca es tu objetivo del domingo</span>') + '</span></div>';
    } else if (fFmt === 'barra') {
      let bg = [], lab = '';
      zs.forEach((q, i) => { const t = i < zs.length - 1 ? zs[i + 1][0] : 100; bg.push((i % 2 ? 'var(--line)' : 'var(--panel2)') + ' ' + q[0] + '% ' + t + '%'); lab += '<span style="width:' + (t - q[0]) + '%">' + q[1] + '</span>'; });
      h = big() + '<div class="fbar" aria-hidden="true" style="background:linear-gradient(90deg,' + bg.join(',') + ')"><i style="width:' + v + '%;background:' + z[1] + '"></i><b style="left:' + g.meta + '%"></b></div>' +
        '<div class="fbarl" aria-hidden="true">' + lab + '</div>';
    } else if (fFmt === 'aguja') {
      const P = (a, r) => [120 + r * Math.cos(Math.PI * (1 - a / 100)), 122 - r * Math.sin(Math.PI * (1 - a / 100))];
      const arcD = (a0, a1) => { const p0 = P(a0, 96), p1 = P(a1, 96); return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A96 96 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1); };
      let ci = 0; zs.forEach((q, k) => { if (vt >= q[0]) ci = k; }); if (SR || (LT && !LT.n)) ci = -1;   // T38: sin ritmo, ningún tramo prendido (T41: con letras, en 0)
      const last = zs.length - 1, Z = 100 / zs.length, gt = P(posV(g.meta), 113), gi = P(posV(g.meta), 104), pf0 = P(last * Z + 2.6, 96), pf1 = P(99.6, 96);
      let defs = '<defs><filter id="nfB1" filterUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="220"><feGaussianBlur stdDeviation="7"/></filter><filter id="nfB2" filterUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="220"><feGaussianBlur stdDeviation="2.2"/></filter>' +
        '<linearGradient id="nfFlow" gradientUnits="userSpaceOnUse" x1="' + pf0[0].toFixed(1) + '" y1="' + pf0[1].toFixed(1) + '" x2="' + pf1[0].toFixed(1) + '" y2="' + pf1[1].toFixed(1) + '"><stop offset="0" stop-color="var(--z1)"/><stop offset=".5" stop-color="var(--z2)"/><stop offset="1" stop-color="var(--z3)"/></linearGradient>';
      const arcR = (a0, a1, r) => { const p0 = P(a0, r), p1 = P(a1, r); return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1); };
      let labs = ''; zs.forEach((q, i) => { defs += '<path id="nfL' + i + '" d="' + arcR(i * Z, (i + 1) * Z, 117) + '" fill="none"/>';
        labs += '<text class="zl' + (i === ci ? ' cur' : i < ci ? ' on' : '') + '" aria-hidden="true"><textPath href="#nfL' + i + '" startOffset="50%" text-anchor="middle">' + q[1] + '</textPath></text>'; });
      defs = defs.replace('</defs>', '') + '<filter id="nfBolt" x="-40%" y="-20%" width="180%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="sb"/><feOffset in="sb" dy="2" result="so"/><feFlood flood-color="#000" flood-opacity=".5"/><feComposite in2="so" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="nfBG" filterUnits="userSpaceOnUse" x="-80" y="-160" width="160" height="210"><feGaussianBlur stdDeviation="8"/></filter><filter id="nfBG3" filterUnits="userSpaceOnUse" x="-90" y="-170" width="180" height="230"><feGaussianBlur stdDeviation="16"/></filter><filter id="nfBG2" filterUnits="userSpaceOnUse" x="-70" y="-150" width="140" height="190"><feGaussianBlur stdDeviation="2.5"/></filter><filter id="nfDesat" filterUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="220"><feColorMatrix type="saturate" values=".35"/></filter></defs>';
      let arcs = ''; zs.forEach((q, i) => {
        const st = i === ci ? 'on cur tz' : i < ci ? 'on' : 'off';
        const d = arcD(i * Z + (i ? 2.6 : 0.4), (i + 1) * Z - (i < last ? 2.6 : 0.4)), c = i === last ? 'url(#nfFlow)' : q[2];
        const P_ = (cls, extra) => '<path class="' + cls + '" d="' + d + '" stroke="' + c + '"' + (extra || '') + '/>';
        arcs += '<g class="tube ' + st + (i === last ? ' fl' : '') + '"' + (i === ci && tr === 'tdown' ? ' filter="url(#nfDesat)"' : '') + '>' + (st === 'off'
          ? P_('glass') + '<path class="glassHi" d="' + d + '"/>'
          : P_('halo', ' filter="url(#nfB1)"') + P_('halo2', ' filter="url(#nfB2)"') + P_('body') + '<path class="core" d="' + d + '"/>') + '</g>';
      });
      h = '<svg class="gauge ' + tr + (SR ? ' sr' : '') + '" viewBox="0 -10 240 142" role="img" aria-label="' + aria + '">' + defs + arcs + labs +
        (LT ? '' : '<line x1="' + gi[0].toFixed(1) + '" y1="' + gi[1].toFixed(1) + '" x2="' + gt[0].toFixed(1) + '" y2="' + gt[1].toFixed(1) + '" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round"/>') +
        '<g class="boltn" transform="translate(120 122) rotate(' + (posV(vt) * 1.8 - 90).toFixed(1) + ')"><g class="boltglow ' + tr + '" style="color:' + (ci === last ? 'var(--z3)' : z[1]) + '"><path d="M12.3 -14.5 L-12.3 1.1 L-8.3 -39.8 L-20.7 -33.3 L0.0 -112.0 L-0.6 -62.8 L11.6 -69.7 Z" fill="currentColor" filter="url(#nfBG3)"/><path d="M12.3 -14.5 L-12.3 1.1 L-8.3 -39.8 L-20.7 -33.3 L0.0 -112.0 L-0.6 -62.8 L11.6 -69.7 Z" fill="currentColor" filter="url(#nfBG)"/><path d="M12.3 -14.5 L-12.3 1.1 L-8.3 -39.8 L-20.7 -33.3 L0.0 -112.0 L-0.6 -62.8 L11.6 -69.7 Z" fill="currentColor" filter="url(#nfBG)"/><path d="M12.3 -14.5 L-12.3 1.1 L-8.3 -39.8 L-20.7 -33.3 L0.0 -112.0 L-0.6 -62.8 L11.6 -69.7 Z" fill="currentColor" filter="url(#nfBG2)" opacity=".8"/></g><path filter="url(#nfBolt)" d="M12.3 -14.5 L-12.3 1.1 L-8.3 -39.8 L-20.7 -33.3 L0.0 -112.0 L-0.6 -62.8 L11.6 -69.7 Z" fill="var(--txt)" stroke="var(--panel)" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/></g></svg>' +
        '<div class="stack" style="align-items:center;gap:6px;margin-top:' + (INI_FORMA === 'todos' && vt < 40 ? 6 : -2) + 'px;text-align:center"><span class="' + hc + '" style="color:' + z[1] + '">' + W0 + '</span><span class="small muted">' + sub + '</span></div>';
    } else if (fFmt === 'vumetro') {
      // Vúmetro: 20 segmentos de 5 puntos, agrupados por tramo; el rayo al final es la meta
      const N = 20, SW = 8.6, GP = 4.4, GG = 7, BX = 26, H0 = 14, HS = 40, last = zs.length - 1;
      const SPG = N / zs.length, grp = k => Math.floor(k / SPG), pv = posV(vt);
      const lit = k => pv >= k * 5 + 2.5, nLit = Array.from({ length: N }, (_, k) => k).filter(lit).length;
      let x = 4, segs = '', gx0 = null, gx1 = 0, xs = [];
      for (let k = 0; k < N; k++) { if (k && grp(k) !== grp(k - 1)) x += GG; xs.push(x); if (grp(k) === last) { if (gx0 === null) gx0 = x; gx1 = x + SW; } x += SW + GP; }
      const W = x - GP + 10 + BX;
      let defs = '<defs><filter id="nvB1" filterUnits="userSpaceOnUse" x="-30" y="-30" width="' + (W + 60) + '" height="130"><feGaussianBlur stdDeviation="5"/></filter><filter id="nvB2" filterUnits="userSpaceOnUse" x="-30" y="-30" width="' + (W + 60) + '" height="130"><feGaussianBlur stdDeviation="1.8"/></filter>' +
        '<linearGradient id="nvFlow" gradientUnits="userSpaceOnUse" x1="' + gx0.toFixed(1) + '" y1="0" x2="' + gx1.toFixed(1) + '" y2="0"><stop offset="0" stop-color="var(--z1)"/><stop offset=".5" stop-color="var(--z2)"/><stop offset="1" stop-color="var(--z3)"/></linearGradient><filter id="nvDesat" filterUnits="userSpaceOnUse" x="-30" y="-30" width="' + (W + 60) + '" height="130"><feColorMatrix type="saturate" values=".35"/></filter></defs>';
      for (let k = 0; k < N; k++) {
        const gi = grp(k), c = gi === last ? 'url(#nvFlow)' : zs[gi][2], cx = xs[k] + SW / 2, d = 'M' + cx.toFixed(1) + ' ' + (H0 + 4) + ' V' + (H0 + HS - 4);
        const tz = lit(k) && gi === grp(Math.max(0, nLit - 1)), st = lit(k) ? (k === nLit - 1 ? 'on cur' : 'on') + (tz ? ' tz' : '') : 'off';
        segs += '<g class="tube ' + st + (gi === last ? ' fl' : '') + '"' + (tz && tr === 'tdown' ? ' filter="url(#nvDesat)"' : '') + '>' + (st === 'off'
          ? '<path class="glass" d="' + d + '" stroke="' + c + '"/><path class="glassHi" d="' + d + '"/>'
          : '<path class="halo" d="' + d + '" stroke="' + c + '" filter="url(#nvB1)"/><path class="halo2" d="' + d + '" stroke="' + c + '" filter="url(#nvB2)"/><path class="body" d="' + d + '" stroke="' + c + '"/><path class="core" d="' + d + '"/>') + '</g>';
      }
      const mk = Math.min(N - 1, Math.max(0, Math.ceil((posV(g.meta) - 2.5) / 5))), mx = xs[mk] + SW / 2;
      const topOn = vt >= zs[last][0], bx = x - GP + 8;
      defs = defs.replace('</defs>', '<filter id="nvBolt" x="-80%" y="-40%" width="260%" height="180%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="gb1"/><feFlood class="nfGlowFlood" style="flood-color:var(--z3)" result="gc"/><feComposite in="gc" in2="gb1" operator="in" result="glow1"/><feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="gb2"/><feComposite in="gc" in2="gb2" operator="in" result="glow2"/><feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="sb"/><feOffset in="sb" dy="2" result="so"/><feFlood flood-color="#000" flood-opacity=".5"/><feComposite in2="so" operator="in" result="shadow"/><feMerge><feMergeNode in="glow1"/><feMergeNode in="glow2"/><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>');
      const bolt = '<g transform="translate(' + bx.toFixed(1) + ' ' + (H0 + 2) + ') scale(1.5)" class="' + (topOn ? 'vbolt on' : 'vbolt') + '"' + (topOn ? ' filter="url(#nvBolt)"' : '') + '><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z" fill="' + (topOn ? 'var(--z1)' : 'none') + '" stroke="' + (topOn ? 'none' : 'var(--muted)') + '" stroke-width="1.2" stroke-linejoin="round"/></g>';
      let vci = 0; zs.forEach((q, i) => { if (vt >= q[0]) vci = i; });
      let vl = ''; zs.forEach((q, i) => { const ks = xs.filter((_, k) => grp(k) === i); const cx = (ks[0] + ks[ks.length - 1] + SW) / 2;
        vl += '<text class="zl' + (i === vci ? ' cur' : i < vci ? ' on' : '') + '" x="' + cx.toFixed(1) + '" y="' + (H0 + HS + 26) + '" text-anchor="middle" aria-hidden="true">' + q[1] + '</text>'; });
      h = '<svg class="vumeter ' + tr + '" viewBox="0 0 ' + W.toFixed(0) + ' 84" role="img" aria-label="' + aria + '">' + defs + segs + bolt + vl +
        '<path d="M' + mx.toFixed(1) + ' ' + (H0 + HS + 5) + ' l-4 6 h8 z" fill="var(--muted)"/></svg>' +
        '<div class="stack" style="align-items:center;gap:6px;margin-top:6px;text-align:center"><span class="' + hc + '" style="color:' + z[1] + '">' + W0 + '</span><span class="small muted">' + sub + '</span></div>';
    } else if (fFmt === 'camino') {
      // Paradas equidistantes; el punto avanza dentro de cada tramo según el número
      const n = zs.length, pos = val => { let i = 0; zs.forEach((q, k) => { if (val >= q[0]) i = k; }); if (i === n - 1) return 100; const lo = zs[i][0], hi = zs[i + 1][0]; return (i + (val - lo) / (hi - lo)) * 100 / (n - 1); };
      const nx = zs.find(q => q[0] > vt);
      let stops = ''; zs.forEach((q, i) => { stops += '<span class="cstop' + (vt >= q[0] ? ' on' : '') + (i === n - 1 ? ' flow' : '') + (i % 2 ? ' up' : '') + (i === 0 ? ' first' : '') + (i === n - 1 ? ' last' : '') + '" style="left:' + (i * 100 / (n - 1)) + '%;--c:' + q[2] + '"><i></i><em>' + q[1] + '</em></span>'; });
      h = big() + '<div class="camino" aria-hidden="true"><div class="ctrack"><i style="width:' + pos(vt).toFixed(1) + '%"></i></div>' + stops + '<span class="cme" style="left:' + pos(vt).toFixed(1) + '%"></span></div>' +
        '<span class="small" style="line-height:1.45">' + (nx ? 'Próxima parada: <strong>' + nx[1] + '</strong>. Viniendo a tu meta, ' + (semA(nx[0]) === 1 ? '<strong>esta semana</strong>' : 'en unas <strong>' + semA(nx[0]) + ' semanas</strong>') + '.' : 'Llegaste a la última parada: ahora se trata de sostenerla.') + '</span>';
    } else if (fFmt === 'curva') {
      const pts = s.slice(-57), W = 320, H = 130, L = 26, R = 10, T = 10, B = 22, X = i => L + i * (W - L - R) / (pts.length - 1), Y = val => T + (1 - val / 100) * (H - T - B);
      const line = pts.map((p, i) => X(i).toFixed(1) + ',' + Y(p.f).toFixed(1)).join(' ');
      let svg = '<svg class="fcurve" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + aria + ' Evolución de las últimas 8 semanas.">';
      [0, 50, 100].forEach(t => svg += '<text x="' + (L - 6) + '" y="' + (Y(t) + 3).toFixed(1) + '" text-anchor="end">' + t + '</text>');
      svg += '<line class="cg" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(g.meta).toFixed(1) + '" y2="' + Y(g.meta).toFixed(1) + '"/><text x="' + (W - R) + '" y="' + (Y(g.meta) - 4).toFixed(1) + '" text-anchor="end">domingo ' + g.meta + '</text>';
      svg += '<polygon class="ca" points="' + X(0).toFixed(1) + ',' + (H - B) + ' ' + line + ' ' + X(pts.length - 1).toFixed(1) + ',' + (H - B) + '"/><polyline class="cl" points="' + line + '"/>';
      svg += '<circle cx="' + X(pts.length - 1).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="5" fill="var(--dat)"/>';
      svg += '<text x="' + L + '" y="' + (H - 6) + '">hace 8 semanas</text><text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">hoy</text></svg>';
      h = big() + svg + '<span class="small muted">La caída es cuando te fuiste de vacaciones; la subida, cuando volviste.</span>';
    } else {
      const off = (todayWd + 6) % 7; // lunes = 0
      let cells = '';
      ['L','M','M','J','V','S','D'].forEach(d => cells += '<span>' + d + '</span>');
      for (let w = 5; w >= 0; w--) for (let c = 0; c < 7; c++) {
        const d = w * 7 + off - c;
        if (d < 0) { cells += '<i class="fut"></i>'; continue; }
        const on = d === 0 ? hoyEntreno : entrenoDia.has(d), op = on ? (0.25 + 0.75 * Math.exp(-d / TAU_F)).toFixed(2) : 1;
        cells += '<i class="' + (on ? 'on' : '') + (cerrado.has(d) ? ' cerr' : '') + (d === 0 ? ' hoy' : '') + '"' + (on ? ' style="opacity:' + op + '"' : '') + '></i>';
      }
      h = '<div class="frow" style="align-items:flex-start"><div class="fgrid" role="img" aria-label="' + aria + ' Cada punto es un día de las últimas 6 semanas.">' + cells + '</div>' +
        '<span class="stack" style="gap:6px;width:116px;flex-shrink:0"><span class="' + hc + '" style="color:' + z[1] + ';font-size:30px">' + W0 + '</span>' + num + (LT ? delL : delta) + '</span></div>' +
        '<span class="small muted">Cada día que venís se prende y se va apagando con las semanas. Los círculos vacíos son feriados: no cuentan.</span>';
    }
    $('#formaViz').innerHTML = h;
    const rec = recupera(s[s.length - 8].f);
    renderSemana(z[1], top && !!V().flow);
    renderTira();   // T42
    const wmsg = EQ_ON ? semMsg(dv, rec) : null;
    $('#formaGoal').innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--dat)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg><span>' + (LT && !INI_NUM ? letMsg(LT) : LT && wmsg === null ? letMsg(LT) : nvGoal(dv) !== null ? nvGoal(dv) : wmsg !== null ? wmsg :
      (top && V().flow ? '<strong>¡Estás en VIVA Flow! ⚡</strong> Sostenelo viniendo a tu meta.' : g.sube ? (g.n ? 'Venís <strong>' + vez(g.n) + ' más</strong> esta semana y llegás a <strong>' + g.meta + '</strong> el domingo.' : 'Vas bien: llegás a <strong>' + g.meta + '</strong> el domingo.')
        : (g.n ? 'Venís <strong>' + vez(g.n) + ' más</strong> esta semana y ' + V().tu + vb(' se mantiene', ' se mantienen') + ' en ' + g.meta + '.' : 'Esta semana ya cumpliste. Descansar también suma.'))) + '</span>';
    $('#varZonas').textContent = nom + ': ' + zs.map(q => q[1]).join(' · ');
    avisosLater();   // T38 (56): el Índice FIT ya no se muestra en Inicio
    if (LET_ON && typeof letPrev === 'function') letPrev();
    return { v:v0, g:g, dv:dv0, rec:rec };
  }
  $('#fmtPick').addEventListener('click', e => { const b = e.target.closest('[data-fmt]'); if (!b) return; fFmt = b.dataset.fmt; $$('#fmtPick [data-fmt]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderForma(); if (curScr === 'forma') renderFormaDet(); });
  $('#varPick').addEventListener('click', e => { const b = e.target.closest('[data-var]'); if (!b) return; VAR = b.dataset.var; $$('#varPick .varopt').forEach(x => x.setAttribute('aria-pressed', x === b)); renderForma(); renderHoy(); if (curScr === 'forma') renderFormaDet(); });
  // Visitas que necesita esta semana para volver al valor de hace 7 días (o 0 si no alcanza)
  function recupera(target){ const dias = ((7 - todayWd) % 7) + 1, libres = dias - (hoyEntreno ? 1 : 0); for (let n = 1; n <= Math.min(libres, META_SEM + 1); n++) if (alDomingo(n) >= target) return n; return 0; }
  $('#fitPick').addEventListener('click', e => { const b = e.target.closest('[data-fit]'); if (!b) return; nIB = +b.dataset.fit; if (typeof INBODY_SEDE !== 'undefined') INBODY_SEDE = nIB > 0; FIT_NOV = nIB ? 'medicion' : null; fitPromoNo = false; fitPedido = false; $$('#fitPick .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); renderForma(); renderFit(); });
  $('#ausDemo').addEventListener('click', () => {
    ausente = !ausente;
    if (ausente) { for (let d = 1; d <= 10; d++) if (entrenoDia.has(d)) { entrenoDia.delete(d); sacados.push(d); } }
    else { sacados.splice(0).forEach(d => entrenoDia.add(d)); }
    $('#ausDemo').textContent = ausente ? 'Volver al que viene seguido' : 'Ver el caso de 10 días sin venir';
    renderForma(); renderHoy(); $('#demoSheet').hidden = true; go('inicio'); toast(ausente ? 'No viene hace 10 días' : 'Volvió a su ritmo');
  });
  const ENTRENO0 = [...entrenoDia];
  // Patrones simulados para llevar a la socia a cada tramo (meta 4): unas visitas recientes · 4 semanas a 3 por semana · su historia · 4 por semana hace meses
  const PATS = [d => [1, 3, 6, 8].includes(d), d => d <= 28 && [1, 3, 5].includes(d % 7), null, d => [1, 2, 4, 6].includes(d % 7)];
  const EST_TXT = ['Recién arranca: vino 4 veces en 10 días', 'Viene 3 veces por semana hace un mes', 'De siempre: 3 por semana, con vacaciones', 'Viene 4 veces por semana hace meses'];
  $('#estPick').addEventListener('click', e => {
    const b = e.target.closest('[data-est]'); if (!b) return; const k = +b.dataset.est;
    ausente = false; sacados.length = 0; $('#ausDemo').textContent = 'Ver el caso de 10 días sin venir';
    entrenoDia.clear(); if (k === 2) ENTRENO0.forEach(d => entrenoDia.add(d)); else for (let d = 1; d <= (k === 3 ? 182 : 120); d++) if (!cerrado.has(d) && PATS[k](d)) entrenoDia.add(d);
    $$('#estPick [data-est]').forEach(x => x.setAttribute('aria-pressed', x === b));
    renderForma(); renderHoy(); $('#demoSheet').hidden = true; go('inicio'); toast(EST_TXT[k]);
  });
  $('#fitSheetX').addEventListener('click', () => { $('#fitSheet').hidden = true; });
  $('#fitSheet').addEventListener('click', e => { if (e.target.id === 'fitSheet') $('#fitSheet').hidden = true; });
  $('#fitSheetGo').addEventListener('click', () => { $('#fitSheet').hidden = true; fitPedido = true; if (typeof renderEvo === 'function') { renderEvo(); avisosLater(); } toast('¡Pedida! Te escriben por WhatsApp para darte turno'); });   // T41: la consulta con la nutricionista
  let fitFrom = 'inicio';
  var FIT_OBJ = 0, FIT_OBJ_ABIERTO = false;   // medición en la que ya contestó el objetivo · la hoja se abrió desde el Índice FIT
  $('#fitBack').addEventListener('click', () => go(fitFrom));
  document.addEventListener('click', e => { if (e.target.closest('[data-fitgo]')) { fitFrom = curScr; renderFit(); go('fit'); } });
  function renderFit(){
    const f = n => n.toFixed(1).replace('.', ','), L = IBv(), el = $('#fitBody');
    if (!nIB) { el.innerHTML = '<span class="lbl">Todavía no te mediste</span><span style="line-height:1.5">Con una medición InBody en tu sede ves cuánto músculo y cuánta grasa tenés. La primera es tu punto de partida; desde la segunda, ves cómo cambiaste vos.</span><span class="small muted" style="line-height:1.45">Tu ritmo no depende de esto: es de todos los socios, te midas o no.</span>'; return; }
    const a = L[0], u = L[L.length - 1];
    if (nIB === 1) { el.innerHTML = '<div class="between"><span class="lbl">Tu punto de partida</span><span class="src">Ejemplo</span></div><div class="ibgrid"><span></span><b>Músculo</b><b>Grasa</b><span>' + a.f + '</span><span>' + f(a.m) + ' kg</span><span>' + f(a.g) + ' %</span></div><span style="line-height:1.5">Es desde donde arrancás: no hay nada que aprobar. En tu próxima medición vas a ver cómo cambiaste.</span>'; return; }
    const ok = inbodyOk(), dm = u.m - a.m, dg = u.g - a.g;
    el.innerHTML = '<div class="between"><span class="lbl">Tus mediciones</span><span class="src">Ejemplo</span></div>' +
      '<div class="ibgrid"><span></span><b>Músculo</b><b>Grasa</b>' + L.map((x, i) => '<span>' + (i === 0 ? 'Punto de partida · ' : i === L.length - 1 ? 'Última · ' : '') + x.f + '</span><span>' + f(x.m) + ' kg</span><span>' + f(x.g) + ' %</span>').join('') + '</div>' +
      '<div class="note' + (ok ? ' lime' : '') + '"><span>' + (ok ? '<strong>Cómo cambiaste desde tu punto de partida:</strong> ' + (dm >= 0 ? '+' : '') + f(dm) + ' kg de músculo y ' + (dg >= 0 ? '+' : '') + f(dg) + ' puntos de grasa.' : '<strong>Todavía no se ve un cambio claro.</strong> El cuerpo tarda más que el hábito: seguí con tu ritmo y medite de nuevo en unas semanas.') + '</span></div>' + fitObjHtml();
  }
  // T2 D3 (17/11): con cada medición nueva (cada 12 semanas) se vuelve a preguntar el objetivo, con las mismas cinco opciones (OBJS) y la misma hoja.
  // El objetivo de la semana 1 envejece: la app no personaliza con un dato viejo. Una vez por medición; si no contesta, se queda el que tenía.
  function fitObjHtml(){ const o = (OBJ.length ? OBJ : ['forma']).map(k => OBJS.find(x => x[0] === k)[1]).join(' · ');
    return '<div class="stack" style="gap:8px;border-top:1px solid var(--line);padding-top:12px;margin-top:2px"><span class="lbl">Tu objetivo</span>' + (FIT_OBJ === nIB
      ? '<span style="line-height:1.5"><b>' + o + '.</b> Te lo volvemos a preguntar en tu próxima medición.</span>'
      : '<span style="line-height:1.5"><b>¿Sigue siendo esto lo que venís a buscar?</b> Hoy: ' + o + '.</span><div style="display:flex;gap:8px"><button class="btn sm" data-fobj="si" style="flex:1">Sí, sigue</button><button class="btn sm ghost" data-fobj="cambiar" style="flex:1">Cambiarlo</button></div>') + '</div>'; }
  $('#fitBody').addEventListener('click', e => { const b = e.target.closest('[data-fobj]'); if (!b) return;
    if (b.dataset.fobj === 'si') { FIT_OBJ = nIB; renderFit(); toast('Listo. Seguimos con ' + objP()[1].toLowerCase()); } else { FIT_OBJ_ABIERTO = true; renderObj(); $('#objSheet').hidden = false; } });

  // ===== Tu semana (v30): ecualizador Visitas · Activación · Fuerza · Cardio =====
  // Metas por objetivo principal: valores de demo; los define el profe (configuración por gimnasio). 'v' = igual a la meta de visitas.
  const OBJS = [['bien', 'Sentirme bien', 'Cuidarme, moverme sin dolores, despejarme', 2, 90], ['forma', 'Estar en forma', 'Sentirme bien y tonificar', 'v', 90], ['ver', 'Verme mejor', 'Bajar grasa, alivianarme', 2, 150], ['musc', 'Ganar músculo', 'Ponerme fuerte', 'v', 60], ['rend', 'Mejorar mi rendimiento', 'En mi deporte (fútbol, pádel, running…)', 'v', 90]];
  let OBJ = []; // sin onboarding: se usa "Estar en forma"
  const objP = () => OBJS.find(o => o[0] === (OBJ[0] || 'forma'));
  const CARD_SEG = 15;
  function semMetas(){ const o = objP(), M = META_SEM; return { vis:M, act:M, fue:o[3] === 'v' ? M : Math.min(o[3], M), car:o[4] }; }
  let EQ_ON = true, semKey = 'mitad', WK = null, lunesVisto = false;
  const LAST_WK = 3; // semana pasada en el estado "Lunes" (simulado): no llegó a la meta, no hay etiqueta
  function semPreset(k){
    const m = semMetas();
    if (k === 'lunes') return { vis:0, act:0, fue:0, car:0, reg:true };
    if (k === 'cero') return { vis:0, act:0, fue:0, car:0, reg:false };   // T38: la semana de quien no viene hace meses (no hay "semana pasada" que contar)
    if (k === 'mitad') return { vis:2, act:1, fue:2, car:45, reg:true };
    if (k === 'cumplida') return { vis:m.vis, act:m.act, fue:m.fue, car:m.car - 30, reg:true };
    if (k === 'completa') return { vis:m.vis, act:m.act, fue:m.fue, car:m.car, reg:true };
    return { vis:2, act:0, fue:0, car:0, reg:false };
  }
  WK = semPreset('mitad');
  // Segmentos por barra: cada barra se divide en tantas partes como su meta (cardio, de a 15 minutos); tope en el 100%
  function semSegs(){
    const m = semMetas(), nC = Math.max(1, Math.round(m.car / CARD_SEG)), cl = (a, b) => Math.max(0, Math.min(a, b));
    return [
      { k:'vis', n:'Visitas', N:m.vis, on:cl(WK.vis, m.vis), val:WK.vis, meta:m.vis },
      { k:'act', n:'Activación', N:m.act, on:cl(WK.act, m.act), val:WK.act, meta:m.act },
      { k:'fue', n:'Fuerza', N:m.fue, on:cl(WK.fue, m.fue), val:WK.fue, meta:m.fue },
      { k:'car', n:'Cardio', N:nC, on:cl(Math.floor(WK.car / CARD_SEG + 1e-9), nC), val:WK.car, meta:m.car, min:true }
    ];
  }
  const semCumplida = () => WK.vis >= semMetas().vis;
  const semCompleta = () => { const m = semMetas(); return WK.reg && WK.vis >= m.vis && WK.act >= m.act && WK.fue >= m.fue && WK.car >= m.car; };
  // Lo que ya vio la socia: los segmentos nuevos se encienden uno por uno al abrir Inicio (arranca con la última sesión sin ver)
  let semVisto = { vis:WK.vis - 1, act:WK.act - 1, fue:WK.fue - 1, car:Math.max(0, Math.floor(WK.car / CARD_SEG) - 2) };
  function semMarcarVisto(){ semSegs().forEach(b => semVisto[b.k] = b.on); }
  // [kit:eq] · T34: de acá a [/kit:eq] lo copia tal cual tools/kit_piezas.py al kit portable. Solo funciones de dibujo, sin estado de la app.
  // Intensidad de cada barra según cuánto se llenó: arranca casi como vidrio apagado y llega a pleno al completarla
  const eqLuz = p => ({ bd:(0.32 + 0.68 * p).toFixed(2), co:(0.12 + 0.66 * p).toFixed(2), ha:(0.06 + 0.6 * p).toFixed(2), hb:(2.5 + 4 * p).toFixed(1) });

  // ===== T16 v82 · Medidores: el dibujo de Tu semana (columna) y de Tu mes (fila), UNA vez. Inicio y el resto usan esto. =====
  // Celda de columna (Tu semana): esquina 1,5; apagada al 22 % con borde al 50 %; encendida con brillo (filtro fid) y reflejo arriba.
  function eqCeldaCol(x, y, w, h, on, F, L, fid, halo){
    if (!on) return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + w + '" height="' + h.toFixed(1) + '" rx="1.5" fill="' + F + '" fill-opacity=".22" stroke="' + F + '" stroke-opacity=".5" stroke-width=".8"/>';
    return '<rect class="rl-gl" x="' + (x - 2) + '" y="' + (y - 1.5).toFixed(1) + '" width="' + (w + 4) + '" height="' + (h + 3).toFixed(1) + '" rx="2" fill="' + F + '" opacity="' + (L.ha * (halo ? 1.4 : .7)).toFixed(2) + '" filter="url(#' + fid + ')"/>' +
           '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + w + '" height="' + h.toFixed(1) + '" rx="1.5" fill="' + F + '" opacity="' + L.bd + '"/>' +
           '<rect class="rl-hi" x="' + (x + 2) + '" y="' + (y + .5).toFixed(1) + '" width="' + (w - 4) + '" height="' + Math.min(1.1, h * .3).toFixed(2) + '" fill="#fff" opacity="' + (.45 * L.bd).toFixed(2) + '"/>';
  }
  // Celda de fila (Tu mes): esquina 2; encendida con brillo más ancho y reflejo de 1,2.
  function eqCeldaFila(x, y, w, h, on, F, L, fid){
    if (!on) return '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="2" fill="' + F + '" fill-opacity=".22" stroke="' + F + '" stroke-opacity=".5" stroke-width=".8"/>';
    return '<rect class="rl-gl" x="' + (x - 2).toFixed(1) + '" y="' + (y - 2) + '" width="' + (w + 4).toFixed(1) + '" height="' + (h + 4) + '" rx="3" fill="' + F + '" opacity="' + (L.ha * 1.2).toFixed(2) + '" filter="url(#' + fid + ')"/>' +
           '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="2" fill="' + F + '" opacity="' + L.bd + '"/>' +
           '<rect class="rl-hi" x="' + (x + 3).toFixed(1) + '" y="' + (y + .6) + '" width="' + Math.max(0, w - 6).toFixed(1) + '" height="1.2" fill="#fff" opacity="' + (.5 * L.bd).toFixed(2) + '"/>';
  }
  var eqUid = 0;
  // Fila suelta: N celdas, las primeras `on` encendidas. col = un color o uno por celda (Equilibrio). Igual en la forma; N lo decide la métrica.
  // T42: decl = lo declarado ("Voy solo", cardio afuera): la fila entera como un tubo de contorno encendido, sin relleno. Ni apagado (relleno al 22 %) ni hecho (lleno).
  function eqFila(N, on, col, H, decl){
    H = H || 8; const W = 300, GP = N > 16 ? 3 : 5, sw = (W - GP * (N - 1)) / N, id = 'eqx' + (++eqUid), L = eqLuz(1);
    let g = '<defs><filter id="' + id + '" filterUnits="userSpaceOnUse" x="-20" y="-20" width="' + (W + 40) + '" height="' + (H + 40) + '"><feGaussianBlur stdDeviation="2.4"/></filter></defs>';
    g += '<rect class="rl-slot" x="-4" y="-4" width="' + (W + 8) + '" height="' + (H + 8) + '" rx="5"/>';
    if (decl) {
      g += '<rect class="rl-gl" x="0" y="0" width="' + W + '" height="' + H + '" rx="' + H / 2 + '" fill="none" stroke="' + col + '" stroke-width="3" opacity=".5" filter="url(#' + id + ')" vector-effect="non-scaling-stroke"/>' +
           '<rect x=".8" y=".8" width="' + (W - 1.6) + '" height="' + (H - 1.6) + '" rx="' + H / 2 + '" fill="#000" fill-opacity=".35" stroke="' + col + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/>';
      return '<svg class="eqx eqdecl" viewBox="-6 -6 ' + (W + 12) + ' ' + (H + 12) + '" preserveAspectRatio="none" aria-hidden="true">' + g + '</svg>';
    }
    for (let i = 0; i < N; i++) { const c = Array.isArray(col) ? col[i] : col; g += eqCeldaFila(i * (sw + GP), 0, sw, H, Array.isArray(col) || i < on, c, L, id); }
    return '<svg class="eqx" viewBox="-6 -6 ' + (W + 12) + ' ' + (H + 12) + '" preserveAspectRatio="none" aria-hidden="true">' + g + '</svg>';
  }
  // Columnas (Constancia): una columna por semana, N celdas por columna (una celda = una entrada). cols = [{on, col}].
  function eqColumnas(N, cols, H){
    const n = cols.length, W = 320, PX = W / n, CW = Math.min(22, PX - 14), GP = 2.2, sh = (H - GP * (N - 1)) / N;
    let defs = '', g = '';
    cols.forEach((c, i) => {
      const x0 = +(PX * i + (PX - CW) / 2).toFixed(1), L = eqLuz(Math.min(1, c.on / N)), id = 'eqx' + (++eqUid);
      defs += '<filter id="' + id + '" filterUnits="userSpaceOnUse" x="-30" y="-30" width="' + (W + 60) + '" height="' + (H + 60) + '"><feGaussianBlur stdDeviation="' + (L.hb * .45).toFixed(1) + '"/></filter>';
      g += '<rect class="rl-slot" x="' + (x0 - 4) + '" y="-4" width="' + (CW + 8) + '" height="' + (H + 8) + '" rx="5"/>';
      for (let j = 0; j < N; j++) g += eqCeldaCol(x0, H - (j + 1) * sh - j * GP, CW, sh, j < c.on, c.col, L, id, false);
    });
    return '<svg class="eqx eqcols" viewBox="0 -6 ' + W + ' ' + (H + 12) + '" preserveAspectRatio="none" aria-hidden="true"><defs>' + defs + '</defs>' + g + '</svg>';
  }
  // T34 · Tu semana como pieza: el dibujo del ecualizador, una sola vez (Inicio, Entrenar y la galería de piezas). Sin estado de la app.
  // B = [{k, n, N, on}] (lo de semSegs). o: est ('real' | 'barras'), halo, col (color), flow (degradé del tramo), reg (con sesión registrada: las cuatro barras),
  // comp (semana completa: rayo encendido), visto ({k: cuántas ya vio}; los LEDs nuevos hacen el encendido) o null, p (prefijo de los id; '' en la app).
  function eqSemanaSvg(B, o){
    const p = o.p || '', EQ_HALO = !!o.halo, F = o.flow ? 'url(#eqFlowG' + p + ')' : o.col;
    const showBars = o.reg ? B : B.slice(0, 1);
    // Geometría: columnas angostas con aire para el rótulo; Visitas un poco aparte; el rayo al final
    const BAR = o.est === 'barras', PX = 64, CW = BAR ? 30 : 20, H0 = 6, HB = 46, BOLT = o.sinRayo ? 0 : 26, NUM = !!o.nums, HX = NUM ? 15 : 0;
    const xs = [0]; for (let i = 1; i < 4; i++) xs.push(xs[i - 1] + PX + (i === 1 ? 8 : 0));
    const W = o.reg ? xs[3] + PX + BOLT : PX, cxc = i => xs[i] + PX / 2;
    let segs = '', labs = '', delay = 0;
    showBars.forEach((b, i) => {
      const full = b.on >= b.N, L = eqLuz(b.on / b.N), x0 = cxc(i) - CW / 2;
      let g = '<g class="bar' + (full ? ' full' : '') + '">';
      // Realista: una ranura oscura con LEDs finos adentro, como un medidor de verdad (sin imitar materiales)
      if (!BAR) g += '<rect class="rl-slot" x="' + (x0 - 4) + '" y="' + (H0 - 4) + '" width="' + (CW + 8) + '" height="' + (HB + 8) + '" rx="5"/>';
      const GP = BAR ? Math.max(3, Math.min(6, 24 / b.N)) : 2.2, sh = (HB - GP * (b.N - 1)) / b.N;
      for (let j = 0; j < b.N; j++) {
        const y = H0 + HB - (j + 1) * sh - j * GP, on = j < b.on, nw = on && !!o.visto && j >= Math.max(0, o.visto[b.k]);
        let el;
        if (!BAR) {
          el = eqCeldaCol(x0, y, CW, sh, on, F, L, 'eqBl' + p + i, EQ_HALO);   // T16: la misma celda que usan los demás medidores
        } else {
          // Barritas: tubos de neón cortos, con las mismas capas que los tubos del dial
          const cy = (y + sh / 2).toFixed(1), sw = Math.min(8.5, sh * .95), x1 = (x0 + sw / 2).toFixed(1), x2 = (x0 + CW - sw / 2).toFixed(1);
          const ln = (c, w, ex) => '<line class="' + c + '" x1="' + x1 + '" x2="' + x2 + '" y1="' + cy + '" y2="' + cy + '" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"' + ex + '/>';
          el = on ? ln('nb-ha', sw + 5, ' stroke="' + F + '" opacity="' + (L.ha * (EQ_HALO ? 1.3 : .8)).toFixed(2) + '" filter="url(#eqBl' + p + i + ')"') + ln('nb-bd', sw, ' stroke="' + F + '" opacity="' + L.bd + '"') + ln('nb-co', Math.max(1, sw * .32), ' stroke="#fff" opacity="' + L.co + '"')
                  : ln('nb-gl', sw, ' stroke="' + F + '" stroke-opacity=".34"') + ln('nb-gi', Math.max(1, sw - 2.4), ' stroke="var(--panel)" stroke-opacity=".55"') + ln('nb-gh', Math.max(.8, sw * .2), ' stroke="#fff" stroke-opacity=".12"');
        }
        g += '<g class="sg ' + (on ? 'on' : 'off') + (nw ? ' nw' : '') + '"' + (nw ? ' style="animation-delay:' + (delay * 0.14).toFixed(2) + 's"' : '') + '>' + el + '</g>';
        if (nw) delay++;
      }
      segs += g + '</g>';
      labs += '<text class="el' + (full ? ' full' : '') + '" x="' + cxc(i) + '" y="' + (H0 + HB + 17) + '" text-anchor="middle">' + b.n + '</text>';
      if (NUM) labs += '<text class="eln' + (full ? ' full' : '') + '" x="' + cxc(i) + '" y="' + (H0 + HB + 32) + '" text-anchor="middle">' + (b.txt != null ? b.txt : Math.min(b.val, b.meta) + ' de ' + b.meta + (b.min ? ' min' : '')) + '</text>';   // T41 v155: la cifra a la vista
    });
    const bolt = o.reg && !o.sinRayo ? '<g class="eqbolt' + (o.comp ? ' on' : '') + '" transform="translate(' + (xs[3] + PX + 6) + ' ' + (H0 + HB / 2 - 12) + ') scale(1)"><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z"/></g>' : '';
    const fl = showBars.map((b, i) => '<filter id="eqBl' + p + i + '" filterUnits="userSpaceOnUse" x="-30" y="-30" width="' + (W + 60) + '" height="' + (H0 + HB + HX + 60) + '"><feGaussianBlur stdDeviation="' + (eqLuz(b.on / b.N).hb * (BAR ? .7 : .45)).toFixed(1) + '"/></filter>').join('');
    const gr = '<linearGradient id="eqFlowG' + p + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + (H0 + HB) + '" x2="0" y2="' + H0 + '"><stop offset="0" stop-color="var(--z1)"/><stop offset=".5" stop-color="var(--z2)"/><stop offset="1" stop-color="var(--z3)"/></linearGradient>';
    return '<svg class="eqsvg" data-halo="' + (EQ_HALO ? 1 : 0) + '" viewBox="-4 0 ' + (W + 8) + ' ' + (H0 + HB + 21 + HX) + '" style="max-width:' + (W + 8) + 'px" aria-hidden="true"><defs>' + fl + gr + '</defs>' + segs + bolt + labs + '</svg>';
  }
  // T34 · Tu mes como pieza: la fila de cuatro semanas, una sola vez (Inicio y la galería de piezas). Sin estado de la app.
  // L = una entrada por semana cumplida (true = completa, false = cumplida), hasta 4. o: est, col, flow, p (como eqSemanaSvg).
  function eqMesSvg(L, o){
    const p = o.p || '', NC = o.N || 4, n = L.length, BAR = o.est === 'barras', W = 340, H = BAR ? 16 : 18, GP = BAR ? 10 : 6, sw = (W - (NC - 1) * GP) / NC, F = o.flow ? 'url(#msFlow' + p + ')' : o.col;
    // T-R v193 (ítem 16, Juanjo 14/12): en VIVA FLOW el espectro abarca todo el ecualizador ('todo') o cada semana ('tramo'), no cada celda. Elegible en el panel.
    const esp = o.flow ? (o.esp || EQ_ESP) : null, stops = '<stop offset="0" stop-color="var(--z1)"/><stop offset=".5" stop-color="var(--z2)"/><stop offset="1" stop-color="var(--z3)"/>';
    const Fw = i => esp === 'tramo' ? 'url(#msFlowW' + i + p + ')' : F;
    let g = '<defs><linearGradient id="msFlow' + p + '"' + (esp === 'todo' ? ' gradientUnits="userSpaceOnUse" x1="0" x2="' + W + '" y1="0" y2="0"' : ' x1="0" x2="1"') + '>' + stops + '</linearGradient>' +
      (esp === 'tramo' ? Array.from({ length:NC }, (_, i) => '<linearGradient id="msFlowW' + i + p + '" gradientUnits="userSpaceOnUse" x1="' + (i * (sw + GP)).toFixed(1) + '" x2="' + (i * (sw + GP) + sw).toFixed(1) + '" y1="0" y2="0">' + stops + '</linearGradient>').join('') : '') +
      '<filter id="msBl' + p + '" filterUnits="userSpaceOnUse" x="-20" y="-20" width="' + (W + 40) + '" height="' + (H + 40) + '"><feGaussianBlur stdDeviation="3.2"/></filter><filter id="msBl2' + p + '" filterUnits="userSpaceOnUse" x="-20" y="-20" width="' + (W + 40) + '" height="' + (H + 40) + '"><feGaussianBlur stdDeviation="1.6"/></filter></defs>';
    // Realista: una ranura oscura con 4 LEDs; cumplida = encendida a media luz; completa = plena, con halo y rayo
    if (!BAR) g += '<rect class="rl-slot" x="-4" y="-4" width="' + (W + 8) + '" height="' + (H + 8) + '" rx="6"/>';
    const BOLT = 'M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z';
    if (o.sub) {   // T44 (D6 a D8): un bloque por visita de la meta de esa semana; vacíos apenas marcados; sin venir o en pausa, la ranura lisa y apagada
      o.sub.forEach((q, i) => {
        const x = i * (sw + GP), m = Math.max(1, q.m), on = Math.min(q.e, m), gb = m > 5 ? 2 : 2.5, bw = (sw - (m - 1) * gb) / m, Lz = eqLuz(1);
        const F = Fw(i);
        if (q.liso) { g += '<rect x="' + x.toFixed(1) + '" y="0" width="' + sw.toFixed(1) + '" height="' + H + '" rx="2" fill="' + F + '" fill-opacity=".07"/>'; return; }
        for (let j = 0; j < m; j++) {
          const bx = x + j * (bw + gb);
          g += j < on ? eqCeldaFila(bx, 0, bw, H, true, F, Lz, 'msBl' + p)
            : '<rect x="' + bx.toFixed(1) + '" y="0" width="' + bw.toFixed(1) + '" height="' + H + '" rx="1.5" fill="' + F + '" fill-opacity="' + (o.fl || .06) + '" stroke="' + F + '" stroke-opacity="' + (o.bd || .28) + '" stroke-width="' + (o.bd ? 1.1 : .8) + '"/>';
        }
      });
      return '<svg class="mssvg" viewBox="-6 -6 ' + (W + 12) + ' ' + (H + 12) + '" aria-hidden="true">' + g + '</svg>';
    }
    for (let i = 0; i < NC; i++) {
      const fr = o.frac ? o.frac[i] : null;   // T42: la tira de Tu ritmo, encendida en proporción a la meta de esa semana
      const st = fr != null ? (fr > 0 ? 'half' : 'off') : i >= n ? 'off' : L[i] ? 'full' : 'half', x = i * (sw + GP), Lz = eqLuz(fr != null ? fr : st === 'full' ? 1 : st === 'half' ? .45 : 0);
      if (!BAR) {
        g += eqCeldaFila(x, 0, sw, H, st !== 'off', Fw(i), Lz, 'msBl' + p);   // T16: la misma celda que usan los demás medidores
      } else {
        const y = H / 2, x1 = (x + H / 2).toFixed(1), x2 = (x + sw - H / 2).toFixed(1), ln = (w, ex) => '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + y + '" y2="' + y + '" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"' + ex + '/>';
        g += st === 'off'
          ? ln(H * .62, ' stroke="' + F + '" stroke-opacity=".34"') + ln(H * .62 - 2.4, ' stroke="var(--panel)" stroke-opacity=".55"') + ln(H * .14, ' stroke="#fff" stroke-opacity=".12"')
          : ln(H * .62 + 6, ' stroke="' + F + '" opacity="' + (Lz.ha * 1.2).toFixed(2) + '" filter="url(#msBl' + p + ')"') + ln(H * .62, ' stroke="' + F + '" opacity="' + Lz.bd + '"') + ln(H * .2, ' stroke="#fff" opacity="' + Lz.co + '"');
      }
      if (st === 'full') g += '<path d="' + BOLT + '" transform="translate(' + (x + sw / 2 - 5.2).toFixed(1) + ' ' + (H / 2 - 7.8).toFixed(1) + ') scale(.65)" fill="#06080c"' + (BAR ? ' stroke="#fff" stroke-width="1.4" paint-order="stroke"' : '') + '/>';
    }
    return '<svg class="mssvg" viewBox="-6 -6 ' + (W + 12) + ' ' + (H + 12) + '" aria-hidden="true">' + g + '</svg>';
  }
  // T42 · Marca de sesión (historial de Cómo entrenaste): tres rayitas, activación, fuerza y cardio, cada una encendida en proporción y en su color.
  // Lo declarado, en contorno; lo que el profe no puso ese día, sin rayita. Sin símbolo para la completa: se ve llena. p = s.partes; o.col(k) da el color.
  function eqMarca(p, o){
    o = o || {}; const W = 26, H = 5, G = 3.5, col = o.col || (k => 'var(--m-' + k + ')');
    const fue = p.fue.decl ? 1 : p.fue.ind ? Math.min(1, p.fue.hechas / p.fue.ind) : null, car = p.car.ind ? (p.car.afuera === 'si' ? 1 : p.car.afuera === 'pend' ? 0 : Math.min(1, p.car.min / p.car.ind)) : null;
    let g = '';
    [['act', p.act.ind ? (p.act.hecha ? 1 : 0) : null, false], ['fue', fue, p.fue.decl], ['car', car, p.car.afuera === 'si']].forEach(([k, f, d], i) => {
      if (f == null) return; const y = i * (H + G), c = col(k);
      g += '<rect x="0" y="' + y + '" width="' + W + '" height="' + H + '" rx="1.5" fill="' + c + '" fill-opacity=".18"/>';
      if (d) g += '<rect x=".6" y="' + (y + .6) + '" width="' + (W - 1.2) + '" height="' + (H - 1.2) + '" rx="1.5" fill="none" stroke="' + c + '" stroke-width="1.2"/>';
      else if (f > 0) g += '<rect x="0" y="' + y + '" width="' + (W * Math.max(f, .12)).toFixed(1) + '" height="' + H + '" rx="1.5" fill="' + c + '"/>';
    });
    const HH = 3 * H + 2 * G;
    return '<svg class="eqmarca" viewBox="-1 -1 ' + (W + 2) + ' ' + (HH + 2) + '" width="' + (W + 2) + '" height="' + (HH + 2) + '" aria-hidden="true">' + g + '</svg>';
  }
  // [/kit:eq]
  // Barras sueltas (.k-barra, .k-barra-dato): en Ecualizador se dibujan con eqFila sobre el mismo elemento; la barra lisa queda debajo (Lisas).
  // Cantidad de celdas: data-n en la barra, o una cada 10 % (ocupación, plan, partes de la rutina). La sesión (salaprog) es de T17: no se toca.
  function eqHidratar(){
    $$('.k-barra,.k-barra-dato').forEach(b => {
      if (b.closest('.salaprog')) return;
      const vi = b.querySelector(':scope>i.msv') || b.querySelector(':scope>i:not(.pvband)'); if (!vi) return;
      const pct = Math.max(0, Math.min(100, parseFloat(vi.style.width) || 0)), N = +b.dataset.n || 10;
      const c1 = getComputedStyle(vi).backgroundColor, dato = b.classList.contains('k-barra-dato'), c2 = dato ? 'var(--dat-dim)' : ''   /* el fondo de .eqb (entrenar.css); no se lee: en Ecualizador está apagado */;
      const on = dato ? Math.round(pct / 100 * N) : pct > 0 ? Math.max(1, Math.round(pct / 100 * N)) : 0;
      const k = N + '|' + on + '|' + c1 + '|' + c2; if (b.dataset.eqk === k) return; b.dataset.eqk = k;
      const old = b.querySelector(':scope>svg.eqx'); if (old) old.remove();
      b.insertAdjacentHTML('beforeend', eqFila(N, on, dato ? Array.from({ length:N }, (_, i) => i < on ? c1 : c2) : c1));
    });
  }
  let eqPend = 0; const eqProg = () => { if (!eqPend) eqPend = requestAnimationFrame(() => { eqPend = 0; eqHidratar(); }); };
  new MutationObserver(eqProg).observe(document.querySelector('.app'), { childList:true, subtree:true, attributes:true, attributeFilter:['style','class'] });
  eqProg();
  var INI_TRES = true;   // T-R v166 · Llegada: Tu rutina hoy en tres líneas (Hoy · La última vez · Esta semana); false = la lista de ejercicios de la v165 (panel)
  var CI_ESF = false;    // T-R v166 · el cierre de la sesión sin "¿Cómo estuvo?" (D15, 6/12); true = con la pregunta, como la v165 (panel)
  var INI_FORMA = 'todos';   // T44 · Pantalla de inicio: 'llegada' (por defecto) · 'resumen' · 'dos' (Dos cajas, la v164); el modelo se decide en la presentación
  var INI_DOS = true;    // T42 · Inicio en dos cajas (Tu ritmo con su tira · Cómo entrenaste); false = como la v155 (panel)
  var MED_UNO = false, COMO_COL = false, MED_PAL = 'marca', MUS_SEM = true;   // T43 · panel: colores (marca · t42 · uno) y los músculos de la semana   // T42 · panel: "Cómo entrenaste: Columnas"   // T42 · panel: "Colores de las medidas: Uno solo" (las tres filas en blanco de luz)
  var INI_NUM = true;   // T41 v155 (PM, 4/12 tarde): Inicio con números a la vista; false = como la v154 (panel)
  var EQ_ESP = 'todo';   // T-R v193 (ítem 16): el espectro de VIVA FLOW, 'todo' o 'tramo'
  var MH_POS = 'tumes'; let EQ_HALO = false, EQ_EST = 'real', eqCol = 'var(--z3)', eqFlow = false;
  function renderSemana(col, flow){
    if (col) { eqCol = col; eqFlow = !!flow; }
    const box = $('#wkBox'); if (!box) return;
    box.hidden = !EQ_ON || INI_DOS;   // T42: Tu semana sale de Inicio
    if (!EQ_ON) return;
    if (pausa) { box.innerHTML = '<div class="wkqh"><span class="wktit"><span class="sig"><b>Tu</b> <i>semana</i></span></span>' + (MH_POS === 'no' ? mesHtml() : '') + '</div><span class="wkpausa">Semana en pausa: no perdés ninguna semana ni ficha</span>'; return; }
    const B = semSegs(), comp = semCompleta(), cump = semCumplida();
    const leg = comp ? '<span class="tagi sm"><span>Completa</span></span>' : cump ? '<span class="wkleg2" style="color:' + (eqFlow ? 'var(--txt)' : eqCol) + '">· Cumplida</span>' : '';
    const onIns = curScr === 'inicio' && !$('#inicio').hidden;
    const svg = eqSemanaSvg(B, { est:EQ_EST, halo:EQ_HALO, col:eqCol, flow:eqFlow, reg:WK.reg, comp:comp, visto:semVisto, nums:INI_NUM, sinRayo:INI_NUM });
    const aria = 'Tu semana. ' + (WK.reg ? B : B.slice(0, 1)).map(b => b.n + ': ' + Math.min(b.val, b.meta) + ' de ' + b.meta + (b.min ? ' minutos' : '')).join('. ') + '.' + (comp ? ' Semana completa.' : cump ? ' Semana cumplida.' : '');
    box.innerHTML = '<div class="wkqh"><span class="wktit"><span class="sig"><b>Tu</b> <i>semana</i></span>' + leg + '</span>' + (MH_POS === 'no' ? mesHtml() : '') + (INI_NUM ? '<button class="link" id="wkVer" aria-label="Ver el detalle de tu semana">Ver semana ›</button>' : '') + '</div>' +
      (WK.reg ? '<button class="eqhit" id="eqHit" aria-label="' + aria + ' Ver el detalle de tu semana.">' + svg + '</button>'
              : '<div style="display:flex;align-items:flex-end;gap:16px"><button class="eqhit" id="eqHit" style="width:auto" aria-label="' + aria + ' Ver el detalle de tu semana.">' + svg + '</button>' +
                '<div class="stack" style="flex:1;gap:8px;padding-bottom:20px"><span class="small muted" style="line-height:1.4">Activación, fuerza y cardio se encienden cuando registrás tu sesión.</span><button class="btn ghost sm wkinv" id="wkInv">Registrá tu sesión y mirá cómo entrenás</button></div></div>');
    if (onIns) semMarcarVisto();
    renderMuralHome();
  }
  function semMsg(dv, rec){
    if (pausa) return 'Semana en pausa: ' + V().tu + vb(' no baja', ' no bajan') + ' mientras tanto.';
    const m = semMetas();
    const fT = '';   // T38 (66): sin fichas ni premios anunciados en Inicio
    if (semCompleta()) return '<strong>¡Semana completa! ⚡</strong>' + (fT || ' Así se entrena.');
    if (semKey === 'lunes' && WK.vis === 0) return LAST_WK >= m.vis ? 'La semana pasada fue <strong>semana cumplida</strong>. ¡Vamos por otra! ⚡' : 'La semana pasada viniste ' + LAST_WK + ' de ' + m.vis + '. ¡Vamos con esta! ⚡';
    if (!semCumplida()) { const fv = 'Llevás <strong>' + WK.vis + ' de ' + m.vis + ' visitas</strong>';
      if (mesMarcas() === 2 && !MUR.cerrado) return fv + ' para la semana cumplida, que cierra tu <strong>Mes cumplido</strong> ⚡';
      return fv + ' para la semana cumplida ⚡'; }
    if (!WK.reg) return '<strong>¡Semana cumplida! ⚡</strong>' + (fT || ' Registrá tu sesión y mirá cómo entrenás.');
    const falta = [];
    if (WK.car < m.car) falta.push('<strong>' + (m.car - WK.car) + ' minutos de cardio</strong>');
    if (WK.fue < m.fue) { const f = m.fue - WK.fue; falta.push('<strong>' + (f === 1 ? '1 sesión' : f + ' sesiones') + ' de fuerza</strong>'); }
    if (WK.act < m.act) { const f = m.act - WK.act; falta.push('<strong>la activación</strong> ' + (f === 1 ? 'en 1 visita' : 'en ' + f + ' visitas')); }
    return 'Sumá ' + falta.slice(0, 2).join(' y ') + ' y la completás ⚡';
  }
  // Una sesión registrada en Entrenar: la visita (si todavía no entró hoy) y la fuerza. La rutina de hoy no tiene activación: llega con la sesión en tres partes.
  function semSesion(){ WK.fue++; WK.reg = true; }   // T38 (53): la visita la suma la entrada, que llega de noche
  // T-R v193 (La verdad, ítems 1, 2 y 7): una sola cuenta. Cada semana cerrada sale de las entradas (entrenoDia) contra la meta del socio (META_SEM; la de semanas
  // pasadas es la vigente, supuesto § 13, 20), y solo desde su alta. La usan Tu mural, TU MES (mes cumplido), la llegada de la alta y Progreso.
  function usoOn(){ try { return !!(USO && USO.on); } catch (_) { return false; } }
  function altaDa(){   // días atrás del alta; sin dato, más allá de lo que miramos
    try { if (NUEVO != null) return nvAltaDa(); } catch (_) {}
    try { if (MUR && MUR.alta && !usoOn()) return Math.max(0, Math.round((+ahora() - MUR.alta) / 864e5)); } catch (_) {}
    return 9999;
  }
  function semCerradas(k){   // de la más vieja a la más nueva; w = semanas atrás (1 = la pasada)
    const off = (todayWd + 6) % 7, ad = altaDa(), out = [];
    for (let w = k; w >= 1; w--) { const ini = off + 7 * w;   // el lunes de esa semana, en días atrás
      if (ini - 6 > ad) continue;   // terminó antes del alta
      let n = 0; for (let c = 0; c < 7; c++) if (entrenoDia.has(ini - c)) n++;
      const lunes = diaAtras(ini), cu = n >= META_SEM && !PAUSA_SEM.has(w);
      out.push({ w:w, n:n, cu:cu, co:cu && (w % 3 !== 2), th:diaAtras(ini - 3), f:lunes.getDate() + '/' + (lunes.getMonth() + 1) }); }
    return out;
  }
  // Las últimas 8 semanas (Progreso, la tira del detalle de Tu semana); en la alta, solo las suyas
  function semWeeks(){ return semCerradas(8); }
  // La semana en curso (ítem 7, decisión del 14/12): las entradas de cada día, contra la meta; nunca más visitas que días pasados.
  function semDiasPos(){ const off = (todayWd + 6) % 7, ad = altaDa(), aus = typeof AUS_N === 'number' && ausente ? AUS_N : 0, D = []; for (let d = 1; d <= off; d++) if (d <= ad && d > aus && !cerrado.has(d)) D.push(d); return D; }
  function visSem(){ const off = (todayWd + 6) % 7; let n = hoyEntreno ? 1 : 0; for (let d = 1; d <= off; d++) if (entrenoDia.has(d)) n++; return n; }
  function semAlinear(){ try { semAlinear0(); } catch (_) {} }   // antes de que corran todos los bloques, no hace nada
  function semAlinear0(){   // fuera de Uso real: lo que pide la demo (WK.vis) se vuelve entradas de días que ya pasaron, y WK.vis se lee de ahí
    if (!WK || usoOn()) return;
    const off = (todayWd + 6) % 7, hoy = hoyEntreno ? 1 : 0, pos = semDiasPos(), ses = new Set();
    try { regTodas().forEach(s => { if (s && s.da >= 1 && s.da <= off && !(semKey === 'sinreg')) ses.add(s.da); }); } catch (_) {}
    const S = pos.filter(d => ses.has(d)), quiero = Math.max(S.length, Math.min(WK.vis - hoy, pos.length)), keep = new Set(S);   // una sesión registrada es una visita
    for (const d of pos) { if (keep.size >= quiero) break; if (entrenoDia.has(d)) keep.add(d); }   // primero las entradas que ya están, de la más reciente
    for (const d of pos) { if (keep.size >= quiero) break; keep.add(d); }
    pos.forEach(d => { if (keep.has(d)) entrenoDia.add(d); else entrenoDia.delete(d); });
    WK.vis = visSem(); WK.act = Math.min(WK.act, WK.vis); WK.fue = Math.min(WK.fue, WK.vis);
  }
  function renderSemanaDet(){
    if (typeof TODOS === 'function' && TODOS()) { sdRender(); return; } { const sc = $('#semana'); if (sc) sc.classList.remove('sdt'); const n = $('#sdNew'); if (n) n.hidden = true; }
    const B = semSegs(), m = semMetas(), o = objP();
    $('#swBars').innerHTML = B.map((b, i) => {
      const v = Math.min(b.val, b.meta), sinReg = !WK.reg && i > 0;
      return '<div class="swk"><div class="between"><span style="font-weight:700">' + b.n + '</span><span class="small' + (v >= b.meta ? '' : ' muted') + '" style="' + (v >= b.meta ? 'color:var(--dat);font-weight:700' : '') + '">' +
        (sinReg ? 'Sin registros todavía' : v + ' de ' + b.meta + (b.min ? ' minutos' : '')) + '</span></div>' +
        '<div class="swsegs" aria-hidden="true">' + Array.from({ length:b.N }, (_, j) => '<i>' + (j < b.on ? '<b style="background:' + (eqFlow ? 'var(--zflow)' : eqCol) + ';opacity:' + eqLuz(b.on / b.N).bd + (EQ_HALO ? ';box-shadow:0 0 ' + Math.round(4 + 8 * b.on / b.N) + 'px ' + (eqFlow ? 'var(--z2)' : eqCol) : '') + '"></b>' : '') + '</i>').join('') + '</div>' +
        (i === 0 ? '<span class="small muted">Sale de tus entradas por molinete.</span>' : i === 3 ? '<span class="small muted">Cuenta el de la sala y el de afuera.' + (CAR_PEND ? ' Por confirmar: el cardio de hoy, afuera.' : '') + '</span>' : '') + '</div>';
    }).join('') + (WK.reg ? '' : '<div class="swk"><button class="btn ghost sm" data-go="rutinas">Registrá tu sesión y mirá cómo entrenás</button></div>');
    const fz = m.fue === m.vis ? 'fuerza en cada visita' : 'fuerza ' + m.fue + ' veces por semana';
    $('#swPorque').innerHTML = 'Tu objetivo es <strong>' + o[1] + '</strong>' + (OBJ.length ? '' : ' (el de partida, hasta que elijas el tuyo)') + ': tu profe te propone activación al empezar, ' + fz + ' y <strong>' + m.car + ' minutos de cardio</strong> por semana. Tu meta es venir <strong>' + m.vis + ' veces</strong>.';
    $('#swHist').innerHTML = semWeeks().map(w => '<div class="stack" style="gap:4px;align-items:center"><span class="mk' + (w.co ? ' co' : w.cu ? ' cu' : '') + '">' + (w.co ? '<svg width="11" height="16" viewBox="0 0 16 24" aria-hidden="true"><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z" fill="currentColor"/></svg>' : '') + '</span><small>' + w.f + '</small></div>').join('');
    $('#swHist').setAttribute('aria-label', semWeeks().map(w => 'semana del ' + w.f + ': ' + (w.co ? 'completa' : w.cu ? 'cumplida' : 'sin marca')).join('; '));
    // Resumen del lunes: la primera vez que se abre en la semana. La app sugiere; la socia decide.
    const rs = $('#swResumen');
    if (semKey === 'lunes' && !lunesVisto) {
      rs.hidden = false;
      const met = LAST_WK >= m.vis;
      rs.innerHTML = '<span class="lbl">Tu semana pasada</span><span style="font-size:17px;font-weight:700;line-height:1.35">' +
        (met ? 'La semana pasada viniste ' + LAST_WK + '. ' + (m.vis < 7 ? '¿Repetimos o subimos a ' + (m.vis + 1) + '?' : '¿Repetimos?') : 'La semana pasada viniste ' + LAST_WK + ' de ' + m.vis + '. ¿Seguimos con ' + m.vis + ' o la ajustamos a ' + LAST_WK + '?') + '</span>' +
        '<div class="opts g2"><button class="opt" data-lw="keep">' + (met ? 'Repetir' : 'Seguir con ' + m.vis) + '</button>' + (met && m.vis >= 7 ? '' : '<button class="opt" data-lw="' + (met ? 'up' : 'down') + '">' + (met ? 'Subir a ' + (m.vis + 1) : 'Ajustar a ' + LAST_WK) + '</button>') + '</div>';
    } else rs.hidden = true;
  }
  function openSemana(){ { const sc = $('#semana'); if (sc) sc.dataset.w = 0; const n = $('#sdNew'); if (n) { n.dataset.s = ''; n.dataset.z = ''; } } renderSemanaDet(); go('semana'); }
  document.addEventListener('click', e => {
    if (e.target.closest('#eqHit') || e.target.closest('#wkVer')) { openSemana(); return; }   // T41 v155: "Ver semana ›" dice que la caja abre
    if (e.target.closest('#wkInv')) { go('rutinas'); return; }
    const lw = e.target.closest('[data-lw]');
    if (lw) {
      lunesVisto = true; const m = semMetas();
      META_PROX = null;
      if (lw.dataset.lw === 'up') { META_SEM = Math.min(7, m.vis + 1); toast('Meta: ' + META_SEM + ' por semana. ¡Vamos! ⚡'); }
      else if (lw.dataset.lw === 'down') { META_SEM = Math.max(2, LAST_WK); toast('Meta: ' + META_SEM + ' por semana'); }
      else toast('Seguimos con ' + m.vis + ' por semana ⚡');
      renderForma(); renderSemanaDet();
    }
  });
  $('#swCardio').addEventListener('click', () => { $('#cardioSheet').hidden = false; });
  $('#cdX').addEventListener('click', () => { $('#cardioSheet').hidden = true; });
  $('#cardioSheet').addEventListener('click', e => { if (e.target.id === 'cardioSheet') $('#cardioSheet').hidden = true; });
  ['#cdMin', '#cdTipo'].forEach(id => $(id).addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b) return; $$(id + ' .opt').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#cdGo').addEventListener('click', () => {
    const min = +($('#cdMin [aria-pressed="true"]') || { dataset:{ min:30 } }).dataset.min, t = ($('#cdTipo [aria-pressed="true"]') || { textContent:'Otro' }).textContent;
    WK.car += min; WK.reg = true; CAR_PEND = null; $('#cardioSheet').hidden = true; renderForma(); renderSemanaDet();
    toast('Sumaste ' + min + ' minutos (' + t.toLowerCase() + ') a tu semana ⚡');
  });
  function renderObj(){
    $('#obOpts').innerHTML = OBJS.map(o => { const i = OBJ.indexOf(o[0]);
      return '<button class="objopt" data-obj="' + o[0] + '" aria-pressed="' + (i >= 0) + '"><span style="font-weight:700;font-size:16px">' + o[1] + '</span><small>' + o[2] + '</small>' + (i === 0 ? '<em>Principal</em>' : i === 1 ? '<em>Segundo</em>' : '') + '</button>'; }).join('');
  }
  $('#swObj').addEventListener('click', () => { renderObj(); $('#objSheet').hidden = false; });
  $('#obX').addEventListener('click', () => { $('#objSheet').hidden = true; FIT_OBJ_ABIERTO = false; });
  $('#objSheet').addEventListener('click', e => { if (e.target.id === 'objSheet') { $('#objSheet').hidden = true; FIT_OBJ_ABIERTO = false; return; }
    const b = e.target.closest('[data-obj]'); if (!b) return; const k = b.dataset.obj, i = OBJ.indexOf(k);
    if (i >= 0) OBJ.splice(i, 1); else { if (OBJ.length >= 2) OBJ.pop(); OBJ.push(k); }
    renderObj(); });
  $('#obGo').addEventListener('click', () => { $('#objSheet').hidden = true; if (FIT_OBJ_ABIERTO) { FIT_OBJ_ABIERTO = false; FIT_OBJ = nIB; renderFit(); } renderForma(); renderSemanaDet(); toast('Objetivo: ' + objP()[1] + '. Tu semana se ajustó ⚡'); });
  $('#semPick').addEventListener('click', e => {
    const b = e.target.closest('[data-sem]'); if (!b) return; semKey = b.dataset.sem; lunesVisto = false; WK = semPreset(semKey);
    if (semKey === 'lunes') semMarcarVistoCero();
    $$('#semPick [data-sem]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#demoSheet').hidden = true; renderForma(); go('inicio');
  });
  $('#eqHalo').addEventListener('click', e => {
    const b = e.target.closest('[data-h]'); if (!b) return; EQ_HALO = b.dataset.h === '1';
    $$('#eqHalo [data-h]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#demoSheet').hidden = true; semMarcarVisto(); renderForma(); go('inicio');
  });
  $('#eqEst').addEventListener('click', e => {
    const b = e.target.closest('[data-ee]'); if (!b) return; EQ_EST = b.dataset.ee;
    $$('#eqEst [data-ee]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#demoSheet').hidden = true; semMarcarVisto(); renderForma(); go('inicio');
  });
  $('#eqEsp').addEventListener('click', e => {   // T-R v193 (ítem 16)
    const b = e.target.closest('[data-esp]'); if (!b) return; EQ_ESP = b.dataset.esp;
    $$('#eqEsp [data-esp]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#demoSheet').hidden = true; renderForma(); go('inicio');
  });
  function semMarcarVistoCero(){ semVisto = { vis:0, act:0, fue:0, car:0 }; }
  $('#eqPick').addEventListener('click', e => {
    const b = e.target.closest('[data-eq]'); if (!b) return; EQ_ON = b.dataset.eq === '1';
    $$('#eqPick [data-eq]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#demoSheet').hidden = true; renderForma(); go('inicio');
  });

//#bloque 232
  // ===== T32 · Tu ritmo en letras (decisiones.md 24/11, DIS D1 a D3; conceptos/tu-ritmo-en-letras.md) =====
  // Detrás del panel de demo ("Tu ritmo: Como hoy ✓ · En letras"). Con "Como hoy" nada de esto se usa.
  // La palabra del estado se prende letra por letra: Tranqui 7 · Parejo 6 · Firme 5 · VIVA Flow 8 = 26.
  var LET_ON = true;   // T41: Tu ritmo en letras por defecto (24/11); el arco de 0 a 100 queda en el panel
  var LET = { modo:'datos', n:16, rap:false, acu:false, visto:'', tope:0 };   // tope: entradas por semana que prenden letra. T46 (7/12): sin tope, una entrada, una letra; 2 (el del 24/11), 3 y 4, alternativas del panel
  const letTope = () => LET.tope || 7;   // sin tope: todas las entradas de la semana (una por día)
  const NUM = ['ninguna', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'];
  const letTopeTxt = (f) => LET.tope ? (f ? 'hasta <strong>' + NUM[LET.tope] + ' letras</strong>' : 'hasta ' + NUM[LET.tope] + ' por semana') : (f ? 'una letra <strong>por cada entrada</strong>' : 'todas las de la semana');
  var PAUSA_SEM = new Set();   // semanas atrás (1 = la pasada) con el plan en pausa la mayor parte (demo: la tira, "P")
  const LET_T = [7, 6, 5, 8], LET_A = [0, 7, 13, 18, 26];
  // La regla, una sola función (24/11; R1 a R4 de T41, decisiones del 4/12). Cada semana: { e: entradas, d: días en que pudo venir (sede abierta y plan activo) }.
  // Suma siempre: hasta 2 por semana, una por entrada, también con feriado, cierre o pausa (rap: en Tranqui cada entrada prende 2; alternativa del panel) ·
  // una semana sin venir apaga 3 solo si tuvo 4 días o más para venir · las 13 semanas del nuevo cuentan solo esas semanas (la pausa no las consume) ·
  // la semana en curso suma y no resta (se liquida el lunes, con las entradas del domingo) · entre 0 y 26. Acepta también números, null y 'P' (pausa).
  function letrasRegla(sem, nuevo, ini, curso, rap){
    let L = ini || 0, act = 0;
    return sem.map((w, i) => {
      if (w === null || w === 'P') w = { e:0, d:0 }; else if (typeof w === 'number') w = { e:w, d:7 };
      const vale = w.d >= 4, enCurso = curso && i === sem.length - 1;
      for (let k = 0; k < Math.min(letTope(), w.e); k++) L = Math.min(26, L + (rap && L < 7 ? 2 : 1));
      if (!w.e && vale && !enCurso && !(nuevo && act < 13)) L = Math.max(0, L - 3);
      if (vale && !enCurso) act++;
      return L; });
  }
  // Una sola fuente (T41, fila 2): las semanas pasadas salen de las entradas (entrenoDia), con los días cerrados (cerrado) y la pausa;
  // la semana en curso, de las visitas de Tu semana (WK.vis). Lo mismo que Tu mes. El nuevo arranca en 0 en su alta; el de años, con la palabra completa hace 26 semanas.
  const letLun = () => (todayWd + 6) % 7;
  function letSemanas(){
    const lun = letLun(), nv = NUEVO != null; let pz = false; try { pz = !!pausa; } catch (e) {}
    const sem = [];
    for (let w = nv ? nvAltaW() : 26; w >= 1; w--) { const a = lun + 7 * (w - 1) + 1; let e = 0, c = 0;   // T-R v193: en la alta, desde la semana de su alta
      for (let d = a; d < a + 7; d++) { if (entrenoDia.has(d)) e++; if (cerrado.has(d)) c++; }
      sem.push({ e:e, d:PAUSA_SEM.has(w) ? 0 : 7 - c, w:w }); }
    sem.push({ e:WK ? Math.max(0, WK.vis) : 0, d:pz ? 0 : 7, w:0 });
    return sem;
  }
  const letCuenta = sem => { const nv = NUEVO != null, r = letrasRegla(sem, nv, nv ? 1 : 26, true, LET.rap); return r.length ? r[r.length - 1] : 0; };
  const letTramo = n => n <= 7 ? 0 : n <= 13 ? 1 : n <= 18 ? 2 : 3;
  const letSerie = () => { const nv = NUEVO != null; return letrasRegla(letSemanas(), nv, nv ? 1 : 26, true, LET.rap); };
  // R1: la letra de la visita de ayer (llegó con la entrada de anoche). Solo si de verdad prendió una: se cuenta sin esa entrada y se compara.
  // T-R v178: la de hoy usa la misma animación (letAyer, R1): si hoy entró y esa entrada prendió una letra, se enciende delante del socio una vez.
  function letAyer(){
    if (!hoyEntreno && !entrenoDia.has(1)) return false;
    const sem = letSemanas(), i = hoyEntreno || letLun() >= 1 ? sem.length - 1 : sem.length - 2; if (i < 0 || !sem[i].e) return false;
    const sin = sem.map((w, k) => k === i ? Object.assign({}, w, { e:w.e - 1 }) : w);
    return letCuenta(sem) > letCuenta(sin);
  }
  // Estado para dibujar: v es la posición equivalente en la escala de los tramos, para que la aguja diga lo mismo que la palabra
  function letEstado(){
    const n = LET.modo === 'barra' ? LET.n : letCuenta(letSemanas());
    const ci = letTramo(n), lit = n - LET_A[ci], zs = zonas(), a = zs[ci][0], b = ci < zs.length - 1 ? zs[ci + 1][0] : 100;
    const v = !n ? 0 : lit >= LET_T[ci] ? (ci === zs.length - 1 ? 100 : b - 0.01) : a + (b - a) * lit / LET_T[ci];
    return { n:n, ci:ci, lit:lit, v:v, nueva:LET.modo !== 'barra' && n > 0 && letAyer() };
  }
  // La palabra con sus letras prendidas y apagadas (con otros nombres de tramo, proporcional a su largo). La nueva se enciende delante del socio una vez (R1).
  function letWord(LT){
    const w = zonas()[LT.ci][1].toUpperCase(), nL = w.replace(/ /g, '').length, on = Math.round(LT.lit * nL / LET_T[LT.ci]); let k = 0;
    const key = LT.n + '|' + HOY_D.toDateString(), anim = LT.nueva && LET.visto !== key; if (anim) setTimeout(() => { LET.visto = key; }, 0);
    return '<span class="ltw" aria-hidden="true">' + w.split('').map(ch => ch === ' ' ? ' ' : (k++, '<span class="lt' + (k <= on ? (anim && k === on ? ' nueva' : '') : ' off') + '"' + (k > on && INI_FORMA === 'todos' ? ' style="--lo:' + letOff(LT.ci, k, nL) + '"' : '') + '>' + ch + '</span>')).join('') + '</span>';
  }
  // T46 (8/12): la letra apagada, solo contorno de 1,2 px en el color de su palabra mezclado con el fondo de la caja hasta 3:1 (TRANQUI 38 %, PAREJO 57 %, FIRME 80 %; VIVA FLOW, letra por letra del degradé, del 60 al 96 %)
  function letOff(ci, k, nL){
    const BG = 'rgb(32,30,41)', mix = (c, p) => 'color-mix(in srgb,' + c + ' ' + p + '%,' + BG + ')';
    if (ci === 0) return mix('var(--z1)', 38); if (ci === 1) return mix('var(--z2)', 57); if (ci === 2) return mix('var(--z3)', 80);
    const p = (k - .5) / nL, c = p < .5 ? 'color-mix(in srgb,var(--z1) ' + Math.round((1 - 2 * p) * 100) + '%,var(--z2))' : 'color-mix(in srgb,var(--z2) ' + Math.round((2 - 2 * p) * 100) + '%,var(--z3))';
    return mix(c, Math.round(60 + 36 * (k - 1) / Math.max(1, nL - 1)));
  }
  // T46: una semana entera sin visitas, liquidada este lunes, apagó 3
  function letApago(){ if (letLun() !== 0) return false; const r = letSerie(); return r.length >= 3 && r[r.length - 2] < r[r.length - 3]; }
  // T46 · Tu ritmo en Inicio para todos: lo que sube, lo que falta y, el lunes que se apagan 3, la regla (nada tácito)
  function letLineaTodos(LT){
    const zs = zonas(), nm = zs[LT.ci][1].toUpperCase(), w = nm.replace(/ /g, ''), on = Math.round(LT.lit * w.length / LET_T[LT.ci]), falta = LET_T[LT.ci] - LT.lit; let h = '';
    if (LT.nueva && on) h += '<span class="fdelta" style="color:var(--dat)">Tu visita de ' + (hoyEntreno ? 'hoy' : 'ayer') + ' prendió la ' + w[on - 1] + ' ⚡</span>';
    if (letApago()) h += '<span class="fdelta fneu">Una semana sin visitas apaga 3 letras.</span>';
    return h + '<span class="fdelta fregla">' + (LT.n === 26 ? 'Una visita por semana la mantiene prendida.' : falta > 0 ? falta + (falta === 1 ? ' visita más' : ' visitas más') + ' y completás ' + nm : '1 visita más y pasás a ' + zs[LT.ci + 1][1].toUpperCase()) + '</span>';
  }
  // La letra nueva, por su nombre: "La E de FIRME"
  function letNueva(LT){ const w = zonas()[LT.ci][1].toUpperCase().replace(/ /g, ''), on = Math.round(LT.lit * w.length / LET_T[LT.ci]); return on ? 'La ' + w[on - 1] + ' de ' + zonas()[LT.ci][1].toUpperCase() : ''; }
  // Debajo de la palabra: solo lo que subió y de qué visita salió (R1). Sin flecha, sin comparación, sin comentario al bajar (refinamiento del 30/11).
  function letLinea(LT){
    const acu = LET.acu ? letAcu() : null;
    if (INI_NUM && INI_FORMA === 'todos') return letLineaTodos(LT);
    if (INI_NUM) return (LT.nueva ? '<span class="fdelta" style="color:var(--dat)">Tu visita de ' + (hoyEntreno ? 'hoy' : 'ayer') + ' prendió una letra ⚡</span>' : '') +
      '<span class="fdelta fregla">' + letRegla(LT) + '</span>' + (acu != null ? '<span class="fdelta" style="color:var(--muted)">' + acu + (acu === 1 ? ' semana' : ' semanas') + ' con tus ' + (LET.tope ? NUM[LET.tope] + ' letras' : 'letras') + '</span>' : '');   // T41 v155
    return (LT.nueva ? '<span class="fdelta" style="color:var(--dat)">' + letNueva(LT) + ': tu visita de ayer</span>' : '') +
      (acu != null ? '<span class="fdelta" style="color:var(--muted)">' + acu + (acu === 1 ? ' semana' : ' semanas') + ' con tus ' + (LET.tope ? NUM[LET.tope] + ' letras' : 'letras') + '</span>' : '');
  }
  // T41 v155: la regla corta, junto a la palabra (el resto, en Ver detalle)
  function letRegla(LT){ return LT.n === 26 ? 'Palabra completa. Venir la mantiene prendida.' : 'Cada visita prende una letra' + (LET.tope ? ', hasta ' + LET.tope + ' por semana' : '') + '.'; }
  // Alternativa del panel: un acumulado que solo crece (semanas en que prendió sus dos letras)
  const letAcu = () => letSemanas().filter(w => w.e >= (LET.tope || 1)).length;
  // El texto de abajo: la regla en una o dos frases, según el caso. Nunca dice cuánto bajó ni cuánto falta.
  function letMsg(LT){
    if (LT.n === 26) return '<strong>¡VIVA Flow completo! ⚡</strong> Una semana en que venís no apaga ninguna letra.';
    if (!LT.n) return 'Cada visita prende una letra' + (LET.tope ? ', <strong>' + letTopeTxt() + '</strong>.' : '.');
    const nv = NUEVO != null && letSemanas().filter(w => w.w > 0 && w.d >= 4).length < 13;
    return (LET.tope ? 'Cada semana prendés ' + letTopeTxt(true) + ', una por entrada.' : 'Cada entrada prende una letra.') + (nv ? ' En tus primeros tres meses no se apaga ninguna.' : ' Una semana sin venir apaga tres.');
  }
  // Al cerrar la sesión (R1): la visita de hoy prende una letra solo si es la primera o la segunda de la semana y la palabra no está completa
  function letPromete(){ if (!LET_ON) return false; const prev = WK ? WK.vis - (visHoy ? 1 : 0) : 0; return prev < letTope() && letCuenta(letSemanas()) < 26; }

//#bloque 331
  // T-R v191 · El título de la pantalla no se corta ("ENTREN…" en el teléfono de Juanjo): si no entra al lado de los íconos, se achica de a 1 px (hasta 22 px), sin puntos suspensivos.
  // Mide lo que se ve, así cubre otro ancho de pantalla y otra letra si la Archivo no cargó.
  function fitTit(){
    document.querySelectorAll('.sechead > .h1, .shbar .shtit').forEach(h => {
      if (!h.offsetParent || !h.clientWidth) return;
      h.style.fontSize = ''; let fs = parseFloat(getComputedStyle(h).fontSize) || 30;
      while (h.scrollWidth > h.clientWidth && fs > 22) { fs -= 1; h.style.fontSize = fs + 'px'; }
    });
  }
  window.addEventListener('resize', () => requestAnimationFrame(fitTit));
  try { document.fonts.ready.then(() => requestAnimationFrame(fitTit)); } catch (_) {}
//#bloque 330
  renderEx();
  syncMomPick(); renderAcc(); renderToday(); renderHoy(); renderMuralHome(); avisosLater();
  step(0);
  go('login');
