/* Vivapp · Progreso: avance y récords, sede del mes, logros, Tus fotos, historia para Instagram, mural y cartel.
   Bloques de la función principal: cargar.js los une por número (//#bloque NNN), en orden.
   No borrar ni renumerar las marcas; código nuevo, dentro de un bloque o en uno nuevo con número intermedio. */
//#bloque 070
  // ===== Progreso: avance por ejercicio y récords =====
  let avKey = 'remo';
  // T37: Progreso lee el registro de la sesión (histReg, bloque 302), el mismo dato que Hoy. Al cargar, antes de que exista, vacío.
  const hR = () => { try { return histReg(); } catch (_) { return {}; } };
  function renderAvance(){
    const keys = Object.keys(hR()); $('#avCard').classList.toggle('vacio', !keys.length); if (!keys.length) { $('#avChips').innerHTML = ''; $('#avChart').innerHTML = ''; return; }
    if (!keys.includes(avKey)) avKey = keys[0];
    $('#avChips').innerHTML = keys.map(k => '<button class="opt" data-av="' + k + '" aria-pressed="' + (k === avKey) + '">' + lib[k].n + '</button>').join('');
    const h = hR()[avKey], vals = h.map(x => x[1]), u = unidad(avKey);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const pad = Math.max(1, (hi - lo) * 0.25); lo = Math.max(0, lo - pad); hi = hi + pad;
    const W = 320, H = 170, L = 34, R = 14, T = 16, B = 26;
    const X = i => L + (h.length === 1 ? 0 : i * (W - L - R) / (h.length - 1));
    const Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    let g = '';
    for (let t = 0; t <= 2; t++) { const v = lo + (hi - lo) * t / 2; g += '<line class="avg" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text class="avt" x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + fmtN(Math.round(v * 2) / 2) + '</text>'; }
    const pts = h.map((x, i) => X(i).toFixed(1) + ',' + Y(x[1]).toFixed(1));
    g += '<polygon class="ava" points="' + X(0).toFixed(1) + ',' + (H - B) + ' ' + pts.join(' ') + ' ' + X(h.length - 1).toFixed(1) + ',' + (H - B) + '"/>';
    g += '<polyline class="avl" points="' + pts.join(' ') + '"/>';
    h.forEach((x, i) => { const last = i === h.length - 1; g += '<circle class="' + (last ? 'avp last' : 'avp') + '" cx="' + X(i).toFixed(1) + '" cy="' + Y(x[1]).toFixed(1) + '" r="' + (last ? 5.5 : 3.5) + '"/>'; g += '<text class="avt" x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + x[0] + '</text>'; });
    const lx = h[h.length - 1];
    g += '<text class="avv" x="' + Math.min(X(h.length - 1), W - R - 4).toFixed(1) + '" y="' + (Y(lx[1]) - 10).toFixed(1) + '" text-anchor="end">' + fmtN(lx[1]) + ' ' + u + '</text>';
    $('#avChart').innerHTML = g;
    $('#avChart').setAttribute('aria-label', lib[avKey].n + ': mejor marca por sesión, de ' + fmtN(vals[0]) + ' a ' + fmtN(vals[vals.length - 1]) + ' ' + u);
    const delta = vals[vals.length - 1] - vals[0];
    $('#avUnit').textContent = esTiempo(avKey) ? 'Segundos máximos por sesión' : 'Peso máximo por sesión';
    $('#avFrom').textContent = 'Desde el ' + h[0][0];
    $('#avDelta').textContent = (delta >= 0 ? '+' : '') + fmtN(delta) + ' ' + u;
    const rp = num((lib[avKey].sets[0] || [])[2]) || 10;
    $('#av1rm').textContent = esTiempo(avKey) || !lx[1] ? '' : 'Tu máximo estimado para una sola repetición: ' + fmtN(Math.round(lx[1] * (1 + rp / 30) * 2) / 2) + ' kg (calculado con ' + fmtN(lx[1]) + ' kg × ' + rp + '). Es una estimación: no hace falta probarlo.';
  }
  $('#avChips').addEventListener('click', e => { const b = e.target.closest('[data-av]'); if (b) { avKey = b.dataset.av; renderAvance(); } });
  function renderRecords(){
    if (!Object.keys(hR()).length) { $('#recList').innerHTML = '<div><span class="muted" style="flex:1">Tus mejores marcas aparecen cuando registres tus series.</span></div>'; return; }
    $('#recList').innerHTML = Object.keys(hR()).map(k => {
      const h = hR()[k], b = Math.max.apply(null, h.map(x => x[1])), nuevo = h[h.length - 1][0] === hoyLbl && h[h.length - 1][1] === b && b > prevBest(k);
      return '<div><span style="flex:1;font-weight:500">' + lib[k].n + '</span>' + (nuevo ? '<span class="pill">NUEVO</span>' : '') + '<span class="num" style="font-size:22px">' + (b ? fmtN(b) + ' ' + unidad(k) : 'Corporal') + '</span></div>';
    }).join('');
  }
  renderAvance(); renderRecords();

//#bloque 130
  // ===== La sede del mes: % de socios con Mes cumplido por sede (agregado; en producción, de las entradas por molinete) =====
  const sedesMes = [ ['Sarmiento', 34], ['López y Planes', 31], ['Corrientes', 29], ['Alberdi', 27], ['Santa Ana', 24], ['Posadas', 19] ];
  const diasRestantes = () => { const d = ahora(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate(); };
  const mesNombre = () => meses[ahora().getMonth()];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const fmt1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
  const misEntrenos = () => +$('#mesCount').textContent || 0;
  const segsHtml = (n, tot) => Array.from({ length:tot }, (_, i) => '<i' + (i < n ? ' class="on"' : '') + '></i>').join('');
  const entr = n => n + (n === 1 ? ' entrenamiento' : ' entrenamientos');
  // T20: la sede del mes es una tarjeta del mural (mvSede, js/comunidad.js bloque 225); el nombre queda porque el panel de demo lo llama.
  function renderDesafios(){ if (typeof muralRender === 'function') muralRender(); }

  // ===== Mi evolución: álbum privado (fotos de ejemplo) =====
  const evFotos = [ { d:'23/07', c:['#39424f','#161b24'] }, { d:'20/08', c:['#3f4958','#161b24'] }, { d:'17/09', c:['#465163','#161b24'] }, { d:'15/10', c:['#4d596e','#161b24'] } ];
  let evSel = [0, 3];
  const silSvg = '<svg width="58%" viewBox="0 0 40 80" fill="#fff" aria-hidden="true"><circle cx="20" cy="9" r="7"/><path d="M8 20h24l-3 28h-4l-1 30h-8l-1-30h-4z"/></svg>';
  const parseDM = s => { const [d, m] = s.split('/').map(Number); return new Date(ahora().getFullYear(), m - 1, d); };
  const semanasEntre = (a, b) => { const w = Math.max(1, Math.round(Math.abs(parseDM(b) - parseDM(a)) / 6048e5)); return w + (w === 1 ? ' semana' : ' semanas'); };
  function evTile(f, i, lbl){
    return '<button class="evph" data-ev="' + i + '" aria-pressed="' + (lbl ? 'true' : 'false') + '" aria-label="Foto del ' + f.d + (lbl ? ', ' + lbl : '') + '" style="background:' + (f.src ? '#000' : 'linear-gradient(160deg,' + f.c[0] + ',' + f.c[1] + ')') + '">' +
      (f.src ? '<img src="' + f.src + '" alt="">' : '<span class="sil">' + silSvg + '</span>') + (lbl ? '<span class="sel">' + lbl + '</span>' : '') + '<span class="d">' + f.d + '</span></button>';
  }
  function renderEvol(){
    const s = evSel.slice().sort((a, b) => a - b), two = s.length === 2;
    $('#evGrid').innerHTML = evFotos.map((f, i) => evTile(f, i, two ? (i === s[0] ? 'Antes' : i === s[1] ? 'Ahora' : '') : (i === s[0] ? 'Elegida' : ''))).join('') +
      '<button class="evph add" id="evAdd" aria-label="Sumar una foto"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Sumar foto</button>';
    $('#evCmp').hidden = !two;
    if (two) { const a = evFotos[s[0]], b = evFotos[s[1]]; $('#evCmpImgs').innerHTML = evTile(a, -1, 'Antes') + evTile(b, -1, 'Ahora'); $('#evSpan').textContent = semanasEntre(a.d, b.d); }
  }
  $('#evGrid').addEventListener('click', e => {
    if (e.target.closest('#evAdd')) { $('#evFile').click(); return; }
    const t = e.target.closest('[data-ev]'); if (!t) return;
    const i = +t.dataset.ev, k = evSel.indexOf(i);
    if (k >= 0) evSel.splice(k, 1); else { evSel.push(i); if (evSel.length > 2) evSel.shift(); }
    renderEvol();
  });
  $('#evFile').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const d = ahora(), lbl = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
    evFotos.push({ d:lbl, c:['#4d596e','#161b24'], src:URL.createObjectURL(f) });
    evSel = [0, evFotos.length - 1]; e.target.value = ''; renderEvol(); toast('Foto guardada en tu álbum privado');
  });
  $('#evShare').addEventListener('click', () => { const s = evSel.slice().sort((a, b) => a - b); openStory({ type:'cmp', a:evFotos[s[0]], b:evFotos[s[1]] }); });
  $('#evBack').addEventListener('click', () => go('social'));
  $('#swProfe').addEventListener('change', e => toast(e.target.checked ? 'Lucas va a poder ver tus fotos' : 'Tus fotos son solo tuyas'));

  // ===== Historia para Instagram: imagen 1080 × 1920 armada en el teléfono =====
  const loadImg = src => new Promise(r => { if (!src) return r(null); const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
  function wrapText(x, t, cx, y, maxW, lh){ let line = ''; t.split(' ').forEach(w => { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > maxW && line) { x.fillText(line, cx, y); line = w; y += lh; } else line = test; }); if (line) x.fillText(line, cx, y); }
  function fitFont(x, t, size, fam, maxW){ x.font = 'condensed 800 ' + size + 'px ' + fam; const w = x.measureText(t).width; if (w > maxW) x.font = 'condensed 800 ' + Math.floor(size * maxW / w) + 'px ' + fam; }
  function rrect(x, px, py, w, h, r){ x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
  function coverDraw(x, im, px, py, w, h){ const s = Math.max(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s; x.drawImage(im, px + (w - iw) / 2, py + (h - ih) / 2, iw, ih); }
  async function drawStory(d){
    const cv = $('#storyCv'), x = cv.getContext('2d'), W = 1080, H = 1920;
    try { await Promise.all([document.fonts.load('900 100px "Archivo"'), document.fonts.load('500 40px "Archivo"'), document.fonts.load('700 40px "Archivo"')]); } catch(_){}
    const D = '"Archivo", "Arial Narrow", sans-serif', B = '"Archivo", system-ui, sans-serif';
    try { x.fontStretch = 'condensed'; } catch(_){}
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#0a0d12'; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W * .8, H * .2, 40, W * .8, H * .2, 950); g.addColorStop(0, 'rgba(244,0,160,.34)'); g.addColorStop(1, 'rgba(244,0,160,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); const g2 = x.createRadialGradient(W * .15, H * .85, 40, W * .15, H * .85, 900); g2.addColorStop(0, 'rgba(7,176,242,.30)'); g2.addColorStop(1, 'rgba(7,176,242,0)'); x.fillStyle = g2; x.fillRect(0, 0, W, H); 
    { const sv = [455.5, 134.8, 257.6, 289.3], sc = 300 / sv[2]; x.save(); x.translate(90, 70); x.scale(sc, sc); x.translate(-sv[0], -sv[1]); x.fillStyle = '#ffffff'; x.fill(new Path2D("M561.06 252.8L550.67 254.27C550.05 254.35 549.5 254.94 549.35 255.38L536.41 287.94L535.94 288L523.12 259.07C522.96 258.67 522.42 258.23 521.8 258.32L511.41 259.78C510.24 259.95 509.61 261.13 510.08 262.16L534.33 315.44C534.57 315.91 535.03 316.27 535.66 316.18L536.43 316.07C537.06 315.98 537.53 315.5 537.77 314.95L562.38 254.81C562.85 253.65 562.23 252.64 561.06 252.8M573.83 250.96L564.47 252.29C563.68 252.41 562.98 253.27 562.98 254.14L562.88 310.7C562.87 311.55 563.58 312.22 564.36 312.11L573.72 310.77C574.5 310.66 575.21 309.79 575.21 308.94L575.31 252.38C575.31 251.52 574.61 250.85 573.83 250.96M621.04 247.51L628.39 244.64C628.4 243.83 627.82 243.25 626.91 243.38L616.54 244.84C615.91 244.92 615.36 245.5 615.21 245.95L602.29 278.46L601.82 278.53L589.01 249.62C588.86 249.23 588.31 248.8 587.69 248.89L577.32 250.35C576.15 250.51 575.53 251.69 575.99 252.71L600.21 305.94C600.44 306.4 600.91 306.76 601.53 306.67L602.31 306.56C602.94 306.47 603.4 305.98 603.64 305.45L614.99 277.72L611.19 279.07ZM621.04 247.51M630.61 282.49L636.48 267.79L636.56 267.77L642.46 280.83ZM662.62 296L638.32 242.8C638.09 242.33 637.55 241.98 637 242.06L636.22 242.17C635.82 242.23 635.41 242.51 635.13 242.88L625.99 265.09L625.44 266.44L634.08 263.67L610.39 304.75C610.61 305.18 611.08 305.43 611.71 305.34L620.29 304.13C621.84 303.91 622.7 302.78 623.09 301.71L625.91 294.59L647.11 291.61L649.91 297.86C650.61 299.36 651.23 299.78 652.63 299.59L661.29 298.37C662.45 298.21 663.08 297.02 662.62 296M503.18 358.21L495.93 364.41L504.83 374.84L502.27 377.02L493.37 366.59L484.95 373.77L482.42 370.79L503.23 353.04L515.76 367.72L513.17 369.93ZM503.18 358.21M521.37 371.9L524.43 374.33L507.45 395.76L504.39 393.34ZM521.37 371.9M535.54 385.61L527.24 381.23L528.82 378.23L548.84 388.78L547.25 391.78L538.96 387.41L527.79 408.6L524.37 406.79ZM535.54 385.61M589.2 395.87L586.85 423.12L582.96 422.79L584.01 410.64L568.36 409.29L567.31 421.43L563.41 421.1L565.77 393.85L569.66 394.18L568.65 405.9L584.3 407.25L585.31 395.54ZM589.2 395.87M623.02 403.49C621.65 397.59 616.23 394.27 610.34 395.64C604.36 397.02 600.95 402.38 602.31 408.27C603.68 414.18 609.09 417.5 615.07 416.11C620.97 414.75 624.38 409.39 623.02 403.49M598.5 409.16C596.7 401.35 601.37 394.14 609.55 392.25C617.66 390.38 625.01 394.77 626.82 402.61C628.64 410.45 623.96 417.62 615.85 419.5C607.67 421.39 600.31 416.96 598.5 409.16M637.2 399.89L629.18 386.59L632.52 384.57L640.47 397.74C643.59 402.93 647.38 403.84 651.59 401.3C655.81 398.76 656.8 394.96 653.68 389.78L645.73 376.6L648.98 374.64L657 387.96C661.1 394.75 659.54 400.56 653.36 404.29C647.2 408 641.3 406.69 637.2 399.89M671.34 387.21L670.1 384.07C672.83 383.84 676.18 382.21 678.59 379.65C681.82 376.2 681.87 373.46 680.13 371.83C675.26 367.26 667 382.23 659.59 375.28C656.52 372.39 656.14 367.54 661.06 362.29C663.25 359.96 666.15 358.12 668.84 357.54L670.23 360.62C667.5 361.31 665.14 362.8 663.48 364.57C660.3 367.96 660.36 370.75 662.1 372.38C666.97 376.95 675.26 362.01 682.58 368.88C685.63 371.74 685.95 376.65 681.01 381.92C678.15 384.97 674.32 387 671.34 387.21M702.31 343.89L705.29 345.52L695.77 362.94L671.77 349.82L681.02 332.88L684.01 334.51L676.62 348.02L684 352.05L690.57 340.01L693.49 341.61L686.91 353.64L694.66 357.88ZM702.31 343.89M461.6 203.59L469.18 209.36L477.5 198.45L480.17 200.49L471.86 211.4L480.65 218.1L478.29 221.21L456.53 204.63L468.22 189.28L470.93 191.34ZM461.6 203.59M477.07 180.5L479.9 177.8L498.73 197.66L495.9 200.35ZM477.07 180.5M497.62 167.81L489.91 173.14L487.98 170.34L506.59 157.48L508.52 160.28L500.8 165.61L514.42 185.32L511.24 187.51ZM497.62 167.81M555.3 138.84L562.67 165.18L558.91 166.23L555.62 154.49L540.5 158.72L543.79 170.46L540.02 171.51L532.65 145.18L536.41 144.12L539.58 155.45L554.71 151.22L551.54 139.89ZM555.3 138.84M595.51 149.74C595.44 143.68 590.86 139.29 584.8 139.36C578.66 139.42 574.18 143.93 574.25 149.99C574.32 156.04 578.91 160.45 585.05 160.38C591.1 160.3 595.58 155.8 595.51 149.74M570.35 150.04C570.25 142.02 576.36 135.97 584.76 135.88C593.08 135.78 599.32 141.65 599.42 149.7C599.51 157.75 593.41 163.76 585.09 163.86C576.68 163.95 570.44 158.04 570.35 150.04M610.13 153.24L613.98 138.17L617.76 139.14L613.95 154.06C612.45 159.93 614.46 163.26 619.23 164.48C624 165.7 627.41 163.75 628.91 157.88L632.72 142.96L636.39 143.9L632.54 158.96C630.57 166.65 625.34 169.63 618.34 167.84C611.37 166.06 608.16 160.93 610.13 153.24M638.14 170.46L640.82 168.43C641.78 171 644.25 173.78 647.37 175.4C651.57 177.58 654.21 176.89 655.32 174.78C658.4 168.85 641.75 164.95 646.45 155.93C648.39 152.19 652.96 150.51 659.34 153.84C662.18 155.31 664.73 157.61 666.02 160.04L663.44 162.22C662.02 159.77 659.96 157.9 657.81 156.78C653.68 154.63 651.02 155.45 649.91 157.56C646.83 163.49 663.46 167.43 658.82 176.34C656.89 180.05 652.25 181.68 645.84 178.35C642.13 176.42 639.14 173.28 638.14 170.46M679.31 197.43L677.15 200.06L661.84 187.43L679.23 166.33L694.12 178.61L691.96 181.23L680.09 171.44L674.74 177.92L685.32 186.64L683.21 189.21L672.63 180.48L667.01 187.29ZM679.31 197.43M469.93 296.84C470.12 296.84 470.3 296.91 470.42 297.06C470.57 297.23 470.61 297.48 470.53 297.69L462.02 320.21L484.39 287.06L476.51 288.38C476.28 288.41 476.04 288.32 475.9 288.12C475.76 287.94 475.73 287.68 475.84 287.47L486.28 266.38L471.79 269.73L461.72 298.45L469.81 296.85C469.85 296.84 469.89 296.84 469.93 296.84M459.5 325.69C459.41 325.69 459.3 325.67 459.21 325.62C458.93 325.47 458.8 325.13 458.91 324.83L468.94 298.31L460.88 299.9C460.66 299.95 460.43 299.87 460.28 299.7C460.13 299.52 460.09 299.29 460.16 299.07L470.71 268.98C470.78 268.77 470.95 268.62 471.16 268.57L487.29 264.84C487.53 264.79 487.78 264.87 487.93 265.06C488.09 265.26 488.11 265.52 488 265.74L477.52 286.92L485.64 285.57C485.89 285.53 486.14 285.64 486.28 285.86C486.41 286.07 486.41 286.34 486.27 286.55L460.03 325.41C459.91 325.59 459.71 325.69 459.5 325.69M693.9 263.32C694.09 263.32 694.27 263.41 694.39 263.55C694.54 263.72 694.57 263.97 694.5 264.18L685.98 286.7L708.36 253.55L700.48 254.86C700.25 254.9 700.01 254.81 699.87 254.62C699.73 254.43 699.7 254.17 699.81 253.96L710.25 232.86L695.76 236.22L685.69 264.93L693.78 263.34C693.82 263.33 693.86 263.32 693.9 263.32M683.47 292.18C683.38 292.18 683.27 292.16 683.18 292.11C682.9 291.96 682.77 291.62 682.88 291.32L692.91 264.8L684.85 266.39C684.62 266.43 684.39 266.36 684.25 266.18C684.1 266.01 684.05 265.77 684.13 265.56L694.68 235.47C694.75 235.27 694.92 235.11 695.14 235.06L711.26 231.33C711.5 231.27 711.75 231.36 711.9 231.55C712.05 231.75 712.08 232.01 711.97 232.23L701.49 253.41L709.61 252.06C709.86 252.02 710.11 252.13 710.25 252.34C710.38 252.55 710.38 252.83 710.24 253.04L684 291.9C683.88 292.08 683.68 292.18 683.47 292.18")); x.restore(); }
    x.textAlign = 'center';
    if (d.type === 'ach') {
      const a = d.a;
      x.fillStyle = '#e7ecf3'; fitFont(x, a.big, a.big.length > 3 ? 400 : 560, D, 900); x.fillText(a.big, W / 2, 1080);
      x.fillStyle = '#f400a0'; fitFont(x, a.unit, 130, D, 900); x.fillText(a.unit, W / 2, 1230);
      x.fillStyle = '#c9d1dc'; x.font = '500 52px ' + B; wrapText(x, a.cap, W / 2, 1320, 860, 66);
    } else {
      const [ia, ib] = await Promise.all([loadImg(d.a.src), loadImg(d.b.src)]);
      const pw = 420, ph = 640, y = 470;
      [[d.a, ia, 90, 'ANTES'], [d.b, ib, W - 90 - pw, 'AHORA']].forEach(([f, im, px, lab]) => {
        x.save(); rrect(x, px, y, pw, ph, 36); x.clip();
        if (im) coverDraw(x, im, px, y, pw, ph);
        else { const gg = x.createLinearGradient(px, y, px + pw, y + ph); gg.addColorStop(0, f.c[0]); gg.addColorStop(1, f.c[1]); x.fillStyle = gg; x.fillRect(px, y, pw, ph); x.fillStyle = 'rgba(255,255,255,.35)'; x.font = '500 34px ' + B; x.fillText('Foto de ejemplo', px + pw / 2, y + ph / 2); }
        x.restore();
        x.fillStyle = lab === 'AHORA' ? '#f400a0' : '#e7ecf3'; x.font = 'condensed 800 64px ' + D; x.fillText(lab, px + pw / 2, y + ph + 90);
        x.fillStyle = '#8b95a6'; x.font = '500 40px ' + B; x.fillText(f.d, px + pw / 2, y + ph + 145);
      });
      x.fillStyle = '#e7ecf3'; fitFont(x, semanasEntre(d.a.d, d.b.d).toUpperCase(), 130, D, 900); x.fillText(semanasEntre(d.a.d, d.b.d).toUpperCase(), W / 2, 1440);
      x.fillStyle = '#c9d1dc'; x.font = '500 50px ' + B; x.fillText('de constancia', W / 2, 1515);
    }
    x.fillStyle = '#8b95a6'; x.font = '500 42px ' + B; x.fillText(d.noSede ? socNom() : socNom() + ' · Sede ' + miSede, W / 2, d.type === 'ach' ? 1520 : 1620);
    x.fillStyle = '#07b0f2'; fitFont(x, 'WELCOME TO THE CLUB', 104, D, 920); x.fillText('WELCOME TO THE CLUB', W / 2, 1770);
    x.fillStyle = '#e7ecf3'; x.font = '700 44px ' + B; x.fillText('@vivafithouse', W / 2, 1845);
  }
  function openStory(d){ $('#storyOv').hidden = false; drawStory(d); }
  $('#stShare').addEventListener('click', () => {
    const fallback = () => toast('En el celular se abre Instagram');
    try {
      $('#storyCv').toBlob(async blob => {
        try {
          const file = new File([blob], 'viva-logro.png', { type:'image/png' });
          if (navigator.canShare && navigator.canShare({ files:[file] })) { await navigator.share({ files:[file], text:'Sentite bien. @vivafithouse' }); toast('Historia lista para publicar'); }
          else fallback();
        } catch(err) { if (!err || err.name !== 'AbortError') fallback(); }
      }, 'image/png');
    } catch(_) { fallback(); }
  });
  $('#stClose').addEventListener('click', () => $('#storyOv').hidden = true);

//#bloque 190
  // Compartir la racha desde Progreso; volver desde las primeras 4 semanas
  $('#onbBack').addEventListener('click', () => go(prevScr === 'onboarding' ? 'nuevo' : prevScr));

//#bloque 240
  // ===== v32 · Sistema de metas: la semana es el paso, el mes es la meta, el mural es tu trayectoria (claude/sistema-incentivos.md) =====
  // Colores del neón del mural: literales, porque el mural es un objeto oscuro también en modo claro
  // [kit:mural] · T46 tanda 3 (8/12): de acá a [/kit:mural] (tres tramos) lo copia tools/kit_piezas.py al kit portable. Solo dibujo: nada de estado de la socia.
  const NEON = { z1:'#ffe94a', z2:'#07b0f2', z3:'#f400a0', flow:'url(#mgFlow)', blanco:'#f4f6ff', cian:'#07b0f2', mag:'#f400a0' };
  const PI_DIM = {"whey": [87.7, 97.2], "manzana": [70.7, 73.6], "botella": [43.4, 80.5], "mancuerna": [68.7, 72.6], "pesa": [75.9, 83.5], "rock": [127.4, 148.7], "reloj": [79.8, 119.9], "brazo": [117.9, 110.6], "smile": [76.4, 72.0], "yeah": [257.4, 137.6], "estallido": [90.7, 86.6], "rayoP": [62.1, 103.7], "play": [38.7, 37.9], "basquet": [120.8, 120.8], "silbato": [67.7, 45.4], "zapatilla": [108, 66], "rayo": [45.8, 93.0]};
  const TRAMO_NEON = ['z1', 'z2', 'z3', 'flow'];
  const MES_ABR = ['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE'];
  // Íconos de línea del vocabulario de las paredes de Viva (grilla de 24)
  const ICO = {
    mancuerna:'<path d="M6.5 8v8M9.5 6v12M14.5 6v12M17.5 8v8M9.5 12h5M4 10v4M20 10v4"/>',
    pesa:'<path d="M9 9V7.5a3 3 0 0 1 6 0V9"/><path d="M7.5 10.5h9l1.2 3A6 6 0 0 1 12 21a6 6 0 0 1-5.7-7.5z"/>',
    zapatilla:'<path d="M3 17v-4.5l4-1 2.5-4 3.5 3.5 4.5 1.2c2 .5 3.5 1.8 3.5 3.8z"/><path d="M3 17v1.5h18V17M8 12l1.5 1.5M10.5 10.5 12 12"/>',
    botella:'<path d="M10 2.5h4V5l1.5 2v13a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 20V7L10 5z"/><path d="M8.5 11h7"/>',
    manzana:'<path d="M12 7.5c-2-1.6-6.5-1.2-6.5 3.8 0 4.3 3 9.2 6.5 9.2s6.5-4.9 6.5-9.2c0-5-4.5-5.4-6.5-3.8z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
    corazon:'<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8 3.5C20 15.4 12 20 12 20z"/>',
    soga:'<path d="M5 3.5v5M19 3.5v5"/><path d="M5 8.5c0 9.5 14 9.5 14 0"/>',
    auriculares:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6.5" rx="1.5"/><rect x="17" y="14" width="4" height="6.5" rx="1.5"/>',
    joystick:'<path d="M6.5 8.5h11a4 4 0 0 1 3.8 5.2l-.9 3a2.5 2.5 0 0 1-4.3.8L14.6 16H9.4L8 17.5a2.5 2.5 0 0 1-4.3-.8l-.9-3A4 4 0 0 1 6.5 8.5z"/><path d="M7.5 11v3.5M5.8 12.8h3.4M15.8 12h.01M17.8 14h.01"/>',
    crono:'<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3h4M12 3v3.5M18 7l1.5-1.5"/>',
    estrella:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
    regalo:'<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C10 5 6 5 6 7.5S12 9 12 9zM12 9c2-4 6-4 6-1.5S12 9 12 9z"/>',
    smile:'<circle cx="12" cy="12" r="9"/><path d="M8.3 14.2c2 2.4 5.4 2.4 7.4 0M9 9.4v.8M15 9.4v.8"/>',
    rayo:'<path d="M13.5 2 4.5 14h7l-2 8 9-12h-7z"/>',
    trofeo:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    pin:'<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
    pulso:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    disco:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>'
  };
  // ----- T19 · El cartel del mes: doce formas fijas, una por mes (enero siempre la misma). Sin íconos ni rayo. -----
  // Cada generador recibe el ancho del nombre (tw) y su cuerpo (fs) y devuelve la forma centrada en 0,0:
  // { w, h, d (trazo del tubo), ty (ajuste vertical del nombre), dots (bombitas, solo la marquesina) }
  const FORMAS = [
    (tw, fs) => { const r = tw / 2 + 11; return { w:2 * r, h:2 * r, d:'M' + (-r) + ' 0A' + r + ' ' + r + ' 0 1 1 ' + r + ' 0A' + r + ' ' + r + ' 0 1 1 ' + (-r) + ' 0Z', ty:0 }; },                       // enero · círculo
    (tw, fs) => { const w = tw + 40, h = fs + 34; return { w:w, h:h, d:'M' + (-w / 2) + ' ' + (-h / 2) + 'H' + w / 2 + 'V' + h / 2 + 'H' + (-w / 2) + 'Z', ty:0 }; },                                          // febrero · rectángulo
    (tw, fs) => {                                                                                                                                                                                          // marzo · nube
      const w = tw + 64, h = fs + 54, a = w / 2, b = h / 2, C = [[0, 0, a * .74, b * .6], [-a * .55, -b * .06, b * .6, b * .6], [a * .56, -b * .04, b * .56, b * .56], [-a * .2, -b * .44, b * .52, b * .52], [a * .24, -b * .38, b * .46, b * .46]], yb = b * .66, P = [];
      const dentro = (x, y) => C.some(c => ((x - c[0]) / c[2]) ** 2 + ((y - c[1]) / c[3]) ** 2 <= 1);
      for (let i = 0; i < 160; i++) { const t = i / 160 * Math.PI * 2, cx = Math.cos(t), cy = Math.sin(t); let r = Math.max(a, b) * 1.2; while (r > 0 && !(dentro(cx * r, cy * r) && cy * r <= yb)) r -= .6; if (cy * r > yb || r <= 0) { r = yb / Math.max(.2, cy); } P.push([cx * r, Math.min(yb, cy * r)]); }
      return { w:a * 2 * .96, h:b * 2 * .9, d:'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z', ty:-b * .06 };
    },
    (tw, fs) => { const w = tw + 58, h = fs + 34, a = w / 2, b = h / 2, p = [[-a, 0], [-a + b, -b], [a - b, -b], [a, 0], [a - b, b], [-a + b, b]]; return { w:w, h:h, d:'M' + p.map(q => q.join(' ')).join('L') + 'Z', ty:0 }; }, // abril · hexágono
    (tw, fs) => { const w = tw + 58, h = fs + 30, r = h / 2; return { w:w, h:h, d:'M' + (-w / 2 + r) + ' ' + (-h / 2) + 'H' + (w / 2 - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (w / 2 - r) + ' ' + h / 2 + 'H' + (-w / 2 + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (-w / 2 + r) + ' ' + (-h / 2) + 'Z', ty:0 }; }, // mayo · cápsula
    (tw, fs) => { const w = tw / .56 + 6, h = fs * 2.6; return { w:w, h:h, d:'M0 ' + (-h / 2) + 'L' + w / 2 + ' 0L0 ' + h / 2 + 'L' + (-w / 2) + ' 0Z', ty:0 }; },                                              // junio · rombo
    (tw, fs) => { const w = tw + 46, h = fs + 62, a = w / 2, b = h / 2; return { w:w, h:h, d:'M' + (-a) + ' ' + (-b) + 'H' + a + 'V' + b * .14 + 'C' + a + ' ' + b * .6 + ' ' + a * .36 + ' ' + b * .86 + ' 0 ' + b + 'C' + (-a * .36) + ' ' + b * .86 + ' ' + (-a) + ' ' + b * .6 + ' ' + (-a) + ' ' + b * .14 + 'Z', ty:-b * .14 }; }, // julio · escudo
    (tw, fs) => { const w = tw + 62, h = fs + 42, a = w / 2, b = h / 2, dots = [], n = Math.round(w / 15), m = Math.round(h / 15);                                                                            // agosto · marquesina con bombitas
      for (let i = 0; i <= n; i++) { const x = -a + w * i / n; dots.push([x, -b], [x, b]); } for (let j = 1; j < m; j++) { const y = -b + h * j / m; dots.push([-a, y], [a, y]); }
      return { w:w, h:h, d:'M' + (-a) + ' ' + (-b) + 'H' + a + 'V' + b + 'H' + (-a) + 'Z', ty:0, dots:dots, fino:true }; },
    (tw, fs) => { const w = tw + 62, h = fs + 38, a = w / 2, b = h / 2, n = 9; return { w:w, h:h, d:'M' + (-a) + ' ' + (-b) + 'H' + a + 'V' + (-n) + 'A' + n + ' ' + n + ' 0 0 0 ' + a + ' ' + n + 'V' + b + 'H' + (-a) + 'V' + n + 'A' + n + ' ' + n + ' 0 0 0 ' + (-a) + ' ' + (-n) + 'Z', ty:0 }; }, // septiembre · ticket
    (tw, fs) => { const w = tw + 76, h = fs + 38, a = w / 2, b = h / 2; return { w:w, h:h, d:'M' + (-a) + ' ' + (-b) + 'H' + a + 'L' + (a - h * .34) + ' 0L' + a + ' ' + b + 'H' + (-a) + 'Z', ty:0, tx:-h * .08 }; },    // octubre · banderín
    (tw, fs) => { const w = tw + 58, h = fs + 62, a = w / 2, b = h / 2, ry = h * .46; return { w:w, h:h, d:'M' + (-a) + ' ' + b + 'V' + (-b + ry) + 'A' + a + ' ' + ry + ' 0 0 1 ' + a + ' ' + (-b + ry) + 'V' + b + 'Z', ty:b * .12 }; },    // noviembre · arco de bar
    (tw, fs) => { const w = tw + 54, h = fs + 42, a = w / 2, b = h / 2, c = h * .32, p = [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]]; return { w:w, h:h, d:'M' + p.map(q => q.join(' ')).join('L') + 'Z', ty:0 }; } // diciembre · octágono
  ];
  // Tubo de neón sobre un trazo: halo ancho, halo cercano, tubo de color y núcleo claro (las mismas capas que las letras)
  function neonPath(d, col, s, fino){
    const f = fino ? .6 : 1, a = 'd="' + d + '" fill="none" stroke-linejoin="round" stroke-linecap="round"';
    return '<g><path ' + a + ' stroke="' + col + '" stroke-width="' + (9 * s * f).toFixed(1) + '" opacity=".5" filter="url(#mgB3)"/>' +
      '<path ' + a + ' stroke="' + col + '" stroke-width="' + (6 * s * f).toFixed(1) + '" opacity=".85" filter="url(#mgB2)"/>' +
      '<path ' + a + ' stroke="' + col + '" stroke-width="' + (3.4 * s * f).toFixed(1) + '" filter="url(#mgB1)"/>' +
      '<path ' + a + ' stroke="' + col + '" stroke-width="' + (2.2 * s * f).toFixed(1) + '"/>' +
      '<path ' + a + ' stroke="#fff" stroke-width="' + (.8 * s * f).toFixed(2) + '" opacity=".95"/></g>';
  }
  // El cartel del mes: forma fija + nombre horizontal. Devuelve su dibujo (centrado en 0,0) y su caja.
  function cartelMes(m, col, k){
    const nm = MES_ABR[m], fs = 26, tw = nm.length * fs * .56, f = FORMAS[m](tw, fs);
    let g = neonPath(f.d, col, 1, f.fino);
    (f.dots || []).forEach(p => { g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.4" fill="' + (String(col).indexOf('url') === 0 ? NEON.mag : col) + '" opacity=".8" filter="url(#mgB2)"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2" fill="#fff"/>'; });
    g += '<g transform="translate(' + (f.tx || 0) + ' ' + f.ty.toFixed(1) + ')">' + neonTxt(nm, col, fs, { tl:tw }) + '</g>';
    return { w:(f.w + 16) * k, h:(f.h + 16) * k, g:'<g transform="scale(' + k + ')">' + g + '</g>' };
  }
  // Ícono chico de la forma (lista del mural y accesibilidad visual): el mismo contorno, sin neón
  function formaIco(m, col, px){
    const f = FORMAS[m](46, 16), s = Math.max(f.w, f.h) + 6;
    return '<svg width="' + px + '" height="' + px + '" viewBox="' + (-s / 2) + ' ' + (-s / 2) + ' ' + s + ' ' + s + '" aria-hidden="true"><path d="' + f.d + '" fill="none" stroke="' + col + '" stroke-width="' + (s / 11).toFixed(1) + '" stroke-linejoin="round"/></svg>';
  }
  // Escalera de fichas: semanas cumplidas acumuladas (nunca consecutivas, nunca vuelve a cero)
  const FICHAS = [
    { n:0, k:'welcome', nom:'la bienvenida', art:'la bienvenida' },
    { n:1, k:'smile', nom:'Smile', art:'tu smile' },
    { n:4, k:'yeah', nom:'YEAH!', art:'tu YEAH!' },
    { n:12, k:'rayo', nom:'Rayo', art:'tu rayo' },
    { n:24, k:'reloj', nom:'Reloj con latido', art:'tu reloj con latido' },
    { n:36, k:'mancuerna', nom:'Mancuerna', art:'tu mancuerna' },
    { n:48, k:'viva', nom:'VIVA', art:'el VIVA' }
  ];
  const SORP = { semcomp:['estallido','Primera Semana completa'], record:['brazo','Primer récord en tu objetivo'], sede:['pin','Primera vez en otra sede'], afuera:['zapatilla','Primer cardio de afuera'], inbody:['reloj','Primer InBody'] };
  // [/kit:mural]
  // Estado de la socia para el mural (simulado; en producción sale de las semanas cumplidas verificadas)
  const HOY_D = ahora(), semAtras = w => new Date(HOY_D.getTime() - w * 7 * 864e5);
  const mesAtras = k => { const d = new Date(HOY_D.getFullYear(), HOY_D.getMonth() - k, 1); return { m:d.getMonth(), y:d.getFullYear() }; };
  const MURALES = {
    nueva: () => ({ sem:0, alta:new Date(HOY_D.getTime() - 3 * 864e5), meses:[], sorp:[], prevMes:0 }),
    '3m': () => ({ sem:10, alta:semAtras(13), meses:[Object.assign(mesAtras(2), { t:1 }), Object.assign(mesAtras(1), { t:2 })], sorp:[['semcomp', semAtras(9)], ['afuera', semAtras(4)]], prevMes:2, prevW:[false, true] }),
    '1a': () => ({ sem:49, antes:23, mesesAntes:[[11,0],[10,1],[8,1],[7,2]].map(([k, t]) => Object.assign(mesAtras(k), { t:t })), alta:semAtras(54),   /* T-R v193: antes, lo anterior a las 26 semanas de entradas (historia de EVO; fuera de Uso real) */ meses:[[11,0],[10,1],[8,1],[7,2],[6,2],[4,2],[3,3],[2,3],[1,3]].map(([k, t]) => Object.assign(mesAtras(k), { t:t })), sorp:[['semcomp', semAtras(50)], ['afuera', semAtras(44)], ['inbody', semAtras(41)], ['record', semAtras(30)], ['sede', semAtras(12)]], prevMes:2, prevW:[true, false] })
  };
  var MURK = '3m', MUR = Object.assign(MURALES['3m'](), { cerrado:false }), muralLista = false, muralNuevo = null;
  // Semanas cumplidas acumuladas: las cerradas + la de esta semana si ya está cumplida
  // T-R v193 (ítem 1): las semanas y los meses cumplidos salen de las entradas (semCerradas, comun.js), no de un número fijo del escenario
  function cumpl(){
    const uso = usoOn(), W = semCerradas(26), off = (todayWd + 6) % 7, viejo = altaDa() > off + 7 * 26;
    const sem = W.filter(x => x.cu).length + (!uso && MUR && MUR.antes || 0);
    const G = {}; W.forEach(x => { const k = x.th.getFullYear() * 12 + x.th.getMonth(); const g = G[k] = G[k] || { m:x.th.getMonth(), y:x.th.getFullYear(), c:0, w:99 }; if (x.cu) g.c++; g.w = Math.min(g.w, x.w); });
    const hoyK = ahora().getFullYear() * 12 + ahora().getMonth(), ks = Object.keys(G).map(Number).sort((a, b) => a - b);
    let ser = []; try { ser = letSerie(); } catch (_) {}
    const out = (!uso && MUR && MUR.mesesAntes || []).map(x => Object.assign({}, x));
    ks.forEach((k, i) => { if (k === hoyK || (i === 0 && viejo)) return; const g = G[k]; if (g.c >= 3) out.push({ m:g.m, y:g.y, t:ser.length ? letTramo(ser[ser.length - 1 - g.w] || 0) : 1 }); });   // un mes se cumple con 3 semanas en la meta
    if (MUR && mesMarcas() >= 3) { let t = 1; try { t = letEstado().ci; } catch (_) {} out.push({ m:ahora().getMonth(), y:ahora().getFullYear(), t:t }); }   // el mes en curso, como TU MES
    return { sem:sem, meses:out };
  }
  const semAcum = () => MUR ? cumpl().sem + (semCumplida() ? 1 : 0) : 0;
  function muralDesde(){   // de cuándo es el mural: del alta; en Uso real, de la primera entrada que tiene la app
    if (usoOn()) { const d = Math.max.apply(null, [0].concat([...entrenoDia])), f = diaAtras(d); return 'Desde tu primera entrada anotada, en ' + meses[f.getMonth()] + ' de ' + f.getFullYear(); }
    const al = MUR.alta; return 'Desde tu alta, en ' + meses[al.getMonth()] + ' de ' + al.getFullYear();
  }
  function fichaProx(){ if (!MUR) return null; const n = semAcum(); let f = FICHAS.find(x => x.n > n); if (!f) { const k = Math.floor(n / 48) + 1; f = { n:k * 48, k:'viva', nom:(k === 2 ? 'tu segundo VIVA' : 'tu VIVA número ' + k), art:(k === 2 ? 'tu segundo VIVA' : 'tu VIVA número ' + k) }; } return { f:f, falta:f.n - n, art:f.art }; }
  // El mes: semanas cumplidas que ya cerraron en este mes + la actual si está cumplida (cada semana cuenta para el mes de su jueves)
  function mesMarcas(){ if (!MUR) return 0; return MUR.cerrado ? 4 : Math.min(4, mesPrev().length + (semCumplida() ? 1 : 0)); }   // T41: de las entradas, como Inicio   // T37: como Inicio (T38): sin entradas en 4 semanas, sin semanas cumplidas
  function mesHtml(){
    if (!MUR) return '';
    const n = mesMarcas(), c = eqFlow ? 'url(#mmFlow)' : eqCol, dk = !$('.app').matches('[data-mode="light"]');
    let d = '<svg width="58" height="12" viewBox="0 0 58 12" aria-hidden="true"><defs><linearGradient id="mmFlow" x1="0" x2="1"><stop offset="0" stop-color="var(--z1)"/><stop offset=".5" stop-color="var(--z2)"/><stop offset="1" stop-color="var(--z3)"/></linearGradient>' + (dk ? '<filter id="mmGl" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2"/></filter>' : '') + '</defs>';
    for (let i = 0; i < 4; i++) { const cx = 6 + i * 15.3;
      d += i < n ? (dk ? '<circle cx="' + cx + '" cy="6" r="5" fill="' + c + '" opacity=".7" filter="url(#mmGl)"/>' : '') + '<circle cx="' + cx + '" cy="6" r="4.4" fill="' + c + '"/>' + (dk ? '<circle cx="' + cx + '" cy="6" r="1.6" fill="#fff" opacity=".7"/>' : '')
                 : '<circle cx="' + cx + '" cy="6" r="4.2" fill="' + c + '" fill-opacity=".1" stroke="' + c + '" stroke-opacity=".35" stroke-width="1.1"/>'; }
    return '<button class="mesHit" id="mesHit" aria-label="' + Cap(mesNombre()) + ': ' + (n >= 3 ? 'Mes cumplido, ' + n + ' semanas cumplidas' : n + ' de 3 semanas cumplidas para tu Mes cumplido') + '. Ver tu mural.">' + MES_ABR[HOY_D.getMonth()] + d + '</svg></button>';
  }

  // ----- El mural: papel tapiz de íconos apagados + piezas de neón en collage -----
  // [kit:mural] · el neón, el papel tapiz, las piezas
  function rnd(seed){ let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  // Papel tapiz: el patrón oficial de Viva (manual, p. 15), apagado: línea fina y baja opacidad
  function tapiz(W, H, seed){
    const th = W * 595 / 842; let g = '<g style="color:#d9dcff" opacity=".15">';
    for (let k = 0, y = -th * (seed % 3) * .12; y < H; k++, y += th)
      g += (k % 2 ? [-W / 2, W / 2] : [0]).map(x => '<use href="#patViva" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + W + '" height="' + th.toFixed(1) + '"/>').join('');
    return g + '</g>';
  }
  // Neón con los íconos del manual: halo ancho, halo cercano, tubo de color y brillo claro
  function neonSym(k, col, sz){
    const d = PI_DIM[k], sc = sz / Math.max(d[0], d[1]), w = d[0] * sc, h = d[1] * sc, fl = String(col).indexOf('url') === 0;
    const u = (c, ex) => '<use href="#pi-' + k + '" x="' + (-w / 2).toFixed(1) + '" y="' + (-h / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" style="color:' + c + '"' + ex + '/>';
    return '<g>' + u(fl ? NEON.cian : col, ' filter="url(#mgB3)" opacity=".55"') + u(fl ? NEON.mag : col, ' filter="url(#mgH)" opacity=".9"') + u(fl ? NEON.mag : col, ' filter="url(#mgB2)" opacity=".8"') + u(fl ? NEON.z1 : col, ' filter="url(#mgB1)" opacity=".9"') + u(fl ? NEON.cian : col, '') + u('#fff', ' opacity=".4"') + '</g>';
  }
  const neonAny = (k, col, sz) => PI_DIM[k] ? neonSym(k, col, sz) : neonIco(k, col, sz / 24);
  // Ícono chico para listas: el del manual si existe, si no, el de línea
  const icoSm = (k, col, px) => PI_DIM[k] ? '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#pi-' + k + '" width="24" height="24" style="color:' + col + '"/></svg>'
    : '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[k] + '</svg>';
  // Neón: halo ancho, halo cercano, tubo de color y núcleo claro
  function neonIco(k, col, sc){
    const t = ICO[k];
    return '<g fill="none" stroke="' + col + '" stroke-linecap="round" stroke-linejoin="round" transform="scale(' + sc + ') translate(-12 -12)">' +
      '<g filter="url(#mgB3)" opacity=".5" stroke-width="5">' + t + '</g><g filter="url(#mgB2)" opacity=".8" stroke-width="3.6">' + t + '</g><g filter="url(#mgB1)" opacity=".9" stroke-width="2">' + t + '</g><g stroke-width="1.5">' + t + '</g><g stroke="#fff" stroke-width=".55" opacity=".8">' + t + '</g></g>';
  }
  // Letras de los logros: "cartel" = letra hueca de tubo de neón encendido con halo (como el cartel WELCOME TO THE CLUB); "relleno" = letra llena con brillo
  var MUR_TXT = 'cartel';
  function neonTxt(txt, col, fs, opt){
    opt = opt || {};
    if (MUR_TXT === 'cartel') {
      const c = 'x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Archivo, Arial Narrow, sans-serif" font-stretch="75%" font-weight="800" font-size="' + fs + '" letter-spacing="' + (fs * .05).toFixed(1) + '" fill="none" stroke-linejoin="round"' + (opt.tl ? ' textLength="' + opt.tl.toFixed(1) + '" lengthAdjust="spacingAndGlyphs"' : '');
      const tube = opt.white ? '#fff' : col;
      return '<g><text ' + c + ' stroke="' + col + '" stroke-width="' + (fs * .34).toFixed(1) + '" opacity=".5" filter="url(#mgB3)">' + txt + '</text>' +
        '<text ' + c + ' stroke="' + col + '" stroke-width="' + (fs * .22).toFixed(1) + '" opacity=".85" filter="url(#mgB2)">' + txt + '</text>' +
        '<text ' + c + ' stroke="' + col + '" stroke-width="' + (fs * .11).toFixed(1) + '" filter="url(#mgB1)">' + txt + '</text>' +
        '<text ' + c + ' stroke="' + tube + '" stroke-width="' + (fs * .07).toFixed(1) + '">' + txt + '</text>' +
        '<text ' + c + ' stroke="#fff" stroke-width="' + (fs * .028).toFixed(2) + '" opacity=".95">' + txt + '</text></g>';
    }
    const a = 'x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Archivo, Arial Narrow, sans-serif" font-stretch="75%" font-weight="700" font-size="' + fs + '" letter-spacing="' + (opt.ls || 1) + '"';
    const fill = opt.white ? '#fff' : col;
    return '<g><text ' + a + ' fill="none" stroke="' + col + '" stroke-width="' + (fs * .3).toFixed(1) + '" opacity=".45" filter="url(#mgB3)">' + txt + '</text><text ' + a + ' fill="none" stroke="' + col + '" stroke-width="' + (fs * .16).toFixed(1) + '" opacity=".75" filter="url(#mgB2)">' + txt + '</text>' +
      '<text ' + a + ' fill="none" stroke="' + col + '" stroke-width="' + (fs * .06).toFixed(1) + '" opacity=".85" filter="url(#mgB1)">' + txt + '</text>' +
      '<text ' + a + ' fill="' + fill + '">' + txt + '</text>' + (opt.white ? '' : '<text ' + a + ' fill="#fff" opacity=".28">' + txt + '</text>') + '</g>';
  }
  // Cada pieza: su dibujo (centrado en 0,0), su caja aproximada y su texto
  function pieza(e, big){
    const k = big ? 1.28 : 1;
    if (e.tipo === 'mes') return cartelMes(e.m, NEON[TRAMO_NEON[e.t]], k);
    if (e.tipo === 'ficha') {
      const f = e.f;
      if (f.k === 'welcome') return { w:178 * k, h:62 * k, g:'<g transform="translate(0 -14)">' + neonTxt('WELCOME', NEON.cian, 30 * k, { white:true, ls:3 }) + '</g><g transform="translate(0 ' + (17 * k) + ')">' + neonTxt('TO THE CLUB', NEON.mag, 18 * k, { white:true, ls:2 }) + '</g>' };
      if (f.k === 'yeah') return { w:112 * k, h:60 * k, g:neonSym('yeah', NEON.mag, 112 * k) };
      if (f.k === 'viva') {
        let b = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'; const pts = [];
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = (i % 2 ? 40 : 62) * k; pts.push((Math.cos(a) * r * 1.35).toFixed(1) + ',' + (Math.sin(a) * r * .72).toFixed(1)); }
        const poly = '<polygon points="' + pts.join(' ') + '"/>';
        b += '<g stroke="' + NEON.mag + '" stroke-width="3" opacity=".55" filter="url(#mgB2)">' + poly + '</g><g stroke="' + NEON.mag + '" stroke-width="1.8">' + poly + '</g><g stroke="#fff" stroke-width=".6" opacity=".7">' + poly + '</g>';
        b += '<g transform="scale(.8)" stroke="' + NEON.cian + '" stroke-width="1.6" opacity=".9"><polygon points="' + pts.map(q => q.split(',').map(v => (v * 0.62).toFixed(1)).join(',')).join(' ') + '"/></g></g>';
        const lw = 118 * k, lh = 57.5 * k, lu = (c, ex) => '<use href="#vLogo" x="' + (-lw / 2).toFixed(1) + '" y="' + (-lh / 2).toFixed(1) + '" width="' + lw.toFixed(1) + '" height="' + lh.toFixed(1) + '" style="color:' + c + '"' + ex + '/>';
        return { w:170 * k, h:96 * k, g:b + lu(NEON.cian, ' filter="url(#mgB2)" opacity=".85"') + lu(NEON.cian, ' filter="url(#mgB1)"') + lu('#fff', '') };
      }
      const col = { smile:NEON.cian, rayo:NEON.cian, corazon:NEON.mag, reloj:NEON.mag, mancuerna:NEON.blanco }[f.k];
      return { w:64 * k, h:64 * k, g:neonAny(f.k, col, 60 * k) };
    }
    return { w:32 * k, h:32 * k, g:neonAny(SORP[e.s][0], NEON.mag, 30 * k) };
  }
  // [/kit:mural]
  // Logros con fecha, del más nuevo al más viejo
  function muralEventos(){
    const ev = [];
    const C = cumpl(), nS = semAcum(), uso = usoOn();
    FICHAS.forEach(f => { if (f.n <= nS) ev.push({ tipo:'ficha', f:f, d:f.n === 0 ? MUR.alta : new Date(MUR.alta.getTime() + Math.round(f.n * 7 * 1.08) * 864e5), id:'f' + f.n }); });
    C.meses.forEach(m => ev.push({ tipo:'mes', m:m.m, y:m.y, t:m.t, d:new Date(m.y, m.m + 1, 0), id:'m' + m.y + '-' + m.m }));
    if (!uso) MUR.sorp.forEach(([k, d]) => { if (d >= MUR.alta && (k !== 'semcomp' || nS > 0)) ev.push({ tipo:'sorp', s:k, d:d, id:'s' + k }); });   // T-R v193: solo lo que es suyo
    ev.sort((a, b) => b.d - a.d);
    const h = ev.findIndex(e => e.tipo !== 'sorp'); if (h > 0) ev.unshift(ev.splice(h, 1)[0]);
    return ev;
  }
  // [kit:mural] · cartel, collage y Fichas: la pieza se dibuja acá y se copia al kit
  function mgDefs(){ return '<defs><filter id="mgB1" filterUnits="userSpaceOnUse" x="-300" y="-160" width="600" height="320"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="mgB2" filterUnits="userSpaceOnUse" x="-300" y="-160" width="600" height="320"><feGaussianBlur stdDeviation="5"/></filter><filter id="mgB3" filterUnits="userSpaceOnUse" x="-400" y="-240" width="800" height="480"><feGaussianBlur stdDeviation="11"/></filter><filter id="mgH" filterUnits="userSpaceOnUse" x="-300" y="-160" width="600" height="320"><feMorphology operator="dilate" radius="1.6"/><feGaussianBlur stdDeviation="3.5"/></filter><linearGradient id="mgFlow" x1="0" x2="1"><stop offset="0" stop-color="#ffe94a"/><stop offset=".5" stop-color="#07b0f2"/><stop offset="1" stop-color="#f400a0"/></linearGradient></defs>'; }
  // Una pieza sola (cartel chico o Ficha), con sus filtros: para el kit y para TU MES
  function piezaSvg(e, big){ const q = pieza(e, big), w = Math.ceil(q.w + 24), h = Math.ceil(q.h + 24); return '<svg viewBox="' + (-w / 2) + ' ' + (-h / 2) + ' ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + evNombre(e) + '">' + mgDefs() + q.g + '</svg>'; }
  const evNombre = e => e.tipo === 'mes' ? Cap(meses[e.m]) + ' · Mes cumplido' : e.tipo === 'ficha' ? (e.f.n === 0 ? 'Bienvenida · Welcome to the club' : e.f.n + (e.f.n === 1 ? ' semana cumplida' : ' semanas cumplidas') + ' · ' + e.f.nom) : SORP[e.s][1];
  const evFecha = e => meses[e.d.getMonth()].slice(0, 3) + ' ' + e.d.getFullYear();
  function muralSvg(evs, W, seed){
    // Collage: filas con piezas levemente giradas; la más nueva, más grande y más brillante
    const R = rnd(seed + 7), rows = []; let row = [], rw = 0;
    const ps = evs.map((e, i) => Object.assign({ e:e, big:i === 0 && evs.length > 1 }, pieza(e, i === 0 && evs.length > 1)));
    ps.forEach(pc => { const gap = 16 + R() * 10; if (row.length && rw + gap + pc.w > W - 24) { rows.push(row); row = []; rw = 0; } rw += (row.length ? gap : 0) + pc.w; pc.gap = gap; row.push(pc); });
    if (row.length) rows.push(row);
    let y = 26, g = '';
    rows.forEach(r => {
      const h = Math.max.apply(null, r.map(x => x.h)), tot = r.reduce((a, x, i) => a + x.w + (i ? x.gap : 0), 0);
      let x = (W - tot) / 2 + (R() - 0.5) * 12;
      r.forEach((pc, i) => {
        if (i) x += pc.gap; const cx = x + pc.w / 2, cy = y + h / 2 + (R() - 0.5) * 10, rot = (R() - 0.5) * 12;
        g += '<g class="mpz' + (muralNuevo === pc.e.id ? ' mnew' : '') + '" opacity="' + (pc.big || evs.length === 1 ? 1 : .95) + '" transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + rot.toFixed(1) + ')">' + pc.g + '</g>';
        x += pc.w;
      });
      y += h + 22;
    });
    const H = Math.max(evs.length === 1 ? 220 : 280, y + 10);
    // Si hay una sola pieza (socia nueva), va centrada en la pared
    if (evs.length === 1) g = g.replace(/translate\(([\d.]+) ([\d.]+)\) rotate/, (m0, a) => 'translate(' + a + ' ' + (H / 2).toFixed(1) + ') rotate');
    return '<svg viewBox="0 0 ' + W + ' ' + H.toFixed(0) + '" role="img" aria-label="Tu mural VIVA: ' + evs.map(evNombre).join('; ') + '">' + mgDefs() + '' +
      tapiz(W, H, seed) + g + '</svg>';
  }
  // [/kit:mural]
  function renderMural(){
    if (typeof TODOS === 'function' && TODOS()) { mdRender(); return; } { const sc = $('#muralScr'); if (sc) sc.classList.remove('mdt'); const n = $('#mdNew'); if (n) n.hidden = true; }
    const evs = muralEventos(), fx = fichaProx();
    $('#mural').innerHTML = muralSvg(evs, 360, 11);
    $('#semAcum').textContent = semAcum();
    $('#muralNext').innerHTML = '<svg width="16" height="22" viewBox="0 0 16 24" aria-hidden="true" style="flex-shrink:0"><path d="M6.93 1.64 L13.48 0.00 L9.62 8.71 L12.82 8.18 L2.52 24.00 L6.24 13.20 L3.05 13.83 Z" fill="var(--yel)"/></svg><span>' +
      (semAcum() === 0 ? 'Tu primera ficha es <b>el smile</b>: se enciende con tu primera semana cumplida.' : 'Tu próxima ficha: <b>' + fx.f.nom + '</b>. Llevás ' + (fx.f.n - fx.falta) + ' de ' + fx.f.n + ' semanas cumplidas.') + '</span>';
    $('#muralList').innerHTML = evs.map(e => '<div><span class="mli">' + (e.tipo === 'mes' ? formaIco(e.m, e.t === 3 ? '#07b0f2' : NEON[TRAMO_NEON[e.t]], 28) : e.tipo === 'ficha' ? icoSm({ welcome:'regalo', smile:'smile', yeah:'yeah', rayo:'rayo', corazon:'corazon', reloj:'reloj', mancuerna:'mancuerna', viva:'rayo' }[e.f.k], '#07b0f2', 28) : icoSm(SORP[e.s][0], '#f400a0', 24)) + '</span>' +
      '<span class="stack" style="gap:2px;flex:1;min-width:0"><span style="font-weight:700">' + evNombre(e) + '</span><span class="small muted">' + Cap(evFecha(e)) + (e.tipo === 'mes' ? ' · terminaste en ' + zonas()[e.t][1] : '') + '</span></span><button data-mshare="' + e.id + '">Compartir</button></div>').join('');
    $('#muralList').hidden = !muralLista; $('#mural').hidden = muralLista;
    $('#muralLista').textContent = muralLista ? 'Ver el mural' : 'Ver como lista';
  }
  function shareEv(e){
    const a = e.tipo === 'mes' ? { big:MES_ABR[e.m], unit:'MES CUMPLIDO', cap:'3 semanas cumplidas en el mes', feedT:'Mes cumplido' }
      : e.tipo === 'ficha' ? (e.f.n === 0 ? { big:'VIVA', unit:'ARRANQUÉ ⚡', cap:'empecé mi mural VIVA', feedT:'Bienvenida' } : { big:String(e.f.n), unit:(e.f.n === 1 ? 'SEMANA CUMPLIDA' : 'SEMANAS CUMPLIDAS') + ' ⚡', cap:'mi ficha VIVA: ' + e.f.nom.toLowerCase(), feedT:e.f.n + ' semanas cumplidas' })
      : { big:'⚡', unit:SORP[e.s][1].toUpperCase(), cap:'en mi mural VIVA', feedT:SORP[e.s][1] };
    openStory({ type:'ach', a:a, noSede:true });
  }
  $('#muralLista').addEventListener('click', () => { muralLista = !muralLista; renderMural(); });
  $('#muralList').addEventListener('click', e => { const b = e.target.closest('[data-mshare]'); if (!b) return; const ev = muralEventos().find(x => x.id === b.dataset.mshare); if (ev) shareEv(ev); });
  $('#muralShare').addEventListener('click', () => { const nm = cumpl().meses.length;
    openStory({ type:'ach', a:{ big:String(semAcum()), unit:'SEMANAS CUMPLIDAS ⚡', cap:'mi mural VIVA' + (nm ? ': ' + nm + (nm === 1 ? ' mes cumplido' : ' meses cumplidos') : ''), feedT:'Mi mural VIVA' }, noSede:true }); });
  document.addEventListener('click', e => { if (e.target.closest('#mesHit')) { renderMural(); go('muralScr'); setTimeout(() => { const c = $('#muralCard'); if (c) c.scrollIntoView({ block:'start' }); }, 30); } });

//#bloque 260
  // ----- El momento del cartel: al cerrarse un Mes cumplido -----
  function abrirCartel(e){
    const pc = pieza(e, true), W = 340, H = 190;
    $('#cartelWall').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs><filter id="mgB1" filterUnits="userSpaceOnUse" x="-300" y="-160" width="600" height="320"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="mgB2" filterUnits="userSpaceOnUse" x="-300" y="-160" width="600" height="320"><feGaussianBlur stdDeviation="5"/></filter><filter id="mgB3" filterUnits="userSpaceOnUse" x="-400" y="-240" width="800" height="480"><feGaussianBlur stdDeviation="11"/></filter><filter id="mgH" filterUnits="userSpaceOnUse" x="-300" y="-160" width="600" height="320"><feMorphology operator="dilate" radius="1.6"/><feGaussianBlur stdDeviation="3.5"/></filter><linearGradient id="mgFlow" x1="0" x2="1"><stop offset="0" stop-color="#ffe94a"/><stop offset=".5" stop-color="#07b0f2"/><stop offset="1" stop-color="#f400a0"/></linearGradient></defs>' +
      tapiz(W, H, 29) + '<g class="cpiece" transform="translate(' + W / 2 + ' ' + H / 2 + ')">' + pc.g + '</g></svg>';
    $('#cartelTag').innerHTML = '<span>¡Mes cumplido!</span>';
    $('#cartelTxt').textContent = Cap(meses[e.m]) + ': 3 semanas cumplidas. Terminaste el mes en ' + zonas()[e.t][1] + ' y tu cartel ya está encendido en tu mural.';
    $('#cartelBen').hidden = true;
    $('#cartelOv').hidden = false; $('#cartelOv').dataset.ev = e.id;
  }
  $('#cartelX').addEventListener('click', () => { $('#cartelOv').hidden = true; });
  $('#cartelMural').addEventListener('click', () => { $('#cartelOv').hidden = true; renderMural(); go('progreso'); });
  $('#cartelShare').addEventListener('click', () => { const ev = muralEventos().find(x => x.id === $('#cartelOv').dataset.ev); if (ev) shareEv(ev); });


//#bloque 334
  // ===== T12 · Progreso: el informe del profe (constancia, volumen por zona contra la banda, equilibrio, fuerza, evolución, lo que dice tu profe, fichas VIVA) =====
  // Fuentes: entries (entrenoDia), series registradas (hR() + lib[k].sets), músculos de la ficha (lib[k].mus cuenta 1, sec cuenta ½), banda por objetivo (OBJ) con ajuste del profe (simulado), InBody (IB), comentario del profe (simulado; en producción, tablero del profe, E6).
  const ZONAS_PR = [['piernas', 'Piernas', ['cuads', 'gluteos', 'isquios']], ['espalda', 'Espalda', ['dorsales', 'trapecio']], ['pecho', 'Pecho', ['pecho']], ['hombros', 'Hombros', ['hombros']], ['brazos', 'Brazos', ['biceps', 'triceps', 'antebrazo']], ['abdomen', 'Abdomen', ['abdomen']]];
  const zonaDe = m => (ZONAS_PR.find(z => z[2].includes(m)) || [null])[0];
  // Empuje / tracción (tren superior) y superior / inferior, por ejercicio
  const EJ_CLASE = { press:['empuje', 'sup'], remo:['traccion', 'sup'], jalon:['traccion', 'sup'], curl:['traccion', 'sup'], sentadilla:[null, 'inf'], puente:[null, 'inf'], plancha:[null, null] };
  // Bandas por objetivo: series por semana por zona (Schoenfeld 2017; Baz-Valle 2022; ACSM 2009). El profe ajusta por socio o por zona.
  const BANDA_OBJ = { bien:[4, 10], forma:[6, 12], ver:[8, 14], musc:[10, 20], rend:[8, 16] };
  var BANDA_PROFE = { piernas:[8, 14] }; // simulado: el profe subió Piernas (solo cuenta con las bandas validadas)
  // T37 (fila 46): el cuerpo juzga (por debajo · en tu banda · más) solo con 4 semanas de registros propios y las bandas validadas por un profe.
  // En el beta ninguna está validada (la banda por objetivo es ACSM y Schoenfeld, no un profe de Viva): BANDAS_OK es un dato supuesto del panel.
  var BANDAS_OK = false;
  function juzga(){ try { return BANDAS_OK && semReg() >= 4; } catch (_) { return false; } }
  function porQueNo(){ let s = 0; try { s = semReg(); } catch (_) {} return s < 4 ? (s === 0 && nSes() === 0 ? 'Todavía no registraste sesiones en Vivapp.' : 'Con ' + (4 - s) + (4 - s === 1 ? ' semana más' : ' semanas más') + ' de registros lo leés contra tu banda.') : 'Tu banda todavía no la validó un profe: el color dice lo que registraste, no si alcanza.'; }
  function bandaDe(z){ return BANDA_PROFE[z] || BANDA_OBJ[(OBJ[0] || 'forma')] || BANDA_OBJ.forma; }
  // Series por zona en una ventana de días [desde, hasta) contados hacia atrás
  function seriesZona(desde, hasta){
    const S = {}; ZONAS_PR.forEach(z => S[z[0]] = 0);
    Object.keys(hR()).forEach(k => hR()[k].forEach(e => { const d = diasDesde(e[0]); if (d < desde || d >= hasta) return; const n = lib[k].sets.length, P = new Set((lib[k].mus || []).map(zonaDe));
      P.forEach(z => { if (z) S[z] += n; }); new Set((lib[k].sec || []).map(zonaDe)).forEach(z => { if (z && !P.has(z)) S[z] += n / 2; }); }));
    return S;
  }
  function seriesClase(dias){
    const C = { empuje:0, traccion:0, sup:0, inf:0 };
    Object.keys(hR()).forEach(k => hR()[k].forEach(e => { if (diasDesde(e[0]) >= dias) return; const n = lib[k].sets.length, c = EJ_CLASE[k] || [null, null]; if (c[0]) C[c[0]] += n; if (c[1]) C[c[1]] += n; }));
    return C;
  }
  const semanasSin = z => { let min = 999; Object.keys(hR()).forEach(k => { const toca = (lib[k].mus || []).concat(lib[k].sec || []).some(m => zonaDe(m) === z); if (toca) hR()[k].forEach(e => min = Math.min(min, diasDesde(e[0]))); }); return min === 999 ? null : Math.floor(min / 7); };
  // Fichas validadas por el equipo VIVA (texto fijo; fuente en cada una; el dueño valida: docs/dueno.md)
  const FV = [
    ['vol', 'Cuántas series por semana', 'Para ganar músculo, entre 10 y 20 series por semana por zona rinden más que menos de 5. Para mantener lo que tenés alcanza con 4 a 6. Más de 20 no suma y cuesta recuperar.', 'ACSM 2026 (posición: ~10 o más series por grupo por semana para hipertrofia); Schoenfeld, Ogborn & Krieger 2017 (metaanálisis, 15 estudios); Baz-Valle 2022. Evidencia: posición y metaanálisis.'],
    ['frec', 'Repartir en dos días', 'Con el mismo volumen, trabajar una zona 2 veces por semana rinde igual que 1 y es más fácil de hacer bien. Si tu banda es de 16 series, 8 un día y 8 otro.', 'ACSM 2026 (con el mismo volumen, la frecuencia no cambia el resultado; todos los grupos al menos 2 días por semana); Schoenfeld, Grgic & Krieger 2019. Evidencia: posición y metaanálisis.'],
    ['carga', 'Cuándo subir la carga', 'Cuando completás todas las repeticiones del rango en todas las series con buena técnica, subí entre 2 y 10 % (en máquinas, el escalón siguiente). Si no llegás a las repeticiones mínimas, bajá.', 'ACSM 2026 (sobrecarga progresiva); ACSM 2009 (2–10 %); NSCA Essentials, regla "2 por 2". Evidencia: posición de expertos.'],
    ['fallo', 'Cerca del fallo, no al fallo', 'Terminar cada serie con 1 a 3 repeticiones en reserva da el mismo músculo que llegar al fallo y cuesta menos recuperar. Al fallo, solo si tu profe lo indica.', 'ACSM 2026 (llegar al fallo no es necesario); Grgic 2022 (metaanálisis); Refalo 2023; Morán-Navarro 2017. Evidencia: posición y metaanálisis.'],
    ['desc', 'Descanso entre series', 'Más de 60 segundos rinde más que menos; pasados los 90 no se ve diferencia en máquinas y aislamiento. En multiarticulares pesados, 2 a 3 minutos.', 'Singer 2024 (metaanálisis bayesiano); NSCA. Evidencia: metaanálisis; el tramo de 2–3 min es inferencia.'],
    ['eq', 'Empuje y tracción', 'Por cada serie de empuje (press, pecho), una de tracción (remo, jalón). Lo mismo arriba y abajo: ninguna zona queda semanas sin trabajo.', 'ACSM 2009 (selección de ejercicios); NSCA Essentials (balance muscular). Evidencia: posición de expertos, sin ensayo directo.'],
    ['pierna', 'Piernas cada semana', 'Las piernas son la mitad del cuerpo: al menos una sesión por semana con sentadilla, bisagra o prensa. Sin pierna, la fuerza general y la cadera se quedan.', 'ACSM 2026 (todos los grupos grandes al menos 2 días por semana); OMS 2020. Evidencia: posición.'],
    ['rm', 'Tu máximo estimado', 'El máximo para una repetición se estima con la fórmula de Epley: kg × (1 + repeticiones ÷ 30). Es confiable hasta 10 repeticiones; por arriba se infla. No hace falta probarlo.', 'LeSuer 1997; Reynolds 2006 (validación de fórmulas). Evidencia: estudios de validación.'],
    ['dolor', 'Dolor después de entrenar', 'El dolor muscular de 24 a 72 horas después de una sesión es normal, sobre todo con ejercicios nuevos o al fallo. Dolor en una articulación, agudo o que no baja en 3 días: avisale a tu profe.', 'Cheung 2003 (revisión); Morán-Navarro 2017. Evidencia: revisión.'],
    ['const', 'Constancia primero', 'Lo que más pesa en el resultado es seguir viniendo: el hábito tarda en promedio 2 meses en formarse, y las semanas cumplidas valen más que una sesión perfecta.', 'Singh 2024 (metaanálisis: 59–66 días); Laranjo 2021. Evidencia: metaanálisis.'],
    ['fit', 'Índice FIT', 'La bioimpedancia varía con el agua, la comida y la hora. Medite siempre en las mismas condiciones y mirá la tendencia entre mediciones, nunca una sola.', 'Kyle 2004 (ESPEN); ACSM Guidelines. Evidencia: posición.']
  ];
  const fvLink = (k, t) => '<button class="fvl" data-fv="' + k + '">' + (t || 'Ficha VIVA') + '</button>';
  const profeF = () => '<b class="prsig">' + pAut() + '</b>';
  function fvAbrir(k){ $('#fvSheet').hidden = false; const f = FV.find(x => x[0] === k); $('#fvOne').hidden = !f; $('#fvList').hidden = !!f; if (f) { $('#fvT').textContent = f[1]; $('#fvTx').textContent = f[2]; $('#fvSrc').textContent = 'Fuente: ' + f[3]; }
    else $('#fvList').innerHTML = FV.map(x => '<div><button class="fvl" data-fv="' + x[0] + '" style="flex:1;text-align:left;font-weight:500">' + x[1] + '</button><span class="muted" aria-hidden="true">›</span></div>').join(''); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-fv]'); if (b) { fvAbrir(b.dataset.fv); return; } if (e.target.closest('#prFichas')) fvAbrir(null); if (e.target.closest('#fvX') || (e.target.id === 'fvSheet')) $('#fvSheet').hidden = true; if (e.target.closest('#fvBack')) fvAbrir(null); });
  // Comentario del profe (simulado)
  const PROFE_MSGS = { arranco:{ fz:'', t:'Vi tus registros: ocho ejercicios nuevos y las series completas. Esta semana sumamos el día D. Si algo duele, me decís.' },
    habitual:{ fz:'En remo, desde la próxima: 40, 42,5 y 45 kg.', t:'Vi tus registros: en remo sentado mantenés 40 kg hace 4 sesiones con todas las repeticiones. Desde la próxima, subí en cada serie: 40, 42,5 y 45 kg. Piernas quedó corta la semana pasada: el día D también tiene sentadilla.' } };
  PROFE_MSGS.avanzado = PROFE_MSGS.habitual;
  const PROFE_MSG = { f:dmLbl(diaAtras(2)) };
  // § 11.9 · El cuerpo (v61): modelo anatómico (GLB, una malla por músculo con extras.vk = clave de Vivapp). Color continuo anclado en la banda del profe:
  // 0 = gris · por debajo = celeste (oscuro → claro) · en banda = cian → magenta · más = magenta → amarillo. Al cruzar un borde cambia de familia.
  // Género: el de EVO (members); sin dato, el masculino como neutro. Nunca se pregunta.
  const MUS_N = { cuads:'Cuádriceps', gluteos:'Glúteos', isquios:'Isquiotibiales', dorsales:'Dorsales', trapecio:'Espalda alta', pecho:'Pectoral', hombros:'Hombros', biceps:'Bíceps', triceps:'Tríceps', antebrazo:'Antebrazo', abdomen:'Abdomen' };
  var GENERO = null; // 'F' · 'M' · null (sin dato). En producción: members de EVO. Demo: panel.
  var CUERPO_MODELO = 'M'; // un solo cuerpo: el écorché tratado como maqueta (v66). El de grupos (v65) se descartó.
  const CUERPO_GLB = { M:'modelos/cuerpo-m.js', F:null, G:null }; // GLB empaquetado como script (tools/cuerpo-js.py). F: 'modelos/cuerpo-f.js' cuando se compre el modelo (dueno.md); hasta entonces, el masculino
  var MAPA = { val:{}, sem:[] };
  function seriesMus(desde, hasta){
    const M = {}; Object.keys(MUS_N).forEach(k => M[k] = 0);
    Object.keys(hR()).forEach(k => hR()[k].forEach(e => { const d = diasDesde(e[0]); if (d < desde || d >= hasta) return; const n = lib[k].sets.length;
      (lib[k].mus || []).forEach(m => { if (m in M) M[m] += n; }); (lib[k].sec || []).forEach(m => { if (m in M) M[m] += n / 2; }); }));
    return M;
  }
  const hex = c => [c >> 16 & 255, c >> 8 & 255, c & 255], mixC = (a, b, t) => { const A = hex(a), B = hex(b); return A.map((x, i) => Math.round(x + (B[i] - x) * Math.max(0, Math.min(1, t)))); };
  const C_GRIS = 0x7a828f, C_CEL0 = 0x1d4257, C_CEL1 = 0x4f9cc0, C_CIAN = 0x07b0f2, C_MAG = 0xf400a0, C_AMA = 0xffe94a, C_NOMIDE = 0x2a313c, C_HUESO = 0x3a414c;
  // valor → [r,g,b] y tramo
  function colorMus(v, b){
    if (v <= 0) return [hex(C_GRIS), 'sin'];
    if (!juzga()) return [mixC(C_CEL1, C_CIAN, 0.6), 'reg'];   // T37: lo registraste, sin juicio
    if (v < b[0]) return [mixC(C_CEL0, C_CEL1, v / b[0]), 'bajo'];
    if (v <= b[1]) return [mixC(C_CIAN, C_MAG, (v - b[0]) / Math.max(1, b[1] - b[0])), 'ok'];
    return [mixC(C_MAG, C_AMA, (v - b[1]) / Math.max(1, b[1] * 0.5)), 'alto'];
  }
  const TRAMO_TXT = { sin:'sin series en 4 semanas', bajo:'por debajo de tu banda', ok:'en tu banda', alto:'más que tu banda', reg:'lo registraste' };
  // Perfiles de demo (v67): el mismo socio en tres momentos. Series por semana por músculo, 4 semanas (vieja → nueva). Solo el cuerpo y su frase.
  var PERFIL_MAPA = null;
  const PERFILES = {
    mes:{ n:'Un mes', exp:'arranco', ej:'Rutina de inicio, cuerpo completo, 2 días',
      s:{ cuads:[2,3,3,4], gluteos:[2,2,3,3], isquios:[0,1,1,1], dorsales:[2,2,3,3], trapecio:[0,1,1,2], pecho:[2,2,3,3], hombros:[0,1,1,2], biceps:[0,0,1,1], triceps:[0,0,1,1], antebrazo:[0,0,0,0], abdomen:[2,2,2,3] } },
    seis:{ n:'6 meses', exp:'habitual', ej:'Rutina de 3 días, empuje · tracción · piernas',
      s:{ cuads:[8,9,10,9], gluteos:[7,8,8,9], isquios:[4,4,5,5], dorsales:[8,9,9,10], trapecio:[6,6,7,7], pecho:[9,9,10,10], hombros:[5,5,6,6], biceps:[6,6,7,7], triceps:[6,7,7,8], antebrazo:[1,2,2,2], abdomen:[6,6,7,7] } },
    anio:{ n:'Más de un año', exp:'avanzado', ej:'Rutina de 5 días por grupos',
      s:{ cuads:[12,13,13,14], gluteos:[11,12,12,13], isquios:[9,10,10,11], dorsales:[11,12,12,12], trapecio:[9,10,10,10], pecho:[14,15,15,16], hombros:[10,11,12,12], biceps:[12,13,14,14], triceps:[11,12,12,13], antebrazo:[5,6,6,7], abdomen:[9,10,11,11] } }
  };
  function renderMapa(x){
    const off = (todayWd + 6) % 7, PF = juzga() && PERFIL_MAPA && PERFILES[PERFIL_MAPA];   // T37: el perfil de demo solo con bandas validadas; si no, lo registrado
    let M, Z;
    if (PF) { MAPA.sem = [3, 2, 1, 0].map(i => { const o = {}; Object.keys(MUS_N).forEach(k => o[k] = PF.s[k][i]); return o; });
      M = {}; Object.keys(MUS_N).forEach(k => M[k] = PF.s[k].reduce((a, b) => a + b, 0));
      Z = {}; ZONAS_PR.forEach(z => Z[z[0]] = Math.max(...z[2].map(k => M[k] || 0))); }
    else { M = seriesMus(off + 1, off + 29); Z = seriesZona(off + 1, off + 29); MAPA.sem = [0, 1, 2, 3].map(i => seriesMus(off + 1 + 7 * i, off + 8 + 7 * i)); }
    Object.keys(MUS_N).forEach(k => MAPA.val[k] = M[k] / 4);
    $('#prMapaSem').textContent = dmLbl(diaAtras(off + 28));
    const st = z => { const v = Z[z[0]] / 4, b = bandaDe(z[0]); return v <= 0 ? 'sin' : v < b[0] ? 'bajo' : v > b[1] ? 'alto' : 'ok'; },
      de = s => ZONAS_PR.filter(z => st(z) === s).map(z => z[1].toLowerCase()), lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1];
    const P = []; if (de('ok').length) P.push(lista(de('ok')) + ' en tu banda'); if (de('bajo').length) P.push(lista(de('bajo')) + ' por debajo');
    if (de('alto').length) P.push(lista(de('alto')) + ' por encima'); if (de('sin').length) P.push(lista(de('sin')) + ' sin series');
    let fr = 'Últimas 4 semanas: ' + P.join('; ') + '.';
    if (!juzga()) {   // T37: tampoco con el perfil de demo
      const R = ZONAS_PR.filter(z => Z[z[0]] > 0).map(z => z[1].toLowerCase()); fr = (R.length ? 'Lo que registraste en 4 semanas: ' + lista(R) + '. ' : '') + porQueNo(); }
    $('#prMapaFr').textContent = fr; $('#pr3d').setAttribute('aria-label', fr);
    if (MAPA.pintar) { if (!MAPA.estado) { const cv = document.querySelector('canvas.pr3dc'); if (cv) { if (cv.parentNode !== $('#pr3d')) $('#pr3d').appendChild(cv); $('#pr3dWait').hidden = true; MAPA.resize(); } } MAPA.pintar(); } else cuerpo3D();
  }
  // Tarjeta de series del músculo
  function musAbrir(k){
    if (!MUS_N[k]) return; const v = MAPA.val[k], b = bandaDe(zonaDe(k)), tr = colorMus(v, b)[1];
    $('#msT').textContent = MUS_N[k]; $('#msN').textContent = fmtN(Math.round(v * 2) / 2);
    $('#msB').innerHTML = tr === 'reg' ? 'promedio de 4 semanas · ' + porQueNo() : 'promedio de 4 semanas · tu banda <b>' + b[0] + '–' + b[1] + '</b> · ' + TRAMO_TXT[tr];
    const mx = Math.max(b[1], ...MAPA.sem.map(S => S[k]));
    $('#msW').innerHTML = MAPA.sem.slice().reverse().map((S, i) => { const w = S[k], c = colorMus(w, b)[0];
      return '<div><span class="small muted">' + (i === 3 ? 'Semana pasada' : 'Hace ' + (4 - i) + ' sem.') + '</span><span class="msbar" data-n="' + Math.ceil(mx) + '"><i class="pvband" style="left:' + (b[0] / mx * 100).toFixed(1) + '%;width:' + ((b[1] - b[0]) / mx * 100).toFixed(1) + '%"></i><i class="msv" style="width:' + Math.max(1.5, w / mx * 100).toFixed(1) + '%;background:rgb(' + c.join(',') + ')"></i></span><b>' + fmtN(w) + '</b></div>'; }).join('');
    const ej = PERFIL_MAPA ? [PERFILES[PERFIL_MAPA].ej + ' (perfil de demo)'] : Object.keys(hR()).filter(e => (lib[e].mus || []).includes(k) || (lib[e].sec || []).includes(k)).map(e => lib[e].n + ((lib[e].mus || []).includes(k) ? '' : ' (½)'));
    $('#msE').textContent = PERFIL_MAPA ? ej[0] + '.' : ej.length ? ej.join(', ') + '. Una serie cuenta 1 si es el músculo principal y ½ si ayuda.' : 'Ningún ejercicio de tu rutina lo trabaja hoy.';
    $('#msH').innerHTML = (tr === 'reg' ? '' : tr === 'sin' ? 'No está en tu rutina de ahora. Preguntale a tu profe si es a propósito. ' : tr === 'bajo' ? 'Si sigue por debajo dos semanas más, hablalo con tu profe en la revisión. ' : tr === 'alto' ? 'Lo ve tu profe: más no siempre suma. ' : 'Está donde tu profe lo quiere. ') + fvLink('vol', 'Ficha: series por semana');
    $('#musSheet').hidden = false;
  }
  document.addEventListener('click', e => { if (e.target.closest('#msX') || e.target.id === 'musSheet') $('#musSheet').hidden = true;
    const v = e.target.closest('[data-vista]'); if (v && MAPA.vista) MAPA.vista(v.dataset.vista); });
  // Carga diferida: Progreso abre con la frase y la referencia; el modelo llega después (three.js del CDN + cargadores locales + GLB).
  function cuerpo3D(){
    const host = $('#pr3d'); if (MAPA.cargando || MAPA.esperando || MAPA.pintar) return;
    if (!host.clientWidth) { MAPA.esperando = true; const io = new IntersectionObserver(en => { if (en[0].isIntersecting && host.clientWidth) { io.disconnect(); MAPA.esperando = false; cuerpo3D(); } }); io.observe(host); return; }
    cuerpoCargar(host, () => { $('#pr3dWait').hidden = true; mapa2D(); });
    setTimeout(() => { if (!MAPA.pintar && !MAPA.estado) { $('#pr3dWait').hidden = true; mapa2D(); } }, 3000); // T12 · a los 3 s, el 2D; si el 3D llega después, lo reemplaza
  }
  function cuerpoCargar(host, falla0){
    MAPA.cargando = true; MAPA.t0 = performance.now();
    const js = (src, ok) => { let sc = document.querySelector('script[src*="' + src.split('/').pop() + '"]'); if (sc && sc.dataset.ok) return ok();
      if (!sc) { sc = document.createElement('script'); sc.src = src; document.head.appendChild(sc); } sc.addEventListener('load', () => { sc.dataset.ok = 1; ok(); }); sc.addEventListener('error', falla); };
    const falla = () => { MAPA.cargando = false; falla0(); };
    const sigue = () => js('js/vendor/three-cuerpo.js?v=' + (typeof V !== 'undefined' ? V : '61'), () => { try { armarCuerpo(host, falla, js); } catch (e) { falla(); } });
    if (window.THREE) sigue(); else js('js/vendor/three.min.js?v=' + (typeof V !== 'undefined' ? V : '72'), sigue);
  }
  function mapa2D(){ // respaldo si no carga el 3D: el mapa simple con el mismo color
    const src = $('#bodymap'), svg = $('#prMapaSvg'); if (!src) return; svg.innerHTML = src.innerHTML; svg.style.display = '';
    svg.querySelectorAll('.m').forEach(m => { const k = m.getAttribute('data-m'), c = colorMus(MAPA.val[k] || 0, bandaDe(zonaDe(k)))[0]; m.setAttribute('style', 'fill:rgb(' + c.join(',') + ')'); m.setAttribute('class', 'm'); });
    svg.onclick = e => { const m = e.target.closest('[data-m]'); if (m) musAbrir(m.getAttribute('data-m')); };
  }
  function armarCuerpo(host, falla, js){
    const T = THREE, W = host.clientWidth, H = host.clientHeight || Math.round(W * 1.2);
    const ren = new T.WebGLRenderer({ antialias:true, alpha:true }); ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); ren.setSize(W, H);
    if (ren.outputEncoding !== undefined) ren.outputEncoding = T.sRGBEncoding;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, W / H, 0.05, 30);
    // Luz blanda (v66): ambiente alta + una direccional suave desde arriba (sigue a la cámara); sin contraluz ni sombras
    scene.add(new T.AmbientLight(0xffffff, 0.72));
    const key = new T.DirectionalLight(0xffffff, 0.5); cam.add(key); key.position.set(0.4, 2.2, 0.6); scene.add(cam);
    // Gestos por dirección (v62): dedo horizontal gira; vertical desplaza la página (touch-action: pan-y); dos dedos, zoom; tocar, tarjeta. Sin OrbitControls: tomaba todo el gesto y no dejaba scrollear.
    let CY = 0.93; const CAM = { az:0, d:3.5 }, ponerCam = () => { cam.position.set(Math.sin(CAM.az) * CAM.d, CY, Math.cos(CAM.az) * CAM.d); cam.lookAt(0, CY, 0); };
    ponerCam();
    const dibujar = () => ren.render(scene, cam);
    const lin = c => new T.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear ? new T.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear() : new T.Color(c[0] / 255, c[1] / 255, c[2] / 255);
    // Maqueta de estudio (v66): todo grafito mate; el único color es el de la métrica
    const matPlano = c => new T.MeshStandardMaterial({ color:lin(hex(c)), roughness:0.9, metalness:0 });
    const M_BASE = matPlano(0x2b3139), M_SIL = matPlano(0x2f353e), M_SINSERIES = matPlano(0x4c535e), mats = {}, musMesh = [];
    const adelante = m => { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; }; adelante(M_SINSERIES); // la capa que se mide gana a la profunda (sin manchas)
    // v71: tres estados (Hoy y Músculos, en la hoja "Ver"): hoy/principal magenta · se recupera/secundario ámbar atenuado · resto grafito
    const M_HOY = adelante(new T.MeshStandardMaterial({ color:lin(hex(0xf400a0)), emissive:lin(hex(0xf400a0)), emissiveIntensity:0.35, roughness:0.9, metalness:0 })), M_REC = adelante(matPlano(0x7a6440)), M_DEC = adelante(matPlano(0x7a2a5e)), M_RESTO = adelante(matPlano(0x3a414b));
    MAPA.resize = () => { const h = ren.domElement.parentNode, W2 = h && h.clientWidth, H2 = h && h.clientHeight; if (!W2 || !H2) return; ren.setSize(W2, H2); cam.aspect = W2 / H2; cam.updateProjectionMatrix(); dibujar(); };
    const M_BORDE = new T.LineBasicMaterial({ color:0x07b0f2, transparent:true, opacity:0.3, depthWrite:false });
    const loader = new T.GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    const url = CUERPO_MODELO === 'G' ? CUERPO_GLB.G : (GENERO === 'F' && CUERPO_GLB.F) || CUERPO_GLB.M;
    const b64buf = s => { const b = atob(s), u8 = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i); return u8.buffer; };
    const cargar = (u, otra) => js(u + '?v=' + (typeof V !== 'undefined' ? V : '61'), () => { const G = (u.match(/cuerpo-(\w)\.js/) || [0, 'm'])[1].toUpperCase(), data = window['CUERPO_GLB_' + G]; if (!data) return otra ? cargar(otra) : falla(); loader.parse(b64buf(data), '', g => {
      const raiz = g.scene; scene.add(raiz);
      // encuadre según el modelo (el écorché tiene cabeza; el de grupos termina en el cuello)
      const bx = new T.Box3().setFromObject(raiz), alto = bx.max.y - bx.min.y; CY = bx.min.y + alto * 0.5; CAM.d = (alto / 2) * 1.08 / Math.tan(cam.fov * Math.PI / 360); ponerCam();
      // Cabeza, manos y pies: silueta, no anatomía. Se ocultan esas mallas y van formas lisas (elipsoide y cápsulas) en grafito mate.
      raiz.updateMatrixWorld(true);
      const bx1 = new T.Box3(), G3 = { cab:[], manoI:[], manoD:[], pieI:[], pieD:[] };
      raiz.traverse(o => { if (!o.isMesh) return; bx1.setFromObject(o); const cx = (bx1.min.x + bx1.max.x) / 2;
        if (bx1.min.y > bx.min.y + alto * 0.874) G3.cab.push(o);
        else if (bx1.max.y < bx.min.y + alto * 0.525 && bx1.min.y > bx.min.y + alto * 0.3 && Math.abs(cx) > alto * 0.1) G3[cx > 0 ? 'manoI' : 'manoD'].push(o);
        else if (bx1.max.y < bx.min.y + alto * 0.058) G3[cx > 0 ? 'pieI' : 'pieD'].push(o); });
      const union = L => L.reduce((b, o) => b.union(new T.Box3().setFromObject(o)), new T.Box3());
      const capsula = (r, largo) => { const pts = [], n = 10, h = Math.max(0, largo - 2 * r) / 2;
        for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; pts.push(new T.Vector2(Math.cos(a) * r, -h + Math.sin(a) * r)); }
        for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push(new T.Vector2(Math.cos(a) * r, h + Math.sin(a) * r)); }
        return new T.LatheGeometry(pts, 28); };
      const silueta = (geo, b, rot) => { const m = new T.Mesh(geo, M_SIL), c = b.getCenter(new T.Vector3()); if (rot) m.rotation.x = rot; m.position.copy(c); m.userData.silueta = 1; scene.add(m); return m; };
      G3.cab.forEach(o => o.visible = false); ['manoI', 'manoD', 'pieI', 'pieD'].forEach(k => G3[k].forEach(o => o.userData.silueta = 1)); // v67: manos y pies sin volumen agregado, en grafito
      if (G3.cab.length) { const b = union(G3.cab), s = b.getSize(new T.Vector3()); const e = silueta(new T.SphereGeometry(1, 40, 28), b); e.scale.set(s.x * 0.47, s.y * 0.5, Math.min(s.z, s.x * 1.15) * 0.5); e.position.y += s.y * 0.03; e.position.z -= s.z * 0.1; }
      // Materiales y contorno fino (1 px, cian 30 %) en los músculos que se miden
      const bordes = o => { const a = o.geometry.attributes.position, arr = a.array, f = a.normalized ? (arr instanceof Int16Array ? 1 / 32767 : arr instanceof Int8Array ? 1 / 127 : arr instanceof Uint16Array ? 1 / 65535 : arr instanceof Uint8Array ? 1 / 255 : 1) : 1;
        const pos = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { pos[i * 3] = a.getX(i) * f; pos[i * 3 + 1] = a.getY(i) * f; pos[i * 3 + 2] = a.getZ(i) * f; }
        const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.BufferAttribute(pos, 3)); if (o.geometry.index) g0.setIndex(o.geometry.index);
        const l = new T.LineSegments(new T.EdgesGeometry(g0, 40), M_BORDE); l.raycast = () => {}; o.add(l); };
      raiz.traverse(o => { if (!o.isMesh || !o.visible) return; const k = o.userData.silueta ? null : o.userData.vk || (o.parent && o.parent.userData.vk); o.userData.k = k;
        if (k) { musMesh.push(o); bordes(o); } else o.material = M_BASE; });
      MAPA.pintar = () => { const E = MAPA.estado; if (E) { musMesh.forEach(o => { const k = o.userData.k; o.material = E.hoy.includes(k) ? M_HOY : E.dec && E.dec.includes(k) ? M_DEC : E.rec.includes(k) ? M_REC : M_RESTO; }); dibujar(); return; }
        musMesh.forEach(o => { const k = o.userData.k, c = colorMus(MAPA.val[k] || 0, bandaDe(zonaDe(k))), id = c[0].join(',');
        o.material = c[1] === 'sin' ? M_SINSERIES : mats[id] || (mats[id] = adelante(new T.MeshStandardMaterial({ color:lin(c[0]), emissive:lin(c[0]), emissiveIntensity:c[1] === 'bajo' ? 0.22 : 0.38, roughness:0.9, metalness:0 }))); }); dibujar(); };
      $('#pr3dWait').hidden = true; if (host.id === 'pr3d') $('#prMapaSvg').style.display = 'none'; host.appendChild(ren.domElement); ren.domElement.className = 'pr3dc'; ren.domElement.setAttribute('role', 'img');
      MAPA.cargando = false; MAPA.ms = Math.round(performance.now() - MAPA.t0); window.VIV_CUERPO_MS = MAPA.ms; MAPA.genero = CUERPO_GLB.F && u === CUERPO_GLB.F ? 'F' : 'M';
      $('#prCred').textContent = 'Modelo provisorio, el mismo para todos' + (GENERO === 'F' ? ' (el femenino llega con la compra)' : '') + ': Écorché (Charleeh), BodyParts3D y Z-Anatomy, CC BY-SA 4.0.';
      MAPA.pintar(); if (window.demoCuerpo) demoCuerpo(); if (MAPA.alListo) { const f = MAPA.alListo; MAPA.alListo = null; f(); }
    }, () => { if (otra) cargar(otra); else falla(); }); });
    cargar(url, url !== CUERPO_GLB.M ? CUERPO_GLB.M : null);
    // Frente · Perfil · Espalda: lleva la cámara sola (sin autogiro)
    MAPA.vista = v => { const from = CAM.az; let to = { frente:0, perfil:Math.PI / 2, espalda:Math.PI }[v], t0 = performance.now();
      while (to - from > Math.PI) to -= 2 * Math.PI; while (to - from < -Math.PI) to += 2 * Math.PI;
      $$('[data-vista]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vista === v));
      const paso = () => { const p = Math.min(1, (performance.now() - t0) / 450), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        CAM.az = from + (to - from) * e; ponerCam(); dibujar(); if (p < 1) requestAnimationFrame(paso); };
      paso(); };
    const vistaCerca = () => { const a = ((CAM.az % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), V3 = [['frente', 0], ['perfil', Math.PI / 2], ['espalda', Math.PI], ['frente', 2 * Math.PI]];
      const c = V3.reduce((m, x) => Math.abs(x[1] - a) < Math.abs(m[1] - a) ? x : m); $$('[data-vista]').forEach(b => b.setAttribute('aria-pressed', Math.abs(c[1] - a) < 0.35 && b.dataset.vista === c[0])); };
    const cv = ren.domElement, P = new Map(); let pinch0 = 0, d0 = 0;
    cv.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); d0 = CAM.d; } });
    cv.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return;
      if (P.size === 1) { CAM.az -= (e.clientX - q[0]) * 0.011; ponerCam(); dibujar(); vistaCerca(); }
      P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2 && pinch0) { const [a, b] = [...P.values()]; CAM.d = Math.max(1.2, Math.min(5, d0 * pinch0 / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])))); ponerCam(); dibujar(); } });
    const fin = e => { P.delete(e.pointerId); if (P.size < 2) pinch0 = 0; };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('pointerleave', fin);
    cv.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); CAM.d = Math.max(1.2, Math.min(5, CAM.d * (1 + e.deltaY * 0.01))); ponerCam(); dibujar(); }, { passive:false });
    // Tocar (no arrastrar) un músculo abre su tarjeta
    const ray = new T.Raycaster(), v2 = new T.Vector2(); let pd = null;
    cv.addEventListener('pointerdown', e => pd = [e.clientX, e.clientY, performance.now()]);
    cv.addEventListener('pointerup', e => { if (!pd || Math.hypot(e.clientX - pd[0], e.clientY - pd[1]) > 8 || performance.now() - pd[2] > 400) return;
      const r = ren.domElement.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam);
      const hit = ray.intersectObjects(scene.children, true).find(h => h.object.visible); if (hit && hit.object.userData.k) (MAPA.estado ? cvSel(hit.object.userData.k) : musAbrir(hit.object.userData.k)); });
  }
  // ===== T12 v69 · Miniaturas del cuerpo para "Tu cuerpo hoy" (T15): frente y espalda, tres estados (hoy · se recupera · resto) =====
  // Renderizador chico propio, fuera de pantalla (no toca el visor de Progreso). Mismo modelo (CUERPO_GLB) y mismas claves de músculo (extras.vk).
  // Hoy (magenta, como el 2D) · se recupera (ámbar #b08a3e al 55 % sobre grafito) · resto, grafito mate. Sin espectro: eso es de Progreso.
  var MINI = { cache:{}, cola:[], estado:null, ms:null };
  function cuerpoMiniHoy(c, cb){
    const clave = c.hoy.slice().sort().join(',') + '|' + c.rec.filter(m => !c.hoy.includes(m)).sort().join(',') + '|' + (c.dec || []).slice().sort().join(',') + '|' + (GENERO === 'F' && CUERPO_GLB.F ? 'F' : 'M');
    if (MINI.cache[clave]) return cb(MINI.cache[clave]);
    MINI.cola.push([c, cb, clave]);
    if (MINI.estado === 'listo') return miniTanda(); if (MINI.estado === 'falla') return miniTanda();
    if (MINI.estado === 'cargando') return; MINI.estado = 'cargando'; MINI.t0 = performance.now();
    const js = (src, ok, ko) => { let sc = document.querySelector('script[src*="' + src.split('?')[0].split('/').pop() + '"]'); if (sc && sc.dataset.ok) return ok();
      if (!sc) { sc = document.createElement('script'); sc.src = src; document.head.appendChild(sc); } sc.addEventListener('load', () => { sc.dataset.ok = 1; ok(); }); sc.addEventListener('error', ko); };
    const ko = () => { MINI.estado = 'falla'; miniTanda(); }, v = typeof V !== 'undefined' ? V : '69';
    const url = (GENERO === 'F' && CUERPO_GLB.F) || CUERPO_GLB.M;
    const modelo = () => js(url + '?v=' + v, () => { try { miniArmar(window['CUERPO_GLB_' + (url.match(/cuerpo-(\w)\.js/) || [0, 'm'])[1].toUpperCase()]); } catch (e) { ko(); } }, ko);
    const vend = () => window.GLTFLoader || (window.THREE && THREE.GLTFLoader) ? modelo() : js('js/vendor/three-cuerpo.js?v=' + v, modelo, ko);
    if (window.THREE) vend(); else js('js/vendor/three.min.js?v=' + v, vend, ko);
  }
  function miniArmar(data){
    if (!data) throw new Error('sin modelo');
    const T = THREE, W = 130, H = 256, ren = new T.WebGLRenderer({ antialias:true, alpha:true, preserveDrawingBuffer:true });
    ren.setPixelRatio(2); ren.setSize(W, H); if (ren.outputEncoding !== undefined) ren.outputEncoding = T.sRGBEncoding;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(22, W / H, 0.05, 30);
    scene.add(new T.AmbientLight(0xffffff, 0.72)); const key = new T.DirectionalLight(0xffffff, 0.5); cam.add(key); key.position.set(0.4, 2.2, 0.6); scene.add(cam);
    const lin = h => new T.Color(h).convertSRGBToLinear ? new T.Color(h).convertSRGBToLinear() : new T.Color(h);
    const mat = (h, e) => new T.MeshStandardMaterial({ color:lin(h), roughness:0.9, metalness:0, emissive:e ? lin(h) : 0x000000, emissiveIntensity:e || 0 });
    const ad = m => { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; };
    const M = { base:mat(0x2b3139), sil:mat(0x2f353e), resto:ad(mat(0x3a414b)), hoy:ad(mat(0xf400a0, 0.35)), rec:ad(mat(0x7a6440)), dec:ad(mat(0x7a2a5e)) };   // T43: dec = Voy solo, el magenta apagado del 2D // rec = #b08a3e al 55 % sobre grafito
    const b = atob(data), u8 = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i);
    const loader = new T.GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    loader.parse(u8.buffer, '', g => {
      const raiz = g.scene; scene.add(raiz); raiz.updateMatrixWorld(true);
      const bx = new T.Box3().setFromObject(raiz), alto = bx.max.y - bx.min.y, CY = bx.min.y + alto * 0.5, D = (alto / 2) * 1.04 / Math.tan(cam.fov * Math.PI / 360);
      // cabeza: mismo tratamiento que Progreso (se oculta, va un elipsoide liso); manos y pies en grafito
      const cab = [], b1 = new T.Box3(); raiz.traverse(o => { if (!o.isMesh) return; b1.setFromObject(o); if (b1.min.y > bx.min.y + alto * 0.874) cab.push(o);
        else if ((b1.max.y < bx.min.y + alto * 0.525 && b1.min.y > bx.min.y + alto * 0.3 && Math.abs((b1.min.x + b1.max.x) / 2) > alto * 0.1) || b1.max.y < bx.min.y + alto * 0.058) o.userData.silueta = 1; });
      if (cab.length) { const u = cab.reduce((a, o) => a.union(new T.Box3().setFromObject(o)), new T.Box3()), s = u.getSize(new T.Vector3()), e = new T.Mesh(new T.SphereGeometry(1, 32, 22), M.sil);
        cab.forEach(o => o.visible = false); e.position.copy(u.getCenter(new T.Vector3())); e.scale.set(s.x * 0.47, s.y * 0.5, Math.min(s.z, s.x * 1.15) * 0.5); e.position.y += s.y * 0.03; e.position.z -= s.z * 0.1; scene.add(e); }
      const mus = []; raiz.traverse(o => { if (!o.isMesh || !o.visible) return; const k = o.userData.silueta ? null : o.userData.vk || (o.parent && o.parent.userData.vk); if (k) { o.userData.k = k; mus.push(o); } else o.material = M.base; });
      MINI.foto = (hoy, rec, dec) => { mus.forEach(o => o.material = hoy.includes(o.userData.k) ? M.hoy : (dec || []).includes(o.userData.k) ? M.dec : rec.includes(o.userData.k) ? M.rec : M.resto);
        const r = {}; [['frente', 0], ['espalda', Math.PI]].forEach(([n, az]) => { cam.position.set(Math.sin(az) * D, CY, Math.cos(az) * D); cam.lookAt(0, CY, 0); ren.render(scene, cam); r[n] = ren.domElement.toDataURL('image/png'); }); return r; };
      MINI.estado = 'listo'; MINI.ms = Math.round(performance.now() - MINI.t0); window.VIV_MINI_MS = MINI.ms; miniTanda();
    }, () => { MINI.estado = 'falla'; miniTanda(); });
  }
  function miniTanda(){ const L = MINI.cola.splice(0); L.forEach(([c, cb, clave]) => { if (MINI.estado !== 'listo') return cb(null); const r = MINI.cache[clave] || (MINI.cache[clave] = MINI.foto(c.hoy, c.rec, c.dec)); cb(r); }); }
  // ===== T12 v71 · "Ver": un único visor para toda la app. El canvas de Progreso se muda a la hoja y vuelve al cerrar. =====
  var VER_CNT = { hoy:0, ficha:0, sesion:0, semana:0 };
  const VER_T = { hoy:['Tu cuerpo hoy', '<i class="lp"></i>Hoy <i class="lr"></i>Se recupera'], mus:['Músculos', '<i class="lp"></i>Principal <i class="ls"></i>Secundario'], sem:['Esta semana', '<i class="lp"></i>Registrado <i class="ls"></i>Voy solo'] };   // T43
  function cvSel(k){ const E = MAPA.estado; if (!E) return; $('#cvSel').textContent = MUS_N[k] + (E.tipo === 'sem' ? (E.hoy.includes(k) ? ' · registrado esta semana' : (E.dec || []).includes(k) ? ' · Voy solo' : '') : E.hoy.includes(k) ? (E.tipo === 'mus' ? ' · principal' : ' · hoy') : E.rec.includes(k) ? (E.tipo === 'mus' ? ' · secundario' : ' · se recupera') : ''); }
  function cuerpoVer(E, origen){
    VER_CNT[origen] = (VER_CNT[origen] || 0) + 1; if (window.demoVer) demoVer();
    MAPA.estado = E; $('#cvT').textContent = E.titulo || VER_T[E.tipo][0]; $('#cvLeg').innerHTML = VER_T[E.tipo][1]; $('#cvSel').textContent = 'Deslizá para girarlo; tocá un músculo para ver su nombre.';
    $('#cvSheet').hidden = false;
    const host = $('#cvHost'), mudar = () => { const cv = document.querySelector('canvas.pr3dc'); if (!cv || $('#cvSheet').hidden) return; host.appendChild(cv); $('#cvWait').hidden = true; MAPA.resize(); const AT = ['dorsales', 'trapecio', 'triceps', 'gluteos', 'isquios']; if (MAPA.vista) MAPA.vista(E.hoy.length && E.hoy.every(k => AT.includes(k)) ? 'espalda' : 'frente'); MAPA.pintar(); };
    if (MAPA.pintar) return mudar();
    $('#cvWait').hidden = false; $('#cvWait').innerHTML = '<div class="spin" aria-hidden="true"></div><span class="small muted">Cargando tu cuerpo…</span>';
    if (MAPA.cargando) { MAPA.alListo = mudar; return; }
    setTimeout(() => { if (MAPA.pintar || $('#cvSheet').hidden || MAPA.estado !== E) return; const w = $('#cvWait'); w.innerHTML = '<svg class="bmap" viewBox="0 0 160 150" role="img" style="width:80%;max-width:320px">' + (E.tipo === 'mus' ? bmapSvg(E.hoy, E.rec, []) : E.tipo === 'sem' ? bmapSvg(E.hoy, E.dec || [], []) : bmapSvg(E.hoy, [], E.rec)) + '</svg>'; }, 3000);
    MAPA.alListo = mudar; requestAnimationFrame(() => cuerpoCargar(host, () => { const w = $('#cvWait'); if (!w.querySelector('svg')) w.innerHTML = '<svg class="bmap" viewBox="0 0 160 150" role="img" style="width:80%;max-width:320px">' + (E.tipo === 'mus' ? bmapSvg(E.hoy, E.rec, []) : E.tipo === 'sem' ? bmapSvg(E.hoy, E.dec || [], []) : bmapSvg(E.hoy, [], E.rec)) + '</svg>'; }));
  }
  function cuerpoCerrar(){
    $('#cvSheet').hidden = true; MAPA.estado = null;
    const cv = document.querySelector('canvas.pr3dc'); if (cv) { $('#pr3d').appendChild(cv); $('#pr3dWait').hidden = true; if (MAPA.vista) MAPA.vista('frente'); }
    if (MAPA.pintar) { MAPA.resize(); MAPA.pintar(); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vercuerpo]');
    if (b) { const L = s => (s || '').split(',').filter(Boolean); cuerpoVer({ hoy:L(b.dataset.hoy), rec:L(b.dataset.rec), dec:L(b.dataset.dec), tipo:b.dataset.tipo || 'hoy', titulo:b.dataset.titulo }, b.dataset.vercuerpo); return; }
    if (e.target.id === 'cvSheet' || e.target.closest('#cvX')) cuerpoCerrar();
  });
  // Miniaturas en "Músculos" (sesión y ficha de Hoy): el 2D lleva data-mini y se reemplaza cuando llegan las imágenes (sin bloquear nada)
  function miniCambiar(svg){
    if (svg.dataset.miniPedido) return; svg.dataset.miniPedido = 1;
    const L = s => (s || '').split(',').filter(Boolean), c = { hoy:L(svg.dataset.hoy), rec:L(svg.dataset.rec), dec:L(svg.dataset.dec) };
    try { cuerpoMiniHoy(c, r => { if (!r || !svg.isConnected) return; const fig = document.createElement('div'); fig.className = 'hc3d'; fig.setAttribute('role', 'img'); fig.setAttribute('aria-label', svg.getAttribute('aria-label') || '');
      fig.innerHTML = '<span><img src="' + r.frente + '" alt=""><i>Frente</i></span><span><img src="' + r.espalda + '" alt=""><i>Espalda</i></span>'; svg.replaceWith(fig); }); } catch (e) {}
  }
  new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches && n.matches('svg[data-mini]')) miniCambiar(n); n.querySelectorAll && n.querySelectorAll('svg[data-mini]').forEach(miniCambiar); }))).observe(document.body, { childList:true, subtree:true });
  function renderInforme(x, nMes){
    const hoy = ahora(), off = (todayWd + 6) % 7, m = META_SEM;
    $('#prHasta').textContent = 'Al ' + dmLbl(hoy);
    // 1. Constancia: entradas esta semana contra la meta; 8 semanas; sesiones registradas
    let c = hoyEntreno ? 1 : 0; for (let d = 1; d <= off; d++) if (entrenoDia.has(d)) c++;   // T37: la visita de hoy, cuando llegue la entrada
    const W = semWeeks(), cum = W.filter(w => w.cu).length, falta = Math.max(0, m - c), restan = 6 - off;
    const sesSem = new Set(); Object.keys(hR()).forEach(k => hR()[k].forEach(e => { if (diasDesde(e[0]) <= off) sesSem.add(e[0]); }));
    $('#prConsN').textContent = c; $('#prConsU').textContent = 'de ' + m + ' esta semana';
    $('#prConsT').innerHTML = '<b>' + cum + ' de ' + W.length + '</b> ' + (W.length === 1 ? 'semana cumplida' : 'semanas cumplidas');   // T-R v193: en la alta, las suyas
    $('#prConsS').textContent = 'Entradas por el molinete. Esta semana: ' + c + (c === 1 ? ' entrada' : ' entradas') + ', ' + sesSem.size + ' con series registradas. Tu meta la elegiste vos: ' + m + ' por semana.';
    // T12 (6/11, Dirección): sin lenguaje de déficit; se dice lo que hay
    $('#prConsH').innerHTML = (falta === 0 ? 'Meta de la semana cumplida.' : restan === 0 ? 'Esta semana viniste ' + c + (c === 1 ? ' vez' : ' veces') + '. La que viene arranca de cero.' : 'Llevás ' + c + ' de ' + m + ' esta semana. Cada vez que venís, cuenta.') + ' ' + fvLink('const', 'Ficha: constancia');
    // 2. Volumen por zona: la última semana cerrada (lunes a domingo) contra la banda; tendencia contra la semana anterior
    const S7 = seriesZona(off + 1, off + 8), S14 = seriesZona(off + 8, off + 15), tot7 = Object.values(S7).reduce((a, b) => a + b, 0), tot14 = Object.values(S14).reduce((a, b) => a + b, 0);
    $('#prVolN').textContent = fmtN(tot7); $('#prVolT').innerHTML = (tot7 === tot14 ? 'igual que' : (tot7 > tot14 ? '<b>+' : '<b>−') + fmtN(Math.abs(tot7 - tot14)) + '</b> contra') + ' la semana anterior';
    $('#prVolSem').textContent = W.length ? 'Semana del ' + W[W.length - 1].f : '';
    const mx = Math.max(24, ...ZONAS_PR.map(z => Math.max(S7[z[0]], bandaDe(z[0])[1])));
    let bajo = [], alto = []; var ZST = {};
    const J = juzga();
    $('#prVolList').innerHTML = ZONAS_PR.map(z => { const v = S7[z[0]], [lo, hi] = bandaDe(z[0]), st = !J ? 'ok' : v < lo ? 'bajo' : v > hi ? 'alto' : 'ok'; ZST[z[0]] = semanasSin(z[0]) === null ? 'sin' : st; if (st === 'bajo' && semanasSin(z[0]) !== null) bajo.push(z[1]); if (st === 'alto') alto.push(z[1]);
      return '<div class="pvz" data-z="' + z[0] + '"><span class="pvn">' + z[1] + (J && BANDA_PROFE[z[0]] ? ' <i title="Banda ajustada por tu profe">' + String(pN()).charAt(0).toUpperCase() + '</i>' : '') + '</span><span class="pvb"><i class="pvband" style="left:' + (lo / mx * 100).toFixed(1) + '%;width:' + ((hi - lo) / mx * 100).toFixed(1) + '%"></i><i class="pvv ' + st + '" style="width:' + Math.max(1.5, v / mx * 100).toFixed(1) + '%"></i></span><span class="pvs ' + st + '">' + fmtN(v) + '</span></div>'; }).join('');
    const ob = objP();
    renderMapa(x);
    $('#prVolBanda').textContent = !J ? 'La franja clara es la banda de referencia para tu objetivo (' + ob[1] + '): ' + bandaDe('x')[0] + '–' + bandaDe('x')[1] + ' series por semana. ' + porQueNo() : 'La franja clara es tu banda, validada por ' + pN() + ': ' + bandaDe('x')[0] + '–' + bandaDe('x')[1] + ' series por semana por tu objetivo (' + ob[1] + ')' + (Object.keys(BANDA_PROFE).length ? '; la ajustó en ' + Object.keys(BANDA_PROFE).map(k => ZONAS_PR.find(z => z[0] === k)[1] + ' (' + BANDA_PROFE[k].join('–') + ')').join(', ') : '') + '. Una serie cuenta 1 para el músculo principal y ½ para los secundarios.';
    $('#prVolS').textContent = J ? 'Cuántas series hizo cada zona en tu última semana cerrada. Dentro de la banda es lo que tu profe espera para tu objetivo; por debajo suele ser un día que faltó; por encima lo mira él.' : 'Cuántas series registraste de cada zona en tu última semana cerrada.';
    $('#prVolH').innerHTML = (!J ? '' : bajo.length ? bajo.join(', ') + ' por debajo de la banda. Si se repite dos semanas, hablalo con tu profe en la revisión. ' : alto.length ? alto.join(', ') + ' por encima: lo ve tu profe. ' : 'Todas las zonas de tu rutina están dentro de la banda. ') + fvLink('vol', 'Ficha: series por semana');
    // 3. Equilibrio: empuje/tracción y superior/inferior en 4 semanas; advertencias por zona con semanas
    const C = seriesClase(28), eqRow = (a, b, la, lb) => { const t = a + b || 1; return '<div class="eqr"><span class="eql">' + la + ' <b>' + fmtN(a) + '</b></span><span class="eqb"><i style="width:' + (a / t * 100).toFixed(1) + '%"></i></span><span class="eql r"><b>' + fmtN(b) + '</b> ' + lb + '</span></div>'; };
    $('#prEqBars').innerHTML = (x === 'arranco' ? '' : eqRow(C.empuje, C.traccion, 'Empuje', 'Tracción')) + eqRow(C.sup, C.inf, 'Superior', 'Inferior');
    const av = ZONAS_PR.map(z => { const w = semanasSin(z[0]); return w === null ? [z[1], 'Sin series en tu rutina', 'sin'] : w >= 2 ? [z[1], w + ' semanas sin trabajar', 'sem'] : null; }).filter(Boolean);
    $('#prEqAv').innerHTML = av.length ? av.map(a => '<div><span style="flex:1;font-weight:500">' + a[0] + '</span><span class="small ' + (a[2] === 'sin' ? 'muted' : '') + '" style="color:' + (a[2] === 'sin' ? '' : 'var(--dat)') + '">' + a[1] + '</span></div>').join('') : '<div><span class="muted" style="flex:1">Todas las zonas de tu rutina, trabajadas en las últimas 2 semanas.</span></div>';
    const rEmp = C.traccion ? Math.round(C.traccion / Math.max(1, C.empuje) * 10) / 10 : 0;
    $('#prEqS').textContent = (x === 'arranco' ? '' : 'Series de tirar contra series de empujar (' + fmtN(rEmp) + ' a 1) y ') + (x === 'arranco' ? 'Series de ' : '') + 'tren superior contra inferior en las últimas 4 semanas. Lo que una zona no trabaja en semanas, lo tiene que saber tu profe: no lo decide la app.';
    $('#prEqH').innerHTML = (av.some(a => a[2] === 'sin') ? av.filter(a => a[2] === 'sin').map(a => a[0]).join(' y ') + (av.filter(a => a[2] === 'sin').length > 1 ? ' no están' : ' no está') + ' en tu rutina de ahora. Preguntale a tu profe si es a propósito. ' : av.length ? 'Volvé a ' + av.map(a => a[0].toLowerCase()).join(' y ') + ' en tu próxima sesión del día que corresponde. ' : 'Nada que corregir esta semana. ') + fvLink('eq', 'Ficha: empuje y tracción');
    // 4. Fuerza (Avanzado): qué hago con firma
    const PM = PROFE_MSGS[x] || PROFE_MSGS.habitual;
    const NOTA = PROFE_ASIG !== false && NOTA_ON !== false && nSes() >= 3;   // T37: el comentario del profe, solo si un profe asignado lo escribió
    $('#prFzH').innerHTML = (NOTA && PM.fz ? profeF() + ': ' + PM.fz + ' ' : '') + fvLink('carga', 'Ficha: cuándo subir la carga');
    // 5. Evolución (Índice FIT, solo si se midió)
    if (nIB) { const a = IB[0], u = IBv()[nIB - 1], dm = Math.round((u.m - a.m) * 10) / 10, dg = Math.round((u.g - a.g) * 10) / 10;
      $('#prEvoN').textContent = (dm >= 0 ? '+' : '') + fmtN(dm); $('#prEvoU').textContent = 'kg de músculo desde tu punto de partida (' + a.f + ')';
      $('#prEvoT').innerHTML = 'grasa <b>' + (dg > 0 ? '+' : '') + fmtN(dg) + ' %</b> · ' + nIB + (nIB === 1 ? ' medición' : ' mediciones');
      $('#prEvoS').textContent = nIB > 1 ? 'Tu última medición InBody comparada con la primera. El titular es el músculo y la grasa, nunca el peso.' : 'Tu primera medición es el punto de partida. Desde la segunda, te comparás con vos.';
      $('#prEvoH').innerHTML = 'Próxima medición: a las 12 semanas de la última (' + dmLbl(new Date(+hoy + (84 - diasDesde(u.f)) * 864e5)) + '). Misma hora, sin comer antes. ' + fvLink('fit', 'Ficha: Índice FIT'); }
    // 6. Lo que dice tu profe: último comentario y próxima revisión
    prProfeRender(NOTA, PM);
  }

