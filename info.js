// info.js — usa la navbar HTML di style.js (includere style.js prima di questo file)
const LARGHEZZA_PAGINA = 7072;
let altezzaPaginaCorrente = 16000 - 900;
const SPAZIO_CAPOVERSI = 60;
const SPAZIO_TRA_BOX = 460;
const FONT_SIZE_TESTO = 120;
// Spazio uniforme (come tra un box e il titolino della sezione successiva):
// navbar -> titolo, titolo -> sottotitolo, sottotitolo -> titolino "01"
const GAP_INTESTAZIONE = 242;
const ASCENT_RATIO = 0.85; // distanza top glifo -> linea di base, in frazione del font size
const Y_TITOLO = 380; // spazio libero sopra il titolo per il pulsante "Back to home" (~140 unità sotto il pulsante)
// Titolo -> sottotitolo: stesso spazio visibile (~138) che c'è tra il titolino "01 · ..." e il primo box.
// Il valore tiene conto dell'offset del font (misurato a schermo: 93 di modello ≈ 138 visibili).
const GAP_TITOLO_SOTTOTITOLO = 93;
const Y_SOTTOTITOLO = Math.round(Y_TITOLO + 300 * ASCENT_RATIO + GAP_TITOLO_SOTTOTITOLO - 0.075 * 120);
const Y_FINE_SOTTOTITOLO = Y_SOTTOTITOLO + 0.075 * 120 + 120 * ASCENT_RATIO + 120 * 1.15;
const Y_TITOLINO_01 = Math.round(Y_FINE_SOTTOTITOLO + GAP_INTESTAZIONE - 0.075 * 180);
const SHIFT_SU_CONTENUTO = 1971 - Y_TITOLINO_01; // di quanto salgono sezioni, titolini e icone
const LEADING_TESTO = FONT_SIZE_TESTO * 1.15;

const INFO_COLORI = {
  sfondo:   STILE.colori.sfondo,
  testo:    STILE.colori.testo,
  titolini: STILE.colori.spento,
  riquadro: [...STILE.colori.riquadro, 115]
};

const RIQUADRI_BASE = [
  { x: 111,  y: 2256,  w: 4517, padX: 139, padTop: 105, padBottom: 120 },
  { x: 2672, y: 4285,  w: 4289, padX: 139, padTop: 106, padBottom: 125 },
  { x: 111,  y: 6289,  w: 4517, padX: 139, padTop: 110, padBottom: 125 },
  { x: 2672, y: 10233, w: 4289, padX: 139, padTop: 110, padBottom: 125 },
  { x: 111,  y: 13952, w: 4517, padX: 139, padTop: 110, padBottom: 125 }
];

const ICONE_BASE = [
  { file: 'progetto', x: 5433, y: 2140,  w: 840,  h: 1379, sezioneIndex: 0 },
  { file: 'bilancia', x: 793,  y: 4149,  w: 1214, h: 1177, sezioneIndex: 1 },
  { file: 'manette',  x: 860,  y: 5940,  w: 1080, h: 1050, sezioneIndex: 1 },
  { file: 'bomba',    x: 5293, y: 6334,  w: 1303, h: 1331, sezioneIndex: 2 },
  { file: 'trattore', x: 5275, y: 8249,  w: 1061, h: 1234, sezioneIndex: 2 },
  { file: 'fulmine',  x: 990,  y: 10249, w: 689,  h: 1176, sezioneIndex: 3 },
  { file: 'clima',    x: 668,  y: 12086, w: 1334, h: 1048, sezioneIndex: 3 },
  { file: 'crediti',  x: 5184, y: 13784, w: 1412, h: 1763, sezioneIndex: 4 }
];

const TITOLETTI_BASE = [
  { testo: '01 · THE PROJECT & WHY IT MATTERS', x: 200,  y: 1971,  size: 180, sezioneIndex: 0 },
  { testo: '02 · DATA & METHODOLOGY',           x: 2811, y: 3981,  size: 180, sezioneIndex: 1 },
  { testo: 'Threat Classification and Severity Calculation', x: 200, y: 6057, size: 150, sezioneIndex: 2 },
  { testo: '03 · READING GUIDE',                x: 2810, y: 9983,  size: 180, sezioneIndex: 3 },
  { testo: '04 · SOURCES AND CREDITS',          x: 196,  y: 13717, size: 180, sezioneIndex: 4 }
];

