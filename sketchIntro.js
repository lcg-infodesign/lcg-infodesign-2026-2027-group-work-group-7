// 1. VARIABILI GLOBALI (collegate a STILE di style.js)
let coloreSfondo       = STILE.colori.sfondo;
let coloreTempioChiaro = STILE.colori.tempio;
let coloreTesto        = STILE.colori.testo;

let colCulturali = STILE.colori.culturale;
let colNaturali  = STILE.colori.naturale;
let colMisti     = STILE.colori.misto;
let colPericolo  = STILE.colori.pericolo;

let datiSitoUnesco;

// Contatori reali dal CSV
let totaleSiti   = 0;
let totCulturali = 0;
let totNaturali  = 0;
let totMisti     = 0;
let totPericolo  = 0;

// Scroll continuo (0.0 -> tappe.length - 1)
let scrollTarget  = 0;
let scrollAttuale = 0;

// Pulsanti interattivi
let btnSkip   = { x: 0, y: 0, w: 145, h: 36, hover: false };
let btnScopri = { x: 0, y: 0, w: 195, h: 42, hover: false, attivo: false };

// Definizione delle 5 tappe dell'introduzione (gestite dal ciclo for in draw)
const tappe = [
  {
    tipo: 'hero'
  },
  {
    tipo: 'soloTesto',
    righe: () => [
      "The UNESCO World Heritage List safeguards",
      "places of outstanding universal value to humanity:",
      "ancient monuments, historic cities, and natural reserves."
    ]
  },
  {
    tipo: 'grafCategorie',
    righe: () => [
      "Today it includes " + totaleSiti + " recognized sites worldwide,",
      "divided across cultural, natural, and mixed heritage."
    ]
  },
  {
    tipo: 'colonnaPericolo',
    righe: () => {
      let perc = ((totPericolo / (totaleSiti || 1)) * 100).toFixed(2);
      return [
        "In percentage terms, sites in danger",
        "are few: just " + perc + "% of the",
        "entire World Heritage."
      ];
    }
  },
  {
    tipo: 'finaleBottone',
    righe: () => [
      "Yet it is vital to shed light on this number,",
      "because every single unit represents an",
      "irreplaceable part of our history we cannot afford to lose."
    ]
  }
];


