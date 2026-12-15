// 1. IMPOSTAZIONI, VARIABILI GLOBALI E DATI FISSI

let tabella;                 // Dataset CSV completo
let sitiInPericolo = [];     // Lista filtrata dei soli siti con Danger = TRUE
let indice = 0;              // Indice del sito attualmente visualizzato
let sitoAttuale;             // Riga del CSV del sito corrente
let codiceAreaCorrente = ''; // Filtro regione letto dall'URL

// Istanze p5.js per i piccoli elementi grafici della pagina
let p5DangerLevel;
let p5Timeline;
let p5PuntatorePaese;
let p5IconeCause = [];
let statoIconeCause = [];

// Palette presa da style.js
let coloreSfondo     = STILE.colori.sfondo;
let coloreTempio     = STILE.colori.tempio;
let coloreTesto      = STILE.colori.testo;
let coloreRosso      = STILE.colori.pericolo;
let coloreRossoTesto = 'rgb(' + STILE.colori.pericoloLeggibile.join(',') + ')';

// Nomi delle regioni per il pulsante Back to...
let nomiRegioni = {
  EUR: 'EUROPE',
  AMR: 'AMERICAS',
  APA: 'ASIA AND PACIFIC',
  AFR: 'AFRICA',
  ARB: 'ARAB STATES'
};

// Configurazione mappa MapLibre
let mappa;
let markerSito;
let mappaPronta = false;
let MAPTILER_KEY = 'irW14PRe4mZIvyt4X7jE';
let MAPTILER_STYLE_URL = 'https://api.maptiler.com/maps/01a22d76-bb14-77c6-9f41-c4b630670b73/style.json?key=' + MAPTILER_KEY;

// Le 8 macrocategorie di pericolo (nome nel CSV, etichetta a schermo, forma icona)
let cause = [
  { nomeCSV: 'Armed Conflict & Instability',            testo: 'Armed Conflict\n& Instability',            tipo: 'bomba' },
  { nomeCSV: 'Urban Development & Infrastructure',      testo: 'Urban Development\n& Infrastructure',      tipo: 'palazzo' },
  { nomeCSV: 'Illegal Activities',                      testo: 'Illegal Activities',                      tipo: 'manette' },
  { nomeCSV: 'Land Use & Biological Pressure',          testo: 'Land Use & Biological\nPressure',          tipo: 'trattore' },
  { nomeCSV: 'Climate Change & Natural Phenomena',      testo: 'Climate Change & Natural\nPhenomena',      tipo: 'clima' },
  { nomeCSV: 'Management & Institutional Deficiencies', testo: 'Management\n& Institutional\nDeficiencies', tipo: 'bilancia' },
  { nomeCSV: 'Extractive Activities & Energy',          testo: 'Extractive Activities\n& Energy',          tipo: 'fulmine' },
  { nomeCSV: 'Social, Tourism & Pollution Pressure',    testo: 'Social Pressure, Tourism\n& Pollution',   tipo: 'persone' }
];


// 2. SETUP E RIDIMENSIONAMENTO FINESTRA

async function setup() {
  noCanvas(); // La pagina usa mini-canvas p5 separati dentro i rispettivi contenitori HTML

  // Crea i mini-canvas, impagina la schermata e prepara la mappa
  p5PuntatorePaese = new p5(puntatorePaeseSketch);
  p5DangerLevel    = new p5(dangerLevelSketch);
  p5Timeline       = new p5(timelineSketch);
  inizializzaGrigliaCause();

  applicaLayoutSchermo();
  inizializzaMappa();

  // Carica il file CSV
  tabella = await loadTable('assets/dataset.csv', ',', 'header');
  if (!tabella || tabella.getRowCount() === 0) {
    document.getElementById('titolo-sito').innerText = 'Dataset non trovato';
    return;
  }

  // Filtra solo i siti attualmente in pericolo
  let tuttiPericolo = [];
  for (let i = 0; i < tabella.getRowCount(); i++) {
    let valoreDanger = String(tabella.getString(i, 'Danger') || '').trim().toUpperCase();
    if (valoreDanger === 'TRUE') {
      tuttiPericolo.push(tabella.getRow(i));
    }
  }

  // Legge eventuali parametri passati nell'URL
  let parametri = new URLSearchParams(window.location.search);
  let idUrl     = (parametri.get('id') || '').trim();
  let areaUrl   = (parametri.get('area') || '').trim().toUpperCase();

  // Se arriva un'area dalla pagina Meso, limita lo scorrimento ai siti di quella regione
  if (areaUrl && nomiRegioni[areaUrl]) {
    let filtrati = tuttiPericolo.filter(function(r) {
      return String(r.getString('Region_Code') || '').trim().toUpperCase() === areaUrl;
    });
    sitiInPericolo = filtrati.length > 0 ? filtrati : tuttiPericolo;
    codiceAreaCorrente = areaUrl;
  } else {
    sitiInPericolo = tuttiPericolo;
  }

  // Se nell'URL c'è un ID preciso, parte da quel sito
  if (idUrl) {
    let idx = sitiInPericolo.findIndex(function(r) {
      return String(r.getString('ID') || '').trim() === idUrl;
    });
    if (idx !== -1) indice = idx;
  }

  // Collega frecce a schermo e tastiera
  document.getElementById('btn-prev').addEventListener('click', vaiIndietro);
  document.getElementById('btn-next').addEventListener('click', vaiAvanti);

  window.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft')  vaiIndietro();
    if (e.key === 'ArrowRight') vaiAvanti();
  });

  mostraSito();
}