const PARAGRAFI_BASE = [
  'UNESCO World Heritage sites hold essential value for human culture and deserve ongoing attention. In this project, we chose to highlight sites in danger. Compared to the full set of UNESCO sites, endangered ones remain a smaller share, yet their count rises over time and the trend looks troubling. Most threats stem from human actions, as clearly shown by the macro categories defined in the micro section. Giving them visibility helps reveal a real fragility, still limited today but set to grow worse as cases increase. Allowing these places to fade away would harm a precious part of our shared history.',
  'All data come from the official dataset downloaded from the UNESCO website, keeping the original values from the source intact without altering underlying identifiers, dates, or descriptive attributes. Preserving these baseline records ensures full traceability back to the authoritative source while allowing us to build a clear analytical layer on top of them. Starting from the complete file covering all World Heritage sites, we integrated a second dataset focused specifically on sites in danger and cross-referenced the records so endangered status is clearly captured across the broader catalog. Once combined, we reorganized the table structure and fields to fit our multi-scale visualizations and make comparative inspection straightforward.\n\n' +
  'For the geographic breakdown, we merged North America and Latin America into a single American macro-region so that regional comparisons align cleanly with the visual architecture of the project. This grouping harmonizes regional boundaries across the views while keeping the underlying country and site-level details intact. We also classified individual risk factors into eight thematic macro-categories to reduce fragmentation and make recurring pressures easier to compare across properties. Finally, we applied a quantitative formula to measure danger intensity across threats, origins, and urgency, translating the resulting score into a severity scale from 1 to 5 to highlight the most critical cases and guide visual emphasis toward the properties facing the greatest risk.',
  'To assess the criticality of each site at risk, we first grouped the individual threats reported by UNESCO into eight thematic macro-categories and classified their origin as human, natural, or combined. Among the different pressures active on the same property, we then identified the primary threat by selecting the prevailing factor with the most direct impact on conservation status according to the official report statements.\n\n' +
  'On this foundation, we built a numerical indicator on a scale from 1.00 to 5.00 combining four elements. It starts from a baseline value tied to the primary threat, ranging between 1.40 and 3.00, which gives higher weight to emergencies such as armed conflicts than to gradual pressures like tourism or pollution. To this baseline we add an increment proportional to the total number of threats recorded at the site, an additional weight when human and natural causes overlap, and an adjustment based on the urgency described in the official statements, which raises the score in the presence of imminent collapse or ongoing conflict and lowers it when active protection plans are already in place.\n\n' +
  'In the site profiles, this decimal score appears alongside a visual scale of five circular markers that translate the numerical value into five urgency tiers. One marker indicates a contained level (below 2.20), two markers a moderate level (between 2.20 and 2.99), three markers a medium-high level (between 3.00 and 3.44), four markers a high level (between 3.45 and 3.99), and five markers a critical level (4.00 or higher).',
  'The visual structure draws inspiration from the temple in the UNESCO logo, turning its columns into the five geographic macro-regions of the dataset, namely Europe, Americas and Caribbean, Asia and the Pacific, Africa, and Arab States. In the Macro view, each column displays three bars representing cultural sites in ochre yellow, natural sites in green, and mixed sites in light blue, with the share of endangered sites highlighted in red at the top. Sites at risk remain part of their respective heritage categories and are visually isolated in red to reveal their proportion against the global total, alongside an interactive timeline.\n\n' +
  'Selecting a column opens the Meso view, focused on a single macro-region. Here, endangered sites are arranged in a radial chart divided into eight sectors corresponding to the threat macro-categories, where radial distance from the center and red intensity increase with severity, paired with the list of sites by country and the timeline of danger listings.\n\n' +
  'Clicking on an individual property opens the Micro profile, bringing together photography, geographic mapping, a summary of the causes of danger, active threat macro-categories with the primary one highlighted, key inscription milestones, and the criticality score shown both numerically and through a five-marker visual scale.',
  "This web artifact was developed as an educational project within the Computer Graphics Studio for Information Design, Section C2, academic year 2026/2027, as part of the Bachelor's Degree in Communication Design at Politecnico di Milano. All quantitative and descriptive data come from the official UNESCO World Heritage Centre portal (whc.unesco.org). The photographs of endangered sites shown in the micro profiles belong to UNESCO and the respective authors credited in the original records, and are displayed here solely for academic and illustrative purposes. In accordance with copyright regulations, these images remain the property of their respective rights holders and are omitted or replaced with open-licensed materials in any publicly accessible online version."
];

