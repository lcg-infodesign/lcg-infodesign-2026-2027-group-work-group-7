
// 1. IMPOSTAZIONI GENERALI E DATI DEL RADAR

// Nomi completi delle macro-regioni mostrati nel titolo
const NOMI_REGIONI = {
  EUR: 'EUROPE',
  AMR: 'AMERICAS',
  APA: 'ASIA AND PACIFIC',
  AFR: 'AFRICA',
  ARB: 'ARAB STATES'
};

// Parametri dei 5 cerchi concentrici del radar (dal più interno al più esterno)
const RAGGI_CERCHI = [0.28, 0.46, 0.64, 0.82, 1.0];
const OPACITA_CERCHI = [40, 50, 60, 70, 80];
const SPESSORE_CERCHI = [1, 1.3, 1.7, 2.1, 2.3];
const SCALA_PALLINI = [0.58, 0.76, 0.96, 1.20, 1.48];

// Le 8 categorie di pericolo disposte intorno al radar
const CATEGORIE_RADAR = [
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

// 2. VARIABILI DI STATO (DATI E INTERAZIONE)
let tabellaUnesco;
let codiceRegione = 'AFR'; // Regione predefinita

let datiColonna = {
  etichetta: 'AFRICA',
  culturali: 0, naturali: 0, misti: 0,
  culturaliPericolo: 0, naturaliPericolo: 0, mistiPericolo: 0
};

let sitiInPericolo = []; // Elenco dei siti sul radar e nella graduatoria
let classificaPaesi = []; // Classifica dei Paesi più colpiti

// Variabili per mouse, hover e scorrimento
let sitoEvidenziato = null;
let sitoCliccato = null;
let ultimoSitoRadar = null;
let tooltipColonna = null;
let tooltipCategoria = null;
let categoriaAttiva = null;
let hoverColonna = false;

// Variabili per la timeline sotto la colonna
let anniDisponibili       = [];
let annoSelezionato       = 2026;
let scrollTimeline        = 0;
let targetScrollTimeline  = null;
let trascinandoTimeline   = false;
let ultimoMouseXTimeline  = 0;
let timelineBounds        = null;
let larghColonnaCorrente  = 150;


let scorrimentoLista = 0;
let scorrimentoMassimo = 0;
let trascinandoBarra = false;
let barraInfo = null;

async function setup() {
  createCanvas(windowWidth, windowHeight - stileAltezzaNav());

  let areaScelta = new URLSearchParams(window.location.search).get('area');
  if (areaScelta && NOMI_REGIONI[areaScelta.toUpperCase()]) {
    codiceRegione = areaScelta.toUpperCase();
  }

  tabellaUnesco = await loadTable('assets/dataset.csv', ',', 'header');
  await caricaFontStile();

  let anniTrovati = new Set();
  for (let r = 0; r < tabellaUnesco.getRowCount(); r++) {
    if (tabellaUnesco.getString(r, 'Region_Code').trim() !== codiceRegione) continue;
    let annoNum = parseInt(String(tabellaUnesco.getString(r, 'Year_Inscription') || '').trim(), 10);
    if (!Number.isNaN(annoNum)) anniTrovati.add(annoNum);
  }

  anniDisponibili = anniTrovati.size > 0 ? Array.from(anniTrovati).sort((a, b) => a - b) : [];
  annoSelezionato = anniDisponibili[anniDisponibili.length - 1];
  scrollTimeline  = anniDisponibili.length - 1;

  preparaDati(codiceRegione, annoSelezionato);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight - stileAltezzaNav());
}

function preparaDati(regione, annoLimite) {
  datiColonna.etichetta         = NOMI_REGIONI[regione] || regione;
  datiColonna.culturali         = 0;
  datiColonna.naturali          = 0;
  datiColonna.misti             = 0;
  datiColonna.culturaliPericolo = 0;
  datiColonna.naturaliPericolo  = 0;
  datiColonna.mistiPericolo     = 0;

  sitiInPericolo = [];
  let conteggioPerStato = {};

  for (let r = 0; r < tabellaUnesco.getRowCount(); r++) {
    if (tabellaUnesco.getString(r, 'Region_Code').trim() !== regione) continue;

    let annoNum = parseInt(String(tabellaUnesco.getString(r, 'Year_Inscription') || '').trim(), 10);
    if (!Number.isNaN(annoNum) && annoLimite !== undefined && annoNum > annoLimite) continue;

    let categoria  = tabellaUnesco.getString(r, 'Category').trim();
    let inPericolo = tabellaUnesco.getString(r, 'Danger').trim().toUpperCase() === 'TRUE';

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

    if (inPericolo) {
      let stato     = tabellaUnesco.getString(r, 'States_Parties').trim();
      let punteggio = parseFloat(tabellaUnesco.getString(r, 'Danger_Severity_Score').replace(',', '.')) || 3.0;

      let livello = 0;
      if (punteggio >= 4.0)      livello = 4;
      else if (punteggio >= 3.5) livello = 3;
      else if (punteggio >= 3.1) livello = 2;
      else if (punteggio >= 2.7) livello = 1;

      let nomeColoreCategoria = 'culturale';
      if (categoria === 'Natural') nomeColoreCategoria = 'naturale';
      if (categoria === 'Mixed')   nomeColoreCategoria = 'misto';

      sitiInPericolo.push({
        id:              tabellaUnesco.getString(r, 'ID').trim(),
        nome:            tabellaUnesco.getString(r, 'Name').trim(),
        stato:           stato,
        macrocategoria:  tabellaUnesco.getString(r, 'Danger_Primary_Macrocategory').trim(),
        punteggio:       punteggio,
        livello:         livello,
        colorePallino:   STILE.colori.livelli[livello],
        coloreCategoria: STILE.colori[nomeColoreCategoria],
        angolo:          -90,
        raggio:          RAGGI_CERCHI[livello]
      });

      for (let s of stato.split(',')) {
        let nomePulito = abbreviaNomeStato(s.trim());
        conteggioPerStato[nomePulito] = (conteggioPerStato[nomePulito] || 0) + 1;
      }
    }
  }

  sitiInPericolo.sort((a, b) => b.punteggio - a.punteggio);
  sitiInPericolo.forEach((sito, i) => sito.posizione = i + 1);

  calcolaSpicchiRadar();

  classificaPaesi = Object.entries(conteggioPerStato)
    .map(([paese, totale]) => ({ paese, totale }))
    .sort((a, b) => b.totale - a.totale);
}

