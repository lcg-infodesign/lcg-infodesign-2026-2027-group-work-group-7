// =====================================================================
// STYLE.JS — foglio di stile condiviso di "Fragile Pillars"
// ---------------------------------------------------------------------
// Va incluso in <head> di OGNI pagina, PRIMA di p5 e dello sketch:
//   <script src="style.js"></script>
//
// Fa due cose:
//   1. CSS DELLA PAGINA: inserisce un <style> con reset, navbar, canvas,
//      @font-face dei font in assets/ e le classi DOM della pagina Micro.
//      Sostituisce style.css, micro.css e i <style> copiati nelle pagine.
//   2. STILE DEL CANVAS: espone l'oggetto STILE (colori, font, misure) e
//      alcune funzioni stile...() da usare negli sketch p5.js.
//
// Nessuna variabile qui ha lo stesso nome di quelle degli sketch
// (coloreSfondo, fontUrbanic, ...), quindi non ci sono conflitti.
// =====================================================================


// ---------------------------------------------------------------------
// 1. VARIABILI DI STILE
// ---------------------------------------------------------------------
const STILE = {

  // Palette comune a Intro, Macro, Meso e Micro
  colori: {
    sfondo:           '#101524',           // blu notte di tutte le pagine
    tempio:           '#324e70',           // colonne, frontone, assi
    testo:            '#FDF0D6',           // crema dei titoli
    testoBianco:      [245, 242, 236],     // testo della scheda Micro
    sopratitolo:      [168, 182, 200],     // "UNESCO WORLD HERITAGE"
    secondario:       [178, 190, 206],     // sottotitoli, etichette
    etichetta:        [218, 226, 236],     // voci di legenda
    spento:           [120, 135, 165],     // linee e scritte secondarie
    suggerimento:     '#94A3B8',           // "scroll" e piccoli hint

    culturale:        '#EBBF44',
    naturale:         '#B8DD62',
    misto:            '#65DAE3',
    pericolo:         '#ff1500',
    pericoloLeggibile:[255, 133, 120],     // rosso rosato leggibile sul blu
    accento:          [232, 84, 72],       // accento rosso della Micro
    riquadro:         [30, 52, 92],        // foto/mappa della Micro prima del caricamento

    // livelli di pericolosità (dal più basso al critico)
    livelli: ['#f48c7f', '#ef6b5b', '#e64937', '#d12817', '#9e1108'],

    // pannelli e tooltip
    tooltip:          [10, 15, 22, 232],
    velo:             [16, 21, 36, 175],   // oscura lo sfondo sotto un popup
    pannello:         [255, 10],
    bordoPannello:    [255, 70],

    // DOM
    nav:              '#000000',
    navTesto:         '#eff1f3',
    paginaMicro:      'rgb(18, 18, 18)',
    frecciaSfondo:    'rgba(31, 38, 66, 0.9)',
    frecciaTesto:     'rgb(245, 238, 228)',
    frecciaBordo:     'rgb(110, 118, 150)'
  },

  // File dei font (caricati sia per p5 sia come @font-face CSS)
  fileFont: {
    urbanic: 'assets/Urbanic.otf',
    bold:    'assets/FuturaBold.otf',
    demi:    'assets/FuturaDemiC.otf',
    medium:  'assets/FuturaMediumC.otf',
    book:    'assets/FuturaBookC.otf',
    light:   'assets/FuturaLightC.otf'
  },

  // Riempito da caricaFontStile(): STILE.font.urbanic, STILE.font.book, ...
  font: {},

  // Dimensioni del testo (px)
  testo: {
    titolo:      60,    // nome della pagina / regione (Urbanic)
    sopratitolo: 14,    // "UNESCO WORLD HERITAGE"
    corpo:       14,
    legenda:     11.5,
    piccolo:     11,
    minuscolo:   9.5
  },

  // Spaziature e raggi
  misure: {
    margineX:      50,  // titoli allineati a 50px dal bordo sinistro
    margineY:      42,
    raggioPannello: 12,
    raggioCard:     8,
    raggioSwatch:   2,
    swatch:         9,
    bordo:          1
  },

  // Navbar HTML
  nav: {
    font: 'Arial, sans-serif',
    padding: '15px 20px'
  }
};


