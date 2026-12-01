// 1. VARIABILI GLOBALI
let coloreSfondo = "#0B2545";
let coloreTempioChiaro = "#3b587b";
let coloreTesto = "#FDF0D6";

let colCulturali = "#EBBF44";
let colNaturali  = "#B8DD62";
let colMisti     = "#65DAE3";
let colPericolo  = "#ff1500";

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
  fontFuturaBold = await loadFont ('assets/FuturaBold.otf');
  fontFuturaMedium = await loadFont ('assets/FuturaMediumC.otf');
  fontFuturaBook = await loadFont ('assets/FuturaBookC.otf');
  fontFuturaDemi = await loadFont ('assets/FuturaDemiC.otf');
  fontFuturaLight = await loadFont ('assets/FuturaLightC.otf');
  fontUrbanic = await loadFont ('assets/Urbanic.otf');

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


// 5. TAPPA 0: TEMPIO GRANDE SOTTO + "FRAGILE PILLARS" AL CENTRO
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

    // Architettura del tempio senza poligoni sovrapposti
    disegnaArchitetturaTempio(xTempio, yTempio, wTempio, hTempio, alpha);

    // Titolo centrato
    noStroke();
    let cTitolo = color(coloreTesto);
    cTitolo.setAlpha(alpha);
    fill(cTitolo);
    textFont(fontUrbanic);
    textAlign(CENTER, CENTER);
    textSize(min(68, width * 0.068));
    text("FRAGILE PILLARS", width / 2, height / 2);

    // Invito discreto allo scroll
    let cHint = color('#94A3B8');
    cHint.setAlpha(alpha * 0.75);
    fill(cHint);
    textFont(fontFuturaBook);
    textSize(11);
    text("SCROLL  ↓", width / 2, height - 36);
  pop();
}

function disegnaArchitetturaTempio(xInizio, yInizio, larghezza, altezza, alpha) {
  push();
    noStroke();
    // Colore pre-miscelato sullo sfondo per evitare trasparenze sovrapposte
    let cTempio = lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.38);
    cTempio.setAlpha(alpha);

    let hFrontone = altezza * 0.25;
    let spessoreBase = max(14, altezza * 0.03);
    let distFrontoneCol = max(6, altezza * 0.0125);

    // 1. FRONTONE (due falde simmetriche che si incontrano esattamente al centro)
    let xCentro = xInizio + larghezza / 2;
    let halfW = larghezza / 2;
    let angoloRad = radians(12);
    let dy = halfW * tan(angoloRad);
    let spessoreFascia = max(10, hFrontone * 0.125);
    let spessoreVert = spessoreFascia / cos(angoloRad);
    let distFasce = hFrontone * 0.225;

    fill(cTempio);
    for (let f = 0; f < 2; f++) {
      let yApexTop = yInizio + f * distFasce;
      let yApexBot = yApexTop + spessoreVert;
      let yEaveTop = yApexTop + dy;
      let yEaveBot = yApexBot + dy;

      // Falda sinistra (termina esattamente a xCentro)
      quad(
        xInizio, yEaveTop,
        xCentro, yApexTop,
        xCentro, yApexBot,
        xInizio, yEaveBot
      );

      // Falda destra (inizia esattamente a xCentro)
      quad(
        xCentro, yApexTop,
        xInizio + larghezza, yEaveTop,
        xInizio + larghezza, yEaveBot,
        xCentro, yApexBot
      );
    }

    // Architrave orizzontale posizionato subito sotto le falde senza sovrapporsi
    let yArchitraveTop = max(yInizio + hFrontone - spessoreFascia * 0.5, yInizio + distFasce + spessoreVert + dy + 2);
    rect(xInizio + 5, yArchitraveTop, larghezza - 10, spessoreFascia);

    // 2. LE 6 COLONNE
    let yColonne = yArchitraveTop + spessoreFascia + distFrontoneCol;
    let yBase = yInizio + altezza - spessoreBase;
    let hColonne = yBase - yColonne;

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

        noStroke();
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

    // 3. BASE
    noStroke();
    fill(cTempio);
    rect(xInizio, yBase, larghezza, spessoreBase);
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

    let cBordo = color(isHover ? colCulturali : coloreTempioChiaro);
    cBordo.setAlpha(alpha);
    stroke(cBordo);
    strokeWeight(1.5);

    fill(11, 37, 69, 210 * aNorm);
    rect(x, y, w, h, h / 2);

    noStroke();
    let cTesto = color(isHover ? colCulturali : coloreTesto);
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