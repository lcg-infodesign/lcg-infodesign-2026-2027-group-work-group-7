
let percorsoDati = "assets/dataset.csv";

// pagina della visualizzazione meso a cui riporta il pulsante "Back"
let paginaMeso = "meso.html";

// colonne del dataset
let colonnaNome = "Name";
let colonnaImmagine = "Image";
let colonnaStato = "States_Parties";
let colonnaCategoria = "Category";
let colonnaLivello = "Danger_Severity_Score";
let colonnaEtichetta = "Danger_Urgency_Label";
let colonnaMotivazione = "Danger_Justification";
let colonnaCause = "Danger_Macrocategories";
let colonnaPrimaria = "Danger_Primary_Macrocategory";
let colonnaAnnoIscrizione = "Year_Inscription";
let colonnaAnnoPericolo = "Danger_Year";
let colonnaPunto = "Geo_Point_2D";
let colonnaArea = "Geographic_Area";
let colonnaEttari = "Area_Hectares";

// misure del progetto (desktop): larghezza della scheda, altezza, margine per le frecce
let larghDesign = 1280;

// altezza della scheda desktop: almeno "altMinima", poi si allunga fino a riempire la finestra
// (oltre "altMassima" smette di allungarsi e resta centrata, per non sparpagliare troppo)
let altMinima = 679;
let altMassima = 900;
let altUtile = altMinima;
let margineFrecce = 40;

// layout mobile: in alto c'era la barra del menu (alta 36), ora è tolta e la pagina sale di questa quantità
let tagliaSopra = 36;

// layout mobile
let sogliaMobile = 700;
let larghMobile = 390;

// colori
let coloreSfondo = [12, 34, 70];       // pannello blu
let coloreRiquadro = [30, 52, 92];     // riquadri di foto e mappa finché non si caricano
let coloreTesto = [245, 242, 236];
let coloreAccento = [232, 84, 72];     // pericolo, causa primaria, timeline dopo l'iscrizione
let coloreSpento = [120, 135, 165];    // linee e scritte secondarie

// macrocategorie: etichetta mostrata (con gli a capo) e icona disegnata
// l'ordine qui è anche l'ordine in cui compaiono le cause nella griglia
let macrocategorie = [
  { nome: "Armed Conflict & Instability", etichetta: "Armed Conflicts &\nInstability", icona: "bomba" },
  { nome: "Urban Development & Infrastructure", etichetta: "Urban Development &\nInfrastructure", icona: "palazzo" },
  { nome: "Illegal Activities", etichetta: "Illegal Activities", icona: "manette" },
  { nome: "Land Use & Biological Pressure", etichetta: "Land Use & Biological\nPressure", icona: "trattore" },
  { nome: "Climate Change & Natural Phenomena", etichetta: "Climate Change & Natural\nPhenomena", icona: "clima" },
  { nome: "Management & Institutional Deficiencies", etichetta: "Management &\nInstitutional\nDeficiencies", icona: "bilancia" },
  { nome: "Extractive Activities & Energy", etichetta: "Extractive Activities &\nEnergy", icona: "fulmine" },
  { nome: "Social, Tourism & Pollution Pressure", etichetta: "Social Pressure, Tourism &\nPollution", icona: "persone" }
];

let dati;
let pronto = false;

// dati del sito
let nome;
let paese;
let etichettaCategoria;
let coloreCategoria;
let annoInizio;
let annoPericolo;
let annoFine;
let livello;
let etichettaLivello;
let motivazione;
let causaPrimaria;          // oggetto di "macrocategorie" (o undefined)
let causeSecondarie = [];   // Danger_Macrocategories senza la primaria
let lat;
let lon;
let puntiComponenti = [];   // [lat, lon] di ogni componente (Geographic_Area)
let raggioMetri = 0;        // raggio del cerchio con la stessa area del sito

// elementi della pagina
let imgFoto;
let iframeMappa;
let divSovrapposta;
let srcMappa = "";

// impaginazione: posizioni calcolate in base ai testi del sito (vedi calcolaLayout)
let L;
let scorrimento = 0;

// responsive
let layoutMobile = false;
let scala = 1;
let offsetX = 0;
let offsetY = 0;


// CARICAMENTO CSV (p5.js 1.x)
function preload() {
  dati = loadTable(percorsoDati, ",", "header");
}


