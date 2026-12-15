
// 1. DATI FISSI (NOMI REGIONI, CERCHI E CATEGORIE RADAR)

let NOMI_REGIONI = {
  EUR: 'EUROPE',
  AMR: 'AMERICAS',
  APA: 'ASIA AND PACIFIC',
  AFR: 'AFRICA',
  ARB: 'ARAB STATES'
};

// I 5 cerchi del radar (dal più interno al più esterno)
let RAGGI_CERCHI = [0.28, 0.46, 0.64, 0.82, 1.0];
let OPACITA_CERCHI = [255, 255, 255, 255, 255];
let SPESSORE_CERCHI = [1, 1.3, 1.7, 2.1, 2.3];
let SCALA_PALLINI = [0.58, 0.76, 0.96, 1.20, 1.48];

// Le 8 categorie di pericolo intorno al radar
let CATEGORIE = [
  {
    testo: 'Armed Conflict &\nInstability',
    icona: 'bomba',
    chiaveCSV: 'Armed Conflict & Instability',
    descrizione: 'Direct war damage, military occupation, civil unrest and breakdown of heritage protection.'
  },
  {
    testo: 'Social, Tourism &\nPollution Pressure',
    icona: 'persone',
    chiaveCSV: 'Social, Tourism & Pollution Pressure',
    descrizione: 'Mass tourism impacts, demographic pressure, solid waste and environmental pollution.'
  },
  {
    testo: 'Urban Development &\nInfrastructure',
    icona: 'palazzo',
    chiaveCSV: 'Urban Development & Infrastructure',
    descrizione: 'Unregulated urban expansion, roads, dams and large infrastructure encroaching on sites.'
  },
  {
    testo: 'Climate Change &\nNatural Phenomena',
    icona: 'clima',
    chiaveCSV: 'Climate Change & Natural Phenomena',
    descrizione: 'Severe droughts, flooding, desertification, erosion and extreme weather events.'
  },
  {
    testo: 'Management & Institutional\nDeficiencies',
    icona: 'bilancia',
    chiaveCSV: 'Management & Institutional Deficiencies',
    descrizione: 'Lack of updated management plans, weak legal frameworks, funding and staff shortages.'
  },
  {
    testo: 'Land Use &\nBiological Pressure',
    icona: 'trattore',
    chiaveCSV: 'Land Use & Biological Pressure',
    descrizione: 'Agricultural encroachment, illegal grazing, deforestation and invasive species.'
  },
  {
    testo: 'Extractive Activities\n& Energy',
    icona: 'fulmine',
    chiaveCSV: 'Extractive Activities & Energy',
    descrizione: 'Mining concessions, oil and gas exploration, and energy extraction inside or near sites.'
  },
  {
    testo: 'Illegal Activities',
    icona: 'manette',
    chiaveCSV: 'Illegal Activities',
    descrizione: 'Commercial poaching, wildlife trafficking, illegal logging and looting of artifacts.'
  }
];

// 2. VARIABILI CHE CAMBIANO DURANTE IL PROGRAMMA

let tabella;
let codiceRegione = 'AFR';
let nomeRegione = 'AFRICA';

// Conteggi della colonna a sinistra
let totCulturali = 0, perCulturali = 0;
let totNaturali = 0, perNaturali = 0;
let totMisti = 0, perMisti = 0;

// Liste create dal CSV
let sitiInPericolo = [];
let listaPaesi = [];

// Mouse e selezioni
let sitoAttivo = null;
let ultimoSitoRadar = null;
let categoriaAttiva = null;
let tooltipColonna = null;
let tooltipCategoria = null;
let mouseSuColonna = false;
let mouseSuTitolo = false;

// Scorrimento della lista a destra
let scrollLista = 0;
let maxScrollLista = 0;
let trascinoBarra = false;
let boxBarra = null;

// Timeline degli anni in basso
let anni = [];
let annoAttivo = 2026;
let scrollAnni = 0;
let targetScrollAnni = 0;
let trascinoAnni = false;
let vecchioMouseX = 0;
let areaTimeline = null;

// 3. SETUP INIZIALE

