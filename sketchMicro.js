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
let coloreSfondo = STILE.colori.sfondo;       // pannello blu
let coloreRiquadro = STILE.colori.riquadro;     // riquadri di foto e mappa finché non si caricano
let coloreTesto = STILE.colori.testoBianco;
let coloreAccento = STILE.colori.accento;     // pericolo, causa primaria, timeline dopo l'iscrizione
let coloreSpento = STILE.colori.spento;    // linee e scritte secondarie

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
let divMappa;
let mappa;                  // mappa MapLibre (undefined se la libreria non è caricata)

// stile della mappa: tile vettoriali di OpenFreeMap (gratis, senza chiave)
let stileMappa = "https://tiles.openfreemap.org/styles/positron";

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

  // contenitore della mappa (la mappa vera si crea dopo, quando il contenitore ha la sua misura)
  divMappa = createDiv("");
  divMappa.attribute("aria-label", "Mappa di " + nome);
  divMappa.class("mappa");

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
  creaMappa();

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
  let l = { larghezza: larghDesign, altezza: H, X0: 525, X1: 1239 };

  // margini sopra e sotto: crescono un poco con lo spazio in più
  let margineSopra = 28 + extra * 0.12;
  let margineSotto = 39 + extra * 0.12;

  // colonna sinistra: foto e mappa si dividono l'altezza disponibile
  let altRiquadro = (H - margineSopra - margineSotto - 36) / 2;

  l.foto = { x: 48, y: margineSopra, w: 425, h: altRiquadro };
  l.mappa = { x: 48, y: margineSopra + altRiquadro + 36, w: 425, h: altRiquadro };

  // colonna destra, in basso: livello di pericolo a sinistra e timeline a destra, all'altezza del fondo della mappa
  let yRiga = H - margineSotto - 28;

  l.livello = impaginaIntestazione(l.X0, l.X1, yRiga, 34, 22, ["livello"]);

  let fineLivello = l.livello.gruppi[0].x + l.livello.gruppi[0].w;

  l.timeline = { x0: fineLivello + 40, x1: l.X1, y: yRiga - 8, sizeAnni: 12 };

  // cause: sopra la riga del livello; l'altezza dipende da quante righe di icone servono
  // (58 dal titolo al centro delle icone, 97 tra una riga e l'altra, 62 per icona ed etichetta)
  let righeCause = max(1, ceil(causeSecondarie.length / 4));
  let altCause = 58 + (righeCause - 1) * 97 + 62;
  let yTitoliCause = yRiga - 55 - extra * 0.15 - altCause;
  let limiteMotivazione = yTitoliCause - 30;

  l.cause = {
    sizeTitolo: 20,
    sizeIcona: 46,
    sizeEtichetta: 8.5,
    larghEtichetta: 132,
    // "Primary" a sinistra: titolo e icona centrati sulla stessa verticale
    titoloPrimaria: { x: l.X0 + 66, y: yTitoliCause, allinea: CENTER },
    primaria: { x: l.X0 + 66, y: yTitoliCause + 58 },
    // "Main Causes of Danger" a destra, con la griglia su quattro colonne
    titoloAltre: { x: l.X0 + 170, y: yTitoliCause, allinea: LEFT },
    divisorio: null,
    voci: griglia(causeSecondarie.length, 4, l.X0 + 170 + 66, 136, yTitoliCause + 58, 97, false)
  };

  // colonna destra, dall'alto: titolo allineato alla foto (prima su due righe, poi su tre più piccolo)
  l.titolo = adattaTitolo(l.X0, margineSopra, l.X1 - l.X0, [
    { da: 60, a: 42, righe: 2 },
    { da: 42, a: 32, righe: 3 }
  ]);

  // paese e categoria sotto il titolo
  l.intestazione = impaginaIntestazione(l.X0, l.X1, l.titolo.yFine + 28, 34, 20, ["paese", "categoria"]);

  // motivazione: occupa lo spazio fino alle cause; con più spazio il testo è un po' più grande,
  // se non basta il testo rimpicciolisce, poi scorre
  let yTesto = l.intestazione.yFine + 24;
  let dimMassima = 12.5 + min(extra, 150) / 100;

  l.motivazione = adattaMotivazione(l.X0, yTesto, l.X1 - l.X0, limiteMotivazione - yTesto, dimMassima, 10.5);

  // lo spazio che avanza si divide in parti uguali tra titolo, intestazione, motivazione e cause
  let avanzo = limiteMotivazione - (l.motivazione.y + l.motivazione.h);

  if (avanzo > 0) {
    let passo = avanzo / 3;

    for (let g of l.intestazione.gruppi) {
      g.y += passo;
    }

    l.intestazione.yFine += passo;
    l.motivazione.y += passo * 2;
  }

  return l;
}


