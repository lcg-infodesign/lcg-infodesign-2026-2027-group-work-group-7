// =====================================================================
// SKETCHINTRO.JS — Introduzione narrativa di "Fragile Pillars"
// Richiede style.js incluso prima in index.html
// =====================================================================

// 1. COLORI (presi da STILE in style.js)
let coloreSfondo       = STILE.colori.sfondo;
let coloreTempioChiaro = STILE.colori.tempio;
let coloreTesto        = STILE.colori.testo;

let colCulturali = STILE.colori.culturale;
let colNaturali  = STILE.colori.naturale;
let colMisti     = STILE.colori.misto;
let colPericolo  = STILE.colori.pericolo;

// 2. DATI DEL CSV
let datiSitoUnesco;
let totaleSiti   = 0;
let totCulturali = 0;
let totNaturali  = 0;
let totMisti     = 0;
let totPericolo  = 0;

// 3. POSIZIONE DELLO SCROLL (va da 0.0 a 4.0, una unità per ogni tappa)
let scrollObiettivo = 0; // punto in cui vogliamo arrivare con la rotellina/frecce
let scrollAttuale   = 0; // posizione visiva che insegue dolcemente scrollObiettivo

// 4. PULSANTI INTERATTIVI
let btnSkip   = { x: 0, y: 0, w: 145, h: 36 };
let btnScopri = { x: 0, y: 0, w: 195, h: 42, visibile: false };