// ---------------------------------------------------------------------
// 2. CSS DELLA PAGINA (sostituisce i fogli .css)
// ---------------------------------------------------------------------
(function inserisciCSS() {
  const c = STILE.colori;
  const f = STILE.fileFont;

  // Una classe su <html> per le regole di una sola pagina: pagina-micro, pagina-meso, ...
  const file = location.pathname.split('/').pop() || 'index.html';
  const pagina = file.replace('.html', '') || 'index';
  document.documentElement.classList.add('pagina-' + pagina);

  const css = `
    /* ---------- FONT ---------- */
    @font-face { font-family: 'Urbanic'; src: url('${f.urbanic}'); font-display: swap; }
    @font-face { font-family: 'Futura'; src: url('${f.light}');  font-weight: 300; font-display: swap; }
    @font-face { font-family: 'Futura'; src: url('${f.book}');   font-weight: 400; font-display: swap; }
    @font-face { font-family: 'Futura'; src: url('${f.medium}'); font-weight: 500; font-display: swap; }
    @font-face { font-family: 'Futura'; src: url('${f.demi}');   font-weight: 600; font-display: swap; }
    @font-face { font-family: 'Futura'; src: url('${f.bold}');   font-weight: 700; font-display: swap; }
    /* la Micro chiede "futura-pt": la facciamo puntare agli stessi file */
    @font-face { font-family: 'futura-pt'; src: url('${f.book}'); font-weight: 400; font-display: swap; }
    @font-face { font-family: 'futura-pt'; src: url('${f.bold}'); font-weight: 700; font-display: swap; }

    /* ---------- VARIABILI ---------- */
    :root {
      --sfondo: ${c.sfondo};
      --testo: ${c.testo};
      --nav: ${c.nav};
      --nav-testo: ${c.navTesto};
      --sfondo-pagina: ${c.paginaMicro};
      --freccia-sfondo: ${c.frecciaSfondo};
      --freccia-testo: ${c.frecciaTesto};
      --freccia-bordo: ${c.frecciaBordo};
    }

    /* ---------- RESET ---------- */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { margin: 0; padding: 0; }
    body { font-family: ${STILE.nav.font}; background-color: var(--sfondo); }
    canvas { display: block; }
    iframe { border: 0; }
    img { object-fit: cover; }

    /* ---------- NAVBAR ---------- */
    .navbar {
      background-color: var(--nav);
      display: flex;
      align-items: center;
      padding: 0 20px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    .navbar a {
      color: var(--nav-testo);
      text-decoration: none;
      padding: ${STILE.nav.padding};
      font-weight: bold;
      transition: background-color 0.3s, color 0.3s;
    }
    .navbar a:hover { color: var(--testo); }
    .navbar a.attivo { color: var(--testo); }
    .navbar a.destra { margin-left: auto; }

    /* ---------- PAGINA MICRO ---------- */
    .pagina-micro body { overflow: hidden; background: var(--sfondo-pagina); }
    .pagina-micro body.mobile { overflow-y: auto; }
    .pagina-micro canvas { position: absolute; top: 0; left: 0; }

    .freccia {
      position: fixed;
      top: 50vh;
      transform: translateY(-50%);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      width: clamp(36px, 4vw, 56px);
      height: clamp(44px, 7vh, 64px);
      padding: 0;
      background: var(--freccia-sfondo);
      color: var(--freccia-testo);
      border: 1px solid var(--freccia-bordo);
      border-radius: 8px;
      font-family: system-ui, sans-serif;
      font-size: clamp(26px, 3vw, 42px);
      line-height: 1;
      text-decoration: none;
      cursor: pointer;
    }
    .freccia.sinistra { left: 1vw; }
    .freccia.destra   { right: 1vw; }

    .foto  { object-fit: cover; border-radius: 8px; }
    .mappa { border-radius: 8px; overflow: hidden; }
    .mappa .maplibregl-ctrl-attrib { font-family: system-ui, sans-serif; font-size: 10px; }

    .indietro {
      position: fixed;
      top: 16px;
      left: 16px;
      z-index: 1000;
      display: flex;
      align-items: center;
      gap: 6px;
      height: clamp(36px, 5vh, 48px);
      padding: 0 16px;
      background: var(--freccia-sfondo);
      color: var(--freccia-testo);
      border: 1px solid var(--freccia-bordo);
      border-radius: 8px;
      font-family: futura-pt, system-ui, sans-serif;
      font-size: clamp(15px, 1.3vw, 20px);
      line-height: 1;
      text-decoration: none;
      cursor: pointer;
    }
    .indietro:hover { border-color: var(--freccia-testo); }
  `;

  const tag = document.createElement('style');
  tag.id = 'stile-fragile-pillars';
  tag.textContent = css;
  document.head.appendChild(tag);

  // Evidenzia nella navbar il link della pagina corrente
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.navbar a').forEach(function (a) {
      if (a.getAttribute('href') === file) a.classList.add('attivo');
    });
  });

  // Fa partire subito il download dei font CSS (usati dalla Micro)
  if (document.fonts) {
    document.fonts.load("400 16px futura-pt");
    document.fonts.load("700 16px futura-pt");
  }
})();


// ---------------------------------------------------------------------
// 3. FUNZIONI PER GLI SKETCH p5.js
// ---------------------------------------------------------------------

