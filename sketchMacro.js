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
      let posizioneScrollTimeline = 0; // posizione di scorrimento lungo l'array "anniDisponibili"
      let staiTrascinandoTimeline = false; // Distingue il trascinamento attivo dal "rilascio"
      let ultimoMouseXTimeline = 0; // Di quanto e in che direzione si è spostato il cursore
      let righeDataset = []; // Memorizza i dati del dataset in un array
      let areaSensibileTimeline = null; // Memorizza le coordinate della timeline per l'interazione del mouse

    // variabili per interazione colonne
      let areaHover = -1; // Vale -1 quando il mouse non è su nessuna colonna
      let tooltipInfo = null; // Contiene i dati della singola barra su cui passa il mouse, se non è null disegna la finestra di dettaglio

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

  // Pulisce le righe del CSV e raccoglie gli anni
  righeDataset = []; // Svuota l'array prima di riempirlo con i dati puliti del CSV
  anniDisponibili = []; // Svuota l'array prima di riempirlo con gli anni trovati nel CSV

  // Creo un ciclo per ripetere tutte le righe del dataset e raccogliere i dati necessari
  for (let r = 0; r < datiSitoUnesco.getRowCount(); r++) {
    // prende dal dataset la riga r e la colonna Region_Code, Category, Danger e Year_Inscription
    let macroArea = datiSitoUnesco.getString(r, 'Region_Code');
    let categoria = datiSitoUnesco.getString(r, 'Category');

    let pericoloTesto = datiSitoUnesco.getString(r, 'Danger'); // Valore della colonna Danger letto come testo (stringa), prima di trasformarlo in un valore vero/falso (inPericolo)
    let inPericolo = (pericoloTesto === 'TRUE');

    let anno = datiSitoUnesco.getNum(r, 'Year_Inscription');
    // Aggiunge l'anno alla lista solo in alcuni casi
    // Prima controlla che sia valido, ossia maggire di 0
    if (anno > 0) {
    let annoGiaPresente = false;
      // Se l'anno è già presente nell'array non lo aggiunge di nuovo
      for (let i = 0; i < anniDisponibili.length; i++) {
        if (anniDisponibili[i] === anno) {
          annoGiaPresente = true; 
        }
      }
      // Se non c'era ancora, lo aggiunge alla fine dell'array
      if (!annoGiaPresente) {
        anniDisponibili[anniDisponibili.length] = anno;
      }
    }

    // Aggiunge l'anno all'array "anniDisponibili" 
    righeDataset.push({
      macroArea,
      categoria,
      inPericolo,
      anno
    });
  }

  // Crea un ciclo che scorre l'array "anniDisponibili" e ordina gli anni in ordine crescente
  // i e j sono indici dell'array anniDisponibili non gli anni stessi
  for (let i = 0; i < anniDisponibili.length; i++) {
    // Confronta l'anno corrente (i) con l'anno successivo (j)
    for (let j = i + 1; j < anniDisponibili.length; j++) {
      // se l'anno corrente è maggiore dell'anno successivo, scambia i due valori per metterli in ordine crescente
      if (anniDisponibili[i] > anniDisponibili[j]) {
        [anniDisponibili[i], anniDisponibili[j]] = [anniDisponibili[j], anniDisponibili[i]];
      }
    }
  }

  annoMinimo = anniDisponibili[0];
  annoMassimo = anniDisponibili[anniDisponibili.length - 1];
  annoSelezionato = annoMassimo; // l'anno selezionato di default è l'anno massimo disponibile nel dataset
  posizioneScrollTimeline = anniDisponibili.length - 1; // inizializza la posizione della timeline sull'anno massimo disponibile

  // Ricalcola i dati da mostrare sullo schermo in base all'anno selezionato (inizialmente l'anno massimo disponibile nel dataset)
  aggiornaDatiPerAnno(annoSelezionato);
}

