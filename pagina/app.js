/* =========================================================================
   Uma galáxia de amor - para você, my Darling
   Cena em pixel art (casal dançando ao pôr do sol) + roteiro:
     convite -> 3, 2, 1, LINK START!, DARLING -> 6 estrelas no céu (cartinhas)
     -> constelação ligada pelo fio vermelho -> TE AMO, DARLING + tulipas
     -> cometa traz a carta -> mensagem -> ACEITAR -> QUER NAMORAR COMIGO?
   Nada de interface fica em cima do casal: o layout calcula onde ele está
   na tela (a imagem usa object-fit: cover) e usa só as áreas livres.
   ========================================================================= */
"use strict";

// ---------------------------------------------------------------- textos
const NOME = "DARLING";
const FRASES = ["LINK START!", "KIMI NO NA WA", "AKAI ITO ♥", "MINHA ASUNA", "SUKI DA ♥",
                "FIO VERMELHO", "PARTY DE DOIS", "MUSUBI", "O FIO NOS UNE"];
const ESTRELAS = [
  ["O começo", "Como o cometa que cruza o céu a cada mil anos, você chegou e mudou o meu mundo inteiro."],
  ["Akai ito", "Dizem que um fio vermelho invisível liga quem nasceu para se encontrar. O meu sempre levou até você."],
  ["Link start", "Se a vida fosse Aincrad, eu subiria os 100 andares só para te encontrar no final."],
  ["Seu nome", "Mesmo que um dia eu esquecesse tudo, eu escreveria na sua mão: eu te amo."],
  ["Musubi", "Os fios se entrelaçam, se desfazem e se unem de novo. O tempo pode girar: eu sempre volto pra você."],
  ["Party de dois", "No meu mundo não existe game over: só você e eu, numa party de dois, para sempre."],
];
const MENSAGEM =
  "Eu te amo muito minha princesa, a melhor coisa que me aconteceu foi ter te " +
  "conhecido e principalmente ter voltado a falar contigo esse ano. O que eu " +
  "sinto por ti e indescritivel e nao pode ser medido por nada nesse mundo, " +
  "sinto que nosso amor vem de outras vidas, e tudo que eu mais quero e passar " +
  "todas elas com voce meu bem. Para sempre seu Darling";
const TITULO_AMOR = "TE AMO, " + NOME;
const PERGUNTA = "QUER NAMORAR COMIGO?";

// ---------------------------------------------------------------- cena
// Medidas da imagem (px da imagem) e do casal dentro dela.
// NUCLEO = rostos, troncos, mãos e cabelo do casal: a interface nunca fica
// em cima dele (no celular em pé as pernas podem ficar sob um painel, porque
// ali não sobra outro espaço). FOCO = ponto mantido no centro da tela.
const IMG = { w: 1214, h: 1295 };
const NUCLEO = { x0: 300, y0: 278, x1: 1000, y1: 700 };
const FOCO = { x: 620, y: 490 };
const MAOS = { x: 610, y: 645 };
const ARTE = 4;                     // a arte tem "pixels" de ~4 px da imagem
// de onde sai o movimento da cena (px da imagem)
const CENA = {
  giro: { x: 650, y: 665, rx: 470, ry: 95 },         // redemoinho da dança, na altura das mãos
  cabelo: { x0: 930, y0: 380, x1: 1100, y1: 640 },   // pontas do cabelo ao vento
  copa: { x0: 140, y0: 70, x1: 660, y1: 360 },       // copa da cerejeira
  chao: { y0: 800, y1: 1290 },                        // piso molhado (reflexos)
  luzes: [[165, 118], [205, 716], [300, 722], [1105, 746], [1178, 744], [652, 746], [1180, 548]],
  ceu: { x0: 470, y0: 0, x1: 1214, y1: 300 },
  lua: { x: 1012, y: 66, r: 64 },
};

const $ = (sel) => document.querySelector(sel);
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const MOVIMENTO_REDUZIDO = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ======================================================================
// PIXEL ART: mapas -> canvas (sem suavizar)
// ======================================================================
function spriteMapa(mapa, paleta, contorno) {
  const alt = mapa.length, larg = Math.max(...mapa.map((l) => l.length));
  const m = contorno ? 1 : 0;
  const c = document.createElement("canvas");
  c.width = larg + 2 * m;
  c.height = alt + 2 * m;
  pintarMapa(c, mapa, paleta, contorno);
  return c;
}

function pintarMapa(c, mapa, paleta, contorno) {
  const ctx = c.getContext("2d");
  const alt = mapa.length, larg = Math.max(...mapa.map((l) => l.length));
  const m = contorno ? 1 : 0;
  c.width = larg + 2 * m;
  c.height = alt + 2 * m;
  const cheio = (l, col) => l >= 0 && l < alt && col >= 0 && col < mapa[l].length && mapa[l][col] !== ".";
  if (contorno) {
    ctx.fillStyle = contorno;
    for (let l = -1; l <= alt; l++)
      for (let col = -1; col <= larg; col++)
        if (!cheio(l, col) && (cheio(l - 1, col) || cheio(l + 1, col) || cheio(l, col - 1) || cheio(l, col + 1)))
          ctx.fillRect(col + 1, l + 1, 1, 1);
  }
  for (let l = 0; l < alt; l++)
    for (let col = 0; col < mapa[l].length; col++) {
      const ch = mapa[l][col];
      if (ch === ".") continue;
      ctx.fillStyle = paleta[ch];
      ctx.fillRect(col + m, l + m, 1, 1);
    }
}

function ponto(ctx, x, y, cor) { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }

function linha(ctx, x0, y0, x1, y1, cor) {           // Bresenham: linha de pixels nítida
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  ctx.fillStyle = cor;
  for (;;) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function poligono(ctx, pts, cor) {                   // preenchimento por linhas (sem antialias)
  const ys = pts.map((p) => p[1]);
  const y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  ctx.fillStyle = cor;
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
      if (b > a) ctx.fillRect(a, y, b - a, 1);
    }
  }
}

// ---------------------------------------------------------------- mapas
const ESPADA_KIRITO = ["...e...", "...k..."].concat(Array(12).fill("...ke.."),
  ["..kke..", ".gGGGg.", "ggggggg", "..ghg..", "...h...", "...H...", "...h...", "..gGg..", "...g..."]);
const PALETA_KIRITO = { k: "#06060a", e: "#3a3e56", g: "#14141c", G: "#484a60", h: "#0e0c12", H: "#302c3a" };
const ESPADA_ASUNA = ["...w...", "...w..."].concat(Array(12).fill("...s..."),
  ["..sws..", "yyywyyy", "y..p..y", "y..p..y", ".y.p.y.", "..ypy..", "...p...", "..yyy..", "...y..."]);