function calcolaSpicchiRadar() {
  let aperturaNecessaria = [];
  let sommaNecessaria = 0;

  for (let cat of CATEGORIE_RADAR) {
    let gradiRichiesti = 0;

    for (let liv = 0; liv <= 4; liv++) {
      let n = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV && s.livello === liv).length;
      if (n > 0) {
        let diametroRelativo = 0.092 * SCALA_PALLINI[liv];
        let passoAngolare    = degrees(diametroRelativo / RAGGI_CERCHI[liv]) * 1.15;
        let ingombroCerchio  = (n - 1) * passoAngolare + degrees(diametroRelativo / RAGGI_CERCHI[liv]) + 8;
        gradiRichiesti = max(gradiRichiesti, ingombroCerchio);
      }
    }

    aperturaNecessaria.push(gradiRichiesti);
    sommaNecessaria += gradiRichiesti;
  }

  let spazioAvanzato   = max(0, 360 - sommaNecessaria);
  let bonusPerSpicchio = spazioAvanzato / CATEGORIE_RADAR.length;
  let fattoreScala     = sommaNecessaria > 360 ? 360 / sommaNecessaria : 1;
  let angoloCorrente   = -112.5;

  for (let c = 0; c < CATEGORIE_RADAR.length; c++) {
    let cat      = CATEGORIE_RADAR[c];
    let ampiezza = (aperturaNecessaria[c] * fattoreScala) + bonusPerSpicchio;

    cat.angoloInizio = angoloCorrente;
    cat.angoloFine   = angoloCorrente + ampiezza;
    cat.angoloCentro = angoloCorrente + ampiezza / 2;
    angoloCorrente  += ampiezza;
  }

  // Ruota automaticamente il grafico se un glifo cade nella zona della legenda (-155° .. -100°)
  let rotazioneExtra = 0;
  for (let cat of CATEGORIE_RADAR) {
    let a = ((cat.angoloCentro + 180) % 360 + 360) % 360 - 180; // normalizza tra -180 e +180
    if (a > -155 && a < -100) {
      rotazioneExtra = -100 - a; // sposta il glifo subito a destra della legenda
      break;
    }
  }

  // Applica l'eventuale rotazione a spicchi e pallini
  for (let c = 0; c < CATEGORIE_RADAR.length; c++) {
    let cat = CATEGORIE_RADAR[c];
    cat.angoloInizio += rotazioneExtra;
    cat.angoloFine   += rotazioneExtra;
    cat.angoloCentro += rotazioneExtra;

    let ampiezza = cat.angoloFine - cat.angoloInizio;

    for (let liv = 0; liv <= 4; liv++) {
      let gruppo = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV && s.livello === liv);
      let n = gruppo.length;
      if (n === 0) continue;

      let diametroRelativo = 0.092 * SCALA_PALLINI[liv];
      let passoAngolare    = degrees(diametroRelativo / RAGGI_CERCHI[liv]) * 1.15;
      let margineRaggio    = min(ampiezza * 0.16, 6);
      let spazioMax        = max(0, ampiezza - margineRaggio * 2);
      let aperturaTotale   = min(spazioMax, (n - 1) * passoAngolare);

      let inizioUtile = cat.angoloCentro - aperturaTotale / 2;
      let fineUtile   = cat.angoloCentro + aperturaTotale / 2;

      for (let i = 0; i < n; i++) {
        gruppo[i].angolo = (n === 1) ? cat.angoloCentro : map(i, 0, n - 1, inizioUtile, fineUtile);
      }
    }
  }
}