function windowResized() {
  let m = calcolaMisureSchermo();
  applicaLayoutSchermo();

  if (p5DangerLevel) {
    p5DangerLevel.resizeCanvas(m.largColonnaDati, 34);
    p5DangerLevel.redraw();
  }
  if (p5Timeline) {
    p5Timeline.resizeCanvas(m.largColonnaDati, 32);
    p5Timeline.redraw();
  }
  if (p5PuntatorePaese) {
    p5PuntatorePaese.redraw();
  }
  aggiornaCause();
}


// 3. NAVIGAZIONE + AGGIORNAMENTO CONTENUTI DELLA SCHEDA

function vaiIndietro() {
  if (sitiInPericolo.length === 0) return;
  indice = (indice - 1 + sitiInPericolo.length) % sitiInPericolo.length;
  mostraSito();
}

function vaiAvanti() {
  if (sitiInPericolo.length === 0) return;
  indice = (indice + 1) % sitiInPericolo.length;
  mostraSito();
}

function mostraSito() {
  if (sitiInPericolo.length === 0) {
    document.getElementById('titolo-sito').innerText = 'Nessun sito in pericolo trovato';
    return;
  }

  sitoAttuale = sitiInPericolo[indice];

  // Aggiorna il link Back to... verso la regione di appartenenza
  let idSito  = String(sitoAttuale.getString('ID') || '').trim();
  let regSito = codiceAreaCorrente || String(sitoAttuale.getString('Region_Code') || '').trim().toUpperCase();
  let btnBack = document.getElementById('btn-back-meso');

  if (btnBack) {
    btnBack.href = regSito ? 'meso.html?area=' + encodeURIComponent(regSito) : 'meso.html';
    btnBack.innerText = '← BACK TO ' + (nomiRegioni[regSito] || 'MESO');
  }

  // Aggiorna l'URL nella barra del browser senza ricaricare la pagina
  let nuovoUrl = '?id=' + encodeURIComponent(idSito);
  if (regSito) nuovoUrl += '&area=' + encodeURIComponent(regSito);
  window.history.replaceState(null, '', nuovoUrl);

  // Compila titolo, Paese, categoria e descrizione
  let categoriaRaw = String(sitoAttuale.getString('Category') || '').trim();
  document.getElementById('titolo-sito').innerText      = String(sitoAttuale.getString('Name') || '').toUpperCase();
  document.getElementById('paese-sito').innerText       = String(sitoAttuale.getString('States_Parties') || '').replace(/\s*,\s*/g, ', ');
  document.getElementById('categoria-sito').innerText   = categoriaRaw + ' Site';
  document.getElementById('descrizione-sito').innerText = String(sitoAttuale.getString('Danger_Justification') || '');

  // Riadatta le altezze in base alla lunghezza del nuovo titolo
  applicaLayoutSchermo();

  // Colora il pallino accanto alla categoria
  let pallino = document.getElementById('pallino-verde');
  if (pallino) {
    pallino.style.backgroundColor = coloreCategoria(categoriaRaw);
  }

  // Carica la foto del sito (nascondendola se il link manca o dà errore)
  let linkFoto = String(sitoAttuale.getString('Image') || '').trim();
  let imgEl = document.getElementById('foto-sito');
  if (linkFoto) {
    imgEl.style.display = 'block';
    imgEl.src = linkFoto;
    imgEl.onerror = function() { imgEl.style.display = 'none'; };
  } else {
    imgEl.style.display = 'none';
  }

  // Ridisegna icone, mappa e mini-canvas
  aggiornaCause();
  aggiornaMappa();

  if (p5PuntatorePaese) p5PuntatorePaese.redraw();
  if (p5DangerLevel)    p5DangerLevel.redraw();
  if (p5Timeline)       p5Timeline.redraw();
}

function coloreCategoria(categoria) {
  let c = String(categoria || '').trim().toLowerCase();
  if (c.includes('natural'))  return STILE.colori.naturale;
  if (c.includes('cultural')) return STILE.colori.culturale;
  if (c.includes('mixed'))    return STILE.colori.misto;
  return STILE.colori.naturale;
}


// 4. IMPAGINAZIONE E CALCOLO DELLE PROPORZIONI DELLO SCHERMO

