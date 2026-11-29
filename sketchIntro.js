// ============================================================================
// 1. VARIABILI GLOBALI
// ============================================================================
let coloreSfondo = "#0B2545";
let coloreTempioChiaro = "#3b587b";
let coloreTesto = "#FDF0D6";

let colCulturali = "#EBBF44";
let colNaturali  = "#B8DD62";
let colMisti     = "#65DAE3";
let colPericolo  = "#ff1500";

let fontFutura;
let datiSitoUnesco;

// Contatori reali dal CSV
let totaleSiti = 0;
let totCulturali = 0;
let totNaturali = 0;
let totMisti = 0;
let totPericolo = 0;

// Scroll continuo su 8 tappe (0.0 -> 7.0)
// 0 = Tempio + "COLONNE PORTANTI"
// 1 = Frase 1 (Patrimonio UNESCO)
// 2 = Frase 2 (1273 siti divisi in categorie)
// 3 = Grafico 1 (Distribuzione per categoria)
// 4 = Entra il rosso + Frase 1 Pericolo
// 5 = Frase 2 Pericolo
// 6 = Grafico 2 Pericolo (Cerchi proporzionali d'impatto)
// 7 = Frase finale + Pulsante "SCOPRI DI PIÙ"
let scrollTarget = 0;
let scrollAttuale = 0;

// Pulsanti interattivi
let btnSkip   = { x: 0, y: 0, w: 145, h: 36, hover: false };
let btnScopri = { x: 0, y: 0, w: 230, h: 48, hover: false, attivo: false };


