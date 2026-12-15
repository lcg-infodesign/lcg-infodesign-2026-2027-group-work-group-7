// VARIABILI GLOBALI UTILI
  // Tempio
    // Coordinate di partenza 
      let marginiVerticali;
      let marginiOrizzontali;
      let xInizioTempio;
      let yInizioTempio;

      let larghezzaTempio;
      let altezzaTempio;
      let larghezzaMaxTempio = 1000; // dimensione massima su schermi grandi
      let altezzaMaxTempio = 720;

    // Colori palette Tempio
      let coloreSfondo = STILE.colori.sfondo;
      let coloreTempioChiaro = STILE.colori.tempio;
      let coloreTempioScuro = STILE.colori.sfondo;
      let coloreTesto = STILE.colori.testo;
    
    //Variabili dati
      let fontFuturaBold;
      let fontFuturaMedium;
      let fontFuturaDemi;
      let fontFuturaBook;
      let fontFuturaLight;
      let fontUrbanic;
      let datiSitoUnesco;
    
    // Timeline in basso
      let anniDisponibili = [];
      let annoMinimo = 1978;
      let annoMassimo = 2026;
      let annoSelezionato = 2026;
      let scrollTimeline = 0; // posizione continua per scorrere i numeri degli anni
      let trascinandoTimeline = false;
      let ultimoMouseXTimeline = 0;
      let righeDataset = [];
      let timelineBounds = null;

    // variabili per interazione colonne
      let areaHover = -1;
      let tooltipInfo = null;

    let datiMacro = [
        { code: 'EUR', label: 'EUROPE',           culturali: 0, naturali: 0, misti: 0, culturaliPericolo: 0, naturaliPericolo: 0, mistiPericolo: 0 },
        { code: 'AMR', label: 'AMERICAS',         culturali: 0, naturali: 0, misti: 0, culturaliPericolo: 0, naturaliPericolo: 0, mistiPericolo: 0 },
        { code: 'APA', label: 'ASIA AND PACIFIC', culturali: 0, naturali: 0, misti: 0, culturaliPericolo: 0, naturaliPericolo: 0, mistiPericolo: 0 },
        { code: 'AFR', label: 'AFRICA',           culturali: 0, naturali: 0, misti: 0, culturaliPericolo: 0, naturaliPericolo: 0, mistiPericolo: 0 },
        { code: 'ARB', label: 'ARAB STATES',      culturali: 0, naturali: 0, misti: 0, culturaliPericolo: 0, naturaliPericolo: 0, mistiPericolo: 0 },
      ];

function calcolaAltezzaDisponibile() {
  let altezzaBarraNav = document.querySelector('nav, header')?.offsetHeight || 0;
  return max(200, windowHeight - altezzaBarraNav);
}

// AGGIORNAMENTO SPAZI
function aggiornaCentraggioTempio() {
  let margineMinimo = 20;
  // Adatta il tempio allo spazio disponibile mantenendo le proporzioni (~1300:800)
  let rapporto = 1300 / 800;
  let hDisponibile = calcolaAltezzaDisponibile();
  let dispW = max(240, windowWidth - margineMinimo * 2);
  let dispH = max(200, hDisponibile - margineMinimo * 2);

  larghezzaTempio = min(larghezzaMaxTempio, dispW, dispH * rapporto);
  altezzaTempio = larghezzaTempio / rapporto;

  // Lascia respiro a sinistra per la scala graduale e i numeri
  let spazioSinistraDesiderato = min(110, max(0, (windowWidth - larghezzaTempio) * 0.30));
  marginiOrizzontali = max(margineMinimo, (windowWidth - larghezzaTempio + spazioSinistraDesiderato) / 2);
  marginiVerticali = (hDisponibile - altezzaTempio) / 2;

  xInizioTempio = marginiOrizzontali;
  yInizioTempio = marginiVerticali;
}

