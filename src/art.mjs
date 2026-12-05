// Sitedeki çizimler: ince mürekkep çizgisi, düz dolgu, tek vurgu. Çizgiler görünür olunca kendini çizer (.draw, pathLength=1).
// Renkler CSS değişkenlerinden gelir; açık ve koyu modda aynı dosya çalışır.
const p = (d, cls = '', extra = '') => `<path class="draw ${cls}" pathLength="1" d="${d}" ${extra}/>`;

export const art = {
  // Algı h1: koltuktan görülen oda, her şey eşit netlikte
  room: () => `<svg class="art art-room" viewBox="0 0 320 156" role="img" aria-hidden="true">
<circle class="glow" cx="250" cy="60" r="34"/>
<rect class="fill-t" x="28" y="22" width="84" height="70" rx="3"/>
${p('M28,22 H112 V92 H28 Z M70,22 V92 M28,57 H112 M22,95 H118')}
${p('M140,34 H184 V66 H140 Z M146,60 L158,46 L166,54 L172,48 L178,60', 'd2')}
<rect class="fill-s" x="136" y="100" width="92" height="32" rx="8"/><rect class="fill-s" x="146" y="80" width="72" height="28" rx="8"/>
${p('M146,108 V88 Q146,80 154,80 H210 Q218,80 218,88 V108 M144,100 Q136,100 136,108 V124 Q136,132 144,132 H220 Q228,132 228,124 V108 Q228,100 220,100 M146,132 V140 M218,132 V140', 'd2')}
${p('M250,140 V58 M238,140 H262 M234,58 L242,30 H258 L266,58 Z', 'd3')}
${p('M284,140 L287,122 H301 L304,140 Z M294,122 C290,104 282,98 278,92 M294,122 C294,100 300,92 306,86 M294,122 C300,108 310,108 314,102', 'd3')}
${p('M0,140 H320', 'd4')}
</svg>`,

  // Algı a1: çizgili zemin, solda artı, sağda nokta (kör nokta testi)
  blindspot: () => `<svg class="art art-blindspot" viewBox="0 0 340 150" preserveAspectRatio="none" role="img" aria-hidden="true">
${[7, 23, 39, 55, 71, 87, 103, 119, 135].map(y => `<rect class="stripe" x="0" y="${y}" width="340" height="8"/>`).join('')}
</svg><span class="bs-cross" aria-hidden="true"></span><span class="bs-dot" aria-hidden="true"></span>`,

  // Algı a3: gözün yandan kesiti; retina, sinirin çıktığı boşluk
  eye: () => `<svg class="art art-eye" viewBox="0 0 320 170" role="img" aria-hidden="true">
<circle class="fill-s" cx="150" cy="85" r="62"/>
<path class="fill-t" d="M98,51 Q72,85 98,119 Z"/>
${p('M212,85 A62,62 0 1 1 211.9,84.5', '', 'transform="rotate(20 150 85)"')}
${p('M98,51 Q72,85 98,119', 'd2')}
<ellipse class="fill-t ink-line" cx="108" cy="85" rx="7" ry="20"/>
${p('M164.5,30.9 A56,56 0 0 1 204.8,96.6', 'retina d2')}${p('M199.4,111.3 A56,56 0 0 1 164.5,139.1', 'retina d2')}
<path class="fill-t" d="M207,98 C230,102 256,108 304,112 V132 C256,128 226,122 203,113 Z"/>
${p('M207,98 C230,102 256,108 304,112 M203,113 C226,122 256,128 304,132', 'd3')}
${p('M14,58 L104,80 L201,104', 'ray d4')}
<circle class="ring d4" cx="203" cy="105" r="9"/>
<g class="num"><circle cx="196" cy="42" r="10"/><text x="196" y="46">1</text><circle cx="228" cy="84" r="10"/><text x="228" y="88">2</text><circle cx="276" cy="96" r="10"/><text x="276" y="100">3</text></g>
</svg>`,

  // İstatistik ist-6 a1: iki çubuk, eksenin başladığı yer kaydırılır
  bars: (labels) => `<svg class="art art-bars" viewBox="0 0 320 196" role="img" aria-hidden="true">
<path class="axis" d="M56,16 V156 H292"/>
<text class="tick" x="48" y="40" text-anchor="end">52</text><text class="tick tick-a" x="48" y="160" text-anchor="end" data-axis>0</text>
<path class="grid" d="M56,36 H292"/>
<rect class="bar bar-1" x="92" width="68" y="40.6" height="115.4" rx="3" data-bar1/>
<rect class="bar bar-2" x="196" width="68" y="36" height="120" rx="3"/>
<text class="val" x="126" y="32" text-anchor="middle" data-val1>50</text><text class="val" x="230" y="28" text-anchor="middle">52</text>
<text class="lbl" x="126" y="178" text-anchor="middle">${labels[0]}</text><text class="lbl" x="230" y="178" text-anchor="middle">${labels[1]}</text>
</svg>`,

  // Yaklaşım bölümündeki dört küçük çizim
  whyDraw: () => `<svg class="art art-why" viewBox="0 0 120 80" aria-hidden="true">${p('M6,58 H114 M18,58 V70 M102,58 V70')}${p('M18,58 Q60,6 102,58', 'd2')}${p('M39,58 V36 M60,58 V32 M81,58 V36', 'd3')}<circle class="dot-m d4" cx="60" cy="32" r="4"/></svg>`,
  whyTime: () => `<svg class="art art-why" viewBox="0 0 120 80" aria-hidden="true">${p('M60,12 A28,28 0 1 1 59.9,12')}${p('M60,40 V22', 'd2')}${p('M60,40 L76,50', 'd3 mark-line')}${p('M52,6 H68 M60,6 V12', 'd2')}</svg>`,
  whyTouch: () => `<svg class="art art-why" viewBox="0 0 120 80" aria-hidden="true">${p('M14,40 H106')}<circle class="dot-m d3" cx="74" cy="40" r="9"/>${p('M74,31 A9,9 0 1 1 73.9,31', 'd2')}${p('M30,34 V46 M52,34 V46 M96,34 V46', 'd2')}${p('M74,58 V70 M68,64 L74,58 L80,64', 'd4')}</svg>`,
  whySource: () => `<svg class="art art-why" viewBox="0 0 120 80" aria-hidden="true">${p('M22,14 H78 L96,32 V68 H22 Z M78,14 V32 H96')}${p('M34,30 H66 M34,42 H84', 'd2')}${p('M34,56 Q40,51 46,56 T58,56 T70,56 T84,56', 'd4 mark-line')}</svg>`,
};
