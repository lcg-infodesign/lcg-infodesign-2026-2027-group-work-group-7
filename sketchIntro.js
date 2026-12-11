// 1. VARIABILI GLOBALI
let coloreSfondo = STILE.colori.sfondo;
let coloreTempioChiaro = STILE.colori.tempio;
let coloreTesto = STILE.colori.testo;

let colCulturali = STILE.colori.culturale;
let colNaturali  = STILE.colori.naturale;
let colMisti     = STILE.colori.misto;
let colPericolo  = STILE.colori.pericolo;

//Variabili dati
  let fontFuturaBold;
  let fontFuturaMedium;
  let fontFuturaDemi;
  let fontFuturaBook;
  let fontFuturaLight;
  let fontUrbanic;
  let datiSitoUnesco;

// Contatori reali dal CSV
let totaleSiti = 0;
let totCulturali = 0;
let totNaturali = 0;
let totMisti = 0;
let totPericolo = 0;

// Scroll continuo su 8 tappe (0.0 -> 7.0)
// 0 = Tempio + "FRAGILE PILLARS"
// 1 = Frase 1 (Patrimonio UNESCO)
// 2 = Frase 2 (1273 siti divisi in categorie)
// 3 = Grafico 1 (Distribuzione per categoria)
// 4 = Entra il rosso + Frase 1 Pericolo
// 5 = Frase 2 Pericolo
// 6 = Grafico 2 Pericolo (Cerchi proporzionali d'impatto)
// 7 = Frase finale + Pulsante "EXPLORE MORE"
let scrollTarget = 0;
let scrollAttuale = 0;

// Pulsanti interattivi
let btnSkip   = { x: 0, y: 0, w: 145, h: 36, hover: false };
let btnScopri = { x: 0, y: 0, w: 195, h: 42, hover: false, attivo: false };


