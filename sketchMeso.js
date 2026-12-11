
// 1. COLORI PRINCIPALI (uguali alla pagina Macro)
let coloreSfondo   = STILE.colori.sfondo;
let coloreTempio   = STILE.colori.tempio;
let colorePericolo = STILE.colori.pericolo;
let coloreCulturale = STILE.colori.culturale;
let coloreNaturale  = STILE.colori.naturale;
let coloreMisto     = STILE.colori.misto;

// Nomi delle macro-regioni per il titolo
let nomiRegioni = {
  EUR: 'EUROPE',
  AMR: 'AMERICAS',
  APA: 'ASIA AND PACIFIC',
  AFR: 'AFRICA',
  ARB: 'ARAB STATES'
};

// 2. IMPOSTAZIONI DEL RADAR (5 cerchi dal più interno al più esterno)
let raggiCerchi   = [0.28, 0.46, 0.64, 0.82, 1.0];
let opacitaCerchi = [35, 80, 135, 195, 255];
let spessoreCerchi = [1, 1.3, 1.7, 2.1, 2.3];
let coloriPallini = STILE.colori.livelli;
let scalaPallini  = [0.58, 0.76, 0.96, 1.20, 1.48];

// Le 8 categorie di pericolo intorno al radar (con angolo in gradi)
let categorieRadar = [
  {
    testo: 'Armed Conflict &\nInstability',
    icona: 'bomba',
    dx: 0, dy: -1.32, angolo: -90,
    chiaveCSV: 'Armed Conflict & Instability',
    descrizione: 'Direct war damage, military occupation, civil unrest and breakdown of heritage protection.'
  },
  {
    testo: 'Social, Tourism &\nPollution Pressure',
    icona: 'persone',
    dx: 1.16, dy: -0.88, angolo: -45,
    chiaveCSV: 'Social, Tourism & Pollution Pressure',
    descrizione: 'Mass tourism impacts, demographic pressure, solid waste and environmental pollution.'
  },
  {
    testo: 'Urban Development &\nInfrastructure',
    icona: 'palazzo',
    dx: 1.52, dy: 0, angolo: 0,
    chiaveCSV: 'Urban Development & Infrastructure',
    descrizione: 'Unregulated urban expansion, roads, dams and large infrastructure encroaching on sites.'
  },
  {
    testo: 'Climate Change &\nNatural Phenomena',
    icona: 'clima',
    dx: 1.22, dy: 0.94, angolo: 45,
    chiaveCSV: 'Climate Change & Natural Phenomena',
    descrizione: 'Severe droughts, flooding, desertification, erosion and extreme weather events.'
  },
  {
    testo: 'Management & Institutional\nDeficiencies',
    icona: 'bilancia',
    dx: 0, dy: 1.32, angolo: 90,
    chiaveCSV: 'Management & Institutional Deficiencies',
    descrizione: 'Lack of updated management plans, weak legal frameworks, funding and staff shortages.'
  },
  {
    testo: 'Land Use &\nBiological Pressure',
    icona: 'trattore',
    dx: -1.22, dy: 0.94, angolo: 135,
    chiaveCSV: 'Land Use & Biological Pressure',
    descrizione: 'Agricultural encroachment, illegal grazing, deforestation and invasive species.'
  },
  {
    testo: 'Extractive Activities\n& Energy',
    icona: 'fulmine',
    dx: -1.50, dy: 0, angolo: 180,
    chiaveCSV: 'Extractive Activities & Energy',
    descrizione: 'Mining concessions, oil and gas exploration, and energy extraction inside or near sites.'
  },
  {
    testo: 'Illegal Activities',
    icona: 'manette',
    dx: -1.16, dy: -0.86, angolo: -135,
    chiaveCSV: 'Illegal Activities',
    descrizione: 'Commercial poaching, wildlife trafficking, illegal logging and looting of artifacts.'
  }
];


// 3. VARIABILI PER I DATI E I FONT
let tabellaUnesco;
let fontFuturaBold, fontFuturaDemi, fontFuturaBook, fontUrbanic;

let codiceRegione = 'AFR'; // Regione mostrata di default
let datiColonna = {
  etichetta: 'AFRICA',
  culturali: 0, naturali: 0, misti: 0,
  culturaliPericolo: 0, naturaliPericolo: 0, mistiPericolo: 0
};

let sitiInPericolo = []; // Elenco dei siti sul radar e nella graduatoria
let classificaPaesi = []; // Elenco dei paesi per il grafico in basso a destra

// Variabili per interazione (mouse, scroll, tooltip)
let sitoEvidenziato = null;
let sitoCliccato = null;
let ultimoSitoRadar = null;
let tooltipColonna = null;
let tooltipCategoria = null;
let categoriaAttiva  = null;

let scorrimentoLista = 0;
let scorrimentoMassimo = 0;
let trascinandoBarra = false;
let barraInfo = null; // Salva la posizione della barra di scorrimento

// SETUP

async function setup() {
  let altezzaBarraNav = document.querySelector('nav, header')?.offsetHeight || 0;
  let canvas = createCanvas(windowWidth, windowHeight - altezzaBarraNav);
  canvas.style('display', 'block');

  // Controlla se nella URL è stato passato ?area= 
  let parametriUrl = new URLSearchParams(window.location.search);
  let areaScelta = parametriUrl.get('area');
  if (areaScelta && nomiRegioni[areaScelta.toUpperCase()]) {
    codiceRegione = areaScelta.toUpperCase();
  }

  // Carica tabella CSV e font
  tabellaUnesco  = await loadTable('assets/dataset.csv', ',', 'header');
  fontFuturaBold = await loadFont(STILE.fileFont.bold);
  fontFuturaDemi = await loadFont(STILE.fileFont.demi);
  fontFuturaBook = await loadFont(STILE.fileFont.book);
  fontUrbanic    = await loadFont(STILE.fileFont.urbanic);

  preparaDati(codiceRegione);
}

function windowResized() {
  let altezzaBarraNav = document.querySelector('nav, header')?.offsetHeight || 0;
  resizeCanvas(windowWidth, windowHeight - altezzaBarraNav);
}

// PREPARAZIONE DATI DAL CSV

