/* Vivapp · Club y plan: deuda, comercios, banners, categorías, pausa, plan en Inicio y Tus premios.
   Bloques de la función principal: cargar.js los une por número (//#bloque NNN), en orden.
   No borrar ni renumerar las marcas; código nuevo, dentro de un bloque o en uno nuevo con número intermedio. */
//#bloque 090
  // Plan: ejemplo con deuda (también pausa el club)
  let deuda = false;
  // T16 · Franja de deuda (T16-instrumentos § 0.5): único rojo de la app. Fuente: estado de deuda del socio en EVO
  // (GET v1/receivables/debtors; cuota con estado 4 = atrasada; sin probar contra la API real). Nunca en la sesión ni en Tu plan.
  var DEUDA_SCR = ['inicio','hoy','rutinas','progreso','muralScr','beneficios','social','socialB','socialC','socialD','socialE','socialF','people','semana','forma','fit','evolucion','matches','chat','ia'];
  function deudaFranja(){ const b = $('#deudaBar'); if (b) b.hidden = !(deuda && DEUDA_SCR.includes(curScr)); }
  $('#deudaToggle').addEventListener('click', () => {
    deuda = !deuda;
    $('#deudaBox').hidden = !deuda;
    renderPlan();   // T39: el estado del plan sale de un solo lugar
    $('#deudaToggle').textContent = deuda ? 'Ver ejemplo al día' : 'Ver ejemplo con saldo pendiente'; deudaFranja();
    renderClub(); renderAvisoPlan();
  });

  // T3 · Club VIVA (v117): lo que trae a la sala (premio para retirar, invitar) y una puerta al catálogo, que vive en Bonda (clubvivafithouse.com).
  // Fuentes: premios, base propia (semanas cumplidas confirmadas) → recepción en Viva Gestión. Acceso: débito automático o plan de 6 o 12 meses
  // (EVO, membermembership; el medio de pago, sin verificar en la API). Catálogo, canjes y ahorro: Bonda, afuera (no verificado que informe por socio).
  var DEBITO = true;
  $('#clubInvitar').addEventListener('click', () => {
    const txt = 'Te invito a entrenar gratis un día conmigo en Viva Fit House. Bajate la app y usá mi código VIVA-MART.';
    try { if (navigator.share) navigator.share({ text:txt }).catch(() => {}); else toast('Se abre WhatsApp con tu invitación'); } catch(_) { toast('Se abre WhatsApp con tu invitación'); }
  });
  $('#clubAbrir').addEventListener('click', () => toast('Se abre clubvivafithouse.com (Bonda)'));
  $('#debAdherir').addEventListener('click', () => { DEBITO = true; renderClub(); toast('Débito adherido: ya entrás al Club VIVA'); });
  function renderClub(){
    renderPremios();
    $('#clubPausa').hidden = !deuda;
    $('#clubPuerta').hidden = deuda || !DEBITO;
    $('#clubSinDeb').hidden = deuda || DEBITO;
    $('#debNote').hidden = !DEBITO; $('#debNo').hidden = DEBITO;
  }
  renderClub();