// SETUP
async function setup() {
  let canvas = createCanvas(windowWidth, calcolaAltezzaDisponibile());
  canvas.style('display', 'block');
  aggiornaCentraggioTempio();
  datiSitoUnesco = await loadTable('assets/dataset.csv', ',', 'header');

  // Caricamento FONT:
  fontFuturaBold = await loadFont(STILE.fileFont.bold);
  fontFuturaMedium = await loadFont(STILE.fileFont.medium);
  fontFuturaBook = await loadFont(STILE.fileFont.book);
  fontFuturaDemi = await loadFont(STILE.fileFont.demi);
  fontFuturaLight = await loadFont(STILE.fileFont.light);
  fontUrbanic = await loadFont(STILE.fileFont.urbanic);

  righeDataset = [];
  let anniTrovati = new Set();

  for (let r = 0; r < datiSitoUnesco.getRowCount(); r++) {
    let codiceArea = (datiSitoUnesco.getString(r, 'Region_Code') || '').trim();
    let categoria = (datiSitoUnesco.getString(r, 'Category') || '').trim();
    let dangerRaw = datiSitoUnesco.getString(r, 'Danger');
    let inPericolo = dangerRaw && dangerRaw.trim().toUpperCase() === 'TRUE';

    let annoRaw = datiSitoUnesco.getString(r, 'Year_Inscription');
    let annoNum = parseInt(String(annoRaw || '').trim(), 10);
    let annoVal = Number.isNaN(annoNum) ? null : annoNum;

    if (annoVal !== null) {
      anniTrovati.add(annoVal);
    }

    righeDataset.push({
      codiceArea,
      categoria,
      inPericolo,
      anno: annoVal
    });
  }

  if (anniTrovati.size > 0) {
    anniDisponibili = Array.from(anniTrovati).sort((a, b) => a - b);
    annoMinimo = anniDisponibili[0];
    annoMassimo = anniDisponibili[anniDisponibili.length - 1];
    annoSelezionato = annoMassimo;
    scrollTimeline = anniDisponibili.length - 1;
  } else {
    anniDisponibili = [2026];
    annoMinimo = 2026;
    annoMassimo = 2026;
    annoSelezionato = 2026;
    scrollTimeline = 0;
  }

  aggiornaDatiPerAnno(annoSelezionato);
}

function aggiornaDatiPerAnno(annoLimite) {
  for (let i = 0; i < datiMacro.length; i++) {
    datiMacro[i].culturali = 0;
    datiMacro[i].naturali = 0;
    datiMacro[i].misti = 0;
    datiMacro[i].culturaliPericolo = 0;
    datiMacro[i].naturaliPericolo = 0;
    datiMacro[i].mistiPericolo = 0;
  }

  for (let r = 0; r < righeDataset.length; r++) {
    let item = righeDataset[r];
    if (item.anno !== null && item.anno > annoLimite) continue;

    for (let i = 0; i < datiMacro.length; i++) {
      if (datiMacro[i].code === item.codiceArea) {
        if (item.categoria === 'Cultural') {
          datiMacro[i].culturali++;
          if (item.inPericolo) datiMacro[i].culturaliPericolo++;
        } else if (item.categoria === 'Natural') {
          datiMacro[i].naturali++;
          if (item.inPericolo) datiMacro[i].naturaliPericolo++;
        } else if (item.categoria === 'Mixed') {
          datiMacro[i].misti++;
          if (item.inPericolo) datiMacro[i].mistiPericolo++;
        }
      }
    }
  }
}

// AGGIORNAMENTO E RIDIMENSIONAMENTO
function windowResized() {
  resizeCanvas(windowWidth, calcolaAltezzaDisponibile());
  aggiornaCentraggioTempio();
}

// RIASSUNTO FUNZIONI CHE DISEGNAMO
function draw() {
  background(coloreSfondo);

  areaHover = -1;
  tooltipInfo = null;

  // Variabili del Tempio (calcolate da style.js)
  let t = stileMetricheTempio(xInizioTempio, yInizioTempio, larghezzaTempio, datiMacro.length);

  // Testi
  disegnaTesti();

  // Triangolo in alto (da style.js)
  stileFrontone(
    xInizioTempio,
    yInizioTempio,
    larghezzaTempio,
    t.altezzaFrontone
  );

  // Ultima fascia in basso (da style.js)
  stileBaseTempio(
    xInizioTempio,
    t.yInizioBase,
    larghezzaTempio,
    t.spessoreBase
  );

  // Scala di riferimento a sinistra
  disegnaScalaSinistra(
    xInizioTempio,
    t.yInizioColonne,
    larghezzaTempio,
    t.altezzaColonne,
    t.yInizioBase,
    t.larghezzaColonna
  );

  // Colonne del tempio
  disegnaColonne(
    xInizioTempio,
    t.yInizioColonne,
    larghezzaTempio,
    t.altezzaColonne,
    t.yInizioBase,
    t.spessoreBase
  );

  // Linea del tempo in basso sotto la base del tempio
  disegnaTimelineBasso(xInizioTempio, t.yFineBase, larghezzaTempio);

  // Finestre dei valori al passaggio del mouse sulle barre
  if (tooltipInfo !== null) {
    disegnaTooltip(tooltipInfo);
  }
}