const GRAFICA = {
  fulmine: {
    vb: [269.25, 460.13],
    paths: ["M106.65,452.39c-4.71,7.48-11.64,9.26-17.97,6.52-6.23-2.7-9.05-9.78-7.13-17.4l39.82-157.49-109.56-.1c-4.05,0-10.01-4.94-11.19-8.22-1.42-3.94-.33-9.89,2.46-14.32L163.19,7c3.7-5.88,9.9-8.05,15.82-6.53,5.1,1.31,11.14,8.43,9.48,15.02l-40.37,160.4,107.19.05c4.53,0,10.76,3.55,12.48,6.77,2.04,3.84,2.04,10.37-.79,14.87l-160.37,254.81Z"]
  },
  clima: {
    vb: [502.32, 394.98],
    paths: [
      "M426.06,245.86l-.17-193.45c-.02-22.41-14.39-41.59-34.81-49.14-5.59-2.06-11.29-3.14-16.98-3.27-.42,0-2.14,0-2.57,0-5.69.13-11.39,1.21-16.98,3.27-20.42,7.55-34.79,26.74-34.81,49.14l-.03,32.78c-17.91-12.59-39.73-19.97-63.28-19.97-55.1,0-100.74,40.43-108.91,93.23-15.4-11.2-34.37-17.8-54.87-17.8-43.43,0-79.94,29.63-90.41,69.78-1.62,7.68-8.65,45.08,14.55,81.83,21.11,33.42,53.24,44.17,61.62,46.68h214.84c10.73,30.31,38.4,53.09,71.75,55.91l6.52.12h2.57l6.52-.12c42.69-3.61,76.07-39.93,76.53-82.9.27-25.42-11.04-49.64-31.1-66.1ZM429.83,331.16c-8.21,23.2-29.94,39.33-54.92,40.13-.27.02-.53.02-.8.03-.43,0-2.14,0-2.57,0-.27,0-.53,0-.8-.03-24.98-.81-46.71-16.93-54.92-40.13-9.25-26.13.46-54.37,22.88-69.99,3.32-2.31,5.05-5.62,5.06-9.74l.11-201.53c0-9.5,7.31-17.87,13.67-21.68,4.3-2.57,8.75-3.92,13.2-4.18.27-.03.53-.03.8-.04.42.02,2.14.02,2.57,0,.27,0,.53.02.8.04,4.45.26,8.91,1.62,13.2,4.18,6.37,3.81,13.67,12.18,13.68,21.68l.11,201.53c0,4.12,1.73,7.43,5.05,9.74,22.41,15.62,32.13,43.85,22.88,69.99Z",
      "M382.3,358.21c-15.91,3.55-31.99-2.2-43.18-13.33-10.55-10.5-16.69-27-13.32-42.5,3.62-16.67,14.57-29.63,30.28-36.02l.15-79.91c.48-15.35,10.8-19.18,16.6-19.24,4.91-.05,17.83,1.05,17.26,19.16l-.04,79.99c20.16,8.15,32.4,27.52,30.54,49.09-1.78,20.65-16.13,37.8-38.3,42.75Z",
      "M476.13,236.92c-6.57,1.06-18.08,1.12-24-.04-6.55-1.28-9.76-8.16-8.94-13.32,1.01-6.35,6.25-10.41,12.63-10.42l16.88-.02c6.3,0,11.41,4.16,12.59,10.36.96,5.01-2.61,12.38-9.17,13.43Z",
      "M491.69,138.72l-37.56.13c-6.63.05-11.2-6.5-11.06-12.51.15-6.25,5.37-11.43,12.12-11.45l35.01-.05c6.37-.02,11.32,4.82,12.05,10.75.69,5.61-3.79,13.08-10.57,13.13Z",
      "M483.25,187.86l-29.13.13c-6.63.05-11.2-6.5-11.06-12.51.15-6.25,5.37-11.43,12.12-11.45l26.58-.05c6.37-.02,11.32,4.82,12.05,10.75.69,5.61-3.79,13.08-10.57,13.13Z",
      "M481.91,40.34l-26.91-.02c-6.9,0-11.44-4.97-11.9-11.23s3.96-12.42,11.03-12.45l28.7-.06c6.28-.02,11.03,6.2,10.99,11.86-.05,6.34-5.14,11.9-11.9,11.9Z",
      "M473.47,89.59l-18.47-.02c-6.9,0-11.44-4.97-11.9-11.23-.45-6.13,3.96-12.42,11.03-12.45l20.27-.06c6.28-.02,11.03,6.2,10.99,11.86-.05,6.34-5.14,11.9-11.9,11.9Z"
    ]
  },
  trattore: {
    vb: [417.97, 485.17],
    paths: ["M411.41,365.35c-4.2-9.94-10.22-18.86-17.87-26.52-2.69-2.69-5.53-5.17-8.52-7.44h8.8c12.84,0,23.24-10.41,23.24-23.24v-81.31c0-12.84-10.41-23.24-23.24-23.24h-28.73V64.36c0-2.29-1.86-4.15-4.15-4.15h-26.96c-2.29,0-4.15,1.86-4.15,4.15v139.24h-100.22c5.1-7.57,8.11-16.92,8.11-27.02V45.58c0-25.14-18.64-45.58-41.55-45.58h-124.79C48.44,0,29.8,20.45,29.8,45.58v130.99c0,10.8,3.44,20.74,9.19,28.56-8.72,3.34-14.92,11.8-14.92,21.7v71.36c-6.04,7.84-11.04,16.41-14.93,25.6-6.07,14.35-9.14,29.56-9.14,45.23s3.08,30.88,9.14,45.23c5.85,13.84,14.22,26.26,24.88,36.91,10.65,10.65,23.07,19.02,36.91,24.88,14.35,6.07,29.56,9.14,45.23,9.14s30.88-3.08,45.23-9.14c13.83-5.85,26.25-14.22,36.91-24.88,10.65-10.65,19.02-23.07,24.87-36.91,6.07-14.35,9.14-29.56,9.14-45.23,0-12.93-2.1-25.55-6.24-37.64h57.97c-2.99,2.27-5.83,4.76-8.52,7.44-7.65,7.66-13.67,16.58-17.87,26.52-4.36,10.3-6.57,21.23-6.57,32.49s2.21,22.18,6.57,32.49c4.2,9.94,10.22,18.86,17.87,26.52,7.66,7.65,16.58,13.67,26.52,17.87,10.3,4.36,21.23,6.57,32.49,6.57s22.18-2.21,32.49-6.57c9.94-4.2,18.86-10.22,26.52-17.87,7.65-7.66,13.67-16.58,17.87-26.52,4.36-10.31,6.57-21.24,6.57-32.49s-2.21-22.19-6.57-32.49ZM63.39,55.7c0-10.65,7.9-19.31,17.61-19.31h105.51c9.71,0,17.61,8.66,17.61,19.31v110.76c0,10.65-7.9,19.31-17.61,19.31h-105.51c-9.71,0-17.61-8.66-17.61-19.31V55.7ZM116.15,402.24c-18.32,0-33.23-14.9-33.23-33.23s14.9-33.22,33.23-33.22,33.22,14.9,33.22,33.22-14.9,33.23-33.22,33.23ZM334.53,430.7c-18.12,0-32.86-14.74-32.86-32.86s14.74-32.86,32.86-32.86,32.86,14.74,32.86,32.86-14.74,32.86-32.86,32.86Z"]
  },
  bombaScintille: {
    vb: [418.96, 427.57],
    paths: [
      "M294.67,130.08c.39-6.12,1.23-14.77,7.9-17.29,3.92-1.48,8.45-1.04,12.55-1.04,4.75,0,9.57-.24,14.15-1.61,8.64-2.59,16.05-8.14,21.17-15.54,5.79-8.38,7.07-18.82,7.83-28.72.28-3.68-3.33-6.82-6.82-6.82-3.92,0-6.54,3.13-6.82,6.82-.66,8.63-1.83,17.89-8.12,24.39-6.09,6.29-13.56,7.86-22,7.83-9.1-.03-18.94.47-25.45,7.78-5.95,6.68-7.46,15.55-8.01,24.19s13.08,8.73,13.64,0h0Z",
      "M386.45,73.72c8.64,0,17.28,0,25.92,0,8.78,0,8.79-13.64,0-13.64s-17.28,0-25.92,0c-8.78,0-8.79,13.64,0,13.64h0Z",
      "M385.34,41.11c6.36-6.36,12.72-12.72,19.09-19.09,6.21-6.21-3.43-15.86-9.64-9.64-6.36,6.36-12.72,12.72-19.09,19.09-6.21,6.21,3.43,15.86,9.64,9.64h0Z",
      "M354.89,30.99c0-8.14,0-16.27,0-24.41,0-8.78-13.64-8.79-13.64,0,0,8.14,0,16.27,0,24.41,0,8.78,13.64,8.79,13.64,0h0Z"
    ]
  }
};