const PALETA_ASUNA = { w: "#ffffff", s: "#cedaf2", y: "#f6cc6e", p: "#f2eada" };

const ESTRELA = ["....a....", "....b....", "...aba...", "..abcba..", "abbcccbba",
                 "..abcba..", "...aba...", "....b....", "....a...."];
const PALETA_ESTRELA = { a: "#9682ff", b: "#ffecba", c: "#ffffff" };
const PALETA_ESTRELA_OURO = { a: "#c48234", b: "#fad278", c: "#fffadc" };

const CORACAO = [".XX.XX.", "XhXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
const PALETA_CORACAO = { X: "#ec4899", h: "#fbcfe8" };
const CORACAO_MINI = [".a.a.", "aaaaa", ".aaa.", "..a.."];

const TULIPA = ["I.....W.....I", "II...WWW...II", "III.WWWWW.III", "IIIPWWWWWPIII",
                "IIIPWWWWWPIII", "IIPWWWWWWWPII", "IIPWWWWWWWPII", "IPWWWWWWWWWPI",
                "IPWWWWWWWWWPI", "PPWWWWWWWWWPP", ".PPWWWWWWWPP.", "..GPPWWWPPG..",
                "...GGPPPGG...", ".....GGG....."];
const BOTAO_TULIPA = ["....W....", "...WWI...", "..IWWWP..", "..IWWWP..", ".IIWWWPP.", ".IIWWWPP.",
                      "IIIWWWPPP", ".IIWWWPP.", ".GIWWWPG.", "..GPWPG..", "...GGG..."];
const PALETA_TULIPA = { W: "#ffffff", I: "#ece2cc", P: "#acacc2", G: "#84829c" };
const LACO = ["RR...RR", "RLR.RLR", ".RRORR.", "..R.R.."];
const PALETA_LACO = { R: "#e11d48", L: "#fda4af", O: "#fde047" };

const PETALAS = [
  [".a.", "abb", ".b."],
  ["ab", "bb"],
  [".ab", "abb", "b.."],
  ["a.", "bb", ".b"],
];
const CORES_PETALA = [["#fbcfe8", "#f472b6"], ["#fce7f3", "#f9a8d4"], ["#f9a8d4", "#ec4899"]];

// ======================================================================
// LAYOUT: onde está o casal e onde a interface pode ficar
// ======================================================================
let L = null;

function calcularLayout() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const s = Math.max(vw / IMG.w, vh / IMG.h);
  const iw = IMG.w * s, ih = IMG.h * s;
  // posição da imagem que deixa o foco (entre os rostos) o mais centralizado possível
  const px = iw > vw + 0.5 ? limitar((vw / 2 - FOCO.x * s) / (vw - iw), 0, 1) : 0.5;
  const py = ih > vh + 0.5 ? limitar((vh / 2 - FOCO.y * s) / (vh - ih), 0, 1) : 0.5;
  const ox = (vw - iw) * px, oy = (vh - ih) * py;
  $("#cena").style.objectPosition = `${(px * 100).toFixed(3)}% ${(py * 100).toFixed(3)}%`;

  const m = Math.max(8, 6 * s);                       // folga em volta do casal
  const c = { x0: ox + NUCLEO.x0 * s - m, y0: oy + NUCLEO.y0 * s - m,
              x1: ox + NUCLEO.x1 * s + m, y1: oy + NUCLEO.y1 * s + m };
  const topo = { nome: "topo", l: 0, t: 0, w: vw, h: Math.max(0, c.y0) };
  const base = { nome: "base", l: 0, t: c.y1, w: vw, h: Math.max(0, vh - c.y1) };
  const esq = { nome: "esq", l: 0, t: 0, w: Math.max(0, c.x0), h: vh };
  const dir = { nome: "dir", l: c.x1, t: 0, w: Math.max(0, vw - c.x1), h: vh };
  const cabe = (z, w, h) => z.w >= w && z.h >= h;
  const porArea = (a, b) => b.w * b.h - a.w * a.h;
  const parte = (z, t0, t1) => ({ nome: z.nome, l: z.l, t: z.t + z.h * t0, w: z.w, h: z.h * (t1 - t0) });
  const ACOES = 92;

  // painéis: a maior área livre onde cabe um painel
  let painel = [topo, base, esq, dir].filter((z) => cabe(z, 260, 200)).sort(porArea)[0];
  const sobreposto = !painel;                          // ex.: celular deitado
  let ceu, titulo, acoes;
  if (sobreposto) {
    painel = { nome: "tela", l: 0, t: 0, w: vw, h: vh - ACOES };
    ceu = { nome: "tela", l: 0, t: 0, w: vw, h: vh * 0.6 };
    titulo = { nome: "tela", l: 0, t: 0, w: vw, h: vh * 0.42 };
    acoes = { nome: "tela", l: 0, t: vh - ACOES, w: vw, h: ACOES };
  } else {
    // estrelas: outra área livre (as laterais primeiro: dão mais altura ao coração);
    // senão, a mesma do painel (a cartinha abre por cima delas)
    const outra = [dir, esq, topo, base].find((z) => z !== painel && cabe(z, 220, 200));
    ceu = outra || painel;
    // dicas e botões: embaixo do casal se houver espaço; senão, no pé da área das estrelas
    if (ceu.nome === "esq" || ceu.nome === "dir") {
      acoes = parte(ceu, 0.64, 1);
      ceu = parte(ceu, 0, 0.64);
    } else if (base !== ceu && base !== painel && base.h >= 80) {
      acoes = base;
    } else {
      const dono = ceu;                               // tira uma faixa do fim da área
      acoes = { nome: dono.nome, l: dono.l, t: dono.t + dono.h - ACOES, w: dono.w, h: ACOES };
      if (dono === painel || ceu === painel) painel = { ...painel, h: painel.h - ACOES };
      ceu = { ...ceu, h: ceu.h - ACOES };
    }
    // títulos: no céu, acima do casal, se couber; senão, no alto da área das estrelas
    if (topo.h >= 100) {
      const lateral = painel.nome === "esq" ? painel.w : 0;
      const largura = painel.nome === "esq" || painel.nome === "dir" ? vw - painel.w : vw;
      titulo = { nome: "topo", l: lateral, t: 0, w: largura, h: topo.h };
    } else {
      titulo = { nome: ceu.nome, l: ceu.l, t: ceu.t, w: ceu.w, h: Math.min(ceu.h, 140) };
    }
  }
  // se o título divide espaço com as estrelas, reserva o alto para ele
  const divide = titulo.nome === ceu.nome && titulo.t < ceu.t + ceu.h && titulo.t + titulo.h > ceu.t;
  const reservaTopoCeu = divide ? Math.min(86, ceu.h * 0.28) : 0;
  const retrato = vh > vw;

  const P = Math.max(3.2, s * ARTE);                  // 1 pixel da arte, em px de tela
  L = { vw, vh, s, ox, oy, casal: c, retrato, sobreposto, painel, ceu, titulo, acoes, P, reservaTopoCeu,
        painelNoCeu: painel.nome === ceu.nome };

  const raiz = document.documentElement.style;
  for (const [nome, z] of [["painel", painel], ["ceu", ceu], ["titulo", titulo], ["acoes", acoes]]) {
    raiz.setProperty(`--${nome}-l`, `${z.l}px`);
    raiz.setProperty(`--${nome}-t`, `${z.t}px`);
    raiz.setProperty(`--${nome}-w`, `${z.w}px`);
    raiz.setProperty(`--${nome}-h`, `${z.h}px`);
  }
  raiz.setProperty("--px", `${limitar(P, 2.5, 6)}px`);
  raiz.setProperty("--estrela-px", `${limitar(P * 0.9, 3, 5)}px`);
  document.body.classList.toggle("sobreposto", sobreposto);

  ajustarCanvas();
  posicionarEstrelas();
  ajustarTulipas();
}