//#bloque 180
  // ===== Pausar el plan =====
  const HOY0 = ahora(); HOY0.setHours(0, 0, 0, 0);
  let VENCE = new Date(HOY0.getTime() + 18 * 864e5); // demo: al día; el panel lo lleva a 3 días
  const ddmm = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
  let pausa = null;
  // Últimos pagos: un mes antes de cada vencimiento (en producción, los recibos del socio en EVO)
  $('#pagosList').innerHTML = [1, 2, 3].map(k => { const d = new Date(VENCE.getFullYear(), VENCE.getMonth() - k, VENCE.getDate()), m = mesTxt(d.getMonth());
    return '<div><span class="stack" style="gap:0;flex:1"><span style="font-weight:500">' + m.charAt(0).toUpperCase() + m.slice(1) + '</span><span class="small muted" style="font-size:12px">' + ddmm(d) + ' · ' + (k === 3 ? 'Transferencia' : 'Débito automático') + '</span></span><span style="font-weight:700">[MONTO]</span></div>'; }).join('');
  const psDias = () => parseInt(val('pdias'), 10);
  function updPs(){
    const n = psDias(), nv = new Date(VENCE.getTime() + n * 864e5);
    $('#psInfo').textContent = 'Desde mañana, por ' + n + ' días. Tu plan pasa a vencer el ' + ddmm(nv) + '. No pagás nada extra.' + (val('pmot') === 'Lesión o salud' ? ' Le avisamos a tu profe para que la vuelta sea gradual.' : '');
  }
  // En Inicio, el plan aparece solo cuando hace falta: vence en 5 días o menos, o hay saldo pendiente
  function renderAvisoPlan(){
    const nv = pausa ? new Date(VENCE.getTime() + pausa.n * 864e5) : VENCE, dias = Math.round((nv - HOY0) / 864e5);
    PLAN_AV = deuda || dias <= 5; $('#planAviso').hidden = !PLAN_AV; avisosLater();
    const ren = $('.app').dataset.cuenta === 'full' ? 'Renovalo en un toque.' : 'Renovalo en recepción.';   // T39: para el beta, Tu cuenta no renueva (costura)
    $('#paTxt').textContent = deuda ? 'Tenés un saldo pendiente.' : dias <= 0 ? 'Tu plan vence hoy. ' + ren : 'Tu plan vence en ' + dias + (dias === 1 ? ' día' : ' días') + ' (' + ddmm(nv) + '). ' + ren;
  }
  function renderPlan(){
    const nv = pausa ? new Date(VENCE.getTime() + pausa.n * 864e5) : VENCE;
    $('#planVenc').textContent = 'Vence el ' + ddmm(nv); renderAvisoPlan();
    { const dd = Math.max(0, Math.round((nv - HOY0) / 864e5)); $('#planDias').textContent = dd === 1 ? '1 día' : dd + ' días'; $('#planBar').style.width = Math.min(100, Math.round(dd / 30 * 100)) + '%'; }
    $('#pausaNote').hidden = !pausa;
    if (pausa) $('#pausaNote').textContent = 'Pausado del ' + ddmm(pausa.desde) + ' al ' + ddmm(pausa.hasta) + ' (' + pausa.mot.toLowerCase() + '). Tus semanas, tu mes y tus fichas quedan congelados: no perdés nada.';
    $('#pausaBtn').lastChild.textContent = pausa ? 'Reanudar mi plan ahora' : 'Pausar mi plan';
    $('#pausaHint').hidden = !!pausa;
    { const p = $('#estadoPill'), dd = Math.round((nv - HOY0) / 864e5), e = deuda ? ['CON SALDO', ' bad'] : pausa ? ['EN PAUSA', ' gris'] : dd <= 5 ? ['POR VENCER', ' warn'] : ['AL DÍA', ''];   // T39: los cuatro estados
      p.textContent = e[0]; p.className = 'pill' + e[1]; }
  }
  $('#venceDemo').addEventListener('click', () => { const corto = Math.round((VENCE - HOY0) / 864e5) > 5; VENCE = new Date(HOY0.getTime() + (corto ? 3 : 18) * 864e5); $('#venceDemo').textContent = corto ? 'Volver al plan al día' : 'Ver plan que vence en 3 días'; renderPlan(); $('#demoSheet').hidden = true; go('inicio'); toast(corto ? 'El plan vence en 3 días: aparece el aviso en Inicio' : 'Plan al día: el aviso no aparece'); });
  $('#pausaBtn').addEventListener('click', () => { if (pausa) { pausa = null; renderPlan(); toast('Tu plan está activo otra vez'); return; } updPs(); $('#pausaSheet').hidden = false; });
  // T3 · Tus datos y permisos: en real, cada consentimiento con su fecha en la base propia; apagar salud borra lo guardado (Ley 25.326)
  $$('#permisos .sw').forEach(sw => sw.addEventListener('change', () => toast(sw.checked ? sw.dataset.on : sw.dataset.off)));
  $('#pausaSheet').addEventListener('click', e => { if (e.target.id === 'pausaSheet') { $('#pausaSheet').hidden = true; return; } updPs(); });
  $('#psCancel').addEventListener('click', () => $('#pausaSheet').hidden = true);
  $('#psOk').addEventListener('click', () => {
    const n = psDias(), desde = new Date(+ahora() + 864e5);
    pausa = { n, mot:val('pmot'), desde, hasta:new Date(desde.getTime() + (n - 1) * 864e5) };
    $('#pausaSheet').hidden = true; renderPlan(); toast('Plan pausado por ' + n + ' días');
  });

//#bloque 270
  // ----- Tus premios (Club): solo por semanas cumplidas; se retiran en recepción. Club muestra solo lo que está para retirar (T3) -----
  function renderPremios(){
    if (!MUR) return;
    const n = semAcum(), P = [[12, 'Pin VIVA + InBody de control', 'rayo'], [24, 'Remera VIVA + InBody de control', 'corazon'], [36, 'InBody de control', 'mancuerna'], [48, 'InBody de control + premio VIVA', 'estrella']].filter(x => n >= x[0]);
    const u = P[P.length - 1];
    $('#premList').innerHTML = u ? '<div class="prem"><span class="pi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[u[2]] + '</svg></span><span class="stack" style="gap:2px;flex:1;min-width:0"><span style="font-weight:700">' + u[1] + '</span><span class="small muted" style="line-height:1.4">Por tus ' + u[0] + ' semanas cumplidas · en recepción de cualquier sede</span></span></div>' : '';
    $('#clubRetirar').hidden = !u;
    PREM_N = u ? 1 : 0; avisosLater();
  }