// 2. SETUP: CARICA FONT DA STYLE.JS E DATASET
async function setup() {
  createCanvas(windowWidth, windowHeight);

  await caricaFontStile();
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


// 3. DRAW: REGIA DELLE TAPPE TRAMITE CICLO FOR
function draw() {
  background(coloreSfondo);

  // Inseguimento morbido dello scroll
  scrollAttuale = lerp(scrollAttuale, scrollTarget, 0.065);

  btnScopri.attivo = false;
  btnScopri.hover  = false;

  // Bagliore rosso tenue che entra nella tappa del pericolo (tappa 3) e resta fino alla fine
  let intensitaRosso = constrain(map(scrollAttuale, 2.45, 3.15, 0, 1), 0, 1);
  disegnaAtmosfera(intensitaRosso);

  // Ciclo unico su tutte le tappe
  for (let i = 0; i < tappe.length; i++) {
    let stato = calcolaStatoTappa(i, tappe.length);
    if (stato.alpha <= 1) continue;

    let tappa = tappe[i];
    if (tappa.tipo === 'hero') {
      disegnaHeroTempio(stato.alpha);
    } else if (tappa.tipo === 'soloTesto') {
      disegnaParagrafoCentrato(tappa.righe(), stato.prog, stato.alpha, height / 2);
    } else if (tappa.tipo === 'grafCategorie') {
      disegnaTappaCategorie(tappa.righe(), stato.prog, stato.alpha);
    } else if (tappa.tipo === 'colonnaPericolo') {
      disegnaTappaPericolo(tappa.righe(), stato.prog, stato.alpha);
    } else if (tappa.tipo === 'finaleBottone') {
      disegnaFinaleScopri(tappa.righe(), stato.prog, stato.alpha);
    }
  }

  // Pulsante fisso Skip Intro in alto a destra
  disegnaPulsanteSkip();

  cursor((btnSkip.hover || (btnScopri.attivo && btnScopri.hover)) ? HAND : ARROW);
}

// Calcola opacità (entrata/uscita) e avanzamento interno della singola tappa
function calcolaStatoTappa(indice, totaleTappe) {
  let halfSpan = 0.48;
  let local = map(scrollAttuale, indice - halfSpan, indice + halfSpan, 0, 1);

  if (local <= 0 || local >= 1) {
    return { alpha: 0, prog: 0 };
  }

  let alphaIn  = (indice === 0) ? 255 : map(local, 0.0, 0.14, 0, 255, true);
  let alphaOut = (indice === totaleTappe - 1) ? 255 : map(local, 0.84, 1.0, 255, 0, true);
  let alpha    = min(alphaIn, alphaOut);

  let prog = constrain(map(local, 0.06, 0.52, 0, 1), 0, 1);

  return { alpha: alpha, prog: prog };
}

// Dimensione condivisa per i grandi numeri chiave in Urbanic (1273 e 58)
function getSizeNumeroGrande() {
  return constrain(width * 0.068, 58, 92);
}


// 4. SFONDO CON BAGLIORE ROSSO PROGRESSIVO
function disegnaAtmosfera(intensitaRosso) {
  if (intensitaRosso <= 0.01) return;

  push();
    noStroke();
    let raggioMax = max(width, height) * 0.85;
    for (let k = 6; k >= 1; k--) {
      let frac = k / 6;
      fill(255, 21, 0, intensitaRosso * 14 * (1 - frac * 0.55));
      circle(width / 2, height / 2, raggioMax * frac);
    }
  pop();
}


// 5. TAPPA 0: TEMPIO (DA STYLE.JS) + TITOLO "FRAGILE PILLARS"
function disegnaHeroTempio(alpha) {
  push();
    let scala = map(scrollAttuale, 0, 0.5, 1.0, 1.05, true);
    translate(width / 2, height / 2);
    scale(scala);
    translate(-width / 2, -height / 2);

    let margineMinimo = 20;
    let rapporto = 1300 / 800;
    let dispW = max(240, width - margineMinimo * 2);
    let dispH = max(200, height - margineMinimo * 2);

    let larghezzaTempio = min(1000, dispW, dispH * rapporto);
    let altezzaTempio   = larghezzaTempio / rapporto;
    let xInizioTempio   = (width - larghezzaTempio) / 2;
    let yInizioTempio   = (height - altezzaTempio) / 2;

    let colTempio = lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.45);
    stileTempio(xInizioTempio, yInizioTempio, larghezzaTempio, {
      colore: colTempio,
      alpha: alpha
    });

    // Titolo grande originale
    noStroke();
    fill(stileColore('testo', alpha));
    stileFont('urbanic', min(500, width * 0.2));
    textAlign(CENTER, CENTER);
    text("FRAGILE PILLARS", width / 2, height / 1.72);

    // Invito discreto allo scroll
    fill(stileColore('suggerimento', alpha * 0.75));
    stileFont('book', 'piccolo');
    text("SCROLL  ↓", width / 2, height - 36);
  pop();
}