//#bloque 335
  // ===== T1 · Progreso según la experiencia (Arranco · Habitual · Avanzado; menores como Arranco) =====
  // Fuentes: entries (entrenamientos, semanas), duración de la sesión en la app (minutos), registro de series (primeras veces, avance, récords, volumen).
  var PROG_MIN = 0, INBODY_SEDE = false;   // INBODY_SEDE: no hay dato de que la sede del piloto tenga InBody; el escenario "6 meses" lo prende
  // T37 (fila 48): la tarjeta del profe. Sin profe asignado no aparece. El comentario, si lo escribió. La revisión, si Viva la asignó (gente de Viva):
  // fecha, quién y cuánto dura; desde el alta (semana 4) o, para el que ya era socio, desde su primera sesión registrada (tres semanas, R10).
  var REV_ASIG = true, PR_ESCR = false;
  function revFecha(){
    let base = null; try { if (MURK === 'nueva' && MUR) base = new Date(MUR.alta.getTime() + 28 * 864e5); else { const R = regTodas().filter(Boolean); if (R.length) base = diaAtras(Math.max.apply(null, R.map(s => s.da)) - 21); } } catch (_) {}
    const h = ahora(); h.setHours(12, 0, 0, 0); if (!base || base < h) base = new Date(h.getTime() + 7 * 864e5);
    while (base.getDay() !== 4) base = new Date(base.getTime() + 864e5); return base;
  }
  function prProfeRender(nota, PM){
    const p = PROFE_ASIG !== false ? pN() : null; $('#prProfe').hidden = !p; if (!p) return;
    $('#prProfeT').textContent = 'Tu profe'; $('#prProfeCara').innerHTML = caraHtml(p); $('#prProfeN').textContent = p;
    $('#prProfeF').textContent = nota ? PROFE_MSG.f : ''; $('#prProfeTxt').textContent = nota ? PM.t : ''; $('#prProfeTxt').hidden = !nota;
    const f = revFecha(), DS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    $('#prProfeRev').hidden = !REV_ASIG;
    $('#prProfeRev').innerHTML = REV_ASIG ? '<b>Tu revisión: ' + DS[f.getDay()].toLowerCase() + ' ' + dmCorto(f) + ', 18 h</b><span>Con ' + p + ', en la sede · 10 minutos. Lleva este informe.</span>' : '';
    $('#prEscB').textContent = 'Escribirle a ' + p; $('#prEsc').hidden = !PR_ESCR; $('#prEscL').textContent = 'Le llega a ' + p + ' en su buzón de la tablet.';
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#prEscB')) { PR_ESCR = !PR_ESCR; $('#prEsc').hidden = !PR_ESCR; if (PR_ESCR) $('#prEscTx').focus(); return; }
    if (e.target.closest('#prEscM')) { const t = $('#prEscTx').value.trim(); if (!t) { toast('Escribí tu mensaje'); return; } $('#prEscTx').value = ''; PR_ESCR = false; $('#prEsc').hidden = true; toast('Le llegó a ' + pN() + ' en su buzón de la tablet'); }
  });
  function expProg(){ return (typeof esMenor === 'function' && esMenor()) ? 'arranco' : (typeof EXP === 'string' ? EXP : 'habitual'); }
  const durDia = d => 48 + (d * 37) % 19; // simulado: minutos de cada sesión registrada
  function primerasVeces(){
    let n = 0; try { n = nSes(); } catch (_) {}
    if (n < 3) { let R = []; try { R = regTodas().filter(Boolean); } catch (_) {} return R.map((s, i) => ({ t:(i ? 'Tu segunda sesión' : 'Tu primera sesión') + ' · ' + s.dn, f:dmLbl(diaAtras(s.da)) })).map(x => Object.assign(x, { dd:diasDesde(x.f) })).reverse(); }
    const H0 = hR(), L = Object.keys(H0).map(k => ({ t:'Primera vez en ' + lib[k].n, f:H0[k][0][0] }));
    return L.map(x => Object.assign(x, { dd:diasDesde(x.f) })).sort((a, b) => a.dd - b.dd);
  }
  function avancePalabras(){
    if (NUEVO != null) return [];   // T-R v193 (ítem 2): la alta solo marca Listo, sin kilos (11/12)
    const hoyPrimero = k => hR()[k][hR()[k].length - 1][0] === hoyLbl ? 0 : 1;
    return Object.keys(hR()).sort((a, b) => hoyPrimero(a) - hoyPrimero(b)).map(k => {
      const h = hR()[k], a = h[0][1], b = h[h.length - 1][1]; if (b <= a) return null;
      const w = Math.max(1, Math.round(diasDesde(h[0][0]) / 7)), cuando = w < 8 ? w + (w === 1 ? ' semana' : ' semanas') : Math.round(w / 4.3) + ' meses';
      return 'En ' + lib[k].n + ' pasaste de ' + (a ? fmtN(a) : 'peso corporal') + ' a ' + fmtN(b) + (esTiempo(k) ? ' segundos' : ' kg') + ' en ' + cuando + '.';
    }).filter(Boolean);
  }
  function renderSemanas(){
    const off = (todayWd + 6) % 7; let c = hoyEntreno ? 1 : 0;
    for (let d = 1; d <= off; d++) if (entrenoDia.has(d)) c++;
    const W = semWeeks().slice(-7).map(x => ({ n:x.n, f:x.f })).concat([{ n:c, f:'Esta', now:true }]);   // T-R v193: en la alta, desde su alta
    { const t = $('#wkChart').previousElementSibling, s = t && t.querySelector('span'); if (s) s.textContent = NUEVO != null ? 'Entradas por semana, desde tu alta' : 'Entradas por semana, últimas ' + W.length; }
    $('#wkChart').innerHTML = '<span class="goal"></span>' + W.map(x => '<i class="' + (x.now ? 'now' : x.n >= META_SEM ? 'hit' : '') + '" style="height:' + Math.max(4, Math.min(118, Math.round(x.n / META_SEM * 100))) + 'px;--h:' + Math.min(120, Math.round(x.n / META_SEM * 100)) + 'px"></i>').join('');
    { const NC = Math.max(1, Math.floor(1.2 * META_SEM)), ALTO = NC * 100 / META_SEM;   // T16: en Ecualizador, una celda = una entrada; hasta el alto del gráfico
      $('#wkChart').insertAdjacentHTML('beforeend', '<span class="eqcolbox" style="height:' + ALTO.toFixed(1) + 'px">' + eqColumnas(NC, W.map(x => ({ on:Math.min(NC, x.n), col:x.now ? 'var(--dat-dim)' : x.n >= META_SEM ? 'var(--dat)' : '#8f99ab' })), ALTO) + '</span>'); }
    $('#wkChart').setAttribute('aria-label', (NUEVO != null ? 'Desde tu alta' : 'Últimas ' + W.length + ' semanas') + ': ' + W.map(x => x.n).join(', ') + ' entrenamientos. Meta: ' + META_SEM + ' por semana');
    $('#wkAxis').innerHTML = W.map(x => '<span>' + x.f + '</span>').join('');
    $('#wkMeta').textContent = 'Meta: ' + META_SEM;
  }
  function renderProg(){
    const x = expMas(), hoy = ahora(), dm = hoy.getDate(); let n = 0, mins = 0;
    for (let d = 1; d < dm; d++) if (entrenoDia.has(d)) n++;
    if (hoyEntreno) n++;
    let nMin = 0; try { comoSes().forEach(s => { const mm = s.da < dm ? sdMin(s) : 0; if (mm) { nMin++; mins += mm; } }); } catch (_) {}   // T-R v193 (ítem 8): minutos del registro de la sesión; sin registro, no se muestra
    $('#mesCount').textContent = n; $('#mesLbl').textContent = 'entrenamientos en ' + mesTxt(hoy.getMonth());
    const pv = primerasVeces();
    if (x === 'arranco') { $('#tile3n').textContent = pv.length; $('#tile3l').textContent = pv.length === 1 ? 'primera vez' : 'primeras veces'; }
    else { $('#tile3n').textContent = nMin ? Math.round(mins / nMin) : ''; $('#tile3l').textContent = 'min por sesión'; }
    $('#tile3n').parentElement.hidden = x !== 'arranco' && !nMin;
    $('#semAcum').textContent = semAcum();   // T-R v193 (ítem 1): la misma cuenta que Tu mural
    renderSemanas();
    $('#bienCard').hidden = x !== 'arranco'; $('#palCard').hidden = x !== 'habitual';
    $('#avCard').hidden = x !== 'avanzado'; $('#recBox').hidden = x !== 'avanzado'; $('#prVol').hidden = x === 'arranco'; $('#prEvo').hidden = x !== 'avanzado' || !nIB;
    $('#pvList').innerHTML = !pv.length ? '<div><span class="muted" style="flex:1">Tu primera sesión va a aparecer acá.</span></div>' : pv.slice(0, 4).map(p => '<div><span style="flex:1;font-weight:500">' + p.t + '</span><span class="small muted">' + (p.dd === 0 ? 'Hoy' : p.f) + '</span></div>').join('');
    let ap = []; try { ap = nSes() >= 3 ? avancePalabras() : []; } catch (_) {}   // T37: nada de análisis con menos de tres sesiones
    $('#palList').innerHTML = ap.length ? ap.slice(0, 4).map(t => '<div><span style="flex:1;line-height:1.4">' + t + '</span></div>').join('') : '<div><span class="muted" style="flex:1">Cuando registres tus series, acá ves cuánto avanzás.</span></div>';
    renderInforme(x, n); nvProg(x); renderAvance(); renderRecords();
    $('#prEvo').hidden = $('#prEvo').hidden || !INBODY_SEDE;   // T37: el Índice FIT, fuera del beta sin InBody en la sede del piloto
  }
  renderProg();