const ICONE_VETTORIALI = new Set(['progetto', 'bilancia', 'manette', 'bomba', 'trattore', 'fulmine', 'clima', 'crediti']);
let riquadri = [], paragrafi = [], titoletti = [], icone = [];
const immaginiInfo = {};
let s = 1;

const mezzaInterlinea = (size) => size * 0.075;
// Larghezza della barra di scorrimento verticale (0 se è sovrapposta o assente)
const larghezzaScrollbar = () => Math.max(0, window.innerWidth - document.documentElement.clientWidth);
// Il canvas è stretto di due barre e spostato a destra di una: così il margine a sinistra
// è uguale a quello a destra (barra inclusa) e la pagina sembra centrata
const larghezzaPagina = () => (document.documentElement.clientWidth || windowWidth) - 2 * larghezzaScrollbar();
const centraCanvas = () => {
  const c = drawingContext.canvas;
  c.style.display = 'block';
  c.style.marginLeft = larghezzaScrollbar() + 'px';
};
const aggiornaScala = () => { s = width / LARGHEZZA_PAGINA; };
const offsetNavVirtuale = () => (typeof stileAltezzaNav === 'function' ? stileAltezzaNav() : 0) / (s || 1);
const fontTesto = () => STILE?.font?.book || 'Futura';
const fontTitoli = () => STILE?.font?.urbanic || STILE?.font?.bold || 'Urbanic';