function preparaDati(regione) {
  datiColonna.etichetta = nomiRegioni[regione] || regione;
  let conteggioPerStato = {};

  // 1. Legge tutte le righe del CSV
  for (let r = 0; r < tabellaUnesco.getRowCount(); r++) {
    if (tabellaUnesco.getString(r, 'Region_Code').trim() !== regione) continue;

    let categoria = tabellaUnesco.getString(r, 'Category').trim();
    let inPericolo = tabellaUnesco.getString(r, 'Danger').trim().toUpperCase() === 'TRUE';

    // Conta i siti per la colonna a sinistra
    if (categoria === 'Cultural') {
      datiColonna.culturali++;
      if (inPericolo) datiColonna.culturaliPericolo++;
    } else if (categoria === 'Natural') {
      datiColonna.naturali++;
      if (inPericolo) datiColonna.naturaliPericolo++;
    } else if (categoria === 'Mixed') {
      datiColonna.misti++;
      if (inPericolo) datiColonna.mistiPericolo++;
    }

    // Se il sito è in pericolo, lo aggiunge al radar e alla graduatoria
    if (inPericolo) {
      let nome = tabellaUnesco.getString(r, 'Name').trim();
      let stato = tabellaUnesco.getString(r, 'States_Parties').trim();
      let macrocategoria = tabellaUnesco.getString(r, 'Danger_Primary_Macrocategory').trim();
      let punteggio = parseFloat(tabellaUnesco.getString(r, 'Danger_Severity_Score').replace(',', '.')) || 3.0;

      // Sceglie il cerchio (da 0 = interno a 4 = esterno) in base al punteggio
      let livelloCerchio = 0;
      if (punteggio >= 4.0) livelloCerchio = 4;
      else if (punteggio >= 3.5) livelloCerchio = 3;
      else if (punteggio >= 3.1) livelloCerchio = 2;
      else if (punteggio >= 2.7) livelloCerchio = 1;

      // Colore categoria (giallo = culturale, verde = naturale, azzurro = misto)
      let colCat = coloreCulturale;
      if (categoria === 'Natural') colCat = coloreNaturale;
      if (categoria === 'Mixed') colCat = coloreMisto;

      sitiInPericolo.push({
        id: tabellaUnesco.getString(r, 'ID').trim(),
        nome: nome,
        stato: stato,
        macrocategoria: macrocategoria,
        punteggio: punteggio,
        livello: livelloCerchio,
        colorePallino: coloriPallini[livelloCerchio],
        coloreCategoria: colCat,
        angolo: -90,
        raggio: raggiCerchi[livelloCerchio]
      });

      // Conta quanti siti in pericolo ha ogni Stato
      for (let s of stato.split(',')) {
        let nomePulito = abbreviaNomeStato(s.trim());
        conteggioPerStato[nomePulito] = (conteggioPerStato[nomePulito] || 0) + 1;
      }
    }
  }

  // 2. Ordina i siti dal più grave (#1) al meno grave
  sitiInPericolo.sort((a, b) => b.punteggio - a.punteggio);
  for (let i = 0; i < sitiInPericolo.length; i++) {
    sitiInPericolo[i].posizione = i + 1;
  }

   // 3. Calcola l'ampiezza strettamente necessaria a ogni spicchio e allarga gli altri
  let aperturaNecessaria = [];
  let sommaNecessaria = 0;

  // Per ogni categoria calcola esattamente quanti gradi servono al suo cerchio più affollato
  for (let cat of categorieRadar) {
    let gradiRichiesti = 0;

    for (let liv = 0; liv <= 4; liv++) {
      let n = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV && s.livello === liv).length;
      if (n > 0) {
        let diametroRelativo = 0.092 * scalaPallini[liv];
        let passoAngolare = degrees(diametroRelativo / raggiCerchi[liv]) * 1.15;
        let ingombroCerchio = (n - 1) * passoAngolare + degrees(diametroRelativo / raggiCerchi[liv]) + 8;
        if (ingombroCerchio > gradiRichiesti) gradiRichiesti = ingombroCerchio;
      }
    }

    aperturaNecessaria.push(gradiRichiesti);
    sommaNecessaria += gradiRichiesti;
  }

  // Tutto lo spazio avanzato sui 360° viene diviso equamente tra tutti gli 8 spicchi
  let spazioAvanzato = max(0, 360 - sommaNecessaria);
  let bonusPerSpicchio = spazioAvanzato / categorieRadar.length;
  let fattoreScala = sommaNecessaria > 360 ? 360 / sommaNecessaria : 1;

  let angoloCorrente = -112.5;

  for (let c = 0; c < categorieRadar.length; c++) {
    let cat = categorieRadar[c];
    let ampiezza = (aperturaNecessaria[c] * fattoreScala) + bonusPerSpicchio;

    cat.angoloInizio = angoloCorrente;
    cat.angoloFine   = angoloCorrente + ampiezza;
    cat.angoloCentro = angoloCorrente + ampiezza / 2;

    // Posiziona i pallini compatti al centro dello spicchio
    for (let liv = 0; liv <= 4; liv++) {
      let gruppo = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV && s.livello === liv);
      let n = gruppo.length;
      if (n === 0) continue;

      let diametroRelativo = 0.092 * scalaPallini[liv];
      let passoAngolare = degrees(diametroRelativo / raggiCerchi[liv]) * 1.15;
      let margineRaggio = min(ampiezza * 0.16, 6);
      let spazioMax = max(0, ampiezza - margineRaggio * 2);
      let aperturaTotale = min(spazioMax, (n - 1) * passoAngolare);

      let inizioUtile = cat.angoloCentro - aperturaTotale / 2;
      let fineUtile   = cat.angoloCentro + aperturaTotale / 2;

      for (let i = 0; i < n; i++) {
        if (n === 1) {
          gruppo[i].angolo = cat.angoloCentro;
        } else {
          gruppo[i].angolo = map(i, 0, n - 1, inizioUtile, fineUtile);
        }
      }
    }

    angoloCorrente += ampiezza;
  }


  // 4. Ordina i paesi dal più colpito al meno colpito
  classificaPaesi = Object.entries(conteggioPerStato)
    .map(([paese, totale]) => ({ paese, totale }))
    .sort((a, b) => b.totale - a.totale);
}