// ======================================================================
// CANVAS: pétalas, estrelinhas, cometa, coraçõezinhos
// ======================================================================
const tela = $("#particulas");
const ctx = tela.getContext("2d");
const fx = { petalas: [], ceu: [], faiscas: [], cometa: null, voo: null, clarao: null, t: 0 };

function ajustarCanvas() {
  tela.width = Math.ceil(L.vw / L.P);
  tela.height = Math.ceil(L.vh / L.P);
  ctx.imageSmoothingEnabled = false;
  const n = MOVIMENTO_REDUZIDO ? 6 : limitar(Math.round((tela.width * tela.height) / 1400), 10, 26);
  while (fx.petalas.length < n) fx.petalas.push(novaPetala(true));
  fx.petalas.length = n;
}

// coordenadas: px de tela <-> pixels da arte (canvas)
const telaParaArte = (x, y) => [x / L.P, y / L.P];
const imagemParaArte = (x, y) => [(L.ox + x * L.s) / L.P, (L.oy + y * L.s) / L.P];

function novaPetala(espalhada) {
  const W = tela.width || 100, H = tela.height || 100;
  let x, y;
  if (espalhada) {
    x = Math.random() * W;
    y = Math.random() * H;
  } else if (L && Math.random() < 0.7) {                // a maioria sai da copa da cerejeira
    const k = CENA.copa;
    [x, y] = imagemParaArte(k.x0 + Math.random() * (k.x1 - k.x0), k.y0 + Math.random() * (k.y1 - k.y0));
  } else if (Math.random() < 0.5) {
    x = -4; y = Math.random() * H * 0.6;
  } else {
    x = Math.random() * W * 0.9 - W * 0.1; y = -4;
  }
  return {
    x, y,
    vx: 7 + Math.random() * 9,                          // o vento sopra para a direita
    vy: 5 + Math.random() * 6,
    fase: Math.random() * 6.28,
    giro: 2 + Math.random() * 3,
    cor: CORES_PETALA[(Math.random() * CORES_PETALA.length) | 0],
    quadro: (Math.random() * PETALAS.length) | 0,
    troca: 0,
  };
}

// estrelinhas do céu: fixas na imagem (acompanham a cena em qualquer tela)
(function criarCeu() {
  let semente = 7;
  const aleatorio = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const k = CENA.ceu, lua = CENA.lua;
  let tentativas = 0;
  while (fx.ceu.length < 30 && tentativas++ < 2000) {
    const x = k.x0 + aleatorio() * (k.x1 - k.x0), y = k.y0 + aleatorio() * (k.y1 - k.y0);
    if (x < 680 && y < 380) continue;                   // a copa da cerejeira
    if (Math.hypot(x - lua.x, y - lua.y) < lua.r) continue;
    fx.ceu.push({ x, y, fase: aleatorio() * 6.28, vel: 1 + aleatorio() * 2.2, grande: aleatorio() < 0.3 });
  }
})();

// ---------------------------------------------------------------- movimento na cena
// redemoinho da dança: brilhos e pétalas girando em volta do casal (com rastro)
fx.giro = Array.from({ length: 16 }, (_, i) => ({
  a: (i / 16) * Math.PI * 2 + Math.random() * 0.3,
  vel: 0.9 + Math.random() * 0.5,
  r: 0.8 + Math.random() * 0.35,
  dy: (Math.random() - 0.5) * 70,
  petala: Math.random() < 0.45,
  rastro: [],
}));
fx.vento = [];      // rajadas: traços finos atravessando a cena
fx.fios = [];       // fiapos que saem das pontas do cabelo
fx.reflexos = [];   // brilhos no piso molhado
fx.luzes = [];      // poeirinha dourada subindo das lâmpadas e faróis
fx.acum = { vento: 0, fios: 0, luzes: 0 };

function novoReflexo() {
  const k = CENA.chao;
  return {
    x: Math.random() * IMG.w, y: k.y0 + Math.random() * (k.y1 - k.y0),
    comp: 2 + ((Math.random() * 5) | 0), t: Math.random() * 2, dur: 1.2 + Math.random() * 1.6,
    cor: ["#fdba74", "#fde68a", "#f9a8d4", "#fbcfe8"][(Math.random() * 4) | 0],
    deriva: (Math.random() - 0.5) * 6,
  };
}
for (let i = 0; i < 20; i++) fx.reflexos.push(novoReflexo());

function gerar(chave, taxa, dt, criar) {
  fx.acum[chave] += taxa * dt;
  while (fx.acum[chave] >= 1) { fx.acum[chave] -= 1; criar(); }
}