// 2. SETUP: CARICA FONT E DATASET
async function setup() {
  createCanvas(windowWidth, windowHeight);

  // Caricamento FONT:
  fontFuturaBold = await loadFont(STILE.fileFont.bold);
  fontFuturaMedium = await loadFont(STILE.fileFont.medium);
  fontFuturaBook = await loadFont(STILE.fileFont.book);
  fontFuturaDemi = await loadFont(STILE.fileFont.demi);
  fontFuturaLight = await loadFont(STILE.fileFont.light);
  fontUrbanic = await loadFont(STILE.fileFont.urbanic);

  datiSitoUnesco = await loadTable('assets/dataset.csv', ',', 'header');

  totaleSiti = datiSitoUnesco.getRowCount();
  for (let r = 0; r < totaleSiti; r++) {
    let categoria = datiSitoUnesco.getString(r, 'Category');
    let dangerRaw = datiSitoUnesco.getString(r, 'Danger');

    if (categoria === 'Cultural') totCulturali++;
    else if (categoria === 'Natural') totNaturali++;
    else if (categoria === 'Mixed') totMisti++;

    if (dangerRaw && dangerRaw.trim().toUpperCase() === 'TRUE') {
      totPericolo++;
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}


// 3. DRAW: REGIA DELLE 8 TAPPE ALLO SCROLL
function draw() {
  background(coloreSfondo);

  // Inseguimento morbido dello scroll
  scrollAttuale = lerp(scrollAttuale, scrollTarget, 0.065);

  btnScopri.attivo = false;
  btnScopri.hover = false;

  // Bagliore rosso centrale che entra progressivamente dalla tappa 4 in poi
  let intensitaRosso = constrain(map(scrollAttuale, 3.4, 4.3, 0, 1), 0, 1);
  disegnaAtmosfera(intensitaRosso);

  // Calcola stato (opacità + avanzamento interno con pausa di lettura) per ogni tappa
  let s0 = calcolaStatoTappa(0); // Tempio + Titolo
  let s1 = calcolaStatoTappa(1); // Frase 1 UNESCO
  let s2 = calcolaStatoTappa(2); // Frase 2 UNESCO
  let s3 = calcolaStatoTappa(3); // Grafico 1 Categorie
  let s4 = calcolaStatoTappa(4); // Frase 1 Pericolo
  let s5 = calcolaStatoTappa(5); // Frase 2 Pericolo
  let s6 = calcolaStatoTappa(6); // Grafico 2 Pericolo (Cerchi)
  let s7 = calcolaStatoTappa(7); // Frase finale + "EXPLORE MORE"

  if (s0.alpha > 1) disegnaHeroTempio(s0.alpha);
  if (s1.alpha > 1) disegnaFrase1Unesco(s1.prog, s1.alpha);
  if (s2.alpha > 1) disegnaFrase2Unesco(s2.prog, s2.alpha);
  if (s3.alpha > 1) disegnaGraficoCategorie(s3.prog, s3.alpha);
  if (s4.alpha > 1) disegnaFrase1Pericolo(s4.prog, s4.alpha);
  if (s5.alpha > 1) disegnaFrase2Pericolo(s5.prog, s5.alpha);
  if (s6.alpha > 1) disegnaGraficoPericolo(s6.prog, s6.alpha);
  if (s7.alpha > 1) disegnaFinaleScopri(s7.prog, s7.alpha);

  // Pulsante fisso Salta Intro
  disegnaPulsanteSkip();

  cursor((btnSkip.hover || (btnScopri.attivo && btnScopri.hover)) ? HAND : ARROW);
}

// Helper che gestisce entrata, scrittura lenta, PAUSA di lettura e dissolvenza
function calcolaStatoTappa(centro) {
  let halfSpan = 0.48;
  let local = map(scrollAttuale, centro - halfSpan, centro + halfSpan, 0, 1);

  if (local <= 0 || local >= 1) {
    return { alpha: 0, prog: 0 };
  }

  let alphaIn = (centro === 0) ? 255 : map(local, 0.0, 0.14, 0, 255, true);
  let alphaOut = (centro === 7) ? 255 : map(local, 0.84, 1.0, 255, 0, true);
  let alpha = min(alphaIn, alphaOut);

  // Le parole finiscono di comparire a local = 0.52 e restano ferme fino a 0.84
  let prog = constrain(map(local, 0.06, 0.52, 0, 1), 0, 1);

  return { alpha: alpha, prog: prog };
}


// 4. SFONDO PULITO CON INGRESSO PROGRESSIVO DEL ROSSO
function disegnaAtmosfera(intensitaRosso) {
  if (intensitaRosso <= 0.01) return;

  push();
    noStroke();
    let raggioMax = max(width, height) * 0.85;
    for (let k = 6; k >= 1; k--) {
      let frac = k / 6;
      fill(255, 21, 0, intensitaRosso * 15 * (1 - frac * 0.55));
      circle(width / 2, height / 2, raggioMax * frac);
    }
  pop();
}


function disegnaHeroTempio(alpha) {
  push();
    let scala = map(scrollAttuale, 0, 0.5, 1.0, 1.05, true);
    translate(width / 2, height / 2);
    scale(scala);
    translate(-width / 2, -height / 2);

    // Stesse identiche proporzioni e margini di aggiornaCentraggioTempio() della Macro
    let margineMinimo = 20;
    let rapporto = 1300 / 800;
    let dispW = max(240, width - margineMinimo * 2);
    let dispH = max(200, height - margineMinimo * 2);

    let larghezzaTempio = min(1000, dispW, dispH * rapporto);
    let altezzaTempio = larghezzaTempio / rapporto;
    let xInizioTempio = (width - larghezzaTempio) / 2;
    let yInizioTempio = (height - altezzaTempio) / 2;

    // Variabili verticali del Tempio (identiche alla Macro)
    let altezzaFrontone = altezzaTempio * 0.25;
    let spessoreBase = max(15, altezzaFrontone * 0.190);
    let distanzaFrontoneColonne = max(6, altezzaTempio * 0.0125);
    let altezzaColonne = altezzaTempio - altezzaFrontone - spessoreBase - distanzaFrontoneColonne;

    let yInizioColonne = yInizioTempio + altezzaFrontone + distanzaFrontoneColonne;
    let yInizioBase = yInizioColonne + altezzaColonne;

    // Disegna le 3 parti del tempio
    disegnaFrontone(xInizioTempio, yInizioTempio, larghezzaTempio, altezzaFrontone, alpha);
    disegnaBase(xInizioTempio, yInizioBase, larghezzaTempio, spessoreBase, alpha);
    disegnaColonne(xInizioTempio, yInizioColonne, larghezzaTempio, altezzaColonne, yInizioBase, spessoreBase, alpha);

    // Titolo centrato
    noStroke();
    let cTitolo = color(coloreTesto);
    cTitolo.setAlpha(alpha);
    fill(cTitolo);
    textFont(fontUrbanic);
    textAlign(CENTER, CENTER);
    textSize(min(500, width * 0.2));
    text("FRAGILE PILLARS", width / 2, height / 1.72);

    // Invito discreto allo scroll
    let cHint = color('#94A3B8');
    cHint.setAlpha(alpha * 0.75);
    fill(cHint);
    textFont(fontFuturaBook);
    textSize(11);
    text("SCROLL  ↓", width / 2, height - 36);
  pop();
}

// 1. DISEGNA FRONTONE (identico alla Macro)
function disegnaFrontone(xInizioTempio, yInizioTempio, larghezzaTempio, altezzaFrontone, alpha) {
  push();
    noStroke();
    // Colore attenuato ma opaco (a = 255 a riposo) così i tagli non mostrano trasparenze sovrapposte
    let colTempio = lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.45);
    colTempio.setAlpha(alpha);

    let colBg = color(coloreSfondo);
    colBg.setAlpha(alpha);

    fill(colTempio);

    let xCentro = xInizioTempio + larghezzaTempio / 2;
    let angoloGradi = 12;
    let angoloRad = radians(angoloGradi);

    let spessoreFascia = max(10, altezzaFrontone * 0.125);
    let distanzaTraFasce = altezzaFrontone * 0.225;
    let lunghezzaBraccio = (larghezzaTempio / 2) / cos(angoloRad);

    let yPunta1 = yInizioTempio;
    let yPunta2 = yPunta1 + distanzaTraFasce;

    // FASCIA SUPERIORE
    push();
      translate(xCentro, yPunta1);
      rotate(-angoloRad);
      rect(-lunghezzaBraccio, 0, lunghezzaBraccio, spessoreFascia);
    pop();
    push();
      translate(xCentro, yPunta1);
      rotate(angoloRad);
      rect(0, 0, lunghezzaBraccio, spessoreFascia);
    pop();

    // FASCIA INFERIORE
    push();
      translate(xCentro, yPunta2);
      rotate(-angoloRad);
      rect(-lunghezzaBraccio, 0, lunghezzaBraccio, spessoreFascia);
    pop();
    push();
      translate(xCentro, yPunta2);
      rotate(angoloRad);
      rect(0, 0, lunghezzaBraccio, spessoreFascia);
    pop();

    // Taglio orizzontale
    let spostamentoTaglioOrizzontale = altezzaFrontone * 0.60;
    let yTaglioOrizzontale = yPunta2 + spostamentoTaglioOrizzontale;
    fill(colBg);
    rect(xInizioTempio, yTaglioOrizzontale, larghezzaTempio, altezzaFrontone);

    // FASCIA ORIZZONTALE
    fill(colTempio);
    push();
      rectMode(CENTER);
      translate(xCentro, yPunta1 + altezzaFrontone);
      rect(0, 0, larghezzaTempio - 10, spessoreFascia);
    pop();
  pop();
}

// 2. IMPOSTA LA DISPOSIZIONE DELLE 5 COLONNE (identica alla Macro)
function disegnaColonne(xInizioTempio, yInizioColonne, larghezzaTempio, altezzaColonne, yInizioBase, spessoreBase, alpha) {
  push();
    noStroke();

    let numeroColonne = 5;
    let larghezzaColonna = larghezzaTempio * (175 / 1300);
    let margineLato = larghezzaTempio * (35 / 1300);

    let larghezzaUtileColonne = max(0, larghezzaTempio - 2 * margineLato);
    let spazioTotaleColonne = numeroColonne * larghezzaColonna;
    let spazioResiduoTotale = max(0, larghezzaUtileColonne - spazioTotaleColonne);
    let distanzaTraColonne = spazioResiduoTotale / (numeroColonne - 1);

    for (let i = 0; i < numeroColonne; i++) {
      let xColSinistra = (xInizioTempio + margineLato) + i * (larghezzaColonna + distanzaTraColonne);
      let xCentroColonna = xColSinistra + larghezzaColonna / 2;

      push();
        translate(xCentroColonna, yInizioColonne);
        disegnaColonna(larghezzaColonna, altezzaColonne, yInizioBase - yInizioColonne, alpha);
      pop();
    }
  pop();
}

// 3. DISEGNA LA SINGOLA COLONNA (capitello, fusto e piede identici alla Macro, senza barre dati)
function disegnaColonna(larghezzaColonna, altezzaColonne, altezzaDisponibile, alpha) {
  push();
    rectMode(CORNER);
    noStroke();

    let colTempio = lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.45);
    colTempio.setAlpha(alpha);

    let colBg = color(coloreSfondo);
    colBg.setAlpha(alpha);

    let altezzaTotale = max(80, altezzaDisponibile);
    let altezzaCapitello = altezzaTotale * 0.105;
    let altezzaPiede = altezzaTotale * 0.063;
    let distanzaPiedeBase = max(4, altezzaTotale * 0.02);
    let distanzaFrontoneColonne = max(4, altezzaTotale * 0.02);

    let larghezzaCapitello = larghezzaColonna * 1.1;
    let yInizioFusto = altezzaCapitello + 10;
    let yFineFusto = altezzaTotale - distanzaPiedeBase - altezzaPiede;

    // 3.1 CAPITELLO COLONNA
    push();
      noStroke();
      fill(colTempio);

      // abacoAlto
      let hAbacoAlto = altezzaCapitello * 0.24;
      let wAltoSopra = larghezzaCapitello * 0.88;
      let wAltoSotto = larghezzaCapitello * 0.96;
      let yAbacoAlto = distanzaFrontoneColonne;

      quad(
        -wAltoSopra / 2, yAbacoAlto,
         wAltoSopra / 2, yAbacoAlto,
         wAltoSotto / 2, yAbacoAlto + hAbacoAlto,
        -wAltoSotto / 2, yAbacoAlto + hAbacoAlto
      );

      // abacoBasso
      let spazioStacco = max(1.5, altezzaCapitello * 0.06);
      let yAbacoBasso = yAbacoAlto + hAbacoAlto + spazioStacco;
      let hAbacoBasso = altezzaCapitello * 0.24;
      let wBassoSopra = larghezzaCapitello * 0.96;
      let wBassoSotto = larghezzaCapitello * 0.88;

      quad(
        -wBassoSopra / 2, yAbacoBasso,
         wBassoSopra / 2, yAbacoBasso,
         wBassoSotto / 2, yAbacoBasso + hAbacoBasso,
        -wBassoSotto / 2, yAbacoBasso + hAbacoBasso
      );

      // Corpo curvilineo
      let hCollarino = altezzaCapitello * 0.12;
      let yCorpo = yAbacoBasso + hAbacoBasso + spazioStacco;
      let yFineCorpo = max(yCorpo + 16, yInizioFusto - hCollarino);
      let hCorpo = yFineCorpo - yCorpo;

      let wCorpoSopra = max(10, wBassoSotto - larghezzaColonna * 0.06);
      let wCorpoSotto = larghezzaColonna * 0.60;
      let yMeta = yCorpo + hCorpo * 0.5;
      let wMeta = (wCorpoSopra + wCorpoSotto) * 0.45;

      fill(colTempio);
      beginShape();
        vertex(-wCorpoSopra / 2, yCorpo);
        vertex( wCorpoSopra / 2, yCorpo);
        vertex( wMeta / 2, yMeta);
        vertex( wCorpoSotto / 2, yFineCorpo);
        vertex(-wCorpoSotto / 2, yFineCorpo);
        vertex(-wMeta / 2, yMeta);
      endShape(CLOSE);

      // FasceOrizzontali
      noStroke();
      fill(colBg);
      let wFascia = (wCorpoSopra + wCorpoSotto) / 2;
      rect(-wFascia / 2, yCorpo + hCorpo * 0.35, wFascia, spazioStacco);

      // Collarino Fusto
      fill(colTempio);
      let wCollarino = max(8, wFascia - larghezzaColonna * 0.09);
      let yCollarino = yFineCorpo + spazioStacco;
      rect(-wCollarino / 2, yCollarino, wCollarino, hCollarino);
    pop();

    // 3.2 FUSTO COLONNA (6 scanalature)
    push();
      stroke(colTempio);
      let spessoreLineaFusto = max(1.5, larghezzaColonna * 0.01875);
      strokeWeight(spessoreLineaFusto);

      let numeroLinee = 6;
      let larghezzaFasciaLinee = larghezzaColonna / 2;
      let xInizioFusto = -larghezzaFasciaLinee / 2;
      let spazioTraLinee = larghezzaFasciaLinee / (numeroLinee - 1);
      let yInizioLinee = yCollarino + hCollarino + 1;

      for (let j = 0; j < numeroLinee; j++) {
        let xLinea = xInizioFusto + j * spazioTraLinee;
        line(xLinea, yInizioLinee, xLinea, yFineFusto + 3);
      }
    pop();

    // 3.3 PIEDE COLONNA
    push();
      noStroke();
      fill(colTempio);

      let staccoPiede = 3;
      let y0 = yFineFusto;
      let hUtilePiede = max(12, altezzaPiede - staccoPiede * 3);

      let y1 = y0 + hUtilePiede * 0.20 + staccoPiede;
      let h1 = hUtilePiede * 0.2;
      let w1 = larghezzaColonna * 0.60;
      rect(-w1 / 2, y1 - staccoPiede, w1, 6);

      let y2 = y1 + h1 + staccoPiede;
      let h2 = hUtilePiede * 0.34;
      let w2Sopra = w1 * 0.92;
      let w2Sotto = larghezzaCapitello * 0.80;
      quad(
        -w2Sopra / 2, y2,
         w2Sopra / 2, y2,
         w2Sotto / 2, y2 + h2,
        -w2Sotto / 2, y2 + h2
      );

      let y3 = y2 + h2 + staccoPiede;
      let w3 = larghezzaCapitello * 0.84;
      rect(-w3 / 2, y3, w3, hUtilePiede * 0.20);
    pop();
  pop();
}