// SETUP
async function setup() {
  // l'altezza vera del canvas e la classe "mobile" del body si impostano in windowResized
  createCanvas(windowWidth, windowHeight);
  textFont("futura-pt, sans-serif");

  // p5.js 2.x: il CSV si carica qui
  if (dati === undefined) {
    dati = await loadTable(percorsoDati, ",", "header");
  }

  // raccolta dei siti in pericolo: si parte da quello con l'ID dell'indirizzo, altrimenti dal primo
  let righePericolo = [];
  let indiceSito = 0;
  let idScelto = getURLParams().id;

  for (let i = 0; i < dati.getRowCount(); i++) {
    if (dati.getString(i, "Danger").trim().toUpperCase() === "TRUE") {
      if (dati.getString(i, "ID") === idScelto) {
        indiceSito = righePericolo.length;
      }

      righePericolo.push(i);
    }
  }

  let numRiga = righePericolo[indiceSito] || 0;

  leggiSito(numRiga);

  // mappa e cerchio dell'area sopra la mappa (stile in style.css)
  iframeMappa = createElement("iframe");
  iframeMappa.attribute("title", "Mappa di " + nome);
  iframeMappa.class("mappa");

  divSovrapposta = createDiv("");
  divSovrapposta.class("mappa-sovrapposta");

  // fotografia (stile in style.css)
  let urlImmagine = dati.getString(numRiga, colonnaImmagine);

  if (urlImmagine !== "") {
    imgFoto = createImg(urlImmagine, "Foto di " + nome);
    imgFoto.attribute("referrerpolicy", "no-referrer");
    imgFoto.class("foto");

    imgFoto.elt.onerror = function () {
      imgFoto.hide();
    };
  }

  // frecce: link allo stesso indirizzo con l'ID del sito precedente e successivo (stile in style.css)
  if (righePericolo.length > 1) {
    let n = righePericolo.length;
    let precedente = righePericolo[(indiceSito + n - 1) % n];
    let successivo = righePericolo[(indiceSito + 1) % n];

    createA("?id=" + dati.getString(precedente, "ID"), "‹").class("freccia sinistra");
    createA("?id=" + dati.getString(successivo, "ID"), "›").class("freccia destra");
  }

  // pulsante per tornare alla visualizzazione meso (stile in style.css)
  createA(paginaMeso, "‹ Back").class("indietro");

  pronto = true;
  windowResized();

  // se il font arriva dopo, le misure dei testi cambiano: si rifà l'impaginazione
  document.fonts.ready.then(windowResized);
}


// LETTURA DEI DATI DEL SITO
function leggiSito(numRiga) {
  nome = dati.getString(numRiga, colonnaNome);
  paese = dati.getString(numRiga, colonnaStato).replace(/\s*,\s*/g, ", ");
  motivazione = dati.getString(numRiga, colonnaMotivazione).replace(/\s+/g, " ").trim();

  // anni: iscrizione, entrata nella lista in pericolo ("Y 2014"), anno corrente
  annoInizio = parseInt(dati.getString(numRiga, colonnaAnnoIscrizione));
  annoPericolo = parseInt(dati.getString(numRiga, colonnaAnnoPericolo).replace("Y ", ""));

  if (isNaN(annoPericolo)) annoPericolo = annoInizio;

  annoFine = max(year(), annoPericolo);

  // categoria
  let categoria = dati.getString(numRiga, colonnaCategoria);

  etichettaCategoria = "Cultural Site";
  coloreCategoria = [240, 170, 70];

  if (categoria === "Natural") {
    etichettaCategoria = "Natural Site";
    coloreCategoria = [150, 214, 90];
  } else if (categoria === "Mixed") {
    etichettaCategoria = "Mixed Site";
    coloreCategoria = [150, 170, 240];
  }

  // livello di pericolo (da 0 a 5, virgola decimale ammessa)
  livello = parseFloat(dati.getString(numRiga, colonnaLivello).replace(",", "."));

  if (isNaN(livello)) livello = 0;

  livello = constrain(livello, 0, 5);
  etichettaLivello = dati.getString(numRiga, colonnaEtichetta);

  // cause: la primaria va a sinistra, le altre in griglia (la primaria si toglie dall'elenco)
  let nomePrimaria = dati.getString(numRiga, colonnaPrimaria).trim();
  let elenco = dati.getString(numRiga, colonnaCause).split(";").map(function (voce) {
    return voce.trim();
  });

  causaPrimaria = macrocategorie.find(function (m) {
    return m.nome === nomePrimaria;
  });

  causeSecondarie = macrocategorie.filter(function (m) {
    return elenco.includes(m.nome) && m.nome !== nomePrimaria;
  });

  // posizione: Geo_Point_2D è "lat, lon"
  let punto = dati.getString(numRiga, colonnaPunto).split(",");

  lat = parseFloat(punto[0]);
  lon = parseFloat(punto[1]);

  // componenti: Geographic_Area è un MultiPoint GeoJSON con coppie [lon, lat]
  puntiComponenti = [];

  try {
    let area = JSON.parse(dati.getString(numRiga, colonnaArea));

    for (let c of area.coordinates) {
      puntiComponenti.push([c[1], c[0]]);
    }
  } catch (errore) {
    // campo vuoto o non leggibile: nessun componente
  }

  if (isNaN(lat) && puntiComponenti.length > 0) {
    lat = puntiComponenti[0][0];
    lon = puntiComponenti[0][1];
  }

  // area: ettari -> m² -> raggio del cerchio equivalente (parseFloat ignora i ".00" finali del dataset)
  let ettari = parseFloat(dati.getString(numRiga, colonnaEttari));

  raggioMetri = ettari > 0 ? sqrt(ettari * 10000 / PI) : 0;
}


