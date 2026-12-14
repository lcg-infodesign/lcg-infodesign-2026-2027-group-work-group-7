// =====================================================================
// INFO.JS — pagina "Project Information & Methodology" di Fragile Pillars
// ---------------------------------------------------------------------
// Riproduce il file Figma "UNESCO – nuova pagina p5".
// Tutte le misure qui sotto sono quelle del Figma (tavola larga 7161 px):
// lo sketch le scala sulla larghezza della finestra con il fattore s.
// Usa i font e le funzioni di style.js.
// =====================================================================

const LARGHEZZA_FIGMA = 7600;
const ALTEZZA_FIGMA   = 16000;   // contenuto fino a ~15620 + margine in fondo

const INFO_COLORI = {
  sfondo:    '#1f2740',
  barra:     STILE.colori.sfondo,  // #101524, barra in alto
  testo:     '#f0eae2',
  titolini:  '#414c70',
  riquadro:  [65, 76, 112, 115]   // #414c70 al 45%
};

// Voci della barra in alto: testo, link e riquadro (x, y, w, h) nel Figma
const VOCI_MENU = [
  { testo: 'UNESCO', link: 'index.html',  x: 82,   y: 41, w: 517, h: 116 },
  { testo: 'Info',   link: 'info.html',   x: 6177, y: 41, w: 192, h: 116 },
  { testo: 'Team',   link: 'gruppo.html', x: 6720, y: 41, w: 272, h: 116 }
];

// Riquadri trasparenti dietro i testi
const RIQUADRI = [
  { x: 200,  y: 2256,  w: 4428, h: 1293 },
  { x: 2672, y: 4285,  w: 4289, h: 1453 },
  { x: 111,  y: 6289,  w: 4517, h: 3443 },
  { x: 2672, y: 10233, w: 4289, h: 3028 },
  { x: 111,  y: 13952, w: 4517, h: 1665 }
];

// Icone (assets/info/) e loro posizione nel Figma
const ICONE = [
  { file: 'progetto', x: 5433, y: 2140,  w: 840,  h: 1379 },
  { file: 'bilancia', x: 793,  y: 4349,  w: 1214, h: 1177 },
  { file: 'bomba',    x: 5293, y: 6334,  w: 1303, h: 1331 },
  { file: 'trattore', x: 5275, y: 8249,  w: 1061, h: 1234 },
  { file: 'fulmine',  x: 990,  y: 10249, w: 689,  h: 1176 },
  { file: 'clima',    x: 668,  y: 12086, w: 1334, h: 1048 },
  { file: 'crediti',  x: 5184, y: 13784, w: 1412, h: 1763 }
];

// Titoletti di sezione (Futura Heavy, blu)
const TITOLETTI = [
  { testo: '01 · THE PROJECT & WHY IT MATTERS', x: 368,  y: 1971,  size: 180 },
  { testo: '02 · DATA & METHODOLOGY',           x: 2811, y: 3981,  size: 180 },
  { testo: 'Threat Classification and Severity Calculation', x: 200, y: 6057, size: 150 },
  { testo: '03 · READING GUIDE',                x: 2810, y: 9983,  size: 180 },
  { testo: '04 · SOURCES AND CREDITS',          x: 196,  y: 13717, size: 180 }
];