// TESTI DI IMPAGINAZIONE 
function disegnaTesti() {
  push();
    noStroke();
    textAlign(LEFT, TOP);

    let xTitolo = 50;
    let yTitolo = 50;

    // Soprattitolo in maiuscolo spaziato
    textFont(fontFuturaDemi);
    fill(168, 182, 200);
    textSize(14);
    text('UNESCO WORLD HERITAGE'.toUpperCase(), xTitolo, yTitolo);

    // Titolo principale
    textFont(fontUrbanic);
    fill(coloreTesto);
    textSize(60);
    text('FRAGILE PILLARS'.toUpperCase(), xTitolo, yTitolo + 15);

    // Sottotitolo che chiarisce la rarità e l'importanza dei siti in pericolo
    textFont(fontFuturaBook);
    fill(178, 190, 206);
    textSize(14);
    text('Few irreplaceable sites in danger across global regions', xTitolo, yTitolo + 70);

    // 4. Legenda categorie + siti in pericolo sotto il sottotitolo
    let yLegenda = yTitolo + 100;
    let dimensioneSwatch = 9; // quadratino/pallino colore
    let raggioAngolo = 2;
    let spaziaturaTesto = 7; 

    // Voci della legenda coerenti con i colori delle barre nelle colonne
    let vociLegenda = [
      { etichetta: 'Cultural sites', colore: '#EBBF44' },
      { etichetta: 'Natural sites',  colore: '#B8DD62' },
      { etichetta: 'Mixed sites',    colore: '#65DAE3' },
      { etichetta: 'Sites in danger',colore: '#ff1500' }
    ];

    textFont(fontFuturaBook);
    textSize(11.5);
    textAlign(LEFT, CENTER);

    // Disegniamo le prime 3 categorie su una riga e "In danger" subito sotto
    // (così resta compatta a sinistra e non rischia di avvicinarsi al frontone)
    let xCursore = xTitolo;
    let yRiga1 = yLegenda + dimensioneSwatch / 2;

    for (let i = 0; i < 3; i++) {
      let voce = vociLegenda[i];

      // Quadratino colorato della categoria
      fill(voce.colore);
      rect(xCursore, yLegenda, dimensioneSwatch, dimensioneSwatch, raggioAngolo);

      // Etichetta accanto al quadratino
      fill(218, 226, 236);
      let xEtichetta = xCursore + dimensioneSwatch + spaziaturaTesto;
      text(voce.etichetta, xEtichetta, yRiga1);

      // Avanza xCursore per la voce successiva lasciando respiro
      xCursore = xEtichetta + textWidth(voce.etichetta) + 16;
    }

    // Seconda riga della legenda dedicata ai siti in pericolo
    let vocePericolo = vociLegenda[3];
    let yRiga2Top = yLegenda + 20;
    let yRiga2Centro = yRiga2Top + dimensioneSwatch / 2;

    fill(vocePericolo.colore);
    rect(xTitolo, yRiga2Top, dimensioneSwatch, dimensioneSwatch, raggioAngolo);

    fill(255, 133, 120); // tono rosato leggibile su sfondo scuro (#101524)
    textFont(fontFuturaDemi);
    text(vocePericolo.etichetta, xTitolo + dimensioneSwatch + spaziaturaTesto, yRiga2Centro);
  pop();
}