async function setup() {
  createCanvas(windowWidth, windowHeight);

  // Controlla se nell'indirizzo web c'è scritto ?area=EUR (o simili)
  let parametri = new URLSearchParams(window.location.search);
  let area = parametri.get('area');
  if (area && NOMI_REGIONI[area.toUpperCase()]) {
    codiceRegione = area.toUpperCase();
  }

  // Carica il file CSV e i font da style.js
  tabella = await loadTable('assets/dataset.csv', ',', 'header');
  await caricaFontStile();

  // Trova tutti gli anni presenti nel CSV per questa regione
  let insiemeAnni = new Set();
  for (let r = 0; r < tabella.getRowCount(); r++) {
    if (tabella.getString(r, 'Region_Code').trim() !== codiceRegione) continue;
    let anno = parseInt(tabella.getString(r, 'Year_Inscription'), 10);
    if (!isNaN(anno)) insiemeAnni.add(anno);
  }

  anni = Array.from(insiemeAnni).sort((a, b) => a - b);
  if (anni.length === 0) anni = [];

  annoAttivo = anni[anni.length - 1];
  scrollAnni = anni.length - 1;
  targetScrollAnni = scrollAnni;

  aggiornaDati(annoAttivo);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 4. LEGGE I DATI DAL CSV FINO ALL'ANNO SCELTO

function aggiornaDati(annoLimite) {
  nomeRegione = NOMI_REGIONI[codiceRegione] || codiceRegione;

  // Azzera i conteggi prima di ricalcolarli
  totCulturali = 0; perCulturali = 0;
  totNaturali = 0; perNaturali = 0;
  totMisti = 0; perMisti = 0;
  sitiInPericolo = [];

  let conteggioPaesi = {};
  let nomiColonneCSV = tabella.columns || [];

  for (let r = 0; r < tabella.getRowCount(); r++) {
    // Salta le righe di altre regioni
    if (tabella.getString(r, 'Region_Code').trim() !== codiceRegione) continue;

    // Salta i siti iscritti dopo l'anno selezionato nella timeline
    let annoSito = parseInt(tabella.getString(r, 'Year_Inscription'), 10);
    if (!isNaN(annoSito) && annoSito > annoLimite) continue;

    let cat = tabella.getString(r, 'Category').trim();
    let inPericolo = tabella.getString(r, 'Danger').trim().toUpperCase() === 'TRUE';

    // Se nel CSV esiste la colonna Date_end, include anche gli ex-siti in pericolo
    if (!inPericolo && nomiColonneCSV.includes('Date_end')) {
      let annoFine = parseInt(tabella.getString(r, 'Date_end'), 10);
      if (!isNaN(annoFine)) inPericolo = true;
    }

    // Conta i siti per la colonna a sinistra
    if (cat === 'Cultural') {
      totCulturali++;
      if (inPericolo) perCulturali++;
    } else if (cat === 'Natural') {
      totNaturali++;
      if (inPericolo) perNaturali++;
    } else if (cat === 'Mixed') {
      totMisti++;
      if (inPericolo) perMisti++;
    }

    // Se il sito è in pericolo, lo aggiunge al radar e alla lista
    if (inPericolo) {
      let stato = tabella.getString(r, 'States_Parties').trim();
      let score = parseFloat(tabella.getString(r, 'Danger_Severity_Score').replace(',', '.')) || 3.0;

      // Sceglie il cerchio (da 0 a 4) in base alla gravità
      let livello = 0;
      if (score >= 4.0) livello = 4;
      else if (score >= 3.5) livello = 3;
      else if (score >= 3.1) livello = 2;
      else if (score >= 2.7) livello = 1;

      // Colore della categoria
      let colCat = STILE.colori.culturale;
      if (cat === 'Natural') colCat = STILE.colori.naturale;
      if (cat === 'Mixed') colCat = STILE.colori.misto;

      sitiInPericolo.push({
        id: tabella.getString(r, 'ID').trim(),
        nome: tabella.getString(r, 'Name').trim(),
        stato: stato,
        macrocategoria: tabella.getString(r, 'Danger_Primary_Macrocategory').trim(),
        score: score,
        livello: livello,
        colorePallino: STILE.colori.livelli[livello],
        coloreCategoria: colCat,
        angolo: -90,
        raggio: RAGGI_CERCHI[livello]
      });

      // Conta quanti siti in pericolo ha ogni Paese
      for (let singoloStato of stato.split(',')) {
        let nomePulito = accorciaNomeStato(singoloStato.trim());
        conteggioPaesi[nomePulito] = (conteggioPaesi[nomePulito] || 0) + 1;
      }
    }
  }

  // Ordina i siti dal più grave (#1) al meno grave
  sitiInPericolo.sort((a, b) => b.score - a.score);
  for (let i = 0; i < sitiInPericolo.length; i++) {
    sitiInPericolo[i].posizione = i + 1;
  }

  // Calcola gli spicchi del radar
  sistemaSpicchiRadar();

  // Ordina i Paesi dal più colpito al meno colpito
  listaPaesi = [];
  for (let nome in conteggioPaesi) {
    listaPaesi.push({ paese: nome, totale: conteggioPaesi[nome] });
  }
  listaPaesi.sort((a, b) => b.totale - a.totale);
}

function accorciaNomeStato(nome) {
  if (nome === 'Democratic Republic of the Congo') return 'DR Congo';
  if (nome === 'United Republic of Tanzania') return 'Tanzania';
  if (nome === 'Central African Republic') return 'Central African Rep.';
  return nome;
}

function sistemaSpicchiRadar() {
  let gradiPerCategoria = [];
  let totaleGradi = 0;

  for (let cat of CATEGORIE) {
    let maxGradi = 0;
    for (let liv = 0; liv <= 4; liv++) {
      let quanti = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV && s.livello === liv).length;
      if (quanti > 0) {
        let diametro = 0.092 * SCALA_PALLINI[liv];
        let passo = degrees(diametro / RAGGI_CERCHI[liv]) * 1.15;
        let spazio = (quanti - 1) * passo + degrees(diametro / RAGGI_CERCHI[liv]) + 8;
        if (spazio > maxGradi) maxGradi = spazio;
      }
    }
    gradiPerCategoria.push(maxGradi);
    totaleGradi += maxGradi;
  }

  let spazioLibero = max(0, 360 - totaleGradi);
  let bonus = spazioLibero / CATEGORIE.length;
  let scala = totaleGradi > 360 ? 360 / totaleGradi : 1;
  let angolo = -125;

  for (let i = 0; i < CATEGORIE.length; i++) {
    let cat = CATEGORIE[i];
    let ampiezza = (gradiPerCategoria[i] * scala) + bonus;
    cat.inizio = angolo;
    cat.fine = angolo + ampiezza;
    cat.centro = angolo + ampiezza / 2;
    angolo += ampiezza;
  }

  // Se un'icona finisce troppo vicina alla legenda in alto a sinistra, ruota un po' il grafico
  let rotazione = 0;
  for (let cat of CATEGORIE) {
    let a = ((cat.centro + 180) % 360 + 360) % 360 - 180;
    if (a > -155 && a < -90) {
      rotazione = -90 - a;
      break;
    }
  }
  for (let cat of CATEGORIE) {
    cat.inizio += rotazione;
    cat.fine += rotazione;
    cat.centro += rotazione;
    let ampiezza = cat.fine - cat.inizio;
    for (let liv = 0; liv <= 4; liv++) {
      let gruppo = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV && s.livello === liv);
      let n = gruppo.length;
      if (n === 0) continue;
      let diametro = 0.092 * SCALA_PALLINI[liv];
      let passo = degrees(diametro / RAGGI_CERCHI[liv]) * 1.15;
      let margine = min(ampiezza * 0.16, 6);
      let spazio = max(0, ampiezza - margine * 2);
      let apertura = min(spazio, (n - 1) * passo);
      for (let i = 0; i < n; i++) {
        if (n === 1) {
          gruppo[i].angolo = cat.centro;
        } else {
          gruppo[i].angolo = map(i, 0, n - 1, cat.centro - apertura / 2, cat.centro + apertura / 2);
        }
      }
    }
  }
}