function desenharMovimento(dt, t) {
  const W = tela.width, H = tela.height;
  const calmo = MOVIMENTO_REDUZIDO ? 0.25 : 1;

  // reflexos piscando no chão molhado
  for (const r of fx.reflexos) {
    r.t += dt;
    if (r.t >= r.dur) Object.assign(r, novoReflexo(), { t: 0 });
    r.x += r.deriva * dt;
    const [x, y] = imagemParaArte(r.x, r.y);
    if (x < -8 || y < -2 || x > W + 2 || y > H + 2) continue;
    ctx.globalAlpha = 0.7 * Math.sin((Math.PI * r.t) / r.dur);
    ctx.fillStyle = r.cor;
    ctx.fillRect(Math.round(x), Math.round(y), r.comp, 1);
  }

  // poeirinha de luz subindo das lâmpadas e dos faróis
  gerar("luzes", 4 * calmo, dt, () => {
    const [lx, ly] = CENA.luzes[(Math.random() * CENA.luzes.length) | 0];
    const [x, y] = imagemParaArte(lx + (Math.random() - 0.5) * 40, ly + (Math.random() - 0.5) * 20);
    fx.luzes.push({ x, y, vy: -(3 + Math.random() * 5), fase: Math.random() * 6.28, vida: 0, max: 2 + Math.random() * 2 });
  });
  for (const p of fx.luzes) {
    p.vida += dt;
    p.y += p.vy * dt;
    p.x += Math.sin(p.fase + p.vida * 2.5) * 2 * dt;
    ctx.globalAlpha = Math.sin((Math.PI * p.vida) / p.max) * (0.6 + 0.4 * Math.sin(p.fase + p.vida * 9));
    ponto(ctx, p.x, p.y, p.vida % 0.5 < 0.25 ? "#fde68a" : "#fdba74");
  }
  fx.luzes = fx.luzes.filter((p) => p.vida < p.max);

  // rajadas de vento (para a direita, como o cabelo dela)
  gerar("vento", 7 * calmo, dt, () => {
    fx.vento.push({ x: Math.random() * W * 0.7 - W * 0.1, y: H * (0.18 + Math.random() * 0.7),
                    v: 55 + Math.random() * 70, comp: 6 + ((Math.random() * 9) | 0),
                    vida: 0, max: 0.6 + Math.random() * 0.6, onda: Math.random() * 6.28 });
  });
  for (const v of fx.vento) {
    v.vida += dt;
    v.x += v.v * dt;
    const yy = v.y + Math.sin(v.onda + v.vida * 4) * 1.2;
    const a = Math.sin((Math.PI * v.vida) / v.max) * (1 - 0.6 * dentroDoCasal(v.x, yy));
    for (let i = 0; i < v.comp; i++) {
      ctx.globalAlpha = a * (0.2 + (0.6 * i) / v.comp);
      ponto(ctx, v.x - v.comp + i, yy, "#fff1f7");
    }
  }
  fx.vento = fx.vento.filter((v) => v.vida < v.max);

  // fiapos vermelhos saindo das pontas do cabelo
  gerar("fios", 6 * calmo, dt, () => {
    const k = CENA.cabelo;
    const [x, y] = imagemParaArte(k.x0 + Math.random() * (k.x1 - k.x0), k.y0 + Math.random() * (k.y1 - k.y0));
    const ang = -0.15 - Math.random() * 0.45;
    const v = 18 + Math.random() * 22;
    fx.fios.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0, max: 0.5 + Math.random() * 0.4,
                   cor: Math.random() < 0.6 ? "#be123c" : "#fb7185" });
  });
  for (const f of fx.fios) {
    f.vida += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    const a = 1 - f.vida / f.max;
    ctx.globalAlpha = a * 0.85;
    ponto(ctx, f.x, f.y, f.cor);
    ctx.globalAlpha = a * 0.5;
    ponto(ctx, f.x - f.vx * 0.04, f.y - f.vy * 0.04, f.cor);
    ctx.globalAlpha = a * 0.25;
    ponto(ctx, f.x - f.vx * 0.08, f.y - f.vy * 0.08, f.cor);
  }
  fx.fios = fx.fios.filter((f) => f.vida < f.max);

  // redemoinho em volta do casal: atrás fica fraco, na frente brilha
  const g = CENA.giro;
  for (const p of fx.giro) {
    p.a += p.vel * dt * (MOVIMENTO_REDUZIDO ? 0.3 : 1);
    const [x, y] = imagemParaArte(g.x + Math.cos(p.a) * g.rx * p.r, g.y + Math.sin(p.a) * g.ry * p.r + p.dy);
    p.rastro.unshift([x, y]);
    if (p.rastro.length > 8) p.rastro.pop();
    const frente = Math.sin(p.a) > 0;
    const base = frente ? 0.9 : 0.28;
    p.rastro.forEach(([rx, ry], i) => {
      ctx.globalAlpha = base * (1 - i / 8) * (i ? 0.6 : 1);
      const cor = p.petala ? (i ? "#f9a8d4" : "#ec4899") : (i ? "#fde68a" : "#fffbeb");
      ponto(ctx, rx, ry, cor);
      if (!i && frente) ponto(ctx, rx + 1, ry, cor);            // na frente, um pouco maior
    });
    if (frente && !p.petala && Math.sin(t * 7 + p.a * 3) > 0.6) {   // cintila
      ctx.globalAlpha = 0.7;
      ponto(ctx, x - 1, y, "#fde68a"); ponto(ctx, x + 1, y, "#fde68a");
      ponto(ctx, x, y - 1, "#fde68a"); ponto(ctx, x, y + 1, "#fde68a");
    }
  }
  ctx.globalAlpha = 1;
}

function explodir(xTela, yTela, n = 24, coracoes = true) {
  const [x, y] = telaParaArte(xTela, yTela);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 8 + Math.random() * 22;
    fx.faiscas.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, vida: 0,
      max: 0.9 + Math.random() * 0.9, tipo: coracoes && Math.random() < 0.6 ? "coracao" : "brilho",
      cor: ["#ec4899", "#f472b6", "#fb7185", "#f9a8d4"][(Math.random() * 4) | 0],
    });
  }
}

function brilhos(xTela, yTela, n = 12) { explodir(xTela, yTela, n, false); }

function dentroDoCasal(x, y) {                         // em pixels da arte, com borda suave
  const c = L.casal, P = L.P;
  const dx = Math.max(c.x0 / P - x, 0, x - c.x1 / P), dy = Math.max(c.y0 / P - y, 0, y - c.y1 / P);
  return 1 - limitar(Math.hypot(dx, dy) / 6, 0, 1);
}