// SCALA QUANTITÀ A SINISTRA DEL TEMPIO 
function disegnaScalaSinistra(xInizioTempio, yInizioColonne, larghezzaTempio, altezzaColonne, yInizioBase, larghezzaColonna) {
  push();
    let valoreMax = 450;
    let steps = [50, 100, 200, 300, 400, 450];

    // Stesse proporzioni di stileColonna (da style.js) per allineare perfettamente gli step alle barre
    let colW = larghezzaColonna || larghezzaTempio * (175 / 1300);
    let m = stileMetricheColonna(colW, yInizioBase - yInizioColonne);

    let altezzaMaxBarre = m.altezzaFusto;
    let yZeroSchermo = yInizioColonne + m.yBotFusto + 1;

    textFont(fontFuturaLight);
    textSize(max(11, larghezzaTempio * 0.012));
    textAlign(RIGHT, CENTER);

    let larghezzaNumero = textWidth('500');
    let sporgenzaSinistra = max(24, larghezzaTempio * 0.035);
    let gapTestoLinea = 8;

    // La linea parte poco prima del tempio e arriva fino al suo bordo destro
    let xInizioLinea = xInizioTempio - sporgenzaSinistra;
    let xFineLinea = xInizioTempio + larghezzaTempio;
    let xBordoDestroTesto = xInizioLinea - gapTestoLinea;

    if (xBordoDestroTesto - larghezzaNumero >= 12) {
      let colTratto = color(coloreTempioChiaro);
      colTratto.setAlpha(120); // leggera sullo sfondo per non disturbare le barre

      let colTesto = color(coloreTempioChiaro);
      colTesto.setAlpha(235);

      for (let s = 0; s < steps.length; s++) {
        let val = steps[s];
        let hStep = map(val, 0, valoreMax, 0, altezzaMaxBarre);
        let yStep = yZeroSchermo - hStep;

        // Linea orizzontale su tutta la larghezza del tempio
        stroke(colTratto);
        strokeWeight(1);
        line(xInizioLinea, yStep, xFineLinea, yStep);

        // Numero a sinistra in Futura Light
        noStroke();
        fill(colTesto);
        text(val, xBordoDestroTesto, yStep - 1);
      }
    }
  pop();
}
// Variabile di appoggio per rendere lo scorrimento fluido (bersaglio verso cui tende scrollTimeline)
let targetScrollTimeline = null;