// 5. DISEGNO PRINCIPALE (SI RIPETE OGNI FRAME)

function draw() {
  background(stileColore('sfondo'));
  if (!tabella || !STILE.font.urbanic) return;
  tooltipColonna = null;
  tooltipCategoria = null;
  // --- MISURE DEL LAYOUT ---
  // Pannello destro compatto (lascia spazio ai bottoni INFO/TEAM sopra e alla timeline sotto)
  let larghPannello = constrain(width * 0.25, 285, 370);
  let xPannello = width - larghPannello - 32;
  let yPannello = 76;
  let altPannello = height - 156;
  // Radar al centro
  let raggioRadar = min(width * 0.185, height * 0.27);
  let centroRadarX = width * 0.48;
  let centroRadarY = height * 0.49;
  // Colonna e titolo a bandiera a sinistra
  let larghColonna = constrain(width * 0.11, 115, 160);
  let xColonna = width * 0.12;
  let xSinistra = xColonna - larghColonna * 0.625;
  let yTitolo = 36;
  let yColonna = 134;
  let altColonna = max(220, height - 235);
  // Controlla se il mouse è sopra la colonna o sopra il titolo (per tornare alla Macro)
  mouseSuColonna = !trascinoBarra && !trascinoAnni && stileMouseSopra({
    x: xSinistra,
    y: yColonna,
    w: larghColonna * 1.25,
    h: altColonna + 24
  });
  stileFont('urbanic', 'titolo');
  let larghTitolo = max(210, textWidth(nomeRegione));
  mouseSuTitolo = !trascinoBarra && !trascinoAnni && stileMouseSopra({
    x: xSinistra,
    y: yTitolo,
    w: larghTitolo,
    h: 82
  });
  let focusSinistra = mouseSuColonna || mouseSuTitolo;
  // Controlla se il mouse è sulla lista a destra o su uno spicchio del radar
  let sitoSopraLista = focusSinistra ? null : trovaSitoNellaLista(xPannello, yPannello, larghPannello, altPannello);
  let spicchioMouse = (focusSinistra || sitoSopraLista) ? null : trovaSpicchioMouse(centroRadarX, centroRadarY, raggioRadar);
  if (sitoSopraLista) {
    categoriaAttiva = CATEGORIE.find(c => c.chiaveCSV === sitoSopraLista.macrocategoria) || null;
    tooltipCategoria = null;
  } else {
    categoriaAttiva = spicchioMouse;
  }
  // --- DISEGNO DEI VARI ELEMENTI ---
  stileTitoloPagina('UNESCO WORLD HERITAGE', nomeRegione, xSinistra, yTitolo);
  disegnaLegenda(xSinistra + larghTitolo + 28, yTitolo);
  disegnaColonnaConBarre(xColonna, yColonna, larghColonna, altColonna);
  disegnaPannelloDestro(xPannello, yPannello, larghPannello, altPannello);
  // Timeline larga in fondo alla pagina (dal bordo sinistro fino al pannello destro)
  // Timeline larga su tutta la pagina e centrata come nella Macro
  let xInizioTimeline = xSinistra;
  let xFineTimeline = xPannello + larghPannello;
  disegnaTimeline(xInizioTimeline, xFineTimeline, height - 28);

  let sitoSopraRadar = null;
  // SE PASSI SU COLONNA O TITOLO: oscura tutto il resto e illumina solo colonna e titolo
  if (focusSinistra) {
    disegnaRadar(centroRadarX, centroRadarY, raggioRadar, null, null);
    push();
    noStroke();
    stileFill('velo');
    rect(0, 0, width, height);
    pop();
    stileTitoloPagina('UNESCO WORLD HERITAGE', nomeRegione, xSinistra, yTitolo);
    disegnaColonnaConBarre(xColonna, yColonna, larghColonna, altColonna);
  }
  // ALTRIMENTI: comportamento normale del radar e della lista
  else {
    if (categoriaAttiva || sitoSopraLista) {
      push();
      noStroke();
      stileFill('velo');
      rect(0, 0, width, height);
      pop();
    }
    // Ridisegna la legenda sopra la velatura così resta ben visibile
    disegnaLegenda(xSinistra + larghTitolo + 28, yTitolo);
  }
  sitoSopraRadar = disegnaRadar(centroRadarX, centroRadarY, raggioRadar, categoriaAttiva, sitoSopraLista);
  // Scorre la lista in automatico quando tocchi un pallino sul radar
  if (sitoSopraRadar && sitoSopraRadar !== ultimoSitoRadar) {
    let altVisibile = altPannello * 0.56 - 70;
    let yCard = sitiInPericolo.indexOf(sitoSopraRadar) * 66;
    if (yCard < scrollLista || yCard + 58 > scrollLista + altVisibile) {
      scrollLista = yCard - altVisibile / 2 + 29;
    }
  }
  ultimoSitoRadar = sitoSopraRadar;
  let sitoFocus = sitoSopraLista || sitoSopraRadar;
  if (sitoFocus) {
    disegnaCardInEvidenza(xPannello, yPannello, larghPannello, altPannello, sitoFocus);
    disegnaGraficoPaesi(xPannello, yPannello, larghPannello, altPannello, sitoFocus);
  }
}
sitoAttivo = sitoSopraRadar || sitoSopraLista;
// Disegna eventuali tooltip sopra a tutto
if (tooltipColonna && !categoriaAttiva && !sitoSopraLista) {
  disegnaTooltipColonna(tooltipColonna);
}
if (tooltipCategoria && !sitoSopraLista && !focusSinistra) {
  disegnaTooltipCategoria(tooltipCategoria);
}
// Cambia forma al cursore del mouse
if (trascinoBarra || trascinoAnni) {
  cursor('grabbing');
} else if (focusSinistra || sitoSopraRadar || sitoSopraLista || tooltipColonna || tooltipCategoria || (areaTimeline && areaTimeline.sopra)) {
  cursor(HAND);
} else {
  cursor(ARROW);
}