// 6. TAPPA 2: TOTALE IN URBANIC + SOTTOTITOLO GRANDE + STACKED BAR + FRASE SOTTO
function disegnaTappaCategorie(righe, prog, alpha) {
  let aNorm = alpha / 255;
  let cx = width / 2;
  let sizeNum = getSizeNumeroGrande();
  let sizeSub = constrain(width * 0.017, 19, 24);

  let barW = min(760, width * 0.72);
  let barX = cx - barW / 2;
  let barH = 26;

  // Centratura verticale con ampio respiro tra gli elementi
  let blockH  = sizeNum + 12 + sizeSub + 32 + barH + 18 + 38 + 76 + 44;
  let yNum    = (height - blockH) / 2;
  let ySub    = yNum + sizeNum + 12;
  let barY    = ySub + sizeSub + 32;
  let yLabels = barY + barH + 18;
  let yFrase  = yLabels + 38 + 76;

  push();
    noStroke();

    // 1. Numero totale grande in Urbanic sopra la barra
    fill(stileColore('testo', alpha));
    stileFont('urbanic', sizeNum);
    textAlign(CENTER, TOP);
    text(round(totaleSiti * prog), cx, yNum);

    // Sottotitolo "TOTAL WORLD HERITAGE SITES" grande
    fill(stileColore('sopratitolo', alpha));
    stileFont('demi', sizeSub);
    text("TOTAL WORLD HERITAGE SITES", cx, ySub);

    // 2. Stacked bar centrale
    let categorie = [
      { nome: "Cultural", val: totCulturali, col: colCulturali },
      { nome: "Natural",  val: totNaturali,  col: colNaturali },
      { nome: "Mixed",    val: totMisti,     col: colMisti }
    ];

    let gapSegmenti = 3;
    let larghezzaUtile = barW - gapSegmenti * (categorie.length - 1);

    // Binario di sfondo (100% dell'insieme)
    fill(stileColore('tempio', 70 * aNorm));
    rect(barX, barY, barW, barH, 6);

    let cursorX = barX;
    for (let i = 0; i < categorie.length; i++) {
      let quota = categorie[i].val / (totaleSiti || 1);
      let wSeg = max(larghezzaUtile * quota * prog, 4);

      let cSeg = color(categorie[i].col);
      cSeg.setAlpha(alpha);
      fill(cSeg);

      let tl = (i === 0) ? 6 : 1;
      let bl = (i === 0) ? 6 : 1;
      let tr = (i === categorie.length - 1) ? 6 : 1;
      let br = (i === categorie.length - 1) ? 6 : 1;
      rect(cursorX, barY, wSeg, barH, tl, tr, br, bl);

      // 3. Sotto ogni colore: tacca verticale + categoria, numero e percentuale
      let valCorrente = round(categorie[i].val * prog);
      let perc = ((categorie[i].val / (totaleSiti || 1)) * 100).toFixed(1);

      stroke(cSeg);
      strokeWeight(1.2);
      line(cursorX + 1, barY + barH + 4, cursorX + 1, yLabels - 4);

      noStroke();
      textAlign(LEFT, TOP);

      fill(cSeg);
      stileFont('demi', 'corpo');
      text(categorie[i].nome, cursorX, yLabels);

      fill(stileColore('etichetta', alpha));
      stileFont('book', 'legenda');
      text(valCorrente + " (" + perc + "%)", cursorX, yLabels + 19);

      cursorX += wSeg + gapSegmenti;
    }
  pop();

  // 4. Sotto tutto: frase centrata su due righe
  disegnaParagrafoCentrato(righe, prog, alpha, yFrase);
}