function calcolaMisureSchermo() {
  let wSchermo      = Math.max(900, windowWidth);
  let altezzaNavbar = stileAltezzaNav() || 48;

  // Margine laterale del 3% per lato
  let margineEsterno      = Math.round(wSchermo * 0.03);
  let larghezzaTotale     = wSchermo - margineEsterno * 2;
  let sinistraContenitore = margineEsterno;

  // Divisione orizzontale - colonna sinistra (43%) e area destra (57%)
  let gapColonne   = Math.round(larghezzaTotale * 0.032);
  let largSinistra = Math.round((larghezzaTotale - gapColonne) * 0.43);
  let largDestra   = larghezzaTotale - gapColonne - largSinistra;

  // L'area destra si divide in colonna centrale dati (59%) e colonna icone (41%)
  let gapInternoDestra = Math.round(largDestra * 0.045);
  let largColonnaDati  = Math.round((largDestra - gapInternoDestra) * 0.59);
  let largColonnaCause = largDestra - gapInternoDestra - largColonnaDati;
  let leftColonnaCause = largColonnaDati + gapInternoDestra;

  // Divisione verticale - foto e mappa hanno la stessa altezza
  let topContenitore    = 26;   // come top di .top-links in style.js
  let margineFondoExtra = 44;
  let altGrezza         = Math.max(540, windowHeight - altezzaNavbar - topContenitore * 2 - margineFondoExtra);
  let gapSx             = 22;

  let altezzaFoto  = Math.floor((altGrezza - gapSx) / 2);
  let altezzaMappa = altezzaFoto;
  let topMappa     = altezzaFoto + gapSx;
  let altezzaTot   = topMappa + altezzaMappa;

  return {
    larghezzaTotale,
    sinistraContenitore,
    topContenitore,
    altezzaTot,
    gapColonne,
    largSinistra,
    largDestra,
    altezzaFoto,
    topMappa,
    altezzaMappa,
    largColonnaDati,
    largColonnaCause,
    leftColonnaCause
  };
}

function applicaLayoutSchermo() {
  let m = calcolaMisureSchermo();

  // Contenitore principale
  let mainEl = document.getElementById('contenitore-principale');
  mainEl.style.width     = m.larghezzaTotale + 'px';
  mainEl.style.height    = m.altezzaTot + 'px';
  mainEl.style.minHeight = m.altezzaTot + 'px';
  mainEl.style.left      = m.sinistraContenitore + 'px';
  mainEl.style.top       = m.topContenitore + 'px';

  // Colonna sinistra (foto + mappa)
  let colSx = document.getElementById('colonna-sinistra');
  colSx.style.width  = m.largSinistra + 'px';
  colSx.style.height = m.altezzaTot + 'px';
  colSx.style.left   = '0px';
  colSx.style.top    = '0px';

  let boxImg = document.getElementById('box-immagine');
  boxImg.style.width  = m.largSinistra + 'px';
  boxImg.style.height = m.altezzaFoto + 'px';
  boxImg.style.left   = '0px';
  boxImg.style.top    = '0px';

  let boxMappa = document.getElementById('box-mappa');
  boxMappa.style.width  = m.largSinistra + 'px';
  boxMappa.style.height = m.altezzaMappa + 'px';
  boxMappa.style.left   = '0px';
  boxMappa.style.top    = m.topMappa + 'px';

  // Area centrale pulsante Back to... e titolo
  let colDx = document.getElementById('colonna-destra');
  colDx.style.width  = m.largDestra + 'px';
  colDx.style.height = m.altezzaTot + 'px';
  colDx.style.left   = (m.largSinistra + m.gapColonne) + 'px';
  colDx.style.top    = '0px';

  let rigaTitolo = document.getElementById('riga-titolo');
  rigaTitolo.style.width = m.largDestra + 'px';
  adattaTitoloSuDueRighe(m.largDestra);

  let barraRitorno   = document.getElementById('barra-ritorno');
  let topSottoTitolo = barraRitorno.offsetHeight + 12 + rigaTitolo.offsetHeight + 22;

  // Colonna centrale alta - Stato, Categoria, Danger level e Timeline
  let colImpilata = document.getElementById('colonna-impilata');
  colImpilata.style.width          = m.largColonnaDati + 'px';
  colImpilata.style.height         = 'auto';
  colImpilata.style.justifyContent = 'flex-start';
  colImpilata.style.gap            = '16px';
  colImpilata.style.left           = '0px';
  colImpilata.style.top            = topSottoTitolo + 'px';

  document.getElementById('sottotitoli').style.width = m.largColonnaDati + 'px';

  // Colonna centrale bassa - descrizione allineata all'altezza della mappa
  let fineDati = topSottoTitolo + colImpilata.offsetHeight;
  let topDescrizione = Math.max(m.topMappa, fineDati + 24);
  let altMaxDescrizione = Math.max(140, m.altezzaTot - topDescrizione);

  let descrizione = document.getElementById('descrizione-sito');
  descrizione.style.width     = m.largColonnaDati + 'px';
  descrizione.style.maxHeight = altMaxDescrizione + 'px';
  descrizione.style.left      = '0px';
  descrizione.style.top       = topDescrizione + 'px';

  // Colonna destra - titolo sezione + griglia 2x4 delle cause
  let sezCause = document.getElementById('sezione-cause');
  let altSezioneCause = Math.max(320, m.altezzaTot - topSottoTitolo);
  sezCause.style.width  = m.largColonnaCause + 'px';
  sezCause.style.height = altSezioneCause + 'px';
  sezCause.style.left   = m.leftColonnaCause + 'px';
  sezCause.style.top    = topSottoTitolo + 'px';

  document.getElementById('intestazione-cause').style.width = m.largColonnaCause + 'px';

  let mg = metricheGrigliaCause(m);
  let grigliaCause = document.getElementById('griglia-cause');
  grigliaCause.style.width  = m.largColonnaCause + 'px';
  grigliaCause.style.height = mg.altTotale + 'px';
  grigliaCause.style.left   = '0px';
  grigliaCause.style.top    = mg.topGriglia + 'px';

  if (mappa) mappa.resize();
}