function abbreviaNomeStato(nome) {
  if (nome === 'Democratic Republic of the Congo') return 'DR Congo';
  if (nome === 'United Republic of Tanzania') return 'Tanzania';
  if (nome === 'Central African Republic') return 'Central African Rep.';
  return nome;
}
function trovaSitoSopraLista(x, y, w, altezzaTotale) {
  if (trascinandoBarra) return null;

  let altBoxAlto = altezzaTotale * 0.58;
  let yLista = y + 68;
  let altLista = altBoxAlto - 80;
  let larghCard = w - 38;

  if (mouseX < x + 16 || mouseX > x + 16 + larghCard || mouseY < yLista || mouseY > yLista + altLista) {
    return null;
  }

  for (let i = 0; i < sitiInPericolo.length; i++) {
    let yCard = yLista + i * 78 - scorrimentoLista;
    if (mouseY >= yCard && mouseY <= yCard + 68) {
      return sitiInPericolo[i];
    }
  }
  return null;
}
function draw() {
  background(coloreSfondo);
  if (!tabellaUnesco || !fontUrbanic) return;

  tooltipColonna   = null;
  tooltipCategoria = null;

  let larghezzaPannello = constrain(width * 0.25, 285, 380);
  let xPannello = width - larghezzaPannello - 36;
  let yPannello = height * 0.06;
  let altezzaPannello = height * 0.88;

  let raggioRadar = min(width * 0.195, height * 0.295);
  let centroRadarX = width * 0.46;
  let centroRadarY = height * 0.45;

  // 1. Controlla in anticipo se il mouse è su una scheda della lista o su uno spicchio
  let sitoSopraLista = trovaSitoSopraLista(xPannello, yPannello, larghezzaPannello, altezzaPannello);
  let spicchioDalMouse = sitoSopraLista ? null : trovaSpicchioAttivo(centroRadarX, centroRadarY, raggioRadar);

  // Se il mouse è su una scheda della lista, attiva automaticamente il suo spicchio
  if (sitoSopraLista) {
    categoriaAttiva = categorieRadar.find(c => c.chiaveCSV === sitoSopraLista.macrocategoria) || null;
    tooltipCategoria = null; // Non mostrare il tooltip categoria quando sei sulla lista
  } else {
    categoriaAttiva = spicchioDalMouse;
  }

  // 2. Disegna gli elementi laterali
  disegnaTitolo();
  disegnaLegendaPericolo();
  disegnaColonna(width * 0.11, height * 0.18, constrain(width * 0.115, 120, 170), height * 0.63);
  disegnaPannelloDestro(xPannello, yPannello, larghezzaPannello, altezzaPannello, sitoSopraLista);

   // 3. Se c'è un focus attivo (da lista o da spicchio), rende trasparente tutto il resto della pagina
  if (categoriaAttiva || sitoSopraLista) {
    push();
    noStroke();
    fill(16, 21, 36, 175);
    rect(0, 0, width, height);
    pop();
  }

  // 4. Disegna il Radar in primo piano (così lo spicchio e il pallino brillano sopra la velatura)
  let sitoSopraRadar = disegnaRadar(centroRadarX, centroRadarY, raggioRadar, categoriaAttiva, sitoSopraLista);

  // Scorrimento automatico lista quando passi su un pallino del radar
  if (sitoSopraRadar && sitoSopraRadar !== ultimoSitoRadar) {
    let altListaVisibile = altezzaPannello * 0.58 - 82;
    let indice = sitiInPericolo.indexOf(sitoSopraRadar);
    let yCardNellaLista = indice * 78;

    if (yCardNellaLista < scorrimentoLista || yCardNellaLista + 68 > scorrimentoLista + altListaVisibile) {
      scorrimentoLista = yCardNellaLista - altListaVisibile / 2 + 34;
    }
  }
  ultimoSitoRadar = sitoSopraRadar;

  // 5. Ridisegna in primo piano sopra la velatura la scheda e il grafico Paesi (da lista O da pallino radar)
  let sitoFocus = sitoSopraLista || sitoSopraRadar;
  if (sitoFocus) {
    disegnaCardInEvidenza(xPannello, yPannello, larghezzaPannello, altezzaPannello, sitoFocus);
    disegnaGraficoPaesi(xPannello, yPannello, larghezzaPannello, altezzaPannello, sitoFocus);
  }

  // 5. Aggiorna il sito evidenziato globale
  sitoEvidenziato = sitoSopraRadar || sitoSopraLista || sitoCliccato;

  // 6. Mostra i tooltip
  if (tooltipColonna && !categoriaAttiva && !sitoSopraLista) {
    disegnaTooltip(tooltipColonna);
  }
  if (tooltipCategoria && !sitoSopraLista) {
    disegnaTooltipCategoria(tooltipCategoria);
  }

  // 7. Cursore
  if (trascinandoBarra) {
    cursor('grabbing');
  } else if (sitoSopraRadar || sitoSopraLista || tooltipColonna || tooltipCategoria) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

// BLOCCO 1: TITOLO IN ALTO A SINISTRA

function disegnaTitolo() {
    push();
    noStroke();
    textAlign(LEFT, TOP);

    let xTitolo = 50;
    let yTitolo = 42;
    textFont(fontFuturaDemi);
    fill(168, 182, 200);
    textSize(14);
    text('UNESCO WORLD HERITAGE', xTitolo, yTitolo);
    textFont(fontUrbanic);
    fill(255);
    textSize(60);
    text(datiColonna.etichetta, xTitolo, yTitolo + 16);
    pop();
}

// COLONNA ARCHITETTONICA A SINISTRA 

function disegnaColonna(xCentro, yTop, larghezza, altezza) {
    push();
    translate(xCentro, yTop);
    rectMode(CORNER);
    noStroke();
    let spessoreBase = max(18, altezza * 0.05);
    let altCapitello = altezza * 0.105;
    let altPiede = altezza * 0.063;
    let larghCapitello = larghezza * 1.1;
    let yInizioFusto = altCapitello + 10;
    let yFineFusto = altezza - max(4, altezza * 0.02) - altPiede;
// Capitello
    fill(coloreTempio);
    let hAbaco = altCapitello * 0.24;
    let stacco = max(1.5, altCapitello * 0.06);
    quad(-larghCapitello * 0.44, 0, larghCapitello * 0.44, 0, larghCapitello * 0.48, hAbaco, -larghCapitello * 0.48, hAbaco);
    let yAbaco2 = hAbaco + stacco;
    quad(-larghCapitello * 0.48, yAbaco2, larghCapitello * 0.48, yAbaco2, larghCapitello * 0.44, yAbaco2 + hAbaco, -larghCapitello * 0.44, yAbaco2 + hAbaco);
    let yCorpo = yAbaco2 + hAbaco + stacco;
    let yFineCorpo = max(yCorpo + 14, yInizioFusto - altCapitello * 0.12);
    let wSopra = larghCapitello * 0.44 - larghezza * 0.03;
    let wSotto = larghezza * 0.30;
    let wMeta = (wSopra + wSotto) * 0.45;
    let yMeta = (yCorpo + yFineCorpo) / 2;
    beginShape();
    vertex(-wSopra, yCorpo);
    vertex( wSopra, yCorpo);
    vertex( wMeta, yMeta);
    vertex( wSotto, yFineCorpo);
    vertex(-wSotto, yFineCorpo);
    vertex(-wMeta, yMeta);
    endShape(CLOSE);
    fill(coloreSfondo);
    rect(-(wSopra + wSotto) / 2, yCorpo + (yFineCorpo - yCorpo) * 0.35, wSopra + wSotto, stacco);
    fill(coloreTempio);
    let wCollarino = (wSopra + wSotto) - larghezza * 0.09;
    rect(-wCollarino / 2, yFineCorpo + stacco, wCollarino, altCapitello * 0.12);
// Scanalature verticali del fusto
    stroke(coloreTempio);
    strokeWeight(max(1.5, larghezza * 0.01875));
    let larghLinee = larghezza / 2;
    let xInizioLinee = -larghLinee / 2;
    let spazioLinee = larghLinee / 5;
    for (let j = 0; j < 6; j++) {
        let xL = xInizioLinee + j * spazioLinee;
        line(xL, yInizioFusto + stacco, xL, yFineFusto + 3);
    }
// Le 3 barre interne (Culturali, Naturali, Misti + quota rossa in pericolo)
    noStroke();
    let valoreMax = max(160, datiColonna.culturali + 20, datiColonna.naturali + 20);
    let altMaxBarre = (yFineFusto + 3) - (yInizioFusto + stacco);
    let serie = [
        { nome: 'Cultural sites', tot: datiColonna.culturali, per: datiColonna.culturaliPericolo, col: coloreCulturale },
        { nome: 'Natural sites',  tot: datiColonna.naturali,  per: datiColonna.naturaliPericolo,  col: coloreNaturale },
        { nome: 'Mixed sites',    tot: datiColonna.misti,     per: datiColonna.mistiPericolo,     col: coloreMisto }
        ];
    let larghBarra = max(2, spazioLinee - 3);
    for (let b = 0; b < 3; b++) {
        let altTot = constrain(map(serie[b].tot, 0, valoreMax, 0, altMaxBarre), 4, altMaxBarre);
        let altRosso = serie[b].per > 0 ? constrain(map(serie[b].per, 0, valoreMax, 0, altMaxBarre), 3, altTot) : 0;
        let xB = xInizioLinee + (b + 1) * spazioLinee + 1.5;
        let yB = yFineFusto + 4 - altTot;
// Controlla se il mouse è sopra questa barra
        let sopraBarra = mouseX >= xCentro + xB && mouseX <= xCentro + xB + larghBarra &&mouseY >= yTop + yB && mouseY <= yTop + yFineFusto + 4;
        if (sopraBarra) {
            tooltipColonna = {
            area: datiColonna.etichetta,
            categoria: serie[b].nome,
            totale: serie[b].tot,
            pericolo: serie[b].per,
            colore: serie[b].col,
            x: mouseX,
            y: mouseY
        };
        }
// Disegna parte sicura + parte rossa in cima
        fill(serie[b].col);
        rect(xB, yB, larghBarra, altTot, 2, 2, 0, 0);
        if (altRosso > 0) {
            fill(colorePericolo);
            rect(xB, yB, larghBarra, altRosso, 2, 2, 0, 0);
        }
        if (sopraBarra) {
            noFill();
            stroke('#FDF0D6');
            strokeWeight(1.5);
            rect(xB, yB, larghBarra, altTot, 2, 2, 0, 0);
            noStroke();
        }
    }
// Piede e basamento
    fill(coloreTempio);
    let y0 = yFineFusto;
    let w1 = larghezza * 0.60;
    rect(-w1 / 2, y0, w1, 6);
    quad(-w1 * 0.46, y0 + 9, w1 * 0.46, y0 + 9, larghCapitello * 0.40, y0 + 22, -larghCapitello * 0.40, y0 + 22);
    rect(-larghCapitello * 0.42, y0 + 25, larghCapitello * 0.84, 6);
    rect(-larghezza * 0.625, altezza, larghezza * 1.25, spessoreBase);
    textFont(fontFuturaDemi);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(max(11, larghezza * 0.08));
    text(datiColonna.etichetta, 0, altezza + spessoreBase / 2);
    pop();
}

// LEGENDA LIVELLI DI PERICOLOSITÀ (sopra il radar)

function disegnaLegendaPericolo() {
  push();
  // Calcola la larghezza del titolo principale per affiancare subito la legenda a destra
  textFont(fontUrbanic);
  textSize(60);
  let larghezzaTitolo = textWidth(datiColonna.etichetta);

  let boxW = 252;
  let boxH = 56;
  let boxX = max(290, 50 + larghezzaTitolo + 32); // Subito a fianco del titolo, sopra al radar
  let boxY = 42; // Allineata verticalmente al titolo della macro-regione

  fill(255, 10);
  stroke(255, 70);
  strokeWeight(1.2);
  rect(boxX, boxY, boxW, boxH, 12);

  noStroke();
  fill(178, 190, 206);
  textFont(fontFuturaDemi);
  textAlign(LEFT, TOP);
  textSize(10);
  text('DANGER SEVERITY LEVEL', boxX + 15, boxY + 10);

  textFont(fontFuturaBook);
  fill(225);
  textSize(11);
  textAlign(LEFT, CENTER);
  text('Low', boxX + 15, boxY + 38);

  textAlign(RIGHT, CENTER);
  text('Critical', boxX + boxW - 15, boxY + 38);

  let xInizioPallini = boxX + 56;
  let xFinePallini = boxX + boxW - 68;
  let yPallini = boxY + 38;

  for (let i = 0; i < 5; i++) {
    let px = map(i, 0, 4, xInizioPallini, xFinePallini);
    let diametro = 14.5 * scalaPallini[i];

    fill(coloriPallini[i]);
    stroke(coloreSfondo);
    strokeWeight(1.2);
    circle(px, yPallini, diametro);
  }
  pop();
}

// ============================================================
// RILEVA QUALE SPICCHIO È SOTTO IL MOUSE (spicchio o scritta)
// ============================================================
function trovaSpicchioAttivo(cx, cy, R) {
  if (trascinandoBarra) return null;

  let distMouseCentro = dist(mouseX, mouseY, cx, cy);
  let angoloMouse = degrees(atan2(mouseY - cy, mouseX - cx));
  let dimIcona = max(22, R * 0.125);

  for (let cat of categorieRadar) {
    let dentroSpicchio = false;
    if (distMouseCentro <= R * 1.05) {
      let diff = (angoloMouse - cat.angoloInizio + 360) % 360;
      let ampiezza = cat.angoloFine - cat.angoloInizio;
      if (diff >= 0 && diff <= ampiezza) {
        dentroSpicchio = true;
      }
    }

    let rad = radians(cat.angoloCentro);
    let cosA = cos(rad);
    let sinA = sin(rad);
    let raggioEsterno = R * 1.14;
    let lx = cx + cosA * raggioEsterno;
    let lyBase = cy + sinA * raggioEsterno;

    let iy = lyBase;
    if (sinA < -0.5) iy = lyBase - dimIcona * 1.45;
    else if (sinA > 0.5) iy = lyBase + dimIcona * 0.45;
    else iy = lyBase - dimIcona * 0.55;

    let offsetHoverX = 0;
    if (cosA > 0.15) offsetHoverX = 65;
    else if (cosA < -0.15) offsetHoverX = -65;

    let sopraEtichetta = abs(mouseX - (lx + offsetHoverX)) <= 85 &&
                         abs(mouseY - (iy + dimIcona * 0.6)) <= 38;

    if (dentroSpicchio || sopraEtichetta) {
      // Attiva il tooltip discreto sia passando sullo spicchio sia sulla scritta
      let sitiInCategoria = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV).length;
      tooltipCategoria = {
        titolo: cat.chiaveCSV,
        descrizione: cat.descrizione,
        conteggio: sitiInCategoria,
        cx: cx,
        cy: cy,
        angoloCentro: cat.angoloCentro
      };
      return cat;
    }
  }
  return null;
}