function layoutTelefono() {
  let m = 16;
  let w = larghMobile;
  let l = { larghezza: w, X0: m, X1: w - m };

  l.foto = { x: m, y: 52, w: w - m * 2, h: 220 };

  // titolo, poi paese e categoria
  l.titolo = adattaTitolo(l.X0, 300, l.X1 - l.X0, [
    { da: 32, a: 24, righe: 3 },
    { da: 24, a: 20, righe: 5 }
  ]);

  l.intestazione = impaginaIntestazione(l.X0, l.X1, l.titolo.yFine + 24, 28, 15, ["paese", "categoria"]);

  // su mobile la motivazione è sempre intera
  l.motivazione = adattaMotivazione(l.X0, l.intestazione.yFine + 22, l.X1 - l.X0, Infinity, 12, 12);

  // cause: primaria sopra, le altre su tre colonne
  let y = l.motivazione.y + l.motivazione.h + 36;
  let colonna = (l.X1 - l.X0) / 3;

  l.cause = {
    sizeTitolo: 17,
    sizeIcona: 40,
    sizeEtichetta: 8.5,
    larghEtichetta: colonna - 8,
    titoloPrimaria: { x: m, y: y, allinea: LEFT },
    primaria: { x: m + colonna / 2, y: y + 48 },
    titoloAltre: { x: m, y: y + 128, allinea: LEFT },
    divisorio: null,
    voci: griglia(causeSecondarie.length, 3, (l.X0 + l.X1) / 2, colonna, y + 176, 92, true)
  };

  // livello di pericolo e, sotto, timeline
  let righeCause = max(1, ceil(causeSecondarie.length / 3));
  let yLivello = y + 176 + (righeCause - 1) * 92 + 90;

  l.livello = impaginaIntestazione(l.X0, l.X1, yLivello, 28, 15, ["livello"]);

  let yTimeline = l.livello.yFine + 26;

  l.timeline = { x0: l.X0, x1: l.X1, y: yTimeline, sizeAnni: 11 };

  l.mappa = { x: m, y: yTimeline + 50, w: w - m * 2, h: 260 };
  l.altezza = l.mappa.y + l.mappa.h + 24;

  return l;
}


// GRIGLIA DELLE CAUSE: righe da "perRiga" voci
// centrata = true: ogni riga è centrata su "x" (anche l'ultima, se incompleta)
// centrata = false: le righe partono da sinistra e "x" è il centro della prima colonna
function griglia(quante, perRiga, x, passoX, y0, passoY, centrata) {
  let voci = [];

  for (let i = 0; i < quante; i++) {
    let riga = floor(i / perRiga);
    let inRiga = min(perRiga, quante - riga * perRiga);
    let colonna = i % perRiga;
    let xVoce = centrata ? x + (colonna - (inRiga - 1) / 2) * passoX : x + colonna * passoX;

    voci.push({ x: xVoce, y: y0 + riga * passoY });
  }

  return voci;
}


// INTESTAZIONE: gruppi affiancati (paese, categoria, livello), a capo quando non c'è spazio
// "tipi" dice quali gruppi mettere in questa riga e in che ordine
function impaginaIntestazione(x0, x1, y, passoRiga, dimensione, tipi) {
  let piccolo = dimensione * 0.45;
  let passoCerchi = dimensione * 1.3;
  let spazio = dimensione * 1.8;

  // larghezza di ogni gruppo
  let larghezze = {
    paese: dimensione * 0.75 + larghezzaTesto(paese, dimensione),
    categoria: dimensione * 0.95 + larghezzaTesto(etichettaCategoria, dimensione),
    livello: larghezzaTesto("Danger level:", dimensione) + dimensione * 0.4 + passoCerchi * 5 +
      max(larghezzaTesto(etichettaLivello, piccolo, BOLD), larghezzaTesto(livello.toFixed(2) + "/5", piccolo))
  };

  let gruppi = tipi.map(function (tipo) {
    return { tipo: tipo, w: larghezze[tipo] };
  });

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
  let larghInterna = larghezza - margine * 2 - 6;   // a destra resta spazio per la barra di scorrimento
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

  posiziona(divMappa, L.mappa);
  inquadraSito();
}


// POSIZIONE DI UN ELEMENTO HTML A PARTIRE DA UN RETTANGOLO DEL PROGETTO
function posiziona(elemento, r) {
  elemento.position(offsetX + r.x * scala, offsetY + r.y * scala);
  elemento.size(r.w * scala, r.h * scala);
}


