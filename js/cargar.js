/* Vivapp · cargador (la versión es V, abajo). Une las piezas en el orden original y arranca la app.
   html/*.html: bloques <!--#hNN--> que reemplazan a <template data-b="hNN"> de index.html.
   img/*.svg: símbolos (logo, sello, íconos, patrón) dentro de un único <svg> oculto.
   js/*.js: bloques //#bloque NNN, ordenados por número, dentro de la función principal; después js/halo.js. */
(function () {
  var V = '190';
  // Marco de escritorio (css/base.css): escala para que la pantalla de 393×852 entre entera, con 24 px de aire
  function marco() {
    var z = innerWidth >= 600 ? Math.min(1, (innerHeight - 48) / 872, (innerWidth - 48) / 413) : 1;
    document.documentElement.style.setProperty('--zm', Math.max(0.4, z).toFixed(4));
  }
  marco(); addEventListener('resize', marco);
  // T-R v103 · Copia del iPhone (GitHub Pages): el teléfono puede guardar la página de entrada hasta 10 minutos, y la app del inicio más.
  // Al abrir y al volver al frente se pregunta la versión publicada; si es otra, se refresca la entrada y se recarga sola (una vez por versión).
  window.VK_V = V;
  function nueva() {
    if (!/github\.io$/.test(location.hostname) || !window.fetch) return;
    fetch('js/cargar.js', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var m = /var V = '(\d+)'/.exec(t); if (!m || m[1] === V) return;
      // T-R v185 (C1, la prueba de Papu): con una sesión en curso guardada (Uso real), no se recarga; la versión nueva espera al cierre
      try { var c = JSON.parse(localStorage.getItem('vivapp.uso.ses')); if (c && c.s && Date.now() - c.t < 3 * 3600e3) return; } catch (e) {}
      try { if (sessionStorage.getItem('vkRecarga') === m[1]) return; sessionStorage.setItem('vkRecarga', m[1]); } catch (e) {}
      var fin = function () { location.reload(); };
      Promise.all([fetch('./', { cache: 'reload' }), fetch('index.html', { cache: 'reload' })]).then(fin, fin);
    }).catch(function () {});
  }
  nueva(); document.addEventListener('visibilitychange', function () { if (!document.hidden) nueva(); });
  var HTML = ["captacion", "inicio", "entrenar", "progreso", "club", "gestion", "comunidad", "demo", "piezas"], SVG = ["logo", "sello", "iconos", "patron"], JS = ["datos", "comun", "inicio", "entrenar", "progreso", "club", "comunidad", "captacion", "demo", "biblio", "bibnav", "usoreal"];
  var SVG_A = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>', SVG_B = '</defs></svg>';
  function get(u) {
    return new Promise(function (ok, ko) {
      var x = new XMLHttpRequest();
      x.open('GET', u + '?v=' + V);
      x.onload = function () { if ((x.status === 200 || x.status === 0) && x.responseText) ok(x.responseText); else ko(new Error('No cargó ' + u + ' (' + x.status + ')')); };
      x.onerror = function () { ko(new Error('No cargó ' + u)); };
      x.send();
    });
  }
  function blocks(text, re, out) {
    var p = text.split(re);
    for (var i = 1; i < p.length; i += 2) out[p[i]] = p[i + 1].slice(0, -1);
  }
  var urls = HTML.map(function (f) { return 'html/' + f + '.html'; })
    .concat(SVG.map(function (f) { return 'img/' + f + '.svg'; }))
    .concat(JS.map(function (f) { return 'js/' + f + '.js'; }), ['js/halo.js']);
  Promise.all(urls.map(get)).then(function (t) {
    var hb = {}, i = 0, k;
    for (k = 0; k < HTML.length; k++) blocks(t[i++], /^<!--#(h\d+)-->\n/m, hb);
    var sym = '';
    for (k = 0; k < SVG.length; k++) { var s = t[i++]; sym += s.slice(s.indexOf('>\n') + 2, s.lastIndexOf('\n</svg>')); }
    hb.svg = SVG_A + sym + SVG_B;
    var jb = {};
    for (k = 0; k < JS.length; k++) { var js = t[i++]; blocks(js.slice(js.indexOf('//#bloque')), /^\/\/#bloque (\d+)\n/m, jb); }
    var halo = t[i++];
    Array.prototype.forEach.call(document.querySelectorAll('template[data-b]'), function (tp) {
      if (!(tp.dataset.b in hb)) throw new Error('Falta el bloque ' + tp.dataset.b);
      var r = document.createRange(); r.selectNode(tp);
      tp.parentNode.replaceChild(r.createContextualFragment(hb[tp.dataset.b]), tp);
    });
    var body = Object.keys(jb).sort(function (a, b) { return a - b; }).map(function (n) { return jb[n]; }).join('\n');
    var a = document.createElement('script');
    a.textContent = '\n(function(){\n' + body + '\n})();\n//# sourceURL=vivapp.js';
    document.body.appendChild(a);
    var b = document.createElement('script');
    b.textContent = '\n' + halo + '//# sourceURL=halo.js';
    document.body.appendChild(b);
  }).catch(function (e) { console.error(e); });
})();