function abbreviaNomeStato(nome) {
  if (nome === 'Democratic Republic of the Congo') return 'DR Congo';
  if (nome === 'United Republic of Tanzania') return 'Tanzania';
  if (nome === 'Central African Republic') return 'Central African Rep.';
  return nome;
}
function draw() {
  background(stileColore('sfondo'));
  if (!tabellaUnesco || !STILE.font.urbanic) return;

  tooltipColonna   = null;
  tooltipCategoria = null;

  // Misure principali del layout
  let larghPannello = constrain(width * 0.25, 285, 380);
  let xPannello     = width - larghPannello - 36;
  let yPannello     = height * 0.06;
  let altPannello   = height * 0.88;

  let raggioRadar   = min(width * 0.195, height * 0.295);
  let centroRadarX  = width * 0.46;
  let centroRadarY  = height * 0.45;

  let xColonna         = width * 0.11;
  let yColonna         = height * 0.20;
  let larghColonna     = constrain(width * 0.115, 120, 170);
  let altColonna       = height * 0.57;
  larghColonnaCorrente = larghColonna;


  // Controlla se il mouse è sopra l'intera colonna (dal capitello alla base)
  hoverColonna = !trascinandoBarra && stileMouseSopra({
    x: xColonna - larghColonna * 0.65,
    y: yColonna,
    w: larghColonna * 1.30,
    h: altColonna + max(18, altColonna * 0.05)
  });

  // 1. Controlla se il mouse è su una card della lista o su uno spicchio del radar
  let sitoSopraLista   = (hoverColonna) ? null : trovaSitoSopraLista(xPannello, yPannello, larghPannello, altPannello);
  let spicchioDalMouse = (hoverColonna || sitoSopraLista) ? null : trovaSpicchioAttivo(centroRadarX, centroRadarY, raggioRadar);

  if (sitoSopraLista) {
    categoriaAttiva  = CATEGORIE_RADAR.find(c => c.chiaveCSV === sitoSopraLista.macrocategoria) || null;
    tooltipCategoria = null;
  } else {
    categoriaAttiva  = spicchioDalMouse;
  }

  // 2. Disegna titolo centrato sulla colonna, legenda, colonna e pannello destro
  disegnaTitoloColonna(xColonna);
  disegnaLegendaPericolo();
  disegnaColonna(xColonna, yColonna, larghColonna, altColonna);
  disegnaTimelineColonna(xColonna, yColonna + altColonna + max(18, altColonna * 0.05), larghColonna);
  disegnaPannelloDestro(xPannello, yPannello, larghPannello, altPannello);

  let sitoSopraRadar = null;

   // 3. CASO A: Hover sull'intera colonna -> oscura tutto il resto e lascia vivi colonna + titolo
  if (hoverColonna) {
    disegnaRadar(centroRadarX, centroRadarY, raggioRadar, null, null);

    push();
    noStroke();
    stileFill('velo');
    rect(0, 0, width, height);
    pop();

    // Ridisegna colonna e titolo in primo piano sopra la velatura
    disegnaTitoloColonna(xColonna);
    disegnaColonna(xColonna, yColonna, larghColonna, altColonna);
    disegnaTimelineColonna(xColonna, yColonna + altColonna + max(18, altColonna * 0.05), larghColonna);

  }

  // 4. CASO B: Hover normale su radar o lista -> la velatura lascia vivo il radar
  else {
    if (categoriaAttiva || sitoSopraLista) {
      push();
      noStroke();
      stileFill('velo');
      rect(0, 0, width, height);
      pop();
    }

    sitoSopraRadar = disegnaRadar(centroRadarX, centroRadarY, raggioRadar, categoriaAttiva, sitoSopraLista);

    // Scorre automaticamente la lista quando passi su un pallino del radar
    if (sitoSopraRadar && sitoSopraRadar !== ultimoSitoRadar) {
      let altListaVisibile = altPannello * 0.58 - 82;
      let yCardNellaLista  = sitiInPericolo.indexOf(sitoSopraRadar) * 78;

      if (yCardNellaLista < scorrimentoLista || yCardNellaLista + 68 > scorrimentoLista + altListaVisibile) {
        scorrimentoLista = yCardNellaLista - altListaVisibile / 2 + 34;
      }
    }
    ultimoSitoRadar = sitoSopraRadar;

    // Ridisegna in primo piano la scheda selezionata e il grafico Paesi
    let sitoFocus = sitoSopraLista || sitoSopraRadar;
    if (sitoFocus) {
      disegnaCardInEvidenza(xPannello, yPannello, larghPannello, altPannello, sitoFocus);
      disegnaGraficoPaesi(xPannello, yPannello, larghPannello, altPannello, sitoFocus);
    }
  }

  sitoEvidenziato = sitoSopraRadar || sitoSopraLista || sitoCliccato;

  // 5. Mostra i tooltip in primo piano
  if (tooltipColonna && !categoriaAttiva && !sitoSopraLista) {
    disegnaTooltipColonna(tooltipColonna);
  }
  if (tooltipCategoria && !sitoSopraLista && !hoverColonna) {
    disegnaTooltipCategoria(tooltipCategoria);
  }

  // 6. Aggiorna la forma del cursore
  if (trascinandoBarra) {
    cursor('grabbing');
  } else if (sitoSopraRadar || sitoSopraLista || tooltipColonna || tooltipCategoria) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

function disegnaTitoloColonna(xCentro) {
  let yTop = STILE.misure.margineY; // Stessa altezza della legenda (42px)
  push();
  noStroke();
  textAlign(CENTER, TOP);

  stileFont('demi', 'sopratitolo');
  stileFill('sopratitolo');
  text('UNESCO WORLD HERITAGE', xCentro, yTop);

  stileFont('urbanic', 'titolo');
  stileFill('testo');
  text(datiColonna.etichetta, xCentro, yTop + 16);
  pop();
}

// 6. COLONNA ARCHITETTONICA A SINISTRA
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
  stileFill('tempio');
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
  vertex(wSopra, yCorpo);
  vertex(wMeta, yMeta);
  vertex(wSotto, yFineCorpo);
  vertex(-wSotto, yFineCorpo);
  vertex(-wMeta, yMeta);
  endShape(CLOSE);
  stileFill('sfondo');
  rect(-(wSopra + wSotto) / 2, yCorpo + (yFineCorpo - yCorpo) * 0.35, wSopra + wSotto, stacco);
  stileFill('tempio');
  let wCollarino = (wSopra + wSotto) - larghezza * 0.09;
  rect(-wCollarino / 2, yFineCorpo + stacco, wCollarino, altCapitello * 0.12);
  // Scanalature verticali del fusto
  stileStroke('tempio');
  strokeWeight(max(1.5, larghezza * 0.01875));
  let larghLinee = larghezza / 2;
  let xInizioLinee = -larghLinee / 2;
  let spazioLinee = larghLinee / 5;
  for (let j = 0; j < 6; j++) {
    let xL = xInizioLinee + j * spazioLinee;
    line(xL, yInizioFusto + stacco, xL, yFineFusto + 3);
  }
  // Le 3 barre interne (Cultural, Natural, Mixed + quota rossa in pericolo)
  noStroke();
  let valoreMax = max(160, datiColonna.culturali + 20, datiColonna.naturali + 20);
  let altMaxBarre = (yFineFusto + 3) - (yInizioFusto + stacco);
  let larghBarra = max(2, spazioLinee - 3);
  let serie = [
  { tipo: 'Cultural', nome: 'Cultural sites', tot: datiColonna.culturali, per: datiColonna.culturaliPericolo, col: STILE.colori.culturale },
  { tipo: 'Natural',  nome: 'Natural sites',  tot: datiColonna.naturali,  per: datiColonna.naturaliPericolo,  col: STILE.colori.naturale },
  { tipo: 'Mixed',    nome: 'Mixed sites',    tot: datiColonna.misti,     per: datiColonna.mistiPericolo,     col: STILE.colori.misto }
];

for (let b = 0; b < 3; b++) {
  let altTot   = constrain(map(serie[b].tot, 0, valoreMax, 0, altMaxBarre), 4, altMaxBarre);
  let altRosso = serie[b].per > 0 ? constrain(map(serie[b].per, 0, valoreMax, 0, altMaxBarre), 3, altTot) : 0;
  let xB       = xInizioLinee + (b + 1) * spazioLinee + 1.5;
  let yB       = yFineFusto + 4 - altTot;

  let sopraBarra = stileMouseSopra({ x: xCentro + xB, y: yTop + yB, w: larghBarra, h: altTot });
  if (sopraBarra) {
    categoriaColonnaAttiva = serie[b].tipo;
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
    fill(serie[b].col);
    rect(xB, yB, larghBarra, altTot, 2, 2, 0, 0);
    if (altRosso > 0) {
      stileFill('pericolo');
      rect(xB, yB, larghBarra, altRosso, 2, 2, 0, 0);
    }
    if (sopraBarra) {
      noFill();
      stileStroke('testo');
      strokeWeight(1.5);
      rect(xB, yB, larghBarra, altTot, 2, 2, 0, 0);
      noStroke();
    }
  }
  // Piede e basamento
  stileFill('tempio');
  let y0 = yFineFusto;
  let w1 = larghezza * 0.60;
  rect(-w1 / 2, y0, w1, 6);
  quad(-w1 * 0.46, y0 + 9, w1 * 0.46, y0 + 9, larghCapitello * 0.40, y0 + 22, -larghCapitello * 0.40, y0 + 22);
  rect(-larghCapitello * 0.42, y0 + 25, larghCapitello * 0.84, 6);
  rect(-larghezza * 0.625, altezza, larghezza * 1.25, spessoreBase);
  stileFont('demi', max(11, larghezza * 0.08));
  fill(255);
  textAlign(CENTER, CENTER);
  text(datiColonna.etichetta, 0, altezza + spessoreBase / 2);
  pop();
}
// 7. LEGENDA LIVELLI DI PERICOLOSITÀ (SOPRA IL RADAR)
function disegnaTimelineColonna(xCentro, yFineBase, larghezzaColonna) {
  push();
  timelineBounds = null;
  if (!anniDisponibili || anniDisponibili.length === 0) {
    pop();
    return;
  }

  let maxIndice = anniDisponibili.length - 1;
  let metaLargh = larghezzaColonna * 0.72;
  let xSinistra = xCentro - metaLargh;
  let xDestra   = xCentro + metaLargh;
  let yLinea    = yFineBase + 38;
  let yNumeri   = yLinea - 14;

  let sopraTimeline = stileMouseSopra({
    x: xSinistra - 24,
    y: yNumeri - 22,
    w: (xDestra - xSinistra) + 48,
    h: 54
  });

  timelineBounds = { xSinistra, xDestra, yNumeri, yLinea, sopraTimeline };

  if (targetScrollTimeline === null) targetScrollTimeline = scrollTimeline;
  targetScrollTimeline = constrain(targetScrollTimeline, 0, maxIndice);

  if (!trascinandoTimeline && maxIndice > 0) {
    targetScrollTimeline = lerp(targetScrollTimeline, round(targetScrollTimeline), 0.14);
  }

  scrollTimeline = lerp(scrollTimeline, targetScrollTimeline, 0.28);
  if (abs(scrollTimeline - targetScrollTimeline) < 0.001) scrollTimeline = targetScrollTimeline;
  scrollTimeline = constrain(scrollTimeline, 0, maxIndice);

  let indiceCentrale = constrain(round(scrollTimeline), 0, maxIndice);
  let annoAttivo     = anniDisponibili[indiceCentrale];

  if (annoAttivo !== annoSelezionato) {
    annoSelezionato = annoAttivo;
    preparaDati(codiceRegione, annoSelezionato);
  }

  stroke(stileColore('tempio', 160));
  strokeWeight(1.2);
  line(xSinistra, yLinea, xDestra, yLinea);

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(xSinistra - 8, yNumeri - 20, (xDestra - xSinistra) + 16, 36);
  drawingContext.clip();

  let passoPx = max(46, larghezzaColonna * 0.34);
  textAlign(CENTER, CENTER);

  for (let i = 0; i < anniDisponibili.length; i++) {
    let xAnno = xCentro + (i - scrollTimeline) * passoPx;
    if (xAnno < xSinistra - 35 || xAnno > xDestra + 35) continue;

    let distanza = abs(i - scrollTimeline);
    let attivo   = i === indiceCentrale && distanza < 0.55;
    let alpha    = constrain(map(distanza, 0, 2.5, 255, 35), 25, 255);

    let colAnno = attivo ? color(255) : stileColore('tempio');
    colAnno.setAlpha(alpha);

    noStroke();
    stileFont(attivo ? 'demi' : 'light', attivo ? 14 : 11);
    fill(colAnno);
    text(anniDisponibili[i], xAnno, yNumeri);
  }
  drawingContext.restore();

  stroke(255, 210);
  strokeWeight(1.5);
  line(xCentro - 10, yLinea, xCentro + 10, yLinea);
  pop();
}

function disegnaLegendaPericolo() {
  push();
  stileFont('urbanic', 'titolo');
  let larghezzaTitolo = textWidth(datiColonna.etichetta);
  let boxW = 252;
  let boxH = 56;
  let boxX = max(290, STILE.misure.margineX + larghezzaTitolo + 32);
  let boxY = STILE.misure.margineY;
  // Riquadro trasparente standard di style.js
  stilePannello(boxX, boxY, boxW, boxH);
  noStroke();
  stileFill('secondario');
  stileFont('demi', 10);
  textAlign(LEFT, TOP);
  text('DANGER SEVERITY LEVEL', boxX + 15, boxY + 10);
  stileFont('book', 'piccolo');
  fill(225);
  textAlign(LEFT, CENTER);
  text('Low', boxX + 15, boxY + 38);
  textAlign(RIGHT, CENTER);
  text('Critical', boxX + boxW - 15, boxY + 38);
  for (let i = 0; i < 5; i++) {
    let px = map(i, 0, 4, boxX + 56, boxX + boxW - 68);
    fill(STILE.colori.livelli[i]);
    stileStroke('sfondo');
    strokeWeight(1.2);
    circle(px, boxY + 38, 14.5 * SCALA_PALLINI[i]);
  }
  pop();
}
// 8. RADAR CENTRALE E RILEVAMENTO SPICCHIO ATTIVO
function trovaSpicchioAttivo(cx, cy, R) {
  if (trascinandoBarra) return null;
  let distMouseCentro = dist(mouseX, mouseY, cx, cy);
  let angoloMouse = degrees(atan2(mouseY - cy, mouseX - cx));
  let dimIcona = max(22, R * 0.125);
  for (let cat of CATEGORIE_RADAR) {
    let dentroSpicchio = false;
    if (distMouseCentro <= R * 1.05) {
      let diff = (angoloMouse - cat.angoloInizio + 360) % 360;
      if (diff >= 0 && diff <= cat.angoloFine - cat.angoloInizio) {
        dentroSpicchio = true;
      }
    }
    let rad = radians(cat.angoloCentro);
    let cosA = cos(rad);
    let sinA = sin(rad);
    let lx = cx + cosA * (R * 1.14);
    let ly = cy + sinA * (R * 1.14);
    let iy = ly - dimIcona * 0.55;
    if (sinA < -0.5) iy = ly - dimIcona * 1.45;
    else if (sinA > 0.5) iy = ly + dimIcona * 0.45;
    let offsetHoverX = (cosA > 0.15) ? 65 : (cosA < -0.15 ? -65 : 0);
    let sopraEtichetta = abs(mouseX - (lx + offsetHoverX)) <= 85 &&
      abs(mouseY - (iy + dimIcona * 0.6)) <= 38;
    if (dentroSpicchio || sopraEtichetta) {
      tooltipCategoria = {
        titolo: cat.chiaveCSV,
        descrizione: cat.descrizione,
        conteggio: sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV).length,
        angoloCentro: cat.angoloCentro
      };
      return cat;
    }
  }
  return null;
}
function disegnaRadar(cx, cy, R, spicchioAttivo, sitoForzato) {
  let sitoToccato = null;
  let dimIcona = max(22, R * 0.125);
  // 1. Spicchio attivo evidenziato
  if (spicchioAttivo) {
    push();
    fill(255, 16);
    stroke(255, 140);
    strokeWeight(1.5);
    arc(cx, cy, 2 * R * 1.05, 2 * R * 1.05, radians(spicchioAttivo.angoloInizio), radians(spicchioAttivo.angoloFine), PIE);
    pop();
  }
  // 2. Raggi divisori tratteggiati
  strokeWeight(1.2);
  drawingContext.setLineDash([10, 10]);
  for (let cat of CATEGORIE_RADAR) {
    let isBordoAttivo = spicchioAttivo && (cat === spicchioAttivo || cat.angoloInizio === spicchioAttivo.angoloFine);
    stroke(255, spicchioAttivo ? (isBordoAttivo ? 185 : 22) : 75);
    let raggioLinea = isBordoAttivo ? R * 1.05 : R * 1.02;
    let a = radians(cat.angoloInizio);
    line(cx, cy, cx + cos(a) * raggioLinea, cy + sin(a) * raggioLinea);
  }
  // 3. Cerchi concentrici tratteggiati
  noFill();
  drawingContext.setLineDash([14, 10]);
  for (let i = 0; i < RAGGI_CERCHI.length; i++) {
    stroke(255, spicchioAttivo ? OPACITA_CERCHI[i] * 0.30 : OPACITA_CERCHI[i]);
    strokeWeight(SPESSORE_CERCHI[i]);
    circle(cx, cy, 2 * R * RAGGI_CERCHI[i]);
  }
  drawingContext.setLineDash([]);
  // 4. Pallini dei siti in pericolo
  let diametroBase = R * 0.088;
  for (let sito of sitiInPericolo) {
    let isNelSettore = !spicchioAttivo || sito.macrocategoria === spicchioAttivo.chiaveCSV;
    let raggioPunto = (spicchioAttivo && sito.macrocategoria === spicchioAttivo.chiaveCSV)
      ? R * sito.raggio * 1.04
      : R * sito.raggio;
    let rad = radians(sito.angolo);
    let px = cx + cos(rad) * raggioPunto;
    let py = cy + sin(rad) * raggioPunto;
    let diametro = diametroBase * SCALA_PALLINI[sito.livello];
    if (!trascinandoBarra && dist(mouseX, mouseY, px, py) <= diametro / 2) {
      sitoToccato = sito;
    }
    let isPallinoAttivo = (sitoEvidenziato === sito || sitoForzato === sito);
    let colPallino = color(sito.colorePallino);
    colPallino.setAlpha(isNelSettore || isPallinoAttivo ? 255 : 35);
    if (isPallinoAttivo) {
      stroke(255);
      strokeWeight(2.5);
      fill(colPallino);
      circle(px, py, diametro * 1.25);
    } else {
      stroke(stileColore('sfondo', isNelSettore ? 255 : 40));
      strokeWeight(1.5);
      fill(colPallino);
      circle(px, py, diametro);
    }
  }
  // 5. Icone ed etichette delle 8 categorie
  for (let cat of CATEGORIE_RADAR) {
    let rad = radians(cat.angoloCentro);
    let cosA = cos(rad);
    let sinA = sin(rad);
    let lx = cx + cosA * (R * 1.14);
    let ly = cy + sinA * (R * 1.14);
    let allineaX = (cosA > 0.15) ? LEFT : (cosA < -0.15 ? RIGHT : CENTER);
    let iy = ly - dimIcona * 0.55;
    if (sinA < -0.5) iy = ly - dimIcona * 1.45;
    else if (sinA > 0.5) iy = ly + dimIcona * 0.45;
    let isCatAttiva = !spicchioAttivo || spicchioAttivo === cat;
    let isHover = (spicchioAttivo === cat);
    let colBase = isHover ? stileColore('testo') : color('#EBF0F7');
    colBase.setAlpha(isCatAttiva ? 255 : 40);
    let scalaIcona = isHover ? dimIcona * 1.15 : dimIcona;
    let sizeTesto = max(12, R * 0.052) * (isHover ? 1.14 : 1);
    let iconaX = lx + (allineaX === LEFT ? scalaIcona * 0.5 : (allineaX === RIGHT ? -scalaIcona * 0.5 : 0));
    disegnaIcona(cat.icona, iconaX, iy, scalaIcona, colBase);
    push();
    noStroke();
    fill(colBase);
    stileFont(isHover ? 'demi' : 'book', sizeTesto);
    textAlign(allineaX, TOP);
    textLeading(sizeTesto * 1.18);
    text(cat.testo, lx, iy + scalaIcona * 0.65);
    pop();
  }
  return sitoToccato;
}
// 9. PANNELLO DESTRO: GRADUATORIA E GRAFICO PAESI
function trovaSitoSopraLista(x, y, w, altezzaTotale) {
  if (trascinandoBarra) return null;
  let yLista = y + 68;
  let altLista = altezzaTotale * 0.58 - 80;
  let larghCard = w - 38;
  if (!stileMouseSopra({ x: x + 16, y: yLista, w: larghCard, h: altLista })) return null;
  for (let i = 0; i < sitiInPericolo.length; i++) {
    let yCard = yLista + i * 78 - scorrimentoLista;
    if (mouseY >= yCard && mouseY <= yCard + 68) return sitiInPericolo[i];
  }
  return null;
}
function disegnaSingolaCard(sito, x, yCard, larghCard, inEvidenza) {
  let colSfondo = color(sito.colorePallino);
  colSfondo.setAlpha(inEvidenza ? 245 : 155);
  fill(colSfondo);
  stroke(inEvidenza ? color(255) : color(sito.colorePallino));
  strokeWeight(inEvidenza ? 2.2 : 2);
  rect(x + 16, yCard, larghCard, 68, 9);

  // Cerchio con numero di posizione
  fill(sito.colorePallino);
  stroke(255, inEvidenza ? 220 : 200);
  strokeWeight(1.4);
  circle(x + 38, yCard + 34, 32);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  stileFont('bold', 14);
  text('#' + sito.posizione, x + 38, yCard + 34);

  // Area centrale della card
  let xTesto     = x + 62;
  let larghTesto = larghCard - 54;
  let centroX    = xTesto + larghTesto / 2;

  // Rimpicciolisce il font automaticamente se il nome del sito è molto lungo
  let sizeTitolo = 15;
  stileFont('demi', sizeTitolo);
  while (sizeTitolo > 11 && textWidth(sito.nome) > larghTesto * 1.82) {
    sizeTitolo -= 0.5;
    textSize(sizeTitolo);
  }

  // Nome sito centrato (massimo 2 righe, mai sovrapposto al sottotitolo)
  textAlign(CENTER, CENTER);
  textLeading(sizeTitolo * 1.12);
  text(sito.nome, xTesto, yCard + 21, larghTesto);

  // Pallino categoria + Stato e Score centrati insieme in basso
  stileFont('book', 12);
  let testoInfo = sito.stato + '  •  Score ' + sito.punteggio.toFixed(2);
  let larghInfo = textWidth(testoInfo);
  let xPallino  = max(xTesto + 8, centroX - larghInfo / 2 - 8);

  fill(sito.coloreCategoria);
  stroke(255, 210);
  strokeWeight(1.2);
  circle(xPallino, yCard + 51, 11);

  noStroke();
  fill(inEvidenza ? 255 : 245);
  textAlign(LEFT, CENTER);
  text(testoInfo, xPallino + 11, yCard + 51);
}