// 6. COLONNA A SINISTRA

function disegnaColonnaConBarre(xCentro, yTop, larghezza, altezza) {
  let spessoreBase = max(18, altezza * 0.05);
  let m = stileMetricheColonna(larghezza, altezza);
  push();
  translate(xCentro, yTop);
  // 1. Disegna capitello, scanalature e piede usando direttamente style.js
  stileColonna(larghezza, altezza);
  // 2. Disegna la base rettangolare sotto il piede con il nome della regione
  noStroke();
  stileFill('tempio');
  rect(-larghezza * 0.625, altezza, larghezza * 1.25, spessoreBase);
  stileFont('demi', max(11, larghezza * 0.08));
  fill(255);
  textAlign(CENTER, CENTER);
  text(nomeRegione, 0, altezza + spessoreBase / 2);
  // 3. Disegna le 3 barre colorate dentro il fusto
  let valoreMax = max(160, totCulturali + 20, totNaturali + 20);
  let altMaxBarre = m.altezzaFusto;
  let larghBarra = max(2, m.spazioTraLinee - 3);
  let barre = [
    { nome: 'Cultural sites', tot: totCulturali, per: perCulturali, col: STILE.colori.culturale },
    { nome: 'Natural sites', tot: totNaturali, per: perNaturali, col: STILE.colori.naturale },
    { nome: 'Mixed sites', tot: totMisti, per: perMisti, col: STILE.colori.misto }
  ];
  for (let i = 0; i < 3; i++) {
    let altTot = constrain(map(barre[i].tot, 0, valoreMax, 0, altMaxBarre), 4, altMaxBarre);
    let altRosso = barre[i].per > 0 ? constrain(map(barre[i].per, 0, valoreMax, 0, altMaxBarre), 3, altTot) : 0;
    let xB = m.xInizioFusto + (i + 1) * m.spazioTraLinee + 1.5;
    let yB = m.yBotFusto - altTot;
    // Controlla se il mouse tocca questa barra
    let sopra = stileMouseSopra({ x: xCentro + xB, y: yTop + yB, w: larghBarra, h: altTot });
    if (sopra) {
      tooltipColonna = {
        area: nomeRegione,
        categoria: barre[i].nome,
        totale: barre[i].tot,
        pericolo: barre[i].per,
        colore: barre[i].col,
        x: mouseX,
        y: mouseY
      };
    }
    // Parte sicura + parte rossa in pericolo
    fill(barre[i].col);
    rect(xB, yB, larghBarra, altTot, 2, 2, 0, 0);
    if (altRosso > 0) {
      stileFill('pericolo');
      rect(xB, yB, larghBarra, altRosso, 2, 2, 0, 0);
    }
    if (sopra) {
      noFill();
      stileStroke('testo');
      strokeWeight(1.5);
      rect(xB, yB, larghBarra, altTot, 2, 2, 0, 0);
      noStroke();
    }
  }
  pop();
}

// 7. LEGENDA LIVELLI E TIMELINE IN BASSO