// 7. TAPPA 3: COMPOSIZIONE CENTRATA + STACKED BAR NEL FUSTO (DA STYLE.JS)
function disegnaTappaPericolo(righe, prog, alpha) {
  let yCentro = height / 2;

  let colH = min(400, height * 0.58);
  let colW = colH * 0.34;
  let metriche = stileMetricheColonna(colW, colH);

  let percNum = (totPericolo / (totaleSiti || 1)) * 100;
  let percStr = percNum.toFixed(2);
  let safePercStr = (100 - percNum).toFixed(2);
  let safeCount = totaleSiti - totPericolo;

  let sizeNum      = getSizeNumeroGrande();
  let sizeLabelTop = constrain(width * 0.0135, 16, 19);
  let sizeSubTop   = constrain(width * 0.0115, 14, 16);
  let sizeLabelBot = constrain(width * 0.0135, 16, 19);
  let sizeTesto    = constrain(width * 0.020, 18, 24);

  // Calcolo dinamico delle larghezze per centrare l'intera composizione nella pagina
  let labelTopStr = safePercStr + "% NOT IN DANGER";
  let labelBotStr = "SITES IN DANGER (" + percStr + "%)";

  push();
    stileFont('demi', sizeLabelTop);
    let wLeftLabels = max(textWidth(labelTopStr), textWidth(labelBotStr));

    stileFont('book', sizeTesto);
    let wRightText = 0;
    for (let r = 0; r < righe.length; r++) {
      wRightText = max(wRightText, textWidth(righe[r]));
    }
  pop();

  let gapLabelLine = 12;
  let wLine        = 34;
  let gapLineFusto = 14;
  let gapColText   = max(46, width * 0.036);

  let leftSpan  = wLeftLabels + gapLabelLine + wLine + gapLineFusto + metriche.larghezzaFusto / 2;
  let rightSpan = gapColText + wRightText;
  let totalSpan = leftSpan + rightSpan;

  let startX       = (width - totalSpan) / 2;
  let xColCentro   = startX + leftSpan;
  let xTestoDestra = xColCentro + gapColText;

  let yColTop      = yCentro - colH / 2;
  let yTopFusto    = yColTop + metriche.yTopFusto;
  let yBotFusto    = yColTop + metriche.yBotFusto;
  let altezzaFusto = metriche.altezzaFusto;
  let xInizioFusto = xColCentro - metriche.larghezzaFusto / 2;

  // Altezza rossa calcolata esclusivamente sull'altezza del fusto
  let altezzaRossa = altezzaFusto * (totPericolo / (totaleSiti || 1)) * prog;

  let colBaseColonna = lerpColor(color(coloreSfondo), color(coloreTempioChiaro), 0.65);

  let colRiempimentoNeutro = color(coloreTempioChiaro);
  colRiempimentoNeutro.setAlpha(alpha * 0.38);

  let colRiempimentoRosso = color(colPericolo);
  colRiempimentoRosso.setAlpha(alpha);

  // Disegna la colonna condivisa con la stacked bar riempita all'interno del fusto
  push();
    translate(xColCentro, yColTop);
    stileColonna(colW, colH, {
      colore: colBaseColonna,
      alpha: alpha,
      fustoFill: {
        altezzaRossa: altezzaRossa,
        coloreLeggero: colRiempimentoNeutro,
        coloreRosso: colRiempimentoRosso
      }
    });
  pop();

  // Linee semplici (senza punta) e testi alla SINISTRA del fusto
  let xLineRight  = xInizioFusto - gapLineFusto;
  let xLineLeft   = xLineRight - wLine;
  let xLabelRight = xLineLeft - gapLabelLine;

  push();
    // Linea superiore (parte non in pericolo del fusto)
    let yRefTop = yTopFusto + altezzaFusto * 0.36;
    stroke(stileColore('tempio', alpha * 0.95));
    strokeWeight(1.5);
    line(xLineLeft, yRefTop, xLineRight, yRefTop);

    noStroke();
    textAlign(RIGHT, CENTER);
    fill(stileColore('sopratitolo', alpha));
    stileFont('demi', sizeLabelTop);
    text(labelTopStr, xLabelRight, yRefTop - 10);

    fill(stileColore('secondario', alpha));
    stileFont('book', sizeSubTop);
    text(safeCount + " sites out of " + totaleSiti, xLabelRight, yRefTop + 11);

    // Linea inferiore (parte rossa del fusto = 58 siti in pericolo)
    let yRefBot = yBotFusto - max(altezzaRossa * 0.5, 5);
    stroke(stileColore('pericoloLeggibile', alpha));
    strokeWeight(1.5);
    line(xLineLeft, yRefBot, xLineRight, yRefBot);

    noStroke();
    textAlign(RIGHT, BOTTOM);
    fill(stileColore('pericoloLeggibile', alpha));
    stileFont('urbanic', sizeNum);
    text(round(totPericolo * prog), xLabelRight, yRefBot - 2);

    textAlign(RIGHT, TOP);
    fill(stileColore('pericoloLeggibile', alpha));
    stileFont('demi', sizeLabelBot);
    text(labelBotStr, xLabelRight, yRefBot + 5);
  pop();

  // Testo a DESTRA su 3 righe con allineamento a sinistra
  disegnaParagrafoSinistra(righe, prog, alpha, xTestoDestra, yCentro);
}