// Carica tutti i font in STILE.font. Da usare dentro setup():
//   await caricaFontStile();
//   textFont(STILE.font.urbanic);
async function caricaFontStile() {
  for (const nome in STILE.fileFont) {
    if (!STILE.font[nome]) {
      STILE.font[nome] = await loadFont(STILE.fileFont[nome]);
    }
  }
  return STILE.font;
}

// Restituisce un p5.Color dalla palette, con alpha opzionale (0-255)
//   stileColore('pericolo', 120)
function stileColore(nome, alpha) {
  const valore = STILE.colori[nome];
  const c = Array.isArray(valore) ? color(...valore) : color(valore);
  if (alpha !== undefined) c.setAlpha(alpha);
  return c;
}

function stileFill(nome, alpha)   { fill(stileColore(nome, alpha)); }
function stileStroke(nome, alpha) { stroke(stileColore(nome, alpha)); }

// Imposta font e dimensione insieme: stileFont('demi', 'sopratitolo')
// dimensione può essere un numero o una chiave di STILE.testo
function stileFont(nome, dimensione) {
  const f = STILE.font[nome];
  textFont(f || (nome === 'urbanic' ? 'Urbanic' : 'Futura'));
  if (dimensione !== undefined) {
    textSize(typeof dimensione === 'string' ? STILE.testo[dimensione] : dimensione);
  }
}

// Altezza della navbar HTML (per dimensionare il canvas sotto di essa)
function stileAltezzaNav() {
  const nav = document.querySelector('nav, header');
  return nav ? nav.offsetHeight : 0;
}

// Titolo di pagina: sopratitolo piccolo + titolo grande in Urbanic
//   stileTitoloPagina('UNESCO WORLD HERITAGE', 'AFRICA');
function stileTitoloPagina(sopratitolo, titolo, x, y, coloreTitolo) {
  x = x ?? STILE.misure.margineX;
  y = y ?? STILE.misure.margineY;
  push();
  noStroke();
  textAlign(LEFT, TOP);
  stileFont('demi', 'sopratitolo');
  stileFill('sopratitolo');
  text(sopratitolo, x, y);
  stileFont('urbanic', 'titolo');
  stileFill(coloreTitolo || 'testo');
  text(titolo, x, y + 16);
  pop();
}

// Riquadro trasparente con bordo chiaro (legende, box informativi)
function stilePannello(x, y, w, h, raggio) {
  push();
  fill(...STILE.colori.pannello);
  stroke(...STILE.colori.bordoPannello);
  strokeWeight(1.2);
  rect(x, y, w, h, raggio ?? STILE.misure.raggioPannello);
  pop();
}

// Sfondo scuro dei tooltip, con bordo crema leggero
function stileTooltip(x, y, w, h, raggio) {
  push();
  fill(...STILE.colori.tooltip);
  stroke(stileColore('testo', 72));
  strokeWeight(STILE.misure.bordo);
  rect(x, y, w, h, raggio ?? STILE.misure.raggioPannello);
  pop();
}

// Linea divisoria sottile dentro un tooltip/pannello
function stileDivisore(x1, y, x2) {
  push();
  stroke(stileColore('testo', 35));
  strokeWeight(1);
  line(x1, y, x2, y);
  pop();
}

// Voce di legenda: quadratino colorato + etichetta. Restituisce la larghezza occupata
//   x += stileVoceLegenda(x, y, 'culturale', 'Cultural sites') + 18;
function stileVoceLegenda(x, y, nomeColore, etichetta) {
  const m = STILE.misure;
  push();
  noStroke();
  stileFill(nomeColore);
  rect(x, y, m.swatch, m.swatch, m.raggioSwatch);
  stileFont('book', 'legenda');
  stileFill('etichetta');
  textAlign(LEFT, CENTER);
  const xTesto = x + m.swatch + 7;
  text(etichetta, xTesto, y + m.swatch / 2);
  const larghezza = m.swatch + 7 + textWidth(etichetta);
  pop();
  return larghezza;
}

// Pulsante a pillola (stesso stile di "SKIP INTRO" / "EXPLORE MORE")
function stilePulsante(x, y, w, h, testo, hover, alpha) {
  alpha = alpha ?? 255;
  push();
  stroke(stileColore(hover ? 'testo' : 'tempio', alpha));
  strokeWeight(1.5);
  fill(stileColore('sfondo', 210 * alpha / 255));
  rect(x, y, w, h, h / 2);
  noStroke();
  fill(stileColore('testo', alpha));
  stileFont('book', 'piccolo');
  textAlign(CENTER, CENTER);
  text(testo, x + w / 2, y + h / 2);
  pop();
}

// true se il mouse è dentro il rettangolo {x, y, w, h}
function stileMouseSopra(r) {
  return mouseX >= r.x && mouseX <= r.x + r.w && mouseY >= r.y && mouseY <= r.y + r.h;
}