// ============================================================
// GRAFICO RADAR AL CENTRO
// ============================================================
function disegnaRadar(cx, cy, R, spicchioAttivo, sitoForzato) {
  let sitoToccato = null;
  let dimIcona = max(22, R * 0.125);

  // 1. Se c'è uno spicchio attivo, disegnalo ingrandito in evidenza
  if (spicchioAttivo) {
    push();
    fill(255, 16);
    stroke(255, 140);
    strokeWeight(1.5);
    arc(cx, cy, 2 * R * 1.05, 2 * R * 1.05, radians(spicchioAttivo.angoloInizio), radians(spicchioAttivo.angoloFine), PIE);
    pop();
  }

  // 2. Disegna gli 8 raggi lungo i bordi dinamici degli spicchi
  strokeWeight(1.2);
  drawingContext.setLineDash([10, 10]);
  for (let cat of categorieRadar) {
    let isBordoAttivo = spicchioAttivo && (cat === spicchioAttivo || cat.angoloInizio === spicchioAttivo.angoloFine);
    stroke(255, spicchioAttivo ? (isBordoAttivo ? 185 : 22) : 75);
    let raggioLinea = isBordoAttivo ? R * 1.05 : R * 1.02;
    let a = radians(cat.angoloInizio);
    line(cx, cy, cx + cos(a) * raggioLinea, cy + sin(a) * raggioLinea);
  }

  // 3. Disegna i 5 cerchi concentrici
  noFill();
  drawingContext.setLineDash([14, 10]);
  for (let i = 0; i < raggiCerchi.length; i++) {
    let alphaCerchio = spicchioAttivo ? opacitaCerchi[i] * 0.30 : opacitaCerchi[i];
    stroke(255, alphaCerchio);
    strokeWeight(spessoreCerchi[i]);
    circle(cx, cy, 2 * R * raggiCerchi[i]);
  }
  drawingContext.setLineDash([]);

  // 4. Disegna i pallini dei siti
  let diametroBase = R * 0.088;
  for (let sito of sitiInPericolo) {
    let isNelSettoreAttivo = !spicchioAttivo || sito.macrocategoria === spicchioAttivo.chiaveCSV;
    let raggioPunto = (spicchioAttivo && sito.macrocategoria === spicchioAttivo.chiaveCSV)
      ? R * sito.raggio * 1.04
      : R * sito.raggio;

    let rad = radians(sito.angolo);
    let px = cx + cos(rad) * raggioPunto;
    let py = cy + sin(rad) * raggioPunto;
    let diametro = diametroBase * scalaPallini[sito.livello];

    if (!trascinandoBarra && dist(mouseX, mouseY, px, py) <= diametro / 2) {
      sitoToccato = sito;
    }

       let isPallinoAttivo = (sitoEvidenziato === sito || sitoForzato === sito);
    let colPallino = color(sito.colorePallino);
    colPallino.setAlpha(isNelSettoreAttivo || isPallinoAttivo ? 255 : 35);

    if (isPallinoAttivo) {
      stroke(255);
      strokeWeight(2.5);
      fill(colPallino);
      circle(px, py, diametro * 1.25);

    } else {
      stroke(red(coloreSfondo), green(coloreSfondo), blue(coloreSfondo), isNelSettoreAttivo ? 255 : 40);
      strokeWeight(1.5);
      fill(colPallino);
      circle(px, py, diametro);
    }
  }

  // 5. Disegna le 8 icone + etichette esterne
  for (let cat of categorieRadar) {
    let rad = radians(cat.angoloCentro);
    let cosA = cos(rad);
    let sinA = sin(rad);

    let raggioEsterno = R * 1.14;
    let lx = cx + cosA * raggioEsterno;
    let lyBase = cy + sinA * raggioEsterno;

    let allineaX = CENTER;
    if (cosA > 0.15) allineaX = LEFT;
    else if (cosA < -0.15) allineaX = RIGHT;

    let iy = lyBase;
    if (sinA < -0.5) iy = lyBase - dimIcona * 1.45;
    else if (sinA > 0.5) iy = lyBase + dimIcona * 0.45;
    else iy = lyBase - dimIcona * 0.55;

    let isCatAttiva = !spicchioAttivo || spicchioAttivo === cat;
    let isCategoriaInHover = (spicchioAttivo === cat);

    let colBase = isCategoriaInHover ? color('#FDF0D6') : color('#EBF0F7');
    colBase.setAlpha(isCatAttiva ? 255 : 40);

    let scalaIcona = isCategoriaInHover ? dimIcona * 1.15 : dimIcona;
    let sizeTestoBase = max(12, R * 0.052);
    let sizeTesto = isCategoriaInHover ? sizeTestoBase * 1.14 : sizeTestoBase;

    let iconaX = lx;
    if (allineaX === LEFT) iconaX = lx + scalaIcona * 0.5;
    if (allineaX === RIGHT) iconaX = lx - scalaIcona * 0.5;

    disegnaIcona(cat.icona, iconaX, iy, scalaIcona, colBase);

    push();
    noStroke();
    fill(colBase);
    textFont(isCategoriaInHover ? fontFuturaDemi : fontFuturaBook);
    textStyle(NORMAL);
    textAlign(allineaX, TOP);
    textSize(sizeTesto);
    textLeading(sizeTesto * 1.18);
    text(cat.testo, lx, iy + scalaIcona * 0.65);
    pop();
  }

  return sitoToccato;
}