// Riduce la grandezza del font se il nome del sito supera le 2 righe
function adattaTitoloSuDueRighe(largDestra) {
  let titolo  = document.getElementById('titolo-sito');
  let btnPrev = document.getElementById('btn-prev');
  let btnNext = document.getElementById('btn-next');

  let dimTitolo  = Math.max(30, Math.min(68, Math.round(largDestra * 0.088)));
  let interlinea = 0.98;
  titolo.style.lineHeight = String(interlinea);
  titolo.style.fontSize   = dimTitolo + 'px';

  // Evita che parole molto lunghe vengano spezzate a metà
  let parole = String(titolo.innerText || '').trim().split(/\s+/);
  let ultimaParola = parole[parole.length - 1] || '';

  push();
  textFont('Urbanic');
  textSize(dimTitolo);
  while (parole.length > 1 && textWidth(ultimaParola) > titolo.clientWidth && dimTitolo > 18) {
    dimTitolo--;
    textSize(dimTitolo);
    titolo.style.fontSize = dimTitolo + 'px';
  }
  pop();

  let altezzaMaxDueRighe = dimTitolo * interlinea * 2 + 4;
  while (titolo.scrollHeight > altezzaMaxDueRighe && dimTitolo > 16) {
    dimTitolo--;
    titolo.style.fontSize = dimTitolo + 'px';
    altezzaMaxDueRighe = dimTitolo * interlinea * 2 + 4;
  }

  let dimFrecce = Math.max(30, Math.round(dimTitolo * 0.72));
  btnPrev.style.fontSize = dimFrecce + 'px';
  btnNext.style.fontSize = dimFrecce + 'px';
}


// 5. MINI-CANVAS P5.JS (PUNTATORE, GRAVITÀ E LINEA DEL TEMPO)

// Segnaposto a goccia accanto al nome dello Stato
function puntatorePaeseSketch(p) {
  p.setup = function() {
    let cnv = p.createCanvas(14, 18);
    cnv.parent('puntatore-paese');
    p.noLoop();
  };

  p.draw = function() {
    p.clear();
    p.noStroke();
    p.fill(coloreTesto);
    p.circle(7, 6, 8);
    p.triangle(3.2, 7.5, 10.8, 7.5, 7, 16);
    p.fill(coloreSfondo);
    p.circle(7, 6, 3.2);
  };
}

// Barra con i 5 pallini del livello di pericolo e punteggio numerico
function dangerLevelSketch(p) {
  p.setup = function() {
    let m = calcolaMisureSchermo();
    let cnv = p.createCanvas(m.largColonnaDati, 34);
    cnv.parent('canvas-danger-level');
    p.noLoop();
  };

  p.draw = function() {
    p.clear();
    if (!sitoAttuale) return;

    let yCentro = 17;

    p.textFont('Futura');
    p.noStroke();
    p.fill(coloreRossoTesto);
    p.textAlign(p.LEFT, p.CENTER);
    p.textSize(16);

    let etichetta = 'Danger level:';
    p.text(etichetta, 0, yCentro);

    let scoreStr = String(sitoAttuale.getString('Danger_Severity_Score') || '0').replace(',', '.');
    let score = parseFloat(scoreStr);
    if (isNaN(score)) score = 0;

    let palliniPieni = Math.round(score);
    let testoScore = score.toFixed(2) + '/5';

    // Spaziatura simmetrica prima e dopo i 5 pallini
    let largEtichetta = p.textWidth(etichetta);
    p.textSize(14);
    let largScore = p.textWidth(testoScore);

    let gap = 12;
    let diametro = 18;
    let raggio = diametro / 2;

    let xPrimo = largEtichetta + gap + raggio;
    let maxQuinto = p.width - largScore - gap - raggio;
    let passo = Math.min(28, Math.max(diametro + 4, (maxQuinto - xPrimo) / 4));

    for (let i = 0; i < 5; i++) {
      let x = xPrimo + i * passo;
      if (i < palliniPieni) {
        p.fill(STILE.colori.livelli[i]);
        p.noStroke();
      } else {
        p.noFill();
        p.stroke(coloreTempio);
        p.strokeWeight(1.5);
      }
      p.circle(x, yCentro, diametro);
    }

    let xQuinto = xPrimo + 4 * passo;
    p.noStroke();
    p.fill(coloreRossoTesto);
    p.textSize(14);
    p.textAlign(p.LEFT, p.CENTER);
    p.text(testoScore, xQuinto + raggio + gap, yCentro);
  };
}