// ============================================================================
// 2. SETUP: CARICA FONT E DATASET
// ============================================================================
async function setup() {
  createCanvas(windowWidth, windowHeight);

  fontFutura = await loadFont('assets/Futura Bold.otf');
  textFont(fontFutura);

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


// ============================================================================
// 3. DRAW: REGIA DELLE 8 TAPPE ALLO SCROLL
// ============================================================================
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
  let s7 = calcolaStatoTappa(7); // Frase finale + "SCOPRI DI PIÙ"

  if (s0.alpha > 1) disegnaHeroTempio(s0.alpha);
  if (s1.alpha > 1) disegnaFrase1Unesco(s1.prog, s1.alpha);
  if (s2.alpha > 1) disegnaFrase2Unesco(s2.prog, s2.alpha);
  if (s3.alpha > 1) disegnaGraficoCategorie(s3.prog, s3.alpha);
  if (s4.alpha > 1) disegnaFrase1Pericolo(s4.prog, s4.alpha);
  if (s5.alpha > 1) disegnaFrase2Pericolo(s5.prog, s5.alpha);
  if (s6.alpha > 1) disegnaGraficoPericolo(s6.prog, s6.alpha);
  if (s7.alpha > 1) disegnaFinaleScopri(s7.prog, s7.alpha);

  // Indicatori fissi (barra laterale + tasto Salta Intro)
  disegnaBarraProgresso();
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


// ============================================================================
// 4. SFONDO PULITO CON INGRESSO PROGRESSIVO DEL ROSSO
// ============================================================================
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


// ============================================================================
// 5. TAPPA 0: TEMPIO GRANDE SOTTO + SOLO "COLONNE PORTANTI" AL CENTRO
// ============================================================================
function disegnaHeroTempio(alpha) {
  push();
    let scala = map(scrollAttuale, 0, 0.5, 1.0, 1.05, true);
    translate(width / 2, height / 2);
    scale(scala);
    translate(-width / 2, -height / 2);

    let rapporto = 1300 / 800;
    let wTempio = min(width * 0.86, (height * 0.86) * rapporto);
    let hTempio = wTempio / rapporto;
    let xTempio = (width - wTempio) / 2;
    let yTempio = (height - hTempio) / 2;

    // Architettura del tempio sullo sfondo
    disegnaArchitetturaTempio(xTempio, yTempio, wTempio, hTempio, alpha * 0.38);

    // Solo la scritta "COLONNE PORTANTI" centrata, senza ellisse
    noStroke();
    let cTitolo = color(coloreTesto);
    cTitolo.setAlpha(alpha);
    fill(cTitolo);
    textAlign(CENTER, CENTER);
    textSize(min(68, width * 0.068));
    text("COLONNE PORTANTI", width / 2, height / 2);

    // Invito discreto allo scroll
    let cHint = color('#94A3B8');
    cHint.setAlpha(alpha * 0.75);
    fill(cHint);
    textSize(11);
    text("SCORRI PER INIZIARE  ↓", width / 2, height - 36);
  pop();
}

function disegnaArchitetturaTempio(xInizio, yInizio, larghezza, altezza, alpha) {
  push();
    noStroke();
    let cTempio = color(coloreTempioChiaro);
    cTempio.setAlpha(alpha);
    let cBg = color(coloreSfondo);
    cBg.setAlpha(alpha);

    let hFrontone = altezza * 0.25;
    let spessoreBase = max(14, altezza * 0.03);
    let distFrontoneCol = max(6, altezza * 0.0125);
    let hColonne = altezza - hFrontone - spessoreBase - distFrontoneCol;
    let yColonne = yInizio + hFrontone + distFrontoneCol;
    let yBase = yColonne + hColonne;

    // 1. Frontone
    fill(cTempio);
    let xCentro = xInizio + larghezza / 2;
    let angoloRad = radians(12);
    let spessoreFascia = max(10, hFrontone * 0.125);
    let distFasce = hFrontone * 0.225;
    let braccio = (larghezza / 2) / cos(angoloRad);

    for (let f = 0; f < 2; f++) {
      let yp = yInizio + f * distFasce;
      push(); translate(xCentro, yp); rotate(-angoloRad); rect(-braccio, 0, braccio, spessoreFascia); pop();
      push(); translate(xCentro, yp); rotate(angoloRad);  rect(0, 0, braccio, spessoreFascia); pop();
    }
    fill(cBg);
    rect(xInizio, yInizio + distFasce + hFrontone * 0.60, larghezza, hFrontone);

    fill(cTempio);
    push();
      rectMode(CENTER);
      translate(xCentro, yInizio + hFrontone);
      rect(0, 0, larghezza - 10, spessoreFascia);
    pop();

    // 2. Le 6 Colonne
    let numCol = 6;
    let wCol = larghezza * (160 / 1300);
    let margine = larghezza * (20 / 1300);
    let spazioDisp = max(0, (larghezza - 2 * margine) - numCol * wCol);
    let distCol = spazioDisp / (numCol - 1);

    for (let i = 0; i < numCol; i++) {
      let xColCentro = (xInizio + margine) + i * (wCol + distCol) + wCol / 2;
      push();
        translate(xColCentro, yColonne);
        let hCap = hColonne * 0.105;
        let hPiede = hColonne * 0.063;
        let wCap = wCol * 1.1;
        let yInizioFusto = hCap + 8;
        let yFineFusto = hColonne - max(4, hColonne * 0.02) - hPiede;

        fill(cTempio);
        rect(-wCap * 0.45, 4, wCap * 0.90, hCap * 0.24);
        rect(-wCap * 0.48, 4 + hCap * 0.30, wCap * 0.96, hCap * 0.24);
        rect(-wCol * 0.32, 4 + hCap * 0.60, wCol * 0.64, hCap * 0.32);

        stroke(cTempio);
        strokeWeight(max(1.5, wCol * 0.018));
        let wLinee = wCol / 2;
        for (let j = 0; j < 6; j++) {
          let xl = -wLinee / 2 + j * (wLinee / 5);
          line(xl, yInizioFusto, xl, yFineFusto);
        }

        noStroke();
        fill(cTempio);
        rect(-wCol * 0.30, yFineFusto + 3, wCol * 0.60, hPiede * 0.35);
        rect(-wCap * 0.42, yFineFusto + 3 + hPiede * 0.45, wCap * 0.84, hPiede * 0.45);
      pop();
    }

    // 3. Base
    noStroke();
    fill(cTempio);
    rect(xInizio, yBase, larghezza, spessoreBase);
  pop();
}


// ============================================================================
// 6. TAPPE TESTUALI DIVISE PER SINGOLE FRASI (SENZA TITOLI SOPRA)
// ============================================================================
function disegnaFrase1Unesco(prog, alpha) {
  let righe = [
    "La Lista del Patrimonio Mondiale UNESCO custodisce",
    "i luoghi di eccezionale valore universale per l'umanità:",
    "monumenti millenari, città storiche e riserve naturali."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}

function disegnaFrase2Unesco(prog, alpha) {
  let righe = [
    "Oggi conta " + totaleSiti + " siti riconosciuti in tutto il mondo,",
    "divisi tra patrimonio culturale, naturale e misto."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}

function disegnaFrase1Pericolo(prog, alpha) {
  let perc = ((totPericolo / (totaleSiti || 1)) * 100).toFixed(2);
  let righe = [
    "In termini percentuali i siti in pericolo sono pochi:",
    "appena il " + perc + "% dell'intero patrimonio mondiale."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}

function disegnaFrase2Pericolo(prog, alpha) {
  let righe = [
    "Eppure è fondamentale portare luce su questo numero,",
    "perché ogni singola unità rappresenta una parte",
    "inestimabile della nostra storia che non possiamo perdere."
  ];
  disegnaParagrafoCentrato(righe, prog, alpha, height / 2);
}


// ============================================================================
// 7. TAPPA 3: GRAFICO 1 (SITI TOTALI DIVISI PER CATEGORIA)
// ============================================================================
function disegnaGraficoCategorie(prog, alpha) {
  push();
    let cx = width / 2;
    let yTitolo = height * 0.25;

    noStroke();
    let cCrema = color(coloreTesto);
    cCrema.setAlpha(alpha);
    fill(cCrema);
    textAlign(CENTER, CENTER);
    textSize(min(36, width * 0.032));
    text(round(totaleSiti * prog) + " SITI NEL MONDO", cx, yTitolo);

    let categorie = [
      { nome: "SITI CULTURALI", val: totCulturali, col: colCulturali },
      { nome: "SITI NATURALI",  val: totNaturali,  col: colNaturali },
      { nome: "SITI MISTI",     val: totMisti,     col: colMisti }
    ];

    let maxBarW = min(640, width * 0.68);
    let startX = cx - maxBarW / 2;
    let startY = height * 0.39;

    for (let i = 0; i < categorie.length; i++) {
      let yRiga = startY + i * 95;
      let valCorrente = round(categorie[i].val * prog);
      let perc = ((categorie[i].val / (totaleSiti || 1)) * 100).toFixed(1);

      fill(cCrema);
      textAlign(LEFT, CENTER);
      textSize(14);
      text(categorie[i].nome, startX, yRiga);

      let cCat = color(categorie[i].col);
      cCat.setAlpha(alpha);
      fill(cCat);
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


// ============================================================================
// 8. TAPPA 6: GRAFICO PERICOLO SEMPLICE E D'IMPATTO (CERCHI PROPORZIONALI)
// ============================================================================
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
    textSize(min(40, width * 0.038));
    text(round(totPericolo * prog) + " SITI IN PERICOLO  (" + perc + "%)", cx, yTop);

    // 4. Dato di confronto in basso, centrato
    let cCrema = color(coloreTesto);
    cCrema.setAlpha(alpha * 0.85);
    fill(cCrema);
    textSize(14);
    text("SU " + totaleSiti + " SITI TOTALI NEL MONDO", cx, cy + raggioTotale + 44);
  pop();
}


// ============================================================================
// 9. TAPPA 7: FRASE FINALE + PULSANTE "SCOPRI DI PIÙ" CENTRATO
// ============================================================================
function disegnaFinaleScopri(prog, alpha) {
  let righe = [
    "Ogni regione del mondo custodisce equilibri e fragilità diverse:",
    "esplora l'architettura dei dati per scoprire",
    "dove si concentrano questi tesori."
  ];

  // Disegna la frase finale leggermente sopra il centro
  disegnaParagrafoCentrato(righe, prog, alpha, height * 0.43);

  // Pulsante "SCOPRI DI PIÙ" centrato sotto la frase
  push();
    let alphaBtn = alpha * constrain(map(prog, 0.55, 1.0, 0, 1), 0, 1);
    let bw = 240;
    let bh = 50;
    let bx = width / 2 - bw / 2;
    let by = height * 0.60;

    if (alphaBtn > 120) {
      btnScopri = { x: bx, y: by, w: bw, h: bh, hover: false, attivo: true };
      btnScopri.hover = mouseOverRect(btnScopri);
    }

    noStroke();
    let cBtn = color(btnScopri.hover ? '#f5ce5b' : colCulturali);
    cBtn.setAlpha(alphaBtn);
    fill(cBtn);
    rect(bx, by, bw, bh, bh / 2);

    let cTxt = color(coloreSfondo);
    cTxt.setAlpha(alphaBtn);
    fill(cTxt);
    textAlign(CENTER, CENTER);
    textSize(13);
    text("SCOPRI DI PIÙ  →", width / 2, by + bh / 2);
  pop();
}


// ============================================================================
// 10. HELPER TESTO: SPAZIATURA ESATTA TRA PAROLE E CENTRATURA PERFETTA
// ============================================================================
function disegnaParagrafoCentrato(righe, prog, alphaMax, yCentro) {
  push();
    let cx = width / 2;
    let sizeTesto = min(27, width * 0.024);
    let interlinea = sizeTesto * 1.7;
    let altezzaTotale = (righe.length - 1) * interlinea;
    let yStart = yCentro - altezzaTotale / 2;

    textSize(sizeTesto);
    textAlign(LEFT, CENTER);
    noStroke();

    // >>> Calcola uno spazio esplicito tra le parole per evitare che risultino attaccate
    let larghezzaSpazio = max(textWidth(' '), sizeTesto * 0.30);

    let parolePerRiga = righe.map(r => r.split(' ').filter(p => p.length > 0));
    let totaleParole = parolePerRiga.reduce((acc, arr) => acc + arr.length, 0);
    let contatoreParola = 0;

    for (let r = 0; r < parolePerRiga.length; r++) {
      let parole = parolePerRiga[r];

      // Somma la larghezza reale di ogni parola + gli spazi inter-parola
      let larghezzaRiga = 0;
      for (let p = 0; p < parole.length; p++) {
        larghezzaRiga += textWidth(parole[p]);
        if (p < parole.length - 1) larghezzaRiga += larghezzaSpazio;
      }

      // Parte esattamente a metà larghezza a sinistra del centro dello schermo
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


// ============================================================================
// 11. UI FISSA (BARRA AVANZAMENTO E SALTA INTRO)
// ============================================================================
function disegnaBarraProgresso() {
  push();
    let xBar = 34;
    let yTop = height * 0.34;
    let yBot = height * 0.66;

    stroke(59, 88, 123, 120);
    strokeWeight(2);
    line(xBar, yTop, xBar, yBot);

    noStroke();
    for (let i = 0; i <= 7; i++) {
      let ty = map(i, 0, 7, yTop, yBot);
      fill(59, 88, 123, 180);
      circle(xBar, ty, 4);
    }

    let yCur = map(scrollAttuale, 0, 7, yTop, yBot);
    let colCur = scrollAttuale > 3.6 ? colPericolo : colCulturali;
    fill(colCur);
    circle(xBar, yCur, 9);
  pop();
}

function disegnaPulsanteSkip() {
  btnSkip.x = width - btnSkip.w - 32;
  btnSkip.y = 26;
  btnSkip.hover = mouseOverRect(btnSkip);

  push();
    stroke(btnSkip.hover ? colCulturali : coloreTempioChiaro);
    strokeWeight(1.5);
    fill(11, 37, 69, 210);
    rect(btnSkip.x, btnSkip.y, btnSkip.w, btnSkip.h, 18);

    noStroke();
    fill(btnSkip.hover ? colCulturali : coloreTesto);
    textAlign(CENTER, CENTER);
    textSize(11);
    text("SALTA INTRO  →", btnSkip.x + btnSkip.w / 2, btnSkip.y + btnSkip.h / 2);
  pop();
}

function mouseOverRect(r) {
  return mouseX >= r.x && mouseX <= r.x + r.w && mouseY >= r.y && mouseY <= r.y + r.h;
}


// ============================================================================
// 12. INTERAZIONI: SCROLL LENTO CON ROTELLINA, TASTIERA E CLICK
// ============================================================================
function mouseWheel(event) {
  // Velocità ridotta per far comparire il testo più lentamente e dare tempo di leggere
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