// ============================================================
// TOOLTIP DISCRETO E TRASLUCIDO SULLE CATEGORIE (non copre il grafico)
// ============================================================
function disegnaTooltipCategoria(info) {
  push();
  let boxW = 265;
  let boxH = 122;

  // Posiziona il riquadro sul lato opposto rispetto allo spicchio così non copre mai i pallini
  let rad = radians(info.angoloCentro);
  let spostaX = cos(rad) > 0 ? -boxW - 22 : 22;
  let spostaY = sin(rad) > 0 ? -boxH - 16 : 16;

  let boxX = constrain(mouseX + spostaX, 16, width - boxW - 16);
  let boxY = constrain(mouseY + spostaY, 16, height - boxH - 16);

  // Sfondo traslucido leggero (185/255) e bordo sottile per lasciare intravedere il grafico sotto
  fill(12, 18, 30, 185);
  stroke(253, 240, 214, 150);
  strokeWeight(1);
  rect(boxX, boxY, boxW, boxH, 10);

  noStroke();
  textAlign(LEFT, TOP);

  textFont(fontFuturaDemi);
  fill('#FDF0D6');
  textSize(11.5);
  text(info.titolo.toUpperCase(), boxX + 14, boxY + 12, boxW - 28);

  textFont(fontFuturaBook);
  fill(230, 236, 244);
  textSize(11);
  textLeading(14);
  text(info.descrizione, boxX + 14, boxY + 34, boxW - 28);

  fill('#ff8578');
  textFont(fontFuturaDemi);
  textSize(10.5);
  text(info.conteggio + (info.conteggio === 1 ? ' site affected in ' : ' sites affected in ') + datiColonna.etichetta, boxX + 14, boxY + 96);
  pop();
}