function disegnaPannelloDestro(x, y, w, altezzaTotale) {
  let altBoxAlto = altezzaTotale * 0.58;

  push();
  stilePannello(x, y, w, altBoxAlto, 14);

  // Intestazione graduatoria con maggiore spazio tra numero e titoli
  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  stileFont('bold', 38);
  text(sitiInPericolo.length, x + 20, y + 12);

  stileFont('demi', 19);
  text('Sites in Danger', x + 86, y + 15);

  stileFont('book', 12);
  stileFill('secondario');
  text('Graduatoria per indice di gravità (Score)', x + 86, y + 41);

  // Area scorrevole delle card
  let yLista             = y + 68;
  let altLista           = altBoxAlto - 80;
  let larghCard          = w - 38;
  let altTotaleContenuto = max(0, sitiInPericolo.length * 78 - 10);

  scorrimentoMassimo = max(0, altTotaleContenuto - altLista);
  scorrimentoLista   = constrain(scorrimentoLista, 0, scorrimentoMassimo);

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(x + 14, yLista, larghCard + 4, altLista);
  drawingContext.clip();

  let mouseDentroLista = stileMouseSopra({ x: x + 16, y: yLista, w: larghCard, h: altLista });

  for (let i = 0; i < sitiInPericolo.length; i++) {
    let sito        = sitiInPericolo[i];
    let yCard       = yLista + i * 78 - scorrimentoLista;
    let mouseSuCard = !trascinandoBarra && mouseDentroLista && mouseY >= yCard && mouseY <= yCard + 68;

    disegnaSingolaCard(sito, x, yCard, larghCard, sitoEvidenziato === sito || mouseSuCard);
  }
  drawingContext.restore();

  // Barra di scorrimento laterale
  if (scorrimentoMassimo > 0) {
    let xBarra = x + w - 16;
    fill(255, 30);
    rect(xBarra, yLista, 7, altLista, 4);

    let altCursore = max(28, altLista * (altLista / altTotaleContenuto));
    let yCursore   = yLista + (scorrimentoLista / scorrimentoMassimo) * (altLista - altCursore);
    barraInfo = { x: xBarra, y: yLista, h: altLista, altCursore };

    fill(trascinandoBarra ? 255 : color(255, 180));
    rect(xBarra, yCursore, 7, altCursore, 4);
  }
  pop();

  // Grafico dei Paesi più colpiti in basso a destra
  disegnaGraficoPaesi(x, y, w, altezzaTotale, sitoEvidenziato);
}