// Testi lunghi (Futura Book 120, interlinea 1.15) dentro i riquadri
const PARAGRAFI = [
  { x: 368, y: 2361, w: 4260, testo:
    'UNESCO World Heritage sites hold essential value for human culture and deserve ongoing attention. In this project, we chose to highlight sites in danger.\n' +
    'Compared to the full set of UNESCO sites, endangered ones remain a smaller share, yet their count rises over time and the trend looks troubling.\n' +
    'Most threats stem from human actions, as clearly shown by the macro categories defined in the micro section. Giving them visibility helps reveal a real fragility, still limited today but set to grow worse as cases increase.  Allowing these places to fade away would harm a precious part of our shared history.'
  },
  { x: 2811, y: 4391, w: 4150, testo:
    'All data come from the official dataset downloaded from the UNESCO website, keeping the original values from the source intact. Starting from the complete file covering all World Heritage sites, we integrated a second dataset focused specifically on sites in danger and reorganized the structure to fit our visualizations. For the geographic breakdown, we merged North America and Latin America into a single American macro-region. We also classified risk factors into eight macro-categories and applied a formula to measure danger intensity, translating the result into a severity scale from 1 to 5 to highlight the most critical cases.'
  },
  { x: 200, y: 6334, w: 4307, testo:
    'To assess the criticality of each site at risk, we first grouped the individual threats reported by UNESCO into eight thematic macro-categories and classified their origin as human, natural, or combined. Among the different pressures active on the same property, we then identified the primary threat by selecting the prevailing factor with the most direct impact on conservation status according to the official report statements.\n\n' +
    'On this foundation, we built a numerical indicator on a scale from 1.00 to 5.00 combining four elements. It starts from a baseline value tied to the primary threat, ranging between 1.40 and 3.00, which gives higher weight to emergencies such as armed conflicts than to gradual pressures like tourism or pollution. To this baseline we add an increment proportional to the total number of threats recorded at the site, an additional weight when human and natural causes overlap, and an adjustment based on the urgency described in the official statements, which raises the score in the presence of imminent collapse or ongoing conflict and lowers it when active protection plans are already in place.\n\n' +
    'In the site profiles, this decimal score appears alongside a visual scale of five circular markers that translate the numerical value into five urgency tiers. One marker indicates a contained level (below 2.20), two markers a moderate level (between 2.20 and 2.99), three markers a medium-high level (between 3.00 and 3.44), four markers a high level (between 3.45 and 3.99), and five markers a critical level (4.00 or higher).'
  },
  { x: 2810, y: 10295, w: 4072, testo:
    'The visual structure draws inspiration from the temple in the UNESCO logo, turning its columns into the five geographic macro-regions of the dataset, namely Europe, Americas and Caribbean, Asia and the Pacific, Africa, and Arab States. In the Macro view, each column displays three bars representing cultural sites in ochre yellow, natural sites in green, and mixed sites in light blue, with the share of endangered sites highlighted in red at the top. Sites at risk remain part of their respective heritage categories and are visually isolated in red to reveal their proportion against the global total, alongside an interactive timeline.\n\n' +
    'Selecting a column opens the Meso view, focused on a single macro-region. Here, endangered sites are arranged in a radial chart divided into eight sectors corresponding to the threat macro-categories, where radial distance from the center and red intensity increase with severity, paired with the list of sites by country and the timeline of danger listings.\n\n' +
    'Clicking on an individual property opens the Micro profile, bringing together photography, geographic mapping, a summary of the causes of danger, active threat macro-categories with the primary one highlighted, key inscription milestones, and the criticality score shown both numerically and through a five-marker visual scale.'
  },
  { x: 196, y: 14029, w: 4397, testo:
    "This web artifact was developed as an educational project within the Computer Graphics Studio for Information Design, Section C2, academic year 2026/2027, as part of the Bachelor's Degree in Communication Design at Politecnico di Milano. All quantitative and descriptive data come from the official UNESCO World Heritage Centre portal (whc.unesco.org). The photographs of endangered sites shown in the micro profiles belong to UNESCO and the respective authors credited in the original records, and are displayed here solely for academic and illustrative purposes. In accordance with copyright regulations, these images remain the property of their respective rights holders and are omitted or replaced with open-licensed materials in any publicly accessible online version."
  }
];

const immaginiInfo = {};
let s = 1;   // scala Figma -> schermo

async function setup() {
  document.body.style.overflowX = 'hidden';
  document.body.style.backgroundColor = INFO_COLORI.sfondo;
  createCanvas(larghezzaPagina(), ALTEZZA_FIGMA * larghezzaPagina() / LARGHEZZA_FIGMA);
  aggiornaScala();

  await caricaFontStile();
  await Promise.all(ICONE.map(async (ic) => {
    immaginiInfo[ic.file] = await loadImage('assets/info/' + ic.file + '.png');
  }));

  noLoop();   // la pagina è statica: draw() gira una volta, poi solo al resize
}