// SUDDIVISIONE DEL TESTO IN RIGHE (usa textSize e textStyle correnti)
function spezzaTesto(testo, larghezza) {
  let parole = testo.split(" ");
  let righe = [];
  let corrente = "";

  for (let i = 0; i < parole.length; i++) {
    let prova = corrente === "" ? parole[i] : corrente + " " + parole[i];

    if (textWidth(prova) > larghezza && corrente !== "") {
      righe.push(corrente);
      corrente = parole[i];
    } else {
      corrente = prova;
    }
  }

  righe.push(corrente);
  return righe;
}


// LARGHEZZA DI UN TESTO A UNA CERTA DIMENSIONE
function larghezzaTesto(testo, dimensione, stile) {
  textSize(dimensione);
  textStyle(stile || NORMAL);

  let w = textWidth(testo);

  textStyle(NORMAL);
  return w;
}


// IMPAGINAZIONE
// tutte le posizioni sono in unità del progetto: dipendono dalla lunghezza dei testi,
// così cambiando sito gli elementi si spostano invece di sovrapporsi
function calcolaLayout() {
  L = layoutMobile ? layoutTelefono() : layoutDesktop();
  scorrimento = constrain(scorrimento, 0, L.motivazione.maxScorrimento);
}


function layoutDesktop() {
  let H = altUtile;
  let extra = H - altMinima;   // spazio verticale in più rispetto alla scheda minima
  let l = { larghezza: larghDesign, altezza: H, X0: 540, X1: 1239 };

  // margini sopra e sotto: crescono un poco con lo spazio in più
  let margineSopra = 28 + extra * 0.12;
  let margineSotto = 39 + extra * 0.12;

  // colonna sinistra: foto e mappa si dividono l'altezza disponibile
  let altRiquadro = (H - margineSopra - margineSotto - 36) / 2;

  l.foto = { x: 48, y: margineSopra, w: 425, h: altRiquadro };
  l.mappa = { x: 48, y: margineSopra + altRiquadro + 36, w: 425, h: altRiquadro };

  // colonna destra, dal basso: timeline allineata al fondo della mappa, sopra le cause
  let yTimeline = H - margineSotto - 25;
  let yDivisorio1 = yTimeline - 36 - extra * 0.1;
  let yDivisorio0 = yDivisorio1 - (187 + extra * 0.25);
  let yTitoliCause = yDivisorio0 - 35;
  let limiteMotivazione = yTitoliCause - 28;

  // colonna destra, dall'alto: riga con paese, categoria e livello (se non ci sta va a capo)
  l.intestazione = impaginaIntestazione(l.X0, l.X1, margineSopra + 12, 34, 20);

  // titolo: prima prova su due righe, poi su tre con un corpo più piccolo
  l.titolo = adattaTitolo(l.X0, l.intestazione.yFine + 24, l.X1 - l.X0, [
    { da: 54, a: 38, righe: 2 },
    { da: 38, a: 30, righe: 3 }
  ]);

  // motivazione: occupa lo spazio fino alle cause; con più spazio il testo è un po' più grande,
  // se non basta il testo rimpicciolisce, poi scorre
  let yBox = l.titolo.yFine + 30;
  let dimMassima = 12.5 + min(extra, 150) / 100;

  l.motivazione = adattaMotivazione(l.X0, yBox, l.X1 - l.X0, limiteMotivazione - yBox, dimMassima, 10.5);

  // lo spazio che avanza si divide in parti uguali tra intestazione, titolo, motivazione e cause
  let avanzo = limiteMotivazione - (l.motivazione.y + l.motivazione.h);

  if (avanzo > 0) {
    let passo = avanzo / 3;

    l.titolo.y += passo;
    l.titolo.yFine += passo;
    l.motivazione.y += passo * 2;
  }

  // cause: centrate in verticale sull'altezza del divisorio
  // (una riga di causa occupa circa 73 unità: dall'alto dell'icona alla fine dell'etichetta)
  let centroCause = (yDivisorio0 + yDivisorio1) / 2;
  let righeCause = max(1, ceil(causeSecondarie.length / 4));
  let altBlocco = 73 + (righeCause - 1) * 97;
  let yCause = centroCause - altBlocco / 2 + 23;

  l.cause = {
    sizeTitolo: 20,
    sizeIcona: 46,
    sizeEtichetta: 8.5,
    larghEtichetta: 132,
    titoloPrimaria: { x: 560, y: yTitoliCause },
    // titolo e griglia centrati nello spazio tra il divisorio e il bordo destro
    titoloAltre: { x: (665 + l.X1) / 2, y: yTitoliCause, allinea: CENTER },
    primaria: { x: 589, y: centroCause - 73 / 2 + 23 },
    divisorio: { x: 665, y0: yDivisorio0, y1: yDivisorio1 },
    voci: grigliaCentrata(causeSecondarie.length, 4, (665 + l.X1) / 2, 142, yCause, 97)
  };

  // timeline
  l.timeline = { x0: l.X0, x1: l.X1, y: yTimeline, sizeAnni: 12 };

  return l;
}