function disegnaTimelineBasso(xInizioTempio, yFineBase, larghezzaTempio) {
  push();
    timelineBounds = null;

    // Se non ci sono anni caricati dal dataset, non disegniamo nulla
    if (!anniDisponibili || anniDisponibili.length === 0) {
      pop();
      return;
    }
    let maxIndice = anniDisponibili.length - 1;

    // Allineiamo la larghezza della timeline alla scala a sinistra fino al bordo destro del tempio
    let xSinistra = xInizioTempio;
    let xDestra = xInizioTempio + larghezzaTempio;
    let larghezzaLinea = max(120, xDestra - xSinistra);
    let xCentro = (xSinistra + xDestra) / 2;

    // Posizione verticale della linea e dei numeri degli anni sotto la base del tempio
    let yLinea = yFineBase + 46;

    //Allinea il bottone per tornare alla intro con la linea del tempo
    let btnIntro = document.querySelector('.bottom-left-link');
    if (btnIntro) {
      btnIntro.style.top = (yLinea - btnIntro.offsetHeight / 2) + 'px';
    }

    let yNumeri = yLinea - 14;

    // Area sensibile allo scrolling più ampia
    let margineOrizzontaleScroll = 50;
    let margineSopraScroll = 50;
    let margineSottoScroll = 50;

    let sopraTimeline =
      mouseX >= xSinistra - margineOrizzontaleScroll &&
      mouseX <= xDestra + margineOrizzontaleScroll &&
      mouseY >= yNumeri - margineSopraScroll &&
      mouseY <= yLinea + margineSottoScroll;

    // Salviamo le misure per usarle negli eventi del mouse
    timelineBounds = {
      xSinistra,
      xDestra,
      yNumeri,
      yLinea,
      sopraTimeline
    };

    // Inizializziamo il valore bersaglio la prima volta
    if (targetScrollTimeline === null) {
      targetScrollTimeline = scrollTimeline;
    }
    targetScrollTimeline = constrain(targetScrollTimeline, 0, maxIndice);

    // Se NON stai trascinando con il mouse, agganciamo dolcemente al numero d'anno intero più vicino
    if (!trascinandoTimeline && maxIndice > 0) {
      let annoPiùVicino = round(targetScrollTimeline);
      targetScrollTimeline = lerp(targetScrollTimeline, annoPiùVicino, 0.14);
    }

    // Facciamo avanzare scrollTimeline verso targetScrollTimeline per un movimento morbido
    scrollTimeline = lerp(scrollTimeline, targetScrollTimeline, 0.28);
    if (abs(scrollTimeline - targetScrollTimeline) < 0.001) {
      scrollTimeline = targetScrollTimeline;
    }
    scrollTimeline = constrain(scrollTimeline, 0, maxIndice);

    // Troviamo l'indice e l'anno attualmente al centro
    let indiceCentrale = constrain(round(scrollTimeline), 0, maxIndice);
    let annoAttivo = anniDisponibili[indiceCentrale];

    // Aggiorniamo i conteggi del tempio solo quando cambia davvero l'anno attivo
    if (annoAttivo !== annoSelezionato) {
      annoSelezionato = annoAttivo;
      aggiornaDatiPerAnno(annoSelezionato);
    }

    // Disegniamo la linea orizzontale principale
    let colLinea = color(coloreTempioChiaro);
    colLinea.setAlpha(150);
    stroke(colLinea);
    strokeWeight(1.2);
    line(xSinistra, yLinea, xDestra, yLinea);

    // Ritagliamo l'area dei numeri così gli anni che escono ai lati non invadono il resto
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.rect(xSinistra - 16, yNumeri - 26, larghezzaLinea + 32, 46);
    drawingContext.clip();

    // Distanza in pixel tra un anno e il successivo
    let passoPx = max(58, larghezzaTempio * 0.072);
    textAlign(CENTER, CENTER);

    for (let i = 0; i < anniDisponibili.length; i++) {
      let anno = anniDisponibili[i];

      // Calcoliamo dove si trova questo anno rispetto al centro della timeline
      let xAnno = xCentro + (i - scrollTimeline) * passoPx;

      // Saltiamo gli anni troppo lontani fuori schermo per risparmiare disegno
      if (xAnno < xSinistra - 50 || xAnno > xDestra + 50) continue;

      let distanzaDalCentro = abs(i - scrollTimeline);
      let attivo = i === indiceCentrale && distanzaDalCentro < 0.55;

      // Gli anni vicini al centro sono più visibili, quelli lontani sfumano
      let alphaAnno = constrain(map(distanzaDalCentro, 0, 5, 255, 40), 25, 255);

      let colAnno = color(attivo ? '#FFFFFF' : coloreTempioChiaro);
      colAnno.setAlpha(alphaAnno);

      noStroke();
      textFont(attivo ? fontFuturaDemi : fontFuturaLight);
      textSize(attivo ? max(15, larghezzaTempio * 0.016) : max(12, larghezzaTempio * 0.012));
      fill(colAnno);
      text(anno, xAnno, yNumeri);
    }

    drawingContext.restore();

    // Piccola tacca bianca sotto la linea al centro per indicare l'anno selezionato
    let colIndicatore = color('#FFFFFF');
    colIndicatore.setAlpha(210);
    stroke(colIndicatore);
    strokeWeight(1.5);
    line(xCentro - 12, yLinea, xCentro + 12, yLinea);
  pop();
}

function mousePressed() {
  // 1. Se premi dentro la fascia ampia della timeline, inizi il trascinamento orizzontale
  if (timelineBounds && timelineBounds.sopraTimeline) {
    trascinandoTimeline = true;
    ultimoMouseXTimeline = mouseX;
    if (targetScrollTimeline === null) {
      targetScrollTimeline = scrollTimeline;
    }
    return;
  }

  // 2. Altrimenti, se sei sopra una colonna del tempio, apri la vista meso della regione
  if (areaHover !== -1) {
    let codiceScelto = datiMacro[areaHover].code;
    window.location.href = 'meso.html?area=' + encodeURIComponent(codiceScelto);
  }
}

