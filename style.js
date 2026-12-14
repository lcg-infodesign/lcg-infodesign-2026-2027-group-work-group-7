// =====================================================================
// STYLE.JS — foglio di stile condiviso di "Fragile Pillars"
// ---------------------------------------------------------------------
// Va incluso in <head> di OGNI pagina, PRIMA di p5 e dello sketch:
// <script src="style.js"></script>
//
// Fa due cose:
// 1. CSS DELLA PAGINA: inserisce un <style> con reset, navbar, canvas,
//    @font-face dei font in assets/ e le classi DOM della pagina Micro.
//    Sostituisce style.css, micro.css e i <style> copiati nelle pagine.
// 2. STILE DEL CANVAS: espone l'oggetto STILE (colori, font, misure) e
//    alcune funzioni stile...() da usare negli sketch p5.js.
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
    sfondo:            '#101524',            // blu notte di tutte le pagine
    tempio:            '#324e70',            // colonne, frontone, assi
    testo:             '#FDF0D6',            // crema dei titoli
    testoBianco:       [245, 242, 236],      // testo della scheda Micro
    sopratitolo:       [168, 182, 200],      // "UNESCO WORLD HERITAGE"
    secondario:        [178, 190, 206],      // sottotitoli, etichette
    etichetta:         [218, 226, 236],      // voci di legenda
    spento:            [120, 135, 165],      // linee e scritte secondarie
    suggerimento:      '#94A3B8',            // "scroll" e piccoli hint

    culturale:         '#EBBF44',
    naturale:          '#B8DD62',
    misto:             '#65DAE3',
    pericolo:          '#ff1500',
    pericoloLeggibile: [255, 133, 120],      // rosso rosato leggibile sul blu
    accento:           [232, 84, 72],        // accento rosso della Micro
    riquadro:          [30, 52, 92],         // foto/mappa della Micro prima del caricamento

    // livelli di pericolosità (dal più basso al critico)
    livelli: ['#f48c7f', '#ef6b5b', '#e64937', '#d12817', '#9e1108'],

    // pannelli e tooltip
    tooltip:       [10, 15, 22, 232],
    velo:          [16, 21, 36, 175],        // oscura lo sfondo sotto un popup
    pannello:      [255, 10],
    bordoPannello: [255, 70],

    // DOM
    nav:           '#000000',
    navTesto:      '#eff1f3',
    paginaMicro:   'rgb(18, 18, 18)',
    frecciaSfondo: 'rgba(31, 38, 66, 0.9)',
    frecciaTesto:  'rgb(245, 238, 228)',
    frecciaBordo:  'rgb(110, 118, 150)'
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
    titolo:      60,   // nome della pagina / regione (Urbanic)
    sopratitolo: 14,   // "UNESCO WORLD HERITAGE"
    corpo:       14,
    legenda:     11.5,
    piccolo:     11,
    minuscolo:   9.5
  },

  // Spaziature e raggi
  misure: {
    margineX:      50, // titoli allineati a 50px dal bordo sinistro
    margineY:      42,
    raggioPannello: 12,
    raggioCard:     8,
    raggioSwatch:   2,
    swatch:         9,
    bordo:          1
  },

  // Navbar HTML
  nav: {
    font:    'Arial, sans-serif',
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
  const file   = location.pathname.split('/').pop() || 'index.html';
  const pagina = file.replace('.html', '') || 'index';
  document.documentElement.classList.add('pagina-' + pagina);

  const css = `
    /* ---------- FONT ---------- */
    @font-face { font-family: 'Urbanic'; src: url('${f.urbanic}'); font-display: swap; }
    @font-face { font-family: 'Futura';  src: url('${f.light}');   font-weight: 300; font-display: swap; }
    @font-face { font-family: 'Futura';  src: url('${f.book}');    font-weight: 400; font-display: swap; }
    @font-face { font-family: 'Futura';  src: url('${f.medium}');  font-weight: 500; font-display: swap; }
    @font-face { font-family: 'Futura';  src: url('${f.demi}');    font-weight: 600; font-display: swap; }
    @font-face { font-family: 'Futura';  src: url('${f.bold}');    font-weight: 700; font-display: swap; }
    /* la Micro chiede "futura-pt": la facciamo puntare agli stessi file */
    @font-face { font-family: 'futura-pt'; src: url('${f.book}');  font-weight: 400; font-display: swap; }
    @font-face { font-family: 'futura-pt'; src: url('${f.bold}');  font-weight: 700; font-display: swap; }

    /* ---------- VARIABILI ---------- */
    :root {
      --sfondo:         ${c.sfondo};
      --testo:          ${c.testo};
      --nav:            ${c.nav};
      --nav-testo:      ${c.navTesto};
      --sfondo-pagina:  ${c.paginaMicro};
      --freccia-sfondo: ${c.frecciaSfondo};
      --freccia-testo:  ${c.frecciaTesto};
      --freccia-bordo:  ${c.frecciaBordo};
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
    .navbar a:hover  { color: var(--testo); }
    .navbar a.attivo { color: var(--testo); }
    .navbar a.destra { margin-left: auto; }

    /* ---------- PAGINA MICRO ---------- */
    /* Sfondo blu notte e testo crema come nel resto del sito */
    .pagina-micro body {
      overflow: hidden;
      background-color: var(--sfondo);
      color: var(--testo);
      font-family: 'Futura', sans-serif;
    }

    /* Tutti i riquadri della scheda vengono posizionati tramite coordinate JS */
    #contenitore-principale { position: relative; }

    #colonna-sinistra,
    #colonna-destra,
    #box-immagine,
    #box-mappa,
    #colonna-impilata,
    #descrizione-sito,
    #sezione-cause,
    #griglia-cause,
    .causa-box {
      position: absolute;
    }

    /* Riquadri arrotondati per foto e mappa a sinistra */
    #box-immagine,
    #box-mappa {
      border-radius: 10px;
      overflow: hidden;
      background-color: rgb(30, 52, 92);
    }

    #foto-sito,
    #mappa {
      width: 100%;
      height: 100%;
    }

    .maplibregl-ctrl-attrib {
      font-family: system-ui, sans-serif;
      font-size: 10px;
    }

    /* Bottone pillola "<- BACK TO ..." */
    #barra-ritorno { margin-bottom: 12px; }

    #btn-back-meso {
      display: inline-block;
      padding: 6px 14px;
      border: 1px solid #324e70;
      border-radius: 999px;
      color: rgb(178, 190, 206);
      text-decoration: none;
      font-size: 11px;
      letter-spacing: 0.06em;
    }

    #btn-back-meso:hover {
      border-color: var(--testo);
      color: var(--testo);
    }

    /* Riga con freccia sinistra, titolo al centro e freccia destra */
    #riga-titolo {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    #titolo-sito {
      flex: 1;
      text-align: center;
      font-family: 'Urbanic', sans-serif;
      font-weight: normal;
      color: var(--testo);
    }

    #btn-prev,
    #btn-next {
      background: none;
      border: none;
      color: var(--testo);
      cursor: pointer;
      line-height: 1;
      padding: 0 4px;
    }

    #btn-prev:hover,
    #btn-next:hover {
      opacity: 0.7;
    }

    /* Colonna centrale: Stato, Categoria, Danger level, Linea del tempo e Descrizione */
    #colonna-impilata {
      display: flex;
      flex-direction: column;
    }

    #sottotitoli {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    /* Mantiene icona e testo sulla stessa riga per Stato e Categoria */
    #sottotitoli > div,
    .riga-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      color: var(--testo);
    }

    #puntatore-paese {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
    }

    #paese-sito {
      display: inline;
      margin: 0;
    }

    #pallino-verde {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      display: inline-block;
      flex-shrink: 0;
    }

    #descrizione-sito {
      font-size: 14px;
      line-height: 1.48;
      color: rgb(245, 242, 236);
      overflow-y: auto;
      padding-right: 6px;
    }

    /* Colonna destra: titolo rosso e griglia delle 8 cause */
    #intestazione-cause {
      font-size: 16px;
      font-weight: 500;
      color: rgb(255, 133, 120);
    }

    .causa-box {
      display: flex;
      flex-direction: column;
    }

    .causa-testo {
      margin-top: 6px;
      font-size: 11.5px;
      line-height: 1.25;
    }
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
// await caricaFontStile();
// textFont(STILE.font.urbanic);
async function caricaFontStile() {
  for (const nome in STILE.fileFont) {
    if (!STILE.font[nome]) {
      STILE.font[nome] = await loadFont(STILE.fileFont[nome]);
    }
  }
  return STILE.font;
}

// Restituisce un p5.Color dalla palette, con alpha opzionale (0-255)
// stileColore('pericolo', 120)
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
// stileTitoloPagina('UNESCO WORLD HERITAGE', 'AFRICA');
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
// x += stileVoceLegenda(x, y, 'culturale', 'Cultural sites') + 18;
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


// =====================================================================
// ARCHITETTURA TEMPIO CONDIVISA (usata da Intro e Macro)
// =====================================================================

// Calcola tutte le coordinate del tempio dato (x, y) e la larghezza
function stileMetricheTempio(xInizio, yInizio, larghezzaTempio, numColonne = 5) {
  let altezzaTempio = larghezzaTempio / (1300 / 800);
  let altezzaFrontone = altezzaTempio * 0.25;
  let spessoreBase = max(15, altezzaFrontone * 0.190);
  let distanzaFrontoneColonne = max(6, altezzaTempio * 0.0125);
  let altezzaColonne = altezzaTempio - altezzaFrontone - spessoreBase - distanzaFrontoneColonne;

  let yInizioColonne = yInizio + altezzaFrontone + distanzaFrontoneColonne;
  let yInizioBase = yInizioColonne + altezzaColonne;
  let yFineBase = yInizioBase + spessoreBase;

  let larghezzaColonna = larghezzaTempio * (175 / 1300);
  let margineLato = larghezzaTempio * (35 / 1300);
  let larghezzaUtile = max(0, larghezzaTempio - 2 * margineLato);
  let spazioResiduo = max(0, larghezzaUtile - numColonne * larghezzaColonna);
  let distanzaTraColonne = numColonne > 1 ? spazioResiduo / (numColonne - 1) : 0;

  let centriColonne = [];
  for (let i = 0; i < numColonne; i++) {
    let xSinistra = (xInizio + margineLato) + i * (larghezzaColonna + distanzaTraColonne);
    centriColonne.push(xSinistra + larghezzaColonna / 2);
  }

  return {
    altezzaTempio,
    altezzaFrontone,
    spessoreBase,
    altezzaColonne,
    yInizioColonne,
    yInizioBase,
    yFineBase,
    larghezzaColonna,
    centriColonne
  };
}

// Calcola le quote interne della singola colonna (usate da colonna, scala sinistra e barre)
function stileMetricheColonna(larghezzaColonna, altezzaDisponibile) {
  let altezzaTotale = max(80, altezzaDisponibile);
  let altezzaCapitello = altezzaTotale * 0.105;
  let altezzaPiede = altezzaTotale * 0.063;
  let distanzaPiedeBase = max(4, altezzaTotale * 0.02);
  let distanzaFrontoneColonne = max(4, altezzaTotale * 0.02);
  let spazioStacco = max(1.5, altezzaCapitello * 0.06);

  let yInizioFusto = altezzaCapitello + 10;
  let yFineFusto = altezzaTotale - distanzaPiedeBase - altezzaPiede;

  let hAbacoAlto = altezzaCapitello * 0.24;
  let yAbacoAlto = distanzaFrontoneColonne;
  let yAbacoBasso = yAbacoAlto + hAbacoAlto + spazioStacco;
  let hAbacoBasso = altezzaCapitello * 0.24;
  let hCollarino = altezzaCapitello * 0.12;
  let yCorpo = yAbacoBasso + hAbacoBasso + spazioStacco;
  let yFineCorpo = max(yCorpo + 16, yInizioFusto - hCollarino);
  let yCollarino = yFineCorpo + spazioStacco;

  let yTopFusto = yCollarino + hCollarino + 1;
  let yBotFusto = yFineFusto + 3;
  let larghezzaFusto = larghezzaColonna / 2;

  return {
    altezzaTotale,
    altezzaCapitello,
    altezzaPiede,
    distanzaFrontoneColonne,
    spazioStacco,
    yInizioFusto,
    yFineFusto,
    yTopFusto,
    yBotFusto,
    altezzaFusto: max(10, yBotFusto - yTopFusto),
    larghezzaFusto,
    xInizioFusto: -larghezzaFusto / 2,
    spazioTraLinee: larghezzaFusto / 5
  };
}

// 1. FRONTONE
function stileFrontone(xInizio, yInizio, larghezzaTempio, altezzaFrontone, opzioni = {}) {
  let colBase = color(opzioni.colore || STILE.colori.tempio);
  let alpha = opzioni.alpha ?? 255;
  colBase.setAlpha(alpha);

  let colBg = color(STILE.colori.sfondo);
  colBg.setAlpha(alpha);

  push();
  noStroke();
  fill(colBase);

  let xCentro = xInizio + larghezzaTempio / 2;
  let angoloRad = radians(12);
  let spessoreFascia = max(10, altezzaFrontone * 0.125);
  let distanzaTraFasce = altezzaFrontone * 0.225;
  let lunghezzaBraccio = (larghezzaTempio / 2) / cos(angoloRad);

  let yPunta1 = yInizio;
  let yPunta2 = yPunta1 + distanzaTraFasce;

  push(); translate(xCentro, yPunta1); rotate(-angoloRad); rect(-lunghezzaBraccio, 0, lunghezzaBraccio, spessoreFascia); pop();
  push(); translate(xCentro, yPunta1); rotate(angoloRad);  rect(0, 0, lunghezzaBraccio, spessoreFascia); pop();

  push(); translate(xCentro, yPunta2); rotate(-angoloRad); rect(-lunghezzaBraccio, 0, lunghezzaBraccio, spessoreFascia); pop();
  push(); translate(xCentro, yPunta2); rotate(angoloRad);  rect(0, 0, lunghezzaBraccio, spessoreFascia); pop();

  fill(colBg);
  rect(xInizio, yPunta2 + altezzaFrontone * 0.60, larghezzaTempio, altezzaFrontone);

  fill(colBase);
  push();
  rectMode(CENTER);
  translate(xCentro, yPunta1 + altezzaFrontone);
  rect(0, 0, larghezzaTempio - 10, spessoreFascia);
  pop();
  pop();
}

// 2. BASE DEL TEMPIO
function stileBaseTempio(xInizio, yInizioBase, larghezzaTempio, spessoreBase, opzioni = {}) {
  let colBase = color(opzioni.colore || STILE.colori.tempio);
  colBase.setAlpha(opzioni.alpha ?? 255);

  push();
  noStroke();
  fill(colBase);
  rect(xInizio, yInizioBase, larghezzaTempio, spessoreBase);
  pop();
}

// 3. SINGOLA COLONNA (centrata su x = 0, parte da y = 0)
function stileColonna(larghezzaColonna, altezzaDisponibile, opzioni = {}) {
  let alpha = opzioni.alpha ?? 255;
  let colTempio = color(opzioni.colore || STILE.colori.tempio);
  colTempio.setAlpha(alpha);

  let m = stileMetricheColonna(larghezzaColonna, altezzaDisponibile);
  let larghezzaCapitello = larghezzaColonna * 1.1;

  push();
  rectMode(CORNER);
  noStroke();

  // Capitello
  fill(colTempio);
  let hAbacoAlto = m.altezzaCapitello * 0.24;
  let wAltoSopra = larghezzaCapitello * 0.88;
  let wAltoSotto = larghezzaCapitello * 0.96;
  let yAbacoAlto = m.distanzaFrontoneColonne;

  quad(-wAltoSopra / 2, yAbacoAlto, wAltoSopra / 2, yAbacoAlto, wAltoSotto / 2, yAbacoAlto + hAbacoAlto, -wAltoSotto / 2, yAbacoAlto + hAbacoAlto);

  let yAbacoBasso = yAbacoAlto + hAbacoAlto + m.spazioStacco;
  let hAbacoBasso = m.altezzaCapitello * 0.24;
  let wBassoSopra = larghezzaCapitello * 0.96;
  let wBassoSotto = larghezzaCapitello * 0.88;

  quad(-wBassoSopra / 2, yAbacoBasso, wBassoSopra / 2, yAbacoBasso, wBassoSotto / 2, yAbacoBasso + hAbacoBasso, -wBassoSotto / 2, yAbacoBasso + hAbacoBasso);

  let hCollarino = m.altezzaCapitello * 0.12;
  let yCorpo = yAbacoBasso + hAbacoBasso + m.spazioStacco;
  let yFineCorpo = max(yCorpo + 16, m.yInizioFusto - hCollarino);
  let hCorpo = yFineCorpo - yCorpo;

  let wCorpoSopra = max(10, wBassoSotto - larghezzaColonna * 0.06);
  let wCorpoSotto = larghezzaColonna * 0.60;
  let yMeta = yCorpo + hCorpo * 0.5;
  let wMeta = (wCorpoSopra + wCorpoSotto) * 0.45;

  beginShape();
  vertex(-wCorpoSopra / 2, yCorpo);
  vertex( wCorpoSopra / 2, yCorpo);
  vertex( wMeta / 2, yMeta);
  vertex( wCorpoSotto / 2, yFineCorpo);
  vertex(-wCorpoSotto / 2, yFineCorpo);
  vertex(-wMeta / 2, yMeta);
  endShape(CLOSE);

  let wFascia = (wCorpoSopra + wCorpoSotto) / 2;
  let wCollarino = max(8, wFascia - larghezzaColonna * 0.09);
  let yCollarino = yFineCorpo + m.spazioStacco;
  rect(-wCollarino / 2, yCollarino, wCollarino, hCollarino);

  // Eventuale riempimento interno al fusto (stacked bar Intro)
  let fustoFill = opzioni.fustoFill;
  if (fustoFill) {
    let ySplit = m.yBotFusto - fustoFill.altezzaRossa;
    if (ySplit > m.yTopFusto) {
      fill(fustoFill.coloreLeggero);
      rect(m.xInizioFusto, m.yTopFusto, m.larghezzaFusto, ySplit - m.yTopFusto);
    }
    if (fustoFill.altezzaRossa > 0.5) {
      fill(fustoFill.coloreRosso);
      rect(m.xInizioFusto, ySplit, m.larghezzaFusto, fustoFill.altezzaRossa);
    }
  }

  // Fusto (6 scanalature)
  strokeWeight(max(1.5, larghezzaColonna * 0.01875));
  strokeCap(SQUARE);
  for (let j = 0; j < 6; j++) {
    let xLinea = m.xInizioFusto + j * m.spazioTraLinee;
    if (fustoFill && fustoFill.altezzaRossa > 0.5) {
      let ySplit = m.yBotFusto - fustoFill.altezzaRossa;
      stroke(colTempio);
      line(xLinea, m.yTopFusto, xLinea, ySplit);

      let colIncisione = color(STILE.colori.sfondo);
      colIncisione.setAlpha(alpha * 0.42);
      stroke(colIncisione);
      line(xLinea, ySplit, xLinea, m.yBotFusto);
    } else {
      stroke(colTempio);
      line(xLinea, m.yTopFusto, xLinea, m.yBotFusto);
    }
  }

  // Piede
  noStroke();
  fill(colTempio);
  let staccoPiede = 3;
  let y0 = m.yFineFusto;
  let hUtilePiede = max(12, m.altezzaPiede - staccoPiede * 3);

  let y1 = y0 + hUtilePiede * 0.20 + staccoPiede;
  let h1 = hUtilePiede * 0.2;
  let w1 = larghezzaColonna * 0.60;
  rect(-w1 / 2, y1 - staccoPiede, w1, 6);

  let y2 = y1 + h1 + staccoPiede;
  let h2 = hUtilePiede * 0.34;
  let w2Sopra = w1 * 0.92;
  let w2Sotto = larghezzaCapitello * 0.80;
  quad(-w2Sopra / 2, y2, w2Sopra / 2, y2, w2Sotto / 2, y2 + h2, -w2Sotto / 2, y2 + h2);

  let y3 = y2 + h2 + staccoPiede;
  let w3 = larghezzaCapitello * 0.84;
  rect(-w3 / 2, y3, w3, hUtilePiede * 0.20);
  pop();
}

// 4. TEMPIO COMPLETO (frontone + 5 colonne + base)
function stileTempio(xInizio, yInizio, larghezzaTempio, opzioni = {}) {
  let t = stileMetricheTempio(xInizio, yInizio, larghezzaTempio, 5);
  stileFrontone(xInizio, yInizio, larghezzaTempio, t.altezzaFrontone, opzioni);
  stileBaseTempio(xInizio, t.yInizioBase, larghezzaTempio, t.spessoreBase, opzioni);

  for (let i = 0; i < t.centriColonne.length; i++) {
    push();
    translate(t.centriColonne[i], t.yInizioColonne);
    stileColonna(t.larghezzaColonna, t.altezzaColonne, opzioni);
    pop();
  }
}