//PANNELLO DESTRO (GRADUATORIA + GRAFICO PAESI)

function disegnaPannelloDestro(x, y, w, altezzaTotale, sitoSopraLista) {
    let spazioTraBox = 16;
    let altBoxAlto = altezzaTotale * 0.58;
    let altBoxBasso = altezzaTotale - altBoxAlto - spazioTraBox;
    let sitoToccatoInLista = null;
  
    //GRADUATORIA SITES IN DANGER
    push();
    fill(255, 10);
    stroke(255, 70);
    strokeWeight(1.2);
    rect(x, y, w, altBoxAlto, 14);
    noStroke();
    fill(255);
    textAlign(LEFT, TOP);
    textFont(fontFuturaBold);
    textSize(38);
    text(sitiInPericolo.length, x + 20, y + 12);
    textFont(fontFuturaDemi);
    textSize(19);
    text('Sites in Danger', x + 70, y + 16);
    textFont(fontFuturaBook);
    textSize(12);
    fill(178, 190, 206);
    text('Graduatoria per indice di gravità (Score)', x + 70, y + 40);
// Calcolo area scorrevole
    let yLista = y + 68;
    let altLista = altBoxAlto - 80;
    let larghCard = w - 38;
    let altTotaleContenuto = max(0, sitiInPericolo.length * 78 - 10);
    scorrimentoMassimo = max(0, altTotaleContenuto - altLista);
    scorrimentoLista = constrain(scorrimentoLista, 0, scorrimentoMassimo);
  // Crea una finestra di ritaglio affinché le card non escano dai bordi
  drawingContext.save();
drawingContext.beginPath();
drawingContext.rect(x + 14, yLista, larghCard + 4, altLista);
drawingContext.clip();

  // Controlla se il puntatore del mouse è dentro l'area visibile della lista
  let mouseDentroLista = mouseX >= x + 16 && mouseX <= x + 16 + larghCard &&
                         mouseY >= yLista && mouseY <= yLista + altLista;

  for (let i = 0; i < sitiInPericolo.length; i++) {
    let sito = sitiInPericolo[i];
    let yCard = yLista + i * 78 - scorrimentoLista;

    // Controlla se il mouse è sopra questa specifica scheda
    let mouseSuCard = false;
    if (!trascinandoBarra && mouseDentroLista) {
      if (mouseY >= yCard && mouseY <= yCard + 68) {
        mouseSuCard = true;
        sitoToccatoInLista = sito;
      }
    }

    // Sceglie colore e bordo (più acceso e con bordo bianco se selezionata/evidenziata)
    let schedaAttiva = (sitoEvidenziato === sito) || mouseSuCard;
    let colSfondo = color(sito.colorePallino);

    if (schedaAttiva) {
      colSfondo.setAlpha(235);
      fill(colSfondo);
      stroke(255);
      strokeWeight(2);
    } else {
      colSfondo.setAlpha(155);
      fill(colSfondo);
      stroke(sito.colorePallino);
      strokeWeight(2);
    }

    rect(x + 16, yCard, larghCard, 68, 9);

// Cerchio con numero posizione 
        fill(sito.colorePallino);
        stroke(255, 200);
        strokeWeight(1.4);
        circle(x + 37, yCard + 34, 30);
        noStroke();
        fill(255);
        textAlign(CENTER, CENTER);
        textFont(fontFuturaBold);
        textSize(13);
        text('#' + sito.posizione, x + 37, yCard + 34);
// Nome sito e paese
        textAlign(LEFT, CENTER);
        textFont(fontFuturaDemi);
        textSize(13);
        textLeading(14.5);
        text(sito.nome, x + 60, yCard + 22, larghCard - 52);
        fill(sito.coloreCategoria);
        stroke(255,210);
        strokeWeight(1.2);
        circle(x + 66, yCard + 49, 12);

        noStroke();
        fill(245);
        textFont(fontFuturaBook);
        textSize(11.5);
        text(sito.stato + '  •  Score ' + sito.punteggio.toFixed(2), x + 78, yCard + 49);
  }
    drawingContext.restore();
// Barra di scorrimento laterale
    if (scorrimentoMassimo > 0) {
        let xBarra = x + w - 16;
        fill(255, 30);
        rect(xBarra, yLista, 7, altLista, 4);
        let altCursore = max(28, altLista * (altLista / altTotaleContenuto));
        let yCursore = yLista + (scorrimentoLista / scorrimentoMassimo) * (altLista - altCursore);
        barraInfo = { x: xBarra, y: yLista, h: altLista, altCursore };
        fill(trascinandoBarra ? 255 : color(255, 180));
        rect(xBarra, yCursore, 7, altCursore, 4);
    }
    pop();
  // GRAFICO PAESI PIÙ COLPITI
  disegnaGraficoPaesi(x, y, w, altezzaTotale, sitoEvidenziato);
  return sitoToccatoInLista;
}


// TOOLTIP SULLE BARRE DELLA COLONNA    