function layoutTelefono() {
  let m = 16;
  let w = larghMobile;
  let l = { larghezza: w, X0: m, X1: w - m };

  l.foto = { x: m, y: 52, w: w - m * 2, h: 220 };

  l.intestazione = impaginaIntestazione(l.X0, l.X1, 300, 28, 15);

  l.titolo = adattaTitolo(l.X0, l.intestazione.yFine + 20, l.X1 - l.X0, [
    { da: 32, a: 24, righe: 3 },
    { da: 24, a: 20, righe: 5 }
  ]);

  // su mobile la motivazione è sempre intera
  l.motivazione = adattaMotivazione(l.X0, l.titolo.yFine + 26, l.X1 - l.X0, Infinity, 12, 12);

  // cause: primaria sopra, le altre su tre colonne
  let y = l.motivazione.y + l.motivazione.h + 36;
  let colonna = (l.X1 - l.X0) / 3;

  l.cause = {
    sizeTitolo: 17,
    sizeIcona: 40,
    sizeEtichetta: 8.5,
    larghEtichetta: colonna - 8,
    titoloPrimaria: { x: m, y: y },
    primaria: { x: m + colonna / 2, y: y + 48 },
    titoloAltre: { x: m, y: y + 128, allinea: LEFT },
    divisorio: null,
    voci: grigliaCentrata(causeSecondarie.length, 3, (l.X0 + l.X1) / 2, colonna, y + 176, 92)
  };

  let righeCause = max(1, ceil(causeSecondarie.length / 3));
  let yTimeline = y + 176 + (righeCause - 1) * 92 + 90;

  l.timeline = { x0: l.X0, x1: l.X1, y: yTimeline, sizeAnni: 11 };

  l.mappa = { x: m, y: yTimeline + 50, w: w - m * 2, h: 260 };
  l.altezza = l.mappa.y + l.mappa.h + 24;

  return l;
}


// GRIGLIA DELLE CAUSE: righe da "perRiga" voci, ogni riga centrata su "centroX"
// (così anche l'ultima riga, se incompleta, resta al centro)
function grigliaCentrata(quante, perRiga, centroX, passoX, y0, passoY) {
  let voci = [];

  for (let i = 0; i < quante; i++) {
    let riga = floor(i / perRiga);
    let inRiga = min(perRiga, quante - riga * perRiga);
    let colonna = i % perRiga;

    voci.push({ x: centroX + (colonna - (inRiga - 1) / 2) * passoX, y: y0 + riga * passoY });
  }

  return voci;
}