async function setup() {
  document.body.style.overflowX = 'hidden';
  document.body.style.backgroundColor = INFO_COLORI.sfondo;
  createCanvas(larghezzaPagina(), altezzaPaginaCorrente * larghezzaPagina() / LARGHEZZA_PAGINA);
  aggiornaScala();

  try {
    if (typeof caricaFontStile === 'function') await caricaFontStile();
  } catch (e) {
    console.error('Errore font:', e);
  }

  await Promise.all(
    ICONE_BASE.filter(ic => !ICONE_VETTORIALI.has(ic.file)).map(async (ic) => {
      try {
        immaginiInfo[ic.file] = await loadImage('assets/info/' + ic.file + '.png');
      } catch (e) {
        console.warn('Icona mancante:', ic.file);
      }
    })
  );

  ricalcolaLayout();
  aggiornaDimensioniCanvas();
  noLoop();
  redraw();
}

function draw() {
  background(INFO_COLORI.sfondo);
  push();
  scale(s);
  translate(0, offsetNavVirtuale());
  disegnaIntestazione();
  disegnaRiquadri();
  disegnaTitoletti();
  disegnaParagrafi();
  disegnaIcone();
  pop();
}

function capoversi(testo) {
  return String(testo).split(/\n\s*\n/).map(c => c.replace(/\n+/g, ' ').trim()).filter(Boolean);
}