function disegnaCardInEvidenza(x, y, w, altezzaTotale, sito) {
  let indice = sitiInPericolo.indexOf(sito);
  if (indice === -1) return;
  let yLista = y + 68;
  let altLista = altezzaTotale * 0.58 - 80;
  let larghCard = w - 38;
  let yCard = yLista + indice * 78 - scorrimentoLista;
  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(x + 14, yLista, larghCard + 4, altLista);
  drawingContext.clip();
  disegnaSingolaCard(sito, x, yCard, larghCard, true);
  drawingContext.restore();
  pop();
}
function disegnaGraficoPaesi(x, y, w, altezzaTotale, sitoAttivo) {
  let spazioTraBox    = 16;
  let altBoxAlto      = altezzaTotale * 0.58;
  let altBoxBassoMax  = altezzaTotale - altBoxAlto - spazioTraBox;
  let yBoxBasso       = y + altBoxAlto + spazioTraBox;

  // Se ci sono pochi Paesi, compatta l'altezza del riquadro invece di lasciare troppo vuoto
  let numPaesi    = max(1, classificaPaesi.length);
  let altIdeale   = 56 + numPaesi * 30;
  let altBoxBasso = min(altBoxBassoMax, altIdeale);

  push();
  fill(sitoAttivo ? stileColore('sfondo', 235) : color(...STILE.colori.pannello));
  stroke(255, sitoAttivo ? 120 : 70);
  strokeWeight(1.2);
  rect(x, yBoxBasso, w, altBoxBasso, 14);

  // Pulsante info "i"
  let infoX     = x + 22;
  let infoY     = yBoxBasso + 22;
  let sopraInfo = dist(mouseX, mouseY, infoX, infoY) <= 13;

  fill(sopraInfo ? 255 : color(255, 25));
  stroke(255, 200);
  strokeWeight(1.2);
  circle(infoX, infoY, 20);

  noStroke();
  fill(sopraInfo ? stileColore('sfondo') : 255);
  textAlign(CENTER, CENTER);
  stileFont('bold', 12);
  text('i', infoX, infoY);

  textAlign(LEFT, CENTER);
  stileFont('demi', 12.5);
  fill(245);
  text('Paesi con più siti in pericolo', x + 40, infoY);

  // Barre orizzontali dei Paesi proporzionate al numero reale di siti
  let yBarre        = yBoxBasso + 46;
  let altRiga       = (altBoxBasso - 54) / numPaesi;
  let maxSiti       = classificaPaesi.length > 0 ? Math.max(...classificaPaesi.map(c => c.totale)) : 1;
  let scalaMax      = max(maxSiti, 5); // Evita che 1 solo sito sembri una barra gigantesca
  let xFineBarra    = x + w - 34;
  let larghMaxBarra = w - 175;

  let statiSitoAttivo = sitoAttivo
    ? sitoAttivo.stato.split(',').map(s => abbreviaNomeStato(s.trim()))
    : [];

  for (let i = 0; i < classificaPaesi.length; i++) {
    let riga         = classificaPaesi[i];
    let yCentroRiga  = yBarre + i * altRiga + altRiga / 2;
    let larghBarra   = map(riga.totale, 0, scalaMax, 4, larghMaxBarra);
    let altBarra     = min(11, altRiga * 0.50);
    let corrisponde  = statiSitoAttivo.includes(riga.paese);
    let trasparenza  = sitoAttivo ? (corrisponde ? 255 : 55) : 230;

    noStroke();
    fill(corrisponde ? stileColore('testo') : color(255, trasparenza));
    textAlign(LEFT, CENTER);
    stileFont(corrisponde ? 'demi' : 'book', 12);
    text(riga.paese, x + 16, yCentroRiga);

    fill(corrisponde ? '#ff6b5b' : color(240, trasparenza));
    rect(xFineBarra - larghBarra, yCentroRiga - altBarra / 2, larghBarra, altBarra, 2);

    fill(corrisponde ? stileColore('testo') : color(255, trasparenza));
    stileFont('bold', 12);
    text(riga.totale, xFineBarra + 8, yCentroRiga);
  }

  // Riquadro informativo al passaggio sulla "i"
  if (sopraInfo) {
    stileTooltip(x + 12, infoY + 15, w - 24, 52, 8);
    noStroke();
    fill(255);
    textAlign(LEFT, TOP);
    stileFont('demi', 12);
    text(`Totale ${datiColonna.etichetta}: ${sitiInPericolo.length} siti in pericolo`, x + 22, infoY + 22);

    stileFont('book', 12);
    stileFill('secondario');
    text(`Distribuiti in ${classificaPaesi.length} Stati membri UNESCO`, x + 22, infoY + 40);
  }
  pop();
}