function disegnaLegenda(x, y) {
  push();
  let w = 246;
  let h = 56;
  stilePannello(x, y, w, h);
  noStroke();
  stileFill('secondario');
  stileFont('demi', 10);
  textAlign(LEFT, TOP);
  text('DANGER SEVERITY LEVEL', x + 15, y + 10);
  stileFont('book', 'piccolo');
  fill(225);
  textAlign(LEFT, CENTER);
  text('Low', x + 15, y + 38);
  textAlign(RIGHT, CENTER);
  text('Critical', x + w - 15, y + 38);
  for (let i = 0; i < 5; i++) {
    let px = map(i, 0, 4, x + 56, x + w - 68);
    fill(STILE.colori.livelli[i]);
    stileStroke('sfondo');
    strokeWeight(1.2);
    circle(px, y + 38, 14.5 * SCALA_PALLINI[i]);
  }
  pop();
}
function disegnaTimeline(xSinistra, xDestra, yLinea) {
  push();
  areaTimeline = null;
  if (anni.length === 0) { pop(); return; }
  let maxIndice = anni.length - 1;
  let larghezza = max(200, xDestra - xSinistra);
  let xCentro = (xSinistra + xDestra) / 2;
  let yNumeri = yLinea - 14;
  let sopra = stileMouseSopra({
    x: xSinistra - 30,
    y: yNumeri - 30,
    w: larghezza + 60,
    h: 65
  });
  areaTimeline = { xSinistra, xDestra, larghezza, sopra };
  // Avvicina dolcemente lo scorrimento all'anno più vicino
  targetScrollAnni = constrain(targetScrollAnni, 0, maxIndice);
  if (!trascinoAnni) {
    targetScrollAnni = lerp(targetScrollAnni, round(targetScrollAnni), 0.15);
  }
  scrollAnni = lerp(scrollAnni, targetScrollAnni, 0.28);
  if (abs(scrollAnni - targetScrollAnni) < 0.001) scrollAnni = targetScrollAnni;
  // Se l'anno centrale è cambiato, aggiorna i dati della pagina
  let indice = constrain(round(scrollAnni), 0, maxIndice);
  if (anni[indice] !== annoAttivo) {
    annoAttivo = anni[indice];
    aggiornaDati(annoAttivo);
  }
  // Linea orizzontale
  stroke(stileColore('tempio', 150));
  strokeWeight(1.2);
  line(xSinistra, yLinea, xDestra, yLinea);
  // Numeri degli anni scorrevoli
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(xSinistra - 10, yNumeri - 24, larghezza + 20, 42);
  drawingContext.clip();
  let passo = max(58, larghezza * 0.072);
  textAlign(CENTER, CENTER);
  for (let i = 0; i < anni.length; i++) {
    let xAnno = xCentro + (i - scrollAnni) * passo;
    if (xAnno < xSinistra - 40 || xAnno > xDestra + 40) continue;
    let distanza = abs(i - scrollAnni);
    let attivo = (i === indice && distanza < 0.55);
    let alpha = constrain(map(distanza, 0, 5, 255, 40), 25, 255);
    let col = attivo ? color(255) : stileColore('tempio');
    col.setAlpha(alpha);
    noStroke();
    stileFont(attivo ? 'demi' : 'light', attivo ? 15 : 12);
    fill(col);
    text(anni[i], xAnno, yNumeri);
  }
  drawingContext.restore();
  // Tacca centrale bianca
  stroke(255, 210);
  strokeWeight(1.5);
  line(xCentro - 12, yLinea, xCentro + 12, yLinea);
  pop();
}

// 8. RADAR CENTRALE

function trovaSpicchioMouse(cx, cy, R) {
  if (trascinoBarra || trascinoAnni) return null;
  let distanza = dist(mouseX, mouseY, cx, cy);
  let angolo = degrees(atan2(mouseY - cy, mouseX - cx));
  let dimIcona = max(22, R * 0.125);
  for (let cat of CATEGORIE) {
    let dentroSpicchio = false;
    if (distanza <= R * 1.05) {
      let diff = (angolo - cat.inizio + 360) % 360;
      if (diff >= 0 && diff <= cat.fine - cat.inizio) dentroSpicchio = true;
    }
    let rad = radians(cat.centro);
    let lx = cx + cos(rad) * (R * 1.14);
    let ly = cy + sin(rad) * (R * 1.14);
    let iy = ly - dimIcona * 0.55;
    if (sin(rad) < -0.5) iy = ly - dimIcona * 1.45;
    else if (sin(rad) > 0.5) iy = ly + dimIcona * 0.45;
    let spostX = (cos(rad) > 0.15) ? 65 : (cos(rad) < -0.15 ? -65 : 0);
    let sopraScritta = abs(mouseX - (lx + spostX)) <= 85 && abs(mouseY - (iy + dimIcona * 0.6)) <= 38;
    if (dentroSpicchio || sopraScritta) {
      tooltipCategoria = {
        titolo: cat.chiaveCSV,
        descrizione: cat.descrizione,
        conteggio: sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV).length,
        angoloCentro: cat.centro
      };
      return cat;
    }
  }
  return null;
}
function disegnaRadar(cx, cy, R, spicchioAttivo, sitoForzato) {
  let sitoToccato = null;
  let dimIcona = max(22, R * 0.125);
  if (spicchioAttivo) {
    push();
    fill(255, 16);
    stroke(255, 140);
    strokeWeight(1.5);
    arc(cx, cy, 2 * R * 1.05, 2 * R * 1.05, radians(spicchioAttivo.inizio), radians(spicchioAttivo.fine), PIE);
    pop();
  }
  // Raggi tratteggiati
  strokeWeight(1.2);
  drawingContext.setLineDash([10, 10]);
  for (let cat of CATEGORIE) {
    let attivo = spicchioAttivo && (cat === spicchioAttivo || cat.inizio === spicchioAttivo.fine);
    stroke(255, spicchioAttivo ? (attivo ? 185 : 22) : 75);
    let r = attivo ? R * 1.05 : R * 1.02;
    line(cx, cy, cx + cos(radians(cat.inizio)) * r, cy + sin(radians(cat.inizio)) * r);
  }
  // Cerchi concentrici tratteggiati
  noFill();
  drawingContext.setLineDash([14, 10]);
  for (let i = 0; i < RAGGI_CERCHI.length; i++) {
    stroke(255, spicchioAttivo ? OPACITA_CERCHI[i] * 0.30 : OPACITA_CERCHI[i]);
    strokeWeight(SPESSORE_CERCHI[i]);
    circle(cx, cy, 2 * R * RAGGI_CERCHI[i]);
  }
  drawingContext.setLineDash([]);
  // Pallini dei siti
  let diametroBase = R * 0.088;
  for (let sito of sitiInPericolo) {
    let nelSettore = !spicchioAttivo || sito.macrocategoria === spicchioAttivo.chiaveCSV;
    let r = (spicchioAttivo && sito.macrocategoria === spicchioAttivo.chiaveCSV) ? R * sito.raggio * 1.04 : R * sito.raggio;
    let px = cx + cos(radians(sito.angolo)) * r;
    let py = cy + sin(radians(sito.angolo)) * r;
    let diametro = diametroBase * SCALA_PALLINI[sito.livello];
    if (!trascinoBarra && !trascinoAnni && dist(mouseX, mouseY, px, py) <= diametro / 2) {
      sitoToccato = sito;
    }
    let acceso = (sitoAttivo === sito || sitoForzato === sito);
    let col = color(sito.colorePallino);
    col.setAlpha(nelSettore || acceso ? 255 : 35);
    if (acceso) {
      stroke(255);
      strokeWeight(2.5);
      fill(col);
      circle(px, py, diametro * 1.25);
    } else {
      stroke(stileColore('sfondo', nelSettore ? 255 : 40));
      strokeWeight(1.5);
      fill(col);
      circle(px, py, diametro);
    }
  }
  // Icone ed etichette esterne
  for (let cat of CATEGORIE) {
    let rad = radians(cat.centro);
    let cosA = cos(rad);
    let sinA = sin(rad);
    let lx = cx + cosA * (R * 1.14);
    let ly = cy + sinA * (R * 1.14);
    let allineaX = (cosA > 0.15) ? LEFT : (cosA < -0.15 ? RIGHT : CENTER);
    let iy = ly - dimIcona * 0.55;
    if (sinA < -0.5) iy = ly - dimIcona * 1.45;
    else if (sinA > 0.5) iy = ly + dimIcona * 0.45;
    let visibile = !spicchioAttivo || spicchioAttivo === cat;
    let hover = (spicchioAttivo === cat);
    let col = hover ? stileColore('testo') : color('#EBF0F7');
    col.setAlpha(visibile ? 255 : 40);
    let scala = hover ? dimIcona * 1.15 : dimIcona;
    let size = max(11.5, R * 0.052) * (hover ? 1.14 : 1);
    let iconX = lx + (allineaX === LEFT ? scala * 0.5 : (allineaX === RIGHT ? -scala * 0.5 : 0));
    disegnaIcona(cat.icona, iconX, iy, scala, col);
    push();
    noStroke();
    fill(col);
    stileFont(hover ? 'demi' : 'book', size);
    textAlign(allineaX, TOP);
    textLeading(size * 1.18);
    text(cat.testo, lx, iy + scala * 0.65);
    pop();
  }
  return sitoToccato;
}