function righeCapoverso(testo, wMax, fontName) {
  push();
  textFont(fontName);
  textSize(FONT_SIZE_TESTO);
  let righe = 0, riga = '';
  for (const parola of testo.split(/\s+/)) {
    if (!parola) continue;
    const prova = riga ? `${riga} ${parola}` : parola;
    if (textWidth(prova) <= wMax) riga = prova;
    else {
      if (riga) righe++;
      riga = parola;
    }
  }
  if (riga) righe++;
  pop();
  return Math.max(1, righe);
}

function ricalcolaLayout() {
  const fBook = fontTesto();
  let fineBoxPrecedente = null, offsetY = 0;
  const offsetSezione = [];
  riquadri = [];
  paragrafi = [];

  RIQUADRI_BASE.forEach((r, i) => {
    const xTesto = r.x + r.padX, wTesto = r.w - r.padX * 2;
    const parti = capoversi(PARAGRAFI_BASE[i]).map(c => ({ testo: c, righe: righeCapoverso(c, wTesto, fBook) }));
    const altTesto = parti.reduce((acc, p) => acc + p.righe * LEADING_TESTO, 0) + Math.max(0, parti.length - 1) * SPAZIO_CAPOVERSI;
    const altBox = r.padTop + altTesto + r.padBottom;

    if (fineBoxPrecedente !== null) {
      const yMinimo = fineBoxPrecedente + SPAZIO_TRA_BOX;
      if (r.y - SHIFT_SU_CONTENUTO + offsetY < yMinimo) offsetY += yMinimo - (r.y - SHIFT_SU_CONTENUTO + offsetY);
    }

    const yBox = r.y - SHIFT_SU_CONTENUTO + offsetY;
    riquadri.push({ x: r.x, y: yBox, w: r.w, h: altBox });
    paragrafi.push({ x: xTesto, y: yBox + r.padTop + mezzaInterlinea(FONT_SIZE_TESTO), w: wTesto, parti });
    offsetSezione[i] = offsetY;
    fineBoxPrecedente = yBox + altBox;
  });

  titoletti = TITOLETTI_BASE.map(t => ({ ...t, y: t.y - SHIFT_SU_CONTENUTO + (offsetSezione[t.sezioneIndex] || 0) }));
  icone = ICONE_BASE.map(ic => ({ ...ic, y: ic.y - SHIFT_SU_CONTENUTO + (offsetSezione[ic.sezioneIndex] || 0) }));

  const fineContenuto = Math.max(riquadri.at(-1)?.y + riquadri.at(-1)?.h || 0, icone.at(-1)?.y + icone.at(-1)?.h || 0);
  altezzaPaginaCorrente = Math.max(16000 - SHIFT_SU_CONTENUTO, fineContenuto + 380);
}

function disegnaIntestazione() {
  noStroke();
  fill(INFO_COLORI.testo);
  textFont(fontTitoli());
  textAlign(LEFT, TOP);
  textSize(300);
  textLeading(300);
  text('Project Information & Methodology', 599, Y_TITOLO);
  textFont(fontTesto());
  textSize(120);
  textLeading(LEADING_TESTO);
  text('Behind the visual architecture.\nWhy this dataset matters, how the data were processed, and how to read each scale of the project.', 599, Y_SOTTOTITOLO + mezzaInterlinea(120));
}

function disegnaRiquadri() {
  noStroke();
  fill(...INFO_COLORI.riquadro);
  for (const r of riquadri) rect(r.x, r.y, r.w, r.h, STILE.misure.raggioPannello * 8);
}