// Linea del tempo con anno di iscrizione -> ingresso nella lista in pericolo -> oggi
function timelineSketch(p) {
  p.setup = function() {
    let m = calcolaMisureSchermo();
    let cnv = p.createCanvas(m.largColonnaDati, 32);
    cnv.parent('canvas-timeline');
    p.noLoop();
  };

  p.draw = function() {
    p.clear();
    if (!sitoAttuale) return;

    let largBarra = p.width;
    let yBarra    = 4;
    let yTesto    = 23;

    let annoInizio = parseInt(sitoAttuale.getString('Year_Inscription'), 10);
    if (isNaN(annoInizio)) annoInizio = 1995;

    let dangerYearStr = String(sitoAttuale.getString('Danger_Year') || '').replace('Y', '').trim();
    let annoPericolo  = parseInt(dangerYearStr, 10);
    if (isNaN(annoPericolo)) annoPericolo = annoInizio;

    let annoFine = new Date().getFullYear();
    if (annoPericolo < annoInizio) annoPericolo = annoInizio;
    if (annoPericolo > annoFine)   annoPericolo = annoFine;

    // Suddivide la barra tra periodo sicuro (blu-grigio) e periodo in pericolo (rosso)
    let totaleAnni = Math.max(1, annoFine - annoInizio);
    let largBlu    = largBarra * ((annoPericolo - annoInizio) / totaleAnni);
    let largRossa  = largBarra - largBlu;

    p.noStroke();
    p.fill(coloreTempio);
    p.rect(0, yBarra, largBlu+4, 6, 3);

    p.fill(coloreRosso);
    p.rect(largBlu, yBarra, largRossa, 6, 3);

    // Date sotto la barra, senza sovrapposizioni con anni vicini
    p.textFont('Futura');
    p.textSize(12);
    p.textAlign(p.LEFT, p.CENTER);

    let xDestra = Math.max(40, largBarra - 32);
    let distMin = 36;

    if (annoInizio === annoPericolo && annoPericolo === annoFine) {
      p.fill(coloreRossoTesto);
      p.text(annoFine, 0, yTesto);

    } else if (annoPericolo === annoInizio) {
      p.fill(coloreRossoTesto);
      p.text(annoPericolo, 0, yTesto);
      p.text(annoFine, xDestra, yTesto);

    } else if (annoPericolo === annoFine) {
      p.fill(STILE.colori.secondario);
      p.text(annoInizio, 0, yTesto);
      p.fill(coloreRossoTesto);
      p.text(annoPericolo, xDestra, yTesto);

    } else {
      p.fill(STILE.colori.secondario);
      p.text(annoInizio, 0, yTesto);

      p.fill(coloreRossoTesto);
      p.text(annoFine, xDestra, yTesto);

      let xPericolo = Math.min(xDestra - distMin, Math.max(distMin, largBlu - 12));
      if (xPericolo > 22 && xPericolo < xDestra - 22) {
        p.fill(coloreRossoTesto);
        p.text(annoPericolo, xPericolo, yTesto);
      }
    }
  };
}


// 6. GRIGLIA DELLE 8 CAUSE DI PERICOLO E DISEGNO ICONE

// Calcola dimensioni, righe, colonne e spaziature della griglia 2x4 delle cause
function metricheGrigliaCause(m) {
  let sezCause      = document.getElementById('sezione-cause');
  let intCause      = document.getElementById('intestazione-cause');
  let sottotitoliEl = document.getElementById('sottotitoli');

  let altSez = parseFloat(sezCause.style.height) || 350;
  let altInt = intCause ? intCause.offsetHeight : 22;

  // Allinea la prima riga di icone alla riga "Danger level:"
  let offsetDanger = (sottotitoliEl && sottotitoliEl.offsetHeight > 0) ? sottotitoliEl.offsetHeight + 16 : 56;
  let topGriglia   = Math.max(altInt + 26, offsetDanger);

  // Distribuisce le 4 righe nello spazio verticale disponibile fino al fondo della mappa
  let altDisponibile = Math.max(300, altSez - topGriglia);
  let altRiga        = 86;
  let gapRighe       = Math.max(6, Math.floor((altDisponibile - 4 * altRiga) / 3));

  // Divide la larghezza della colonna destra in 2 colonne con un margine centrale di 20px
  let gapColonneCause = 20;
  let largCella = Math.floor((m.largColonnaCause - gapColonneCause) / 2);

  return {
    largCella:       largCella,
    largBloccoIcona: Math.min(largCella, 126),
    gapColonneCause: gapColonneCause,
    altRiga:         altRiga,
    gapRighe:        gapRighe,
    topGriglia:      topGriglia,
    altTotale:       4 * altRiga + 3 * gapRighe
  };
}