//#bloque 272
  // ===== T39 · Tu cuenta para el beta (v146): tus datos, tu plan, tu meta, tus permisos y tus datos guardados =====
  // Fuentes (dato supuesto, para-gestion § 13): ficha y plan en EVO; meta, permisos (con fecha y versión del texto) y pedidos, base propia.
  // Los pedidos de copia y de borrado los recibe alguien en Viva y los contesta en plazo (Ley 25.326, art. 14: 10 días corridos; art. 16: 5 hábiles).
  var CTA = { beta:{ ok:true, f:new Date(2026, 10, 2), rev:null }, saludF:null, saludRev:null, copia:null, borrar:null };
  const CTA_LEY = 'Viva te responde en el plazo que marca la ley.';
  let ctaVuelve = null;   // accesibilidad: el foco entra a la hoja y vuelve a lo que la abrió
  function ctaHoja(h){ if ($('#ctaSheet').hidden) ctaVuelve = document.activeElement; $('#ctaSheetIn').innerHTML = h; $('#ctaSheet').hidden = false; const f = $('#ctaSheetIn [data-ctacl]') || $('#ctaSheetIn button'); if (f) f.focus(); }   // el foco, en la opción segura: Enter sin leer no cierra nada
  function ctaCerrar(){ $('#ctaSheet').hidden = true; renderCta(); const v = ctaVuelve && ctaVuelve.dataset && ctaVuelve.dataset.cperm ? $('[data-cperm="' + ctaVuelve.dataset.cperm + '"]') : ctaVuelve; if (v && document.contains(v)) v.focus(); ctaVuelve = null; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#ctaSheet').hidden) ctaCerrar(); });
  function ctaFila(k, nom, est, on){
    return '<div class="swrow ctaperm"><span class="stack" style="gap:3px;flex:1;min-width:0"><span>' + nom + '</span><span class="small muted ctaest">' + est + '</span>' +
      '<button class="link lime ctaver" type="button" data-ctxt="' + k + '">Ver el texto</button></span><input class="sw" type="checkbox" data-cperm="' + k + '"' + (on ? ' checked' : '') + ' aria-label="' + nom + '"></div>';
  }
  function renderCta(){
    if (!$('#ctaPerm')) return;
    const b = CTA.beta, sal = SALUD_OK;
    $('#ctaPerm').innerHTML =
      ctaFila('beta', 'Probar Vivapp (beta)', b.ok ? 'Aceptado el ' + ddmm(b.f) : 'Retirado el ' + ddmm(b.rev) + ': tu cuenta de Vivapp está cerrada', b.ok) +
      ctaFila('salud', 'Datos de salud', sal ? 'Aceptado el ' + ddmm(CTA.saludF || ahora()) : CTA.saludRev ? 'Retirado el ' + ddmm(CTA.saludRev) + ': no guardamos ni preguntamos nada de tu salud' : 'Todavía no lo aceptaste. Te lo preguntamos la primera vez que nos contás una molestia', sal);
    $$('#ctaMeta .opt').forEach(x => { const m = +x.dataset.m; x.setAttribute('aria-pressed', m === (META_PROX || META_SEM)); x.disabled = PLAN_TOPE !== null && m > PLAN_TOPE; });
    $('#ctaMetaTxt').textContent = 'Tu meta: ' + META_SEM + ' veces por semana. ' + (META_PROX ? 'Desde el lunes ' + lunesProx() + ' pasa a ' + META_PROX + '; esta semana cierra con ' + META_SEM + '.' : 'Si la cambiás, rige desde el lunes.');
    $('#ctaCopiaTxt').textContent = CTA.copia ? 'Pediste una copia el ' + ddmm(CTA.copia) + '. Te llega a tu mail. ' + CTA_LEY : 'Te mandamos a tu mail todo lo que Vivapp guarda de vos. ' + CTA_LEY;
    $('#datosCopia').hidden = !!CTA.copia;
    $('#ctaBorrarTxt').textContent = CTA.borrar ? 'Pediste que borremos tus datos el ' + ddmm(CTA.borrar) + '. ' + CTA_LEY : 'Borramos lo que guarda Vivapp: lo que anotás al entrenar y lo que nos contaste. Tu plan y tus entradas los guarda Viva aparte. ' + CTA_LEY;
    $('#ctaBorrar').hidden = !!CTA.borrar;
  }
  $('#ctaMeta').addEventListener('click', e => { const x = e.target.closest('[data-m]'); if (!x || x.disabled) return; const f = $('#fdMeta [data-m="' + x.dataset.m + '"]'); if (f) f.click(); renderCta(); });   // la misma regla que en Tu ritmo
  $('#ctaPerm').addEventListener('click', e => { const t = e.target.closest('[data-ctxt]'); if (!t) return; e.preventDefault();
    const k = t.dataset.ctxt, f = k === 'beta' ? (CTA.beta.ok ? 'Aceptado el ' + ddmm(CTA.beta.f) : 'Retirado') : (SALUD_OK ? 'Aceptado el ' + ddmm(CTA.saludF || ahora()) : 'No aceptado');
    ctaHoja('<span class="h2">' + (k === 'beta' ? 'Probar Vivapp (beta)' : 'Datos de salud') + '</span>' + (k === 'beta' ? betaTexto() : '<p class="muted ctatxt">' + saludTexto() + '</p>') + '<span class="small muted">' + f + ' · versión del texto: 1</span><button class="btn ghost" data-ctacl>Cerrar</button>'); });
  $('#ctaPerm').addEventListener('change', e => { const sw = e.target.closest('[data-cperm]'); if (!sw) return; const k = sw.dataset.cperm;
    if (k === 'salud') ctaHoja(sw.checked
      ? '<span class="h2">Es un dato de salud</span><p class="muted ctatxt">' + saludTexto() + '</p><button class="btn" data-ctaok="salud-si">Acepto</button><button class="btn ghost" data-ctacl>Ahora no</button>'
      : '<span class="h2">¿Retirás el permiso de salud?</span><p class="muted ctatxt">Borramos lo que nos contaste de tu salud y no te preguntamos más. Si algo te molesta al entrenar, la app te dice que pares y le avises a un profe.</p><button class="btn" data-ctaok="salud-no">Retirar y borrar</button><button class="btn ghost" data-ctacl>Mantener el permiso</button>');
    else ctaHoja(sw.checked
      ? '<span class="h2">Probar Vivapp (beta)</span>' + betaTexto() + '<button class="btn" data-ctaok="beta-si">Acepto</button><button class="btn ghost" data-ctacl>Ahora no</button>'
      : '<span class="h2">Si lo retirás, se cierra tu cuenta de Vivapp</span><p class="muted ctatxt">Dejamos de guardar lo que anotás al entrenar y no vas a poder entrar a Vivapp. <b>Tu plan en Viva no cambia:</b> seguís entrando al gimnasio igual.</p><p class="muted ctatxt">Si además querés que borremos lo guardado, pedilo en Tus datos guardados.</p><button class="btn" data-ctaok="beta-no">Retirar y cerrar mi cuenta</button><button class="btn ghost" data-ctacl>Mantener mi cuenta</button>'); });
  $('#ctaBorrar').addEventListener('click', () => ctaHoja('<span class="h2">¿Pedís que borremos tus datos?</span><p class="muted ctatxt">Borramos lo que guarda Vivapp: lo que anotás al entrenar y lo que nos contaste. Tu plan y tus entradas los guarda Viva aparte. ' + CTA_LEY + '</p><button class="btn" data-ctaok="borrar">Pedir que borren mis datos</button><button class="btn ghost" data-ctacl>Volver</button>'));
  $('#datosCopia').addEventListener('click', () => { CTA.copia = ahora(); renderCta(); toast('Listo: la copia te llega a tu mail'); });
  $('#ctaSheet').addEventListener('click', e => {
    if (e.target.id === 'ctaSheet' || e.target.closest('[data-ctacl]')) return ctaCerrar();   // cancelar deja el interruptor como estaba
    const ok = e.target.closest('[data-ctaok]'); if (!ok) return; const v = ok.dataset.ctaok;
    if (v === 'salud-si') { SALUD_OK = true; SALUD_NO = false; CTA.saludF = ahora(); CTA.saludRev = null; toast('Permiso de salud aceptado'); }
    if (v === 'salud-no') { SALUD_OK = false; SALUD_NO = true; MOLESTIA = null; CUIDA = null; CTA.saludF = null; CTA.saludRev = ahora(); if (typeof renderEntHoy === 'function') renderEntHoy(); toast('Listo: borramos lo que guardamos de tu salud'); }   // la cura 7
    if (v === 'beta-si') { CTA.beta = { ok:true, f:ahora(), rev:null }; toast('Tu cuenta de Vivapp está abierta otra vez'); }
    if (v === 'beta-no') { CTA.beta = { ok:false, f:CTA.beta.f, rev:ahora() }; renderCta();
      return ctaHoja('<span class="h2">Tu cuenta de Vivapp quedó cerrada</span><p class="muted ctatxt">Tu plan en Viva sigue igual. Si querés volver, lo aceptás de nuevo en Tu cuenta.</p><span class="small muted">En la maqueta seguís navegando para poder mostrarla.</span><button class="btn" data-ctacl>Entendido</button>'); }
    if (v === 'borrar') { CTA.borrar = ahora(); toast('Listo: le pedimos a Viva que borre tus datos'); }
    ctaCerrar();
  });
  renderCta();