// 10. TOOLTIP (COLONNA E CATEGORIE RADAR)
function disegnaTooltipColonna(info) {
  push();
  let sicuri = max(0, info.totale - info.pericolo);
  let boxW = 276;
  let boxH = 162;
  let boxX = constrain(info.x + 16, 16, width - boxW - 16);
  let boxY = constrain(info.y - boxH / 2, 16, height - boxH - 16);
  // Sfondo e divisore standard di style.js
  stileTooltip(boxX, boxY, boxW, boxH);
  stileDivisore(boxX + 16, boxY + 58, boxX + boxW - 16);
  noStroke();
  textAlign(LEFT, TOP);
  stileFont('book', 'minuscolo');
  stileFill('sopratitolo');
  text('REGION & CATEGORY', boxX + 16, boxY + 14);
  fill(info.colore);
  circle(boxX + 21, boxY + 39, 8);
  stileFont('demi', 13.5);
  fill(255);
  text((info.area + ' · ' + info.categoria).toUpperCase(), boxX + 34, boxY + 31);
  stileFont('book', 'minuscolo');
  stileFill('sopratitolo');
  text('UNESCO HERITAGE SITES', boxX + 16, boxY + 68);
  stileFont('bold', 30);
  fill(255);
  let strTot = str(info.totale);
  text(strTot, boxX + 16, boxY + 82);
  stileFont('book', 12);
  stileFill('secondario');
  text('total sites', boxX + 40 + textWidth(strTot) + 8, boxY + 97);
  fill(info.colore);
  circle(boxX + 20, boxY + 132, 6.5);
  stileFont('book', 'piccolo');
  stileFill('etichetta');
  text(sicuri + ' safe', boxX + 30, boxY + 125);
  fill('#ff5a49');
  circle(boxX + 108, boxY + 132, 6.5);
  stileFill(info.pericolo > 0 ? 'pericoloLeggibile' : 'sopratitolo');
  text(info.pericolo + ' in danger', boxX + 118, boxY + 125);
  pop();
}
function disegnaTooltipCategoria(info) {
  push();
  let boxW = 265;
  let boxH = 122;
  let rad = radians(info.angoloCentro);
  let boxX = constrain(mouseX + (cos(rad) > 0 ? -boxW - 22 : 22), 16, width - boxW - 16);
  let boxY = constrain(mouseY + (sin(rad) > 0 ? -boxH - 16 : 16), 16, height - boxH - 16);
  fill(12, 18, 30, 185);
  stroke(stileColore('testo', 150));
  strokeWeight(1);
  rect(boxX, boxY, boxW, boxH, 10);
  noStroke();
  textAlign(LEFT, TOP);
  stileFont('demi', 'legenda');
  stileFill('testo');
  text(info.titolo.toUpperCase(), boxX + 14, boxY + 12, boxW - 28);
  stileFont('book', 'piccolo');
  fill(230, 236, 244);
  textLeading(14);
  text(info.descrizione, boxX + 14, boxY + 34, boxW - 28);
  stileFill('pericoloLeggibile');
  stileFont('demi', 10.5);
  text(info.conteggio + (info.conteggio === 1 ? ' site affected in ' : ' sites affected in ') + datiColonna.etichetta, boxX + 14, boxY + 96);
  pop();
}