// Crea una sola volta gli 8 riquadri HTML e i rispettivi mini-canvas p5 delle icone
function inizializzaGrigliaCause() {
  let m  = calcolaMisureSchermo();
  let mg = metricheGrigliaCause(m);
  let boxCause = document.getElementById('griglia-cause');

  // Pulisce la griglia e azzera gli array delle istanze p5
  boxCause.innerHTML = '';
  p5IconeCause = [];
  statoIconeCause = [];

  boxCause.style.height = mg.altTotale + 'px';
  boxCause.style.left   = '0px';
  boxCause.style.top    = mg.topGriglia + 'px';

  // Cicla sulle 8 macrocategorie per costruire ogni singola cella
  for (let i = 0; i < cause.length; i++) {
    let c = cause[i];
    statoIconeCause.push({ tipo: c.tipo, colore: coloreTempio });

    // Calcola colonna (0 o 1) e riga (da 0 a 3) nella griglia 2x4
    let col = i % 2;
    let rig = Math.floor(i / 2);

    // Crea il contenitore della singola causa, inizialmente spento (opacità 32%)
    let cella = document.createElement('div');
    cella.className        = 'causa-box';
    cella.id               = 'causa-box-' + i;
    cella.style.width      = mg.largCella + 'px';
    cella.style.height     = mg.altRiga + 'px';
    cella.style.left       = (col * (mg.largCella + mg.gapColonneCause)) + 'px';
    cella.style.top        = (rig * (mg.altRiga + mg.gapRighe)) + 'px';
    cella.style.alignItems = 'flex-start';
    cella.style.opacity    = '0.32';

    // Crea il riquadro che ospiterà il mini-canvas p5 dell'icona
    let iconaHolder = document.createElement('div');
    iconaHolder.id           = 'icona-causa-' + i;
    iconaHolder.style.width  = mg.largBloccoIcona + 'px';
    iconaHolder.style.height = '44px';

    // Crea l'etichetta testuale sotto l'icona sostituendo \n con <br>
    let testoDiv = document.createElement('div');
    testoDiv.className       = 'causa-testo';
    testoDiv.id              = 'testo-causa-' + i;
    testoDiv.style.width     = mg.largBloccoIcona + 'px';
    testoDiv.style.textAlign = 'center';
    testoDiv.style.color     = 'rgb(120, 135, 165)';
    testoDiv.innerHTML       = c.testo.replace(/\n/g, '<br>');

    cella.appendChild(iconaHolder);
    cella.appendChild(testoDiv);
    boxCause.appendChild(cella);

    // Inizializza un mini-canvas p5 dedicato per disegnare l'icona vettoriale
    let istanza = new p5(function(p) {
      p.setup = function() {
        let iconCnv = p.createCanvas(mg.largBloccoIcona, 44);
        iconCnv.parent('icona-causa-' + i);
        p.noLoop();
      };

      p.draw = function() {
        p.clear();
        let st = statoIconeCause[i];
        disegnaIconaP5(p, st.tipo, 40, st.colore);
      };
    });

    p5IconeCause.push(istanza);
  }
}

// Aggiorna colori e opacità delle 8 cause leggendo i dati del sito corrente dal CSV
function aggiornaCause() {
  let m  = calcolaMisureSchermo();
  let mg = metricheGrigliaCause(m);
  let boxCause = document.getElementById('griglia-cause');

  let primaria = '';
  let elencoCause = [];

  // Estrae la causa principale e l'elenco completo delle cause separate da ";"
  if (sitoAttuale) {
    primaria = String(sitoAttuale.getString('Danger_Primary_Macrocategory') || '').trim().toLowerCase();
    elencoCause = String(sitoAttuale.getString('Danger_Macrocategories') || '')
      .split(';')
      .map(function(v) { return v.trim().toLowerCase(); })
      .filter(function(v) { return v !== ''; });
  }

  boxCause.style.height = mg.altTotale + 'px';
  boxCause.style.left   = '0px';
  boxCause.style.top    = mg.topGriglia + 'px';

  // Controlla per ognuna delle 8 cause se è primaria, attiva o non presente
  for (let i = 0; i < cause.length; i++) {
    let c = cause[i];
    let nomeLow    = c.nomeCSV.toLowerCase();
    let isPrimaria = (primaria !== '' && nomeLow === primaria);
    let attiva     = isPrimaria || elencoCause.includes(nomeLow);

    // Rosso per causa primaria, crema per cause attive, spento per quelle non presenti
    let opacita     = '0.32';
    let coloreIcona = coloreTempio;
    let coloreLabel = STILE.colori.spento;

    if (isPrimaria) {
      opacita     = '1';
      coloreIcona = coloreRosso;
      coloreLabel = coloreRossoTesto;
    } else if (attiva) {
      opacita     = '1';
      coloreIcona = coloreTesto;
      coloreLabel = coloreTesto;
    }

    let col = i % 2;
    let rig = Math.floor(i / 2);

    let cella = document.getElementById('causa-box-' + i);
    cella.style.width      = mg.largCella + 'px';
    cella.style.height     = mg.altRiga + 'px';
    cella.style.left       = (col * (mg.largCella + mg.gapColonneCause)) + 'px';
    cella.style.top        = (rig * (mg.altRiga + mg.gapRighe)) + 'px';
    cella.style.alignItems = 'flex-start';
    cella.style.opacity    = opacita;

    let iconaHolder = document.getElementById('icona-causa-' + i);
    iconaHolder.style.width  = mg.largBloccoIcona + 'px';
    iconaHolder.style.height = '44px';

    let testoDiv = document.getElementById('testo-causa-' + i);
    testoDiv.style.width     = mg.largBloccoIcona + 'px';
    testoDiv.style.textAlign = 'center';
    testoDiv.style.color     = (typeof coloreLabel === 'string') ? coloreLabel : 'rgb(' + coloreLabel.join(',') + ')';

    statoIconeCause[i].colore = coloreIcona;
    if (p5IconeCause[i]) {
      p5IconeCause[i].resizeCanvas(mg.largBloccoIcona, 44);
      p5IconeCause[i].redraw();
    }
  }
}