function disegnaPathSvg(x, y, w, h, { vb: [vbW, vbH], paths }) {
  push();
  noStroke();
  translate(x, y);
  scale(w / vbW, h / vbH);
  drawingContext.fillStyle = INFO_COLORI.testo;
  for (const d of paths) drawingContext.fill(new Path2D(d));
  pop();
}

function disegnaIconaProgetto(x, y, w, h) {
  push();
  noStroke();
  fill(INFO_COLORI.testo);
  rect(x, y, w, h, w * 0.105);
  fill(INFO_COLORI.sfondo);
  const finW = w * 0.143, finH = h * 0.087;
  for (const ry of [0.133, 0.308, 0.483, 0.658].map(p => y + h * p)) {
    for (const cx of [0.142, 0.4285, 0.715].map(p => x + w * p)) rect(cx, ry, finW, finH);
  }
  const portaW = w * 0.286, portaH = h * 0.178;
  rect(x + (w - portaW) / 2, y + h - portaH, portaW, portaH);
  pop();
}

function disegnaIconaBilancia(x, y, w, h) {
  push();
  stroke(INFO_COLORI.testo);
  fill(INFO_COLORI.testo);
  strokeCap(ROUND);
  strokeJoin(ROUND);
  const cx = x + w * 0.5, topY = y + h * 0.065, baseY = y + h * 0.945, braccioY = y + h * 0.205, spCol = w * 0.068;
  noStroke();
  circle(cx, topY, w * 0.138);
  stroke(INFO_COLORI.testo);
  strokeWeight(spCol);
  line(cx, topY + w * 0.04, cx, baseY);
  line(cx - w * 0.215, baseY, cx + w * 0.215, baseY);
  const barraSx = x + w * 0.085, barraDx = x + w * 0.915;
  line(barraSx, braccioY, barraDx, braccioY);
  const piattoY = y + h * 0.575, piattoW = w * 0.305, piattoH = h * 0.135;
  for (const px of [barraSx + w * 0.08, barraDx - w * 0.08]) {
    const apiceY = braccioY + spCol * 0.45;
    strokeWeight(w * 0.025);
    line(px, apiceY, px - piattoW * 0.42, piattoY);
    line(px, apiceY, px + piattoW * 0.42, piattoY);
    noStroke();
    arc(px, piattoY, piattoW, piattoH * 2, 0, PI, CHORD);
    stroke(INFO_COLORI.testo);
  }
  pop();
}

function disegnaIconaManette(x, y, w, h) {
  push();
  stroke(INFO_COLORI.testo);
  fill(INFO_COLORI.testo);
  strokeCap(ROUND);
  strokeJoin(ROUND);
  const base = Math.min(w, h), rAnello = base * 0.245;
  const c1x = x + w * 0.305, c1y = y + h * 0.705, c2x = x + w * 0.705, c2y = y + h * 0.295;
  noFill();
  strokeWeight(base * 0.084);
  circle(c1x, c1y, rAnello * 2);
  circle(c2x, c2y, rAnello * 2);
  strokeWeight(base * 0.072);
  line(c1x + rAnello * 0.73, c1y - rAnello * 0.68, c2x - rAnello * 0.73, c2y + rAnello * 0.68);
  noStroke();
  fill(INFO_COLORI.testo);
  for (const [cx, cy, angolo] of [
    [c1x - rAnello * 0.64, c1y - rAnello * 0.78, -QUARTER_PI * 0.85],
    [c2x + rAnello * 0.64, c2y - rAnello * 0.78,  QUARTER_PI * 0.85]
  ]) {
    push();
    translate(cx, cy);
    rotate(angolo);
    rectMode(CENTER);
    rect(0, 0, base * 0.165, base * 0.115, base * 0.045);
    pop();
  }
  pop();
}

function disegnaIconaBomba(x, y, w, h) {
  push();
  noStroke();
  fill(INFO_COLORI.testo);
  translate(x, y);
  scale(w / 418.96, h / 427.57);
  circle(133.48, 294.09, 133.48 * 2);
  push();
  translate(192.42, -131.4);
  rotate(QUARTER_PI);
  rect(216.4, 129.83, 76.85, 73.48, 11.72);
  pop();
  for (const d of GRAFICA.bombaScintille.paths) drawingContext.fill(new Path2D(d));
  pop();
}

