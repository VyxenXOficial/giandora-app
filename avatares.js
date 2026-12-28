/* Personajes animados del equipo. Todo está dibujado con SVG y animado con CSS, sin imágenes externas.
   Avatares.LISTA              los 10 personajes
   Avatares.html(id, pose)     dibujo completo · Avatares.pose(svg, pose) le cambia la pose
   Avatares.cara(id, dormido)  solo la carita (para los nombres de arriba)
   Avatares.patio(caja, medir, {movil})  escenario donde caminan: .update(personas), .layout()
   persona: {name, avatar, afk, act, me}    act: 'ref' o 'vit' si está contando ahí */
(function (root) {
  var CSS = `
  .avt{display:block;width:100%;height:100%;overflow:visible}
  .avt :is(.all,.hd,.hg,.bd,.bb,.eo,.tl,.aL,.aR,.mL,.mR,.lg,.er,.fc,.oh,.mr,.sh,.tb){transform-box:fill-box}
  .avt :is(.ec,.ef,.ep,.cap,.oh,.mr,.tb,.zq){display:none}
  .avt .all{transform-origin:50% 100%} .avt .sh{transform-origin:50% 50%}
  .avt .hg{transform-origin:50% 95%;transition:transform .55s cubic-bezier(.3,1.4,.5,1)} .avt .hd{transform-origin:50% 95%;animation:avH 3.2s ease-in-out infinite}
  .avt .bd{transform-origin:50% 100%;transition:transform .55s} .avt .bb{transform-origin:50% 100%;animation:avB 3.2s ease-in-out infinite}
  .avt .fc{transition:transform .35s} .avt .eo{transform-origin:50% 50%;animation:avE 5s infinite}
  .avt .tl{transform-origin:0% 90%;animation:avT 1.5s ease-in-out infinite alternate}
  .avt .er{transform-origin:50% 100%;animation:avO 5.5s ease-in-out infinite} .avt .er.cg{transform-origin:60% 6%;animation:avC 3.2s ease-in-out infinite}
  .avt .aL{transform-origin:76% 8%;transition:transform .35s} .avt .aR{transform-origin:24% 8%;transition:transform .35s} .avt .lg{transition:transform .5s}
  .avt .oh,.avt .mr{transform-origin:50% 10%}
  @keyframes avH{50%{transform:translateY(2.4px) rotate(1.2deg)}} @keyframes avB{50%{transform:scale(1.035,.965)}}
  @keyframes avE{0%,44%,48%,93%,100%{transform:scaleY(1)}46%,96.500%{transform:scaleY(.06)}} @keyframes avT{from{transform:rotate(-8deg)}to{transform:rotate(12deg)}}
  @keyframes avO{0%,70%,82%,100%{transform:rotate(0)}74%{transform:rotate(-9deg)}78%{transform:rotate(5deg)}} @keyframes avC{50%{transform:rotate(5deg)}}

  /* caminar: el pie pisa y empuja, el cuerpo rebota, brazos contrarios y la cara mira hacia donde va */
  .avt.walk .all{animation:avW .28s ease-in-out infinite alternate} .avt.walk .bd{transform:rotate(3deg)} .avt.walk .hg{transform:translateX(2px) rotate(2deg)}
  .avt.walk .hd{animation:avWh .28s ease-in-out infinite alternate} .avt.walk .fc,.avt.lado .fc{transform:translateX(5px)} .avt.walk .sh{animation:avS .28s ease-in-out infinite alternate}
  .avt.walk .lL{animation:avL .56s linear infinite} .avt.walk .lR{animation:avL .56s -.28s linear infinite}
  .avt.walk .aL{animation:avA .28s ease-in-out infinite alternate} .avt.walk .aR{animation:avA .28s ease-in-out infinite alternate-reverse}
  .avt.walk .er{animation:avOw .28s ease-in-out infinite alternate} .avt.walk .tl{animation-duration:.28s}
  @keyframes avW{from{transform:translateY(1px) scale(1.02,.98)}to{transform:translateY(-5px) scale(.985,1.02)}} @keyframes avWh{from{transform:rotate(-1.5deg) translateY(1.5px)}to{transform:rotate(1.5deg)}}
  @keyframes avL{0%{transform:translate(9px,0) rotate(-8deg)}10%{transform:translate(7px,0)}50%{transform:translate(-9px,0) rotate(10deg)}72%{transform:translate(-1px,-9px) rotate(16deg)}100%{transform:translate(9px,0) rotate(-8deg)}}
  @keyframes avA{from{transform:rotate(34deg)}to{transform:rotate(-30deg)}} @keyframes avOw{from{transform:rotate(-5deg)}to{transform:rotate(4deg)}} @keyframes avS{to{transform:scale(.86);opacity:.6}}
  /* Copito brinca, Pingu y Pío se tambalean */
  .avt.g-salta.walk .all{animation:avSa .56s linear infinite} .avt.g-salta.walk .lg{animation:avSl .56s linear infinite} .avt.g-salta.walk .sh{animation:avSs .56s linear infinite} .avt.g-salta.walk .er{animation:avSo .56s ease-in-out infinite}
  @keyframes avSa{0%,100%{transform:scale(1.07,.92)}18%{transform:translateY(-6px) scale(.95,1.07)}50%{transform:translateY(-19px) scale(.98,1.03)}85%{transform:translateY(-3px)}} @keyframes avSl{0%,100%{transform:translate(0)}50%{transform:translate(-6px,-3px) rotate(22deg)}}
  @keyframes avSs{50%{transform:scale(.62);opacity:.45}} @keyframes avSo{0%,100%{transform:rotate(-3deg)}30%{transform:rotate(-15deg)}75%{transform:rotate(8deg)}}
  .avt.g-pata.walk .all{animation:avP .28s ease-in-out infinite alternate} .avt.g-pata.walk :is(.aL,.aR){animation:none} .avt.g-pata.walk .aL{transform:rotate(38deg)} .avt.g-pata.walk .aR{transform:rotate(-38deg)}
  @keyframes avP{from{transform:rotate(-8deg) translateY(-1px)}to{transform:rotate(8deg) translateY(-1px)}}

  .avt.sit .hg{transform:translateY(10px)} .avt.sit .bd{transform:translateY(7px)} .avt.sit .aL{transform:translate(3px,9px) rotate(-12deg)} .avt.sit .aR{transform:translate(-3px,9px) rotate(12deg)} .avt.sit .lL{transform:translate(-9px,0) rotate(-16deg)} .avt.sit .lR{transform:translate(9px,0) rotate(16deg)}
  .avt.sit .eo{animation:avSu 3.4s ease-in-out infinite} .avt.sit .hd{animation:avSn 3.4s ease-in-out infinite} @keyframes avSu{0%,30%{transform:scaleY(.7)}60%,80%{transform:scaleY(.12)}90%{transform:scaleY(.8)}} @keyframes avSn{0%,30%{transform:rotate(0)}75%{transform:translateY(5px) rotate(8deg)}85%{transform:rotate(-2deg)}}
  .avt.sleep :is(.eo,.fr){display:none} .avt.sleep :is(.ec,.cap){display:block}
  .avt.sleep .hg{transform:translate(-7px,28px) rotate(-9deg);transition-duration:.8s} .avt.sleep .bd{transform:translate(11px,3px) scale(1.2,.62);transition-duration:.8s} .avt.sleep .aL{transform:translate(7px,12px) rotate(-62deg)} .avt.sleep .aR{transform:translate(1px,14px) rotate(24deg) scale(.85)} .avt.sleep .lL{transform:translate(18px,1px)} .avt.sleep .lR{transform:translate(20px,2px)}
  .avt.sleep .hd{animation-duration:4.4s} .avt.sleep .bb{animation:avZ 4.4s ease-in-out infinite} .avt.sleep .tl{animation-duration:4s} .avt.sleep .er{animation-duration:9s} .avt.sleep .sh{transform:scale(1.25,1)} @keyframes avZ{50%{transform:scale(1.05,1.14)}}

  .avt:is(.jump,.laugh,.dance,.five) :is(.eo,.mo){display:none} .avt:is(.jump,.laugh,.dance,.five) :is(.ef,.mr){display:block} .avt.wave .mo{display:none} .avt.wave .mr{display:block}
  .avt.jump .all{animation:avJ .6s cubic-bezier(.3,.1,.4,1) 2} .avt.jump .sh{animation:avSs .6s 2} .avt.jump .aL{transform:rotate(128deg)} .avt.jump .aR{transform:rotate(-128deg)} .avt.jump .tl{animation-duration:.18s}
  @keyframes avJ{0%,100%{transform:scale(1.1,.86)}14%{transform:translateY(-6px) scale(.93,1.09)}48%{transform:translateY(-27px) scale(.98,1.03)}82%{transform:translateY(-5px) scale(.97,1.04)}}
  .avt.wave .aR{animation:avV .36s ease-in-out infinite alternate} .avt.wave .hg{transform:rotate(-5deg)} .avt.wave .tl{animation-duration:.25s} @keyframes avV{from{transform:rotate(-112deg)}to{transform:rotate(-150deg)}}
  .avt.look .fc{animation:avK 3s ease-in-out infinite} @keyframes avK{0%,8%,92%,100%{transform:translateX(0)}18%,42%{transform:translateX(-7px)}56%,82%{transform:translateX(7px)}}
  .avt.stretch :is(.eo,.mo){display:none} .avt.stretch :is(.ec,.oh){display:block} .avt.stretch .aL{transform:rotate(150deg)} .avt.stretch .aR{transform:rotate(-150deg)} .avt.stretch .all{animation:avX 2s ease-in-out} @keyframes avX{30%,70%{transform:scale(.95,1.08)}}
  .avt.talk .mo{display:none} .avt.talk .oh{display:block;animation:avM .24s ease-in-out infinite alternate} .avt.talk .hd{animation:avN .48s ease-in-out infinite alternate} .avt.talk .aR{animation:avG .7s ease-in-out infinite alternate} .avt:is(.talk,.nod,.five,.punch) .fc{transform:translateX(5px)}
  @keyframes avM{from{transform:scale(1,.3)}to{transform:scale(1.05,1)}} @keyframes avN{from{transform:rotate(-2deg)}to{transform:rotate(3deg) translateY(1px)}} @keyframes avG{from{transform:rotate(-40deg)}to{transform:rotate(-92deg)}}
  .avt.nod .hd{animation:avY .55s ease-in-out infinite alternate} @keyframes avY{to{transform:translateY(4px) rotate(3deg)}}
  .avt.laugh .all{animation:avR .16s ease-in-out infinite alternate} .avt.laugh .hg{transform:rotate(-7deg)} .avt.laugh .aL{transform:rotate(-34deg)} .avt.laugh .aR{transform:rotate(34deg)} @keyframes avR{to{transform:translateY(-3px)}}
  /* manotazos de juguete: cabeza hacia atrás, ojos apretados y manos a mil */
  .avt.punch :is(.eo,.mo){display:none} .avt.punch :is(.ep,.mr){display:block} .avt.punch .hg{transform:translateX(-5px) rotate(-9deg)} .avt.punch .bd{transform:rotate(4deg)} .avt.punch .hd{animation:avR .2s infinite alternate}
  .avt.punch .aR{animation:avQ .17s ease-in-out infinite alternate} .avt.punch .aL{animation:avQ2 .17s ease-in-out infinite alternate-reverse} .avt.punch .all{animation:avQa .34s ease-in-out infinite alternate} .avt.punch .tl{animation-duration:.2s}
  @keyframes avQ{from{transform:translate(3px,-2px) rotate(-138deg)}to{transform:translate(9px,0) rotate(-58deg)}} @keyframes avQ2{from{transform:translate(28px,0) rotate(-142deg)}to{transform:translate(34px,2px) rotate(-66deg)}} @keyframes avQa{from{transform:translateX(-3px)}to{transform:translateX(4px) translateY(-2px)}}
  .avt.dizzy :is(.eo,.mo){display:none} .avt.dizzy :is(.ep,.oh){display:block} .avt.dizzy .hd{animation:avDz .9s linear infinite} .avt.dizzy .bd{transform:translateY(7px)} .avt.dizzy .hg{transform:translateY(9px)} .avt.dizzy .lL{transform:translate(-9px,0) rotate(-16deg)} .avt.dizzy .lR{transform:translate(9px,0) rotate(16deg)}
  @keyframes avDz{0%,100%{transform:rotate(-7deg)}25%{transform:translateY(3px)}50%{transform:rotate(7deg)}75%{transform:translateY(-2px)}}
  .avt.dance .all{animation:avDa .9s ease-in-out infinite} .avt.dance .aL{animation:avDl .45s ease-in-out infinite alternate} .avt.dance .aR{animation:avDr .45s ease-in-out infinite alternate} .avt.dance .lL{animation:avDf .9s infinite} .avt.dance .lR{animation:avDf .9s -.45s infinite} .avt.dance .tl{animation-duration:.22s}
  @keyframes avDa{0%,50%,100%{transform:scale(1.04,.95)}25%{transform:translate(-5px,-7px) rotate(-6deg)}75%{transform:translate(5px,-7px) rotate(6deg)}} @keyframes avDl{from{transform:rotate(30deg)}to{transform:rotate(135deg)}} @keyframes avDr{from{transform:rotate(-135deg)}to{transform:rotate(-30deg)}} @keyframes avDf{0%,50%,100%{transform:translateY(0)}25%{transform:translateY(-6px)}}
  .avt.five .all{animation:avJ .6s 1} .avt.five .aR{transform:translate(4px,-3px) rotate(-118deg)}
  /* contando: tablita en mano, apunta y voltea a ver */
  .avt.count .tb{display:block} .avt.count .aL{transform:translate(1px,-1px) rotate(-24deg)} .avt.count .aR{animation:avCw .3s ease-in-out infinite alternate} .avt.count .hg{animation:avCh 5s ease-in-out infinite} .avt.count .fc{animation:avCf 5s ease-in-out infinite}
  @keyframes avCw{from{transform:translate(-2px,0) rotate(50deg)}to{transform:translate(-4px,1px) rotate(60deg)}} @keyframes avCh{0%,48%,100%{transform:translateY(2px) rotate(3deg)}58%,88%{transform:rotate(-6deg)}} @keyframes avCf{0%,48%,100%{transform:translate(0,4px)}58%,70%{transform:translate(-6px,-4px)}76%,88%{transform:translate(6px,-4px)}}
  .avt.up :is(.mo,.sh){display:none} .avt.up .oh{display:block} .avt.up .aL{animation:avU .22s infinite alternate} .avt.up .aR{animation:avU2 .22s infinite alternate-reverse} .avt.up .lL{animation:avL .3s linear infinite} .avt.up .lR{animation:avL .3s -.15s linear infinite} @keyframes avU{from{transform:rotate(70deg)}to{transform:rotate(125deg)}} @keyframes avU2{from{transform:rotate(-70deg)}to{transform:rotate(-125deg)}}

  .patio{overflow:hidden;pointer-events:none} .patio.pc{position:fixed;inset:0;z-index:7}
  .patio.mv{position:relative;background:linear-gradient(#fdeee2,#fae3d3 72%,#d9a878 72%,#c48f60);border-bottom:1px solid #e3cbb8}
  .patio.mv::before{content:"";position:absolute;inset:0 0 auto;height:11px;background:radial-gradient(circle at 50% 0,#f7a8bb 10.500px,transparent 11px) 0 0/44px 11px repeat-x,radial-gradient(circle at 50% 0,#fff 10.500px,transparent 11px) 22px 0/44px 11px repeat-x}
  .pzone{position:absolute;top:0;bottom:0} .pzone.l{left:0} .pzone.r{right:0} .pzone.m{left:0;right:0}
  .actor{position:absolute;left:0;width:var(--s);height:calc(var(--s)*1.367);bottom:0;z-index:2;transition-property:transform,bottom;transition-timing-function:linear,ease-in-out;transition-duration:0s,.7s;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .actor .fl{width:100%;height:100%;transition:transform .22s} .actor .fl.iz{transform:scaleX(-1);--vol:-1}   /* --vol: el logo y las letras no se leen al revés */
  .actor .tag{position:absolute;top:calc(100% + 1px);left:50%;transform:translateX(-50%);background:#fff;color:#4a2418;border:1.5px solid #e6d5c8;border-radius:99px;font:700 11px/1 system-ui,sans-serif;padding:4px 8px;white-space:nowrap;max-width:calc(var(--s)*1.25);overflow:hidden;text-overflow:ellipsis}
  .mv .actor .tag{font-size:10px;padding:2px 6px;border-width:1px;max-width:calc(var(--s)*1.15);top:calc(100% + 2px)}
  .zzz{position:absolute;left:62%;top:26%;display:none;font:800 17px system-ui,sans-serif;color:#7a6bb0} .mv .zzz{font-size:12px} .zs .zzz{display:block} .zzz i{position:absolute;font-style:normal;opacity:0;animation:avZz 3.6s linear infinite} .zzz i:nth-child(2){animation-delay:1.2s} .zzz i:nth-child(3){animation-delay:2.4s}
  @keyframes avZz{0%{opacity:0;transform:translate(0,0) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translate(20px,-46px) scale(1.25) rotate(14deg)}}
  .globo{position:absolute;left:50%;bottom:calc(100% - var(--s)*.12);transform:translateX(-50%);background:#fff;border:2px solid #4a2418;border-radius:14px;padding:4px 9px;font:700 15px/1.15 system-ui,sans-serif;color:#4a2418;white-space:nowrap;z-index:5;transform-origin:50% 100%;animation:avGl .25s cubic-bezier(.3,1.7,.5,1)} .mv .globo{font-size:12px;padding:2px 7px;border-width:1.5px;bottom:calc(100% - var(--s)*.2)}
  .globo::after{content:"";position:absolute;left:50%;top:100%;width:8px;height:8px;margin:-5px 0 0 -4px;background:#fff;border:solid #4a2418;border-width:0 2px 2px 0;transform:rotate(45deg)} @keyframes avGl{from{transform:translateX(-50%) scale(.2)}}
  .fxp{position:absolute;left:0;top:0;z-index:6;font:800 calc(var(--s)*.26)/1 system-ui,sans-serif;pointer-events:none}
  .shelf{position:absolute;left:6px;right:6px;height:10px;border-radius:6px;background:linear-gradient(#d9a878,#b57f50);box-shadow:0 3px 6px rgba(74,36,24,.25)}
  .prop{position:absolute;left:0;z-index:1;transform-origin:50% 100%} .prop svg{display:block;width:100%;height:100%;overflow:visible} .prop .frio{animation:avFr 2.6s ease-in-out infinite} .prop .frio:nth-of-type(2n){animation-delay:1.3s} @keyframes avFr{0%{opacity:0;transform:translateY(-3px)}50%{opacity:.9}100%{opacity:0;transform:translateY(9px)}}
  .prop .luz{animation:avLu 2.4s ease-in-out infinite} @keyframes avLu{50%{opacity:.55}}
  .hum{position:absolute;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 30%,#e6dff0 75%,#cfc5dd);z-index:5}
  .ovni{position:absolute;left:0;top:0;width:calc(var(--s)*1.7);z-index:4} .mv .ovni{width:calc(var(--s)*1.25)} .ovni svg{display:block;width:100%;overflow:visible} .ovni .lz{animation:avLz .5s steps(2) infinite} .ovni .lz:nth-child(odd){animation-delay:.25s} @keyframes avLz{50%{opacity:.25}}
  .rayo{position:absolute;left:50%;top:72%;width:92%;transform:translateX(-50%) scaleY(0);transform-origin:50% 0;background:linear-gradient(rgba(150,255,190,.75),rgba(150,255,190,.12));clip-path:polygon(36% 0,64% 0,100% 100%,0 100%)}
  @media (prefers-reduced-motion:reduce){.avt *,.prop *,.globo{animation:none!important}}`;

  /* ---------- dibujo ---------- */
  var mez = function (a, b, t) { return '#' + [1, 3, 5].map(function (i) { return Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0'); }).join(''); };
  var el = function (cx, cy, rx, ry, f, x) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + (x || '') + '/>'; };
  var pa = function (d, f, x) { return '<path d="' + d + '" fill="' + f + '" ' + (x || '') + '/>'; };
  var st = function (c, w) { return 'stroke="' + c + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"'; };
  var par = function (f) { return f(0) + '<g transform="translate(120 0) scale(-1 1)">' + f(1) + '</g>'; };   // dibuja un lado y lo refleja
  var oreja = function (s, cuelga) { return '<g class="er' + (cuelga ? ' cg' : '') + '">' + s + '</g>'; };
  var CAB = 'M60 15 C85 15 100 30 101 51 C102 72 85 82 60 82 C35 82 18 72 19 51 C20 30 35 15 60 15Z';
  var CUE = 'M60 74 C77 74 87 89 88 104 C88 117 77 122 60 122 C43 122 32 117 32 104 C33 89 43 74 60 74Z';
  var CREMA = 'M60 -3 Q79 3 77 16 Q96 18 93 35 Q108 43 101 62 Q94 82 60 82 Q26 82 19 62 Q12 43 27 35 Q24 18 43 16 Q41 3 60 -3Z';

  /* c color, k contorno, b panza; at: detrás de la cabeza · marcas: manchas recortadas a la cabeza · cara: hocico y nariz
     ex: accesorio del cuerpo · eh: accesorio de la cabeza · tl: cola · g: forma de caminar */
  var P = {
    michi: { cuello: 1, chica: 1, n: 'Michi', c: '#f9b566', k: '#7d431b', b: '#fff3e2', hoc: 1,
      at: function (p) { return par(function () { return oreja(pa('M26 42 Q18 14 26 5 Q43 9 54 24Z', p.g1, st(p.k)) + pa('M31 28 Q27 16 30 12 Q40 16 45 23Z', '#ffb3b0')); }); },
      marcas: function () { return pa('M53 10 Q54 22 57 30 L60 14 L63 30 Q66 22 67 10Z', '#e08a35') + par(function () { return pa('M16 46 Q26 47 32 51 M16 57 Q25 56 31 58', 'none', st('#e08a35', 3.4)); }); },
      cara: function (p) { return pa('M56.500 59 Q60 57.500 63.500 59 Q62 63 60 63 Q58 63 56.500 59Z', '#e8707a', st('#b8485a', 1)) + par(function () { return pa('M35 65 L20 62 M35 69 L22 73', 'none', st(p.k, 1.3)); }); },
      tl: function (p) { return pa('M80 110 Q108 110 105 86 Q102 74 94 80', 'none', st(p.k, 13)) + pa('M80 110 Q108 110 105 86 Q102 74 94 80', 'none', st(p.c, 8.6)) + pa('M104 84 Q102 75 94.500 79.500', 'none', st('#fff3e2', 7)); },
      ex: function () { return '<g transform="translate(60 84)">' + pa('M0 0 Q-12 -11 -15 -5 Q-17 4 -13 8 Q-7 7 0 0 M0 0 Q12 -11 15 -5 Q17 4 13 8 Q7 7 0 0Z', '#f0708f', st('#a93255', 2)) + el(0, 0, 4.2, 4.2, '#ffa3b8', st('#a93255', 2)) + '</g>'; } },
    firulais: { n: 'Firulais', c: '#fff7ec', k: '#6d4a32', b: '#ffffff', hoc: 1,
      marcas: function () { return pa('M62 8 Q104 4 106 48 Q104 68 78 66 Q64 60 68 42 Q69 24 62 8Z', '#dda066'); },
      frente: function (p) { return par(function () { return oreja(pa('M30 22 Q8 22 9 50 Q10 71 21 69 Q33 62 34 34Z', '#a8683a', st(p.k)) + pa('M25 30 Q15 34 16 52', 'none', st('#c58a5c', 3)), 1); }); },
      cara: function () { return el(60, 59, 6.4, 4.6, '#3a2418') + el(58, 57.4, 2, 1.1, '#8d6b58') + pa('M56 70 Q56 79 60 79 Q64 79 64 70Z', '#f58592', st('#c4505f', 1.2) + ' class="mo"'); },
      tl: function (p) { return pa('M82 104 Q100 100 101 82', 'none', st(p.k, 13)) + pa('M82 104 Q100 100 101 82', 'none', st('#dda066', 8.600)); }, cola: .28,
      ex: function () { return pa('M39 83 Q60 94 81 83', 'none', st('#8f1f1b', 8.4)) + pa('M39 83 Q60 94 81 83', 'none', st('#e04a43', 5)) + el(60, 94, 5.6, 5.6, '#ffd45a', st('#a87400', 1.8)) + el(58.500, 92.500, 1.600, 1.600, '#fff4c9'); } },
    copito: { flor: 1, n: 'Copito', c: '#ffffff', k: '#8d7f98', b: '#fdeef5', g: 'salta',
      at: function (p) { return par(function () { return '<g transform="rotate(-9 44 20)">' + oreja(pa('M34 24 Q29 -30 43 -31 Q58 -30 54 24Z', p.g1, st(p.k)) + pa('M39 20 Q36 -21 43.500 -22 Q51 -21 49 20Z', '#ffc2d5')) + '</g>'; }); },
      cara: function () { return pa('M56 59.500 Q60 57 64 59.500 Q62 63.500 60 63.500 Q58 63.500 56 59.500Z', '#f38dab', st('#c65f80', 1)) + pa('M57 68.500 h6 v5.500 q-3 1.800 -6 0Z', '#fff', st('#8d7f98', 1.3) + ' class="mo"'); },
      tl: function (p) { return el(88, 107, 9.5, 9.5, p.g1, st(p.k)); },
      ex: function () { return pa('M38 84 Q60 96 82 84', 'none', st('#4d7fae', 6.4)) + pa('M38 84 Q60 96 82 84', 'none', st('#8fc3ee', 3.4)); },
      eh: function () { return '<g transform="translate(84 25)">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-6.500" rx="4.600" ry="6" fill="#ffd45f" stroke="#e0a21c" stroke-width="1" transform="rotate(' + a + ')"/>'; }).join('') + el(0, 0, 3.8, 3.8, '#f3722c') + '</g>'; } },
    chef: { n: 'Osito chef', c: '#cf9361', k: '#64391b', b: '#f5dab8', hoc: 1,
      at: function (p) { return par(function () { return oreja(el(29, 25, 13, 13, p.g1, st(p.k)) + el(30, 26, 6.8, 6.8, '#f0c49a')); }); },
      cara: function () { return pa('M54 58 Q60 54 66 58 Q64 64.500 60 64.500 Q56 64.500 54 58Z', '#4a2a16') + el(58, 58.400, 1.800, 1, '#a58370'); }, hocC: '#f5dab8',
      tl: function (p) { return el(87, 109, 7.5, 7.5, p.g1, st(p.k)); },
      ex: function () { return pa('M42 82 L47 92 Q60 96 73 92 L78 82 M44 94 Q60 99 76 94 L79 116 Q60 124 41 116Z', '#ffffff', st('#b9a89b', 2)) + pa('M52 104 H68 V111 Q60 115 52 111Z', '#fdf3ea', st('#d3c3b6', 1.5)) + pa('M60 110.500 Q55.500 107 57.500 105 Q59 104.200 60 106 Q61 104.200 62.500 105 Q64.500 107 60 110.500Z', '#ee6b83'); },
      eh: function () { return '<g class="fr">' + pa('M41 20 Q26 15 32 1 Q41 -10 50 -4 Q60 -19 72 -4 Q84 -10 89 2 Q93 15 79 20Z', '#fff', st('#a8968a')) + pa('M47 16 Q44 6 48 2 M60 16 V0 M73 16 Q76 6 73 2', 'none', st('#ddd0c6', 2)) + pa('M41 13 Q60 20 79 13 V25 Q60 32 41 25Z', '#fff', st('#a8968a')) + '</g>'; } },
    rufo: { chica: 1, n: 'Rufo', c: '#f5853f', k: '#712e0e', b: '#fff4ea',
      at: function (p) { return par(function () { return oreja(pa('M24 44 Q12 12 21 0 Q43 7 55 24Z', p.g1, st(p.k)) + pa('M21 0 Q16 7 18 17 Q28 14 35 7.500Z', '#5a2a14') + pa('M28 32 Q23 20 26 16 Q37 18 44 25Z', '#ffd9bd')); }); },
      marcas: function () { return par(function () { return pa('M12 54 Q32 52 46 58 Q54 61 60.500 60 L60.500 90 L10 90Z', '#fff6ee'); }); },
      cara: function () { return pa('M54.500 60 Q60 56.500 65.500 60 Q63 65.500 60 65.500 Q57 65.500 54.500 60Z', '#3a2018') + el(58.200, 60, 1.700, 1, '#8d6b58'); },
      tl: function (p) { return pa('M76 112 Q86 86 107 68 Q128 92 110 112 Q95 123 76 112Z', p.g1, st(p.k)) + pa('M95 79 Q101 73 107 68 Q119 82 117 95 Q111 88 105.500 91 Q102 83 95 79Z', '#fff6ee', st(p.k, 1.8)); },
      ex: function () { return pa('M37 82 Q60 95 83 82 L83 90 Q60 103 37 90Z', '#43a59a', st('#1f5c56', 2)) + pa('M70 93 L81 109 L68 112 L63 95Z', '#43a59a', st('#1f5c56', 2)) + pa('M69 108 L79.500 105.500', 'none', st('#bfeae3', 2.4)); } },
    bambu: { n: 'Bambú', c: '#ffffff', k: '#33333d', b: '#ffffff', d: '#45454f',
      at: function () { return par(function () { return oreja(el(27, 24, 13.500, 13.500, '#45454f', st('#26262e')) + el(28, 25, 6.500, 6.500, '#5d5d69')); }); },
      parche: function () { return par(function () { return '<ellipse cx="42.500" cy="54.500" rx="12" ry="14.500" fill="#45454f" transform="rotate(26 42.500 54.500)"/>'; }); }, claro: 1,
      cara: function () { return pa('M55.500 61 Q60 58 64.500 61 Q62.500 65.500 60 65.500 Q57.500 65.500 55.500 61Z', '#33333d'); },
      tl: function () { return el(86, 110, 6.500, 6.500, '#ffffff', st('#33333d')); },
      eh: function () { return '<g class="fr">' + pa('M82 25 L91 -4', 'none', st('#4a8038', 5)) + pa('M84.500 17 L87.500 18', 'none', st('#a8dd88', 1.6)) + pa('M90 0 Q105 -13 112 -1 Q103 9 90 0Z M87 11 Q74 -2 67 8 Q75 18 87 11Z', '#86cc62', st('#4a8038', 1.8)) + pa('M91 0 L106 -2 M86 11 L73 8', 'none', st('#5f9f47', 1.2)) + '</g>'; } },
    ratoncita: { n: 'Pastelito', c: '#d2a277', k: '#5e3a27', b: '#fdf0de', hoc: 1, hocC: '#fffaf2', flor: 1,
      at: function (p) { return par(function () { return oreja(el(21, 20, 20, 20, p.g1, st(p.k)) + el(22.500, 21.500, 13, 13.500, '#f7a9b0') + pa('M13 17 Q15 11 21 10.500', 'none', st('#fccfd2', 2.600))); }); },
      marcas: function () { return pa('M10 66 Q24 52 40 60 Q50 55 60 55 Q70 55 80 60 Q96 52 110 66 L110 92 L10 92Z', '#fdf0de') + pa('M60 12 Q56 22 60 32 Q64 22 60 12Z', '#b0835f') + el(43, 38.500, 4.600, 2.300, '#fff7ea') + el(77, 38.500, 4.600, 2.300, '#fff7ea'); }, sinCejas: 1,
      cara: function (p) { return pa('M55.500 59.500 Q60 56.500 64.500 59.500 Q62.500 64 60 64 Q57.500 64 55.500 59.500Z', '#ee7f8c', st('#b8485a', 1)) + el(58.600, 59.700, 1.300, .8, '#ffd3d6') + par(function () { return pa('M34 66 L16 63 M34 69.500 L18 74', 'none', st(p.k, 1.300)); }); },
      tl: function (p) { var d = 'M80 113 Q104 121 107 103 Q108 91 119 92'; return pa(d, 'none', st(p.k, 8)) + pa(d, 'none', st('#f2a5ab', 4)); },
      eh: function () { return '<g transform="translate(83 15) rotate(14)">' + pa('M0 0 Q-13 -12 -17 -6 Q-19 5 -14 9 Q-7 8 0 0 M0 0 Q13 -12 17 -6 Q19 5 14 9 Q7 8 0 0Z', '#ff9db4', st('#b04a68', 2)) + pa('M-13 -4 Q-9 -2 -5 -1 M13 -4 Q9 -2 5 -1', 'none', st('#d96c8a', 1.500)) + el(0, 0, 4.600, 4.800, '#ffb9c9', st('#b04a68', 2)) + '</g>'; } },
    pingu: { n: 'Pingu', c: '#5670a3', k: '#1f2a47', b: '#ffffff', pie: '#f9a03f', g: 'pata', pico: 1, anchoB: 20,
      marcas: function () { return pa('M60 36 Q47 19 33 32 Q21 47 28 67 Q38 90 60 90 Q82 90 92 67 Q99 47 87 32 Q73 19 60 36Z', '#fff'); },
      ex: function () { return pa('M36 82 Q60 95 84 82 L85 91 Q60 104 35 91Z', '#ec6238', st('#8e300f', 2)) + pa('M44 94 L39 113 L51 115 L54 97Z', '#ec6238', st('#8e300f', 2)) + pa('M41 108 L51.500 110 M42.500 102 L52.500 104', 'none', st('#ffd9a0', 2.4)); },
      eh: function () { return '<g class="fr">' + pa('M57 16 Q54 7 47 8 M60 15 Q61 5 56 1', 'none', st('#1f2a47', 3)) + '</g>'; } },
    pio: { n: 'Pío', c: '#ffdc62', k: '#a26c00', b: '#fff1b8', pie: '#f58f29', g: 'pata', pico: 1, alas: 1,
      at: function (p) { return oreja(pa('M58 20 Q46 8 50 -3 Q58 0 60 9 Q62 -7 73 -6 Q76 7 64 20Z', p.g1, st(p.k))); },
      tl: function (p) { return pa('M82 110 Q98 108 102 94 Q92 92 84 98Z', p.g1, st(p.k)); },
      ex: function () { return pa('M32 100 L41 92 L47 100 L54 92 L60 100 L66 92 L73 100 L79 92 L88 100 Q89 122 60 123 Q31 122 32 100Z', '#fffdf7', st('#b09a70')) + pa('M40 108 Q42 116 50 118', 'none', st('#eadfc6', 2.500)); } },
    cupcake: { n: 'Cupcake', c: '#ffb3c8', k: '#a8486a', b: '#ffb3c8', cup: 1,
      marcas: function () { return pa('M43 16 Q60 26 77 16 M27 35 Q58 50 93 35', 'none', st('#f4809f', 3)) + pa('M46 6 Q50 1 57 0 M31 24 Q34 20 39 20 M22 47 Q24 42 29 40', 'none', st('#ffe6ee', 3.4)) + [[36, 30, '#6fd6ee', 30], [80, 26, '#ffe14f', -40], [54, 29, '#a5e98a', 70], [89, 47, '#bf9bff', 15], [25, 55, '#ffe14f', -20], [70, 37, '#6fd6ee', 0], [64, 9, '#a5e98a', 20]].map(function (s) { return '<rect x="' + s[0] + '" y="' + s[1] + '" width="8" height="3.400" rx="1.700" fill="' + s[2] + '" transform="rotate(' + s[3] + ' ' + s[0] + ' ' + s[1] + ')"/>'; }).join(''); },
      cara: function () { return ''; },
      eh: function () { return '<g class="fr">' + pa('M61 -6 Q63 -19 75 -21', 'none', st('#5c8a3a', 2.8)) + pa('M66 -15 Q75 -15 78 -8 Q69 -6 66 -15Z', '#86cc62', st('#4a8038', 1.4)) + el(60, 1, 9.500, 9.500, '#e63946', st('#8f1420')) + el(56.500, -2.500, 2.800, 2.200, '#ffb0b6') + '</g>'; } }
  };
  /* el personaje puede traer ropa: "michi.mg" = michi con mandil (m) y gorra (g) */
  var de = function (id) { id = String(id).split('.')[0]; return Object.prototype.hasOwnProperty.call(P, id) ? P[id] : P.michi; };
  var ropa = function (id) { return String(id).split('.')[1] || ''; };

  /* degradados y recortes compartidos por todos los dibujos */
  var defs = '<radialGradient id="avOj" cx=".5" cy=".85" r=".75"><stop offset="0" stop-color="#7a4a34"/><stop offset=".55" stop-color="#33201a"/><stop offset="1" stop-color="#231410"/></radialGradient>'
    + '<radialGradient id="avRb"><stop offset="0" stop-color="#ff7f93" stop-opacity=".75"/><stop offset="1" stop-color="#ff8fa3" stop-opacity="0"/></radialGradient>'
    + '<linearGradient id="avCr" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#eafaff" stop-opacity=".85"/><stop offset=".5" stop-color="#bfe6f5" stop-opacity=".45"/><stop offset="1" stop-color="#e2f6ff" stop-opacity=".7"/></linearGradient>'
    + '<linearGradient id="avMt" x1="0" x2="1"><stop offset="0" stop-color="#f4f8fb"/><stop offset=".6" stop-color="#d3dfe8"/><stop offset="1" stop-color="#aebfcc"/></linearGradient>'
    + '<linearGradient id="avMd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d9a06c"/><stop offset="1" stop-color="#a86d3f"/></linearGradient>';
  /* uniforme de Giandora: logo, mandil y gorra (se dibujan una vez y se reutilizan) */
  defs += '<g id="avLogo" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -130 L13 -124 L25 -115 L36 -111 L49 -111 L64 -111 L77 -106 L86 -96 L91 -82 L95 -69 L102 -59 L113 -50 L124 -40 L128 -27 L126 -13 L120 0 L116 12 L117 25 L120 39 L120 53 L113 65 L100 73 L88 79 L78 87 L71 98 L64 111 L53 120 L40 122 L25 119 L12 116 L0 118 L-13 123 L-27 127 L-41 125 L-51 116 L-60 104 L-68 94 L-80 89 L-94 84 L-106 77 L-113 65 L-113 51 L-112 36 L-114 24 L-121 13 L-128 0 L-131 -14 L-126 -27 L-116 -38 L-107 -48 L-102 -59 L-100 -73 L-97 -87 L-88 -97 L-74 -102 L-60 -104 L-47 -106 L-37 -114 L-26 -123 L-14 -130Z"/><path d="M-114 -45 C-108 -15 -85 -3 -55 -3 C-10 -5 45 -40 40 -65 C35 -90 -20 -70 -45 -40 C-70 -12 -68 10 -50 33 C-30 55 30 65 65 45 C100 25 85 0 40 -2 C0 -3 -35 15 -55 38 C-72 60 -75 80 -62 104"/></g>'
    + '<linearGradient id="avVd" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#3f6459"/><stop offset=".5" stop-color="#2b463e"/><stop offset="1" stop-color="#1e332d"/></linearGradient>'
    + '<radialGradient id="avTn" cx=".36" cy=".2" r="1"><stop offset="0" stop-color="#f0d8b4"/><stop offset=".5" stop-color="#d9b88d"/><stop offset="1" stop-color="#b98f61"/></radialGradient>'
    + '<g id="avMandil">' + pa('M48 90 Q45 82 42 78 M72 90 Q75 82 78 78', 'none', st('#1a100c', 7)) + pa('M48 90 Q45 82 42 78 M72 90 Q75 82 78 78', 'none', st('#35564c', 3.600))
    + pa('M45.500 87 Q60 90 74.500 87 Q76 97 87 102 Q90 111 86 119 Q60 127 34 119 Q30 111 33 102 Q44 97 45.500 87Z', 'url(#avVd)', st('#1a100c', 2.200)) + pa('M47.500 90.500 Q60 93 72.500 90.500', 'none', st('#5d8579', 1) + ' stroke-dasharray="2 2.400"')
    + '<g style="transform:scaleX(var(--vol,1));transform-origin:60px 0"><use href="#avLogo" transform="translate(60 97.500) scale(.046)" stroke="#fff" stroke-width="20"/><text x="60" y="109.500" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-weight="700" font-size="6.800" fill="#fff">Giandora</text></g>'
    + pa('M39 110.500 L50 112 L49.500 119 Q43 119.500 38.500 117.500Z M81 110.500 L70 112 L70.500 119 Q77 119.500 81.500 117.500Z', '#2f4d44', st('#1a100c', 1.500)) + '</g>'
    + '<g id="avGorra">' + pa('M31 24 Q29 -10 60 -11 Q91 -10 89 24 Q60 14 31 24Z', 'url(#avTn)', st('#4a2c17', 2.400)) + pa('M60 -11 V17 M41 -4 Q35 5 35.500 21 M79 -4 Q85 5 84.500 21', 'none', st('#b08a5f', 1.300)) + el(60, -11.500, 5, 2.600, '#e3c69d', st('#4a2c17', 2))
    + '<g style="transform:scaleX(var(--vol,1));transform-origin:60px 0"><use href="#avLogo" transform="translate(60 4) scale(.075)" stroke="#4a2c17" stroke-width="21"/></g>' + pa('M30 22 Q60 11 90 22 Q97 32 92 37 Q86 38 78 34.500 Q60 29 42 34.500 Q34 38 28 37 Q23 32 30 22Z', 'url(#avTn)', st('#4a2c17', 2.400)) + pa('M34 25.500 Q60 16.500 86 25.500 M32 30 Q60 21 88 30', 'none', st('#b08a5f', 1.300)) + '</g>';
  Object.keys(P).forEach(function (id) {
    var p = P[id], blanco = p.c === '#ffffff' || p.c === '#fff7ec';
    p.id = id; p.g1 = 'url(#avG-' + id + ')';
    defs += '<radialGradient id="avG-' + id + '" cx=".38" cy=".25" r=".95"><stop offset="0" stop-color="' + mez(p.c, '#ffffff', .5) + '"/><stop offset=".45" stop-color="' + p.c + '"/><stop offset="1" stop-color="' + mez(p.c, p.k, blanco ? .2 : .3) + '"/></radialGradient>'
      + '<radialGradient id="avD-' + id + '" cx=".4" cy=".2" r="1"><stop offset="0" stop-color="' + mez(p.d || p.c, '#ffffff', .3) + '"/><stop offset=".5" stop-color="' + (p.d || p.c) + '"/><stop offset="1" stop-color="' + mez(p.d || p.c, p.k, .3) + '"/></radialGradient>'
      + '<clipPath id="avH-' + id + '"><path d="' + (p.cup ? CREMA : CAB) + '"/></clipPath>';
  });

  function cabeza(p, rp) {
    var y = p.ay || 53, ax = p.ax || 43, o = p.at ? p.at(p) : '', forma = p.cup ? CREMA : CAB;
    var dos = function (f) { return f(ax) + f(120 - ax); };
    o += pa(forma, p.g1);
    o += '<g clip-path="url(#avH-' + p.id + ')">' + (p.marcas ? '<g class="fc">' + p.marcas(p) + '</g>' : '') + pa('M14 58 Q24 88 60 88 Q98 88 106 52 Q96 76 60 76.500 Q26 76 14 58Z', p.k, 'opacity=".13"') + (p.cup ? '' : '<ellipse cx="42" cy="26" rx="13" ry="5" fill="#fff" opacity=".55" transform="rotate(-24 42 26)"/>') + '</g>';
    o += pa(forma, 'none', st(p.k));
    o += '<g class="fc">' + (p.parche ? p.parche() : '') + (p.hoc ? el(60, 66, 15, 10.500, p.hocC || '#ffffff', 'opacity=".92"') : '');
    o += par(function () { return el(28.500, 67, 9, 6, 'url(#avRb)'); });
    /* boca abierta (hablar / asombro) y sonrisa grande */
    if (p.pico) o += '<g class="oh">' + pa('M53 62 Q60 60 67 62 Q66 74 60 74 Q54 74 53 62Z', '#8a2d2d', st('#a8530a', 1.8)) + '</g><g class="mr">' + pa('M52 62 Q60 60 68 62 Q67 75 60 75 Q53 75 52 62Z', '#8a2d2d', st('#a8530a', 1.8)) + el(60, 71, 3.5, 2.4, '#f58592') + '</g>'
      + pa('M50.500 60 Q60 51.500 69.500 60 Q66 66 60 66 Q54 66 50.500 60Z', '#fba63f', st('#a8530a', 1.8)) + pa('M55 58 Q59 55 63 56.500', 'none', st('#ffd694', 1.8));
    else { var by = p.cup ? 64 : 67.500;
      o += p.cara(p);
      if (!p.sinBoca) o += pa('M53.500 ' + by + ' Q56.500 ' + (by + 5) + ' 60 ' + by + ' Q63.500 ' + (by + 5) + ' 66.500 ' + by, 'none', st(p.cup ? '#8a3553' : mez(p.k, '#2a1510', .3), 2.1) + ' class="mo"');
      o += '<g class="oh">' + el(60, by + 4, 4.6, 5.8, '#7a2431', st('#5a1722', 1.2)) + el(60, by + 7, 2.8, 2, '#f58592') + '</g><g class="mr">' + pa('M50.500 ' + (by - 1) + ' Q60 ' + (by + 2) + ' 69.500 ' + (by - 1) + ' Q68 ' + (by + 11) + ' 60 ' + (by + 11) + ' Q52 ' + (by + 11) + ' 50.500 ' + (by - 1) + 'Z', '#7a2431', st('#5a1722', 1.6)) + el(60, by + 7.500, 4.4, 2.6, '#f58592') + '</g>'; }
    var linea = p.claro ? '#ffffff' : '#33201a';
    o += '<g class="eo">' + dos(function (x) { return (p.claro ? el(x, y, 7.4, 8.600, '#fff') : '') + el(x, y, 6, 7.400, 'url(#avOj)') + el(x - 2, y - 2.800, 2.500, 2.900, '#fff') + el(x + 2.200, y + 3, 1.200, 1.400, '#fff', 'opacity=".85"'); }) + '</g>';
    o += '<g class="ec">' + dos(function (x) { return pa('M' + (x - 6.500) + ' ' + y + ' q6.500 6.500 13 0', 'none', st(linea, 2.700)); }) + '</g>';
    o += '<g class="ef">' + dos(function (x) { return pa('M' + (x - 6.500) + ' ' + (y + 3) + ' q6.500 -9 13 0', 'none', st(linea, 3)); }) + '</g>';
    o += '<g class="ep">' + pa('M' + (ax - 5) + ' ' + (y - 5) + ' l9 5 l-9 5 M' + (125 - ax) + ' ' + (y - 5) + ' l-9 5 l9 5', 'none', st(linea, 2.900)) + '</g>';
    if (!p.claro && !p.sinCejas) o += '<g class="eo" style="animation:none">' + pa('M' + (ax - 5) + ' ' + (y - 12) + ' q4 -3 8 -1.500 M' + (125 - ax) + ' ' + (y - 12) + ' q-4 -3 -8 -1.500', 'none', st(mez(p.k, p.c, .25), 1.900)) + '</g>';
    o += '</g>' + (p.frente ? p.frente(p) : '') + (rp && rp.includes('g') ? '<g class="fr"><use href="#avGorra"' + (p.chica ? ' transform="translate(8.400 3) scale(.86)"' : '') + '/></g>' + (p.flor ? p.eh(p) : '') : p.eh ? p.eh(p) : '');   // la gorra cambia el gorro que traiga; moños y flores se quedan
    o += '<g class="cap">' + pa('M29 25 Q56 -26 100 4 Q107 12 103 20 Q88 10 84 26 Q56 12 29 25Z', '#8496de', st('#46549a', 2.200)) + pa('M52 3 l2 4 4 .4 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -.4Z M76 2 l1.500 3 3 .3 -2.300 2.200 .7 3 -2.900 -1.500 -2.900 1.500 .7 -3 -2.300 -2.200 3 -.3Z', '#ffe58a') + pa('M25 27 Q56 9 89 26 L88 35 Q56 18 26 36Z', '#fff', st('#a9aecb', 2)) + el(103, 21, 7, 7, '#fff', st('#a9aecb', 2)) + '</g>';
    return o;
  }
  function html(id, pose) {
    var p = de(id), rp = ropa(id), d = 'url(#avD-' + p.id + ')', pie = p.pie || d, pk = p.pie ? '#a8530a' : p.k;
    var pata = function (x, l) { return '<g class="lg ' + l + '">' + pa('M' + (x - 11.500) + ' 122 Q' + (x - 11) + ' 113.500 ' + x + ' 113.500 Q' + (x + 11) + ' 113.500 ' + (x + 11.500) + ' 122 Q' + (x + 11) + ' 128 ' + x + ' 128 Q' + (x - 11) + ' 128 ' + (x - 11.500) + ' 122Z', pie, st(pk)) + pa('M' + (x - 3.500) + ' 127 v-4 M' + (x + 3.500) + ' 127 v-4', 'none', st(pk, 1.500)) + '</g>'; };
    var brazo = p.alas ? 'M39 84 Q24 90 22 106 Q34 110 44 96Z' : 'M40 83 Q31 84 25 98 Q21 109 27 112.500 Q34 114 38.500 104 L45 91Z';
    var br = pa(brazo, d, st(p.k));
    return '<svg class="avt ' + (p.g ? 'g-' + p.g + ' ' : '') + (pose || 'idle') + '" data-g="' + (p.g || '') + '" viewBox="0 -34 120 164" aria-hidden="true">' + el(60, 127, 31, 4.5, '#4a2418', 'opacity=".16" class="sh"') + '<g class="all">'
      + '<g class="cap">' + pa('M8 112 Q6 101 20 102 Q52 97 84 102 Q96 101 94 113 Q97 126 82 125 Q50 129 20 125 Q5 126 8 112Z', '#cfe3fb', st('#7f9cc9', 2.200)) + pa('M16 118 Q50 123 86 118', 'none', st('#a9c5ea', 2)) + '</g>'
      + (p.tl ? '<g class="bd"><g class="tl"' + (p.cola ? ' style="animation-duration:' + p.cola + 's"' : '') + '>' + p.tl(p) + '</g></g>' : '') + pata(47, 'lL') + pata(73, 'lR')
      + '<g class="bd"><g class="bb">' + (p.cup ? pa('M32 78 H88 L80 119 Q60 124 40 119Z', '#93d8ec', st('#357a91')) + pa('M45 80 L49 119 M60 80 V121 M75 80 L71 119', 'none', st('#5cb0ca', 3)) + pa('M37 82 L43 116', 'none', st('#d2f1fa', 3)) + pa('M36 96 Q60 103 84 96', 'none', st('#ffffff', 2) + ' opacity=".5"')
        : pa(CUE, p.d ? 'url(#avG-' + p.id + ')' : p.g1, st(p.k)) + (p.d ? pa('M60 74 C72 74 80 82 84 92 Q60 99 36 92 C40 82 48 74 60 74Z', d) : '') + el(60, 106, p.anchoB || 17, 13.500, p.b, 'opacity=".95"')) + (rp.includes('m') ? '<use href="#avMandil"/>' + (p.cuello ? p.ex(p) : '') : p.ex ? p.ex(p) : '') + '</g></g>'
      + '<g class="hg"><g class="hd">' + cabeza(p, rp) + '</g></g>'
      + '<g class="aL"><g class="tb"><g transform="rotate(24 40 84) translate(55 99) rotate(-5)">' + pa('M-14 -11 h28 v29 h-28Z', '#b9825a', st('#6d4526', 2)) + pa('M-11 -7 h22 v22 h-22Z', '#fffdf8') + pa('M-7 -1 h13 M-7 4 h13 M-7 9 h8', 'none', st('#c2b2a6', 1.600)) + pa('M-5 -14 h10 v5 h-10Z', '#cfd8df', st('#7b8791', 1.500)) + '</g></g>' + br + '</g>'
      + '<g class="aR"><g transform="translate(120 0) scale(-1 1)"><g class="tb">' + pa('M31 101 L26 121', 'none', st('#8a5a1c', 5)) + pa('M31 101 L26.800 118', 'none', st('#ffcf4a', 2.800)) + '</g>' + br + '</g></g></g></svg>';
  }
  var cara = function (id, dormido) { return '<svg class="avt ' + (dormido ? 'sleep' : '') + '" viewBox="12 -4 96 92" aria-hidden="true" style="overflow:hidden">' + cabeza(de(id), ropa(id)) + '</svg>'; };
  var ponPose = function (svg, p) { svg.setAttribute('class', 'avt ' + (svg.dataset.g ? 'g-' + svg.dataset.g + ' ' : '') + p); };

  var pastel = function (x, y, c, t) { return '<g transform="translate(' + x + ' ' + y + ')">' + pa('M-9 0 V-8 Q0 -11 9 -8 V0 Q0 3 -9 0Z', c, st('#6b3a26', 1.200)) + pa('M-9 -8 Q-9 -12 0 -12 Q9 -12 9 -8 Q7 -5 4.500 -7 Q2 -3.500 0 -6.500 Q-3 -3.500 -5 -7 Q-7 -5 -9 -8Z', t, st('#6b3a26', 1)) + el(0, -13, 2, 2, '#e63946') + '</g>'; };
  var PROPS = {
    ref: { w: 1.15, vb: [100, 172], svg: '<svg viewBox="0 0 100 172">' + el(50, 170, 50, 4, '#4a2418', 'opacity=".16"') + pa('M8 6 Q8 2 14 2 H86 Q92 2 92 6 V166 H8Z', 'url(#avMt)', st('#5c7282', 2.600)) + pa('M14 164 h12 v6 h-12Z M74 164 h12 v6 h-12Z', '#5c7282')
      + pa('M8 6 Q8 2 14 2 H86 Q92 2 92 6 V22 H8Z', '#4fa3d1', st('#5c7282', 2.600)) + '<text x="50" y="17" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="11" fill="#fff">❄ FRÍO ❄</text>'
      + pa('M16 29 H84 V146 H16Z', '#eefaff', st('#5c7282', 2)) + [[30, 62, '#7a4632', '#f7c6d5'], [50, 62, '#f3d08c', '#fff'], [70, 62, '#a5442f', '#fff3e0'], [30, 100, '#f3d08c', '#8a5a3c'], [50, 100, '#7a4632', '#fff'], [70, 100, '#f3d08c', '#f79bb4'], [30, 138, '#a5442f', '#fff'], [50, 138, '#f3d08c', '#ffe58a'], [70, 138, '#7a4632', '#f7c6d5']].map(function (a) { return pastel.apply(0, a); }).join('')
      + pa('M16 65 H84 M16 103 H84 M16 141 H84', 'none', st('#9db7c6', 2.500)) + pa('M16 29 H84 V146 H16Z', 'url(#avCr)', 'opacity=".5"') + pa('M24 34 L40 34 L24 66Z M70 142 L80 142 L80 118Z', '#fff', 'opacity=".55"') + pa('M88 74 v28', 'none', st('#5c7282', 4)) + pa('M22 154 h56 M22 159 h56', 'none', st('#9db7c6', 2))
      + [24, 44, 64, 80].map(function (x) { return '<ellipse class="frio" cx="' + x + '" cy="34" rx="9" ry="3.500" fill="#fff"/>'; }).join('') + '</svg>' },
    vit: { w: 1.85, vb: [170, 118], svg: '<svg viewBox="0 0 170 118">' + el(85, 116, 84, 4, '#4a2418', 'opacity=".16"') + pa('M6 74 H164 V112 Q164 115 160 115 H10 Q6 115 6 112Z', 'url(#avMd)', st('#6d4526', 2.600)) + pa('M14 82 H50 V107 H14Z M58 82 H112 V107 H58Z M120 82 H156 V107 H120Z', 'none', st('#8c5a33', 2))
      + pa('M12 74 V22 Q12 6 30 6 H140 Q158 6 158 22 V74Z', '#fff8e6', st('#6d4526', 2.600)) + '<path class="luz" d="M18 12 H152 V40 H18Z" fill="#ffe9a8" opacity=".9"/>'
      + [[30, 38, '#7a4632', '#f7c6d5'], [54, 38, '#f3d08c', '#fff'], [85, 38, '#a5442f', '#fff3e0'], [116, 38, '#f3d08c', '#8a5a3c'], [140, 38, '#7a4632', '#fff'], [30, 71, '#f3d08c', '#f79bb4'], [54, 71, '#a5442f', '#fff'], [85, 71, '#f3d08c', '#ffe58a'], [116, 71, '#7a4632', '#fff'], [140, 71, '#a5442f', '#f7c6d5']].map(function (a) { return pastel.apply(0, a); }).join('')
      + pa('M12 41.500 H158', 'none', st('#c79a6b', 3)) + pa('M12 74 V22 Q12 6 30 6 H140 Q158 6 158 22 V74Z', 'url(#avCr)', 'opacity=".45"') + pa('M20 14 L44 14 L20 50Z M132 70 L152 70 L152 40Z', '#fff', 'opacity=".5"') + pa('M4 74 H166', 'none', st('#6d4526', 5)) + pa('M4 74 H166', 'none', st('#e8bb8a', 2.400)) + '</svg>' }
  };
  var OVNI = '<svg viewBox="0 0 160 90">' + pa('M48 44 Q50 4 80 4 Q110 4 112 44Z', '#bfeaf5', st('#4f8296') + ' opacity=".92"') + pa('M58 32 Q62 14 74 11', 'none', st('#fff', 3.500) + ' opacity=".8"') + el(80, 32, 12, 11, '#93e07d', st('#3f8a37', 2)) + el(75, 31, 3.200, 4.800, '#20301c') + el(85, 31, 3.200, 4.800, '#20301c') + el(74, 29.500, 1, 1.300, '#fff') + el(84, 29.500, 1, 1.300, '#fff') + pa('M77 38 Q80 40.500 83 38', 'none', st('#3f8a37', 1.500))
    + el(80, 53, 73, 20, '#8f79d6', st('#4e3c90')) + el(80, 47, 54, 10, '#b9a9ec') + el(62, 43, 20, 3, '#ddd4fa') + [20, 48, 80, 112, 140].map(function (x, i) { return '<circle class="lz" cx="' + x + '" cy="' + (57 + (i % 4 ? 6 : 0)) + '" r="5" fill="' + ['#ffe66d', '#ff8fa3', '#8ff0c0', '#ffe66d', '#ff8fa3'][i] + '" stroke="#4e3c90" stroke-width="1.400"/>'; }).join('') + '</svg>';

  /* ---------- escenario ---------- */
  var MIN = 72, RAZON = 1.367;                    // espacio mínimo a los lados (px) · alto/ancho del dibujo
  var azar = function (a, b) { return a + Math.random() * (b - a); }, uno = function (l) { return l[Math.floor(Math.random() * l.length)]; };
  var espera = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  var anima = function (e, k, o) { o.fill = 'forwards'; return Promise.race([e.animate(k, o).finished.catch(function () {}), espera(o.duration + (o.delay || 0) + 400)]); };   // termina aunque la compu vaya lenta
  var calmado = function () { return root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches; };
  var PLATICA = [['👋', '👋😄'], ['🍰❓', '😋👍'], ['☕', '☕😌'], ['🎂✨', '😍'], ['😂', '🤣'], ['🎵', '🎶'], ['🧁', '🤤']];   // solo emojis: que nadie lo confunda con un mensaje real

  function patio(caja, medir, op) {
    var movil = !!(op && op.movil);
    caja.classList.add('patio', movil ? 'mv' : 'pc');
    caja.innerHTML = movil ? '<div class="pzone m"></div>' : '<div class="pzone l"></div><div class="pzone r"></div>';
    var zonas = Array.from(caja.children), act = new Map(), gente = [], lados = new Map(), G = 0, S = 84, piso = 0, visible = false, forma = '';

    function pose(a, p) { a.pose = p; ponPose(a.svg, p); a.el.classList.toggle('zs', p === 'sleep'); }
    function mirar(a, d) { a.fl.classList.toggle('iz', d < 0); }
    function globo(a, t) { if (a.gl) { a.gl.remove(); a.gl = null; } if (t) { a.gl = document.createElement('div'); a.gl.className = 'globo'; a.gl.textContent = t; a.el.appendChild(a.gl); } }
    function poner(a, x) { a.x = x; a.el.style.transitionDuration = '0s,.7s'; a.el.style.transform = 'translateX(' + x + 'px)'; }
    function ir(a, x, luego) {           // camina hasta x; la velocidad va con el paso para que los pies no patinen
      clearTimeout(a.t); var d = Math.abs(x - a.x), seg = calmado() ? 0 : d / (S * .535);
      if (d > 2) mirar(a, x - a.x);
      a.x = x; if (d > 2 && seg) { if (a.pose !== 'walk') pose(a, 'walk'); } else seg = 0;
      a.el.style.transitionDuration = seg + 's,.7s'; a.el.style.transform = 'translateX(' + x + 'px)';
      a.t = setTimeout(function () { luego ? luego() : descansar(a); }, seg * 1000 + 30);
    }
    var irP = function (a, x) { return new Promise(function (ok) { ir(a, x, ok); }); };
    function parar(a) { clearTimeout(a.t); poner(a, new DOMMatrixReadOnly(getComputedStyle(a.el).transform).m41); }   // se queda donde va
    /* corta lo que estuviera haciendo; si estaba con alguien, el otro sigue con lo suyo */
    function soltar(a) {
      a.k++; clearTimeout(a.t); globo(a); if (a.pose === 'walk') parar(a);
      var b = a.con; a.con = null; if (b) { b.con = null; b.k++; clearTimeout(b.t); globo(b); if (b.pose === 'walk') parar(b); descansar(b); }
    }
    function descansar(a) {
      clearTimeout(a.t); if (a.fin || a.mud) return;
      if (a.afk) { if (a.pose === 'sleep') return; if (a.x < a.min - 1 || a.x > a.max + 1) return ir(a, (a.min + a.max) / 2); pose(a, 'sit'); a.t = setTimeout(function () { if (!a.fin && a.afk) pose(a, 'sleep'); }, 7000); return; }
      if (a.act) return trabajar(a);
      if (a.x < a.min - 1 || a.x > a.max + 1) return ir(a, azar(a.min, a.max));
      pose(a, 'idle'); if (!calmado()) a.t = setTimeout(function () { decidir(a); }, azar(1800, 6500));
    }
    var libre = function (b) { return !b.con && !b.afk && !b.act && !b.fin && !b.mud && /^(idle|walk|look|wave|stretch)$/.test(b.pose); };
    function decidir(a) {
      var r = Math.random(), veci = Array.from(act.values()).filter(function (b) { return b !== a && b.lado === a.lado && b.nivel === a.nivel && Math.abs(b.orden - a.orden) === 1 && libre(b); });
      if (veci.length && Date.now() - a.ult > 8000 && r < .55) return juntos(a, uno(veci), uno(['platica', 'platica', 'manotazos', 'chocala', 'baile']));
      if (r < .78 && a.max - a.min > S * .2) return ir(a, azar(a.min, a.max));
      var g = uno([['wave', 1800], ['look', 3000], ['look', 3000], ['stretch', 2000], ['dance', 2700], ['jump', 1200]]);
      pose(a, g[0]); a.t = setTimeout(function () { descansar(a); }, g[1]);
    }

    /* efectos: una estrellita/emoji que sale volando, y la bombita de humo */
    function chispa(z, t, x, y, dx, dy) { var e = document.createElement('div'); e.className = 'fxp'; e.textContent = t; z.appendChild(e);
      anima(e, [{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.3)', opacity: 1 }, { transform: 'translate(' + (x + dx * .7) + 'px,' + (y + dy * .8) + 'px) scale(1.15)', opacity: 1, offset: .5 }, { transform: 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px) scale(.8) rotate(25deg)', opacity: 0 }], { duration: 750, easing: 'ease-out' }).then(function () { e.remove(); }); }
    function humo(z, x, abajo, w, h) {
      if (calmado()) return;
      for (var i = 0; i < 16; i++) (function (i) {
        var t = Math.max(w, h) * azar(.2, .36), e = document.createElement('div'), px = x + w * azar(.12, .88) - t / 2, py = abajo + h * azar(.05, .9) - t / 2;
        e.className = 'hum'; e.style.cssText = 'width:' + t + 'px;height:' + t + 'px;left:' + px + 'px;bottom:' + py + 'px'; z.appendChild(e);
        var dx = (px + t / 2 - x - w / 2) * azar(.5, 1), dy = -azar(.05, .3) * h;
        anima(e, [{ transform: 'scale(.15)', opacity: 0 }, { transform: 'translate(' + dx * .3 + 'px,' + dy * .3 + 'px) scale(1)', opacity: 1, offset: .22 }, { transform: 'translate(' + dx * .7 + 'px,' + dy * .7 + 'px) scale(1.05)', opacity: .95, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.4)', opacity: 0 }], { duration: 850 + azar(0, 250), delay: i % 4 * 30, easing: 'ease-out' }).then(function () { e.remove(); });
      })(i);
    }

    /* ---- dos que se encuentran ---- */
    async function juntos(a, b, tipo) {
      a.k++; b.k++; var ka = a.k, kb = b.k; if (b.pose === 'walk') parar(b); clearTimeout(a.t); clearTimeout(b.t); a.con = b; b.con = a; a.ult = b.ult = Date.now();
      var ok = function () { return a.k === ka && b.k === kb && visible; }, z = zonas[a.lado];
      var i = a.orden < b.orden ? a : b, d = i === a ? b : a, sep = S * ({ manotazos: .74, chocala: .72 }[tipo] || .92), xi = Math.max(i.min, Math.min((i.x + d.x) / 2 - sep / 2, d.max - sep)), y = function () { return caja.clientHeight - (parseFloat(a.el.style.bottom) || 0) - S * RAZON; };
      await Promise.all([irP(i, xi), irP(d, xi + sep)]); if (!ok()) return;
      pose(i, 'idle'); pose(d, 'idle'); mirar(i, 1); mirar(d, -1); await espera(250); if (!ok()) return;
      var centro = xi + sep / 2 + S / 2;
      if (tipo === 'platica') {
        for (var v = 0; v < 2; v++) { var l = uno(PLATICA), q = v % 2 ? [d, i] : [i, d];
          for (var n = 0; n < 2; n++) { pose(q[n], 'talk'); pose(q[1 - n], 'nod'); globo(q[n], l[n]); await espera(1700); if (!ok()) return; globo(q[n]); } }
        pose(i, 'laugh'); pose(d, 'laugh'); await espera(1100);
      } else if (tipo === 'manotazos') {
        pose(i, 'punch'); pose(d, 'punch');
        for (var m = 0; m < 9; m++) { chispa(z, uno(['💥', '⭐', '✨', '💫']), centro - S * .13, y() + S * azar(.45, .85), S * azar(-.45, .45), -S * azar(.25, .6)); await espera(290); if (!ok()) return; }
        var pierde = uno([i, d]), gana = pierde === i ? d : i; pose(pierde, 'dizzy'); globo(pierde, '😵‍💫'); pose(gana, 'jump'); await espera(1300); if (!ok()) return;
        globo(pierde); mirar(i, 1); mirar(d, -1); pose(i, 'laugh'); pose(d, 'laugh'); globo(gana, '🤝'); await espera(1600);
      } else if (tipo === 'chocala') {
        pose(i, 'five'); pose(d, 'five'); await espera(270); if (!ok()) return;
        for (var s = 0; s < 4; s++) chispa(z, uno(['✨', '⭐']), centro - S * .13, y() + S * .35, S * (s - 1.5) * .3, -S * azar(.15, .4));
        await espera(800); if (!ok()) return; pose(i, 'laugh'); pose(d, 'laugh'); await espera(900);
      } else {
        pose(i, 'dance'); pose(d, 'dance');
        for (var c = 0; c < 6; c++) { chispa(z, uno(['🎵', '🎶', '✨']), centro - S * .13 + S * azar(-.6, .6), y() + S * .2, S * azar(-.3, .3), -S * .4); await espera(620); if (!ok()) return; }
      }
      if (!ok()) return;
      globo(i); globo(d); a.con = b.con = null; a.ult = b.ult = Date.now(); descansar(i); descansar(d);
    }

    /* ---- contando: aparece el refri o la vitrina detrás ---- */
    function trabajar(a) {
      var casa = (a.min + a.max) / 2;
      ir(a, casa, function () { pose(a, 'count'); mirar(a, 1); ponerProp(a); });
    }
    function lugarProp(a) {
      var q = PROPS[a.prop], w = Math.min(S * q.w, G - 4), h = w * q.vb[1] / q.vb[0], casa = (a.min + a.max) / 2, x = casa + S / 2 - w / 2 + (a.prop === 'ref' ? S * .3 : 0);
      a.pr.style.cssText = 'width:' + w + 'px;height:' + h + 'px;left:' + (x = Math.max(2, Math.min(G - w - 2, x))) + 'px;bottom:' + a.abajo + 'px';
      return { x: x, w: w, h: h };
    }
    function ponerProp(a) {
      if (a.prop === a.act) return; quitarProp(a, true);
      a.prop = a.act; var e = a.pr = document.createElement('div'); e.className = 'prop'; e.innerHTML = PROPS[a.prop].svg; zonas[a.lado].appendChild(e);
      var r = lugarProp(a); humo(zonas[a.lado], r.x, a.abajo, r.w, r.h);
      if (!calmado()) e.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.2)', opacity: 0, offset: .25 }, { transform: 'scale(1.06,.95)', opacity: 1, offset: .7 }, { transform: 'scale(1)' }], { duration: 650, easing: 'ease-out' });
    }
    function quitarProp(a, conHumo) {
      if (!a.pr) return; var e = a.pr; if (conHumo && visible) { humo(e.parentNode, parseFloat(e.style.left), a.abajo, parseFloat(e.style.width), parseFloat(e.style.height)); setTimeout(function () { e.remove(); }, calmado() ? 0 : 230); } else e.remove();
      a.pr = null; a.prop = '';
    }

    function crear(p) {
      var e = document.createElement('div'); e.className = 'actor';
      e.innerHTML = '<div class="fl">' + html(p.avatar) + '</div><div class="zzz"><i>z</i><i>Z</i><i>z</i></div><div class="tag"></div>';
      var a = { el: e, fl: e.firstChild, svg: e.querySelector('svg'), tag: e.lastChild, av: p.avatar, afk: !!p.afk, act: PROPS[p.act] && !p.afk ? p.act : '', desde: Date.now(), ult: Date.now() - 5000, nuevo: true, x: 0, k: 0, abajo: 0 };
      a.tag.textContent = p.name + (p.me ? ' (tú)' : ''); e.title = p.name;
      e.onclick = function () { if (a.fin || a.mud || a.pose === 'up') return; soltar(a); pose(a, a.afk ? 'stretch' : uno(['jump', 'wave', 'dance'])); a.t = setTimeout(function () { descansar(a); }, a.afk ? 1900 : 1250); };
      act.set(p.name, a); return a;
    }
    function quitar(a) { clearTimeout(a.t); quitarProp(a); a.el.remove(); }
    var orilla = function (a) { return (movil ? a.x > G / 2 : a.lado) ? G + S * .4 : -S * 1.4; };
    function salir(n, a) {
      soltar(a); act.delete(n); a.fin = true;
      if (!visible || calmado() || !a.el.isConnected) return quitar(a);
      quitarProp(a, true);
      if (a.afk && Date.now() - a.desde > 4000) return abducir(a);
      parar(a); pose(a, 'wave'); a.t = setTimeout(function () { ir(a, orilla(a), function () { quitar(a); }); }, 1300);
    }
    /* llega el ovni, prende el rayo, se lleva al dormilón y se va */
    async function abducir(a) {
      parar(a); a.el.style.zIndex = 3;
      var z = a.el.parentNode, u = document.createElement('div'), w = S * (movil ? 1.25 : 1.7), alto = caja.clientHeight - a.abajo - S * RAZON;
      var y = Math.max(2, alto - S * 1.75), x = a.x + S / 2 - w / 2, dentro = a.lado ? -1 : 1;
      u.className = 'ovni'; u.innerHTML = '<div class="rayo"></div>' + OVNI; z.appendChild(u);
      var r = u.firstChild; r.style.height = (caja.clientHeight - a.abajo - y - w * .4) + 'px';
      var T = function (dx, yy, g, s) { return 'translate(' + (x + dx) + 'px,' + yy + 'px) rotate(' + (g || 0) + 'deg) scale(' + (s || 1) + ')'; };
      try {
        await anima(u, [{ transform: T(-dentro * w, -w, -18 * dentro, .7) }, { transform: T(18 * dentro, y + S * .16, 10 * dentro), offset: .7 }, { transform: T(0, y) }], { duration: 1700, easing: 'ease-out' });
        await anima(r, [{ transform: 'translateX(-50%) scaleY(0)' }, { transform: 'translateX(-50%) scaleY(1)' }], { duration: 450, easing: 'ease-out' });
        pose(a, 'up'); await espera(550);
        var b = 'translateX(' + a.x + 'px)'; a.tag.style.opacity = 0;
        await anima(a.el, [{ transform: b + ' translateY(0) rotate(0)' }, { transform: b + ' translateY(' + (y + w * .3 - alto) * .55 + 'px) rotate(-12deg) scale(.85)', offset: .55 }, { transform: b + ' translateY(' + (y + w * .1 - alto) + 'px) rotate(16deg) scale(.12)', opacity: 1, offset: .97 }, { transform: b + ' translateY(' + (y + w * .1 - alto) + 'px) scale(.1)', opacity: 0 }], { duration: 2100, easing: 'ease-in' });
        await anima(r, [{ transform: 'translateX(-50%) scaleY(1)' }, { transform: 'translateX(-50%) scaleY(0)' }], { duration: 300 });
        await anima(u, [{ transform: T(0, y) }, { transform: T(-6 * dentro, y + S * .14, 8 * dentro), offset: .3 }, { transform: T(-dentro * w * .4, -w * 1.6, -25 * dentro, .5) }], { duration: 1100, easing: 'ease-in' });
      } finally { u.remove(); quitar(a); }
    }

    /* reparte a la gente en los dos lados, de preferencia en parejas para que puedan jugar */
    function repartir(cabe, cupo) {
      if (movil) return gente.forEach(function (p) { lados.set(p.name, 0); });
      var c = [0, 0]; lados.forEach(function (l) { c[l]++; });
      gente.forEach(function (p) { if (lados.has(p.name)) return;
        var l = c[0] <= c[1] ? 0 : 1; if (cabe > 1) { if (c[l] % 2 === 0 && c[1 - l] % 2 && c[1 - l] < cabe) l = 1 - l; }
        if (c[l] >= cupo && c[1 - l] < cupo) l = 1 - l; lados.set(p.name, l); c[l]++; });
      var pasa = function (l) { var q = gente.filter(function (p) { var a = act.get(p.name); return lados.get(p.name) === l && !p.afk && !p.act && !(a && a.mud); }).pop(); if (!q) return false; lados.set(q.name, 1 - l); c[l]--; c[1 - l]++; return true; };
      if (cabe > 1 && c[0] % 2 && c[1] % 2) pasa(c[1] >= c[0] ? 1 : 0);
      [0, 1].forEach(function (l) { while (c[l] > cupo && c[1 - l] < cupo && pasa(l)); });
    }
    function layout() {
      var m = medir(), estaba = visible; G = Math.max(0, Math.floor(m.lado)); piso = m.piso;
      visible = G >= MIN && gente.length > 0 && !m.oculto; caja.style.display = visible ? '' : 'none';
      if (!visible) { act.forEach(function (a) { a.k++; a.con = null; clearTimeout(a.t); globo(a); }); return; }
      var cabe, pisos = 1;
      if (movil) { var tope = G < 560 ? 50 : 62; S = Math.floor(Math.max(38, Math.min(tope, G / gente.length - 4))); cabe = Math.max(1, Math.floor(G / (S * .96))); piso = 17; caja.style.height = Math.ceil(piso + S * 2.02) + 'px'; }
      else { S = Math.max(58, Math.min(88, G - 14)); cabe = Math.max(1, Math.min(3, Math.floor(G / (S * 1.15)))); }
      caja.style.setProperty('--s', S + 'px');
      var nivel = Math.round(S * RAZON + 44); if (!movil) pisos = Math.max(1, Math.floor((caja.clientHeight - piso - (m.techo || 0) + 30) / nivel));   // los que no caben solo salen en la barra de arriba
      repartir(cabe, cabe * pisos);
      var f = [G, S, cabe, pisos].join(), cambio = f !== forma; forma = f;
      zonas.forEach(function (z, lado) {
        z.style.width = movil ? '' : G + 'px'; z.querySelectorAll('.shelf').forEach(function (s) { s.remove(); });
        var l = gente.filter(function (p) { return lados.get(p.name) === lado; });
        l.slice(cabe * pisos).forEach(function (p) { var a = act.get(p.name); if (a) { soltar(a); act.delete(p.name); quitar(a); } });
        l = l.slice(0, cabe * pisos);
        l.forEach(function (p, i) {
          var a = act.get(p.name) || crear(p);
          if (!a.nuevo && a.lado !== lado) {       // le toca del otro lado: sale por su orilla y entra por la otra
            if (!a.mud) { soltar(a); quitarProp(a, true); a.mud = 1; ir(a, orilla(a), function () { a.mud = 0; a.nuevo = true; layout(); }); } return; }
          var n = Math.floor(i / cabe), en = Math.min(cabe, l.length - n * cabe), parte = (G - 8) / en, min = 4 + parte * (i % cabe), max = Math.max(min, min + parte - S);
          if (parte < S) { min = max = Math.max(0, Math.min(G - S, min + (parte - S) / 2)); }
          var movido = min !== a.min || max !== a.max || n !== a.nivel;
          a.lado = lado; a.nivel = n; a.orden = i; a.min = min; a.max = max; a.abajo = piso + n * nivel; a.el.style.bottom = a.abajo + 'px';
          if (a.nuevo) {                           // entra caminando desde la orilla
            a.nuevo = false; zonas[lado].appendChild(a.el); poner(a, (movil ? i % 2 : lado) ? G : -S * 1.2); a.el.offsetWidth;
            ir(a, a.act || a.afk ? (min + max) / 2 : azar(min, max)); return;
          }
          if (a.mud) return;
          if ((cambio || movido) && a.con) soltar(a);
          if (a.pr && (cambio || movido)) lugarProp(a);
          if (a.afk && a.pose === 'sleep') { if (a.x < min - 1 || a.x > max + 1) poner(a, Math.min(max, Math.max(min, a.x))); }   // dormido: se acomoda sin despertar
          else if (!estaba || cambio || ((a.x < min - 1 || a.x > max + 1) && !a.con)) { if (a.pose === 'walk') parar(a); descansar(a); }
        });
        for (var n = 1; n < Math.ceil(l.length / cabe); n++) { var s = document.createElement('div'); s.className = 'shelf'; s.style.bottom = (piso + n * nivel - 10) + 'px'; z.insertBefore(s, z.firstChild); }
      });
    }
    function update(personas) {
      var nombres = personas.map(function (p) { return p.name; }), antes = gente.map(function (p) { return p.name; }).join('|');
      /* cada quien conserva su lugar; los nuevos van al final */
      gente = gente.filter(function (p) { return nombres.includes(p.name); }).map(function (p) { return personas.find(function (q) { return q.name === p.name; }); })
        .concat(personas.filter(function (p) { return !gente.some(function (q) { return q.name === p.name; }); }));
      Array.from(act).forEach(function (x) { if (!nombres.includes(x[0])) salir(x[0], x[1]); });
      gente.forEach(function (p) {
        var a = act.get(p.name), hace = PROPS[p.act] && !p.afk ? p.act : ''; if (!a) return;
        if (a.av !== p.avatar) { a.av = p.avatar; a.fl.innerHTML = html(p.avatar, a.pose); a.svg = a.fl.firstChild; }
        var afk = a.afk !== !!p.afk, tarea = a.act !== hace; if (!afk && !tarea) return;
        if (afk) { a.afk = !!p.afk; a.desde = Date.now(); } a.act = hace;
        if (!hace) quitarProp(a, true);
        if (!visible || a.mud) return;
        soltar(a);
        if (a.afk || hace) descansar(a); else { pose(a, afk ? 'stretch' : 'jump'); a.t = setTimeout(function () { descansar(a); }, afk ? 1900 : 1250); }
      });
      lados.forEach(function (_, n) { if (!nombres.includes(n)) lados.delete(n); });
      if (antes !== gente.map(function (p) { return p.name; }).join('|')) { clearTimeout(update.t); if (gente.length) layout(); else update.t = setTimeout(layout, 7000); }   // si era el último, espera a que termine de irse
    }
    return { update: update, layout: layout, actores: act, juntos: function (x, y, t) { var a = act.get(x), b = act.get(y); if (a && b && libre(a) && libre(b) && a.lado === b.lado && a.nivel === b.nivel) { juntos(a, b, t); return true; } return false; } };
  }

  var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  (document.body || document.documentElement).insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + defs + '</defs></svg>');
  var ids = Object.keys(P);
  root.Avatares = { LISTA: ids.map(function (k) { return { id: k, n: P[k].n }; }), html: html, cara: cara, pose: ponPose, patio: patio, PROPS: PROPS,
    porNombre: function (n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; return ids[h % ids.length]; } };
})(window);