// =====================================================================
// SETUP: CARICA FONT E CONTA I DATI DAL FILE CSV
// =====================================================================
async function setup() {
  createCanvas(windowWidth, windowHeight);

  await caricaFontStile();
  datiSitoUnesco = await loadTable('assets/dataset.csv', ',', 'header');

  totaleSiti = datiSitoUnesco.getRowCount();

  // Scorro tutte le righe del CSV per contare categorie e siti in pericolo
  for (let r = 0; r < totaleSiti; r++) {
    let categoria = datiSitoUnesco.getString(r, 'Category');
    let pericolo  = datiSitoUnesco.getString(r, 'Danger');

    if (categoria === 'Cultural') {
      totCulturali = totCulturali + 1;
    } else if (categoria === 'Natural') {
      totNaturali = totNaturali + 1;
    } else if (categoria === 'Mixed') {
      totMisti = totMisti + 1;
    }

    if (pericolo && pericolo.trim().toUpperCase() === 'TRUE') {
      totPericolo = totPericolo + 1;
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}


// =====================================================================
// DRAW: REGIA DELLE 5 TAPPE IN BASE A "scrollAttuale"
// =====================================================================
function draw() {
  background(coloreSfondo);

  // Ad ogni fotogramma avvicino scrollAttuale del 5% verso scrollObiettivo (movimento fluido e lento)
  scrollAttuale = scrollAttuale + (scrollObiettivo - scrollAttuale) * 0.05;

  // All'inizio di ogni fotogramma il pulsante finale parte nascosto
  btnScopri.visibile = false;

  // Bagliore rosso sullo sfondo: entra durante l'ingresso della tappa 3 (tra 2.35 e 2.85)
  let intensitaRosso = 0;
  if (scrollAttuale > 2.35) {
    intensitaRosso = (scrollAttuale - 2.35) / 0.50;
    if (intensitaRosso > 1) {
      intensitaRosso = 1;
    }
  }
  if (intensitaRosso > 0) {
    disegnaAtmosfera(intensitaRosso);
  }

  // Controllo le 5 tappe (0, 1, 2, 3, 4)
  for (let tappa = 0; tappa < 5; tappa++) {
    let alpha = 0;
    let animazione = 0;

    if (tappa === 0) {
      if (scrollAttuale <= 0.20) {
        // Rimane ferma e tutta visibile all'inizio
        alpha = 255;
        animazione = 1;
      } else if (scrollAttuale < 0.55) {
        // Poi sfuma in uscita
        let progressoUscita = (scrollAttuale - 0.20) / 0.35;
        alpha = 255 * (1 - progressoUscita);
        animazione = 1;
      }
    } else {
      let inizioIngresso = tappa - 0.65;
      let inizioPausa    = tappa - 0.15;
      let finePausa      = tappa + 0.15;
      let fineUscita     = tappa + 0.50;

      if (scrollAttuale > inizioIngresso && scrollAttuale < inizioPausa) {
        // 1. FASE DI INGRESSO: entra e si anima lentamente
        let progressoIngresso = (scrollAttuale - inizioIngresso) / 0.50;
        alpha = 255 * progressoIngresso;
        animazione = progressoIngresso;
      } else if (scrollAttuale >= inizioPausa && scrollAttuale <= finePausa) {
        // 2. FASE DI PAUSA: rimane ferma e tutta visibile per un po'
        alpha = 255;
        animazione = 1;
      } else if (scrollAttuale > finePausa && scrollAttuale < fineUscita) {
        // 3. FASE DI USCITA: resta completa ma sparisce in dissolvenza
        let progressoUscita = (scrollAttuale - finePausa) / 0.35;
        alpha = 255 * (1 - progressoUscita);
        animazione = 1;
      }
    }

    // Disegno la tappa solo se la sua opacità è maggiore di 0
    if (alpha > 0) {
      if (tappa === 0) {
        disegnaTappa0(alpha);
      } else if (tappa === 1) {
        disegnaTappa1(alpha, animazione);
      } else if (tappa === 2) {
        disegnaTappa2(alpha, animazione);
      } else if (tappa === 3) {
        disegnaTappa3(alpha, animazione);
      } else if (tappa === 4) {
        disegnaTappa4(alpha, animazione);
      }
    }
  }

  // Pulsante fisso "SKIP INTRO" in alto a destra
  btnSkip.x = width - btnSkip.w - 32;
  btnSkip.y = 26;
  let sopraSkip = stileMouseSopra(btnSkip);
  stilePulsante(btnSkip.x, btnSkip.y, btnSkip.w, btnSkip.h, "SKIP INTRO  →", sopraSkip, 255);
}


// =====================================================================
// ATMOSFERA ROSSA PROGRESSIVA SULLO SFONDO (6 CERCHI CONCENTRICI)
// =====================================================================
function disegnaAtmosfera(intensitaRosso) {
  push();
    noStroke();
    let raggioMax = max(width, height) * 0.85;

    for (let k = 6; k >= 1; k--) {
      let frazione = k / 6;
      let opacita = intensitaRosso * 14 * (1 - frazione * 0.55);
      fill(255, 21, 0, opacita);
      circle(width / 2, height / 2, raggioMax * frazione);
    }
  pop();
}


// =====================================================================
// TAPPA 0: TEMPIO SULLO SFONDO + TITOLO "FRAGILE PILLARS"
// =====================================================================
function disegnaTappa0(alpha) {
  push();
    // Calcolo la larghezza del tempio mantenendo le proporzioni 1300:800
    let rapporto = 1300 / 800;
    let larghezzaTempio = min(1000, width - 40, (height - 40) * rapporto);
    let altezzaTempio   = larghezzaTempio / rapporto;
    let xTempio         = (width - larghezzaTempio) / 2;
    let yTempio         = (height - altezzaTempio) / 2;

    // Disegno il tempio usando la funzione condivisa in style.js
    let coloreTempio = lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.45);
    stileTempio(xTempio, yTempio, larghezzaTempio, {
      colore: coloreTempio,
      alpha: alpha
    });

    // Titolo centrale
    noStroke();
    fill(stileColore('testo', alpha));
    stileFont('urbanic', min(500, width * 0.2));
    textAlign(CENTER, CENTER);
    text("FRAGILE PILLARS", width / 2, height / 1.72);

    // Invito allo scroll in basso
    fill(stileColore('suggerimento', alpha * 0.75));
    stileFont('book', 'piccolo');
    text("SCROLL  ↓", width / 2, height - 36);
  pop();
}


// =====================================================================
// TAPPA 1: PRIMA FRASE INTRODUTTIVA CENTRATA
// =====================================================================
function disegnaTappa1(alpha, animazione) {
  let righe = [
    "The UNESCO World Heritage List safeguards",
    "places of outstanding universal value to humanity:",
    "ancient monuments, historic cities, and natural reserves."
  ];

  disegnaRigheTesto(righe, width / 2, height / 2, alpha, CENTER, animazione);
}


// =====================================================================
// TAPPA 2: NUMERO TOTALE + BARRA ORIZZONTALE DELLE 3 CATEGORIE
// =====================================================================
function disegnaTappa2(alpha, animazione) {
  if (totaleSiti === 0) return;

  let centroX        = width / 2;
  let larghezzaBarra = min(760, width * 0.72);
  let altezzaBarra   = 26;
  let xBarra         = centroX - larghezzaBarra / 2;

  // Posizioni verticali degli elementi
  let yNumero    = height * 0.26;
  let ySottotit  = yNumero + 82;
  let yBarra     = ySottotit + 52;
  let yEtichette = yBarra + altezzaBarra + 18;
  let yFrase     = yEtichette + 110;

  push();
    noStroke();
    textAlign(CENTER, TOP);

    // Numero grande totale in Urbanic
    fill(stileColore('testo', alpha));
    stileFont('urbanic', 76);
    text(round(totaleSiti * animazione), centroX, yNumero);

    // Sottotitolo
    fill(stileColore('sopratitolo', alpha));
    stileFont('demi', 21);
    text("TOTAL WORLD HERITAGE SITES", centroX, ySottotit);

    // Sfondo grigio-azzurro dell'intera barra (100%)
    fill(stileColore('tempio', alpha * 0.25));
    rect(xBarra, yBarra, larghezzaBarra, altezzaBarra, 6);

    // Elenco delle 3 categorie da disegnare in sequenza
    let categorie = [
      { nome: "Cultural", valore: totCulturali, colore: colCulturali },
      { nome: "Natural",  valore: totNaturali,  colore: colNaturali },
      { nome: "Mixed",    valore: totMisti,     colore: colMisti }
    ];

    let cursoreX = xBarra;

    for (let i = 0; i < categorie.length; i++) {
      let cat = categorie[i];
      let percentuale = (cat.valore / totaleSiti) * 100;
      let larghezzaSegmento = larghezzaBarra * (cat.valore / totaleSiti) * animazione;

      let coloreSegmento = color(cat.colore);
      coloreSegmento.setAlpha(alpha);

      // Rettangolo colorato della categoria
      fill(coloreSegmento);
      rect(cursoreX, yBarra, larghezzaSegmento, altezzaBarra, 3);

      // Tacca verticale ed etichetta sotto ogni segmento
      stroke(coloreSegmento);
      strokeWeight(1.2);
      line(cursoreX + 1, yBarra + altezzaBarra + 4, cursoreX + 1, yEtichette - 4);

      noStroke();
      textAlign(LEFT, TOP);
      fill(coloreSegmento);
      stileFont('demi', 'corpo');
      text(cat.nome, cursoreX, yEtichette);

      fill(stileColore('etichetta', alpha));
      stileFont('book', 'legenda');
      text(round(cat.valore * animazione) + " (" + percentuale.toFixed(1) + "%)", cursoreX, yEtichette + 19);

      // Sposto il cursore verso destra per il segmento successivo
      cursoreX = cursoreX + larghezzaSegmento + 3;
    }
  pop();

  let righe = [
    "Today it includes " + totaleSiti + " recognized sites worldwide,",
    "divided across cultural, natural, and mixed heritage."
  ];
  disegnaRigheTesto(righe, centroX, yFrase, alpha, CENTER, animazione);
}


// =====================================================================
// TAPPA 3: COLONNA CON I SITI IN PERICOLO (58 SU 1273)
// =====================================================================
function disegnaTappa3(alpha, animazione) {
  if (totaleSiti === 0) return;

  let yCentro        = height / 2;
  let altezzaColonna = min(400, height * 0.58);
  let larghezzaCol   = altezzaColonna * 0.34;
  let metriche       = stileMetricheColonna(larghezzaCol, altezzaColonna);

  // Posizione orizzontale della colonna leggermente a sinistra del centro
  let xColonna     = width * 0.45;
  let yCimaColonna = yCentro - altezzaColonna / 2;

  // Altezza della parte rossa dentro il fusto della colonna
  let quotaPericolo = totPericolo / totaleSiti;
  let altezzaRossa  = metriche.altezzaFusto * quotaPericolo * animazione;

  let colNeutro = color(coloreTempioChiaro);
  colNeutro.setAlpha(alpha * 0.38);

  let colRosso = color(colPericolo);
  colRosso.setAlpha(alpha);

  // Disegno la colonna usando la funzione condivisa in style.js
  push();
    translate(xColonna, yCimaColonna);
    stileColonna(larghezzaCol, altezzaColonna, {
      colore: lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.65),
      alpha: alpha,
      fustoFill: {
        altezzaRossa: altezzaRossa,
        coloreLeggero: colNeutro,
        coloreRosso: colRosso
      }
    });
  pop();

  // Coordinate per le linee e i testi a sinistra del fusto
  let xLineaDestra   = (xColonna - metriche.larghezzaFusto / 2) - 14;
  let xLineaSinistra = xLineaDestra - 34;
  let xTestoSinistra = xLineaSinistra - 12;

  let yLineaAlta  = yCimaColonna + metriche.yTopFusto + metriche.altezzaFusto * 0.36;
  let yLineaBassa = yCimaColonna + metriche.yBotFusto - max(altezzaRossa * 0.5, 5);

  let percPericolo = (quotaPericolo * 100).toFixed(2);
  let percSicuri   = (100 - quotaPericolo * 100).toFixed(2);
  let sitiSicuri   = totaleSiti - totPericolo;

  push();
    strokeWeight(1.5);

    // Linea superiore + testo dei siti NON in pericolo
    stroke(stileColore('tempio', alpha * 0.95));
    line(xLineaSinistra, yLineaAlta, xLineaDestra, yLineaAlta);

    noStroke();
    textAlign(RIGHT, CENTER);
    fill(stileColore('sopratitolo', alpha));
    stileFont('demi', 17);
    text(percSicuri + "% NOT IN DANGER", xTestoSinistra, yLineaAlta - 10);

    fill(stileColore('secondario', alpha));
    stileFont('book', 15);
    text(sitiSicuri + " sites out of " + totaleSiti, xTestoSinistra, yLineaAlta + 11);

    // Linea inferiore + numero grande e testo dei siti IN PERICOLO
    stroke(stileColore('pericoloLeggibile', alpha));
    line(xLineaSinistra, yLineaBassa, xLineaDestra, yLineaBassa);

    noStroke();
    textAlign(RIGHT, BOTTOM);
    fill(stileColore('pericoloLeggibile', alpha));
    stileFont('urbanic', 76);
    text(round(totPericolo * animazione), xTestoSinistra, yLineaBassa - 2);

    textAlign(RIGHT, TOP);
    stileFont('demi', 17);
    text("SITES IN DANGER (" + percPericolo + "%)", xTestoSinistra, yLineaBassa + 5);
  pop();

  // Frase esplicativa a destra della colonna
  let xTestoDestra = xColonna + larghezzaCol * 0.75;
  let righe = [
    "In percentage terms, sites in danger",
    "are few: just " + percPericolo + "% of the",
    "entire World Heritage."
  ];
  disegnaRigheTesto(righe, xTestoDestra, yCentro, alpha, LEFT, animazione);
}


