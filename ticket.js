/* Lee la foto del ticket de llegada y la convierte en una lista de bizcochos.
   La foto se analiza en el mismo teléfono: no se manda a ningún servidor.
   Ticket.leer(archivo, catalogo, avance) -> { items:[{cake,size,qty,duda,leido}], sobras:[texto] } */
(function (root) {
  var plano = function (t) {
    return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  };
  var TAM = { ind: /^(ind|indv|indiv|individual(es)?|jars?)$/, med: /^(med|medianos?|medio)$/, fam: /^(fam|famil|familiar(es)?)$/ };
  var RUIDO = /^(de|del|la|el|los|las|con|sin|pastel|pasteles|pasteleria|bizcochos?|cake|cheesecake|pza?s?|piezas?|unidad(es)?|cant(idad)?|producto|descripcion|total|c|y)$/;

  function palabras(t) {
    return plano(t).replace(/\b3\s*leches?\b/g, 'tresleches').replace(/\bb[-\s]?day\b/g, 'bday')
      .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  }
  function tamano(p) { for (var z in TAM) if (TAM[z].test(p)) return z; return ''; }
  function clave(t) { return palabras(t).filter(function (p) { return !tamano(p) && !RUIDO.test(p) && !/^\d+$/.test(p) && p.length > 2; }); }

  /* parecido entre dos palabras, 0 a 1 (tolera letras mal leídas) */
  function parecido(a, b) {
    if (a === b) return 1;
    var n = Math.max(a.length, b.length); if (Math.abs(a.length - b.length) > n * 0.4) return 0;
    var f = [], i, j; for (j = 0; j <= b.length; j++) f[j] = j;
    for (i = 1; i <= a.length; i++) {
      var d = f[0]; f[0] = i;
      for (j = 1; j <= b.length; j++) { var x = f[j]; f[j] = Math.min(f[j] + 1, f[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = x; }
    }
    return 1 - f[b.length] / n;
  }
  /* qué tanto coinciden dos nombres completos: cuenta lo que falta de los dos lados */
  function puntaje(leidas, nombre) {
    var suma = 0, peso = 0, hallado = 0, tot = 0;
    nombre.forEach(function (p) { var m = 0; leidas.forEach(function (q) { m = Math.max(m, parecido(p, q)); }); peso += p.length; if (m >= 0.62) suma += m * p.length; });
    leidas.forEach(function (q) { var m = 0; nombre.forEach(function (p) { m = Math.max(m, parecido(p, q)); }); tot += q.length; if (m >= 0.62) hallado += m * q.length; });
    if (!peso || !tot || !suma) return 0;
    var a = suma / peso, b = hallado / tot; return 2 * a * b / (a + b);
  }
  /* cantidad: el número del principio o del final; ignora precios, códigos y el 3 de "3 leches" */
  function cantidad(linea) {
    var t = plano(linea).replace(/\b3\s*leches?\b/g, ' ').replace(/\$\s*[\d.,]+/g, ' ')
      .replace(/\b(\d{1,2})[.,]0{1,3}\b/g, '$1').replace(/\d+[.,]\d+/g, ' ').replace(/\d+[\/:-]\d+\S*/g, ' ');
    var n = (t.match(/\b\d+\b/g) || []).filter(function (x) { return x.length <= 2 && +x > 0; });
    if (!n.length) return 0;
    return /^\W*\d{1,2}\b/.test(t) ? +n[0] : +n[n.length - 1];
  }

  /* catalogo: [{id, sizes:[..], names:[..]}] */
  function interpretar(texto, catalogo) {
    var items = [], sobras = [], seccion = '';
    var cat = catalogo.map(function (c) { return { id: c.id, sizes: c.sizes, claves: c.names.map(clave).filter(function (k) { return k.length; }) }; });
    String(texto).split(/\r?\n/).forEach(function (linea) {
      linea = linea.trim(); if (linea.replace(/[^a-zA-Z]/g, '').length < 4) return;
      var ps = palabras(linea), z = ''; ps.forEach(function (p) { z = z || tamano(p); });
      var k = clave(linea);
      if (!k.length) { if (z) seccion = z; return; }           // renglón como "PASTELERÍA INDIVIDUAL"
      var mejor = null, segundo = 0;
      cat.forEach(function (c) {
        var s = 0; c.claves.forEach(function (n) { s = Math.max(s, puntaje(k, n)); });
        if (!mejor || s > mejor.s) { segundo = mejor ? mejor.s : 0; mejor = { c: c, s: s }; } else if (s > segundo) segundo = s;
      });
      var q = cantidad(linea);
      if (!mejor || mejor.s < 0.58) { if (q || z) sobras.push(linea); return; }
      var tam = z || (mejor.c.sizes.length === 1 ? mejor.c.sizes[0] : seccion);
      var duda = mejor.s < 0.8 || mejor.s - segundo < 0.06 || !q || !tam || mejor.c.sizes.indexOf(tam) < 0;
      tam = tam || (mejor.c.sizes.indexOf('med') >= 0 ? 'med' : mejor.c.sizes[0]);
      var ya = items.find(function (i) { return i.cake === mejor.c.id && i.size === tam; });
      if (ya) { ya.qty += q || 1; ya.duda = true; ya.leido += ' / ' + linea; }
      else items.push({ cake: mejor.c.id, size: tam, qty: q || 1, duda: duda, leido: linea });
    });
    return { items: items, sobras: sobras };
  }

  /* Junta lo leído de otra foto del mismo ticket. Las fotos se enciman, así que un bizcocho del mismo tamaño
     que ya estaba es el mismo renglón: no se suma. Si las cantidades no coinciden, se marca para revisarlo.
     Cada foto lleva: {items, sobras}. Devuelve cuántos repetidos se descartaron. */
  function juntar(base, nueva) {
    var rep = 0;
    nueva.items.forEach(function (n) {
      var i = base.items.find(function (b) { return b.cake === n.cake && b.size === n.size; });
      if (!i) { base.items.push(n); return; }
      rep++;
      if (i.qty === n.qty) { i.duda = i.duda && n.duda; return; }
      if (i.duda && !n.duda) { i.qty = n.qty; i.leido = n.leido; i.duda = false; return; }   // en esta foto se vio mejor
      if (n.duda && !i.duda) return;
      i.duda = true; i.aviso = 'En una foto leí ' + i.qty + ' y en otra ' + n.qty;
    });
    nueva.sobras.forEach(function (t) {
      var a = plano(t).replace(/\s+/g, ' ');
      if (base.sobras.some(function (u) { return parecido(a, plano(u).replace(/\s+/g, ' ')) >= 0.75; })) rep++; else base.sobras.push(t);
    });
    return rep;
  }

  /* deja la foto en gris y le quita sombras, para que las letras resalten */
  async function limpiar(archivo) {
    var url = URL.createObjectURL(archivo), img = new Image();
    try {
      await new Promise(function (ok, mal) { img.onload = ok; img.onerror = function () { mal(new Error('No se pudo abrir la foto')); }; img.src = url; });
      var k = Math.min(2, 2200 / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k);
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, w, h);
      var mini = document.createElement('canvas'), mw = mini.width = Math.max(8, w >> 5), mh = mini.height = Math.max(8, h >> 5);
      var mx = mini.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(cv, 0, 0, mw, mh);
      var fondo = document.createElement('canvas'); fondo.width = w; fondo.height = h;
      var fx = fondo.getContext('2d', { willReadFrequently: true }); fx.drawImage(mini, 0, 0, w, h);
      var a = cx.getImageData(0, 0, w, h), b = fx.getImageData(0, 0, w, h).data, d = a.data;
      for (var i = 0; i < d.length; i += 4) {
        var g = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, f = b[i] * 0.3 + b[i + 1] * 0.59 + b[i + 2] * 0.11;
        d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, (g / Math.max(f, 40) - 0.45) * 460));
      }
      cx.putImageData(a, 0, 0); return cv;
    } finally { URL.revokeObjectURL(url); }
  }
  function cargar(src) {
    return new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); mal(new Error('No se pudo cargar el lector. Revisa el internet.')); }; document.head.appendChild(s); });
  }
  async function leer(archivo, catalogo, avance) {
    avance(0.02, 'Preparando el lector…');
    if (!root.Tesseract) await cargar('lib/ocr/tesseract.min.js');
    var base = new URL('lib/ocr/', location.href).href, foto = await limpiar(archivo);
    var w = await root.Tesseract.createWorker('spa', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, workerBlobURL: false,
      logger: function (m) { avance(m.status === 'recognizing text' ? 0.2 + m.progress * 0.8 : 0.1, m.status === 'recognizing text' ? 'Leyendo el ticket…' : 'Preparando el lector…'); } });
    try {
      await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
      var r = await w.recognize(foto), res = interpretar(r.data.text, catalogo); res.texto = r.data.text; return res;
    } finally { w.terminate(); }
  }

  var api = { leer: leer, interpretar: interpretar, juntar: juntar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Ticket = api;
})(this);
