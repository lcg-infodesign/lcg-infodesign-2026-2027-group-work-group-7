// gruppo.js — pagina Team: sei busti in griglia 3 × 2 (a scorrimento)
// Colori e font arrivano da style.js (STILE), i link in alto da team.html.
// I busti sono disegnati in p5 dai tracciati in busti.js (BUSTI).
// Le misure sono pensate su una larghezza di 1920, che si adatta alla finestra.
// Il canvas è fisso e grande quanto la finestra: il contenuto scorre al suo interno.

const INTRO = 'Six second-year Communication Design students at Politecnico di Milano worked together on this project for the Information Design studio, Section C2, academic year 2026/2027. Each member contributed to a specific part of the process, from data analysis to the three scales of observation.';

// Un busto per membro, in ordine di lettura (riga per riga).
// busto = nome in BUSTI (busti.js), null per lasciare la card vuota.
// Il nome, se compilato, compare sotto il piedistallo.
const MEMBRI = [
  { busto: 'Desi', nome: '' },
  { busto: 'Edo',  nome: '' },
  { busto: 'Fede', nome: '' },
  { busto: 'Gre',  nome: '' },
  { busto: 'Ren',  nome: '' },
  { busto: 'Sofi', nome: '' }
];

// Misure della pagina (coordinate 1920 di larghezza)
const L = {
  w: 1920,        // larghezza di riferimento
  m: 72,          // margine laterale
  pad: 40,        // rientro di titolo e testo
  cardW: 508,
  cardH: 782,
  gapX: 126,
  gapY: 120,
  top: 500,       // inizio della prima riga di card
  bottom: 140     // spazio sotto l'ultima riga
};

// Riquadro di disegno degli SVG dei busti
const BUSTO_W = 220.6;
const BUSTO_H = 373.79;
const SCALA_BUSTO = 0.85;   // 1 = il busto riempie l'altezza della card

const pageH = L.top + 2 * L.cardH + L.gapY + L.bottom;
let spacer;       // div vuoto che dà alla pagina l'altezza da scorrere
let S = 1;        // scala: pixel dello schermo per ogni unità di L.w
let sopra = -1;   // indice della card sotto il mouse, -1 se nessuna

async function setup() {
  // barra di scorrimento sempre presente, così la larghezza utile non cambia
  document.body.style.overflowX = 'hidden';
  document.documentElement.style.overflowY = 'scroll';

  const c = createCanvas(document.documentElement.clientWidth, windowHeight);
  c.position(0, 0, 'fixed');
  spacer = createDiv('');
  noLoop();

  try {
    await caricaFontStile();
  } catch (e) {
    console.error('Errore font:', e);
  }

  aggiornaScala();
  window.addEventListener('scroll', () => {
    sopra = cardSottoMouse();
    redraw();
  });
}

function draw() {
  background(STILE.colori.sfondo);
  push();
  scale(S);
  translate(0, -window.scrollY / S);
  drawIntro();
  for (let i = 0; i < MEMBRI.length; i++) drawMembro(i);
  pop();
}

function aggiornaScala() {
  S = width / L.w;
  spacer.style('height', ceil(pageH * S) + 'px');
}

function windowResized() {
  if (!spacer) return;
  resizeCanvas(document.documentElement.clientWidth, windowHeight);
  aggiornaScala();
  redraw();
}

// Ridisegna solo quando cambia la card evidenziata
function mouseMoved() {
  const nuova = cardSottoMouse();
  if (nuova === sopra) return;
  sopra = nuova;
  redraw();
}

// Angolo in alto a sinistra della card i, in coordinate della pagina
function posizioneCard(i) {
  return {
    x: L.m + (i % 3) * (L.cardW + L.gapX),
    y: L.top + floor(i / 3) * (L.cardH + L.gapY)
  };
}

function cardSottoMouse() {
  const mx = mouseX / S;
  const my = (mouseY + window.scrollY) / S;
  return MEMBRI.findIndex((_, i) => {
    const { x, y } = posizioneCard(i);
    return mx >= x && mx <= x + L.cardW && my >= y && my <= y + L.cardH;
  });
}

// ---------- Disegno ----------
function drawIntro() {
  noStroke();
  stileFill('testo');
  stileFont('urbanic', 80);
  textAlign(LEFT, BASELINE);
  text('The team', L.m + L.pad, 236);

  stileFont('medium', 30);
  textAlign(LEFT, TOP);
  textLeading(42);
  text(INTRO, L.m + L.pad, 296, 1600);
}

function drawMembro(i) {
  const { x, y } = posizioneCard(i);
  noStroke();
  fill(...STILE.colori.riquadro, 115);
  rect(x, y, L.cardW, L.cardH);
  if (i === sopra) {
    noFill();
    stileStroke('testo');
    strokeWeight(3);
    rect(x + 1.5, y + 1.5, L.cardW - 3, L.cardH - 3);
  }

  // il busto è centrato nella card, alto SCALA_BUSTO volte la card
  const k = L.cardH * SCALA_BUSTO / BUSTO_H;
  const bx = x + (L.cardW - BUSTO_W * k) / 2;
  const by = y + (L.cardH - BUSTO_H * k) / 2;
  drawBusto(BUSTI[MEMBRI[i].busto], bx, by, k);

  // nome sotto il piedistallo (il piedistallo finisce a 330 su 373.79)
  if (MEMBRI[i].nome) {
    noStroke();
    stileFill('testo');
    stileFont('demi', 30);
    textAlign(CENTER, CENTER);
    text(MEMBRI[i].nome, x + L.cardW / 2, by + 352 * k);
  }
}

// Ogni forma è una lista di contorni: il primo è l'esterno, gli altri sono i fori.
// Punti [x, y] = linea, [x1, y1, x2, y2, x, y] = curva di Bézier.
function drawBusto(forme, x, y, k) {
  if (!forme) return;
  push();
  translate(x, y);
  scale(k);
  drawingContext.fillStyle = STILE.colori.testo;
  for (const contorni of forme) {
    const tracciato = new Path2D();
    for (const [inizio, ...punti] of contorni) {
      tracciato.moveTo(...inizio);
      for (const p of punti) {
        if (p.length === 2) tracciato.lineTo(...p);
        else tracciato.bezierCurveTo(...p);
      }
      tracciato.closePath();
    }
    drawingContext.fill(tracciato, 'evenodd');
  }
  pop();
}