// INTESTAZIONE: paese, categoria e livello affiancati, a capo quando non c'è spazio
function impaginaIntestazione(x0, x1, y, passoRiga, dimensione) {
  let piccolo = dimensione * 0.45;
  let passoCerchi = dimensione * 1.3;
  let spazio = dimensione * 1.8;

  // larghezza di ogni gruppo
  let gruppi = [
    { tipo: "paese", w: dimensione * 0.75 + larghezzaTesto(paese, dimensione) },
    { tipo: "categoria", w: dimensione * 0.95 + larghezzaTesto(etichettaCategoria, dimensione) },
    {
      tipo: "livello",
      w: larghezzaTesto("Danger level:", dimensione) + dimensione * 0.4 + passoCerchi * 5 +
        max(larghezzaTesto(etichettaLivello, piccolo, BOLD), larghezzaTesto(livello.toFixed(2) + "/5", piccolo))
    }
  ];

  let x = x0;

  for (let g of gruppi) {
    if (x > x0 && x + g.w > x1) {
      x = x0;
      y += passoRiga;
    }

    g.x = x;
    g.y = y;
    x += g.w + spazio;
  }

  return { gruppi: gruppi, dimensione: dimensione, piccolo: piccolo, passoCerchi: passoCerchi, yFine: y + dimensione / 2 };
}


// TITOLO: il corpo più grande che sta nel numero di righe indicato
function adattaTitolo(x, y, larghezza, tentativi) {
  textStyle(BOLD);

  let dimensione;
  let righe;

  for (let t of tentativi) {
    for (dimensione = t.da; dimensione >= t.a; dimensione -= 2) {
      textSize(dimensione);
      righe = spezzaTesto(nome, larghezza);

      if (righe.length <= t.righe) {
        textStyle(NORMAL);
        return { x: x, y: y, dimensione: dimensione, interlinea: dimensione * 1.02, righe: righe, yFine: y + righe.length * dimensione * 1.02 };
      }
    }
  }

  // nessun tentativo basta: si tiene l'ultimo corpo con tutte le righe necessarie
  dimensione = tentativi[tentativi.length - 1].a;
  textStyle(NORMAL);
  return { x: x, y: y, dimensione: dimensione, interlinea: dimensione * 1.02, righe: righe, yFine: y + righe.length * dimensione * 1.02 };
}


// MOTIVAZIONE: riquadro rosso con il testo; altezza massima "altMax", poi scorrimento
function adattaMotivazione(x, y, larghezza, altMax, dimMax, dimMin) {
  let margine = 12;
  let larghInterna = larghezza - margine * 2 - 6;
  let altInterna = altMax - margine * 2;
  let dimensione;
  let righe = [];

  for (dimensione = dimMax; dimensione >= dimMin; dimensione -= 0.5) {
    textSize(dimensione);
    righe = spezzaTesto(motivazione, larghInterna);

    if (righe.length * dimensione * 1.35 <= altInterna) break;
  }

  dimensione = max(dimensione, dimMin);

  let interlinea = dimensione * 1.35;
  let altTesto = righe.length * interlinea;
  let altVisibile = min(altTesto, altInterna);

  return {
    x: x, y: y, w: larghezza, h: altVisibile + margine * 2,
    margine: margine, dimensione: dimensione, interlinea: interlinea, righe: righe,
    altVisibile: altVisibile, maxScorrimento: max(0, altTesto - altVisibile),
    vuota: motivazione === ""
  };
}


// SCALA DELLA PAGINA (va calcolata prima dell'impaginazione: l'altezza desktop dipende dalla finestra)
function calcolaScala() {
  if (layoutMobile) {
    scala = windowWidth / larghMobile;
    offsetX = 0;
    offsetY = -tagliaSopra * scala;
  } else {
    // scala uguale in x e y (i testi non si deformano); la scheda si allunga per riempire
    // l'altezza della finestra (fino ad altMassima) e resta centrata
    scala = min(windowWidth / (larghDesign + margineFrecce * 2), windowHeight / altMinima);
    altUtile = constrain(windowHeight / scala, altMinima, altMassima);
    offsetX = (windowWidth - larghDesign * scala) / 2;
    offsetY = (windowHeight - altUtile * scala) / 2;
  }
}


// POSIZIONE DI FOTO E MAPPA
function aggiornaImpaginazione() {
  if (imgFoto !== undefined) {
    posiziona(imgFoto, L.foto);
  }

  posiziona(iframeMappa, L.mappa);
  posiziona(divSovrapposta, L.mappa);
  aggiornaMappa();
}


// POSIZIONE DI UN ELEMENTO HTML A PARTIRE DA UN RETTANGOLO DEL PROGETTO
function posiziona(elemento, r) {
  elemento.position(offsetX + r.x * scala, offsetY + r.y * scala);
  elemento.size(r.w * scala, r.h * scala);
}