function disegnaTooltip(info) {
    push();
    let sicuri = max(0, info.totale - info.pericolo);
    let boxW = 276;
    let boxH = 162;
    let boxX = constrain(info.x + 16, 16, width - boxW - 16);
    let boxY = constrain(info.y - boxH / 2, 16, height - boxH - 16);
    fill(10, 15, 22, 232);
    stroke('#FDF0D6');
    strokeWeight(1);
    rect(boxX, boxY, boxW, boxH, 12);
    noStroke();
    textAlign(LEFT, TOP);
    textFont(fontFuturaBook);
    fill(168, 182, 200);
    textSize(9.5);
    text('REGION & CATEGORY', boxX + 16, boxY + 14);
    fill(info.colore);
    circle(boxX + 21, boxY + 39, 8);
    textFont(fontFuturaDemi);
    fill('#FFFFFF');
    textSize(13.5);
    text((info.area + ' · ' + info.categoria).toUpperCase(), boxX + 34, boxY + 31);
    stroke(253, 240, 214, 35);
    line(boxX + 16, boxY + 58, boxX + boxW - 16, boxY + 58);
    noStroke();
    textFont(fontFuturaBook);
    fill(168, 182, 200);
    textSize(9.5);
    text('UNESCO HERITAGE SITES', boxX + 16, boxY + 68);
    textFont(fontFuturaBold);
    fill('#FFFFFF');
    textSize(30);
    let strTot = str(info.totale);
    text(strTot, boxX + 16, boxY + 82);
    textFont(fontFuturaBook);
    fill(178, 190, 206);
    textSize(12);
    text('total sites', boxX + 40 + textWidth(strTot) + 8, boxY + 97);
    fill(info.colore);
    circle(boxX + 20, boxY + 132, 6.5);
    textSize(11);
    fill(218, 226, 236);
    text(sicuri + ' safe', boxX + 30, boxY + 125);
    fill('#ff5a49');
    circle(boxX + 108, boxY + 132, 6.5);
    fill(info.pericolo > 0 ? '#ff8578' : color(168, 182, 200));
    text(info.pericolo + ' in danger', boxX + 118, boxY + 125);pop();
}

// ============================================================
// CARD IN EVIDENZA SOPRA LA VELATURA (quando sei sulla lista)
// ============================================================
function disegnaCardInEvidenza(x, y, w, altezzaTotale, sito) {
  let altBoxAlto = altezzaTotale * 0.58;
  let yLista = y + 68;
  let altLista = altBoxAlto - 80;
  let larghCard = w - 38;
  let indice = sitiInPericolo.indexOf(sito);
  if (indice === -1) return;

  let yCard = yLista + indice * 78 - scorrimentoLista;

  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(x + 14, yLista, larghCard + 4, altLista);
  drawingContext.clip();

  let colSfondo = color(sito.colorePallino);
  colSfondo.setAlpha(245);
  fill(colSfondo);
  stroke(255);
  strokeWeight(2.2);
  rect(x + 16, yCard, larghCard, 68, 9);

  fill(sito.colorePallino);
  stroke(255, 220);
  strokeWeight(1.5);
  circle(x + 37, yCard + 34, 30);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textFont(fontFuturaBold);
  textSize(13);
  text('#' + sito.posizione, x + 37, yCard + 34);

  textAlign(LEFT, CENTER);
  textFont(fontFuturaDemi);
  textSize(13);
  textLeading(14.5);
  text(sito.nome, x + 60, yCard + 22, larghCard - 52);

  fill(sito.coloreCategoria);
  stroke(255, 220);
  strokeWeight(1.2);
  circle(x + 66, yCard + 49, 12);

  noStroke();
  fill(255);
  textFont(fontFuturaBook);
  textSize(11.5);
  text(sito.stato + '  •  Score ' + sito.punteggio.toFixed(2), x + 78, yCard + 49);

  drawingContext.restore();
  pop();
}
// ============================================================
// GRAFICO PAESI PIÙ COLPITI (visibile anche durante il focus)
// ============================================================
function disegnaGraficoPaesi(x, y, w, altezzaTotale, sitoAttivo) {
  let spazioTraBox = 16;
  let altBoxAlto = altezzaTotale * 0.58;
  let altBoxBasso = altezzaTotale - altBoxAlto - spazioTraBox;
  let yBoxBasso = y + altBoxAlto + spazioTraBox;

  push();
  // Sfondo leggermente più coprente quando è in primo piano sopra la velatura
  fill(sitoAttivo ? color(16, 21, 36, 235) : color(255, 10));
  stroke(255, sitoAttivo ? 120 : 70);
  strokeWeight(1.2);
  rect(x, yBoxBasso, w, altBoxBasso, 14);

  // Cerchio Info "i" in alto a sinistra
  let infoX = x + 22;
  let infoY = yBoxBasso + 22;
  let sopraInfo = dist(mouseX, mouseY, infoX, infoY) <= 13;
  fill(sopraInfo ? 255 : color(255, 25));
  stroke(255, 200);
  strokeWeight(1.2);
  circle(infoX, infoY, 20);

  noStroke();
  fill(sopraInfo ? coloreSfondo : 255);
  textAlign(CENTER, CENTER);
  textFont(fontFuturaBold);
  textSize(12);
  text('i', infoX, infoY);

  textAlign(LEFT, CENTER);
  textFont(fontFuturaDemi);
  textSize(12.5);
  fill(245);
  text('Paesi con più siti in pericolo', x + 40, infoY);

  // Barre orizzontali dei Paesi (con spazio ben calibrato tra nome Paese, barra e numero)
  let yBarre = yBoxBasso + 46;
  let altRiga = (altBoxBasso - 54) / max(1, classificaPaesi.length);
  let maxSiti = classificaPaesi.length > 0 ? Math.max(...classificaPaesi.map(c => c.totale)) : 5;
  let xFineBarra = x + w - 34;
  let larghMaxBarra = w - 175;

  let statiSitoAttivo = sitoAttivo
    ? sitoAttivo.stato.split(',').map(s => abbreviaNomeStato(s.trim()))
    : [];

  for (let i = 0; i < classificaPaesi.length; i++) {
    let riga = classificaPaesi[i];
    let yCentroRiga = yBarre + i * altRiga + altRiga / 2;
    let larghBarra = map(riga.totale, 0, maxSiti, 14, larghMaxBarra);
    let altBarra = min(12, altRiga * 0.55);

    let corrisponde = statiSitoAttivo.includes(riga.paese);
    let trasparenza = sitoAttivo ? (corrisponde ? 255 : 55) : 230;

    noStroke();
    fill(corrisponde ? '#FDF0D6' : color(255, trasparenza));
    textAlign(LEFT, CENTER);
    textFont(corrisponde ? fontFuturaDemi : fontFuturaBook);
    textSize(12);
    text(riga.paese, x + 16, yCentroRiga);

    fill(corrisponde ? '#ff6b5b' : color(240, trasparenza));
    rect(xFineBarra - larghBarra, yCentroRiga - altBarra / 2, larghBarra, altBarra, 2);

    fill(corrisponde ? '#FDF0D6' : color(255, trasparenza));
    textAlign(LEFT, CENTER);
    textFont(fontFuturaBold);
    textSize(12);
    text(riga.totale, xFineBarra + 8, yCentroRiga);
  }

  // Riquadro numerico quando passi sulla "i"
  if (sopraInfo) {
    fill(10, 15, 22, 240);
    stroke('#FDF0D6');
    strokeWeight(1);
    rect(x + 12, infoY + 15, w - 24, 52, 8);

    noStroke();
    fill(255);
    textAlign(LEFT, TOP);
    textFont(fontFuturaDemi);
    textSize(12);
    text(`Totale ${datiColonna.etichetta}: ${sitiInPericolo.length} siti in pericolo`, x + 22, infoY + 22);
    textFont(fontFuturaBook);
    fill(178, 190, 206);
    text(`Distribuiti in ${classificaPaesi.length} Stati membri UNESCO`, x + 22, infoY + 40);
  }
  pop();
}