// =====================================================================
// TAPPA 4 (FINALE): FRASE CONCLUSIVA + PULSANTE "EXPLORE MORE"
// =====================================================================
function disegnaTappa4(alpha, animazione) {
  let righe = [
    "Yet it is vital to shed light on this number,",
    "because every single unit represents an",
    "irreplaceable part of our history we cannot afford to lose."
  ];
  disegnaRigheTesto(righe, width / 2, height * 0.43, alpha, CENTER, animazione);

  btnScopri.x = width / 2 - btnScopri.w / 2;
  btnScopri.y = height * 0.60;

  if (alpha > 120) {
    btnScopri.visibile = true;
  }

  let sopra = btnScopri.visibile && stileMouseSopra(btnScopri);
  stilePulsante(btnScopri.x, btnScopri.y, btnScopri.w, btnScopri.h, "EXPLORE MORE  →", sopra, alpha);
}


// =====================================================================
// FUNZIONE DI SUPPORTO: TESTO CHE SI SCRIVE LETTERA PER LETTERA
// =====================================================================
function disegnaRigheTesto(righe, x, yCentro, alpha, allineamento, animazione) {
  push();
    let dimensioneTesto = 22;
    let interlinea      = 36;
    let yPrimaRiga      = yCentro - ((righe.length - 1) * interlinea) / 2;

    // 1. Conto quanti caratteri ci sono in totale tra tutte le righe
    let totaleCaratteri = 0;
    for (let i = 0; i < righe.length; i++) {
      totaleCaratteri = totaleCaratteri + righe[i].length;
    }

    // 2. Calcolo quante lettere mostrare in questo momento in base ad "animazione"
    let caratteriRimasti = round(totaleCaratteri * animazione);

    stileFont('book', dimensioneTesto);
    fill(stileColore('testo', alpha));
    textAlign(allineamento, CENTER);
    noStroke();

    // 3. Scrivo una riga dopo l'altra consumando i caratteri disponibili
    for (let i = 0; i < righe.length; i++) {
      let caratteriRiga = min(righe[i].length, caratteriRimasti);
      let testoParziale = righe[i].substring(0, caratteriRiga);

      text(testoParziale, x, yPrimaRiga + i * interlinea);

      caratteriRimasti = caratteriRimasti - caratteriRiga;
    }
  pop();
}


// =====================================================================
// INTERAZIONI: ROTELLINA DEL MOUSE, FRECCE TASTIERA E CLICK
// =====================================================================
function mouseWheel(event) {
  scrollObiettivo = scrollObiettivo + event.delta * 0.0008;

  // Impedisco di andare prima della tappa 0 o oltre la tappa 4
  if (scrollObiettivo < 0) scrollObiettivo = 0;
  if (scrollObiettivo > 4) scrollObiettivo = 4;

  return false;
}

function keyPressed() {
  if (keyCode === DOWN_ARROW) {
    scrollObiettivo = scrollObiettivo + 0.4;
  } else if (keyCode === UP_ARROW) {
    scrollObiettivo = scrollObiettivo - 0.4;
  }

  if (scrollObiettivo < 0) scrollObiettivo = 0;
  if (scrollObiettivo > 4) scrollObiettivo = 4;
}

function mousePressed() {
  if (stileMouseSopra(btnSkip)) {
    window.location.href = 'macro.html';
  }

  if (btnScopri.visibile && stileMouseSopra(btnScopri)) {
    window.location.href = 'macro.html';
  }
}