function mouseDragged() {
  // Sposta il bersaglio degli anni in base a quanti pixel hai trascinato orizzontalmente
  if (trascinandoTimeline && anniDisponibili.length > 1) {
    let deltaX = mouseX - ultimoMouseXTimeline;
    ultimoMouseXTimeline = mouseX;

    let passoPx = max(58, (larghezzaTempio || 1000) * 0.072);
    let maxIndice = anniDisponibili.length - 1;

    if (targetScrollTimeline === null) {
      targetScrollTimeline = scrollTimeline;
    }

    // Trascinare a destra riduce l'indice (anni precedenti), a sinistra lo aumenta (anni recenti)
    targetScrollTimeline = constrain(targetScrollTimeline - deltaX / passoPx, 0, maxIndice);
    scrollTimeline = targetScrollTimeline;
  }
}

function mouseReleased() {
  // Rilascia il trascinamento; nel prossimo draw() l'anno si allineerà dolcemente
  trascinandoTimeline = false;
}

function mouseWheel(event) {
  // Se usi la rotellina o il trackpad sull'area della timeline, sposti gli anni
  if (timelineBounds && timelineBounds.sopraTimeline && anniDisponibili.length > 1) {
    let maxIndice = anniDisponibili.length - 1;
    if (targetScrollTimeline === null) {
      targetScrollTimeline = scrollTimeline;
    }

    // Supporta sia rotelline a scatti sia scorrimento leggero da trackpad
    let direzione = Math.sign(event.delta);
    let passo = constrain(abs(event.delta) / 50, 0.35, 2.2) * direzione;

    targetScrollTimeline = constrain(targetScrollTimeline + passo, 0, maxIndice);

    // Blocca lo scroll verticale della pagina mentre regoli l'anno
    return false;
  }
}

// 2. IMPOSTA LA DISPOSIZIONE DELLE COLONNE
function disegnaColonne ( xInizioTempio, yInizioColonne, larghezzaTempio, altezzaColonne, yInizioBase, spessoreBase) {
  push ();
  noStroke ();

    let numeroColonne = datiMacro.length;
    let larghezzaColonna = larghezzaTempio * (175 / 1300);
    let margineLato = larghezzaTempio * (35 / 1300);

    // spazio tra una colonna e un'altra, sulla base della grandezza totale del Tempio
    // max => prende il numero più grande di quelli presenti.
    let larghezzaUtileColonne = max(0, larghezzaTempio - 2 * margineLato);
    let spazioTotaleColonne = numeroColonne * larghezzaColonna;

    let spazioResiduoTotale = max(0, larghezzaUtileColonne - spazioTotaleColonne); // Imporre 0 impedisce che lo spazio tra le colonne sia negativo (così non si sovrappongono).
    let distanzaTraColonne = 0;
    if (numeroColonne > 1) {
    distanzaTraColonne = spazioResiduoTotale / (numeroColonne - 1);
    }

    areaHover=-1;
    tooltipInfo=null;

    for (let i = 0; i < numeroColonne; i++) {
      let xColSinistra = (xInizioTempio + margineLato) + i * (larghezzaColonna + distanzaTraColonne);
      let xCentroColonna = xColSinistra + larghezzaColonna / 2;
      let metaLarghezza = (larghezzaColonna * 1.1) / 2;

      if (
        mouseX>= xCentroColonna - metaLarghezza &&
        mouseX <= xCentroColonna + metaLarghezza &&
        mouseY >= yInizioColonne &&
        mouseY <= yInizioBase + spessoreBase
      ) {
        areaHover = i;
      }
    }

    // Ciclo for per disegnare le colonne
    for (let i = 0; i < numeroColonne; i++){
      let ColonnaEDistanza = larghezzaColonna + distanzaTraColonne;
      let xColSinistra = (xInizioTempio + margineLato) + i * ColonnaEDistanza; // disegna all'inizio del Tempio
      let xCentroColonna = xColSinistra + larghezzaColonna / 2; //trova il centro orizzzontale 

      let alphaColonna = (areaHover !== -1 && areaHover !== i) ? 65 : 255;

    push ();
    // Porta l'origine (0, 0) sul centro in alto di ogni colonna
      translate(xCentroColonna, yInizioColonne);
      disegnaColonna (larghezzaColonna, altezzaColonne, yInizioBase - yInizioColonne, datiMacro[i], spessoreBase, alphaColonna, xCentroColonna, yInizioColonne);
    pop();
  }
  pop ();
}

