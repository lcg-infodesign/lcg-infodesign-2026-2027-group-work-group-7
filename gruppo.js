// gruppo.js — pagina Team: sei busti in griglia 3 × 2 (a scorrimento)
// Colori, font, intestazione ed eventi arrivano da style.js.
// I busti sono disegnati in p5 dai tracciati in busti.js (BUSTI).
// Come info.js, la pagina è più alta di 1080: la larghezza 1920 si adatta
// alla finestra e la pagina scorre in verticale, con l'intestazione sempre in alto.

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
  m: 72,          // margine laterale
  pad: 40,        // rientro di titolo e testo, come in info.js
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
let spacer;

function preload() {
  uiPreload();
}

function setup() {
  uiSetup();
  // da pagina fissa a pagina che scorre
  document.body.style.overflowX = 'hidden';
  document.body.style.overflowY = 'auto';
  const c = document.querySelector('canvas');
  c.style.position = 'fixed';
  c.style.top = '0';
  c.style.left = '0';
  spacer = createDiv('');
  spacer.style('width', '1px');
  windowResized();
  window.addEventListener('scroll', () => {
    UI.oy = -window.scrollY;
    redraw();
  });
}

function draw() {
  uiBegin();
  drawIntro();
  for (let i = 0; i < MEMBRI.length; i++) drawMembro(i);
  uiEnd();
  // intestazione sempre visibile: la riporto in cima allo schermo
  push();
  scale(UI.S);
  uiHeader([{ label: 'Info', href: 'info.html' }, { label: 'Team', href: null }]);
  pop();
}

// Sostituisce quella di style.js solo in questa pagina:
// scala sulla larghezza e sposta tutto in base allo scorrimento.
function uiLayout() {
  UI.S = width / UI.W;
  UI.ox = 0;
  UI.oy = -window.scrollY;
  if (spacer) spacer.style('height', ceil(pageH * UI.S) + 'px');
}

function windowResized() {
  resizeCanvas(document.documentElement.clientWidth, windowHeight);
  uiLayout();
  redraw();
}

// ---------- Disegno ----------
function drawIntro() {
  uiText('The team', L.m + L.pad, 236, 80, 600, UI.C.cream);
  uiParagraph(INTRO, L.m + L.pad, 296, 1600, 30, 500, UI.C.cream, 42);
}

function drawMembro(i) {
  const x = L.m + (i % 3) * (L.cardW + L.gapX);
  const y = L.top + floor(i / 3) * (L.cardH + L.gapY);
  const over = uiLink(x, y, L.cardW, L.cardH, null);
  uiCard(x, y, L.cardW, L.cardH, 0, UI.C.top);
  if (over) {
    noFill();
    stroke(UI.C.cream);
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
    uiText(MEMBRI[i].nome, x + L.cardW / 2, by + 352 * k, 30, 600, UI.C.cream, CENTER, CENTER);
  }
}

function drawBusto(forme, x, y, k) {
  if (!forme) return;
  push();
  translate(x, y);
  scale(k);
  noStroke();
  fill(UI.C.cream);
  for (const contorni of forme) {
    beginShape();
    contorni.forEach((contorno, n) => {
      if (n > 0) beginContour();
      vertex(contorno[0][0], contorno[0][1]);
      for (let j = 1; j < contorno.length; j++) {
        const t = contorno[j];
        if (t.length === 2) vertex(t[0], t[1]);
        else bezierVertex(t[0], t[1], t[2], t[3], t[4], t[5]);
      }
      if (n > 0) endContour();
    });
    endShape(CLOSE);
  }
  pop();
}