// ============================================================
// EVENTI DEL MOUSE (CLICK, TRASCINAMENTO BARRA, ROTELLINA)
// ============================================================
function mousePressed() {
  if (barraInfo && mouseX >= barraInfo.x - 6 && mouseX <= barraInfo.x + 13 &&
      mouseY >= barraInfo.y && mouseY <= barraInfo.y + barraInfo.h) {
    trascinandoBarra = true;
    aggiornaScorrimento();
    return;
  }

  if (sitoEvidenziato) {
    let urlMicro = 'micro.html?id=' + encodeURIComponent(sitoEvidenziato.id) + '&area=' + encodeURIComponent(codiceRegione);
    window.location.href = urlMicro;
  }
}

function mouseDragged() {
  if (trascinandoBarra) aggiornaScorrimento();
}

function mouseReleased() {
  trascinandoBarra = false;
}

function aggiornaScorrimento() {
  if (!barraInfo) return;
  let corsa = barraInfo.h - barraInfo.altCursore;
  if (corsa <= 0) return;
  let pos = constrain(mouseY - barraInfo.y - barraInfo.altCursore / 2, 0, corsa);
  scorrimentoLista = (pos / corsa) * scorrimentoMassimo;
}

function mouseWheel(event) {
  let larghezzaPannello = constrain(width * 0.25, 285, 380);
  if (mouseX >= width - larghezzaPannello - 36 && scorrimentoMassimo > 0) {
    scorrimentoLista = constrain(scorrimentoLista + event.delta * 0.6, 0, scorrimentoMassimo);
    return false;
  }
}


// ICONE DELLE MACROCATEGORIE

function disegnaIcona(tipo, x, y, dimensione, colore) {
  push();
  translate(x, y);
  scale(dimensione / 100);
  noStroke();
  fill(colore);

  if (tipo === 'bomba') {
    circle(-8, 10, 66);
    push();
    translate(18, -18);
    rotate(PI / 4);
    rect(-10, -14, 20, 18, 3);
    pop();
    noFill();
    stroke(colore);
    strokeWeight(5);
    bezier(24, -26, 28, -40, 38, -34, 40, -44);
    strokeWeight(4);
    line(44, -50, 48, -56);
    line(46, -44, 53, -44);
    line(38, -52, 38, -58);
  }

  if (tipo === 'palazzo') {
    rect(-28, -46, 56, 92, 3);
    fill(coloreSfondo);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        rect(-20 + c * 15, -36 + r * 16, 10, 10);
      }
    }
    rect(-7, 28, 14, 18);
  }

  if (tipo === 'manette') {
    noFill();
    stroke(colore);
    strokeWeight(8);
    circle(-18, 18, 40);
    circle(18, -14, 40);
    strokeWeight(6);
    line(-6, 0, 4, -6);
    noStroke();
    fill(colore);
    rect(-34, -4, 14, 10, 3);
    rect(30, -36, 14, 10, 3);
  }

  if (tipo === 'trattore') {
    rect(-34, -8, 76, 24, 4);
    rect(26, -36, 7, 28);
    noFill();
    stroke(colore);
    strokeWeight(6);
    rect(-28, -42, 32, 34, 3);
    noStroke();
    fill(colore);
    circle(-18, 26, 42);
    circle(30, 32, 28);
    fill(coloreSfondo);
    circle(-18, 26, 14);
    circle(30, 32, 9);
  }

  if (tipo === 'clima') {
    circle(-22, 10, 40);
    circle(0, -4, 48);
    rect(-42, 10, 60, 20, 10);
    fill(coloreSfondo);
    rect(18, -50, 26, 74, 13);
    circle(31, 30, 34);
    fill(colore);
    rect(23, -45, 16, 64, 8);
    circle(31, 30, 24);
    fill(coloreSfondo);
    rect(29, -30, 4, 50);
    stroke(colore);
    strokeWeight(3);
    line(44, -36, 50, -36);
    line(44, -24, 50, -24);
    line(44, -12, 50, -12);
  }

  if (tipo === 'bilancia') {
    rect(-3, -40, 6, 76);
    rect(-42, -34, 84, 6, 3);
    rect(-24, 36, 48, 8, 3);
    circle(0, -42, 12);
    stroke(colore);
    strokeWeight(3);
    line(-34, -30, -46, 4);
    line(-34, -30, -22, 4);
    line(34, -30, 22, 4);
    line(34, -30, 46, 4);
    noStroke();
    arc(-34, 4, 30, 24, 0, PI);
    arc(34, 4, 30, 24, 0, PI);
  }

  if (tipo === 'fulmine') {
    beginShape();
    vertex(12, -50);
    vertex(-30, 8);
    vertex(-4, 8);
    vertex(-14, 50);
    vertex(30, -10);
    vertex(4, -10);
    endShape(CLOSE);
  }

  if (tipo === 'persone') {
    circle(0, -24, 28);
    circle(-30, -16, 20);
    circle(30, -16, 20);
    rect(-18, -6, 36, 44, 14, 14, 3, 3);
    rect(-44, 0, 22, 34, 10, 10, 3, 3);
    rect(22, 0, 22, 34, 10, 10, 3, 3);
  }

  pop();
}