// 11. EVENTI DEL MOUSE (CLICK, TRASCINAMENTO, ROTELLINA)

function mousePressed() {
  if (timelineBounds && timelineBounds.sopraTimeline) {
    trascinandoTimeline  = true;
    ultimoMouseXTimeline = mouseX;
    if (targetScrollTimeline === null) targetScrollTimeline = scrollTimeline;
    return;
  }

  if (barraInfo && stileMouseSopra({ x: barraInfo.x - 6, y: barraInfo.y, w: 19, h: barraInfo.h })) {
    trascinandoBarra = true;
    aggiornaScorrimento();
    return;
  }

  if (sitoEvidenziato) {
    window.location.href = 'micro.html?id=' + encodeURIComponent(sitoEvidenziato.id) + '&area=' + encodeURIComponent(codiceRegione);
  }
}

function mouseDragged() {
  if (trascinandoTimeline && anniDisponibili.length > 1) {
    let deltaX           = mouseX - ultimoMouseXTimeline;
    ultimoMouseXTimeline = mouseX;
    let passoPx          = max(46, larghColonnaCorrente * 0.34);
    let maxIndice        = anniDisponibili.length - 1;

    if (targetScrollTimeline === null) targetScrollTimeline = scrollTimeline;
    targetScrollTimeline = constrain(targetScrollTimeline - deltaX / passoPx, 0, maxIndice);
    scrollTimeline       = targetScrollTimeline;
    return;
  }

  if (trascinandoBarra) aggiornaScorrimento();
}

