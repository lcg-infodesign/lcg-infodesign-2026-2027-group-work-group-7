
// 1. COLORI PRINCIPALI (uguali alla pagina Macro)
let coloreSfondo   = '#101524';
let coloreTempio   = '#324e70';
let colorePericolo = '#ff1500';
let coloreCulturale = '#EBBF44';
let coloreNaturale  = '#B8DD62';
let coloreMisto     = '#65DAE3';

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
let coloriPallini = ['#f48c7f', '#ef6b5b', '#e64937', '#d12817', '#9e1108'];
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
  fontFuturaBold = await loadFont('assets/FuturaBold.otf');
  fontFuturaDemi = await loadFont('assets/FuturaDemiC.otf');
  fontFuturaBook = await loadFont('assets/FuturaBookC.otf');
  fontUrbanic    = await loadFont('assets/Urbanic.otf');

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

    // 3. Distribuisce i pallini lungo la propria categoria senza mai farli sovrapporre
  for (let liv = 0; liv <= 4; liv++) {
    let puntiCerchio = sitiInPericolo.filter(s => s.livello === liv);
    if (puntiCerchio.length === 0) continue;

    // Angolo minimo tra due pallini affinché non si tocchino su questo cerchio
    let diametroRelativo = 0.092 * scalaPallini[liv];
    let angoloMinimo = degrees(diametroRelativo / raggiCerchi[liv]) + 3;

    // Prima dispone ciascun gruppo centrato sull'angolo della propria categoria
    for (let cat of categorieRadar) {
      let gruppo = puntiCerchio.filter(s => s.macrocategoria === cat.chiaveCSV);
      let apertura = (gruppo.length - 1) * angoloMinimo;
      for (let i = 0; i < gruppo.length; i++) {
        let spostamento = gruppo.length === 1 ? 0 : map(i, 0, gruppo.length - 1, -apertura / 2, apertura / 2);
        gruppo[i].angolo = cat.angolo + spostamento;
      }
    }

    // Poi allontana leggermente eventuali pallini di categorie vicine che risultano troppo stretti
    puntiCerchio.sort((a, b) => a.angolo - b.angolo);
    for (let pass = 0; pass < 10; pass++) {
      for (let i = 0; i < puntiCerchio.length - 1; i++) {
        let distanzaAngolare = puntiCerchio[i + 1].angolo - puntiCerchio[i].angolo;
        if (distanzaAngolare < angoloMinimo) {
          let spinta = (angoloMinimo - distanzaAngolare) / 2;
          puntiCerchio[i].angolo -= spinta;
          puntiCerchio[i + 1].angolo += spinta;
        }
      }
    }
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

function draw() {
  background(coloreSfondo);
  if (!tabellaUnesco || !fontUrbanic) return;

  tooltipColonna = null;
  tooltipCategoria = null;

let larghezzaPannello = constrain(width * 0.25, 285, 380);
  let xPannello = width - larghezzaPannello - 36;
  let yPannello = height * 0.06;
  let altezzaPannello = height * 0.88;

   // 2. Disegna titolo, legenda e colonna (più in alto)
  disegnaTitolo();
  disegnaLegendaPericolo(xPannello, yPannello);
  disegnaColonna(width * 0.11, height * 0.16, constrain(width * 0.115, 120, 170), height * 0.62);

  // 3. Disegna il radar ancora più grande e leggermente più in alto
  let raggioRadar = min(width * 0.195, height * 0.295);
  let sitoSopraRadar = disegnaRadar(width * 0.445, height * 0.475, raggioRadar);

  // Se passi su un pallino del radar, scorre la lista fino a quel sito
  if (sitoSopraRadar && sitoSopraRadar !== ultimoSitoRadar) {
    let altListaVisibile = altezzaPannello * 0.58 - 82;
    let indice = sitiInPericolo.indexOf(sitoSopraRadar);
    let yCardNellaLista = indice * 78;

    if (yCardNellaLista < scorrimentoLista || yCardNellaLista + 68 > scorrimentoLista + altListaVisibile) {
      scorrimentoLista = yCardNellaLista - altListaVisibile / 2 + 34;
    }
  }
  ultimoSitoRadar = sitoSopraRadar;

  let sitoSopraLista = disegnaPannelloDestro(xPannello, yPannello, larghezzaPannello, altezzaPannello);

  // 2. Decide quale sito evidenziare
  if (sitoSopraRadar) {
    sitoEvidenziato = sitoSopraRadar;
  } else if (sitoSopraLista) {
    sitoEvidenziato = sitoSopraLista;
  } else {
    sitoEvidenziato = sitoCliccato;
  }

  // 3. Mostra il tooltip se il mouse è su una barra della colonna
  if (tooltipColonna) {
    disegnaTooltip(tooltipColonna);
  }
  if (tooltipCategoria) {
    disegnaTooltipCategoria(tooltipCategoria);
  }

  // 4. Cambia la forma del cursore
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

function disegnaLegendaPericolo(xPannello, yPannello) {
  push();

  // Dimensioni e posizione del riquadro legenda (nell'angolo in alto a destra dell'area radar)
  let boxW = 258;
  let boxH = 58;
  let boxX = xPannello - boxW - 22;
  let boxY = yPannello;

  // Evita sovrapposizioni su schermi molto stretti
  if (boxX < 310) {
    pop();
    return;
  }

  // Riquadro coerente con lo stile dei pannelli della pagina
  fill(255, 10);
  stroke(255, 70);
  strokeWeight(1.2);
  rect(boxX, boxY, boxW, boxH, 12);

  // Titolo legenda
  noStroke();
  fill(178, 190, 206);
  textFont(fontFuturaDemi);
  textAlign(LEFT, TOP);
  textSize(10.5);
  text('DANGER SEVERITY LEVEL', boxX + 16, boxY + 10);

  // Etichette estremi ("Low" a sinistra, "Critical" a destra)
  textFont(fontFuturaBook);
  fill(225);
  textSize(11.5);
  textAlign(LEFT, CENTER);
  text('Low', boxX + 16, boxY + 39);

  textAlign(RIGHT, CENTER);
  text('Critical', boxX + boxW - 16, boxY + 39);

  // I 5 pallini in gradazione di colore e dimensione crescente
  let xInizioPallini = boxX + 60;
  let xFinePallini = boxX + boxW - 72;
  let yPallini = boxY + 39;

  for (let i = 0; i < 5; i++) {
    let px = map(i, 0, 4, xInizioPallini, xFinePallini);
    let diametro = 15 * scalaPallini[i];

    fill(coloriPallini[i]);
    stroke(coloreSfondo);
    strokeWeight(1.2);
    circle(px, yPallini, diametro);
  }
  pop();
}

// GRAFICO RADAR AL CENTRO

function disegnaRadar(cx, cy, R) {
    let sitoToccato = null;
// 1. Disegna gli 8 raggi
    stroke(255, 75);
    strokeWeight(1.2);
    drawingContext.setLineDash([10,10]);
    for (let i = 0; i < 8; i++) {
        let a = radians(i * 45);
        line(cx, cy, cx + cos(a) * R * 1.02, cy + sin(a) * R * 1.02);
    }
// 2. Disegna i 5 cerchi concentrici (dal più tenue al più acceso)
    noFill();
    drawingContext.setLineDash([14,10]);
    for (let i = 0; i < raggiCerchi.length; i++) {
        stroke(255, opacitaCerchi[i]);
        strokeWeight(spessoreCerchi[i]);
        circle(cx, cy, 2 * R * raggiCerchi[i]);
    }
    drawingContext.setLineDash([]);
    // 3. Disegna le 8 icone + etichette ben distanziate fuori dal cerchio
  let dimIcona = max(24, R * 0.11);

  for (let cat of categorieRadar) {
    let rad = radians(cat.angolo);
    let cosA = cos(rad);
    let sinA = sin(rad);

        // Distanza dal centro: sempre ben staccata fuori dal cerchio esterno R
    let distX = R + dimIcona * 1.75;
    let distY = R + dimIcona * 1.65;

    let lx = cx + cosA * distX;
    let centroBloccoY = cy + sinA * distY;

    // Allineamento intelligente in base al lato del radar (destra, sinistra, centro)
    let allineaX = CENTER;
    if (cosA > 0.35) allineaX = LEFT;
    else if (cosA < -0.35) allineaX = RIGHT;

    let iy = centroBloccoY - dimIcona * 0.65;
    let testX = lx;
    if (allineaX === LEFT) testX = lx - 10;
    if (allineaX === RIGHT) testX = lx + 10;

    // Area sensibile al mouse centrata sul blocco icona + testo
    let offsetHoverX = allineaX === LEFT ? 55 : (allineaX === RIGHT ? -55 : 0);
    let sopraEtichetta = !trascinandoBarra &&
                         abs(mouseX - (testX + offsetHoverX)) <= 78 &&
                         abs(mouseY - centroBloccoY) <= 36;

    let coloreElemento = sopraEtichetta ? '#FDF0D6' : '#EBF0F7';

    if (sopraEtichetta) {
      let sitiInCategoria = sitiInPericolo.filter(s => s.macrocategoria === cat.chiaveCSV).length;
      tooltipCategoria = {
        titolo: cat.chiaveCSV,
        descrizione: cat.descrizione,
        conteggio: sitiInCategoria,
        x: mouseX,
        y: mouseY
      };
    }

    // Posizione orizzontale dell'icona allineata al testo
    let iconaX = testX;
    if (allineaX === LEFT) iconaX = testX + dimIcona * 0.5;
    if (allineaX === RIGHT) iconaX = testX - dimIcona * 0.5;

    disegnaIcona(cat.icona, iconaX, iy, dimIcona, coloreElemento);

    push();
    noStroke();
    fill(coloreElemento);
    textFont(fontFuturaBook);
    textStyle(NORMAL);
    textAlign(allineaX, TOP);
    textSize(max(12, R * 0.052));
    textLeading(max(14, R * 0.062));
    text(cat.testo, testX, iy + dimIcona * 0.65);
    pop();
  }

  // 4. Disegna i pallini dei siti ben proporzionati al nuovo radar più grande
  let diametroBase = R * 0.088;
  for (let sito of sitiInPericolo) {
    let rad = radians(sito.angolo);
    let px = cx + cos(rad) * R * sito.raggio;
    let py = cy + sin(rad) * R * sito.raggio;
    let diametro = diametroBase * scalaPallini[sito.livello];

    if (!trascinandoBarra && dist(mouseX, mouseY, px, py) <= diametro / 2) {
      sitoToccato = sito;
    }

    if (sitoEvidenziato === sito) {
      stroke(255);
      strokeWeight(2.5);
      fill(sito.colorePallino);
      circle(px, py, diametro * 1.25);
    } else {
      stroke(coloreSfondo);
      strokeWeight(1.5);
      fill(sito.colorePallino);
      circle(px, py, diametro);
    }
  }

  return sitoToccato;

}

//PANNELLO DESTRO (GRADUATORIA + GRAFICO PAESI)

function disegnaPannelloDestro(x, y, w, altezzaTotale) {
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
//GRAFICO PAESI PIÙ COLPITI
    let yBoxBasso = y + altBoxAlto + spazioTraBox;
    push();
    fill(255, 10);
    stroke(255, 70);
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
    textSize(12);
    fill(235);
    text('Paesi con più siti in pericolo', x + 40, infoY);
// Barre orizzontali dei Paesi
    let yBarre = yBoxBasso + 46;
    let altRiga = (altBoxBasso - 54) / max(1, classificaPaesi.length);
    let maxSiti = classificaPaesi.length > 0 ? Math.max(...classificaPaesi.map(c => c.totale)) : 5;
    let xFineBarra = x + w - 32;
    let larghMaxBarra = w - 170;
    let statiSitoAttivo = sitoEvidenziato? sitoEvidenziato.stato.split(',').map(s => abbreviaNomeStato(s.trim())): [];
    for (let i = 0; i < classificaPaesi.length; i++) {
        let riga = classificaPaesi[i];
        let yCentroRiga = yBarre + i * altRiga + altRiga / 2;
        let larghBarra = map(riga.totale, 0, maxSiti, 14, larghMaxBarra);
        let altBarra = min(12, altRiga * 0.55);
// Se un sito è evidenziato, il suo paese resta acceso e gli altri diventano trasparenti
        let corrisponde = statiSitoAttivo.includes(riga.paese);
        let trasparenza = sitoEvidenziato ? (corrisponde ? 255 : 55) : 225;
        noStroke();
        fill(255, trasparenza);
        textAlign(LEFT, CENTER);
        textFont(corrisponde ? fontFuturaDemi : fontFuturaBook);
        textSize(12);
        text(riga.paese, x + 16, yCentroRiga);
        fill(240, trasparenza);
        rect(xFineBarra - larghBarra, yCentroRiga - altBarra / 2, larghBarra, altBarra, 2);
        fill(255, trasparenza);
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
        text(`Distribuiti in ${classificaPaesi.length} Stati membri UNESCO`, x + 22, infoY + 38);
    }
    pop();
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

// TOOLTIP SULLE CATEGORIE INTORNO AL RADAR

function disegnaTooltipCategoria(info) {
  push();
  let boxW = 280;
  let boxH = 148;
  let boxX = constrain(info.x + 16, 16, width - boxW - 16);
  let boxY = constrain(info.y - boxH / 2, 16, height - boxH - 16);

  // Pannello scuro semitrasparente + bordo crema (identico alla colonna)
  fill(10, 15, 22, 238);
  stroke('#FDF0D6');
  strokeWeight(1);
  rect(boxX, boxY, boxW, boxH, 12);

  noStroke();
  textAlign(LEFT, TOP);

  // Soprattitolo
  textFont(fontFuturaBook);
  fill(168, 182, 200);
  textSize(9.5);
  text('THREAT MACROCATEGORY', boxX + 16, boxY + 14);

  // Nome categoria
  textFont(fontFuturaDemi);
  fill('#FFFFFF');
  textSize(12.5);
  text(info.titolo.toUpperCase(), boxX + 16, boxY + 30, boxW - 32);

  // Linea divisoria sottile
  stroke(253, 240, 214, 35);
  line(boxX + 16, boxY + 62, boxX + boxW - 16, boxY + 62);

  // Descrizione del motivo della minaccia
  noStroke();
  textFont(fontFuturaBook);
  fill(218, 226, 236);
  textSize(11);
  textLeading(14.5);
  text(info.descrizione, boxX + 16, boxY + 70, boxW - 32);

  // Riga finale con il numero di siti colpiti da questa categoria nella regione
  fill('#ff8578');
  textFont(fontFuturaDemi);
  textSize(10.5);
  text(info.conteggio + (info.conteggio === 1 ? ' site affected in ' : ' sites affected in ') + datiColonna.etichetta, boxX + 16, boxY + 122);
  pop();
}

// EVENTI DEL MOUSE (CLICK, TRASCINAMENTO BARRA, ROTELLINA)

function mousePressed() {
// 1. Se clicco sulla barra di scorrimento laterale
    if (barraInfo && mouseX >= barraInfo.x - 6 && mouseX <= barraInfo.x + 13 &&
    mouseY >= barraInfo.y && mouseY <= barraInfo.y + barraInfo.h) {
        trascinandoBarra = true;
        aggiornaScorrimento();
        return;
        }
// 2. Se clicco su un sito (dal pallino del radar o dalla lista), apre la scheda Micro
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
    let larghezzaPannello = constrain(width * 0.25, 275, 365);
    if (mouseX >= width - larghezzaPannello - 36) {
        scorrimentoLista += event.delta * 0.5;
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