// Disegna l'icona vettoriale richiesta su una griglia virtuale 100x100 centrata
function disegnaIconaP5(p, tipo, dimensione, colore) {
  p.push();
  p.translate(p.width / 2, p.height / 2);
  p.scale(dimensione / 100);
  p.noStroke();
  p.fill(colore);

  if (tipo === 'bomba') {
    p.circle(-8, 10, 66);

    p.push();
    p.translate(18, -18);
    p.rotate(p.PI / 4);
    p.rectMode(p.CORNER);
    p.rect(-10, -14, 20, 18, 3);
    p.pop();

    p.noFill();
    p.stroke(colore);
    p.strokeWeight(5);
    p.bezier(24, -26, 28, -40, 38, -34, 40, -44);

    p.strokeWeight(4);
    p.line(44, -50, 48, -56);
    p.line(46, -44, 53, -44);
    p.line(38, -52, 38, -58);

  } else if (tipo === 'palazzo') {
    p.rect(-28, -46, 56, 92, 3);
    p.fill(coloreSfondo);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        p.rect(-20 + c * 15, -36 + r * 16, 10, 10);
      }
    }
    p.rect(-7, 28, 14, 18);

  } else if (tipo === 'manette') {
    p.noFill();
    p.stroke(colore);
    p.strokeWeight(8);
    p.circle(-18, 18, 40);
    p.circle(18, -14, 40);

    p.strokeWeight(6);
    p.line(-6, 0, 4, -6);

    p.noStroke();
    p.fill(colore);
    p.rect(-34, -4, 14, 10, 3);
    p.rect(30, -36, 14, 10, 3);

  } else if (tipo === 'trattore') {
    p.rect(-34, -8, 76, 24, 4);
    p.rect(26, -36, 7, 28);

    p.noFill();
    p.stroke(colore);
    p.strokeWeight(6);
    p.rect(-28, -42, 32, 34, 3);

    p.noStroke();
    p.fill(colore);
    p.circle(-18, 26, 42);
    p.circle(30, 32, 28);

    p.fill(coloreSfondo);
    p.circle(-18, 26, 14);
    p.circle(30, 32, 9);

  } else if (tipo === 'clima') {
    p.circle(-22, 10, 40);
    p.circle(0, -4, 48);
    p.rect(-42, 10, 60, 20, 10);

    p.fill(coloreSfondo);
    p.rect(18, -50, 26, 74, 13);
    p.circle(31, 30, 34);

    p.fill(colore);
    p.rect(23, -45, 16, 64, 8);
    p.circle(31, 30, 24);

    p.fill(coloreSfondo);
    p.rect(29, -30, 4, 50);

    p.stroke(colore);
    p.strokeWeight(3);
    p.line(44, -36, 50, -36);
    p.line(44, -24, 50, -24);
    p.line(44, -12, 50, -12);

  } else if (tipo === 'bilancia') {
    p.rect(-3, -40, 6, 76);
    p.rect(-42, -34, 84, 6, 3);
    p.rect(-24, 36, 48, 8, 3);
    p.circle(0, -42, 12);

    p.stroke(colore);
    p.strokeWeight(3);
    p.line(-34, -30, -46, 4);
    p.line(-34, -30, -22, 4);
    p.line(34, -30, 22, 4);
    p.line(34, -30, 46, 4);

    p.noStroke();
    p.arc(-34, 4, 30, 24, 0, p.PI);
    p.arc(34, 4, 30, 24, 0, p.PI);

  } else if (tipo === 'fulmine') {
    p.beginShape();
    p.vertex(12, -50);
    p.vertex(-30, 8);
    p.vertex(-4, 8);
    p.vertex(-14, 50);
    p.vertex(30, -10);
    p.vertex(4, -10);
    p.endShape(p.CLOSE);

  } else if (tipo === 'persone') {
    p.circle(0, -24, 28);
    p.circle(-30, -16, 20);
    p.circle(30, -16, 20);
    p.rect(-18, -6, 36, 44, 14, 14, 3, 3);
    p.rect(-44, 0, 22, 34, 10, 10, 3, 3);
    p.rect(22, 0, 22, 34, 10, 10, 3, 3);
  }

  p.pop();
}


// 7. MAPPA (MAPLIBRE)