let ultimo = performance.now();
function quadro(agora) {
  const dt = Math.min(0.05, (agora - ultimo) / 1000);
  ultimo = agora;
  fx.t += dt;
  const W = tela.width, H = tela.height, t = fx.t;
  ctx.clearRect(0, 0, W, H);

  // estrelinhas piscando no topo
  for (const e of fx.ceu) {
    const [x, y] = imagemParaArte(e.x, e.y);
    if (x < -2 || y < -2 || x > W + 2 || y > H + 2) continue;
    const b = 0.5 + 0.5 * Math.sin(e.fase + t * e.vel);
    if (b < 0.15) continue;
    ctx.globalAlpha = b;
    if (e.grande && b > 0.7) {
      ponto(ctx, x, y - 1, "#fde68a"); ponto(ctx, x - 1, y, "#fde68a");
      ponto(ctx, x + 1, y, "#fde68a"); ponto(ctx, x, y + 1, "#fde68a");
    }
    ponto(ctx, x, y, "#fffbeb");
  }
  ctx.globalAlpha = 1;

  desenharMovimento(dt, t);                            // vento, giro, cabelo, reflexos, luzes

  // pétalas da cerejeira levadas pelo vento (somem perto dos rostos)
  for (const p of fx.petalas) {
    p.x += (p.vx + Math.sin(p.fase + t * p.giro) * 3) * dt;
    p.y += p.vy * dt;
    p.troca -= dt;
    if (p.troca <= 0) { p.quadro = (p.quadro + 1) % PETALAS.length; p.troca = 0.25 + Math.random() * 0.35; }
    if (p.x > W + 4 || p.y > H + 4) Object.assign(p, novaPetala(false));
    ctx.globalAlpha = 1 - 0.75 * dentroDoCasal(p.x, p.y);
    const mapa = PETALAS[p.quadro];
    for (let l = 0; l < mapa.length; l++)
      for (let c = 0; c < mapa[l].length; c++)
        if (mapa[l][c] !== ".") ponto(ctx, p.x + c, p.y + l, mapa[l][c] === "a" ? p.cor[0] : p.cor[1]);
  }
  ctx.globalAlpha = 1;

  desenharCometa(dt);
  desenharVoo(dt);

  // coraçõezinhos e brilhos das explosões
  for (const f of fx.faiscas) {
    f.vida += dt;
    f.vx *= Math.exp(-2.2 * dt);
    f.vy = f.vy * Math.exp(-2.2 * dt) + 14 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    const a = limitar(Math.min(f.vida / 0.15, (f.max - f.vida) / 0.4), 0, 1);
    ctx.globalAlpha = a;
    if (f.tipo === "coracao") {
      for (let l = 0; l < CORACAO_MINI.length; l++)
        for (let c = 0; c < 5; c++)
          if (CORACAO_MINI[l][c] !== ".") ponto(ctx, f.x + c - 2, f.y + l - 2, f.cor);
    } else {
      ponto(ctx, f.x, f.y, "#fffbeb");
      if (Math.sin(f.vida * 30) > 0) { ponto(ctx, f.x - 1, f.y, "#fde68a"); ponto(ctx, f.x + 1, f.y, "#fde68a"); }
    }
  }
  fx.faiscas = fx.faiscas.filter((f) => f.vida < f.max);
  ctx.globalAlpha = 1;

  if (fx.clarao) {                                     // clarão (LINK START / cometa)
    fx.clarao.vida += dt;
    const a = fx.clarao.forca * (1 - fx.clarao.vida / fx.clarao.dur);
    if (a <= 0) fx.clarao = null;
    else { ctx.globalAlpha = a; ctx.fillStyle = fx.clarao.cor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
  requestAnimationFrame(quadro);
}

function clarao(cor, forca = 0.4, dur = 0.7) { fx.clarao = { cor, forca, dur, vida: 0 }; }

// ---------------------------------------------------------------- cometa (Your Name)
function lancarCometa(xAlvo, yAlvo, dur = 1.7) {
  return new Promise((resolver) => {
    const [tx, ty] = telaParaArte(xAlvo, yAlvo);
    fx.cometa = { x0: tela.width + 12, y0: -10, tx, ty, t: 0, dur, resolver };
  });
}

function desenharCometa(dt) {
  const k = fx.cometa;
  if (!k) return;
  k.t += dt;
  const u = 1 - Math.pow(1 - limitar(k.t / k.dur, 0, 1), 3);
  const dx = k.tx - k.x0, dy = k.ty - k.y0, comp = Math.hypot(dx, dy);
  const nx = -dy / comp, ny = dx / comp;
  const pos = (v) => {
    const curva = Math.sin(Math.PI * v) * comp * 0.12;
    return [k.x0 + dx * v + nx * curva, k.y0 + dy * v + ny * curva];
  };
  const N = 42;
  for (let i = N; i >= 1; i--) {
    const v = u - i * 0.014;
    if (v < 0) continue;
    const f = Math.pow(1 - i / N, 1.2);
    const [x, y] = pos(v);
    ctx.globalAlpha = f;
    ponto(ctx, x, y, i < 10 ? "#ffffff" : i < 24 ? "#bae6fd" : "#93c5fd");
    if (i < 14) ponto(ctx, x, y + 1, "#e0f2fe");
    if (i > 5) {                                       // a cauda rosa que se separa
      const d = (i - 5) * 0.2;
      ponto(ctx, x + nx * d, y + ny * d, i < 22 ? "#f9a8d4" : "#ec4899");
    }
  }
  ctx.globalAlpha = 1;
  const [hx, hy] = pos(u);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(Math.round(hx) - 2, Math.round(hy) - 2, 5, 5);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 3, 3);
  if (k.t >= k.dur) {
    fx.cometa = null;
    k.resolver();
  }
}

// ---------------------------------------------------------------- coração voando até as mãos do casal
function voarCoracao(xTela, yTela) {
  return new Promise((resolver) => {
    const [x0, y0] = telaParaArte(xTela, yTela);
    const [x1, y1] = imagemParaArte(MAOS.x, MAOS.y);
    fx.voo = { x0, y0, x1, y1, t: 0, dur: 1.5, resolver };
  });
}

function desenharVoo(dt) {
  const v = fx.voo;
  if (!v) return;
  v.t += dt;
  const u = limitar(v.t / v.dur, 0, 1);
  const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const x = v.x0 + (v.x1 - v.x0) * e, y = v.y0 + (v.y1 - v.y0) * e - Math.sin(Math.PI * u) * 18;
  const pulso = 1 + 0.15 * Math.sin(v.t * 12);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(pulso, pulso);
  ctx.drawImage(SPRITES.coracao, -4, -4);
  ctx.restore();
  if (u >= 1) { fx.voo = null; v.resolver(); }
}

// ======================================================================
// SPRITES PRONTOS
// ======================================================================
const SPRITES = {
  coracao: spriteMapa(CORACAO, PALETA_CORACAO, "#500724"),
  estrela: spriteMapa(ESTRELA, PALETA_ESTRELA),
  estrelaOuro: spriteMapa(ESTRELA, PALETA_ESTRELA_OURO),
};

function copiarPara(destino, origem) {
  destino.width = origem.width;
  destino.height = origem.height;
  destino.getContext("2d").drawImage(origem, 0, 0);
}

// espadas no botão COMEÇAR
pintarMapa($(".espada.kirito"), ESPADA_KIRITO, PALETA_KIRITO, "rgba(150,130,206,0.55)");
pintarMapa($(".espada.asuna"), ESPADA_ASUNA, PALETA_ASUNA, "#2a0f2e");
copiarPara($(".coracao-assinatura"), SPRITES.coracao);

// envelope: aba de 0 (fechada) a 1 (aberta para cima)
function desenharEnvelope(c, abertura) {
  const W = 27, H = 26, oy = 7;                       // espaço para a aba aberta
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const x0 = 1, x1 = W - 2, y0 = oy, y1 = H - 2, cx = (x0 + x1) / 2;
  const centro = [cx, y0 + 7];
  const apice = y0 + 10 * Math.cos(abertura * Math.PI);
  if (apice < y0) {                                    // aba aberta, atrás de tudo
    poligono(g, [[x0, y0], [x1 + 1, y0], [cx + 0.5, apice]], "#fda4af");
    linha(g, x0, y0, cx, apice, "#9d174d");
    linha(g, x1, y0, cx, apice, "#9d174d");
  }
  g.fillStyle = "#831843";                             // contorno + fundo interno
  g.fillRect(x0 - 1, y0 - 1, x1 - x0 + 3, y1 - y0 + 3);
  g.fillStyle = "#9d174d";
  g.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  if (abertura > 0.5) {                                // a cartinha aparecendo
    g.fillStyle = "#fff7ed";
    g.fillRect(x0 + 3, y0 - 3 * (abertura - 0.5) * 2, x1 - x0 - 5, 8);
    g.fillStyle = "#fbcfe8";
    for (let l = 0; l < 3; l++) g.fillRect(x0 + 5, y0 - 3 * (abertura - 0.5) * 2 + 2 + l * 2, x1 - x0 - 10 - l * 3, 1);
  }
  poligono(g, [[x0, y0], centro, [x0, y1 + 1]], "#f472b6");
  poligono(g, [[x1 + 1, y0], centro, [x1 + 1, y1 + 1]], "#f472b6");
  poligono(g, [[x0, y1 + 1], [cx + 0.5, y0 + 8], [x1 + 1, y1 + 1]], "#f9a8d4");
  linha(g, x0, y1, cx, y0 + 8, "#be185d");
  linha(g, x1, y1, cx + 1, y0 + 8, "#be185d");
  if (apice >= y0) {                                   // aba fechada, na frente
    poligono(g, [[x0, y0], [x1 + 1, y0], [cx + 0.5, apice + 1]], "#fff1f2");
    linha(g, x0, y0, cx, apice, "#9d174d");
    linha(g, x1, y0, cx + 1, apice, "#9d174d");
    g.fillStyle = "#ffe4e6";
    g.fillRect(x0 + 3, y0 + 1, x1 - x0 - 5, 1);
    if (abertura < 0.25) g.drawImage(SPRITES.coracao, Math.round(cx) - 4, Math.round(apice) - 4);
  }
}

// ramo de tulipas brancas com laço vermelho (o fio do destino)
function desenharRamo(c) {
  c.width = 36; c.height = 50;
  const g = c.getContext("2d");
  const tul = spriteMapa(TULIPA, PALETA_TULIPA, "#0e0610");
  const bot = spriteMapa(BOTAO_TULIPA, PALETA_TULIPA, "#0e0610");
  const cabecas = [[2, 12, tul], [11, 2, tul], [21, 14, tul], [28, 4, bot]];
  const no = [17, 40];
  for (const [x, y, s] of cabecas) {                   // caules
    const bx = x + s.width / 2, by = y + s.height - 1;
    linha(g, bx + 1, by, no[0] + 1, no[1], "#14532d");
    linha(g, bx, by, no[0], no[1], (x % 2) ? "#58b648" : "#1a9c64");
  }
  for (const d of [-2, 0, 2]) linha(g, no[0] + d, no[1], no[0] + d * 1.5, 49, "#1a9c64");
  poligono(g, [[16, 41], [6, 33], [1, 26], [8, 31], [15, 37]], "#4ade80");    // folhas
  poligono(g, [[18, 41], [28, 34], [34, 29], [27, 35], [19, 38]], "#22c55e");
  linha(g, 15, 40, 3, 28, "#166534");
  linha(g, 19, 40, 32, 30, "#166534");
  for (const [x, y, s] of cabecas) g.drawImage(s, x, y);
  g.drawImage(spriteMapa(LACO, PALETA_LACO, "#4c0519"), no[0] - 4, no[1] - 2);
}
for (const ramo of document.querySelectorAll(".ramo")) desenharRamo(ramo);

function ajustarTulipas() {
  const alt = Math.min(L.vh * 0.3, 50 * L.P * 0.9);
  for (const ramo of document.querySelectorAll(".ramo")) {
    ramo.style.height = `${alt}px`;
    ramo.style.width = `${(alt * 36) / 50}px`;
  }
}

// ======================================================================
// CONSTELAÇÃO: 6 estrelas sobre a curva do coração + fio vermelho
// ======================================================================
const T_ESTRELAS = [0, 0.95, 2.05, Math.PI, -2.05, -0.95];
const achadas = [false, false, false, false, false, false];
const botoesEstrela = [];

function pontoCoracao(t) {
  return [(16 * Math.sin(t) ** 3) / 17,
          -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17];
}

function posicoesEstrelas() {
  const z = L.ceu, borda = 34;
  const topo = borda + L.reservaTopoCeu;
  const W = Math.max(60, z.w - 2 * borda), H = Math.max(60, z.h - topo - borda);
  let sx = W / 1.9, sy = H / 1.75;
  sx = Math.min(sx, sy * 1.3);
  sy = Math.min(sy, sx * 1.2);
  const cx = z.w / 2, cy = topo + (H - 1.72 * sy) / 2 + 0.72 * sy;
  return T_ESTRELAS.map((t) => {
    const [x, y] = pontoCoracao(t);
    return [cx + x * sx, cy + y * sy];
  });
}

function posicionarEstrelas() {
  if (!botoesEstrela.length) return;
  const pts = posicoesEstrelas();
  botoesEstrela.forEach((b, i) => { b.style.left = `${pts[i][0]}px`; b.style.top = `${pts[i][1]}px`; });
  desenharFio(pts);
}

function desenharFio(pts = posicoesEstrelas()) {
  const svg = $("#fio");
  svg.innerHTML = "";
  if (!botoesEstrela.length) return;
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    if (!(achadas[i] && achadas[j])) continue;
    for (const classe of ["", "brilho"]) {
      const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
      l.setAttribute("x1", pts[i][0]); l.setAttribute("y1", pts[i][1]);
      l.setAttribute("x2", pts[j][0]); l.setAttribute("y2", pts[j][1]);
      if (classe) l.setAttribute("class", classe);
      svg.appendChild(l);
    }
  }
}