// 3. DISEGNA LA SINGOLA COLONNA
// (centrata su x = 0, parte da y = 0; perchè abbiamo fatto il traslate)
function disegnaColonna (larghezzaColonna, altezzaColonne, altezzaDisponibile, datiArea, spessoreBase, alphaColonna, xCentroColonna, yInizioColonne) {
  push ();
  rectMode (CORNER);
  noStroke ();

    let colTestoAlpha = color('white');
    colTestoAlpha.setAlpha(alphaColonna);

    // Architettura della colonna (capitello, fusto e piede) da style.js
    stileColonna(larghezzaColonna, altezzaDisponibile, { alpha: alphaColonna });

    // Quote interne del fusto (da style.js) per posizionare le barre dati
    let m = stileMetricheColonna(larghezzaColonna, altezzaDisponibile);

    //BARRE DATI
      push();
        noStroke();
        rectMode (CORNER);

        let valoreMax = 500; // Valore di riferimento massimo sulla scala dei dati: Il numero massimo di siti corrispondono all'altezza massima disponibile
        // Calcola l'altezza massima che può raggiungere una barra lungo il fusto:
        // prende la distanza tra la base delle linee e il loro inizio alto
        let altezzaMaxBarre = m.altezzaFusto;

        let serie = [
          { nome: 'Cultural sites', val: datiArea.culturali, pericolo: datiArea.culturaliPericolo, col: '#EBBF44' },
          { nome: 'Natural sites', val: datiArea.naturali,  pericolo: datiArea.naturaliPericolo,  col: '#B8DD62' },
          { nome: 'Mixed sites', val: datiArea.misti,     pericolo: datiArea.mistiPericolo,     col: '#65DAE3' }
        ];

        // Spazi centrali tra le linee: indici 1, 2 e 3 (su 5 spazi totali tra 6 linee)
        let colorePericolo = '#ff1500';
        let indiciSpaziCentrali = [1, 2, 3];
        let larghezzaBarra = max(2, m.spazioTraLinee - 3); // larghezza tra una linea e l'altra (tolto lo spessore linea)

        let localMouseX = mouseX - xCentroColonna;
        let localMouseY = mouseY - yInizioColonne;

        for (let b = 0; b < serie.length; b++) {
          let hBarra = map(serie[b].val, 0, valoreMax, 0, altezzaMaxBarre);
          hBarra = constrain(hBarra, 4, altezzaMaxBarre);

          let hRosso = 0;
          if (serie[b].pericolo > 0) {
            hRosso = map(serie[b].pericolo, 0, valoreMax, 0, altezzaMaxBarre);
            hRosso = constrain(hRosso, 3, hBarra);
          }

          let indiceSpazio = indiciSpaziCentrali[b];
          let xBarra = m.xInizioFusto + indiceSpazio * m.spazioTraLinee + 1.5;
          let yBaseBarra = m.yBotFusto + 1 - hBarra;

          // La barra totale va sempre da yBaseBarra a yFondoTotale
          let yCimaTotale = yBaseBarra;
          let yFondoTotale = m.yBotFusto + 1;

          let barraSottoMouse = false;
          if (
            localMouseX >= xBarra &&
            localMouseX <= xBarra + larghezzaBarra &&
            localMouseY >= yCimaTotale &&
            localMouseY <= yFondoTotale
          ) {
            barraSottoMouse = true;
          }

          let totaleArea = datiArea.culturali + datiArea.naturali + datiArea.misti;

          if (barraSottoMouse) {
            tooltipInfo = {
              area: datiArea.label,
              categoria: serie[b].nome,
              labelPericolo: serie[b].nome + ' in pericolo',
              totale: serie[b].val,
              pericolo: serie[b].pericolo,
              totaleArea: totaleArea,
              colore: serie[b].col,
              x: mouseX,
              y: mouseY
            };
          }

          let cCat = color(serie[b].col);
          cCat.setAlpha(alphaColonna);

          let cPer = color(colorePericolo);
          cPer.setAlpha(alphaColonna);

          let rCimaFisso = 2;

          if (hRosso > 0) {
            let hSottoRosso = max(0, hBarra - hRosso);

            // Quota inferiore della categoria (sotto la zona rossa, senza sbordare in alto)
            if (hSottoRosso > 0) {
              fill(cCat);
              rect(xBarra, yBaseBarra + hRosso, larghezzaBarra, hSottoRosso, 0, 0, 0, 0);
            }

            // Quota in pericolo all'interno della cima della barra, con stondamento fisso
            fill(cPer);
            rect(xBarra, yBaseBarra, larghezzaBarra, hRosso, rCimaFisso, rCimaFisso, 0, 0);
          } else {
            fill(cCat);
            rect(xBarra, yBaseBarra, larghezzaBarra, hBarra, rCimaFisso, rCimaFisso, 0, 0);
          }

          if (barraSottoMouse) {
            noFill();
            stroke(coloreTesto);
            strokeWeight(1.5);
            rect(xBarra, yCimaTotale, larghezzaBarra, yFondoTotale - yCimaTotale, rCimaFisso, rCimaFisso, 0, 0);
            noStroke();
          }
        }
      pop();
  pop ();

  push();
      textFont(fontFuturaDemi);
      fill(colTestoAlpha);
      textAlign(CENTER, CENTER);
      textSize(max(12, larghezzaColonna * 0.075));
      text(datiArea.label, 0, m.altezzaTotale + spessoreBase / 2);
  pop();
}