// Crea la mappa dentro il div #mappa, aggiunge il segnaposto e prepara il cerchio dell'area
function inizializzaMappa() {
  // Se il contenitore HTML non esiste o la libreria MapLibre non è caricata, esce subito
  if (!document.getElementById('mappa') || typeof maplibregl === 'undefined') return;

  // Inizializza la mappa con lo stile personalizzato MapTiler e un punto di partenza provvisorio
  // Nota: MapLibre usa sempre l'ordine [longitudine, latitudine]
  mappa = new maplibregl.Map({
    container: 'mappa',
    style: MAPTILER_STYLE_URL,
    center: [35.4074, 33.2243],
    zoom: 4.5
  });

  // Aggiunge i pulsanti + e - per lo zoom nell'angolo in alto a sinistra (senza bussola)
  mappa.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');

  // Crea il segnaposto rosso (marker) e lo posiziona sulla mappa
  markerSito = new maplibregl.Marker({ color: coloreRosso })
    .setLngLat([35.4074, 33.2243])
    .addTo(mappa);

  // Aspetta che lo stile grafico della mappa sia completamente caricato prima di aggiungere i livelli
  mappa.on('load', function() {
    // Registra una sorgente dati GeoJSON che conterrà il poligono circolare del sito
    mappa.addSource('area-sito', {
      type: 'geojson',
      data: creaCerchioGeoJSON(33.2243, 35.4074, 15000)
    });

    // Livello 1: riempimento interno rosso semitrasparente del cerchio
    mappa.addLayer({
      id: 'area-sito-riempimento',
      type: 'fill',
      source: 'area-sito',
      paint: { 'fill-color': coloreRosso, 'fill-opacity': 0.28 }
    });

    // Livello 2: linea di contorno rossa attorno al cerchio
    mappa.addLayer({
      id: 'area-sito-bordo',
      type: 'line',
      source: 'area-sito',
      paint: { 'line-color': coloreRosso, 'line-width': 2 }
    });

    // Segnala che la mappa è pronta e la aggiorna subito sui dati del sito corrente
    mappaPronta = true;
    aggiornaMappa();
  });
}

// Sposta la mappa, il segnaposto e il cerchio ogni volta che si cambia sito
function aggiornaMappa() {
  if (!mappa || !mappaPronta || !sitoAttuale) return;

  // Legge latitudine e longitudine dal CSV del sito corrente
  let coords = estraiCoordinate(sitoAttuale);
  if (!coords) return;

  // Calcola quanto deve essere grande il cerchio e quanto zoomare
  let raggio = calcolaRaggioDaArea(sitoAttuale);
  let zoom   = zoomDaCategoriaArea(sitoAttuale, raggio);

  // Sposta il segnaposto rosso sulle nuove coordinate
  if (markerSito) markerSito.setLngLat([coords.lon, coords.lat]);

  // Ricalcola il poligono circolare e aggiorna la sorgente dati della mappa
  let source = mappa.getSource('area-sito');
  if (source) source.setData(creaCerchioGeoJSON(coords.lat, coords.lon, raggio));

  // Anima lo spostamento della visuale fino al nuovo sito
  mappa.flyTo({ center: [coords.lon, coords.lat], zoom: zoom });
}

// Costruisce un poligono GeoJSON a 64 lati (un cerchio) attorno a (lat, lon) dato il raggio in metri
function creaCerchioGeoJSON(lat, lon, raggioMetri) {
  let punti = 64;
  let coords = [];

  // Converte i metri in gradi: 1 grado di latitudine equivale a circa 111.320 metri,
  // mentre per la longitudine si tiene conto del restringimento dei meridiani con cos(lat)
  let gradiLat = raggioMetri / 111320;
  let gradiLon = raggioMetri / (111320 * Math.cos((lat * Math.PI) / 180));

  // Calcola i 64 punti lungo la circonferenza e li salva nel formato [lon, lat]
  for (let i = 0; i <= punti; i++) {
    let angolo = (i * 2 * Math.PI) / punti;
    coords.push([
      lon + Math.cos(angolo) * gradiLon,
      lat + Math.sin(angolo) * gradiLat
    ]);
  }

  // Restituisce l'oggetto nel formato standard GeoJSON richiesto da MapLibre
  return {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [coords] }
    }]
  };
}

// Legge la colonna Geo_Point_2D del CSV (es. "33.2243, 35.4074") e la divide in lat e lon
function estraiCoordinate(riga) {
  let geo = String(riga.getString('Geo_Point_2D') || '').trim();
  if (!geo) return null;

  let parti = geo.split(',');
  if (parti.length < 2) return null;

  let lat = parseFloat(parti[0].trim());
  let lon = parseFloat(parti[1].trim());
  if (isNaN(lat) || isNaN(lon)) return null;

  return { lat: lat, lon: lon };
}

// Converte la superficie del sito (in ettari) nel raggio equivalente in metri
function calcolaRaggioDaArea(riga) {
  let ettari = parseFloat(String(riga.getString('Area_Hectares') || '').trim());

  // Se l'area non è indicata nel CSV, usa un raggio predefinito di 15 km (15.000 m)
  if (isNaN(ettari) || ettari <= 0) return 15000;

  // 1 ettaro = 10.000 m² -> dalla formula Area = π * r² ricava r = √(Area / π)
  let raggioMetri = Math.sqrt((ettari * 10000) / Math.PI);

  // Limita il raggio tra 3 km e 250 km perché il cerchio resti sempre ben leggibile sulla mappa
  return Math.min(250000, Math.max(3000, raggioMetri));
}

// Sceglie il livello di zoom in base all'estensione del sito così da inquadrarne anche il contesto geografico
function zoomDaCategoriaArea(riga, raggio) {
  let cat = String(riga.getString('Area_Size_Category') || '').trim().toLowerCase();
  if (cat === 'very large') return 3.5;
  if (cat === 'large')      return 4.2;
  if (cat === 'medium')     return 4.8;
  if (cat === 'small')      return 5.4;

  // Se la categoria non è presente, regola lo zoom in base al raggio calcolato
  if (raggio > 120000) return 3.5;
  if (raggio > 40000)  return 4.2;
  return 5;
}