// ======================================================================
// UTILITÁRIOS DE INTERFACE
// ======================================================================
let acaoTeclado = null;
document.addEventListener("keydown", (e) => {
  if (e.key === "r" || e.key === "R") { location.reload(); return; }
  if ((e.key === " " || e.key === "Enter" || e.key === "Escape") && acaoTeclado) {
    e.preventDefault();
    acaoTeclado(e.key);
  }
});

function esperarClique(el, teclado = true) {
  return new Promise((resolver) => {
    function pronto() {
      el.removeEventListener("click", pronto);
      if (acaoTeclado === pronto) acaoTeclado = null;
      resolver();
    }
    el.addEventListener("click", pronto);
    if (teclado) acaoTeclado = pronto;
  });
}

function mostrar(el) { el.hidden = false; el.classList.remove("saindo"); }
async function esconder(el, animar = true) {
  if (el.hidden) return;
  if (animar && !MOVIMENTO_REDUZIDO) { el.classList.add("saindo"); await espera(430); }
  el.hidden = true;
  el.classList.remove("saindo");
}

function sobrepoe(a, b) {                              // duas zonas se cruzam na tela?
  return a.l < b.l + b.w && b.l < a.l + a.w && a.t < b.t + b.h && b.t < a.t + a.h;
}

function centro(el) {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

function emOnda(el, texto, atraso = 0.06) {           // cada letra vira um <span> que ondula
  el.innerHTML = "";
  [...texto].forEach((ch, i) => {
    const s = document.createElement("span");
    if (ch === " ") { s.className = "espaco"; s.innerHTML = "&nbsp;"; }
    else { s.className = "letra"; s.textContent = ch; s.style.animationDelay = `${(i * 0.09).toFixed(2)}s, ${(i * atraso).toFixed(2)}s`; }
    el.appendChild(s);
  });
}

function digitar(el, texto, vel = 24) {
  const pausas = { ",": 160, ".": 420, ":": 220 };
  let i = 0, timer = null, completo = false, resolver;
  const promessa = new Promise((r) => (resolver = r));
  el.textContent = "";
  function passo() {
    if (i >= texto.length) { completo = true; resolver(); return; }
    const ch = texto[i++];
    el.textContent += ch;
    timer = setTimeout(passo, 1000 / vel + (pausas[ch] || 0));
  }
  passo();
  return {
    promessa,
    get completo() { return completo; },
    completar() {
      if (completo) return;
      clearTimeout(timer);
      el.textContent = texto;
      i = texto.length;
      completo = true;
      resolver();
    },
  };
}

function dica(texto, contador = "", piscando = true) {
  const d = $("#dica");
  d.querySelector(".texto").textContent = texto;
  d.querySelector(".contador").textContent = contador;
  d.querySelector(".contador").hidden = !contador;
  d.classList.toggle("piscando", piscando);
  mostrar(d);
}

const tocando = window.matchMedia("(pointer: coarse)").matches;

// ======================================================================
// ROTEIRO
// ======================================================================
async function convite() {
  const painel = $("#convite");
  mostrar(painel);
  await esperarClique($("#comecar"));
  explodir(...centro($("#comecar")), 26);
  await esconder(painel);
}

async function contagem() {
  const alvo = $("#contagem");
  const passos = [["3", "", 1000], ["2", "", 1000], ["1", "", 1000],
                  ["LINK START!", "link", 1700], [NOME, "nome", 2200]];
  for (const [texto, classe, dur] of passos) {
    alvo.innerHTML = "";
    const s = document.createElement("span");
    s.className = `passo ${classe}`;
    s.textContent = texto;
    s.style.animationDuration = `${dur / 1000}s`;
    alvo.appendChild(s);
    if (classe === "link") clarao("#bae6fd", 0.45, 0.8);
    if (classe === "nome") brilhos(...centro(alvo), 18);
    await espera(dur);
  }
  alvo.innerHTML = "";
}

let frasesAtivas = false;
async function frasesFlutuando() {
  frasesAtivas = true;
  const caixa = $("#frases");
  let i = 0;
  while (frasesAtivas) {
    const pts = posicoesEstrelas(), z = L.ceu;
    let x = 0, y = 0;
    for (let tentativa = 0; tentativa < 10; tentativa++) {
      x = z.w * (0.22 + Math.random() * 0.56);
      y = L.reservaTopoCeu + 20 + Math.random() * Math.max(10, z.h - L.reservaTopoCeu - 40);
      if (pts.every(([px, py]) => Math.hypot(px - x, py - y) > 70)) break;
    }
    const f = document.createElement("div");
    f.className = "frase";
    f.textContent = FRASES[i++ % FRASES.length];
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    caixa.appendChild(f);
    setTimeout(() => f.remove(), 6100);
    await espera(3200);
  }
}

async function abrirCartinha(i) {
  const painel = $("#cartinha");
  painel.querySelector("#cartinha-titulo").textContent = ESTRELAS[i][0];
  painel.querySelector(".numero").textContent = `estrela ${i + 1} de 6`;
  painel.classList.remove("terminou");
  $("#zona-ceu").style.opacity = L.painelNoCeu ? "0.25" : "1";
  mostrar(painel);
  await espera(250);
  const escrita = digitar(painel.querySelector(".digitado"), ESTRELAS[i][1], 30);
  escrita.promessa.then(() => painel.classList.add("terminou"));
  for (;;) {
    await esperarClique(painel);
    if (!escrita.completo) { escrita.completar(); continue; }
    break;
  }
  await esconder(painel);
  $("#zona-ceu").style.opacity = "1";
}

async function constelacao() {
  const caixa = $("#estrelas");
  T_ESTRELAS.forEach((_, i) => {
    const b = document.createElement("button");
    b.className = "estrela";
    b.setAttribute("aria-label", `Estrela ${i + 1} de 6`);
    b.style.animationDelay = `${i * 0.15}s`;
    const c = document.createElement("canvas");
    copiarPara(c, SPRITES.estrela);
    b.appendChild(c);
    caixa.appendChild(b);
    botoesEstrela.push(b);
  });
  posicionarEstrelas();
  frasesFlutuando();
  await espera(900);
  dica(tocando ? "toque nas estrelas que brilham" : "clique nas estrelas que brilham", "0 de 6");

  let encontradas = 0;
  let ocupado = false;
  await new Promise((resolver) => {
    const abrir = async (i) => {
      if (ocupado || achadas[i]) return;
      ocupado = true;
      const b = botoesEstrela[i];
      brilhos(...centro(b), 14);
      achadas[i] = true;
      b.classList.add("achada");
      copiarPara(b.querySelector("canvas"), SPRITES.estrelaOuro);
      desenharFio();
      encontradas++;
      $("#dica .contador").textContent = `${encontradas} de 6`;
      acaoTeclado = null;
      await abrirCartinha(i);
      ocupado = false;
      if (encontradas === 6) resolver();
      else acaoTeclado = abrirProxima;
    };
    const abrirProxima = () => { const i = achadas.indexOf(false); if (i >= 0) abrir(i); };
    botoesEstrela.forEach((b, i) => b.addEventListener("click", () => abrir(i)));
    acaoTeclado = abrirProxima;
  });

  frasesAtivas = false;
  await esconder($("#dica"));
  for (const b of botoesEstrela) brilhos(...centro(b), 8);
  const rotulo = $("#rotulo-constelacao");
  mostrar(rotulo);
  await espera(1800);
  const botao = $("#continuar");
  mostrar(botao);
  await esperarClique(botao);
  explodir(...centro(botao), 28);
  await esconder(botao);
  await esconder(rotulo);
}

async function teAmo() {
  $("#zona-ceu").style.transition = "opacity 1.2s";
  $("#zona-ceu").style.opacity = sobrepoe(L.titulo, L.ceu) ? "0.22" : "0.6";   // a constelação fica no céu, mais suave
  const titulo = $("#titulo-amor");
  emOnda(titulo, TITULO_AMOR);
  mostrar(titulo);
  await espera(800);
  $("#tulipas").classList.add("brotando");
  await espera(1900);
  for (const ramo of document.querySelectorAll(".ramo")) {
    const r = ramo.getBoundingClientRect();
    brilhos(r.left + r.width / 2, r.top + r.height * 0.3, 12);
  }
  await espera(3600);
}

async function cometaTrazACarta() {
  const titulo = $("#titulo-amor");
  if (sobrepoe(L.titulo, L.painel)) await esconder(titulo);
  const env = $("#envelope");
  const desenho = env.querySelector(".envelope-desenho");
  desenharEnvelope(desenho, 0);
  const z = L.painel;
  await lancarCometa(z.l + z.w / 2, z.t + z.h / 2);
  clarao("#fff1f2", 0.35, 0.6);
  mostrar(env);
  explodir(z.l + z.w / 2, z.t + z.h / 2, 26);
  brilhos(z.l + z.w / 2, z.t + z.h / 2, 18);
  dica(tocando ? "Toque na carta para abrir" : "Clique na carta ou pressione ESPAÇO para abrir", "", true);
  await esperarClique(env.querySelector(".envelope-botao"));
  await esconder($("#dica"), false);
  explodir(...centro(desenho), 20);
  const inicio = performance.now();
  await new Promise((resolver) => {                    // a aba abre
    const anim = (agora) => {
      const u = limitar((agora - inicio) / 900, 0, 1);
      desenharEnvelope(desenho, 1 - Math.pow(1 - u, 3));
      if (u < 1) requestAnimationFrame(anim); else resolver();
    };
    requestAnimationFrame(anim);
  });
  await espera(350);
  await esconder(env);
  if (!titulo.hidden) await esconder(titulo);
}

async function carta() {
  const painel = $("#carta");
  const [corpo, assinatura] = (() => {
    const i = MENSAGEM.lastIndexOf(". ");
    return i > 0 ? [MENSAGEM.slice(0, i + 1), MENSAGEM.slice(i + 2)] : [MENSAGEM, ""];
  })();
  painel.classList.remove("terminou");
  mostrar(painel);
  const textoEl = painel.querySelector(".carta-texto .digitado");
  const assEl = painel.querySelector(".assinatura .digitado");
  assEl.textContent = "";
  let escrita = digitar(textoEl, corpo, 26);
  let fim = false;
  const completarTudo = () => {
    escrita.completar();
    textoEl.textContent = corpo;
    assEl.textContent = assinatura;
    fim = true;
  };
  painel.addEventListener("click", () => { if (!fim) completarTudo(); });
  acaoTeclado = () => { if (!fim) completarTudo(); };
  await escrita.promessa;
  if (!fim) {
    painel.querySelector(".carta-texto .cursor").remove();
    escrita = digitar(assEl, assinatura, 18);
    await escrita.promessa;
  }
  fim = true;
  painel.classList.add("terminou");
  await espera(650);
  const aceitar = $("#aceitar");
  mostrar(aceitar);
  aceitar.scrollIntoView({ block: "nearest", behavior: "smooth" });
  await esperarClique(aceitar);
  explodir(...centro(aceitar), 34);
  const [cx, cy] = centro(painel);
  await esconder(painel);
  await voarCoracao(cx, cy);                           // a carta vira coração e vai às mãos do casal
  const [mx, my] = [L.ox + MAOS.x * L.s, L.oy + MAOS.y * L.s];
  explodir(mx, my, 36);
  brilhos(mx, my, 20);
}

async function pedido() {
  const caixa = $("#pergunta");
  emOnda(caixa.querySelector("h1"), PERGUNTA, 0.07);
  const coracoes = caixa.querySelector(".coracoes-pergunta");
  coracoes.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const c = document.createElement("canvas");
    copiarPara(c, SPRITES.coracao);
    coracoes.appendChild(c);
  }
  mostrar(caixa);
  await espera(3200);
  mostrar($("#legenda-final"));
}

async function roteiro() {
  await convite();
  await contagem();
  await constelacao();
  await teAmo();
  await cometaTrazACarta();
  await carta();
  await pedido();
}

// ======================================================================
// INÍCIO
// ======================================================================
let agendado = false;
function aoRedimensionar() {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(() => { agendado = false; calcularLayout(); });
}
window.addEventListener("resize", aoRedimensionar);
window.addEventListener("orientationchange", aoRedimensionar);

calcularLayout();
requestAnimationFrame(quadro);

const imagem = $("#cena");
const comecar = () => {
  document.body.classList.add("pronto");
  roteiro();
};
if (imagem.complete && imagem.naturalWidth) comecar();
else { imagem.addEventListener("load", comecar, { once: true }); imagem.addEventListener("error", comecar, { once: true }); }