function disegnaTooltip(info) {
  push();
    let nonInPericolo = max(0, info.totale - info.pericolo);

    let boxW = 276;
    let boxH = 162;
    let offset = 16;

    let boxX = info.x + offset;
    let boxY = info.y - boxH / 2;

    if (boxX + boxW > width - 16) {
      boxX = info.x - boxW - offset;
    }
    boxY = constrain(boxY, 16, height - boxH - 16);

    // 1. Pannello scuro semitrasparente + bordo sottile
    let bgCol = color(10, 15, 22);
    bgCol.setAlpha(232);

    let borderCol = color(coloreTesto);
    borderCol.setAlpha(72);

    let dividerCol = color(coloreTesto);
    dividerCol.setAlpha(35);

    fill(bgCol);
    stroke(borderCol);
    strokeWeight(1);
    rect(boxX, boxY, boxW, boxH, 12);

    // 2. Sezione superiore: Area e Categoria
    noStroke();
    textAlign(LEFT, TOP);

    textFont(fontFuturaBook);
    fill(168, 182, 200);
    textSize(9.5);
    text('REGION & CATEGORY'.toUpperCase(), boxX + 16, boxY + 14);

    // Pallino colore categoria + titolo in inglese
    fill(info.colore);
    circle(boxX + 21, boxY + 39, 8);

    textFont(fontFuturaDemi);
    fill(coloreTesto);
    textSize(13.5);
    let titoloSezione = (info.area + ' · ' + info.categoria).toUpperCase();
    text(titoloSezione, boxX + 34, boxY + 31);

    // Linea divisoria sottile
    stroke(dividerCol);
    strokeWeight(1);
    line(boxX + 16, boxY + 58, boxX + boxW - 16, boxY + 58);

    // 3. Sezione inferiore: metrica principale in inglese
    noStroke();
    textFont(fontFuturaBook);
    fill(168, 182, 200);
    textSize(9.5);
    text ('UNESCO HERITAGE SITES'.toUpperCase(), boxX + 16, boxY + 68);

    // Valore numerico grande + "total sites"
    textFont(fontFuturaBold);
    fill(coloreTesto);
    textSize(30);
    let strTotale = str(info.totale);
    text(strTotale, boxX + 16, boxY + 82);

    textFont(fontFuturaBook);
    fill(178, 190, 206);
    textSize(12);
    text('total sites', boxX + 40 + textWidth(strTotale) + 8, boxY + 97);

    // Riga di dettaglio in basso: in pericolo / non in pericolo
    fill(info.colore);
    circle(boxX + 20, boxY + 132, 6.5);

    textFont(fontFuturaBook);
    textSize(11);
    fill(218, 226, 236);
    text(nonInPericolo + ' safe', boxX + 30, boxY + 125);

    fill('#ff5a49');
    circle(boxX + 108, boxY + 132, 6.5);

    fill(info.pericolo > 0 ? '#ff8578' : color(168, 182, 200));
    text(info.pericolo + ' in danger', boxX + 118, boxY + 125);
  pop();
}