// 9. PANNELLO DESTRO (GRADUATORIA + GRAFICO PAESI)

function trovaSitoNellaLista(x, y, w, hTotale) {
  if (trascinoBarra || trascinoAnni) return null;
  let yLista = y + 60;
  let altLista = hTotale * 0.56 - 70;
  let larghCard = w - 38;
  if (!stileMouseSopra({ x: x + 16, y: yLista, w: larghCard, h: altLista })) return null;
  for (let i = 0; i < sitiInPericolo.length; i++) {
    let yCard = yLista + i * 66 - scrollLista;
    if (mouseY >= yCard && mouseY <= yCard + 58) return sitiInPericolo[i];
  }
  return null;
}
function disegnaCard(sito, x, yCard, larghCard, accesa) {
  let colSfondo = color(sito.colorePallino);
  colSfondo.setAlpha(accesa ? 245 : 155);
  fill(colSfondo);
  stroke(accesa ? color(255) : color(sito.colorePallino));
  strokeWeight(2);
  rect(x + 16, yCard, larghCard, 58, 9);
  // Cerchio posizione
  fill(sito.colorePallino);
  stroke(255, 210);
  strokeWeight(1.4);
  circle(x + 36, yCard + 29, 28);
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  stileFont('bold', 13);
  text('#' + sito.posizione, x + 36, yCard + 29);
  // Nome del sito centrato (rimpicciolisce se troppo lungo)
  let xTesto = x + 58;
  let larghTesto = larghCard - 50;
  let centroX = xTesto + larghTesto / 2;
  let size = 14.5;
  stileFont('demi', size);
  while (size > 10.5 && textWidth(sito.nome) > larghTesto * 1.8) {
    size -= 0.5;
    textSize(size);
  }
  textAlign(CENTER, CENTER);
  textLeading(size * 1.1);
  text(sito.nome, xTesto, yCard + 18, larghTesto);
  // Pallino categoria + Stato e Score centrati
  stileFont('book', 11.5);
  let info = sito.stato + '  •  Score ' + sito.score.toFixed(2);
  let xPallino = max(xTesto + 6, centroX - textWidth(info) / 2 - 8);
  fill(sito.coloreCategoria);
  stroke(255, 210);
  strokeWeight(1.2);
  circle(xPallino, yCard + 44, 10);
  noStroke();
  fill(255);
  textAlign(LEFT, CENTER);
  text(info, xPallino + 10, yCard + 44);
}
function disegnaPannelloDestro(x, y, w, hTotale) {
  let altAlto = hTotale * 0.56;
  push();
  stilePannello(x, y, w, altAlto, 14);
  // Numero e titoli in alto
  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  stileFont('bold', 34);
  text(sitiInPericolo.length, x + 18, y + 10);
  stileFont('demi', 17.5);
  text('Sites in Danger', x + 78, y + 12);
  stileFont('book', 11.5);
  stileFill('secondario');
  text('Graduatoria per indice di gravità (Score)', x + 78, y + 35);
  // Lista scorrevole
  let yLista = y + 60;
  let altLista = altAlto - 70;
  let larghCard = w - 38;
  let altTotale = max(0, sitiInPericolo.length * 66 - 8);
  maxScrollLista = max(0, altTotale - altLista);
  scrollLista = constrain(scrollLista, 0, maxScrollLista);
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(x + 14, yLista, larghCard + 4, altLista);
  drawingContext.clip();
  let dentroLista = stileMouseSopra({ x: x + 16, y: yLista, w: larghCard, h: altLista });
  for (let i = 0; i < sitiInPericolo.length; i++) {
    let sito = sitiInPericolo[i];
    let yCard = yLista + i * 66 - scrollLista;
    let sopra = !trascinoBarra && !trascinoAnni && dentroLista && mouseY >= yCard && mouseY <= yCard + 58;
    disegnaCard(sito, x, yCard, larghCard, sitoAttivo === sito || sopra);
  }
  drawingContext.restore();
  // Barra di scorrimento a destra
  if (maxScrollLista > 0) {
    let xBarra = x + w - 16;
    fill(255, 30);
    rect(xBarra, yLista, 7, altLista, 4);
    let altCursore = max(24, altLista * (altLista / altTotale));
    let yCursore = yLista + (scrollLista / maxScrollLista) * (altLista - altCursore);
    boxBarra = { x: xBarra, y: yLista, h: altLista, altCursore };
    fill(trascinoBarra ? 255 : color(255, 180));
    rect(xBarra, yCursore, 7, altCursore, 4);
  }
  pop();
  disegnaGraficoPaesi(x, y, w, hTotale, sitoAttivo);
}
function disegnaCardInEvidenza(x, y, w, hTotale, sito) {
  let indice = sitiInPericolo.indexOf(sito);
  if (indice === -1) return;
  let yLista = y + 60;
  let altLista = hTotale * 0.56 - 70;
  let larghCard = w - 38;
  let yCard = yLista + indice * 66 - scrollLista;
  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(x + 14, yLista, larghCard + 4, altLista);
  drawingContext.clip();
  disegnaCard(sito, x, yCard, larghCard, true);
  drawingContext.restore();
  pop();
}
function disegnaGraficoPaesi(x, y, w, hTotale, sitoFocus) {
  let spazio = 12;
  let altAlto = hTotale * 0.56;
  let altMax = hTotale - altAlto - spazio;
  let yBox = y + altAlto + spazio;
  let numPaesi = max(1, listaPaesi.length);
  let altBox = min(altMax, 50 + numPaesi * 26);
  push();
  fill(sitoFocus ? stileColore('sfondo', 235) : color(...STILE.colori.pannello));
  stroke(255, sitoFocus ? 120 : 70);
  strokeWeight(1.2);
  rect(x, yBox, w, altBox, 14);
  // Cerchio "i" info
  let infoX = x + 20;
  let infoY = yBox + 20;
  let sopraInfo = dist(mouseX, mouseY, infoX, infoY) <= 13;
  fill(sopraInfo ? 255 : color(255, 25));
  stroke(255, 200);
  strokeWeight(1.2);
  circle(infoX, infoY, 18);
  noStroke();
  fill(sopraInfo ? stileColore('sfondo') : 255);
  textAlign(CENTER, CENTER);
  stileFont('bold', 11);
  text('i', infoX, infoY);
  textAlign(LEFT, CENTER);
  stileFont('demi', 12);
  fill(245);
  text('Paesi con più siti in pericolo', x + 36, infoY);
  // Barre orizzontali
  let yBarre = yBox + 40;
  let altRiga = (altBox - 46) / numPaesi;
  let maxSiti = listaPaesi.length > 0 ? Math.max(...listaPaesi.map(c => c.totale)) : 1;
  let scalaMax = max(maxSiti, 5);
  let xFine = x + w - 32;
  let larghMax = w - 170;
  let statiFocus = sitoFocus ? sitoFocus.stato.split(',').map(s => accorciaNomeStato(s.trim())) : [];
  for (let i = 0; i < listaPaesi.length; i++) {
    let riga = listaPaesi[i];
    let yRiga = yBarre + i * altRiga + altRiga / 2;
    let largh = map(riga.totale, 0, scalaMax, 4, larghMax);
    let alt = min(10, altRiga * 0.50);
    let acceso = statiFocus.includes(riga.paese);
    let alpha = sitoFocus ? (acceso ? 255 : 55) : 230;
    noStroke();
    fill(acceso ? stileColore('testo') : color(255, alpha));
    textAlign(LEFT, CENTER);
    stileFont(acceso ? 'demi' : 'book', 11.5);
    text(riga.paese, x + 16, yRiga);
    fill(acceso ? '#ff6b5b' : color(240, alpha));
    rect(xFine - largh, yRiga - alt / 2, largh, alt, 2);
    fill(acceso ? stileColore('testo') : color(255, alpha));
    stileFont('bold', 11.5);
    text(riga.totale, xFine + 8, yRiga);
  }
  if (sopraInfo) {
    stileTooltip(x + 12, infoY + 14, w - 24, 50, 8);
    noStroke();
    fill(255);
    textAlign(LEFT, TOP);
    stileFont('demi', 11.5);
    text(`Totale ${nomeRegione}: ${sitiInPericolo.length} siti in pericolo`, x + 20, infoY + 20);
    stileFont('book', 11.5);
    stileFill('secondario');
    text(`Distribuiti in ${listaPaesi.length} Stati membri UNESCO`, x + 20, infoY + 38);
  }
  pop();
}