function disegnaIconaCrediti(x, y, w, h) {
  push();
  translate(x, y);
  scale(w / 334.43, h / 410.65);
  noStroke();
  fill(INFO_COLORI.testo);
  const corpo = (d) => drawingContext.fill(new Path2D(d));
  circle(62.11, 89.05, 54.08 * 2);
  corpo("M123.71,222.46v135.87H.5v-135.87c0-.32,0-.64.02-.96.74-22.98,28.04-41.45,61.59-41.45s60.85,18.47,61.59,41.45c.01.32.02.64.02.96Z");
  circle(272.32, 89.05, 54.08 * 2);
  corpo("M333.93,222.46v135.87h-123.21v-135.87c0-.32,0-.64.02-.96.74-22.98,28.04-41.45,61.59-41.45s60.85,18.47,61.59,41.45c.01.32.02.64.02.96Z");
  drawingContext.strokeStyle = INFO_COLORI.sfondo;
  drawingContext.lineWidth = 10;
  drawingContext.miterLimit = 10;
  const corpoCentrale = new Path2D("M248.28,227.88v177.77H87.08v-177.77c0-.42,0-.84.02-1.26.97-30.07,36.68-54.24,80.58-54.24s79.61,24.17,80.58,54.24c.02.42.02.84.02,1.26Z");
  drawingContext.fill(corpoCentrale);
  drawingContext.stroke(corpoCentrale);
  const testaCentrale = new Path2D();
  testaCentrale.arc(169.25, 76.46, 71.46, 0, Math.PI * 2);
  drawingContext.fill(testaCentrale);
  drawingContext.stroke(testaCentrale);
  pop();
}

const DISEGNATORI_ICONE = {
  progetto: disegnaIconaProgetto,
  bilancia: disegnaIconaBilancia,
  manette:  disegnaIconaManette,
  bomba:    disegnaIconaBomba,
  crediti:  disegnaIconaCrediti,
  fulmine:  (x, y, w, h) => disegnaPathSvg(x, y, w, h, GRAFICA.fulmine),
  clima:    (x, y, w, h) => disegnaPathSvg(x, y, w, h, GRAFICA.clima),
  trattore: (x, y, w, h) => disegnaPathSvg(x, y, w, h, GRAFICA.trattore)
};

function disegnaIcone() {
  for (const ic of icone) {
    const disegna = DISEGNATORI_ICONE[ic.file];
    if (disegna) disegna(ic.x, ic.y, ic.w, ic.h);
  }
}

function disegnaTitoletti() {
  noStroke();
  fill(INFO_COLORI.titolini);
  textFont(STILE?.font?.demi || STILE?.font?.bold || 'Futura');
  textAlign(LEFT, TOP);
  for (const t of titoletti) {
    textSize(t.size);
    textLeading(t.size * 1.15);
    text(t.testo, t.x, t.y + mezzaInterlinea(t.size));
  }
}

function disegnaParagrafi() {
  noStroke();
  fill(INFO_COLORI.testo);
  textFont(fontTesto());
  textAlign(LEFT, TOP);
  textSize(FONT_SIZE_TESTO);
  textLeading(LEADING_TESTO);
  for (const p of paragrafi) {
    let yCorrente = p.y;
    p.parti.forEach((parte, idx) => {
      text(parte.testo, p.x, yCorrente, p.w);
      yCorrente += parte.righe * LEADING_TESTO + (idx < p.parti.length - 1 ? SPAZIO_CAPOVERSI : 0);
    });
  }
}

function aggiornaDimensioniCanvas() {
  const w = larghezzaPagina();
  const hNav = typeof stileAltezzaNav === 'function' ? stileAltezzaNav() : 0;
  resizeCanvas(w, altezzaPaginaCorrente * w / LARGHEZZA_PAGINA + hNav);
  centraCanvas();
  aggiornaScala();
}

function windowResized() {
  ricalcolaLayout();
  aggiornaDimensioniCanvas();
  redraw();
}