// MAPPA: zoom scelto in base all'area, cerchio rosso grande come il sito, punti dei componenti
function aggiornaMappa() {
  if (isNaN(lat) || isNaN(lon)) {
    iframeMappa.hide();
    divSovrapposta.hide();
    return;
  }

  let w = L.mappa.w * scala;
  let h = L.mappa.h * scala;
  let metriPerPixelZoom0 = 156543.03 * cos(radians(lat));
  let zoom = 6;
  let raggioPx = 14;

  if (raggioMetri > 0) {
    // zoom con cui il cerchio occupa circa un quinto della mappa
    let obiettivo = min(w, h) * 0.2;

    zoom = constrain(floor(Math.log2(metriPerPixelZoom0 * obiettivo / raggioMetri)), 2, 17);
    raggioPx = max(6, raggioMetri / (metriPerPixelZoom0 / pow(2, zoom)));
  }

  let src = "https://maps.google.com/maps?q=" + lat + "," + lon + "&z=" + zoom + "&t=m&hl=en&output=embed";

  if (src !== srcMappa) {
    srcMappa = src;
    iframeMappa.attribute("src", src);
  }

  // componenti (proiezione di Mercatore, come Google Maps)
  let mondo = 256 * pow(2, zoom);
  let cerchietti = "";

  if (puntiComponenti.length > 1) {
    for (let p of puntiComponenti) {
      let px = w / 2 + (p[1] - lon) / 360 * mondo;
      let py = h / 2 + (mercatoreY(p[0]) - mercatoreY(lat)) * mondo;

      if (px > 0 && px < w && py > 0 && py < h) {
        cerchietti += '<circle cx="' + px + '" cy="' + py + '" r="3" fill="rgb(' + coloreAccento + ')"/>';
      }
    }
  }

  // segnaposto rosso al centro
  let s = 1.1 * scala;
  let segnaposto =
    '<g transform="translate(' + w / 2 + ',' + h / 2 + ') scale(' + s + ')">' +
    '<path d="M0 0 C-2 -6 -8 -9 -8 -15 A8 8 0 1 1 8 -15 C8 -9 2 -6 0 0 Z" fill="rgb(' + coloreAccento + ')"/>' +
    '<circle cx="0" cy="-15" r="3" fill="white"/></g>';

  divSovrapposta.html(
    '<svg width="' + w + '" height="' + h + '">' +
    '<circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + raggioPx + '" fill="rgba(' + coloreAccento + ',0.25)" stroke="rgba(' + coloreAccento + ',0.7)"/>' +
    cerchietti + segnaposto + '</svg>'
  );
}


function mercatoreY(latitudine) {
  let s = sin(radians(latitudine));
  return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * PI);
}


// DISEGNO PRINCIPALE
function draw() {
  background(coloreSfondo);

  if (!pronto) return;

  push();
  translate(offsetX, offsetY);
  scale(scala);
  disegnaRiquadri();
  disegnaIntestazione();
  disegnaTitolo();
  disegnaMotivazione();
  disegnaCause();
  disegnaTimeline();
  pop();
}


// RIQUADRI DI FOTO E MAPPA (visibili finché le immagini non si caricano)
function disegnaRiquadri() {
  noStroke();
  fill(coloreRiquadro);
  rect(L.foto.x, L.foto.y, L.foto.w, L.foto.h, 8);
  rect(L.mappa.x, L.mappa.y, L.mappa.w, L.mappa.h, 8);
}


// PAESE, CATEGORIA E LIVELLO DI PERICOLO
function disegnaIntestazione() {
  let I = L.intestazione;
  let d = I.dimensione;

  textAlign(LEFT, CENTER);
  textSize(d);
  noStroke();

  for (let g of I.gruppi) {
    if (g.tipo === "paese") {
      // segnaposto
      let cx = g.x + d * 0.25;

      fill(coloreTesto);
      circle(cx, g.y - d * 0.15, d * 0.5);
      triangle(cx - d * 0.23, g.y - d * 0.05, cx + d * 0.23, g.y - d * 0.05, cx, g.y + d * 0.45);
      fill(coloreSfondo);
      circle(cx, g.y - d * 0.15, d * 0.2);

      fill(coloreTesto);
      text(paese, g.x + d * 0.75, g.y);
    }

    if (g.tipo === "categoria") {
      fill(coloreCategoria);
      circle(g.x + d * 0.3, g.y, d * 0.6);
      fill(coloreTesto);
      text(etichettaCategoria, g.x + d * 0.95, g.y);
    }

    if (g.tipo === "livello") {
      fill(coloreAccento);
      textSize(d);
      text("Danger level:", g.x, g.y);

      // cinque cerchi: pieni fino al valore del dataset arrotondato
      let x = g.x + textWidth("Danger level:") + d * 0.4 + I.passoCerchi / 2;

      for (let i = 0; i < 5; i++) {
        if (i < round(livello)) {
          noStroke();
          fill(coloreAccento);
        } else {
          noFill();
          stroke(coloreTesto);
          strokeWeight(1.2);
        }

        circle(x + i * I.passoCerchi, g.y, d * 1.05);
      }

      // etichetta (Danger_Urgency_Label) sopra il punteggio (Danger_Severity_Score)
      noStroke();
      fill(coloreAccento);

      let xTesto = x + 4.5 * I.passoCerchi + 4;

      textStyle(BOLD);
      textSize(I.piccolo);
      text(etichettaLivello, xTesto, g.y - I.piccolo * 0.7);
      textStyle(NORMAL);
      text(livello.toFixed(2) + "/5", xTesto, g.y + I.piccolo * 0.7);
      textSize(d);
    }
  }
}