// 10. TOOLTIP

function disegnaTooltipColonna(info) {
  push();
  let sicuri = max(0, info.totale - info.pericolo);
  let w = 276, h = 162;
  let x = constrain(info.x + 16, 16, width - w - 16);
  let y = constrain(info.y - h / 2, 16, height - h - 16);
  stileTooltip(x, y, w, h);
  stileDivisore(x + 16, y + 58, x + w - 16);
  noStroke();
  textAlign(LEFT, TOP);
  stileFont('book', 'minuscolo');
  stileFill('sopratitolo');
  text('REGION & CATEGORY', x + 16, y + 14);
  fill(info.colore);
  circle(x + 21, y + 39, 8);
  stileFont('demi', 13.5);
  fill(255);
  text((info.area + ' · ' + info.categoria).toUpperCase(), x + 34, y + 31);
  stileFont('book', 'minuscolo');
  stileFill('sopratitolo');
  text('UNESCO HERITAGE SITES', x + 16, y + 68);
  stileFont('bold', 30);
  fill(255);
  let strTot = str(info.totale);
  text(strTot, x + 16, y + 82);
  stileFont('book', 12);
  stileFill('secondario');
  text('total sites', x + 40 + textWidth(strTot) + 8, y + 97);
  fill(info.colore);
  circle(x + 20, y + 132, 6.5);
  stileFont('book', 'piccolo');
  stileFill('etichetta');
  text(sicuri + ' safe', x + 30, y + 125);
  fill('#ff5a49');
  circle(x + 108, y + 132, 6.5);
  stileFill(info.pericolo > 0 ? 'pericoloLeggibile' : 'sopratitolo');
  text(info.pericolo + ' in danger', x + 118, y + 125);
  pop();
}
function disegnaTooltipCategoria(info) {
  push();
  let w = 265, h = 122;
  let rad = radians(info.angoloCentro);
  let x = constrain(mouseX + (cos(rad) > 0 ? -w - 22 : 22), 16, width - w - 16);
  let y = constrain(mouseY + (sin(rad) > 0 ? -h - 16 : 16), 16, height - h - 16);
  fill(12, 18, 30, 185);
  stroke(stileColore('testo', 150));
  strokeWeight(1);
  rect(x, y, w, h, 10);
  noStroke();
  textAlign(LEFT, TOP);
  stileFont('demi', 'legenda');
  stileFill('testo');
  text(info.titolo.toUpperCase(), x + 14, y + 12, w - 28);
  stileFont('book', 'piccolo');
  fill(230, 236, 244);
  textLeading(14);
  text(info.descrizione, x + 14, y + 34, w - 28);
  stileFill('pericoloLeggibile');
  stileFont('demi', 10.5);
  text(info.conteggio + (info.conteggio === 1 ? ' site affected in ' : ' sites affected in ') + nomeRegione, x + 14, y + 96);
  pop();
}