// 4. DISEGNA BASE (identica alla Macro)
function disegnaBase(xInizioTempio, yInizioBase, larghezzaTempio, spessoreBase, alpha) {
  push();
    noStroke();
    let colTempio = lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.45);
    colTempio.setAlpha(alpha);
    fill(colTempio);
    rect(xInizioTempio, yInizioBase, larghezzaTempio, spessoreBase);
  pop();
}


// 6. TAPPE TESTUALI DIVISE PER SINGOLE FRASI (SENZA TITOLI SOPRA)
function disegnaFrase1Unesco(prog, alpha) {
  let righe = [
    "The UNESCO World Heritage List safeguards",
    "places of outstanding universal value to humanity:",
    "ancient monuments, historic cities, and natural reserves."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}

function disegnaFrase2Unesco(prog, alpha) {
  let righe = [
    "Today it includes " + totaleSiti + " recognized sites worldwide,",
    "divided across cultural, natural, and mixed heritage."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}

function disegnaFrase1Pericolo(prog, alpha) {
  let perc = ((totPericolo / (totaleSiti || 1)) * 100).toFixed(2);
  let righe = [
    "In percentage terms, sites in danger are few:",
    "just " + perc + "% of the entire World Heritage."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}

function disegnaFrase2Pericolo(prog, alpha) {
  let righe = [
    "Yet it is vital to shed light on this number,",
    "because every single unit represents an",
    "irreplaceable part of our history we cannot afford to lose."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}


// 7. TAPPA 3: GRAFICO 1 (SITI TOTALI DIVISI PER CATEGORIA - IN INGLESE)
function disegnaGraficoCategorie(prog, alpha) {
  push();
    let cx = width / 2;
    let yTitolo = height * 0.25;

    noStroke();
    let cCrema = color(coloreTesto);
    cCrema.setAlpha(alpha);
    fill(cCrema);
    textFont(fontFuturaDemi);
    textAlign(CENTER, CENTER);
    textSize(min(36, width * 0.032));
    text(round(totaleSiti * prog) + " SITES WORLDWIDE", cx, yTitolo);

    let categorie = [
      { nome: "CULTURAL SITES", val: totCulturali, col: colCulturali },
      { nome: "NATURAL SITES",  val: totNaturali,  col: colNaturali },
      { nome: "MIXED SITES",    val: totMisti,     col: colMisti }
    ];

    let maxBarW = min(640, width * 0.68);
    let startX = cx - maxBarW / 2;
    let startY = height * 0.39;

    for (let i = 0; i < categorie.length; i++) {
      let yRiga = startY + i * 95;
      let valCorrente = round(categorie[i].val * prog);
      let perc = ((categorie[i].val / (totaleSiti || 1)) * 100).toFixed(1);

      fill(cCrema);
      textFont(fontFuturaDemi);
      textAlign(LEFT, CENTER);
      textSize(14);
      text(categorie[i].nome, startX, yRiga);

      let cCat = color(categorie[i].col);
      cCat.setAlpha(alpha);
      fill(cCat);
      textFont(fontFuturaDemi);
      textAlign(RIGHT, CENTER);
      textSize(18);
      text(valCorrente + "  (" + perc + "%)", startX + maxBarW, yRiga);

      fill(59, 88, 123, alpha * 0.45);
      rect(startX, yRiga + 18, maxBarW, 16, 8);

      let wBarra = map(categorie[i].val, 0, totaleSiti || 1, 0, maxBarW) * prog;
      fill(cCat);
      rect(startX, yRiga + 18, max(wBarra, 10), 16, 8);
    }
  pop();
}


// 8. TAPPA 6: GRAFICO PERICOLO SEMPLICE E D'IMPATTO (IN INGLESE)
function disegnaGraficoPericolo(prog, alpha) {
  push();
    let cx = width / 2;
    let cy = height * 0.50;

    // Raggio del grande cerchio che rappresenta il 100% dei siti (1.273)
    let raggioTotale = min(width * 0.21, height * 0.27) * prog;
    // Raggio del nucleo rosso proporzionale all'area (sqrt(58 / 1273))
    let rapportoArea = sqrt(totPericolo / (totaleSiti || 1));
    let raggioPericolo = raggioTotale * rapportoArea;

    // 1. Grande cerchio esterno (1.273 siti totali)
    fill(59, 88, 123, alpha * 0.22);
    stroke(59, 88, 123, alpha * 0.85);
    strokeWeight(2);
    circle(cx, cy, raggioTotale * 2);

    // 2. Nucleo rosso centrale pulsante (58 siti in pericolo = 4.56%)
    noStroke();
    let pulse = sin(frameCount * 0.08) * 5 * prog;
    fill(255, 21, 0, alpha * 0.25);
    circle(cx, cy, (raggioPericolo + 10) * 2 + pulse);

    fill(255, 21, 0, alpha);
    circle(cx, cy, max(raggioPericolo * 2, 12));

    // 3. Dato chiave in alto, centrato
    let perc = ((totPericolo / (totaleSiti || 1)) * 100).toFixed(2);
    let yTop = cy - raggioTotale - 52;

    fill(255, 21, 0, alpha);
    textAlign(CENTER, CENTER);
    textFont(fontFuturaDemi);
    textSize(min(40, width * 0.038));
    text(round(totPericolo * prog) + " SITES IN DANGER  (" + perc + "%)", cx, yTop);

    // 4. Dato di confronto in basso, centrato
    let cCrema = color(coloreTesto);
    cCrema.setAlpha(alpha * 0.85);
    fill(cCrema);
    textFont(fontFuturaDemi);
    textSize(14);
    text("OUT OF " + totaleSiti + " TOTAL SITES WORLDWIDE", cx, cy + raggioTotale + 44);
  pop();
}


// 9. TAPPA 7: FRASE FINALE + PULSANTE "EXPLORE MORE" (STILE IDENTICO A SKIP INTRO)
function disegnaFinaleScopri(prog, alpha) {
  let righe = [
    "Every region of the world holds different balances and vulnerabilities:",
    "explore the data architecture to discover",
    "where these treasures are concentrated."
  ];

  // Disegna la frase finale leggermente sopra il centro
  disegnaParagrafoCentrato(righe, prog, alpha, height * 0.43);

  // Pulsante "EXPLORE MORE" con la stessa estetica di "SKIP INTRO"
  let alphaBtn = alpha * constrain(map(prog, 0.55, 1.0, 0, 1), 0, 1);
  let bw = 195;
  let bh = 42;
  let bx = width / 2 - bw / 2;
  let by = height * 0.60;

  if (alphaBtn > 120) {
    btnScopri = { x: bx, y: by, w: bw, h: bh, hover: false, attivo: true };
    btnScopri.hover = mouseOverRect(btnScopri);
  }

  disegnaPulsanteStileIntro(bx, by, bw, bh, "EXPLORE MORE  →", alphaBtn, btnScopri.hover);
}


// 10. HELPER TESTO: SPAZIATURA ESATTA TRA PAROLE E CENTRATURA PERFETTA
function disegnaParagrafoCentrato(righe, prog, alphaMax, yCentro) {
  push();
    let cx = width / 2;
    let sizeTesto = min(27, width * 0.024);
    let interlinea = sizeTesto * 1.7;
    let altezzaTotale = (righe.length - 1) * interlinea;
    let yStart = yCentro - altezzaTotale / 2;

    textSize(sizeTesto);
    textFont(fontFuturaBook);
    textAlign(LEFT, CENTER);
    noStroke();

    // Spazio esplicito tra le parole
    let larghezzaSpazio = max(textWidth(' '), sizeTesto * 0.30);

    let parolePerRiga = righe.map(r => r.split(' ').filter(p => p.length > 0));
    let totaleParole = parolePerRiga.reduce((acc, arr) => acc + arr.length, 0);
    let contatoreParola = 0;

    for (let r = 0; r < parolePerRiga.length; r++) {
      let parole = parolePerRiga[r];

      let larghezzaRiga = 0;
      for (let p = 0; p < parole.length; p++) {
        larghezzaRiga += textWidth(parole[p]);
        if (p < parole.length - 1) larghezzaRiga += larghezzaSpazio;
      }

      let cursorX = cx - larghezzaRiga / 2;
      let yRiga = yStart + r * interlinea;

      for (let p = 0; p < parole.length; p++) {
        let parola = parole[p];

        let soglia = (contatoreParola / totaleParole) * 0.72;
        let progParola = constrain(map(prog, soglia, soglia + 0.28, 0, 1), 0, 1);

        let cParola = color(coloreTesto);
        cParola.setAlpha(alphaMax * progParola);
        fill(cParola);

        text(parola, cursorX, yRiga + (1 - progParola) * 10);

        cursorX += textWidth(parola) + larghezzaSpazio;
        contatoreParola++;
      }
    }
  pop();
}


// 11. UI FISSA E STILE CONDIVISO PULSANTI ("SKIP INTRO" E "EXPLORE MORE")
function disegnaPulsanteStileIntro(x, y, w, h, testo, alpha, isHover) {
  push();
    let aNorm = alpha / 255;

    let cBordo = color(isHover ? coloreTesto : coloreTempioChiaro);
    cBordo.setAlpha(alpha);
    stroke(cBordo);
    strokeWeight(1.5);

   let cBgBtn = color(coloreSfondo);
    cBgBtn.setAlpha(210 * aNorm);
    fill(cBgBtn);
    rect(x, y, w, h, h / 2);

    noStroke();
    let cTesto = color(isHover ? coloreTesto : coloreTesto);
    cTesto.setAlpha(alpha);
    fill(cTesto);
    textFont(fontFuturaBook);
    textAlign(CENTER, CENTER);
    textSize(11);
    text(testo, x + w / 2, y + h / 2);
  pop();
}

function disegnaPulsanteSkip() {
  btnSkip.x = width - btnSkip.w - 32;
  btnSkip.y = 26;
  btnSkip.hover = mouseOverRect(btnSkip);

  disegnaPulsanteStileIntro(btnSkip.x, btnSkip.y, btnSkip.w, btnSkip.h, "SKIP INTRO  →", 255, btnSkip.hover);
}

function mouseOverRect(r) {
  return mouseX >= r.x && mouseX <= r.x + r.w && mouseY >= r.y && mouseY <= r.y + r.h;
}


// 12. INTERAZIONI: SCROLL LENTO CON ROTELLINA, TASTIERA E CLICK
function mouseWheel(event) {
  scrollTarget += event.delta * 0.00075;
  scrollTarget = constrain(scrollTarget, 0, 7.0);
  return false;
}

function keyPressed() {
  if (keyCode === DOWN_ARROW) {
    scrollTarget = constrain(scrollTarget + 0.35, 0, 7.0);
  } else if (keyCode === UP_ARROW) {
    scrollTarget = constrain(scrollTarget - 0.35, 0, 7.0);
  }
}

function mousePressed() {
  if (btnSkip.hover) {
    window.location.href = 'macro.html';
    return;
  }

  if (btnScopri.attivo && btnScopri.hover) {
    window.location.href = 'macro.html';
  }
}