// 8. TAPPA 4 (FINALE): FRASE + PULSANTE "EXPLORE MORE" IMMEDIATO
function disegnaFinaleScopri(righe, prog, alpha) {
  disegnaParagrafoCentrato(righe, prog, alpha, height * 0.43);

  let bw = 195;
  let bh = 42;
  let bx = width / 2 - bw / 2;
  let by = height * 0.60;

  if (alpha > 120) {
    btnScopri = { x: bx, y: by, w: bw, h: bh, hover: false, attivo: true };
    btnScopri.hover = stileMouseSopra(btnScopri);
  }

  stilePulsante(bx, by, bw, bh, "EXPLORE MORE  →", btnScopri.hover, alpha);
}


// 9. HELPER TESTO: PARAGRAFO CENTRATO E PARAGRAFO ALLINEATO A SINISTRA
function disegnaParagrafoCentrato(righe, prog, alphaMax, yCentro) {
  disegnaParagrafo(righe, prog, alphaMax, width / 2, yCentro, 'center');
}

function disegnaParagrafoSinistra(righe, prog, alphaMax, xSinistra, yCentro) {
  disegnaParagrafo(righe, prog, alphaMax, xSinistra, yCentro, 'left');
}

function disegnaParagrafo(righe, prog, alphaMax, xAnchor, yCentro, allineamento) {
  push();
    let sizeTesto = allineamento === 'left'
      ? constrain(width * 0.020, 18, 24)
      : min(26, width * 0.023);
    let interlinea = sizeTesto * 1.65;
    let altezzaTotale = (righe.length - 1) * interlinea;
    let yStart = yCentro - altezzaTotale / 2;

    stileFont('book', sizeTesto);
    textAlign(LEFT, CENTER);
    noStroke();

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

      let cursorX = (allineamento === 'center') ? (xAnchor - larghezzaRiga / 2) : xAnchor;
      let yRiga = yStart + r * interlinea;

      for (let p = 0; p < parole.length; p++) {
        let parola = parole[p];

        let soglia = (contatoreParola / totaleParole) * 0.72;
        let progParola = constrain(map(prog, soglia, soglia + 0.28, 0, 1), 0, 1);

        fill(stileColore('testo', alphaMax * progParola));
        text(parola, cursorX, yRiga + (1 - progParola) * 10);

        cursorX += textWidth(parola) + larghezzaSpazio;
        contatoreParola++;
      }
    }
  pop();
}


// 10. PULSANTE FISSO "SKIP INTRO" (USA stilePulsante DI style.js)
function disegnaPulsanteSkip() {
  btnSkip.x = width - btnSkip.w - 32;
  btnSkip.y = 26;
  btnSkip.hover = stileMouseSopra(btnSkip);

  stilePulsante(btnSkip.x, btnSkip.y, btnSkip.w, btnSkip.h, "SKIP INTRO  →", btnSkip.hover, 255);
}


// 11. INTERAZIONI: SCROLL CON ROTELLINA, TASTIERA E CLICK
function mouseWheel(event) {
  scrollTarget += event.delta * 0.00075;
  scrollTarget = constrain(scrollTarget, 0, tappe.length - 1);
  return false;
}

function keyPressed() {
  if (keyCode === DOWN_ARROW) {
    scrollTarget = constrain(scrollTarget + 0.35, 0, tappe.length - 1);
  } else if (keyCode === UP_ARROW) {
    scrollTarget = constrain(scrollTarget - 0.35, 0, tappe.length - 1);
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