// NOME DEL SITO
function disegnaTitolo() {
  let T = L.titolo;

  fill(coloreTesto);
  noStroke();
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(T.dimensione);

  for (let i = 0; i < T.righe.length; i++) {
    text(T.righe[i], T.x, T.y + i * T.interlinea);
  }

  textStyle(NORMAL);
}


// MOTIVAZIONE DEL PERICOLO (riquadro rosso, scorre con la rotella se il testo è lungo)
function disegnaMotivazione() {
  let M = L.motivazione;

  if (M.vuota) return;

  noFill();
  stroke(coloreAccento);
  strokeWeight(1.5);
  rect(M.x, M.y, M.w, M.h, 6);
  noStroke();

  // testo di Danger_Justification ritagliato dentro il riquadro (ritaglio diretto sul canvas)
  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(M.x, M.y + M.margine, M.w, M.altVisibile);
  drawingContext.clip();

  fill(coloreTesto);
  textAlign(LEFT, TOP);
  textSize(M.dimensione);

  for (let i = 0; i < M.righe.length; i++) {
    text(M.righe[i], M.x + M.margine, M.y + M.margine + i * M.interlinea - scorrimento);
  }

  drawingContext.restore();
  pop();

  // barra di scorrimento sottile, solo se serve
  if (M.maxScorrimento > 0) {
    let xBarra = M.x + M.w - 8;
    let altPollice = max(16, M.altVisibile * M.altVisibile / (M.altVisibile + M.maxScorrimento));
    let yPollice = lerp(M.y + M.margine, M.y + M.margine + M.altVisibile - altPollice, scorrimento / M.maxScorrimento);

    fill(coloreRiquadro);
    rect(xBarra, M.y + M.margine, 3, M.altVisibile, 2);
    fill(coloreAccento);
    rect(xBarra, yPollice, 3, altPollice, 2);
  }
}


// CAUSE: primaria a sinistra, le altre macrocategorie in griglia
function disegnaCause() {
  let C = L.cause;

  noStroke();
  textAlign(LEFT, CENTER);
  textSize(C.sizeTitolo);
  fill(coloreAccento);
  text("Primary:", C.titoloPrimaria.x, C.titoloPrimaria.y);
  fill(coloreTesto);
  textAlign(C.titoloAltre.allinea, CENTER);
  text("Main Causes of Danger:", C.titoloAltre.x, C.titoloAltre.y);

  // causa primaria in rosso
  if (causaPrimaria !== undefined) {
    disegnaCausa(causaPrimaria, C.primaria.x, C.primaria.y, coloreAccento);
  }

  // divisorio verticale (solo desktop)
  if (C.divisorio !== null) {
    stroke(coloreSpento);
    strokeWeight(1);
    line(C.divisorio.x, C.divisorio.y0, C.divisorio.x, C.divisorio.y1);
    noStroke();
  }

  for (let i = 0; i < causeSecondarie.length; i++) {
    disegnaCausa(causeSecondarie[i], C.voci[i].x, C.voci[i].y, coloreTesto);
  }

  // nessun'altra causa oltre la primaria
  if (causeSecondarie.length === 0) {
    fill(coloreSpento);
    textAlign(C.titoloAltre.allinea, CENTER);
    textSize(C.sizeEtichetta * 1.4);
    text("No other causes listed", C.titoloAltre.x, C.titoloAltre.y + 40);
  }
}