function draw() {
  background(INFO_COLORI.sfondo);
  push();
  scale(s);
  disegnaBarra();
  disegnaIntestazione();
  disegnaRiquadri();
  disegnaIcone();
  disegnaTitoletti();
  disegnaParagrafi();
  pop();
}

// ---------------------------------------------------------------------
// Sezioni
// ---------------------------------------------------------------------

function disegnaBarra() {
  noStroke();
  fill(INFO_COLORI.barra);
  rect(0, 0, LARGHEZZA_FIGMA, 198);

  fill(INFO_COLORI.testo);
  textFont('Arial');
  textStyle(BOLD);
  textSize(100);
  textAlign(CENTER, CENTER);
  for (const v of VOCI_MENU) text(v.testo, v.x + v.w / 2, v.y + v.h / 2);
  textStyle(NORMAL);

  // divisore verticale tra "Info" e "Team"
  stroke(INFO_COLORI.titolini);
  strokeWeight(6);
  line(6562, 33, 6562, 166);
}

function disegnaIntestazione() {
  noStroke();
  fill(INFO_COLORI.testo);
  textFont(STILE.font.bold);
  textAlign(LEFT, TOP);

  textSize(300);
  textLeading(300);
  text('Project Information & Methodology', 599, 470);

  textSize(120);
  textLeading(120 * 1.15);
  text('Behind the visual architecture.\n' +
       'Why this dataset matters, how the data were processed, and how to read each scale of the project.',
       599, 1042 + mezzaInterlinea(120));
}

function disegnaRiquadri() {
  noStroke();
  fill(...INFO_COLORI.riquadro);
  for (const r of RIQUADRI) rect(r.x, r.y, r.w, r.h, 100);
}

function disegnaIcone() {
  for (const ic of ICONE) {
    const img = immaginiInfo[ic.file];
    if (img) image(img, ic.x, ic.y, ic.w, ic.h);
  }
}

function disegnaTitoletti() {
  noStroke();
  fill(INFO_COLORI.titolini);
  textFont(STILE.font.bold);
  textAlign(LEFT, TOP);
  for (const t of TITOLETTI) {
    textSize(t.size);
    textLeading(t.size * 1.15);
    text(t.testo, t.x, t.y + mezzaInterlinea(t.size));
  }
}

function disegnaParagrafi() {
  noStroke();
  fill(INFO_COLORI.testo);
  textFont(STILE.font.book);
  textAlign(LEFT, TOP);
  textSize(120);
  textLeading(120 * 1.15);
  for (const p of PARAGRAFI) {
    text(p.testo, p.x, p.y + mezzaInterlinea(120), p.w);
  }
}

// Figma mette metà dell'interlinea extra (1.15) sopra la prima riga
function mezzaInterlinea(size) {
  return size * 0.075;
}

// ---------------------------------------------------------------------
// Barra cliccabile
// ---------------------------------------------------------------------

function voceSottoMouse() {
  const mx = mouseX / s;
  const my = mouseY / s;
  return VOCI_MENU.find(v => mx >= v.x && mx <= v.x + v.w && my >= 0 && my <= 198);
}

function mouseMoved() {
  cursor(voceSottoMouse() ? HAND : ARROW);
}

function mousePressed() {
  const v = voceSottoMouse();
  if (v) window.location.href = v.link;
}

// ---------------------------------------------------------------------
// Dimensioni
// ---------------------------------------------------------------------

function larghezzaPagina() {
  return document.documentElement.clientWidth || windowWidth;
}

function aggiornaScala() {
  s = width / LARGHEZZA_FIGMA;
}

function windowResized() {
  const w = larghezzaPagina();
  resizeCanvas(w, ALTEZZA_FIGMA * w / LARGHEZZA_FIGMA);
  aggiornaScala();
  redraw();
}