function mouseReleased() {
  trascinandoTimeline = false;
  trascinandoBarra    = false;
}

function aggiornaScorrimento() {
  if (!barraInfo) return;
  let corsa = barraInfo.h - barraInfo.altCursore;
  if (corsa <= 0) return;
  let pos = constrain(mouseY - barraInfo.y - barraInfo.altCursore / 2, 0, corsa);
  scorrimentoLista = (pos / corsa) * scorrimentoMassimo;
}

function mouseWheel(event) {
  if (timelineBounds && timelineBounds.sopraTimeline && anniDisponibili.length > 1) {
    let maxIndice = anniDisponibili.length - 1;
    if (targetScrollTimeline === null) targetScrollTimeline = scrollTimeline;
    let passo = constrain(abs(event.delta) / 50, 0.35, 2.2) * Math.sign(event.delta);
    targetScrollTimeline = constrain(targetScrollTimeline + passo, 0, maxIndice);
    return false;
  }

  let larghezzaPannello = constrain(width * 0.25, 285, 380);
  if (mouseX >= width - larghezzaPannello - 36 && scorrimentoMassimo > 0) {
    scorrimentoLista = constrain(scorrimentoLista + event.delta * 0.6, 0, scorrimentoMassimo);
    return false;
  }
}

// 12. ICONE VETTORIALI DELLE 8 CATEGORIE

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