// UNA CAUSA: icona e nome sotto
function disegnaCausa(causa, x, y, colore) {
  let C = L.cause;

  disegnaIcona(causa.icona, x, y, C.sizeIcona, colore);

  fill(colore);
  noStroke();
  textAlign(CENTER, TOP);
  textSize(C.sizeEtichetta);
  textLeading(C.sizeEtichetta * 1.25);
  text(causa.etichetta, x, y + C.sizeIcona * 0.62);
}


// TIMELINE: bianca dall'iscrizione all'entrata in pericolo, rossa fino a oggi
function disegnaTimeline() {
  let T = L.timeline;
  let frazione = constrain((annoPericolo - annoInizio) / max(1, annoFine - annoInizio), 0, 1);
  let xMezzo = lerp(T.x0, T.x1, frazione);

  noStroke();
  fill(coloreTesto);
  rect(T.x0, T.y, xMezzo - T.x0, 6, 3);
  fill(coloreAccento);
  rect(xMezzo, T.y, T.x1 - xMezzo, 6, 3);

  // anni: quello in pericolo è sempre visibile, gli estremi solo se non lo toccano
  textSize(T.sizeAnni);

  let yAnni = T.y + 20;
  let wAnno = textWidth("0000");
  let xPericolo = constrain(xMezzo, T.x0 + wAnno / 2, T.x1 - wAnno / 2);

  if (annoInizio !== annoPericolo && xPericolo - T.x0 > wAnno * 1.6) {
    fill(coloreTesto);
    textAlign(LEFT, CENTER);
    text(annoInizio, T.x0, yAnni);
  }

  if (annoFine !== annoPericolo && T.x1 - xPericolo > wAnno * 1.6) {
    fill(coloreAccento);
    textAlign(RIGHT, CENTER);
    text(annoFine, T.x1, yAnni);
  }

  fill(coloreAccento);
  textAlign(CENTER, CENTER);
  text(annoPericolo, xPericolo, yAnni);
}


// ICONE DELLE MACROCATEGORIE (disegnate in un quadrato da -50 a 50, poi scalate)
function disegnaIcona(tipo, x, y, dimensione, colore) {
  push();
  translate(x, y);
  scale(dimensione / 100);
  noStroke();
  fill(colore);

  if (tipo === "bomba") {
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

  if (tipo === "palazzo") {
    rect(-28, -46, 56, 92, 3);
    fill(coloreSfondo);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        rect(-20 + c * 15, -36 + r * 16, 10, 10);
      }
    }

    rect(-7, 28, 14, 18);
  }

  if (tipo === "manette") {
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

  if (tipo === "trattore") {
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

  if (tipo === "clima") {
    // nuvola
    circle(-22, 10, 40);
    circle(0, -4, 48);
    rect(-42, 10, 60, 20, 10);
    // termometro staccato dalla nuvola con un bordo blu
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

  if (tipo === "bilancia") {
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

  if (tipo === "fulmine") {
    beginShape();
    vertex(12, -50);
    vertex(-30, 8);
    vertex(-4, 8);
    vertex(-14, 50);
    vertex(30, -10);
    vertex(4, -10);
    endShape(CLOSE);
  }

  if (tipo === "persone") {
    circle(0, -24, 28);
    circle(-30, -16, 20);
    circle(30, -16, 20);
    rect(-18, -6, 36, 44, 14, 14, 3, 3);
    rect(-44, 0, 22, 34, 10, 10, 3, 3);
    rect(22, 0, 22, 34, 10, 10, 3, 3);
  }

  pop();
}


// SCORRIMENTO DELLA MOTIVAZIONE CON LA ROTELLA (solo desktop: su mobile il testo è intero)
function mouseWheel(evento) {
  if (!pronto || L.motivazione.maxScorrimento === 0) return;

  let M = L.motivazione;

  // coordinate del mouse nel progetto
  let x = (mouseX - offsetX) / scala;
  let y = (mouseY - offsetY) / scala;

  if (x > M.x && x < M.x + M.w && y > M.y && y < M.y + M.h) {
    scorrimento = constrain(scorrimento + evento.delta * 0.5 / scala, 0, M.maxScorrimento);
    return false;
  }
}


// RIDIMENSIONAMENTO FINESTRA
function windowResized() {
  layoutMobile = windowWidth < sogliaMobile;

  // la classe "mobile" attiva le regole mobile di style.css
  document.body.classList.toggle("mobile", layoutMobile);

  if (!pronto) return;

  calcolaScala();
  calcolaLayout();

  let altezza = layoutMobile ? (L.altezza - tagliaSopra) * windowWidth / larghMobile : windowHeight;

  resizeCanvas(windowWidth, altezza);
  aggiornaImpaginazione();
}