// DATI MOSTRATI CON LA LINEA DEL TEMPO
// Ricalcola i dati da mostrare sullo schermo in base all'anno selezionato (inizialmente l'anno massimo disponibile nel dataset)
function aggiornaDatiPerAnno(annoSelezionato) {
  // Inizializza i conteggi a zero per ogni macro area così se cambio anno indietro non somma i valori ma li ricalcola da zero
  for (let i = 0; i < datiMacro.length; i++) {
    datiMacro[i].culturali = 0;
    datiMacro[i].naturali = 0;
    datiMacro[i].misti = 0;
    datiMacro[i].culturaliPericolo = 0;
    datiMacro[i].naturaliPericolo = 0;
    datiMacro[i].mistiPericolo = 0;
  }

  // Ciclo che scorre tutte le righe del dataset e aggiorna i conteggi per ogni macro area in base all'anno selezionato
  for (let r = 0; r < righeDataset.length; r++) {
    let elementoattuale = righeDataset[r];
    // Se l'anno del sito è maggiore dell'anno selezionato, salta questa iterazione e passa al prossimo sito
    if (elementoattuale.anno > annoSelezionato) continue;

    // Ciclo che serve ad abbinare ogni singolo sito alla sua macro-area dentro datiMacro per sommarlo al totale giusto
    for (let i = 0; i < datiMacro.length; i++) {
      if (datiMacro[i].code === elementoattuale.macroArea) {
        if (elementoattuale.categoria === 'Cultural') {
          datiMacro[i].culturali++;
          if (elementoattuale.inPericolo) datiMacro[i].culturaliPericolo++;
        } else if (elementoattuale.categoria === 'Natural') {
          datiMacro[i].naturali++;
          if (elementoattuale.inPericolo) datiMacro[i].naturaliPericolo++;
        } else if (elementoattuale.categoria === 'Mixed') {
          datiMacro[i].misti++;
          if (elementoattuale.inPericolo) datiMacro[i].mistiPericolo++;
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

  // Finestra dei dettagli al passaggio del mouse sulle barre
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
    let dimensioneSwatch = 9; // quadratino colore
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

// SCALA VALORI A SINISTRA DEL TEMPIO 
function disegnaScalaSinistra (xInizioTempio, yInizioColonne, larghezzaTempio, altezzaColonne, yInizioBase, larghezzaColonna) {
  push();
  // Se la finestra è più stretta di 1150px, nasconde la scala dei valori
  // così si evita che si vedano troppo le linee inutilmente
    if (windowWidth < 1150) {
      pop();
      // return = se la finestra è più stretta di 1150px, salta tutto il resto della funzione
      return;
    }

  // Valore massimo di riferimento della scala e tacche orizzontali
    let valoreMax = 500;
    let steps = [25, 50, 75, 100, 200, 300, 400];

    // Ora dobbiamo chiedere a style.js dov'è esattamente la base del fusto delle colonne per allineare le linee orizzontali alle barre
    // m = oggetto con le misure della colonna che restituisce stileMetricheColonna da style.js
    // () = i parametri sono i dati in ingresso che stileMetricheColonna usa per calcolare le quote interne della colonna (larghezza e altezza disponibili)
    let m = stileMetricheColonna (larghezzaColonna, yInizioBase - yInizioColonne);

    // m. = proprietà che sono restituite da stileMetricheColonna
    let yBaseBarre = yInizioColonne + m.yBottomFusto; 

    // La linea parte 20px prima del tempio
    let xInizioLinea = xInizioTempio - 20;
    // La linea finisce 20px dopo il tempio
    let xFineLinea = xInizioTempio + larghezzaTempio + 20 ;
    // Distanza tra il testo e la linea 
    let xDistanzaTestoLinea = xInizioLinea - 10;
    
    // Ciclo che prende un valore alla volta dall'array "steps"
    for (let val of steps) {
        // Converte il valore numerico val nella corrispondente altezza in pixel lungo il fusto della colonna
        let yStep = yBaseBarre - map(val, 0, valoreMax, 0, m.altezzaFusto);

        // Linea orizzontale su tutta la larghezza del tempio
          stileStroke('suggerimento');
          strokeWeight(1);
          line(xInizioLinea, yStep, xFineLinea, yStep);

        // Numero a sinistra in Futura Light
          textFont(fontFuturaLight);
          textSize (12);
          textAlign(RIGHT, CENTER);
          noStroke();
          stileFill('suggerimento');
          text(val, xDistanzaTestoLinea, yStep);
        }
  pop();
}

// Variabile di appoggio per rendere lo scorrimento fluido (bersaglio verso cui tende scrollTimeline)
let targetScrollTimeline = null;

function disegnaTimelineBasso(xInizioTempio, yFineBase, larghezzaTempio) {
  push();

  if (anniDisponibili.length === 0) {
    pop();
    return;
  }

  areaSensibileTimeline = null;
  let maxIndice = anniDisponibili.length - 1;

    // Posizionamento della timeline nello schermo
    let xSinistra = xInizioTempio;
    let xDestra = xInizioTempio + larghezzaTempio;
    let larghezzaLinea = xDestra - xSinistra;
    let xCentro = (xSinistra + xDestra) / 2;
    let yLinea = yFineBase + 50;
    let yNumeri = yLinea - 15;

    //Allinea il bottone per tornare alla intro con la linea del tempo
    let btnIntro = document.querySelector('.bottom-left-link');
    if (btnIntro) {
      btnIntro.style.top = (yLinea - btnIntro.offsetHeight / 2) + 'px';
    }

  // Area sensibile allo scrolling più ampia
  let seiSopraTimeline =
    mouseX >= xSinistra - 50 &&
    mouseX <= xDestra + 50 &&
    mouseY >= yNumeri - 50 &&
    mouseY <= yLinea + 50;

  // Salviamo le misure per usarle negli eventi del mouse
  areaSensibileTimeline = {
    xSinistra,
    xDestra,
    yNumeri,
    yLinea,
    seiSopraTimeline,
  };

  // Inizializziamo il valore bersaglio la prima volta
  // Allineiamo il bersaglio alla posizione attuale
  if (targetScrollTimeline === null) {
    targetScrollTimeline = posizioneScrollTimeline;
  }

  // Se NON stai trascinando con il mouse, agganciamo al numero d'anno intero più vicino
  if (!staiTrascinandoTimeline) {
    targetScrollTimeline = constrain(round(targetScrollTimeline), 0, maxIndice); // round = arrotonda al numero intero più vicino
  }

  // Facciamo avanzare scrollTimeline verso targetScrollTimeline per un movimento morbido
  // lerp = interpolazione lineare di 0.10 tra due valori (posizioneScrollTimeline e targetScrollTimeline)
  posizioneScrollTimeline = lerp(posizioneScrollTimeline, targetScrollTimeline, 0.10);

  // Troviamo l'indice e l'anno attualmente al centro
  let indiceCentrale = constrain(round(posizioneScrollTimeline), 0, maxIndice);
  let annoAttivo = anniDisponibili[indiceCentrale];

  // Aggiorniamo i conteggi del tempio solo quando cambia davvero l'anno attivo
  if (annoAttivo !== undefined && annoAttivo !== annoSelezionato) {
    annoSelezionato = annoAttivo;
    aggiornaDatiPerAnno(annoSelezionato);
  }

  // Disegniamo la linea orizzontale principale
  stileStroke('suggerimento');
  strokeWeight(1.2);
  line(xSinistra, yLinea, xDestra, yLinea);

  // FINO A QUI SISTEMATO CODICE TIMELINE!!!

  // Disegniamo i numeri degli anni lungo la linea
  // La distanza tra un anno e l'altro dipende dalla larghezza del tempio, così su schermi grandi gli anni sono più distanziati e su schermi piccoli più vicini
  let passoPx = max(58, larghezzaTempio * 0.072);
  textAlign(CENTER, CENTER);

  for (let i = 0; i < anniDisponibili.length; i++) {
    let anno = anniDisponibili[i];
    let xAnno = xCentro + (i - posizioneScrollTimeline) * passoPx;

    // Salta gli anni che escono dai lati della timeline
    if (xAnno < xSinistra || xAnno > xDestra) {
      continue;
    }

    let distanzaDalCentro = abs(i - posizioneScrollTimeline);
    let attivo = i === indiceCentrale && distanzaDalCentro < 0.55;

    // Gli anni vicini al centro sono più visibili, quelli lontani sfumano
    let alphaAnno = constrain(map(distanzaDalCentro, 0, 5, 255, 40), 25, 255);

    let colAnno = color('#FFFFFF');
    colAnno.setAlpha(alphaAnno);

    noStroke();
    textFont(attivo ? fontFuturaDemi : fontFuturaLight);
    textSize(attivo ? max(15, larghezzaTempio * 0.016) : max(12, larghezzaTempio * 0.012));
    fill(colAnno);
    text(anno, xAnno, yNumeri);
  }

  // Piccola tacca bianca sotto la linea al centro per indicare l'anno selezionato
  let colIndicatore = color('#FFFFFF');
  colIndicatore.setAlpha(210);
  stroke(colIndicatore);
  strokeWeight(1.5);
  line(xCentro - 12, yLinea, xCentro + 12, yLinea);

  pop();
}

function mousePressed() {
  // Se premi sull'area della timeline, inizi il trascinamento orizzontale
  if (
    anniDisponibili.length > 1 &&
    areaSensibileTimeline &&
    areaSensibileTimeline.seiSopraTimeline
  ) {
    staiTrascinandoTimeline = true;
    ultimoMouseXTimeline = mouseX;

    let maxIndice = anniDisponibili.length - 1;
    let xCentroLinea = (areaSensibileTimeline.xSinistra + areaSensibileTimeline.xDestra) / 2;
    let attuale = round(targetScrollTimeline ?? posizioneScrollTimeline);

    // Se clicchi a sinistra o a destra del centro, sposta anche di un anno
    if (mouseX < xCentroLinea - 20) {
      targetScrollTimeline = constrain(attuale - 1, 0, maxIndice);
    } else if (mouseX > xCentroLinea + 20) {
      targetScrollTimeline = constrain(attuale + 1, 0, maxIndice);
    }

    return false;
  }

  // Altrimenti, se sei sopra una colonna del tempio, apri la vista meso della regione
  if (areaHover !== -1) {
    let codiceScelto = datiMacro[areaHover].code;
    window.location.href = 'meso.html?area=' + encodeURIComponent(codiceScelto);
  }
}

function mouseDragged() {
  // Scorre in orizzontale usando solo mouseX (nessun delta)
  if (!staiTrascinandoTimeline || anniDisponibili.length <= 1) {
    return;
  }

  let spostamentoX = mouseX - ultimoMouseXTimeline;
  ultimoMouseXTimeline = mouseX;

  let maxIndice = anniDisponibili.length - 1;
  let attuale = targetScrollTimeline ?? posizioneScrollTimeline;

  // Trascinare a destra va indietro negli anni, a sinistra va avanti
  targetScrollTimeline = constrain(attuale - spostamentoX * 0.03, 0, maxIndice);
  return false;
}

function mouseReleased() {
  // Rilascia il trascinamento; in draw() si aggancerà all'anno intero più vicino
  staiTrascinandoTimeline = false;
}

function mouseWheel(event) {
  // Scorre di un anno alla volta con rotellina o trackpad quando sei sulla timeline
  if (
    anniDisponibili.length > 1 &&
    areaSensibileTimeline &&
    areaSensibileTimeline.seiSopraTimeline
  ) {
    let maxIndice = anniDisponibili.length - 1;
    let attuale = targetScrollTimeline ?? posizioneScrollTimeline;
    let delta = abs(event.deltaX) > abs(event.deltaY) ? event.deltaX : event.deltaY;

    if (delta > 0) {
      targetScrollTimeline = constrain(attuale + 1, 0, maxIndice);
    } else if (delta < 0) {
      targetScrollTimeline = constrain(attuale - 1, 0, maxIndice);
    }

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
          let yBaseBarra = m.yBottomFusto + 1 - hBarra;

          // La barra totale va sempre da yBaseBarra a yFondoTotale
          let yCimaTotale = yBaseBarra;
          let yFondoTotale = m.yBottomFusto + 1;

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