// 11. EVENTI DEL MOUSE

function mousePressed() {
  // 1. Trascinamento timeline
  if (areaTimeline && areaTimeline.sopra) {
    trascinoAnni = true;
    vecchioMouseX = mouseX;
    return;
  }
  // 2. Trascinamento barra graduatoria
  if (boxBarra && stileMouseSopra({ x: boxBarra.x - 6, y: boxBarra.y, w: 19, h: boxBarra.h })) {
    trascinoBarra = true;
    aggiornaScrollBarra();
    return;
  }
  // 3. Click su colonna o titolo -> torna alla pagina Macro
  if (mouseSuColonna || mouseSuTitolo) {
    window.location.href = 'macro.html';
    return;
  }
  // 4. Click su un sito -> apre la pagina Micro
  if (sitoAttivo) {
    window.location.href = 'micro.html?id=' + encodeURIComponent(sitoAttivo.id) + '&area=' + encodeURIComponent(codiceRegione);
  }
}
function mouseDragged() {
  if (trascinoAnni && anni.length > 1 && areaTimeline) {
    let spostamento = mouseX - vecchioMouseX;
    vecchioMouseX = mouseX;
    let passo = max(58, areaTimeline.larghezza * 0.072);
    targetScrollAnni = constrain(targetScrollAnni - spostamento / passo, 0, anni.length - 1);
    scrollAnni = targetScrollAnni;
    return;
  }
  if (trascinoBarra) aggiornaScrollBarra();
}
function mouseReleased() {
  trascinoAnni = false;
  trascinoBarra = false;
}
function aggiornaScrollBarra() {
  if (!boxBarra) return;
  let corsa = boxBarra.h - boxBarra.altCursore;
  if (corsa <= 0) return;
  let pos = constrain(mouseY - boxBarra.y - boxBarra.altCursore / 2, 0, corsa);
  scrollLista = (pos / corsa) * maxScrollLista;
}
function mouseWheel(event) {
  if (areaTimeline && areaTimeline.sopra && anni.length > 1) {
    let passo = constrain(abs(event.delta) / 50, 0.35, 2.2) * Math.sign(event.delta);
    targetScrollAnni = constrain(targetScrollAnni + passo, 0, anni.length - 1);
    return false;
  }
  let larghPannello = constrain(width * 0.25, 285, 370);
  if (mouseX >= width - larghPannello - 32 && maxScrollLista > 0) {
    scrollLista = constrain(scrollLista + event.delta * 0.6, 0, maxScrollLista);
    return false;
  }
}

// 12. ICONE DELLE 8 CATEGORIE

function disegnaIcona(tipo, x, y, dimensione, colore) {
  let sfondo = stileColore('sfondo');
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
    fill(sfondo);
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
    fill(sfondo);
    circle(-18, 26, 14);
    circle(30, 32, 9);
  }
  if (tipo === 'clima') {
    circle(-22, 10, 40);
    circle(0, -4, 48);
    rect(-42, 10, 60, 20, 10);
    fill(sfondo);
    rect(18, -50, 26, 74, 13);
    circle(31, 30, 34);
    fill(colore);
    rect(23, -45, 16, 64, 8);
    circle(31, 30, 24);
    fill(sfondo);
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