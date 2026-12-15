/* Acomodo de bizcochos a las filas de la hoja REFUGIO del Excel del supervisor.
   Si el Excel cambia el orden de filas, solo se actualiza esta lista.
   El bloque se pega en C4 y cubre C4:J58 (STOCK 1..4 + ÚLTIMO DÍA EN VITRINA). */
(function (root) {
  var FIRST_ROW = 4, LAST_ROW = 58, MAX_DATES = 4;

  // [fila, id del bizcocho, tamaño, nombre en el Excel]
  var ROWS = [
    [4, '3leches-lotus', 'ind', '3 leches lotus jar'],
    [5, 'bruce-bruce', 'ind', 'BRUCE BRUCE Ind'],
    [6, 'ferrero-baileys', 'ind', 'C. Ferrero & Baileys ind.'],
    [7, 'tortuga-monk', 'ind', 'C. Tortuga monk ind.'],
    [8, 'valentina', 'ind', 'C. Valentina (manzana) ind.'],
    [9, 'zarzamora', 'ind', 'C. Zarzamora ind.'],
    [10, 'zarzamora-monk', 'ind', 'C. Zarzamora monk ind.'],
    [11, 'espresso-tiramisu', 'ind', 'Espresso tiramisú ind'],
    [12, 'happy-birthday', 'ind', 'Happy bday ind'],
    [13, 'macadamia', 'ind', 'Macadamia jar'],
    [14, 'manzana-praline', 'ind', 'Manzana praliné ind.'],
    [15, 'mazapan', 'ind', 'Pastel Mazapán Ind'],
    [16, 'platano-nutella', 'ind', 'Plátano nutella ind.'],
    [17, 'red-velvet', 'ind', 'Red velvet ind.'],
    [18, 'zanahoria', 'ind', 'Zanahoria ind.'],
    [19, 'mascarpone-fresas', 'ind', 'Mascarpone y fresa'],
    [21, 'pumpkin-spice', 'ind', 'pumpkin spice cake indv.'],
    [23, '3leches-lotus', 'med', '3 leches lotus med'],
    [24, 'banana-pecan', 'med', 'Banana Pecan Pie'],
    [25, 'bruce-bruce', 'med', 'BRUCE BRUCE Med'],
    [26, 'ferrero-baileys', 'med', 'C. Ferrero & baileys med.'],
    [27, 'tortuga-monk', 'med', 'C. Tortuga monk med.'],
    [28, 'valentina', 'med', 'C. Valentina (manzana) med.'],
    [29, 'espresso-tiramisu', 'med', 'Espresso tiramisú med'],
    [30, 'happy-birthday', 'med', 'Happy bday med'],
    [31, 'macadamia', 'med', 'Macadamia med.'],
    [32, 'manzana-praline', 'med', 'Manzana praliné med.'],
    [33, 'panque-platano-nuez', 'med', 'Panque platano nuez'],
    [34, 'mazapan', 'med', 'Pastel Mazapán Med'],
    [35, 'platano-nutella', 'med', 'Plátano nutella med.'],
    [36, 'red-velvet', 'med', 'Red velvet med.'],
    [37, 'zanahoria', 'med', 'Zanahoria med.'],
    [38, 'mascarpone-fresas', 'med', 'mascarpone y fresa'],
    [39, 'panque-manzana-caramelo', 'med', 'Panque Manzana Caramelo'],
    [40, 'petti-navideno', 'med', 'platano nutella petti navideño'],
    [42, '3leches-lotus', 'fam', '3 leches lotus fam'],
    [43, 'bruce-bruce', 'fam', 'BRUCE BRUCE Fam'],
    [44, 'ferrero-baileys', 'fam', 'C. Ferrero & Baileys fam.'],
    [45, 'tortuga-monk', 'fam', 'C. Tortuga monk fam.'],
    [46, 'valentina', 'fam', 'C. Valentina (manzana) fam.'],
    [47, 'zarzamora-monk', 'fam', 'C. Zarzamora monk fam.'],
    [48, 'espresso-tiramisu', 'fam', 'Espresso tiramisú fam'],
    [49, 'happy-birthday', 'fam', 'Happy bday fam'],
    [50, 'macadamia', 'fam', 'Macadamia fam.'],
    [51, 'manzana-praline', 'fam', 'Manzana praliné fam.'],
    [52, 'mazapan', 'fam', 'Pastel Mazapán Fam'],
    [53, 'platano-nutella', 'fam', 'Plátano nutella fam.'],
    [54, 'red-velvet', 'fam', 'Red velvet fam.'],
    [55, 'zanahoria', 'fam', 'Zanahoria fam.'],
    [56, 'mascarpone-fresas', 'fam', 'Mascarpone y fresas'],
    [57, 'tronco-praline', 'fam', 'Tronco Navideño Praline'],
    [58, 'tronco-pistache', 'fam', 'Tronco Navideño Pistache']
  ];

  // Fecha 'AAAA-MM-DD' -> número de serie de Excel (no depende del idioma de la PC)
  function serial(iso) {
    var p = iso.split('-');
    return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(1899, 11, 30)) / 864e5);
  }

  /* lots: [{cake, size, qty, exp:'AAAA-MM-DD'}]
     resolve(cakeId) opcional: convierte ids de temporada creados a mano al id del Excel.
     Devuelve { tsv, filled:[...], manual:[...], sinFila:[...] } */
  function build(lots, resolve) {
    var byKey = {};
    lots.forEach(function (l) {
      if (!(l.qty > 0)) return;
      var id = resolve ? resolve(l.cake) : l.cake;
      var k = id + '|' + l.size;
      (byKey[k] = byKey[k] || {})[l.exp] = ((byKey[k] || {})[l.exp] || 0) + l.qty;
    });
    var rowOf = {}, out = {}, filled = [], manual = [], used = {};
    ROWS.forEach(function (r) { rowOf[r[1] + '|' + r[2]] = r; });
    Object.keys(byKey).forEach(function (k) {
      var r = rowOf[k];
      var dates = Object.keys(byKey[k]).sort();
      var info = { key: k, dates: dates.map(function (d) { return { exp: d, qty: byKey[k][d] }; }) };
      if (!r) { used[k] = info; return; }
      info.row = r[0]; info.name = r[3];
      if (dates.length > MAX_DATES) { manual.push(info); return; }
      out[r[0]] = dates.map(function (d) { return [byKey[k][d], serial(d)]; });
      filled.push(info);
    });
    var lines = [];
    for (var row = FIRST_ROW; row <= LAST_ROW; row++) {
      var cells = [];
      for (var i = 0; i < MAX_DATES; i++) {
        var p = (out[row] || [])[i];
        cells.push(p ? p[0] : '', p ? p[1] : '');
      }
      lines.push(cells.join('\t'));
    }
    return { tsv: lines.join('\r\n'), filled: filled, manual: manual,
             sinFila: Object.keys(used).map(function (k) { return used[k]; }) };
  }

  var api = { ROWS: ROWS, build: build, serial: serial };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ExcelMap = api;
})(this);