// MAPPA (MapLibre GL): segnaposto sul punto del sito, cerchio grande come la sua area, punti dei componenti
function creaMappa() {
  if (typeof maplibregl === "undefined" || isNaN(lat) || isNaN(lon)) {
    divMappa.hide();
    return;
  }

  let colore = "rgb(" + coloreAccento + ")";

  mappa = new maplibregl.Map({
    container: divMappa.elt,
    style: stileMappa,
    center: [lon, lat],
    zoom: 6,
    attributionControl: { compact: true },
    // su mobile la pagina scorre: la mappa si muove solo con due dita
    cooperativeGestures: layoutMobile
  });

  mappa.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  // segnaposto rosso sulle coordinate di Geo_Point_2D
  new maplibregl.Marker({ color: colore }).setLngLat([lon, lat]).addTo(mappa);

  // cerchio e componenti si aggiungono quando lo stile è caricato
  mappa.on("load", function () {
    if (raggioMetri > 0) {
      mappa.addSource("area", { type: "geojson", data: cerchioGeo(lat, lon, raggioMetri) });
      mappa.addLayer({ id: "area-riempimento", type: "fill", source: "area", paint: { "fill-color": colore, "fill-opacity": 0.25 } });
      mappa.addLayer({ id: "area-bordo", type: "line", source: "area", paint: { "line-color": colore, "line-opacity": 0.7, "line-width": 1.5 } });
    }

    if (puntiComponenti.length > 1) {
      let punti = puntiComponenti.map(function (p) {
        return { type: "Feature", geometry: { type: "Point", coordinates: [p[1], p[0]] } };
      });

      mappa.addSource("componenti", { type: "geojson", data: { type: "FeatureCollection", features: punti } });
      mappa.addLayer({
        id: "componenti",
        type: "circle",
        source: "componenti",
        paint: { "circle-color": colore, "circle-radius": 4, "circle-stroke-color": "white", "circle-stroke-width": 1 }
      });
    }
  });

  inquadraSito();
}


// INQUADRATURA: il cerchio dell'area occupa circa il 40% della mappa (zoom 6 se l'area non c'è)
function inquadraSito() {
  if (mappa === undefined) return;

  mappa.resize();

  if (raggioMetri > 0) {
    let lato = min(L.mappa.w, L.mappa.h) * scala;
    let dLat = degrees(raggioMetri / 6371000);
    let dLon = dLat / cos(radians(lat));

    mappa.fitBounds([[lon - dLon, lat - dLat], [lon + dLon, lat + dLat]], { padding: lato * 0.3, maxZoom: 16, animate: false });
  } else {
    mappa.jumpTo({ center: [lon, lat], zoom: 6 });
  }
}


// CERCHIO GEOGRAFICO: poligono GeoJSON di raggio "metri" attorno a (latitudine, longitudine)
function cerchioGeo(latitudine, longitudine, metri) {
  let punti = [];
  let dLat = degrees(metri / 6371000);
  let dLon = dLat / cos(radians(latitudine));

  for (let i = 0; i <= 64; i++) {
    let a = TWO_PI * i / 64;

    punti.push([longitudine + dLon * sin(a), latitudine + dLat * cos(a)]);
  }

  return { type: "Feature", geometry: { type: "Polygon", coordinates: [punti] } };
}


// DISEGNO PRINCIPALE
function draw() {
  background(coloreSfondo);

  if (!pronto) return;

  push();
  translate(offsetX, offsetY);
  scale(scala);
  disegnaRiquadri();
  disegnaIntestazione(L.intestazione);
  disegnaIntestazione(L.livello);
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


// PAESE, CATEGORIA E LIVELLO DI PERICOLO (disegna i gruppi di una riga di impaginaIntestazione)
function disegnaIntestazione(I) {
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


// CAUSE: le macrocategorie in griglia, la primaria a parte (in rosso)
function disegnaCause() {
  let C = L.cause;

  noStroke();
  textSize(C.sizeTitolo);
  fill(coloreAccento);
  textAlign(C.titoloPrimaria.allinea, CENTER);
  text("Primary:", C.titoloPrimaria.x, C.titoloPrimaria.y);
  fill(coloreTesto);
  textAlign(C.titoloAltre.allinea, CENTER);
  text("Main Causes of Danger:", C.titoloAltre.x, C.titoloAltre.y);

  // causa primaria in rosso
  if (causaPrimaria !== undefined) {
    disegnaCausa(causaPrimaria, C.primaria.x, C.primaria.y, coloreAccento);
  }

  // divisorio verticale (se il layout lo prevede)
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
