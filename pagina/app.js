/* =========================================================================
   Uma galáxia de amor - para você, my Darling
   Cena em pixel art (casal dançando ao pôr do sol) + roteiro:
     convite -> 3, 2, 1, LINK START!, DARLING -> 6 estrelas no céu (cartinhas)
     -> constelação ligada pelo fio vermelho -> TE AMO, DARLING + tulipas
     -> cometa traz a carta -> mensagem -> ACEITAR -> QUER NAMORAR COMIGO?
   O 6º capítulo abre a lembrança de 26/09/2026 (a banheira). Sons (pasta
   audio/): o efeito do LINK START, a trilha de fundo e o botão de Quero Paz.
   Nada de interface fica em cima do casal: o layout calcula onde ele está
   na tela (a imagem usa object-fit: cover) e usa só as áreas livres.
   ========================================================================= */
"use strict";

// ---------------------------------------------------------------- textos
const NOME = "DARLING";
const FRASES = ["LINK START!", "DESDE 2020", "MY DARLING ♥", "KIMI NO NA WA", "TSUNADE ♥", "AKAI ITO ♥",
                "TIETÊ · 26.09", "1.000 KM POR NÓS ♥", "QUERO PAZ ♪", "MINHA ASUNA", "JIAN: SÓ VOAMOS EM PAR", "MELIODAS ♥ ELIZABETH",
                "SUKI DA ♥", "PERDIDOS, MAS JUNTOS", "PARTY DE DOIS", "KAMI ♥ TSUNADE", "INFINITY ♪", "O FIO NOS UNE"];
// a nossa história: cada estrela achada abre o próximo capítulo (em ordem)
const ESTRELAS = [
  ["2020", "Um grupo de anime, uma tal de Tsunade e uma foto sua... e eu soube na hora: era com você que eu queria ficar."],
  ["Rima perfeita", "Rap, Batalha da Aldeia, as mesmas músicas no fone: cada gosto em comum era mais um fio nos ligando."],
  ["Link start", "Sword Art Online fez a nossa conexão crescer de um jeito que nenhum jogo explica. Você virou a minha Asuna."],
  ["Kimi no na wa", "Your Name virou o nosso anime, e a gente passou a acreditar no akai ito: o fio vermelho que nos liga desde outras vidas."],
  ["Altos e baixos", "Teve silêncio, distância e tempo sem se falar. Mas o fio vermelho estica, embaraça... e nunca arrebenta."],
  ["26 · 09 · 2026", "O dia em que finalmente te vi de perto. A gente se perdeu na Tietê e foi incrível mesmo assim: estávamos juntos. À noite, a cidade acesa lá fora e a gente conversando como se o tempo tivesse parado."],
];
const PRIMEIRO_ENCONTRO = new Date(2026, 8, 26);            // 26/09/2026
// o pote de motivos (rascunho feito com as suas palavras: edite e acrescente à vontade)
const MOTIVOS = [
  "Porque, em 2020, uma foto sua foi o suficiente para eu saber que era você.",
  "Porque você é a melhor coisa que já me aconteceu.",
  "Porque o que eu sinto por você não cabe em nenhuma medida deste mundo.",
  "Porque você é a minha Asuna.",
  "Porque a gente divide as mesmas músicas, o mesmo rap e as mesmas batalhas.",
  "Porque você acredita no akai ito junto comigo.",
  "Porque nem o tempo sem se falar fez o nosso fio vermelho arrebentar.",
  "Porque Your Name virou o nosso anime.",
  "Porque o 26 de setembro foi um dos melhores dias da minha vida.",
  "Porque até perdido na Tietê, do seu lado, foi incrível.",
  "Porque você atravessou mais de 1.000 km pra gente se ver.",
  "Porque com você eu voo, como um jian: só em par.",
  "Porque eu sinto que o nosso amor vem de outras vidas.",
  "Porque eu quero passar todas as minhas vidas com você.",
  "Porque você é a minha gatinha.",
];
// as missões da party: feita, aberta ou infinita ("SIM" = a data em que ela disse sim)
const MISSOES = [
  ["feita", "Se conhecer num grupo de anime", "2020"],
  ["feita", "Atravessar mais de 1.000 km pra gente se ver", "26/09/2026"],
  ["feita", "Se ver de perto pela primeira vez", "26/09/2026"],
  ["feita", "Se perder juntos na Tietê", "26/09/2026"],
  ["feita", "Virar namorados", "SIM"],
  ["aberta", "Assistir Your Name juntinhos", ""],
  ["aberta", "Subir a escadaria de Your Name, no Japão", ""],
  ["aberta", "Ir a um show do Chase Atlantic", ""],
  ["aberta", "Maratonar O Mentalista inteiro", ""],
  ["aberta", "Ver uma Batalha da Aldeia ao vivo", ""],
  ["aberta", "Terminar Nanatsu no Taizai juntos", ""],
  ["infinita", "Passar todas as vidas com você", "∞"],
];
// o site lembra o dia do SIM (neste aparelho) e, nas próximas visitas, conta os dias
const CHAVE_SIM = "galaxia-darling:sim";
const doisDig = (n) => String(n).padStart(2, "0");
const HOJE_TESTE = (new URLSearchParams(location.search).get("hoje") || "").match(/^\d{4}-\d{2}-\d{2}$/);   // só para testar datas
const hojeISO = () => {
  if (HOJE_TESTE) return HOJE_TESTE[0];
  const d = new Date();
  return `${d.getFullYear()}-${doisDig(d.getMonth() + 1)}-${doisDig(d.getDate())}`;
};
const dataDeISO = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const diasAteHoje = (d) => Math.round((dataDeISO(hojeISO()) - d) / 864e5);
function diaDoSim(guardar) {
  let sim = null;
  try { sim = localStorage.getItem(CHAVE_SIM); } catch (e) { /* sem armazenamento: só hoje */ }
  if (!sim && guardar) {
    sim = hojeISO();
    try { localStorage.setItem(CHAVE_SIM, sim); } catch (e) { /* ignora */ }
  }
  return sim;
}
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
const IMG = { w: 1215, h: 1295 };                   // as três cenas (dia, tarde e noite) têm o mesmo tamanho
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
  const ACOES = vh < 640 ? 70 : 92;                   // celulares baixos: sobra mais para os painéis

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
    raiz.setProperty(`--${nome}-pt`, `${z.t < 46 ? Math.max(12, 48 - z.t) : 12}px`);   // folga do letreiro
  }
  raiz.setProperty("--px", `${limitar(P, 2.5, 6)}px`);
  raiz.setProperty("--estrela-px", `${limitar(P * 0.9, 3, 5)}px`);
  document.body.classList.toggle("sobreposto", sobreposto);

  ajustarCanvas();
  posicionarEstrelas();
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
  if (memoria.cobre || telaCobertaJogo) { requestAnimationFrame(quadro); return; }   // uma cena cobre a tela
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

  desenharJian(dt);                                    // um par de jians cruzando o céu
  desenharNeve(dt);                                    // no Natal
  desenharFogos(dt);                                   // fogos sobre a cidade (depois do SIM)
  desenharMovimento(dt, t);                            // vento, giro, cabelo, reflexos, luzes
  desenharCampo(dt);                                   // tulipas brotando no piso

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

copiarPara($(".coracaozinho"), SPRITES.coracao);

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

// ======================================================================
// CAMPO DE TULIPAS BRANCAS: brota no piso molhado, de trás para a frente
// ======================================================================
const TULIPA_P = [".w.w.", "wwwww", "iwwwp", "iwwwp", ".iwp."];
const TULIPA_G = ["w..w..w", ".w.w.w.", "wwwwwww", "iwwwwwp", "iiwwwpp", ".iiwpp.", "..ggg.."];
const BOTAO_P = ["..w..", ".wwi.", ".wwp.", "..p.."];
const PALETA_TUL = { w: "#ffffff", i: "#ece2cc", p: "#b4b4ca", g: "#8a879e" };
SPRITES.tulipaP = spriteMapa(TULIPA_P, PALETA_TUL, "#1a0b1e");
SPRITES.tulipaG = spriteMapa(TULIPA_G, PALETA_TUL, "#1a0b1e");
SPRITES.botaoP = spriteMapa(BOTAO_P, PALETA_TUL, "#1a0b1e");

fx.campo = { ativo: false, t: 0, flores: [] };
(function criarCampo() {
  let semente = 11;
  const al = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const pes = (x, y) => x > 275 && x < 1115 && y < 1220;         // os pés do casal ficam livres
  const plantar = (n, x0, x1, y0, y1) => {
    for (let i = 0, k = 0; i < n && k < 400; k++) {
      const x = x0 + al() * (x1 - x0), y = y0 + al() * (y1 - y0);
      if (pes(x, y)) continue;
      fx.campo.flores.push({ x, y, fase: al() * 6.28, botao: al() < 0.15 });
      i++;
    }
  };
  plantar(12, 0, 290, 830, 1290);        // sob o pilar e o ônibus
  plantar(9, 1010, 1214, 830, 1290);     // à direita
  plantar(18, 0, 1214, 1224, 1292);      // a fileira da frente
  plantar(7, 0, 290, 790, 845);          // na beira da plataforma (é o que aparece no computador)
  plantar(7, 1010, 1214, 790, 845);
  for (let i = 0; i < 7; i++)            // entre os pés dos dois
    fx.campo.flores.push({ x: 640 + al() * 120, y: 990 + al() * 220, fase: al() * 6.28, botao: al() < 0.15 });
  fx.campo.flores.sort((a, b) => a.y - b.y);
  for (const f of fx.campo.flores) {
    const prof = (f.y - 830) / 460;                                  // 0 = fundo, 1 = frente
    f.atraso = prof * 2.4 + al() * 0.5;
    f.haste = Math.round(5 + prof * 7 + al() * 2);
    f.grande = prof > 0.55 && al() < 0.7;
  }
})();

function desenharFlor(xb, yb, h, bal, g, f, reflexo) {
  const s = reflexo ? 1 : -1;                          // o reflexo cresce para baixo
  ctx.globalAlpha = reflexo ? 0.2 : 1;
  for (let i = 0; i < h; i++) ponto(ctx, xb + Math.round((bal * i) / h), yb + s * i, i % 3 ? "#22c55e" : "#15803d");
  if (g > 0.45 && h > 3) {                             // folhas
    ponto(ctx, xb - 1, yb + s * 2, "#4ade80");
    ponto(ctx, xb - 2, yb + s * 3, "#4ade80");
    ponto(ctx, xb + 1, yb + s * 3, "#86efac");
  }
  if (g > 0.5) {
    const spr = g < 1 || f.botao ? SPRITES.botaoP : f.grande ? SPRITES.tulipaG : SPRITES.tulipaP;
    const hx = xb + bal - Math.floor(spr.width / 2);
    if (!reflexo) ctx.drawImage(spr, hx, yb - h - spr.height + 1);
    else {
      ctx.save();
      ctx.translate(hx + Math.round(Math.sin(fx.t * 3 + f.fase) * 0.6), yb + h + spr.height - 1);
      ctx.scale(1, -1);
      ctx.drawImage(spr, 0, 0);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

function desenharCampo(dt) {
  const c = fx.campo;
  if (!c.ativo) return;
  c.t += dt;
  for (const f of c.flores) {
    const g = limitar((c.t - f.atraso) / 1.1, 0, 1);
    if (g <= 0) continue;
    const [bx, by] = imagemParaArte(f.x, f.y);
    const xb = Math.round(bx), yb = Math.round(by);
    if (xb < -10 || xb > tela.width + 10 || yb < -2 || yb > tela.height + 24) continue;
    const h = Math.max(1, Math.round(f.haste * (1 - Math.pow(1 - g, 3))));
    const bal = g >= 1 ? Math.round(Math.sin(fx.t * 1.7 + f.fase) * 1.2) : 0;   // balança com o vento
    desenharFlor(xb, yb, h, bal, g, f, true);
    desenharFlor(xb, yb, h, bal, g, f, false);
    if (!f.abriu && g >= 1) {                          // ao abrir, um brilhinho
      f.abriu = true;
      if (!f.botao) brilhosArte(xb, yb - h - 3, 4);
    }
  }
}

function brilhosArte(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 4 + Math.random() * 8;
    fx.faiscas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, vida: 0, max: 0.6 + Math.random() * 0.5,
                      tipo: "brilho", cor: "#fffbeb" });
  }
}

// ======================================================================
// FOGOS DE ARTIFÍCIO EM PIXEL ART sobre a cidade (depois do SIM)
// ======================================================================
const CORES_FOGOS = [["#f472b6", "#fbcfe8"], ["#fde047", "#fef3c7"], ["#67e8f9", "#e0f2fe"],
                     ["#c084fc", "#f5d0fe"], ["#fb7185", "#ffe4e6"], ["#ffffff", "#fde68a"]];
fx.fogos = { ativo: false, t: 0, prox: 0, foguetes: [], fagulhas: [] };

function lancarFoguete() {
  const xImg = 660 + Math.random() * 520, alvo = 70 + Math.random() * 200;
  const [x0, y0] = imagemParaArte(xImg + (Math.random() - 0.5) * 80, 440);
  const [x1, y1] = imagemParaArte(xImg, alvo);
  fx.fogos.foguetes.push({ x0, y0, x1, y1, t: 0, dur: 0.85 + Math.random() * 0.45,
                           cores: CORES_FOGOS[(Math.random() * CORES_FOGOS.length) | 0],
                           coracao: Math.random() < 0.35 });
}

function estourar(f) {
  const n = f.coracao ? 40 : 46;
  for (let i = 0; i < n; i++) {
    let vx, vy;
    if (f.coracao) {                                   // fogos em forma de coração
      const [hx, hy] = pontoCoracao((i / n) * Math.PI * 2);
      vx = hx * 20; vy = hy * 20 - 2;
    } else {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2, v = 14 + Math.random() * 10;
      vx = Math.cos(a) * v; vy = Math.sin(a) * v;
    }
    fx.fogos.fagulhas.push({ x: f.x1, y: f.y1, vx, vy, vida: 0, max: 1.1 + Math.random() * 0.7, cor: f.cores[i % 2] });
  }
}

function desenharFogos(dt) {
  const F = fx.fogos;
  if (F.ativo) {
    F.t += dt;
    F.prox -= dt;
    if (F.prox <= 0) {
      lancarFoguete();
      F.prox = MOVIMENTO_REDUZIDO ? 3 : F.t < 10 ? 0.5 + Math.random() * 0.6 : 1.6 + Math.random() * 1.6;
    }
  }
  for (const f of F.foguetes) {
    f.t += dt;
    const u = limitar(f.t / f.dur, 0, 1), e = 1 - Math.pow(1 - u, 2);
    for (let i = 3; i >= 0; i--) {                     // rastro
      const v = Math.max(0, e - i * 0.05);
      ctx.globalAlpha = 1 - i * 0.25;
      ponto(ctx, f.x0 + (f.x1 - f.x0) * v, f.y0 + (f.y1 - f.y0) * v, i ? "#fdba74" : "#fffbeb");
    }
    if (u >= 1) { f.estourou = true; estourar(f); }
  }
  F.foguetes = F.foguetes.filter((f) => !f.estourou);
  for (const p of F.fagulhas) {
    p.vida += dt;
    const k = Math.exp(-1.7 * dt);
    p.vx *= k;
    p.vy = p.vy * k + 7 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const resta = 1 - p.vida / p.max;
    if (resta < 0.3 && Math.sin(p.vida * 40) > 0) continue;   // cintila antes de sumir
    ctx.globalAlpha = Math.min(1, resta * 1.4);
    ponto(ctx, p.x, p.y, p.cor);
    if (resta > 0.45) {                                // começo da explosão: fagulhas maiores
      ponto(ctx, p.x + 1, p.y, p.cor);
      ponto(ctx, p.x - p.vx * 0.03, p.y - p.vy * 0.03, "#fffbeb");
    }
  }
  F.fagulhas = F.fagulhas.filter((p) => p.vida < p.max);
  ctx.globalAlpha = 1;
}

// troféu da conquista
const TROFEU = ["y.yyyyy.y", "y.ywyyy.y", ".yyyyyyy.", "..yyyyy..", "...yyy...", "....y....", "...yyy...", "..bbbbb.."];
copiarPara($(".conquista-icone"), spriteMapa(TROFEU, { y: "#fde047", w: "#fffbeb", b: "#92400e" }, "#451a03"));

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
  if (e.key !== " " && e.key !== "Enter" && e.key !== "Escape") return;
  if (!$("#conquistas").hidden) return;                  // o painel de conquistas cuida do próprio teclado
  if (!$("#ceu-real").hidden) { e.preventDefault(); fecharCeuReal(); return; }   // o céu fecha antes da lembrança
  if (acaoTeclado) {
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
  let i = 0;
  texto.split(" ").forEach((palavra, n) => {
    if (n) el.appendChild(document.createTextNode(" "));   // só quebra linha entre palavras
    const p = document.createElement("span");
    p.className = "palavra";
    for (const ch of palavra) {
      const s = document.createElement("span");
      s.className = "letra";
      s.textContent = ch;
      s.style.animationDelay = `${(i * 0.09).toFixed(2)}s, ${(i * atraso).toFixed(2)}s`;
      p.appendChild(s);
      i++;
    }
    el.appendChild(p);
    i++;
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
  if (painel.scrollHeight > painel.clientHeight + 1) $(".previsao-lacrada").hidden = true;   // o botão nunca some
  $("#comecar").scrollIntoView({ block: "nearest" });
  await esperarClique($("#comecar"));
  comecarSons();                                         // também quando ela começa pelo teclado
  explodir(...centro($("#comecar")), 26);
  await esconder(painel);
}

// ---------------------------------------------------------------- abertura LINK START (como no anime)
function tunel(c, dur) {
  return new Promise((resolver) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = (c.width = Math.round(window.innerWidth * dpr));
    const H = (c.height = Math.round(window.innerHeight * dpr));
    const g = c.getContext("2d");
    const cores = ["#ef4444", "#facc15", "#22d3ee", "#22c55e", "#d946ef", "#111827", "#6b7280", "#f97316", "#3b82f6"];
    const raios = Array.from({ length: MOVIMENTO_REDUZIDO ? 30 : 110 }, () => ({
      a: Math.random() * Math.PI * 2, z: 0.15 + Math.random() * 0.85,
      cor: cores[(Math.random() * cores.length) | 0], larg: 0.5 + Math.random() * 1.8,
    }));
    const R = Math.hypot(W, H) / 2;
    const inicio = performance.now();
    let antes = inicio;
    const passo = (agora) => {
      const u = (agora - inicio) / dur, dt = (agora - antes) / 1000;
      antes = agora;
      const vel = 0.5 + u * u * 3.2;                     // acelera, como entrando no jogo
      g.fillStyle = "#f3f4f6";
      g.fillRect(0, 0, W, H);
      g.lineCap = "round";
      for (const r of raios) {
        r.z -= dt * vel;
        if (r.z <= 0.03) { r.z += 1; r.a = Math.random() * Math.PI * 2; }
        const d0 = (0.05 / r.z) * R, d1 = (0.05 / Math.max(0.025, r.z - 0.06 - 0.05 * vel)) * R;
        g.strokeStyle = r.cor;
        g.globalAlpha = Math.min(1, 1.3 - r.z);
        g.lineWidth = Math.min(46 * dpr, (r.larg * dpr * 0.55) / r.z);
        g.beginPath();
        g.moveTo(W / 2 + Math.cos(r.a) * d0, H / 2 + Math.sin(r.a) * d0);
        g.lineTo(W / 2 + Math.cos(r.a) * d1, H / 2 + Math.sin(r.a) * d1);
        g.stroke();
      }
      g.globalAlpha = 1;
      const luz = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, R * 0.22);
      luz.addColorStop(0, "rgba(255,255,255,1)");
      luz.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = luz;
      g.fillRect(0, 0, W, H);
      if (u > 0.82) {                                    // termina num branco
        g.fillStyle = `rgba(255,255,255,${limitar((u - 0.82) / 0.18, 0, 1)})`;
        g.fillRect(0, 0, W, H);
      }
      if (u < 1) requestAnimationFrame(passo);
      else { g.clearRect(0, 0, W, H); resolver(); }
    };
    requestAnimationFrame(passo);
  });
}

async function digitarLetras(el, texto, ms) {
  el.textContent = "";
  for (const ch of texto) { el.textContent += ch; await espera(ms); }
}

async function linkStart() {
  const ov = $("#linkstart");
  const texto = ov.querySelector(".ls-texto");
  ov.className = "fase-preta";
  mostrar(ov);
  await ateOSom(0.3, 350);                               // segue o som do LINK START
  texto.textContent = "LINK START!";
  texto.classList.add("ativo");
  await ateOSom(4.0, 1150);
  texto.classList.replace("ativo", "estouro");
  await ateOSom(4.28, 300);
  texto.classList.remove("estouro");
  texto.textContent = "";

  ov.className = "fase-tunel";                           // o túnel de luzes nasce junto com o estouro do som
  await tunel($("#tunel"), MOVIMENTO_REDUZIDO ? 700 : 2900);

  ov.className = "fase-branca";                          // checagem dos sentidos
  const sentidos = ov.querySelector(".ls-sentidos");
  mostrar(sentidos);
  await espera(350);
  for (const li of sentidos.querySelectorAll("li")) { li.classList.add("ok"); await espera(380); }
  await espera(650);
  await esconder(sentidos);

  const login = ov.querySelector(".ls-login");          // login (só animação, nada é pedido)
  mostrar(login);
  await espera(350);
  await digitarLetras(login.querySelector(".conta"), "Tsunade", 110);
  await espera(250);
  await digitarLetras(login.querySelector(".senha"), "••••••••", 80);
  await espera(650);
  await esconder(login);

  const reg = ov.querySelector(".ls-registro");          // "dados de uma vida passada"
  mostrar(reg);
  const corpo = reg.querySelector(".ls-reg-corpo");
  const aoNao = () => {
    corpo.classList.remove("tremer");
    void corpo.offsetWidth;
    corpo.classList.add("tremer");
    mostrar(reg.querySelector(".ls-reg-aviso"));
  };
  const nao = reg.querySelector(".ls-nao");
  nao.addEventListener("click", aoNao);
  await esperarClique(reg.querySelector(".ls-sim"));
  nao.removeEventListener("click", aoNao);
  await esconder(reg);

  ov.classList.add("saindo");                            // entra na cena (Aincrad...)
  clarao("#ffffff", 0.55, 1.4);
  await espera(1000);
  ov.hidden = true;
  ov.className = "";

  const ola = $("#boas-vindas");
  emOnda(ola, "BEM-VINDA, " + NOME);
  mostrar(ola);
  await espera(2800);
  await esconder(ola);
  await viagemDela();                                    // de Pancas, por Vitória, até a Tietê...
  await areaDescoberta();                                // ...e a rodoviária onde a gente se perdeu
}

// ---------------------------------------------------------------- Rodoviária Tietê: a área e o letreiro
async function areaDescoberta() {                      // como um jogo, ao entrar num lugar novo
  const area = $("#area");
  mostrar(area);
  iniciarLetreiro();
  await espera(4600);
  await esconder(area);
}

const AVISOS = [
  "RODOVIÁRIA TIETÊ · SÃO PAULO",
  "ATENÇÃO, PASSAGEIRA TSUNADE: O SEU DARLING TE ESPERA NA PLATAFORMA ∞",
  "PRÓXIMA PARTIDA: PARA SEMPRE · EMBARQUE IMEDIATO",
  "26/09/2026 · A GENTE SE PERDEU AQUI… E SE ACHOU",
  "PERDIDOS? NÃO: JUNTOS ♥",
  "DESTINO: TODAS AS VIDAS · ASSENTO: DO SEU LADO",
  "JIAN 002 · SÓ VOA EM PAR",
  "BOA VIAGEM, MY DARLING",
];
let avisoAtual = 0, letreiroLigado = false;
function iniciarLetreiro() {
  if (letreiroLigado) return;
  letreiroLigado = true;
  mostrar($("#letreiro"));
  document.body.classList.add("com-letreiro");
  proximoAviso();
}
function proximoAviso() {
  const caixa = $("#letreiro"), t = caixa.querySelector(".letreiro-texto");
  t.textContent = AVISOS[avisoAtual++ % AVISOS.length];
  if (MOVIMENTO_REDUZIDO || !t.animate) { t.style.transform = "translateX(8px)"; setTimeout(proximoAviso, 4500); return; }
  const W = caixa.clientWidth, w = t.scrollWidth;
  const anim = t.animate([{ transform: `translateX(${W}px)` }, { transform: `translateX(${-w}px)` }],
                         { duration: ((W + w) / 52) * 1000, easing: "linear" });
  anim.onfinish = proximoAviso;
}

// ---------------------------------------------------------------- Darling in the Franxx: o jian
// o pássaro de uma asa só: metade rosa, metade lilás, só voa em par
const JIAN = [
  ["r........b", ".r......b.", "..rr..bb..", "....PQ....", "..........", ".........."],
  ["..........", "..........", "..........", "rrrrPQbbbb", "..........", ".........."],
  ["..........", "..........", "..........", "..rrPQbb..", ".r......b.", "r........b"],
];
const PALETA_JIAN = { r: "#fbcfe8", P: "#f472b6", b: "#ddd6fe", Q: "#a78bfa" };
const jian = { voo: null, espera: 7 };
function desenharJian(dt) {
  if (!SPRITES.jian) SPRITES.jian = JIAN.map((m) => spriteMapa(m, PALETA_JIAN, "#2a0f2e"));
  if (!jian.voo) {
    jian.espera -= dt;
    if (jian.espera > 0) return;
    const [, y] = imagemParaArte(0, 70 + Math.random() * 150);
    jian.voo = { x: -14, y, t: 0, vel: 16 + Math.random() * 6, fase: Math.random() * 6 };
  }
  const v = jian.voo;
  v.t += dt;
  v.x += v.vel * dt;
  const y = v.y + Math.sin(v.fase + v.t * 1.6) * 3;
  v.yAgora = y;
  const quadros = [0, 1, 2, 1];
  const s = SPRITES.jian[quadros[Math.floor(v.t * 7) % 4]];
  ctx.globalAlpha = 0.95;
  ctx.drawImage(s, Math.round(v.x - 6), Math.round(y - 4));
  ctx.globalAlpha = 1;
  if (v.x > tela.width + 14) { jian.voo = null; jian.espera = 12 + Math.random() * 10; }
}

// ---------------------------------------------------------------- o pedido (mensagem do sistema)
async function pedidoSistema() {
  const janela = $("#sistema");
  emOnda(janela.querySelector(".sistema-pergunta"), PERGUNTA, 0.06);
  const sim = janela.querySelector(".sao-sim");
  const nao = janela.querySelector(".sao-nao");
  mostrar(janela);
  const zonaPainel = $("#zona-painel");
  if (janela.scrollHeight > janela.clientHeight + 1 && Math.abs(L.acoes.t - (L.painel.t + L.painel.h)) < 2)
    zonaPainel.style.height = `${L.painel.h + L.acoes.h}px`;   // tela pequena: o pedido usa também a faixa de baixo
  sim.scrollIntoView({ block: "nearest" });             // e o SIM nunca fica escondido

  const textos = ["NÃO", "tem certeza?", "pensa bem...", "erro 404", "opção removida", "o NÃO saiu da party"];
  let tentativas = 0, ultimo = 0;
  const fugir = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const agora = performance.now();
    if (agora - ultimo < 250 || nao.classList.contains("sumindo")) return;
    ultimo = agora;
    tentativas++;
    sim.style.transform = `scale(${Math.min(1.5, 1 + tentativas * 0.1)})`;
    const rotulo = nao.querySelector(".rotulo");
    if (tentativas >= textos.length - 1) {
      rotulo.textContent = textos[textos.length - 1];
      nao.classList.add("sumindo");
      setTimeout(() => { nao.hidden = true; }, 600);
      return;
    }
    rotulo.textContent = textos[tentativas];
    // o NÃO foge para outro ponto da área livre (longe do SIM e fora do casal)
    const r = nao.getBoundingClientRect(), rs = sim.getBoundingClientRect(), z = L.painel;
    if (!nao.classList.contains("fugindo")) {
      document.body.appendChild(nao);                    // sai do painel para poder andar pela tela
      nao.classList.add("fugindo");
      nao.style.left = `${r.left}px`;
      nao.style.top = `${r.top}px`;
      void nao.offsetWidth;
    }
    let x = r.left, y = r.top;
    for (let k = 0; k < 30; k++) {
      x = z.l + 8 + Math.random() * Math.max(0, z.w - r.width - 16);
      y = z.t + 8 + Math.random() * Math.max(0, z.h - r.height - 16);
      const longeDoSim = x > rs.right + 14 || x + r.width < rs.left - 14 || y > rs.bottom + 14 || y + r.height < rs.top - 14;
      if (longeDoSim && Math.hypot(x - r.left, y - r.top) > 70) break;
    }
    nao.style.left = `${x}px`;
    nao.style.top = `${y}px`;
    nao.style.transform = `scale(${Math.pow(0.9, tentativas)})`;
  };
  nao.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") fugir(e); });
  nao.addEventListener("pointerdown", fugir);
  nao.addEventListener("click", fugir);

  await esperarClique(sim);
  zonaPainel.style.height = "";
  explodir(...centro(sim), 40);
  nao.hidden = true;
  if (nao.parentElement === document.body) nao.remove();
  await esconder(janela);
  await comemorar();
}

async function comemorar() {
  fx.fogos.ativo = true;                                 // fogos sobre a cidade
  clarao("#fff1f2", 0.3, 0.9);
  const [mx, my] = [L.ox + MAOS.x * L.s, L.oy + MAOS.y * L.s];
  explodir(mx, my, 44);
  brilhos(mx, my, 24);
  const conquista = $("#conquista");
  mostrar(conquista);
  await espera(900);
  const status = $("#status");
  const sim = dataDeISO(diaDoSim(true));                 // guarda o dia do SIM (só na primeira vez)
  desbloquear("sim", false);
  const dataSim = sim.toLocaleDateString("pt-BR");
  const namorando = diasAteHoje(sim);
  status.querySelector(".data").textContent = dataSim;
  $(".data-carimbo").textContent = dataSim;             // carimbo da passagem
  status.querySelector(".ha").textContent = namorando > 0 ? ` · há ${namorando} ${namorando === 1 ? "dia" : "dias"}` : "";
  const dias = diasAteHoje(PRIMEIRO_ENCONTRO);
  status.querySelector(".dias").textContent =
    dias > 1 ? `${dias} dias desde que te vi de perto` : dias === 1 ? "1 dia desde que te vi de perto" : "";
  montarMissoes(dataSim);
  mostrar(status);
  await espera(1600);
  mostrar($("#menu-final"));                             // motivos, missões e trilha, no rodapé
  await espera(3400);
  await esconder(conquista);                             // a conquista dá lugar à previsão...
  await revelarPrevisao();
  await espera(7500);
  await esconder($("#previsao"));                        // ...e a previsão, à legenda
  mostrar($("#legenda-final"));
  await espera(6000);
  await rolarCreditos();                                 // fim da 1ª temporada
}

// ---------------------------------------------------------------- a previsão do Mentalista
async function revelarPrevisao() {
  const p = $("#previsao"), env = p.querySelector(".previsao-envelope");
  desenharEnvelope(env, 0);
  p.classList.remove("aberta");
  mostrar(p);
  await espera(500);
  const inicio = performance.now();
  await new Promise((resolver) => {
    const anim = (agora) => {
      const u = limitar((agora - inicio) / 900, 0, 1);
      desenharEnvelope(env, 1 - Math.pow(1 - u, 3));
      if (u < 1) requestAnimationFrame(anim); else resolver();
    };
    requestAnimationFrame(anim);
  });
  p.classList.add("aberta");
  const [x, y] = centro(env);
  brilhos(x, y, 12);
}

// ---------------------------------------------------------------- motivos, missões e trilha
function montarMissoes(dataSim) {
  const marca = { feita: "◆", aberta: "◇", infinita: "∞" };
  $(".missoes").innerHTML = MISSOES.map(([tipo, texto, quando]) =>
    `<li class="${tipo}"><span class="marca" aria-hidden="true">${marca[tipo]}</span><span>${texto}</span>` +
    `<span class="quando">${quando === "SIM" ? dataSim : quando || "a fazer"}</span></li>`).join("");
}

let ordemMotivos = [], motivosVistos = 0;
function proximoMotivo() {
  if (!ordemMotivos.length) ordemMotivos = MOTIVOS.map((_, i) => i).sort(() => Math.random() - 0.5);
  motivosVistos++;
  if (motivosVistos >= 10) desbloquear("motivos");
  const p = $("#motivos"), t = p.querySelector(".motivo-texto");
  p.querySelector(".motivo-numero").textContent = `motivo nº ${motivosVistos} de ∞`;
  t.textContent = MOTIVOS[ordemMotivos.pop()];
  t.classList.remove("novo");
  void t.offsetWidth;
  t.classList.add("novo");
}

let extraAberto = null;
function abrirExtra(id) {                                // abre um painel no lugar do status (e fecha)
  if (extraAberto) $("#" + extraAberto).hidden = true;
  if (!id || extraAberto === id) {
    extraAberto = null;
    mostrar($("#status"));
  } else {
    $("#status").hidden = true;
    extraAberto = id;
    if (id === "motivos" && !motivosVistos) proximoMotivo();
    if (id === "passagem") desbloquear("passagem");
    if (id === "cartas") montarCartas();
    const painel = $("#" + id);
    mostrar(painel);
    painel.scrollTop = 0;
    if (id === "missoes")                                // o quest log rola até a missão infinita
      setTimeout(() => { if (extraAberto === "missoes") painel.scrollTo({ top: painel.scrollHeight, behavior: "smooth" }); }, 2200);
  }
  document.querySelectorAll("#menu-final button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.abrir === extraAberto)));
}
document.querySelectorAll("#menu-final button").forEach((b) =>
  b.addEventListener("click", () => { b.blur(); abrirExtra(b.dataset.abrir); }));
document.querySelectorAll(".extra-fechar").forEach((b) => b.addEventListener("click", () => abrirExtra(null)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && extraAberto && !acaoTeclado) abrirExtra(null); });
$(".outro-motivo").addEventListener("click", (e) => {
  e.currentTarget.blur();
  proximoMotivo();
  explodir(...centro(e.currentTarget), 12);
});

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

async function abrirCartinha(i) {                     // i = capítulo (ordem em que foi achada)
  if (i === ESTRELAS.length - 1) return abrirMemoria();  // o último é a lembrança da banheira
  const painel = $("#cartinha");
  painel.querySelector("#cartinha-titulo").textContent = ESTRELAS[i][0];
  painel.querySelector(".numero").textContent = `capítulo ${i + 1} de 6`;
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
      await abrirCartinha(encontradas - 1);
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
  fx.campo.ativo = true;                               // o piso vira um campo de tulipas brancas
  fx.campo.t = 0;
  await espera(5600);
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

async function roteiro() {
  try { ILUSTRADO.carregar(); } catch (e) { /* um script não chegou: o labirinto fica na arte em pixel */ }   // as imagens já vão baixando durante a abertura
  await convite();
  await linkStart();
  await labirintoDaTiete();                              // a gente se perdeu na Tietê: os dois atrás do Uber
  await constelacao();
  await teAmo();
  await cometaTrazACarta();
  await carta();
  await pedidoSistema();
}

// ======================================================================
// A LEMBRANÇA: 26/09/2026, conversando na banheira (capítulo 6)
// Medidas em px da imagem (1086 x 1448). O canvas de efeitos tem 1 "pixel"
// para cada 4 px da imagem, como a própria arte.
// ======================================================================
const MEM = {
  W: 272, H: 362, Q: 4,
  vidro: { x0: 324, x1: 862, base: 576 },              // vidro do meio da janela (céu + cidade)
  topoVidro: (x) => 224 - (x - 320) * 0.132,            // a moldura de cima é inclinada
  horizonte: 396,
  antena: [810, 404],
  avenida: [[[832, 502], [740, 580]], [[752, 583], [842, 507]]],   // faróis descendo, lanternas subindo
  cidade: [[324, 396, 862, 576], [545, 596, 590, 700], [790, 596, 862, 640]],
  rostos: [[330, 560, 560, 800], [585, 620, 775, 820]],
  aguaX: [382, 1086],
  aguaTopo: (x) => (x < 560 ? 940 : x < 800 ? 976 : 1015),
  aguaBorda: (x) => 990 + (x - 200) * 0.19,             // borda escura da banheira
  entreNos: [560, 778],                                  // entre os rostos: sobem os coraçõezinhos
};

const memoria = {
  el: $("#memoria"), img: $(".memoria-img"), c: $(".memoria-fx"), luz: $(".memoria-luz"),
  ativo: false, cobre: false, t: 0, ultimo: 0,
  luzes: [], estrelas: [], vapor: [], brilhos: [], ondas: [], bolhas: [], coracoes: [], carros: [],
  aviao: null, cadente: null, reflexo: null, acum: {},
};
memoria.c.width = MEM.W;
memoria.c.height = MEM.H;
const mg = memoria.c.getContext("2d");
const aleatorio = (a, b) => a + Math.random() * (b - a);
const cel = (v) => v / MEM.Q;                            // px da imagem -> pixel da arte

function noRosto(x, y) {                                 // px da imagem
  return MEM.rostos.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1);
}

function pontoNaAgua() {
  for (let i = 0; i < 8; i++) {
    const x = aleatorio(...MEM.aguaX);
    const y0 = MEM.aguaTopo(x) + 4, y1 = MEM.aguaBorda(x) - 8;
    if (y1 - y0 > 6) return [x, aleatorio(y0, y1)];
  }
  return [900, 1060];
}

// as janelinhas acesas da cidade, achadas na própria imagem
function prepararLuzes() {
  try {
    const c = document.createElement("canvas");
    c.width = MEM.W; c.height = MEM.H;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(FOTO_BANHEIRA, 0, 0, MEM.W, MEM.H);
    const d = g.getImageData(0, 0, MEM.W, MEM.H).data;
    const achadas = [];
    for (const [x0, y0, x1, y1] of MEM.cidade)
      for (let y = Math.ceil(cel(y0)); y < cel(y1); y++)
        for (let x = Math.ceil(cel(x0)); x < cel(x1); x++) {
          const i = (y * MEM.W + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2];
          if (r > 190 && gg > 120 && r + gg > 360 && b < 210) achadas.push({ x, y, cor: `rgb(${r},${gg},${b})` });
        }
    achadas.sort(() => Math.random() - 0.5);
    memoria.luzes = achadas.slice(0, 80).map((l) => ({ ...l, estado: 0, t: aleatorio(0.5, 6) }));
  } catch (e) {
    memoria.luzes = [];                                   // sem acesso aos pixels: a cidade só não pisca
  }
}

function criarEstrelasDaJanela() {
  memoria.estrelas = [];
  for (let i = 0; i < 18; i++) {
    const x = aleatorio(MEM.vidro.x0 + 8, MEM.vidro.x1 - 8);
    memoria.estrelas.push({ x, y: aleatorio(MEM.topoVidro(x) + 10, MEM.horizonte - 26),
                            fase: Math.random() * 6.3, vel: aleatorio(1.2, 3.4), grande: Math.random() < 0.3 });
  }
}
criarEstrelasDaJanela();

function gerarMem(chave, taxa, dt, criar) {
  memoria.acum[chave] = (memoria.acum[chave] || 0) + taxa * dt * (MOVIMENTO_REDUZIDO ? 0.35 : 1);
  while (memoria.acum[chave] >= 1) { memoria.acum[chave] -= 1; criar(); }
}

function px(x, y, cor, a = 1) {                          // em pixels da arte
  mg.globalAlpha = a;
  mg.fillStyle = cor;
  mg.fillRect(Math.round(x), Math.round(y), 1, 1);
}

function recortarVidro() {                               // desenha só dentro do vidro da janela
  const { x0, x1, base } = MEM.vidro;
  mg.beginPath();
  mg.moveTo(cel(x0), cel(MEM.topoVidro(x0)));
  mg.lineTo(cel(x1), cel(MEM.topoVidro(x1)));
  mg.lineTo(cel(x1), cel(base));
  mg.lineTo(cel(x0), cel(base));
  mg.closePath();
  mg.clip();
}

function desenharMemoria(dt, t) {
  mg.clearRect(0, 0, MEM.W, MEM.H);

  // ------------------------------------------------ lá fora: céu, avião, estrela cadente, cidade
  mg.save();
  recortarVidro();
  for (const e of memoria.estrelas) {
    const b = 0.5 + 0.5 * Math.sin(e.fase + t * e.vel);
    if (b < 0.2) continue;
    const x = cel(e.x), y = cel(e.y);
    if (e.grande && b > 0.75) {
      px(x - 1, y, "#fde68a", b * 0.6); px(x + 1, y, "#fde68a", b * 0.6);
      px(x, y - 1, "#fde68a", b * 0.6); px(x, y + 1, "#fde68a", b * 0.6);
    }
    px(x, y, "#fffbeb", b);
  }

  if (!memoria.cadente && Math.random() < dt / 9) {      // estrela cadente de vez em quando
    const x = aleatorio(560, 840);
    memoria.cadente = { x, y: aleatorio(MEM.topoVidro(x) + 14, 300), vida: 0, dur: aleatorio(0.6, 0.9) };
  }
  if (memoria.cadente) {
    const s = memoria.cadente;
    s.vida += dt;
    const u = s.vida / s.dur;
    const hx = cel(s.x) - u * 34, hy = cel(s.y) + u * 15;
    const a = Math.sin(Math.PI * Math.min(u, 1));
    for (let k = 0; k < 9; k++) px(hx + k * 1.6, hy - k * 0.7, k ? "#fbcfe8" : "#ffffff", a * (1 - k / 9));
    if (u >= 1) memoria.cadente = null;
  }

  if (!memoria.aviao && Math.random() < dt / 16) memoria.aviao = { x: MEM.vidro.x1 + 10, y: aleatorio(250, 300) };
  if (memoria.aviao) {                                   // um avião cruzando a noite, piscando
    const v = memoria.aviao;
    v.x -= 20 * dt;
    v.y += 1.2 * dt;
    const x = cel(v.x), y = cel(v.y);
    px(x, y, "#c4b5fd", 0.55);
    if ((t % 1.1) < 0.18) px(x - 1, y, "#ff4d4d", 1);
    if (((t + 0.5) % 1.6) < 0.08) px(x + 1, y, "#ffffff", 1);
    if (v.x < MEM.vidro.x0 - 10) memoria.aviao = null;
  }

  // janelas acendendo e apagando
  for (const l of memoria.luzes) {
    l.t -= dt;
    if (l.t <= 0) {
      const r = Math.random();
      l.estado = r < 0.62 ? 0 : r < 0.8 ? 1 : 2;          // 0 normal, 1 apagada, 2 mais acesa
      l.t = l.estado === 0 ? aleatorio(2, 9) : aleatorio(0.7, 2.6);
    }
    if (l.estado === 1) px(l.x, l.y, "#24142f", 0.82);
    else if (l.estado === 2) {
      mg.globalCompositeOperation = "lighter";
      px(l.x, l.y, l.cor, 0.55);
      px(l.x - 1, l.y, l.cor, 0.14); px(l.x + 1, l.y, l.cor, 0.14);
      px(l.x, l.y - 1, l.cor, 0.14); px(l.x, l.y + 1, l.cor, 0.14);
      mg.globalCompositeOperation = "source-over";
    }
  }

  // carros na avenida: faróis descendo, lanternas subindo
  MEM.avenida.forEach((faixa, n) => gerarMem("carro" + n, 1.6, dt, () =>
    memoria.carros.push({ n, u: 0, vel: aleatorio(0.16, 0.26) })));
  mg.globalCompositeOperation = "lighter";
  for (const c of memoria.carros) {
    c.u += c.vel * dt;
    const [[ax, ay], [bx, by]] = MEM.avenida[c.n];
    const x = cel(ax + (bx - ax) * c.u), y = cel(ay + (by - ay) * c.u);
    const cor = c.n === 0 ? "#fff4d6" : "#ff6a3d";
    const a = Math.min(1, c.u * 6, (1 - c.u) * 6);
    px(x, y, cor, 0.9 * a);
    px(x + (c.n ? -1 : 1), y, cor, 0.25 * a);
  }
  mg.globalCompositeOperation = "source-over";
  memoria.carros = memoria.carros.filter((c) => c.u < 1);

  // luz vermelha da antena, lá no horizonte
  const pulso = Math.pow(Math.max(0, Math.sin(t * 2.4)), 2);
  if (pulso > 0.05) {
    const [ax, ay] = [cel(MEM.antena[0]), cel(MEM.antena[1])];
    mg.globalCompositeOperation = "lighter";
    px(ax, ay, "#ff3b3b", pulso);
    px(ax - 1, ay, "#ff3b3b", pulso * 0.3); px(ax + 1, ay, "#ff3b3b", pulso * 0.3);
    px(ax, ay - 1, "#ff3b3b", pulso * 0.3); px(ax, ay + 1, "#ff3b3b", pulso * 0.3);
    mg.globalCompositeOperation = "source-over";
  }

  // um reflexo de luz passando no vidro
  if (!memoria.reflexo && Math.random() < dt / 11) memoria.reflexo = { u: 0 };
  if (memoria.reflexo) {
    const r = memoria.reflexo;
    r.u += dt / 2.6;
    const xb = cel(MEM.vidro.x0) - 30 + r.u * (cel(MEM.vidro.x1 - MEM.vidro.x0) + 60);
    const a = Math.sin(Math.PI * Math.min(r.u, 1));
    mg.fillStyle = "#ffffff";
    for (let y = cel(150); y < cel(MEM.vidro.base); y++) {
      const x = xb + (y - cel(150)) * 0.45;
      mg.globalAlpha = 0.06 * a; mg.fillRect(Math.round(x), y, 6, 1);
      mg.globalAlpha = 0.04 * a; mg.fillRect(Math.round(x) + 9, y, 2, 1);
    }
    if (r.u >= 1) memoria.reflexo = null;
  }
  mg.restore();

  // ------------------------------------------------ a água: brilhos, ondinhas, bolhas
  gerarMem("brilho", 22, dt, () => {
    const [x, y] = pontoNaAgua();
    memoria.brilhos.push({ x: cel(x), y: cel(y), vida: 0, dur: aleatorio(0.5, 1.3) });
  });
  for (const b of memoria.brilhos) {
    b.vida += dt;
    const a = Math.sin(Math.PI * b.vida / b.dur);
    if (a <= 0) continue;
    px(b.x, b.y, "#ffffff", a * 0.95);
    if (a > 0.7) {
      px(b.x - 1, b.y, "#fbcfe8", a * 0.45); px(b.x + 1, b.y, "#fbcfe8", a * 0.45);
      px(b.x, b.y - 1, "#fbcfe8", a * 0.3); px(b.x, b.y + 1, "#fbcfe8", a * 0.3);
    }
  }
  memoria.brilhos = memoria.brilhos.filter((b) => b.vida < b.dur);

  gerarMem("onda", 6, dt, () => {
    const [x, y] = pontoNaAgua();
    memoria.ondas.push({ x: cel(x), y: cel(y), comp: 3 + ((Math.random() * 6) | 0),
                         vx: aleatorio(-1.5, 1.5), vida: 0, dur: aleatorio(1.8, 3.2) });
  });
  mg.fillStyle = "#ffe4f1";
  for (const o of memoria.ondas) {
    o.vida += dt;
    o.x += o.vx * dt;
    mg.globalAlpha = 0.42 * Math.sin(Math.PI * o.vida / o.dur);
    if (mg.globalAlpha > 0) mg.fillRect(Math.round(o.x), Math.round(o.y), o.comp, 1);
  }
  memoria.ondas = memoria.ondas.filter((o) => o.vida < o.dur);

  gerarMem("bolha", 7, dt, () => {
    const x = aleatorio(...MEM.aguaX);
    memoria.bolhas.push({ x: cel(x), y: cel(MEM.aguaTopo(x) + aleatorio(2, 40)), sobe: aleatorio(2, 6),
                          vida: 0, dur: aleatorio(0.8, 1.8) });
  });
  for (const b of memoria.bolhas) {
    b.vida += dt;
    const u = b.vida / b.dur;
    if (u < 0.85) px(b.x, b.y - u * b.sobe, "#ffffff", 0.75);
    else {                                                // ploc!
      px(b.x - 1, b.y - b.sobe - 1, "#ffffff", 0.5); px(b.x + 1, b.y - b.sobe - 1, "#ffffff", 0.5);
      px(b.x - 1, b.y - b.sobe + 1, "#ffffff", 0.35); px(b.x + 1, b.y - b.sobe + 1, "#ffffff", 0.35);
    }
  }
  memoria.bolhas = memoria.bolhas.filter((b) => b.vida < b.dur);

  // ------------------------------------------------ vapor subindo da água quentinha
  gerarMem("vapor", 11, dt, () => {
    const x = Math.random() < 0.6 ? aleatorio(760, 1086) : aleatorio(382, 760);
    memoria.vapor.push({ x, y: MEM.aguaTopo(x) + aleatorio(-6, 40), r: aleatorio(2, 3.5),
                         sobe: aleatorio(22, 40), fase: Math.random() * 6.3, vida: 0, dur: aleatorio(3.5, 6.5) });
  });
  for (const v of memoria.vapor) {
    v.vida += dt;
    v.y -= v.sobe * dt;
    const x = v.x + Math.sin(v.fase + v.vida * 0.9) * 14;
    const u = v.vida / v.dur;
    let a = 0.19 * Math.sin(Math.PI * u);
    if (noRosto(x, v.y)) a *= 0.2;                       // o vapor não esconde os rostos
    if (a <= 0.005) continue;
    const r = v.r + u * 3, cx = cel(x), cy = cel(v.y);
    mg.globalAlpha = a;
    mg.fillStyle = "#fff1f7";
    for (let dy = -Math.floor(r); dy <= r; dy++) {
      const w = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
      mg.fillRect(Math.round(cx - w), Math.round(cy + dy), 2 * w + 1, 1);
    }
  }
  memoria.vapor = memoria.vapor.filter((v) => v.vida < v.dur);

  // ------------------------------------------------ coraçõezinhos subindo entre os dois
  gerarMem("coracao", 0.45, dt, () =>
    memoria.coracoes.push({ x: MEM.entreNos[0] + aleatorio(-4, 4), y: MEM.entreNos[1], vida: 0, dur: 3.8,
                            fase: Math.random() * 6.3 }));
  mg.imageSmoothingEnabled = false;
  for (const h of memoria.coracoes) {
    h.vida += dt;
    const u = h.vida / h.dur;
    const x = cel(h.x + Math.sin(h.fase + h.vida * 2.2) * 6), y = cel(h.y - u * 230);
    mg.globalAlpha = Math.min(1, u * 5, (1 - u) * 2.5) * 0.95;
    mg.drawImage(SPRITES.coracao, Math.round(x - 4), Math.round(y - 4));
  }
  memoria.coracoes = memoria.coracoes.filter((h) => h.vida < h.dur);
  mg.globalAlpha = 1;
}

// ----------------------------------------------------------------------
// A PRIMEIRA VEZ QUE ELA DORMIU NO MEU PEITO (vem antes da banheira)
// Medidas em px da imagem (1215 x 1295); 1 "pixel" da arte = 4 px.
// ----------------------------------------------------------------------
const TEXTO_QUARTO =
  "A primeira vez que você dormiu no meu peito. Tão linda, tão confortável, se sentindo segura… " +
  "foi a melhor sensação da minha vida. Você ficou um pouquinho brava por eu ter tirado a foto, " +
  "mas ela é uma das minhas memórias favoritas.";
const QTO = {
  W: 304, H: 324,
  janela: { x0: 318, y0: 52, x1: 988, y1: 500 },
  ceu: { x0: 322, y0: 64, x1: 985, y1: 232 },
  molduras: [[412, 445], [781, 812]],                    // as colunas da janela (sem estrelas ali)
  predios: [[452, 225, 522, 240], [893, 168, 972, 240], [695, 240, 765, 245]],
  cidade: [[320, 170, 988, 500]],
  excluir: [[120, 360, 448, 680]],                       // a cabeça dele
  agua: { x0: 880, y0: 482, x1: 1180, y1: 528 },
  abajur: [175, 245],
  coracao: [468, 600],
  zzz: [508, 588],
};
const FOTO_QUARTO = new Image(), FOTO_BANHEIRA = new Image();
const quarto = { luzes: [], estrelas: [], brilhos: [], bolhas: [], coracoes: [], zzz: [], poeira: [], cadente: null, acum: {} };

function luzesDaImagem(foto, W, H, retangulos, excluir = []) {   // janelinhas acesas, achadas na foto
  try {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(foto, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    const fora = (x, y) => excluir.some(([a, b, c2, e]) => x * 4 > a && x * 4 < c2 && y * 4 > b && y * 4 < e);
    const achadas = [];
    for (const [x0, y0, x1, y1] of retangulos)
      for (let y = Math.ceil(cel(y0)); y < cel(y1); y++)
        for (let x = Math.ceil(cel(x0)); x < cel(x1); x++) {
          if (fora(x, y)) continue;
          const i = (y * W + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2];
          if (r > 190 && gg > 120 && r + gg > 360 && b < 210) achadas.push({ x, y, cor: `rgb(${r},${gg},${b})` });
        }
    achadas.sort(() => Math.random() - 0.5);
    return achadas.slice(0, 80).map((l) => ({ ...l, estado: 0, t: aleatorio(0.5, 6) }));
  } catch (e) {
    return [];                                            // sem acesso aos pixels: a cidade só não pisca
  }
}
function prepararLuzesQuarto() {
  quarto.luzes = luzesDaImagem(FOTO_QUARTO, QTO.W, QTO.H, QTO.cidade, QTO.excluir);
}
(function criarEstrelasDoQuarto() {
  for (let n = 0, tentativas = 0; n < 22 && tentativas < 600; tentativas++) {
    const x = aleatorio(QTO.ceu.x0, QTO.ceu.x1), y = aleatorio(QTO.ceu.y0, QTO.ceu.y1);
    if (QTO.molduras.some(([a, b]) => x > a && x < b)) continue;
    if (QTO.predios.some(([a, b, c2, e]) => x > a && x < c2 && y > b && y < e)) continue;
    quarto.estrelas.push({ x, y, fase: Math.random() * 6.3, vel: aleatorio(1.2, 3.4), grande: Math.random() < 0.3 });
    n++;
  }
})();
for (let i = 0; i < 12; i++) quarto.poeira.push({ a: Math.random() * 6.3, r: aleatorio(18, 70), vel: aleatorio(0.15, 0.4), fase: Math.random() * 6.3 });

const ZZZ = [["xxxx", "..x.", ".x..", "xxxx"], ["xxxxx", "...x.", "..x..", ".x...", "xxxxx"]];
function desenharZ(x, y, grande, a) {                  // cada "pixel" do z vale 2x2 da arte
  const mapa = ZZZ[grande ? 1 : 0], k = 2;
  mg.globalAlpha = a;
  for (const [dx, dy, cor] of [[-1, 0, "#4c1d95"], [1, 0, "#4c1d95"], [0, -1, "#4c1d95"], [0, 1, "#4c1d95"], [0, 0, "#ede9fe"]]) {
    mg.fillStyle = cor;
    for (let l = 0; l < mapa.length; l++)
      for (let c = 0; c < mapa[l].length; c++)
        if (mapa[l][c] === "x") mg.fillRect(x + c * k + dx, y + l * k + dy, k, k);
  }
  mg.globalAlpha = 1;
}

function gerarQuarto(chave, taxa, dt, criar) {
  quarto.acum[chave] = (quarto.acum[chave] || 0) + taxa * dt * (MOVIMENTO_REDUZIDO ? 0.35 : 1);
  while (quarto.acum[chave] >= 1) { quarto.acum[chave] -= 1; criar(); }
}

function desenharQuarto(dt, t) {
  mg.clearRect(0, 0, QTO.W, QTO.H);
  // lá fora: estrelas, estrela cadente e as janelas da cidade
  mg.save();
  mg.beginPath();
  mg.rect(cel(QTO.janela.x0), cel(QTO.janela.y0), cel(QTO.janela.x1 - QTO.janela.x0), cel(QTO.janela.y1 - QTO.janela.y0));
  mg.clip();
  for (const e of quarto.estrelas) {
    const b = 0.5 + 0.5 * Math.sin(e.fase + t * e.vel);
    if (b < 0.2) continue;
    const x = cel(e.x), y = cel(e.y);
    if (e.grande && b > 0.75) {
      px(x - 1, y, "#fde68a", b * 0.6); px(x + 1, y, "#fde68a", b * 0.6);
      px(x, y - 1, "#fde68a", b * 0.6); px(x, y + 1, "#fde68a", b * 0.6);
    }
    px(x, y, "#fffbeb", b);
  }
  if (!quarto.cadente && Math.random() < dt / 8) quarto.cadente = { x: aleatorio(560, 960), y: aleatorio(70, 150), vida: 0, dur: aleatorio(0.6, 0.9) };
  if (quarto.cadente) {
    const s = quarto.cadente;
    s.vida += dt;
    const u = s.vida / s.dur, a = Math.sin(Math.PI * Math.min(u, 1));
    const hx = cel(s.x) - u * 30, hy = cel(s.y) + u * 13;
    for (let k = 0; k < 9; k++) px(hx + k * 1.6, hy - k * 0.7, k ? "#fbcfe8" : "#ffffff", a * (1 - k / 9));
    if (u >= 1) quarto.cadente = null;
  }
  for (const l of quarto.luzes) {
    l.t -= dt;
    if (l.t <= 0) {
      const r = Math.random();
      l.estado = r < 0.62 ? 0 : r < 0.8 ? 1 : 2;
      l.t = l.estado === 0 ? aleatorio(2, 9) : aleatorio(0.7, 2.6);
    }
    if (l.estado === 1) px(l.x, l.y, "#24142f", 0.82);
    else if (l.estado === 2) {
      mg.globalCompositeOperation = "lighter";
      px(l.x, l.y, l.cor, 0.55);
      px(l.x - 1, l.y, l.cor, 0.14); px(l.x + 1, l.y, l.cor, 0.14);
      px(l.x, l.y - 1, l.cor, 0.14); px(l.x, l.y + 1, l.cor, 0.14);
      mg.globalCompositeOperation = "source-over";
    }
  }
  mg.restore();

  // poeirinha dourada na luz do abajur
  mg.globalCompositeOperation = "lighter";
  for (const p of quarto.poeira) {
    p.a += p.vel * dt;
    const x = cel(QTO.abajur[0] + Math.cos(p.a) * p.r), y = cel(QTO.abajur[1] + Math.sin(p.a * 1.3) * p.r * 0.8);
    px(x, y, "#fde68a", 0.25 + 0.25 * Math.sin(p.fase + t * 2));
  }
  mg.globalCompositeOperation = "source-over";

  // a banheira ao fundo: brilhos e bolhinhas
  gerarQuarto("brilho", 7, dt, () => quarto.brilhos.push({ x: cel(aleatorio(QTO.agua.x0, QTO.agua.x1)), y: cel(aleatorio(QTO.agua.y0, QTO.agua.y1)), vida: 0, dur: aleatorio(0.5, 1.2) }));
  for (const b of quarto.brilhos) {
    b.vida += dt;
    const a = Math.sin(Math.PI * b.vida / b.dur);
    if (a <= 0) continue;
    px(b.x, b.y, "#ffffff", a * 0.9);
    if (a > 0.7) { px(b.x - 1, b.y, "#c7d2fe", a * 0.4); px(b.x + 1, b.y, "#c7d2fe", a * 0.4); }
  }
  quarto.brilhos = quarto.brilhos.filter((b) => b.vida < b.dur);
  gerarQuarto("bolha", 3, dt, () => quarto.bolhas.push({ x: cel(aleatorio(QTO.agua.x0 + 20, QTO.agua.x1 - 20)), y: cel(aleatorio(QTO.agua.y0 + 10, QTO.agua.y1)), sobe: aleatorio(2, 4), vida: 0, dur: aleatorio(0.8, 1.6) }));
  for (const b of quarto.bolhas) {
    b.vida += dt;
    px(b.x, b.y - (b.vida / b.dur) * b.sobe, "#ffffff", 0.7 * (1 - b.vida / b.dur));
  }
  quarto.bolhas = quarto.bolhas.filter((b) => b.vida < b.dur);

  // "z z z" saindo dela, dormindo
  gerarQuarto("zzz", 0.6, dt, () => quarto.zzz.push({ x: QTO.zzz[0], y: QTO.zzz[1], vida: 0, dur: 3.2, grande: Math.random() < 0.5, fase: Math.random() * 6.3 }));
  for (const z of quarto.zzz) {
    z.vida += dt;
    const u = z.vida / z.dur;
    const x = cel(z.x + u * 70 + Math.sin(z.fase + z.vida * 2) * 8), y = cel(z.y - u * 150);
    desenharZ(Math.round(x), Math.round(y), z.grande, Math.min(1, u * 4, (1 - u) * 2.5) * 0.9);
  }
  quarto.zzz = quarto.zzz.filter((z) => z.vida < z.dur);

  // coraçõezinhos subindo
  gerarQuarto("coracao", 0.35, dt, () => quarto.coracoes.push({ x: QTO.coracao[0] + aleatorio(-6, 6), y: QTO.coracao[1], vida: 0, dur: 3.8, fase: Math.random() * 6.3 }));
  mg.imageSmoothingEnabled = false;
  for (const h of quarto.coracoes) {
    h.vida += dt;
    const u = h.vida / h.dur;
    mg.globalAlpha = Math.min(1, u * 5, (1 - u) * 2.5) * 0.95;
    mg.drawImage(SPRITES.coracao, Math.round(cel(h.x + Math.sin(h.fase + h.vida * 2.2) * 6) - 4), Math.round(cel(h.y - u * 210) - 4));
  }
  quarto.coracoes = quarto.coracoes.filter((h) => h.vida < h.dur);
  mg.globalAlpha = 1;
}

// ----------------------------------------------------------------------
// A CAMINHO DO HOTEL, COM A FOTO DA LIBERDADE (a primeira lembrança)
// O fim de tarde entrando pela janela do carro. Medidas em px da imagem na
// escala 1086 x 1448 (o arquivo tem 863 x 1152, a mesma proporção);
// 1 "pixel" da arte = 4 px.
// ----------------------------------------------------------------------
const TEXTO_CARRO =
  "A caminho do hotel, no mesmo dia, depois de passar pela Liberdade. Eu completamente travado em algumas " +
  "situações, mas completamente apaixonado por estar com você. Perdi a foto que a gente tirou, mas você me deu " +
  "a sua… e ela tá até hoje na capinha do meu celular.";
const CAR = {
  W: 272, H: 362,
  foto: [[124, 822], [670, 744], [736, 1120], [128, 1213]],   // a foto instantânea (um pouco torta)
  sol: [-30, -20],                                           // o sol baixo, lá fora, pela janela do canto
  feixes: [[0.4, 0.05, 1], [0.62, 0.085, 0.75], [0.84, 0.04, 1.1], [1.07, 0.07, 0.7]],   // raios: [ângulo, abertura, força]
  mancha: { x: 560, y: 330, w: 380, h: 330 },                // o pedaço de sol andando pelo colo dos dois
  coracao: [425, 975],
};
// sombras de quem passa lá fora: postes, árvores e prédios
const SOMBRAS = {
  poste:  { larg: [3, 5],    dur: [0.5, 0.7], a: 0.34, apaga: 0.5 },
  arvore: { larg: [22, 38],  dur: [1, 1.4],   a: 0.3,  apaga: 0.6 },
  predio: { larg: [80, 140], dur: [1.8, 2.5], a: 0.32, apaga: 0.82 },
};
const INCLINA = 0.55;                                        // as sombras e o brilho passam na diagonal
const REFLEXOS = [[0.3, 2, "#fde68a", 0.16], [0.48, 5, "#fb923c", 0.06], [0.66, 1.5, "#a5f3fc", 0.14],
  [0.95, 9, "#f9a8d4", 0.035], [1.2, 3, "#c4b5fd", 0.08]];  // os reflexos da lente: [onde, raio, cor, força]
const carro = { sombras: [], poeira: [], brilhoFoto: null, coracoes: [], acum: {}, sol: 1, solCss: -1 };
const sombraTela = document.createElement("canvas");      // cada sombra é desenhada inteira aqui e entra de uma vez
sombraTela.width = CAR.W;
sombraTela.height = CAR.H;
const sg = sombraTela.getContext("2d");

function gerarCarro(chave, taxa, dt, criar) {
  carro.acum[chave] = (carro.acum[chave] || 0) + taxa * dt * (MOVIMENTO_REDUZIDO ? 0.35 : 1);
  while (carro.acum[chave] >= 1) { carro.acum[chave] -= 1; criar(); }
}

function discoArte(cx, cy, r, cor, a, g = mg) {           // um círculo "pixelado" (luz desfocada)
  g.globalAlpha = a;
  g.fillStyle = cor;
  for (let dy = -Math.floor(r); dy <= r; dy++) {
    const w = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
    g.fillRect(Math.round(cx - w), Math.round(cy + dy), 2 * w + 1, 1);
  }
}

function novaSombra() {
  const r = Math.random();
  const tipo = r < 0.5 ? "poste" : r < 0.8 || carro.sombras.some((s) => s.tipo === "predio") ? "arvore" : "predio";
  const s = SOMBRAS[tipo], larg = aleatorio(...s.larg), folhas = [];
  if (tipo === "arvore")                                  // a copa: tufos de folhas, com o sol passando entre eles
    for (let y = -12; y < CAR.H + 12; y += aleatorio(6, 12)) {
      folhas.push({ y, p: aleatorio(0, larg), r: aleatorio(4, 10) });
      if (Math.random() < 0.45) folhas.push({ y: y + aleatorio(-4, 4), p: aleatorio(-6, larg + 6), r: aleatorio(2, 5) });
    }
  carro.sombras.push({ tipo, u: 0, larg, dur: aleatorio(...s.dur), a: s.a, apaga: s.apaga, folhas });
}

function desenharSombra(s) {                              // em sg, opaca; entra na cena com a força da sombra
  sg.clearRect(0, 0, CAR.W, CAR.H);
  if (s.folhas.length) {
    for (const f of s.folhas) discoArte(s.x - f.y * INCLINA + f.p, f.y, f.r + 1, "#120818", 0.5, sg);
    for (const f of s.folhas) discoArte(s.x - f.y * INCLINA + f.p, f.y, f.r, "#120818", 1, sg);
  } else {
    sg.fillStyle = "#120818";
    for (let y = 0; y < CAR.H; y++) {
      const x = Math.round(s.x - y * INCLINA), w = Math.round(s.larg);
      if (x > CAR.W || x + w < 0) continue;
      sg.globalAlpha = 0.5; sg.fillRect(x - 1, y, 1, 1); sg.fillRect(x + w, y, 1, 1);   // a meia-sombra
      sg.globalAlpha = 1; sg.fillRect(x, y, w, 1);
    }
  }
  sg.globalAlpha = 1;
  mg.globalAlpha = s.a;
  mg.drawImage(sombraTela, 0, 0);
}

function desenharCarro(dt, t) {
  mg.clearRect(0, 0, CAR.W, CAR.H);
  const sx = cel(CAR.sol[0]), sy = cel(CAR.sol[1]);

  // quanto sol entra agora: cai quando uma sombra passa pela janela do canto
  if (Math.random() < dt * 0.5 * (MOVIMENTO_REDUZIDO ? 0.35 : 1)) novaSombra();
  let alvo = 1;
  for (const s of carro.sombras) {
    s.u += dt / s.dur;
    s.x = -s.larg - 14 + s.u * (CAR.W + CAR.H * INCLINA + s.larg + 28);   // borda esquerda, na linha 0
    const xs = s.x - 10 * INCLINA;
    const cobre = Math.max(0, Math.min(xs + s.larg, 18) - Math.max(xs, 0)) / Math.min(18, s.larg);
    alvo = Math.min(alvo, 1 - cobre * s.apaga);
  }
  carro.sombras = carro.sombras.filter((s) => s.u < 1);
  carro.sol += (alvo - carro.sol) * Math.min(1, dt * 9);
  const sol = carro.sol * (0.9 + 0.1 * Math.sin(t * 0.37) * Math.sin(t * 1.13 + 1));

  mg.globalCompositeOperation = "lighter";
  // os raios de sol entrando pela janela, tremendo com o carro
  mg.fillStyle = "#fdba74";
  CAR.feixes.forEach(([ang, abre, forca], i) => {
    const osc = 0.65 + 0.35 * Math.sin(t * (0.7 + i * 0.23) + i * 1.9);
    const meio = ang + Math.sin(t * 0.21 + i) * 0.015;
    const c1 = 1 / Math.tan(meio - abre / 2), c2 = 1 / Math.tan(meio + abre / 2);
    for (let y = 0; y < CAR.H; y++) {
      const dy = y - sy, xa = sx + dy * c2;
      const a = 0.085 * forca * osc * sol * (1 - dy / Math.sin(meio) / 330);
      if (xa > CAR.W || a <= 0.004) break;
      mg.globalAlpha = a;
      mg.fillRect(Math.round(xa), y, Math.max(1, Math.round(dy * (c1 - c2))), 1);
    }
  });

  // o pedaço de sol no colo, indo e voltando com as curvas
  const m = CAR.mancha;
  const mx = cel(m.x + Math.sin(t * 0.17) * 70 + Math.sin(t * 0.41 + 1) * 25), my = cel(m.y + Math.sin(t * 0.23 + 2) * 20);
  const mw = cel(m.w), mh = cel(m.h);
  mg.fillStyle = "#ffc58a";
  for (let k = 0; k < mh; k++) {
    const y = Math.round(my + k), v = k / mh;
    if (y < 0 || y >= CAR.H) continue;
    const borda = Math.min(1, v * 5, (1 - v) * 5) * sol;
    const xl = Math.round(mx - k * INCLINA);
    mg.globalAlpha = 0.06 * borda; mg.fillRect(xl, y, Math.round(mw), 1);
    mg.globalAlpha = 0.04 * borda; mg.fillRect(xl + Math.round(mw * 0.2), y, Math.round(mw * 0.6), 1);
    mg.globalAlpha = 0.03 * borda; mg.fillRect(xl - 3, y, 3, 1); mg.fillRect(xl + Math.round(mw), y, 3, 1);
  }

  // poeirinha dourada flutuando no sol (brilha mais dentro dos raios)
  if (!carro.poeira.length)
    for (let k = 0; k < 70; k++)
      carro.poeira.push({ x: aleatorio(0, 200), y: aleatorio(0, 230), vx: aleatorio(-1.5, 2.5), vy: aleatorio(-1, 2),
        fase: aleatorio(0, 6.3), vel: aleatorio(1.5, 4), grande: Math.random() < 0.15 });
  for (const p of carro.poeira) {
    p.x += (p.vx + Math.sin(t * 0.6 + p.fase) * 2) * dt;
    p.y += (p.vy + Math.cos(t * 0.45 + p.fase * 1.3) * 1.5) * dt;
    if (p.x < -2) p.x += 204; else if (p.x > 202) p.x -= 204;
    if (p.y < -2) p.y += 234; else if (p.y > 232) p.y -= 234;
    const ang = Math.atan2(p.y - sy, p.x - sx), dist = Math.hypot(p.x - sx, p.y - sy);
    let luz = 0;
    for (const [a0, abre, forca] of CAR.feixes) luz = Math.max(luz, forca * Math.max(0, 1 - Math.abs(ang - a0) / (abre / 2 + 0.04)));
    const a = (0.12 + 0.88 * Math.min(1, luz)) * Math.max(0, 1 - dist / 240) * sol * (0.45 + 0.55 * Math.sin(p.fase + t * p.vel) ** 2);
    if (a < 0.03) continue;
    px(p.x, p.y, "#fff1d6", a * 0.85);
    if (p.grande && a > 0.35) { px(p.x - 1, p.y, "#fdba74", a * 0.3); px(p.x + 1, p.y, "#fdba74", a * 0.3); }
  }

  // as sombras de quem passa lá fora atravessando o carro
  mg.globalCompositeOperation = "source-over";
  for (const s of carro.sombras) desenharSombra(s);

  // os reflexos da lente, na linha do sol
  mg.globalCompositeOperation = "lighter";
  const lx = CAR.W * 0.56 - sx, ly = CAR.H * 0.5 - sy, deriva = Math.sin(t * 0.3) * 0.02;
  for (const [k, r, cor, a] of REFLEXOS) discoArte(sx + lx * (k + deriva), sy + ly * (k + deriva), r, cor, a * sol * sol);
  mg.globalCompositeOperation = "source-over";

  // um brilho passando pela foto instantânea
  if (!carro.brilhoFoto && Math.random() < dt / 4.5) carro.brilhoFoto = { u: 0 };
  if (carro.brilhoFoto) {
    const s = carro.brilhoFoto;
    s.u += dt / 1.4;
    mg.save();
    mg.beginPath();
    CAR.foto.forEach(([x, y], i) => (i ? mg.lineTo(cel(x), cel(y)) : mg.moveTo(cel(x), cel(y))));
    mg.closePath();
    mg.clip();
    const a = Math.sin(Math.PI * Math.min(s.u, 1)) * (0.6 + 0.4 * sol);
    const y0 = cel(735), xb = cel(60) + s.u * cel(1080);
    mg.fillStyle = "#ffffff";
    for (let y = Math.floor(y0); y < cel(1225); y++) {
      const x = xb - (y - y0) * 0.6;
      mg.globalAlpha = 0.28 * a; mg.fillRect(Math.round(x), y, 5, 1);
      mg.globalAlpha = 0.16 * a; mg.fillRect(Math.round(x) + 8, y, 2, 1);
    }
    mg.restore();
    if (s.u >= 1) carro.brilhoFoto = null;
  }

  // coraçõezinhos saindo da foto
  gerarCarro("coracao", 0.4, dt, () => carro.coracoes.push({ x: CAR.coracao[0] + aleatorio(-120, 120), y: CAR.coracao[1], vida: 0, dur: 3.6, fase: Math.random() * 6.3 }));
  mg.imageSmoothingEnabled = false;
  for (const h of carro.coracoes) {
    h.vida += dt;
    const u = h.vida / h.dur;
    mg.globalAlpha = Math.min(1, u * 5, (1 - u) * 2.5) * 0.95;
    mg.drawImage(SPRITES.coracao, Math.round(cel(h.x + Math.sin(h.fase + h.vida * 2.2) * 8) - 4), Math.round(cel(h.y - u * 260) - 4));
  }
  carro.coracoes = carro.coracoes.filter((h) => h.vida < h.dur);
  mg.globalAlpha = 1;

  // o brilho do sol na janela (a luz por cima da cena) acompanha
  const brilho = Math.round((0.3 + 0.7 * sol) * 50) / 50;
  if (brilho !== carro.solCss) memoria.luz.style.setProperty("--sol", (carro.solCss = brilho));
}

function quadroMemoria(agora) {
  if (!memoria.ativo) return;
  const dt = Math.min(0.05, (agora - memoria.ultimo) / 1000);
  memoria.ultimo = agora;
  memoria.t += dt;
  DESENHAR_CENA[memoria.cena](dt, memoria.t);
  requestAnimationFrame(quadroMemoria);
}

// as lembranças do capítulo 6, nesta ordem
const DESENHAR_CENA = { carro: (dt, t) => desenharCarro(dt, t), quarto: (dt, t) => desenharQuarto(dt, t), banheira: (dt, t) => desenharMemoria(dt, t) };
const MEMORIAS = [
  { cena: "carro", foto: "img/liberdade.jpg", w: 1086, h: 1448, titulo: "A foto da Liberdade", texto: TEXTO_CARRO, carimbo: "26.09.2026",
    alt: "No carro a caminho do hotel, com o sol do fim de tarde entrando pela janela: a mão do Kami no colo da Tsunade e ela segurando a foto instantânea dos dois na Liberdade, em pixel art" },
  { cena: "quarto", foto: "img/quarto.jpg", w: 1215, h: 1295, titulo: "No meu peito", texto: TEXTO_QUARTO, carimbo: "",
    alt: "Tsunade dormindo no peito do Kami, num quarto com a cidade acesa na janela, em pixel art" },
  { cena: "banheira", foto: "img/banheira.jpg", w: 1086, h: 1448, titulo: ESTRELAS[5][0], texto: ESTRELAS[5][1], carimbo: "26.09.2026",
    ceu: true, alt: "Kami e Tsunade conversando na banheira, com a cidade acesa na janela, em pixel art" },
];

function prepararCena(m, i) {
  const ov = memoria.el, card = ov.querySelector(".memoria-card");
  memoria.cena = m.cena;
  ov.classList.toggle("quarto", m.cena === "quarto");
  ov.classList.toggle("carro", m.cena === "carro");
  memoria.c.width = Math.ceil(m.w / MEM.Q);
  memoria.c.height = Math.ceil(m.h / MEM.Q);
  ov.querySelector(".memoria-palco").style.setProperty("--ar", (m.w / m.h).toFixed(4));
  ov.querySelector(".memoria-fundo").style.backgroundImage = `url(${m.foto})`;
  memoria.img.src = m.foto;
  memoria.img.alt = m.alt;
  const carimbo = ov.querySelector(".memoria-carimbo");
  carimbo.textContent = m.carimbo;
  carimbo.hidden = !m.carimbo;
  card.querySelector(".memoria-cap").textContent = `capítulo 6 de 6 · lembrança ${i + 1} de ${MEMORIAS.length}`;
  card.querySelector("#memoria-titulo").textContent = m.titulo;
  card.querySelector(".digitado").textContent = "";
  card.querySelector(".fechar").textContent = i < MEMORIAS.length - 1 ? "toque para a próxima lembrança" : "toque para voltar";
  card.querySelector(".ceu-abrir").hidden = !m.ceu;
  card.classList.remove("terminou");
  for (let k = 0; k < 90; k++) DESENHAR_CENA[m.cena](1 / 15, (memoria.t += 1 / 15));   // já começa vivo
}

async function abrirMemoria() {
  const ov = memoria.el, card = ov.querySelector(".memoria-card");
  clarao("#fff1f2", 0.55, 0.9);                          // flashback
  await espera(220);
  for (let i = 0; i < MEMORIAS.length; i++) {
    prepararCena(MEMORIAS[i], i);
    ov.classList.remove("saindo", "revelando");
    void ov.offsetWidth;
    ov.classList.add("revelando");
    if (i === 0) {
      mostrar(ov);
      if (!memoria.ativo) {
        memoria.ativo = true;
        memoria.ultimo = performance.now();
        requestAnimationFrame(quadroMemoria);
      }
      await espera(900);
      memoria.cobre = true;
      await espera(500);
    } else {
      await espera(1100);
    }
    mostrar(card);
    await espera(250);
    const escrita = digitar(card.querySelector(".digitado"), MEMORIAS[i].texto, 30);
    escrita.promessa.then(() => card.classList.add("terminou"));
    for (;;) {
      await esperarClique(ov);
      if (!escrita.completo) { escrita.completar(); continue; }
      break;
    }
    if (i < MEMORIAS.length - 1) await esconder(card);    // a próxima lembrança
  }
  memoria.cobre = false;
  ov.classList.add("saindo");
  await espera(700);
  ov.hidden = true;
  ov.classList.remove("saindo", "revelando");
  card.hidden = true;
  memoria.ativo = false;
}

// ======================================================================
// SONS: o efeito do LINK START, a trilha de fundo (Moon Bright e Come
// Closer, de Andrew Jeremy, uma depois da outra) e o botão de Quero Paz
// (Filipe Ret). A trilha só toca quando nenhum outro som está tocando.
// O navegador só libera som depois de um toque: o COMEÇAR.
// ======================================================================
// No link da Cloudflare os áudios vêm da cópia do GitHub Pages: a Cloudflare
// não entrega "pedaços" do arquivo, e o Safari do iPhone exige isso para tocar.
const AUDIO = location.hostname.endsWith(".pages.dev") ? "https://kamic137.github.io/Projeto-J-/audio/" : "audio/";
const TRILHA_FUNDO = [AUDIO + "moon-bright.mp3", AUDIO + "come-closer.mp3"];
const VOLUME = { efeito: 1, trilha: 0.8, musica: 0.7 };
// as nossas músicas: tocam no próprio site, uma de cada vez (a trilha de fundo pausa)
const MUSICAS = {
  infinity: ["Infinity", "Jaymes Young", "infinity.mp3"],
  sweater: ["Sweater Weather", "The Neighbourhood", "sweater-weather.mp3"],
  church: ["Church", "Chase Atlantic", "church.mp3"],
  queroPaz: ["Quero Paz", "Filipe Ret", "quero-paz.mp3"],
};
const radio = $("#radio");
const som = {
  efeito: new Audio(AUDIO + "link-start.mp3"),
  musica: new Audio(),
  atual: null,
  trilha: new Audio(),
  faixa: 0, mudo: false, comecou: false,
};
som.efeito.preload = "auto";
som.musica.preload = "none";
som.trilha.preload = "none";

function volumeSuave(a, alvo, ms, depois) {             // (no iPhone o volume é fixo: só pausa/toca)
  clearInterval(a.fade);
  const de = a.volume, inicio = performance.now();
  a.fade = setInterval(() => {
    const u = Math.min(1, (performance.now() - inicio) / ms);
    a.volume = de + (alvo - de) * u;
    if (u >= 1) { clearInterval(a.fade); if (depois) depois(); }
  }, 30);
}

const nenhumOutroSom = () => som.efeito.paused && som.musica.paused;

function tocarTrilha() {
  if (som.mudo || !som.comecou || !nenhumOutroSom()) return;
  const t = som.trilha;
  if (!t.getAttribute("src")) t.src = TRILHA_FUNDO[som.faixa];
  if (t.paused || t.muted) {
    t.volume = 0;
    t.muted = false;
    if (t.paused) t.play().catch(() => {});
  }
  volumeSuave(t, VOLUME.trilha, 2500);
}

function pausarTrilha(ms = 700) {
  const t = som.trilha;
  if (!t.paused) volumeSuave(t, 0, ms, () => t.pause());
}

// espera o efeito do LINK START chegar em `seg` (ou um tempo fixo, se ele não tocar)
function ateOSom(seg, alternativa) {
  const a = som.efeito;
  if (a.paused || a.error) return espera(alternativa);
  return new Promise((r) => {
    const ver = () => (a.paused || a.currentTime >= seg ? r() : setTimeout(ver, 20));
    ver();
  });
}

function comecarSons() {                                 // dentro do toque no COMEÇAR
  if (som.comecou) return;
  som.comecou = true;
  mostrar(radio);
  som.efeito.volume = VOLUME.efeito;
  som.efeito.play().catch(tocarTrilha);
  const t = som.trilha;                                  // libera a trilha para tocar sozinha depois
  t.src = TRILHA_FUNDO[som.faixa];
  t.muted = true;
  t.play().then(() => { if (t.muted) { t.pause(); t.currentTime = 0; t.muted = false; } }).catch(() => { t.muted = false; });
}

som.efeito.addEventListener("ended", tocarTrilha);
som.efeito.addEventListener("error", tocarTrilha);
som.trilha.addEventListener("ended", () => {             // uma faixa depois da outra
  som.faixa = (som.faixa + 1) % TRILHA_FUNDO.length;
  som.trilha.src = TRILHA_FUNDO[som.faixa];
  if (!som.mudo && nenhumOutroSom()) som.trilha.play().catch(() => {});
});

const botaoQueroPaz = radio.querySelector(".radio-botao");
const botaoSom = radio.querySelector(".radio-som");
function atualizarMusicas() {                            // o botão do canto e a lista da trilha
  const tocando = som.musica.paused ? null : som.atual;
  radio.classList.toggle("tocando", tocando === "queroPaz");
  botaoQueroPaz.setAttribute("aria-label", tocando === "queroPaz" ? "Pausar Quero Paz" : "Tocar Quero Paz, de Filipe Ret");
  document.querySelectorAll(".faixa").forEach((b) => {
    const esta = b.dataset.musica === tocando, [titulo, artista] = MUSICAS[b.dataset.musica];
    b.classList.toggle("tocando", esta);
    b.setAttribute("aria-label", `${esta ? "Pausar" : "Tocar"} ${titulo}, de ${artista}`);
  });
}
function musicaParou() {
  atualizarMusicas();
  setTimeout(tocarTrilha, 250);                          // a trilha de fundo volta
}
som.musica.addEventListener("playing", atualizarMusicas);
som.musica.addEventListener("pause", musicaParou);
som.musica.addEventListener("ended", () => {
  if (som.atual === "queroPaz") desbloquear("queropaz");
  musicaParou();
});
function alternarMusica(id) {                            // sempre dentro de um toque
  const m = som.musica;
  if (som.atual === id && !m.paused) { m.pause(); return; }
  if (som.mudo) mudarSom(false);
  if (som.atual !== id) { som.atual = id; m.src = AUDIO + MUSICAS[id][2]; }
  pausarTrilha(500);
  m.volume = VOLUME.musica;
  m.play().catch(musicaParou);
}
$(".trilha-lista").innerHTML = ["infinity", "sweater", "church", "queroPaz"].map((id) =>
  `<button class="faixa" data-musica="${id}"><span class="faixa-icone" aria-hidden="true"><b>▶</b>` +
  `<span class="faixa-eq"><i></i><i></i><i></i></span></span>` +
  `<span class="faixa-nome">${MUSICAS[id][0]}<small>${MUSICAS[id][1]}</small></span></button>`).join("");
document.querySelectorAll(".faixa").forEach((b) =>
  b.addEventListener("click", () => { b.blur(); alternarMusica(b.dataset.musica); }));
atualizarMusicas();

function mudarSom(mudo) {
  som.mudo = mudo;
  radio.classList.toggle("mudo", mudo);
  botaoSom.setAttribute("aria-pressed", String(mudo));
  botaoSom.setAttribute("aria-label", mudo ? "Ligar o som" : "Desligar o som");
  som.efeito.muted = mudo;
  if (mudo) { som.musica.pause(); pausarTrilha(400); }
}

botaoQueroPaz.addEventListener("click", (e) => {
  e.currentTarget.blur();                                // ESPAÇO continua sendo da história
  alternarMusica("queroPaz");
});
botaoSom.addEventListener("click", (e) => {
  e.currentTarget.blur();
  mudarSom(!som.mudo);
  if (!som.mudo) tocarTrilha();
});
$("#comecar").addEventListener("click", comecarSons, { once: true });
$(".link-memoria").addEventListener("click", () => { if (memoria.el.hidden) abrirMemoria(); });

// ======================================================================
// NATAL: neve em pixel art caindo na rodoviária
// ======================================================================
fx.neve = { ativo: false, flocos: [] };
function desenharNeve(dt) {
  if (!fx.neve.ativo) return;
  const W = tela.width, H = tela.height, f = fx.neve.flocos;
  while (f.length < Math.min(150, (W * H) / 240))
    f.push({ x: Math.random() * W, y: -Math.random() * H, vy: 5 + Math.random() * 7, fase: Math.random() * 6.3, grande: Math.random() < 0.25 });
  for (const s of f) {
    s.y += s.vy * dt;
    if (s.y > H + 2) { s.y = -2; s.x = Math.random() * W; }
    const x = s.x + Math.sin(s.fase + s.y * 0.08) * 2;
    ctx.globalAlpha = 0.9 * (1 - 0.7 * dentroDoCasal(x, s.y));
    ponto(ctx, x, s.y, "#ffffff");
    if (s.grande) { ponto(ctx, x + 1, s.y, "#e0f2fe"); ponto(ctx, x, s.y + 1, "#e0f2fe"); }
  }
  ctx.globalAlpha = 1;
}

// ======================================================================
// A HORA REAL: de noite a cena escurece e o céu enche de estrelas
// ======================================================================
const HORA = (() => {
  const p = new URLSearchParams(location.search).get("hora");     // só para testar: ?hora=22
  return /^\d{1,2}$/.test(p || "") ? Number(p) : new Date().getHours();
})();
const PERIODO = document.documentElement.getAttribute("data-periodo") || "tarde";   // a imagem da cena (index.html)
document.body.classList.add(PERIODO);
if (PERIODO === "dia") {                                 // céu azul: sem estrelas piscando
  fx.ceu.length = 0;
  AVISOS.splice(1, 0, "BOM DIA, MY DARLING ☀ O SOL DE HOJE É TODO SEU");
} else if (PERIODO === "tarde") {
  AVISOS.splice(1, 0, "BOA TARDE, MY DARLING ♥ O PÔR DO SOL MAIS BONITO É DO SEU LADO");
} else {
  const k = CENA.ceu;
  for (let i = 0, tentativas = 0; i < 45 && tentativas < 900; tentativas++) {
    const x = k.x0 + Math.random() * (k.x1 - k.x0), y = Math.random() * 380;
    if (x < 680 && y < 380 && Math.random() < 0.85) continue;       // quase nada na copa da cerejeira
    fx.ceu.push({ x, y, fase: Math.random() * 6.28, vel: 1 + Math.random() * 2.4, grande: Math.random() < 0.2 });
    i++;
  }
  AVISOS.splice(1, 0, "BOA NOITE, MY DARLING ♥ A LUA TÁ LINDA, MAS NÃO TANTO QUANTO VOCÊ");
  if (HORA < 5) setTimeout(() => desbloquear("coruja"), 3000);
}

// ======================================================================
// CARINHO: tocar na gata (Tsunade) ou na raposa (Kami) do cartão final
// ======================================================================
let carinhos = 0;
document.querySelectorAll(".bichinho").forEach((b) => b.addEventListener("click", () => {
  b.classList.remove("carinho");
  void b.offsetWidth;
  b.classList.add("carinho");
  const [x, y] = centro(b);
  explodir(x, y, 12);
  fraseNoToque(x, y - 34, b.classList.contains("tsunade") ? "miau ♥" : "kon kon ♥");
  if (++carinhos >= 3) desbloquear("carinho");
}));
document.querySelectorAll(".bichinho").forEach((b) => b.addEventListener("animationend", (e) => {
  if (e.animationName === "carinhoPulo") b.classList.remove("carinho");
}));

// ======================================================================
// CARTAS "ABRA QUANDO…" (rascunho feito com as suas palavras: edite à vontade)
// ======================================================================
const CARTAS = [
  ["estiver com saudade",
   "Fecha o olho e lembra da Tietê: a gente perdido, rindo, e eu pensando \"finalmente\". A saudade é só o fio vermelho esticando. Ele nunca arrebenta, e eu tô sempre na outra ponta. Coloca Infinity pra tocar e lembra: cada dia que passa é um dia a menos pra eu te ver de novo."],
  ["estiver triste",
   "Ei, minha gatinha. Se hoje tá pesado, divide comigo: party de dois é isso, um segura o HP do outro. Você não precisa ser forte o tempo todo. Como o Subaru pela Emilia, eu daria a minha vida, quantas vezes fosse preciso, pra te dar o melhor futuro possível. E ele começa hoje, comigo aqui do seu lado."],
  ["não conseguir dormir",
   "Lembra da banheira, da cidade acesa lá fora e da gente conversando como se o tempo tivesse parado? Era lua cheia naquela noite. Imagina que eu tô aí, conversando baixinho com você. Respira fundo… Dorme bem, my Darling."],
  ["a gente brigar",
   "Se a gente brigou, lê isso antes de qualquer coisa: eu te escolhi em 2020, te escolhi em todos os altos e baixos, e te escolho de novo hoje. Nenhuma briga é maior que isso. Vem cá, vamos resolver juntos?"],
  ["duvidar do quanto eu te amo",
   "Uma foto sua bastou pra eu saber, lá em 2020. Depois de tudo, eu ainda te procuraria em qualquer rodoviária, em qualquer vida. O que eu sinto por você não cabe em nenhuma medida deste mundo."],
  ["quiser sorrir",
   "Lembra que a gente se perdeu na maior rodoviária da América Latina e mesmo assim foi um dos melhores dias da minha vida? Pois é: com você, até se perder é incrível. Agora sorri, que esse sorriso é o meu pôr do sol favorito."],
];
const CHAVE_CARTAS = "galaxia-darling:cartas";
let cartasAbertas = [];
try { cartasAbertas = JSON.parse(localStorage.getItem(CHAVE_CARTAS) || "[]"); } catch (e) { cartasAbertas = []; }

function montarCartas() {
  const p = $("#cartas"), lista = p.querySelector(".cartas-lista");
  p.querySelector(".carta-aberta").hidden = true;
  lista.hidden = false;
  lista.innerHTML = CARTAS.map(([quando], i) => {
    const aberta = cartasAbertas.includes(i);
    return `<button class="carta-envelope${aberta ? " aberta" : ""}" data-i="${i}"><span class="env" aria-hidden="true">✉</span>` +
           `<span class="quando">${quando}</span><small>${aberta ? "aberta ♥" : "lacrada"}</small></button>`;
  }).join("");
  lista.querySelectorAll(".carta-envelope").forEach((b) => b.addEventListener("click", () => abrirCartaQuando(Number(b.dataset.i))));
  p.scrollTop = 0;
}
function abrirCartaQuando(i) {
  const p = $("#cartas"), aberta = p.querySelector(".carta-aberta");
  p.querySelector(".cartas-lista").hidden = true;
  aberta.querySelector(".carta-quando").textContent = `Abra quando ${CARTAS[i][0]}`;
  aberta.querySelector(".carta-corpo").textContent = CARTAS[i][1];
  mostrar(aberta);
  aberta.classList.remove("nova");
  void aberta.offsetWidth;
  aberta.classList.add("nova");
  p.scrollTop = 0;
  if (!cartasAbertas.includes(i)) {
    cartasAbertas.push(i);
    try { localStorage.setItem(CHAVE_CARTAS, JSON.stringify(cartasAbertas)); } catch (e) { /* ignora */ }
  }
  desbloquear("cartas");
}
$(".carta-voltar").addEventListener("click", (e) => { e.currentTarget.blur(); montarCartas(); });

// ======================================================================
// O CÉU DAQUELA NOITE: as estrelas sobre São Paulo em 26/09/2026, 22h.
// Posições calculadas de verdade (hora sideral local + coordenadas J2000).
// ======================================================================
const CEU_NOITE = { quando: Date.UTC(2026, 8, 27, 1, 0), lat: -23.55, lon: -46.63 };   // 22h de Brasília
// id: [AR em horas, Dec em graus, magnitude, nome mostrado]
const ESTRELAS_CEU = {
  sirius: [6.7525, -16.716, -1.46], canopus: [6.3992, -52.696, -0.74, "Canopus"], rigilkent: [14.66, -60.834, -0.27, "α Centauri"],
  arcturus: [14.2611, 19.182, -0.05], vega: [18.6156, 38.784, 0.03, "Vega"], capella: [5.2781, 46.0, 0.08], rigel: [5.2422, -8.202, 0.13],
  procyon: [7.655, 5.225, 0.34], achernar: [1.6286, -57.237, 0.46, "Achernar"], betelgeuse: [5.9194, 7.407, 0.5], hadar: [14.0636, -60.373, 0.61],
  altair: [19.8464, 8.868, 0.76, "Altair"], acrux: [12.4433, -63.099, 0.77], aldebaran: [4.5986, 16.509, 0.85], antares: [16.49, -26.432, 0.96, "Antares"],
  spica: [13.42, -11.161, 0.97], fomalhaut: [22.9608, -29.622, 1.16, "Fomalhaut"], deneb: [20.6906, 45.28, 1.25, "Deneb"], mimosa: [12.7953, -59.689, 1.25],
  shaula: [17.56, -37.104, 1.63], alnair: [22.1372, -46.961, 1.74], sargas: [17.6219, -42.998, 1.86], kausaustralis: [18.4028, -34.385, 1.85],
  atria: [16.8111, -69.028, 1.91], peacock: [20.4275, -56.735, 1.94], nunki: [18.9211, -26.297, 2.05], menkent: [14.1114, -36.37, 2.06],
  alpheratz: [0.1397, 29.091, 2.06], diphda: [0.7264, -17.987, 2.04], rasalhague: [17.5822, 12.56, 2.07], tiaki: [22.7111, -46.885, 2.07],
  muhlifain: [12.6919, -48.96, 2.2], gacrux: [12.5194, -57.113, 1.63], deltacru: [12.2525, -58.749, 2.79], sadr: [20.3706, 40.257, 2.23],
  dschubba: [16.0056, -22.622, 2.32], larawag: [16.8361, -34.293, 2.29], enif: [21.7364, 9.875, 2.39], ankaa: [0.4381, -42.306, 2.4],
  sabik: [17.1731, -15.725, 2.43], scheat: [23.0628, 28.083, 2.42], markab: [23.0794, 15.205, 2.48], algenib: [0.2206, 15.184, 2.83],
  acrab: [16.0906, -19.806, 2.62], kausmedia: [18.3497, -29.828, 2.7], kausborealis: [18.4661, -25.422, 2.81], ascella: [19.0436, -29.88, 2.6],
  alnasl: [18.0967, -30.424, 2.99], phisgr: [18.7608, -26.991, 3.17], tausgr: [19.1156, -27.67, 3.32], lesath: [17.5128, -37.296, 2.7],
  kappasco: [17.7081, -39.03, 2.39], iotasco: [17.7931, -40.127, 3.0], musco: [16.8644, -38.048, 3.0], zetasco: [16.9097, -42.361, 3.6],
  etasco: [17.2025, -43.239, 3.3], tausco: [16.5981, -28.216, 2.8], sigmasco: [16.3531, -25.593, 2.9], pisco: [15.9808, -26.114, 2.9],
  tarazed: [19.7708, 10.613, 2.7], alshain: [19.9219, 6.407, 3.7], albireo: [19.5119, 27.96, 3.1], gienahcyg: [20.7703, 33.97, 2.5],
  deltacyg: [19.7494, 45.131, 2.9], alderamin: [21.3097, 62.586, 2.5], sadalmelik: [22.0964, -0.32, 2.95], sadalsuud: [21.5261, -5.571, 2.9],
  denebalgedi: [21.7839, -16.127, 2.85], alphatuc: [22.3083, -60.26, 2.8], betahyi: [0.4292, -77.254, 2.8], hamal: [2.1194, 23.462, 2.0],
  menkar: [3.0381, 4.09, 2.5], mirach: [1.1622, 35.621, 2.05], almach: [2.065, 42.33, 2.26], schedar: [0.675, 56.537, 2.24],
  caph: [0.1531, 59.15, 2.27], alphecca: [15.5781, 26.715, 2.23], izar: [14.7497, 27.074, 2.37], avior: [8.3753, -59.509, 1.86],
  miaplacidus: [9.22, -69.717, 1.69], alsephina: [8.745, -54.708, 1.93], suhail: [9.1333, -43.433, 2.21], aspidiske: [9.2847, -59.275, 2.21],
  naos: [8.0597, -40.003, 2.25], wezen: [7.1397, -26.393, 1.83], adhara: [6.9772, -28.972, 1.5], mirzam: [6.3783, -17.956, 1.98],
};
const LARANJAS = new Set(["antares", "aldebaran", "betelgeuse", "arcturus", "menkar", "mirach", "schedar", "sabik", "tarazed", "gacrux"]);
const CONSTELACOES_CEU = [
  ["Cruzeiro do Sul", [["acrux", "gacrux"], ["mimosa", "deltacru"]]],
  ["Escorpião", [["acrab", "dschubba"], ["dschubba", "pisco"], ["dschubba", "sigmasco"], ["sigmasco", "antares"], ["antares", "tausco"],
                 ["tausco", "larawag"], ["larawag", "musco"], ["musco", "zetasco"], ["zetasco", "etasco"], ["etasco", "sargas"],
                 ["sargas", "iotasco"], ["iotasco", "kappasco"], ["kappasco", "shaula"], ["shaula", "lesath"]]],
  ["Sagitário", [["alnasl", "kausmedia"], ["kausmedia", "kausaustralis"], ["kausaustralis", "alnasl"], ["kausmedia", "kausborealis"],
                 ["kausborealis", "phisgr"], ["phisgr", "kausmedia"], ["phisgr", "nunki"], ["nunki", "tausgr"], ["tausgr", "ascella"],
                 ["ascella", "phisgr"], ["ascella", "kausaustralis"]]],
  ["Pégaso", [["markab", "scheat"], ["scheat", "alpheratz"], ["alpheratz", "algenib"], ["algenib", "markab"]]],
  ["Cisne", [["deneb", "sadr"], ["sadr", "albireo"], ["gienahcyg", "sadr"], ["sadr", "deltacyg"]]],
  ["Águia", [["tarazed", "altair"], ["altair", "alshain"]]],
  ["Grou", [["alnair", "tiaki"]]],
  ["", [["rigilkent", "hadar"]]],                                  // os ponteiros do Cruzeiro (α e β Centauri)
  ["Triângulo de verão", [["vega", "altair"], ["altair", "deneb"], ["deneb", "vega"]], true],
];

const rad = (g) => (g * Math.PI) / 180, grau = (r) => (r * 180) / Math.PI;
function ceuHoraSideral() {
  const jd = CEU_NOITE.quando / 864e5 + 2440587.5, d = jd - 2451545;
  return { d, lst: (((280.46061837 + 360.98564736629 * d + CEU_NOITE.lon) % 360) + 360) % 360 };
}
function altAz(raGraus, dec, lst) {
  const H = rad(lst - raGraus), phi = rad(CEU_NOITE.lat), de = rad(dec);
  const alt = Math.asin(Math.sin(phi) * Math.sin(de) + Math.cos(phi) * Math.cos(de) * Math.cos(H));
  const az = Math.atan2(-Math.cos(de) * Math.sin(H), Math.sin(de) * Math.cos(phi) - Math.cos(de) * Math.sin(phi) * Math.cos(H));
  return [grau(alt), (grau(az) + 360) % 360];
}
function luaDaquelaNoite(d) {                                     // posição e fase da Lua (precisão de ~1°)
  const L = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d;
  const lam = rad(L + 6.289 * Math.sin(rad(M))), bet = rad(5.128 * Math.sin(rad(F))), eps = rad(23.439);
  const ra = grau(Math.atan2(Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps), Math.cos(lam)));
  const dec = grau(Math.asin(Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam)));
  const g = rad(357.529 + 0.98560028 * d), q = 280.459 + 0.98564736 * d;
  const sol = q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  const elong = (((grau(lam) - sol) % 360) + 360) % 360;
  return { ra: (ra + 360) % 360, dec, ilum: (1 - Math.cos(rad(elong))) / 2, crescente: elong < 180 };
}

let ceuAnim = 0;
function abrirCeuReal(e) {
  if (e) { e.stopPropagation(); e.currentTarget.blur(); }
  const ov = $("#ceu-real"), c = ov.querySelector(".ceu-mapa");
  mostrar(ov);
  const lado = Math.floor(Math.min(innerWidth - 24, innerHeight - 230, 640));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.style.width = c.style.height = `${lado}px`;
  c.width = c.height = Math.round(lado * dpr);
  const S = c.width, R = S / 2 - 4 * dpr, cx = S / 2, cy = S / 2;
  const g = c.getContext("2d");
  const { d, lst } = ceuHoraSideral();
  const proj = (alt, az) => { const r = (R * (90 - alt)) / 90; return [cx - r * Math.sin(rad(az)), cy - r * Math.cos(rad(az))]; };

  // camada fixa: fundo, Via Láctea, linhas das constelações, nomes e horizonte
  const fixo = document.createElement("canvas");
  fixo.width = fixo.height = S;
  const f = fixo.getContext("2d");
  f.save();
  f.beginPath(); f.arc(cx, cy, R, 0, Math.PI * 2); f.clip();
  const fundo = f.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
  fundo.addColorStop(0, "#141a48"); fundo.addColorStop(1, "#070a1f");
  f.fillStyle = fundo; f.fillRect(0, 0, S, S);
  const via = [];                                                  // Via Láctea: o equador galáctico
  for (let l = 0; l <= 360; l += 2) {
    const k = rad(122.93192 - l), dg = rad(27.12825);
    const dec = grau(Math.asin(Math.cos(dg) * Math.cos(k)));
    const ra = 192.85948 + grau(Math.atan2(Math.sin(k), -Math.sin(dg) * Math.cos(k)));
    via.push(altAz(ra, dec, lst));
  }
  for (const [largura, alfa] of [[0.16, 0.05], [0.09, 0.07], [0.04, 0.08]]) {
    f.strokeStyle = `rgba(196, 181, 253, ${alfa})`;
    f.lineWidth = S * largura;
    f.lineCap = "round";
    f.beginPath();
    let dentro = false;
    for (const [alt, az] of via) {
      if (alt < -12) { dentro = false; continue; }
      const [x, y] = proj(alt, az);
      if (dentro) f.lineTo(x, y); else f.moveTo(x, y);
      dentro = true;
    }
    f.stroke();
  }
  const pos = {};
  for (const [id, [ra, dec, mag, nome]] of Object.entries(ESTRELAS_CEU)) {
    const [alt, az] = altAz(ra * 15, dec, lst);
    pos[id] = { alt, az, xy: proj(alt, az), mag, nome, cor: LARANJAS.has(id) ? "#fdba74" : "#f8fafc", fase: Math.random() * 6.3 };
  }
  f.font = `600 ${Math.round(11 * dpr)}px "Pixelify Sans", sans-serif`;
  f.textAlign = "center";
  for (const [nome, linhas, tracejado] of CONSTELACOES_CEU) {
    f.strokeStyle = tracejado ? "rgba(253, 224, 71, 0.35)" : "rgba(249, 168, 212, 0.5)";
    f.lineWidth = 1.2 * dpr;
    f.setLineDash(tracejado ? [4 * dpr, 5 * dpr] : []);
    const usados = new Set();
    for (const [a, b] of linhas) {
      if (pos[a].alt < -1 && pos[b].alt < -1) continue;
      f.beginPath(); f.moveTo(...pos[a].xy); f.lineTo(...pos[b].xy); f.stroke();
      usados.add(a); usados.add(b);
    }
    const vis = [...usados].filter((id) => pos[id].alt > -1);
    if (nome && vis.length) {                                     // o nome no meio da figura, longe da borda
      let mx = vis.reduce((s, id) => s + pos[id].xy[0], 0) / vis.length;
      let my = vis.reduce((s, id) => s + pos[id].xy[1], 0) / vis.length;
      const dist = Math.hypot(mx - cx, my - cy), max = R - 30 * dpr;
      if (dist > max) { mx = cx + ((mx - cx) * max) / dist; my = cy + ((my - cy) * max) / dist; }
      f.fillStyle = tracejado ? "rgba(253, 224, 71, 0.7)" : "rgba(251, 207, 232, 0.85)";
      f.fillText(nome, mx, my);
    }
  }
  f.setLineDash([]);
  f.fillStyle = "rgba(254, 243, 199, 0.85)";
  f.font = `600 ${Math.round(10 * dpr)}px "Nunito", sans-serif`;
  for (const p of Object.values(pos)) if (p.nome && p.alt > 0) f.fillText(p.nome, p.xy[0], p.xy[1] - 7 * dpr);
  f.restore();
  f.strokeStyle = "rgba(253, 186, 116, 0.6)";                    // horizonte e pontos cardeais
  f.lineWidth = 1.5 * dpr;
  f.beginPath(); f.arc(cx, cy, R, 0, Math.PI * 2); f.stroke();
  f.fillStyle = "#fdba74";
  f.font = `700 ${Math.round(12 * dpr)}px "Pixelify Sans", sans-serif`;
  f.textBaseline = "middle";
  for (const [txt, az] of [["N", 0], ["L", 90], ["S", 180], ["O", 270]]) {
    const r = R - 12 * dpr;
    f.fillText(txt, cx - r * Math.sin(rad(az)), cy - r * Math.cos(rad(az)));
  }

  const lua = luaDaquelaNoite(d);
  const [altL, azL] = altAz(lua.ra, lua.dec, lst);
  const [lx, ly] = proj(altL, azL);
  const t0 = performance.now();
  cancelAnimationFrame(ceuAnim);
  const desenhar = (agora) => {
    const t = (agora - t0) / 1000;
    g.clearRect(0, 0, S, S);
    g.drawImage(fixo, 0, 0);
    for (const p of Object.values(pos)) {                         // estrelas cintilando
      if (p.alt < -0.5) continue;
      const tam = Math.max(1.2, (3.4 - p.mag) * 0.95) * dpr;
      const brilho = 0.72 + 0.28 * Math.sin(p.fase + t * (2 + p.mag * 0.4));
      if (p.mag < 1.6) {
        const halo = g.createRadialGradient(p.xy[0], p.xy[1], 0, p.xy[0], p.xy[1], tam * 3.2);
        halo.addColorStop(0, p.cor === "#fdba74" ? "rgba(253, 186, 116, 0.45)" : "rgba(224, 231, 255, 0.4)");
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        g.fillStyle = halo;
        g.fillRect(p.xy[0] - tam * 3.2, p.xy[1] - tam * 3.2, tam * 6.4, tam * 6.4);
      }
      g.globalAlpha = brilho;
      g.fillStyle = p.cor;
      g.fillRect(Math.round(p.xy[0] - tam / 2), Math.round(p.xy[1] - tam / 2), Math.round(tam), Math.round(tam));
      g.globalAlpha = 1;
    }
    if (altL > 0) {                                               // a lua (cheia naquela noite)
      const rl = S * 0.03;
      const halo = g.createRadialGradient(lx, ly, rl * 0.5, lx, ly, rl * 4);
      halo.addColorStop(0, "rgba(254, 249, 195, 0.5)"); halo.addColorStop(1, "rgba(254, 249, 195, 0)");
      g.fillStyle = halo; g.fillRect(lx - rl * 4, ly - rl * 4, rl * 8, rl * 8);
      g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(lx, ly, rl, 0, Math.PI * 2); g.fill();
      if (lua.ilum < 0.97) {                                      // a parte escura, se não estiver cheia
        g.fillStyle = "#0b1030";
        g.beginPath();
        g.ellipse(lx + (lua.crescente ? -1 : 1) * rl * (lua.ilum * 2), ly, rl, rl, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "rgba(202, 196, 160, 0.8)";
      g.beginPath(); g.arc(lx - rl * 0.3, ly - rl * 0.2, rl * 0.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(lx + rl * 0.35, ly + rl * 0.3, rl * 0.14, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fef9c3";
      g.font = `700 ${Math.round(11 * dpr)}px "Nunito", sans-serif`;
      g.textAlign = "center";
      g.fillText(lua.ilum > 0.97 ? "Lua cheia" : "Lua", lx, ly + rl + 12 * dpr);
    }
    if (!ov.hidden) ceuAnim = requestAnimationFrame(desenhar);
  };
  ceuAnim = requestAnimationFrame(desenhar);
  desbloquear("ceu");
  setTimeout(() => ov.addEventListener("click", fecharCeuReal, { once: true }), 300);
}
async function fecharCeuReal() {
  const ov = $("#ceu-real");
  if (ov.hidden || ov.classList.contains("saindo")) return;
  ov.removeEventListener("click", fecharCeuReal);
  ov.classList.add("saindo");
  await espera(450);
  ov.hidden = true;
  ov.classList.remove("saindo");
  cancelAnimationFrame(ceuAnim);
}
$(".ceu-abrir").addEventListener("click", abrirCeuReal);

// ======================================================================
// CONQUISTAS SECRETAS (estilo SAO): ela vai desbloqueando enquanto explora
// ======================================================================
const CHAVE_CONQ = "galaxia-darling:conquistas";
const CHAVE_VISITA = "galaxia-darling:visita";
const CONQUISTAS = [            // id, nome, como conseguiu, dica (enquanto trancada)
  ["sim", "Player 2 para sempre", "disse SIM", "diga a palavra mágica"],
  ["kami", "Achamos o Uber", "saiu da Tietê com o Kami e achou o Uber", "alguém está perdido na rodoviária"],
  ["sol", "Segredo do céu", "tocou 5 vezes no céu entre nós dois", "o céu entre nós dois guarda um segredo"],
  ["jian", "Jian avistado", "tocou num jian voando", "às vezes, algo voa em par pelo céu"],
  ["motivos", "Colecionadora de motivos", "leu 10 motivos", "o pote de motivos nunca acaba"],
  ["passagem", "Embarcada", "abriu a passagem", "toda viagem precisa de um bilhete"],
  ["queropaz", "Quero paz", "ouviu Quero Paz até o fim", "uma música inteira, do começo ao fim"],
  ["creditos", "Fim da 1ª temporada", "viu os créditos até o fim", "fique até o fim do episódio"],
  ["volta", "De volta à Tietê", "voltou ao site em outro dia", "volte outro dia"],
  ["especial", "Dia especial", "abriu o site numa data especial", "algumas datas são mágicas"],
  ["ceu", "O céu daquela noite", "viu o céu de 26/09/2026", "toda lembrança tem um céu"],
  ["cartas", "Carta aberta", "abriu uma carta \"abra quando…\"", "há cartas esperando o momento certo"],
  ["carinho", "Carinho", "fez carinho na gata e na raposa", "os bichinhos gostam de carinho"],
  ["coruja", "Coruja", "abriu o site de madrugada", "o site muda quando anoitece"],
];
let conquistadas = [];
try { conquistadas = JSON.parse(localStorage.getItem(CHAVE_CONQ) || "[]"); } catch (e) { conquistadas = []; }

SPRITES.trofeu = spriteMapa(TROFEU, { y: "#fde047", w: "#fffbeb", b: "#92400e" }, "#451a03");
document.querySelectorAll(".trofeu-icone").forEach((c) => copiarPara(c, SPRITES.trofeu));

function atualizarTrofeu() {
  $(".trofeu-conta").textContent = conquistadas.length;
  $(".radio-trofeu").setAttribute("aria-label", `Conquistas: ${conquistadas.length} de ${CONQUISTAS.length}`);
}
atualizarTrofeu();

const filaAvisos = [];
let avisando = false;
async function avisarConquista(nome) {
  filaAvisos.push(nome);
  if (avisando) return;
  avisando = true;
  const t = $("#toast");
  while (filaAvisos.length) {
    t.querySelector("strong").textContent = filaAvisos.shift();
    mostrar(t);
    await espera(3300);
    await esconder(t);
    await espera(250);
  }
  avisando = false;
}

function desbloquear(id, avisar = true) {
  if (conquistadas.includes(id)) return;
  const c = CONQUISTAS.find((x) => x[0] === id);
  if (!c) return;
  conquistadas.push(id);
  try { localStorage.setItem(CHAVE_CONQ, JSON.stringify(conquistadas)); } catch (e) { /* sem armazenamento */ }
  atualizarTrofeu();
  if (avisar) avisarConquista(c[1]);
}

function montarConquistas() {
  $(".conq-progresso").textContent = `${conquistadas.length} de ${CONQUISTAS.length} desbloqueadas`;
  $(".conq-lista").innerHTML = CONQUISTAS.map(([id, nome, feito, dica]) => {
    const ok = conquistadas.includes(id);
    return `<li class="${ok ? "ok" : "trancada"}"><span class="marca" aria-hidden="true">${ok ? "★" : "?"}</span>` +
           `<span><b>${ok ? nome : "???"}</b><small>${ok ? feito : dica}</small></span></li>`;
  }).join("");
}
function abrirConquistas() {
  montarConquistas();
  mostrar($("#conquistas"));
}
function fecharConquistas() { $("#conquistas").hidden = true; }
$(".radio-trofeu").addEventListener("click", (e) => { e.currentTarget.blur(); abrirConquistas(); });
$("#conquistas .extra-fechar").addEventListener("click", fecharConquistas);
$("#conquistas").addEventListener("click", (e) => { if (e.target === e.currentTarget) fecharConquistas(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#conquistas").hidden) fecharConquistas(); });

// segredos na cena: tocar 5 vezes no sol entre os dois, ou tocar num jian voando
const SOL = PERIODO === "dia" ? { x: 755, y: 268, r: 62 } : { x: 654, y: 448, r: 58 };   // px da imagem
const FRASE_SOL = { dia: "o sol mais bonito é o seu sorriso ♥", tarde: "o pôr do sol mais bonito foi do seu lado ♥",
                    noite: "nem a lua brilha tanto quanto você ♥" }[PERIODO];
let toquesNoSol = 0;
function fraseNoToque(x, y, texto) {
  const f = document.createElement("div");
  f.className = "frase-toque";
  f.textContent = texto;
  f.style.left = `${limitar(x, 120, innerWidth - 120)}px`;
  f.style.top = `${y}px`;
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 4200);
}
$("#cena").addEventListener("pointerdown", (e) => {
  if (jian.voo && jian.voo.yAgora !== undefined) {
    const [ax, ay] = telaParaArte(e.clientX, e.clientY);
    if (Math.hypot(ax - jian.voo.x, ay - jian.voo.yAgora) < 10) {
      explodir(e.clientX, e.clientY, 20);
      fraseNoToque(e.clientX, e.clientY - 30, "um jian só voa em par ♥");
      desbloquear("jian");
      return;
    }
  }
  const ix = (e.clientX - L.ox) / L.s, iy = (e.clientY - L.oy) / L.s;
  if (Math.hypot(ix - SOL.x, iy - SOL.y) < SOL.r) {
    toquesNoSol++;
    brilhos(e.clientX, e.clientY, 8);
    if (toquesNoSol === 5) {
      explodir(e.clientX, e.clientY, 32);
      fraseNoToque(e.clientX, e.clientY - 40, FRASE_SOL);
      desbloquear("sol");
    }
  }
});

// ======================================================================
// LABIRINTO DA TIETÊ: um minijogo (a gente se perdeu lá… juntos!)
// Os dois, de mãos dadas, procurando o ponto do Uber pelos andares da rodoviária.
// Mapas e lógica em labirinto.js (LAB); o desenho com as imagens ilustradas em labirinto-ilustrado.js
// (ILUSTRADO) e, se elas não carregarem, a pixel art de labirinto-arte.js (ARTE_LAB).
// ======================================================================
const DIRECOES_JOGO = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] };
const TECLAS_JOGO = {
  ArrowUp: "cima", ArrowDown: "baixo", ArrowLeft: "esquerda", ArrowRight: "direita",
  w: "cima", s: "baixo", a: "esquerda", d: "direita",
};
// de onde vem a direção: as teclas seguradas (na ordem), o botão de seta na tela e o dedo
// ("cima", "baixo", "esquerda", "direita" ou null; os dois últimos ficam para os controles de toque)
const CHAVE_CONTROLE = "galaxia-darling:controle";      // "setas" (padrão) ou "deslizar", por aparelho
const entradaJogo = { teclas: [], botao: null, dedo: null };
const vezDaEntrada = { conta: 0, vez: {}, visto: {} };
let jogoAtual = null;                                    // { fim, inicio, fechar(pulou) } enquanto o jogo está aberto

function direcaoJogo() {                                 // vale a origem ligada por último que ainda está ativa
  const agora = {
    teclas: TECLAS_JOGO[entradaJogo.teclas[entradaJogo.teclas.length - 1]] || null,
    botao: entradaJogo.botao,
    dedo: entradaJogo.dedo,
  };
  let melhor = null;
  for (const k of ["teclas", "botao", "dedo"]) {
    if (agora[k] !== vezDaEntrada.visto[k]) {
      vezDaEntrada.visto[k] = agora[k];
      if (agora[k]) vezDaEntrada.vez[k] = ++vezDaEntrada.conta;
    }
    if (agora[k] && DIRECOES_JOGO[agora[k]] && (!melhor || vezDaEntrada.vez[k] > vezDaEntrada.vez[melhor])) melhor = k;
  }
  return melhor ? DIRECOES_JOGO[agora[melhor]] : null;
}
function limparEntradaJogo() { entradaJogo.teclas = []; entradaJogo.botao = null; entradaJogo.dedo = null; }

function teclaDoJogo(e) {                                // setas e WASD (Espaço, Enter e Esc são da história)
  if (!jogoAtual || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (!TECLAS_JOGO[k]) return;
  if (k.startsWith("Arrow")) e.preventDefault();         // as setas não rolam a página
  const i = entradaJogo.teclas.indexOf(k);
  if (e.type === "keydown") { if (i < 0) entradaJogo.teclas.push(k); }
  else if (i >= 0) entradaJogo.teclas.splice(i, 1);
}
document.addEventListener("keydown", teclaDoJogo);
document.addEventListener("keyup", teclaDoJogo);
window.addEventListener("blur", limparEntradaJogo);      // trocou de janela ou de aba: os dois param
document.addEventListener("visibilitychange", limparEntradaJogo);

function escalarJogo() {                                 // a tela de 176 x 272 cabe inteira, sem borrar
  const palco = $("#jogo .jogo-palco"), tela = $("#jogo .jogo-tela"), faixa = $("#jogo .jogo-faixa");
  const hd = $("#jogo .jogo-tela-hd");                   // o desenho ilustrado, por cima (escondido na arte em pixel)
  const dpr = window.devicePixelRatio || 1;
  const cabe = Math.min(palco.clientWidth / ARTE_LAB.W, (palco.clientHeight - faixa.offsetHeight) / ARTE_LAB.H);
  const inteiro = Math.floor(cabe * dpr) / dpr;          // pixels inteiros na tela, quando perde pouco espaço
  const s = hd.hidden && inteiro >= cabe * 0.88 ? inteiro : cabe;   // o ilustrado não precisa: usa todo o espaço
  tela.style.width = `${ARTE_LAB.W * s}px`;
  tela.style.height = `${ARTE_LAB.H * s}px`;
  if (!hd.hidden) {                                      // na resolução real da tela
    const w = Math.round(ARTE_LAB.W * s * dpr), h = Math.round(ARTE_LAB.H * s * dpr);
    if (hd.width !== w || hd.height !== h) { hd.width = w; hd.height = h; }
    try { ILUSTRADO.preparar(w, h); } catch (e) { /* o desenho cai na arte em pixel */ }   // os três andares já prontos
  }
}

async function labirintoDaTiete() {
  const ov = $("#jogo"), tela = ov.querySelector(".jogo-tela"), retorno = ov.querySelector(".jogo-retorno");
  const pular = ov.querySelector(".jogo-pular"), titulo = ov.querySelector("#jogo-titulo");
  const selo = ov.querySelector(".jogo-selo"), contador = ov.querySelector(".jogo-contador"), continuar = ov.querySelector(".jogo-continuar");
  const { CASA, W, H } = ARTE_LAB;
  const PASSO = 0.15, TROCA = 0.3;                       // segundos por casa e da troca de andar
  const NOMES = { "0,-1": "cima", "0,1": "baixo", "-1,0": "esquerda", "1,0": "direita" };

  const estado = LAB.novoEstado();
  const mostrarAndar = () => { selo.textContent = LAB.ANDARES[estado.andar].nome; };
  const contar = () => { contador.textContent = `lugares errados: ${estado.errados.size}`; };
  const falar = (texto) => { if (retorno.textContent !== texto) retorno.textContent = texto; };
  titulo.textContent = "Encontre o ponto do Uber";
  retorno.textContent = "";
  pular.hidden = true;
  continuar.classList.remove("ligada");
  mostrarAndar();
  contar();
  ov.classList.remove("achou", "saindo");
  tela.width = W; tela.height = H;
  const g = tela.getContext("2d");
  // as imagens ilustradas já chegaram? desenha nelas, na resolução da tela; se não, a arte em pixel de sempre
  let hd = false;
  try { hd = !!ILUSTRADO.pronto; } catch (e) { /* sem o desenho ilustrado */ }
  const telaHD = ov.querySelector(".jogo-tela-hd");
  telaHD.hidden = !hd;
  const gh = hd ? telaHD.getContext("2d") : null;
  if (hd) gh.clearRect(0, 0, telaHD.width, telaHD.height);   // nada da vez anterior
  else LAB.ANDARES.forEach((_, i) => ARTE_LAB.andar(i, estado.errados));   // os três andares já desenhados
  limparEntradaJogo();

  // controles de toque: setas na tela (padrão) ou deslizar o dedo no mapa
  const botaoControle = ov.querySelector(".jogo-controle");
  const setas = [...ov.querySelectorAll(".jogo-seta")];
  let modoControle = "setas";
  try { if (localStorage.getItem(CHAVE_CONTROLE) === "deslizar") modoControle = "deslizar"; } catch (e) { /* sem armazenamento */ }
  const aplicarControle = () => {
    ov.classList.toggle("deslizar", modoControle === "deslizar");
    botaoControle.textContent = modoControle === "deslizar" ? "deslizar" : "setas";
    limparControlesToque();
    escalarJogo();
  };
  const desligarSetas = () => { entradaJogo.botao = null; setas.forEach((b) => b.classList.remove("ligada")); };
  let dedoId = null, dedoOrigem = null, setaId = null;
  function limparControlesToque() { desligarSetas(); setaId = null; entradaJogo.dedo = null; dedoId = null; dedoOrigem = null; }
  const aoTrocarControle = () => {
    modoControle = modoControle === "setas" ? "deslizar" : "setas";
    try { localStorage.setItem(CHAVE_CONTROLE, modoControle); } catch (e) { /* ignora */ }
    aplicarControle();
  };
  const aoApertarSeta = (e) => {
    if (setaId !== null) return;                         // um dedo por vez
    e.preventDefault();
    setaId = e.pointerId;
    entradaJogo.botao = e.currentTarget.dataset.dir;
    e.currentTarget.classList.add("ligada");
  };
  const aoSoltarSeta = (e) => { if (e.pointerId === setaId) { setaId = null; desligarSetas(); } };
  const aoApertarMapa = (e) => {
    if (modoControle !== "deslizar" || dedoId !== null) return;
    dedoId = e.pointerId;
    dedoOrigem = { x: e.clientX, y: e.clientY };
    try { tela.setPointerCapture(e.pointerId); } catch (err) { /* sem captura: o resto cobre */ }
  };
  const aoMoverMapa = (e) => {
    if (e.pointerId !== dedoId) return;
    const dx = e.clientX - dedoOrigem.x, dy = e.clientY - dedoOrigem.y;
    if (Math.hypot(dx, dy) <= 10) { entradaJogo.dedo = null; return; }   // perto da origem (ou de volta a ela) não é deslize: para
    entradaJogo.dedo = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "direita" : "esquerda") : (dy > 0 ? "baixo" : "cima");
  };
  const aoSoltarMapa = (e) => { if (e.pointerId === dedoId) { dedoId = null; dedoOrigem = null; entradaJogo.dedo = null; } };
  const aoMenuMapa = (e) => e.preventDefault();          // segurar não abre menu de contexto
  const ouvintes = [];
  const ouvir = (alvo, tipo, fn) => { alvo.addEventListener(tipo, fn); ouvintes.push(() => alvo.removeEventListener(tipo, fn)); };
  ouvir(botaoControle, "click", aoTrocarControle);
  for (const b of setas) {
    ouvir(b, "pointerdown", aoApertarSeta);
    for (const t of ["pointerup", "pointercancel", "pointerleave"]) ouvir(b, t, aoSoltarSeta);
    ouvir(b, "contextmenu", aoMenuMapa);
  }
  ouvir(tela, "pointerdown", aoApertarMapa);
  ouvir(tela, "pointermove", aoMoverMapa);
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) ouvir(tela, t, aoSoltarMapa);
  ouvir(tela, "contextmenu", aoMenuMapa);
  ouvir(window, "blur", limparControlesToque);
  ouvir(document, "visibilitychange", limparControlesToque);

  mostrar(ov);
  aplicarControle();
  const palco = ov.querySelector(".jogo-palco");          // a escala acompanha o espaço (fonte, giro, janela)
  const reajustar = () => { escalarJogo(); if (!encerrado) desenhar(performance.now() / 1000); };   // redimensionar limpa o canvas: redesenha já
  const observador = window.ResizeObserver ? new ResizeObserver(reajustar) : null;
  if (observador) observador.observe(palco);
  else window.addEventListener("resize", reajustar);
  telaCobertaJogo = true;

  let andarVisto = estado.andar;                         // o andar na tela (troca no meio da escada)
  let pos = { x: estado.x, y: estado.y };                // onde os dois estão desenhados (em casas)
  let direcao = "baixo", passos = 0, sobra = 0;          // começam de frente, ao lado do ônibus dela
  let mov = null;                                        // andando de uma casa para outra
  let troca = null;                                      // subindo ou descendo a escada
  let tranco = null;                                     // esbarrou num bloqueio
  let final = null;                                      // o Uber chegando
  let some = 0;                                          // os dois entrando no carro (0 a 1)
  let fechando = false, encerrado = false, resolver, dicaLigada = false;

  function andar([dx, dy]) {
    direcao = NOMES[`${dx},${dy}`];
    const de = { x: estado.x, y: estado.y }, adiantado = sobra;
    sobra = 0;
    const ev = LAB.tentarAndar(estado, dx, dy);
    if (ev.tipo === "parede") return;
    if (ev.tipo === "bloqueio") {
      falar(LAB.FALAS_BLOQUEIO[ev.bloqueio]);
      if (!tranco) tranco = { dx, dy, t: 0 };
      return;
    }
    passos++;
    const vai = (para, depois) => { mov = { de, para, t: adiantado, depois }; };
    if (ev.tipo === "andou") vai({ x: estado.x, y: estado.y });
    else if (ev.tipo === "errado") {
      if (ev.novo) contar();
      falar(LAB.FALAS_ERRADO[ev.lugar]);
      vai({ x: estado.x, y: estado.y });
    } else if (ev.tipo === "escada") {
      const degrau = { x: de.x + dx, y: de.y + dy };
      if (MOVIMENTO_REDUZIDO) {                          // sem movimento: só esmaece de um andar para o outro
        const foto = document.createElement("canvas"), origem = hd ? telaHD : tela;
        foto.width = origem.width; foto.height = origem.height;
        if (foto.width && foto.height) foto.getContext("2d").drawImage(origem, 0, 0);
        trocarAndar();
        troca = { t: 0, foto };
      } else vai(degrau, () => { troca = { t: 0 }; });
    } else if (ev.tipo === "uber") vai({ x: estado.x, y: estado.y }, chegouNoUber);
  }

  function trocarAndar() {
    andarVisto = estado.andar;
    pos = { x: estado.x, y: estado.y };
    mostrarAndar();
  }

  function chegouNoUber() {
    const segundos = (performance.now() - jogo.inicio) / 1000;
    jogo.fim = true;
    pular.hidden = true;                                 // missão cumprida: não dá mais para pular (e perder a conquista)
    direcao = "baixo";
    final = { t: 0, segundos };
  }

  async function terminar() {                            // depois do carro: missão concluída
    if (fechando) return;
    titulo.textContent = "Missão concluída ♥";
    ov.classList.add("achou");
    retorno.textContent = LAB.resumo(estado.errados, final.segundos);
    desbloquear("kami");
    await espera(500);
    if (fechando) return;
    continuar.classList.add("ligada");
    await esperarClique(ov);
    jogo.fechar(false);
  }

  function atualizar(dt) {
    const parado = (performance.now() - jogo.inicio) / 1000;
    if (!jogo.fim) {
      if (parado >= DICA_S) dicaLigada = true;
      if (parado >= PULAR_S && pular.hidden) pular.hidden = false;
    }
    if (troca) {
      troca.t += dt;
      if (!troca.foto && !troca.trocou && troca.t >= TROCA / 2) { troca.trocou = true; trocarAndar(); }
      if (troca.t >= TROCA) troca = null;
      return;
    }
    if (tranco && (tranco.t += dt) >= 0.2) tranco = null;
    if (mov) {
      mov.t += dt;
      if (mov.t < PASSO) return;
      sobra = Math.min(mov.t - PASSO, PASSO);
      pos = mov.para;
      const depois = mov.depois;
      mov = null;
      if (depois) { sobra = 0; depois(); return; }
    }
    if (final) return atualizarFinal(dt);
    const d = direcaoJogo();
    if (d) andar(d);
    sobra = 0;
  }

  // o final: o sedã preto vem pela rua, encosta, os dois entram, pisca o alerta e sai (≈ 2,5 s)
  // (o U fica em (7, 14), na beira da calçada: o carro encosta na linha 15 e chega pela 16)
  const PARADA = { x: 7 * CASA + 8 - 17, y: 15 * CASA - 3 }, PISTA = 16 * CASA - 4;
  function atualizarFinal(dt) {
    final.t += dt;
    const t = final.t;
    if (MOVIMENTO_REDUZIDO) {                            // sem movimento: o carro aparece e some esmaecendo
      final.x = PARADA.x; final.y = PARADA.y;
      final.alfa = t < 0.5 ? t / 0.5 : t < 1.9 ? 1 : Math.max(0, 1 - (t - 1.9) / 0.5);
      some = limitar((t - 0.6) / 0.4, 0, 1);
      final.alerta = t > 1.1 && t < 1.9 && Math.floor((t - 1.1) / 0.4) % 2 === 0;
    } else {
      final.alfa = 1;
      if (t < 1) {                                       // chega pela pista e encosta no meio-fio
        const u = 1 - Math.pow(1 - t, 3);
        final.x = -40 + (PARADA.x + 40) * u;
        final.y = PISTA + (PARADA.y - PISTA) * limitar((t - 0.45) / 0.5, 0, 1);
      } else if (t < 2) {
        final.x = PARADA.x; final.y = PARADA.y;
      } else {                                           // e vai embora pela direita
        const u = Math.pow(t - 2, 2) * 4;
        final.x = PARADA.x + u * 90;
      }
      some = limitar((t - 1.05) / 0.4, 0, 1);
      final.alerta = t > 1.45 && t < 2.3 && Math.floor((t - 1.45) / 0.14) % 2 === 0;
    }
    final.roda = Math.floor(final.x / 3);
    const dur = MOVIMENTO_REDUZIDO ? 2.4 : 2.55;
    if (t >= dur && !final.acabou) { final.acabou = true; terminar(); }
  }

  // dica: as próximas casas do caminho que estão neste andar (recalculado a cada passo)
  const DICA_S = 35, PULAR_S = 50, PEGADAS = 6;
  let rotaDica = { chave: "", casas: [] };
  function casasDaDica() {
    const chave = `${estado.andar},${estado.x},${estado.y},${andarVisto}`;
    if (rotaDica.chave === chave) return rotaDica.casas;
    const rota = LAB.caminho(estado), casas = [];
    let ant = estado.andar === andarVisto ? { x: estado.x, y: estado.y } : null;
    for (let i = 0; i < rota.length && casas.length < PEGADAS; i++) {
      const p = rota[i];
      if (p.andar !== andarVisto) {
        if (ant) {                       // a próxima casa é a escada: marca a escada também
          for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
            if (!/[1-9]/.test(LAB.casa(andarVisto, ant.x + dx, ant.y + dy))) continue;
            casas.push({ x: ant.x + dx, y: ant.y + dy, dx, dy });
            break;
          }
        }
        break;
      }
      if (!ant) { ant = { x: p.x, y: p.y }; continue; }  // acabou de chegar de outro andar: parte daqui
      const dx = Math.sign(p.x - ant.x), dy = Math.sign(p.y - ant.y);
      if (dx && dy) break;
      casas.push({ x: p.x, y: p.y, dx, dy });
      ant = { x: p.x, y: p.y };
    }
    rotaDica = { chave, casas };
    return casas;
  }

  // onde os dois estão (px do mapa, canto de cima da casa), o quadro da caminhada e a opacidade deles
  function ondeEstao() {
    let x = pos.x, y = pos.y, linha = pos.y, quadro = 0;
    if (mov) {
      const u = limitar(mov.t / PASSO, 0, 1);
      x = mov.de.x + (mov.para.x - mov.de.x) * u;
      y = mov.de.y + (mov.para.y - mov.de.y) * u;
      linha = Math.max(mov.de.y, mov.para.y);
      quadro = passos % 2 ? 1 : 2;
    }
    let px = x * CASA, py = y * CASA;
    if (tranco && !MOVIMENTO_REDUZIDO) {                 // um empurrãozinho contra o bloqueio
      const e = Math.sin((tranco.t / 0.2) * Math.PI) * 2;
      px += tranco.dx * e; py += tranco.dy * e;
    }
    let alfa = 1;
    if (troca && !troca.foto && !troca.trocou) alfa = 1 - limitar(troca.t / (TROCA / 2), 0, 1);   // descendo/subindo: some na escada
    return { px, py, linha, quadro, alfa: alfa * (1 - some) };
  }

  function desenharPixel(seg, p) {                       // a arte em pixel (sem as imagens ilustradas)
    const arte = ARTE_LAB.andar(andarVisto, estado.errados);
    g.drawImage(arte.fundo, 0, 0);
    ARTE_LAB.animar(g, andarVisto, seg);
    if (dicaLigada && !final) ARTE_LAB.pegadas(g, casasDaDica(), seg, MOVIMENTO_REDUZIDO);
    if (some < 1) {
      g.globalAlpha = p.alfa;
      desenharCasal(g, Math.round(p.px), Math.round(p.py + some * 5), direcao, p.quadro);
      g.globalAlpha = 1;
    }
    for (let r = p.linha + 1; r <= p.linha + 2; r++) if (arte.frente[r]) g.drawImage(arte.frente[r].c, 0, arte.frente[r].y);
    if (final && final.x !== undefined) {
      g.globalAlpha = final.alfa;
      ARTE_LAB.desenharSeda(g, final.x, final.y, final.alerta, final.roda);
      g.globalAlpha = 1;
    }
  }

  function desenharHD(seg, p) {                          // as imagens ilustradas, na resolução da tela
    ILUSTRADO.desenhar(gh, telaHD.width / W, {
      andar: andarVisto,
      errados: estado.errados,
      pegadas: dicaLigada && !final ? casasDaDica().map((c) => ({ x: c.x * CASA, y: c.y * CASA, dx: c.dx, dy: c.dy })) : [],
      casal: some < 1 ? { x: p.px, y: p.py + some * 5, direcao, quadro: p.quadro, alpha: p.alfa } : null,
      bloqueios: true,
      uber: final && final.x !== undefined ? { x: final.x, y: final.y, alerta: final.alerta, alfa: final.alfa } : null,
      t: seg,
      calmo: MOVIMENTO_REDUZIDO,
    });
  }

  function desenhar(seg) {
    const p = ondeEstao();
    if (hd) {
      try { desenharHD(seg, p); } catch (e) {          // não deu para desenhar (pouca memória de canvas): o jogo segue na arte em pixel
        hd = false;
        telaHD.hidden = true;
        LAB.ANDARES.forEach((_, i) => ARTE_LAB.andar(i, estado.errados));
        escalarJogo();
      }
    }
    if (!hd) desenharPixel(seg, p);
    if (troca) {                                         // a troca de andar, por cima de tudo
      const cg = hd ? gh : g, cw = hd ? telaHD.width : W, ch = hd ? telaHD.height : H;
      if (troca.foto) {                                  // movimento reduzido: o andar antigo esmaece
        cg.globalAlpha = 1 - limitar(troca.t / TROCA, 0, 1);
        if (troca.foto.width) cg.drawImage(troca.foto, 0, 0, cw, ch);
      } else {                                           // escurece e clareia
        cg.globalAlpha = 1 - Math.abs(troca.t / (TROCA / 2) - 1);
        cg.fillStyle = "#07040f";
        cg.fillRect(0, 0, cw, ch);
      }
      cg.globalAlpha = 1;
    }
  }

  const jogo = {
    fim: false,
    inicio: performance.now(),
    // pulou: fechou antes do fim (a conquista só vem pelo final, em terminar())
    async fechar(pulou) {
      if (fechando) return;
      fechando = true;
      jogo.fim = true;
      jogo.pulou = pulou;
      limparEntradaJogo();
      limparControlesToque();
      ouvintes.forEach((tirar) => tirar());
      telaCobertaJogo = false;
      ov.classList.add("saindo");
      await espera(650);
      encerrado = true;
      if (observador) observador.disconnect();
      else window.removeEventListener("resize", reajustar);
      telaHD.width = telaHD.height = 0;                  // solta a memória do desenho ilustrado
      try { ILUSTRADO.soltar(); } catch (e) { /* sem o desenho ilustrado */ }
      ov.hidden = true;
      ov.classList.remove("saindo");
      if (jogoAtual === jogo) jogoAtual = null;
      resolver();
    },
  };
  jogoAtual = jogo;
  const aoPular = () => { if (!final) jogo.fechar(true); };
  ouvir(pular, "click", aoPular);

  let ultimo = performance.now();
  function quadroJogo(agora) {
    if (encerrado) return;
    const dt = Math.min(0.05, Math.max(0, (agora - ultimo) / 1000));
    ultimo = agora;
    atualizar(dt);
    desenhar(agora / 1000);
    requestAnimationFrame(quadroJogo);
  }
  requestAnimationFrame(quadroJogo);
  await new Promise((r) => { resolver = r; });
}
let telaCobertaJogo = false;

// ======================================================================
// CRÉDITOS DE ANIME: fim da 1ª temporada
// ======================================================================
async function rolarCreditos() {
  while (extraAberto || !$("#memoria").hidden || !$("#conquistas").hidden) await espera(1000);   // espera ela terminar de ler
  const status = $("#status"), menu = $("#menu-final"), cr = $("#creditos");
  const janela = cr.querySelector(".creditos-janela"), rolo = cr.querySelector(".creditos-rolo"), fim = cr.querySelector(".creditos-fim");
  await Promise.all([esconder(status), esconder(menu)]);
  fim.hidden = true;
  janela.hidden = false;
  mostrar(cr);
  await espera(50);
  const Hj = janela.clientHeight, h = rolo.scrollHeight;
  let pulou = false;
  if (rolo.animate) {
    const anim = rolo.animate([{ transform: `translateY(${Hj}px)` }, { transform: `translateY(${-h}px)` }],
                              { duration: ((Hj + h) / 32) * 1000, easing: "linear", fill: "forwards" });
    await new Promise((resolver) => {
      const pular = () => { pulou = true; anim.finish(); };
      cr.addEventListener("click", pular, { once: true });
      anim.onfinish = () => { cr.removeEventListener("click", pular); resolver(); };
    });
  }
  if (!pulou) desbloquear("creditos");
  janela.hidden = true;
  mostrar(fim);
  await espera(400);
  await esperarClique(cr);
  await esconder(cr);
  mostrar(status);
  mostrar(menu);
}

// ======================================================================
// DATAS ESPECIAIS: mesversário (todo mês, no dia do SIM), 26/09, 12/06
// ======================================================================
const ANIVERSARIO_DELA = "29/12";                         // o aniversário dela (dd/mm)
function dataEspecial() {
  const hoje = dataDeISO(hojeISO()), d = hoje.getDate(), m = hoje.getMonth() + 1;
  if (ANIVERSARIO_DELA === `${doisDig(d)}/${doisDig(m)}`) return "Feliz aniversário, minha gatinha ♥";
  if (m === 12 && (d === 24 || d === 25)) return "Feliz Natal, my Darling ♥";
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) {
    const ano = m === 1 ? hoje.getFullYear() : hoje.getFullYear() + 1;
    return ano === 2027 ? "Feliz 2027: o nosso primeiro ano juntos ♥" : `Feliz ${ano}: mais um ano juntos ♥`;
  }
  if (d === 26 && m === 9 && hoje.getFullYear() > 2026) {
    const anos = hoje.getFullYear() - 2026;
    return `Hoje faz ${anos === 1 ? "1 ano" : `${anos} anos`} que a gente se viu ♥`;
  }
  if (d === 12 && m === 6) return "Feliz Dia dos Namorados, my Darling ♥";
  const sim = diaDoSim(false);
  if (sim) {
    const s = dataDeISO(sim);
    const meses = (hoje.getFullYear() - s.getFullYear()) * 12 + hoje.getMonth() - s.getMonth();
    const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
    if (meses >= 1 && d === Math.min(s.getDate(), ultimoDia)) {
      if (meses % 12 === 0) return `Feliz ${meses === 12 ? "1 ano" : `${meses / 12} anos`} de namoro, my Darling ♥`;
      return `Feliz ${meses} ${meses === 1 ? "mês" : "meses"} de namoro, my Darling ♥`;
    }
  }
  return null;
}

function chuvaDeCoracoes(ms) {
  const fimChuva = performance.now() + ms;
  const cair = () => {
    explodir(Math.random() * innerWidth, -6 + Math.random() * 30, 2);
    if (performance.now() < fimChuva) setTimeout(cair, 130);
  };
  cair();
}

{
  let ultimaVisita = null;                                 // voltou outro dia?
  try { ultimaVisita = localStorage.getItem(CHAVE_VISITA); localStorage.setItem(CHAVE_VISITA, hojeISO()); } catch (e) { /* ignora */ }
  if (ultimaVisita && ultimaVisita !== hojeISO()) setTimeout(() => desbloquear("volta"), 2500);
  const festa = dataEspecial();
  const hoje = dataDeISO(hojeISO());
  if (ANIVERSARIO_DELA === `${doisDig(hoje.getDate())}/${doisDig(hoje.getMonth() + 1)}`) {   // parabéns pelo site todo
    AVISOS.unshift("FELIZ ANIVERSÁRIO, TSUNADE ♥ HOJE O DIA É TODO SEU");
    FRASES.unshift("PARABÉNS, TSUNADE ♥", "FELIZ ANIVERSÁRIO ♥");
  }
  const dd = hoje.getDate(), mm = hoje.getMonth() + 1;
  if (mm === 12 && (dd === 24 || dd === 25)) {            // Natal: neve na rodoviária
    fx.neve.ativo = true;
    AVISOS.unshift("FELIZ NATAL, TSUNADE ♥ O MEU PRESENTE É VOCÊ");
    FRASES.unshift("FELIZ NATAL ♥", "HO HO HO ♥");
  }
  if ((mm === 12 && dd === 31) || (mm === 1 && dd === 1)) {   // Ano Novo: fogos desde o começo
    const ano = mm === 1 ? hoje.getFullYear() : hoje.getFullYear() + 1;
    fx.fogos.ativo = true;
    AVISOS.unshift(`PRÓXIMA PARTIDA: ${ano} · DESTINO: MAIS UM ANO COM VOCÊ`);
    FRASES.unshift(`FELIZ ${ano} ♥`);
  }
  if (festa) {
    const p = $(".convite-festa");
    p.textContent = festa;
    p.hidden = false;
    setTimeout(() => { chuvaDeCoracoes(5000); desbloquear("especial"); }, 1400);
  }
}

// ======================================================================
// A VIAGEM DELA: de Pancas (ES) até a Rodoviária de Vitória, e de lá de
// ônibus até a Rodoviária Tietê (SP). Ela embarcou em Vitória em 25/09/2026,
// às 20h15; o encontro foi em 26/09/2026.
// O mapa (img/mapa.png, 240 x 189) foi desenhado com a malha oficial do
// IBGE; as posições abaixo estão nos pixels desse mapa.
// ======================================================================
const VIAGEM = {
  W: 240, H: 189,
  pancas: [200.5, 79.3], vitoria: [208.6, 98.1], campo: [104.9, 147.6], tiete: [107.5, 152.9],
  ida: [[200.5, 79.3], [204.1, 84.7], [208.3, 89.8], [208.6, 98.1]],          // Pancas, Colatina, Ibiraçu, Vitória
  onibus: [[208.6, 98.1], [206.2, 104.1], [200.5, 106.3], [198.9, 109.9],      // BR-101 pelo litoral do ES...
           [192.9, 122.7], [183.6, 132.1], [172.2, 139.1], [164.3, 141.2],     // ...Campos, Macaé, Niterói...
           [159.8, 140.3], [142.5, 135.0], [124.8, 144.6], [119.5, 147.2],     // ...e a Dutra até São Paulo
           [107.5, 152.9]],
  kmIda: 185,                                            // Pancas -> Vitória: 183 a 190 km de estrada
  kmTotal: 1065,                                         // + Vitória -> São Paulo: ~880 km (14 a 16 h de ônibus)
  embarque: "25/09 às 20:15",
  texto: "Você saiu de Pancas, foi até a Rodoviária de Vitória e, no dia 25, às 20h15, embarcou pra umas 15 horas " +
         "de ônibus até a Tietê: mais de 1.000 km no total. Tudo isso pra gente finalmente se ver. No dia seguinte, " +
         "o fio vermelho, esticado por tantos quilômetros, finalmente encurtou.",
};
const ONIBUS = [".WWWWWWW", "WBWBWBWW", "WWWWWWWW", ".K....K."];
const PALETA_ONIBUS = { W: "#f5f5f4", B: "#1e40af", K: "#111827" };

function bezier(a, c, b, u) {
  const v = 1 - u;
  return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]];
}
function trilha(pts, passos = 10) {                     // curva suave pelos pontos, andada por distância
  const d = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < passos; s++) {
      const t = s / passos, t2 = t * t, t3 = t2 * t;
      d.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
                                       (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  d.push(pts[pts.length - 1]);
  const acc = [0];
  for (let i = 1; i < d.length; i++) acc.push(acc[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const total = acc[acc.length - 1];
  const em = (u) => {
    const alvo = limitar(u, 0, 1) * total;
    let i = 1;
    while (i < acc.length - 1 && acc[i] < alvo) i++;
    const f = (alvo - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
    return [d[i - 1][0] + (d[i][0] - d[i - 1][0]) * f, d[i - 1][1] + (d[i][1] - d[i - 1][1]) * f];
  };
  const rastro = (g, u, cor) => {                       // pontinhos a cada 2 px do caminho já feito
    g.fillStyle = cor;
    for (let s = 0; s <= limitar(u, 0, 1) * total; s += 2) {
      const p = em(s / total);
      g.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1);
    }
  };
  return { em, rastro };
}
function fioVermelho(g, a, b, progresso = 1) {           // o fio, com uma curvinha para baixo
  const meio = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + Math.min(18, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.12)];
  let ant = a;
  const passos = 40;
  for (let i = 1; i <= passos * progresso; i++) {
    const p = bezier(a, meio, b, i / passos);
    linha(g, ant[0], ant[1], p[0], p[1], "#f43f5e");
    ant = p;
  }
}

async function viagemDela() {
  const ov = $("#viagem");
  if (!ov.hidden) return;
  const c = ov.querySelector(".viagem-fx"), g = c.getContext("2d");
  const card = ov.querySelector(".viagem-card"), km = ov.querySelector(".viagem-km");
  const pinEla = ov.querySelector(".viagem-pin.ela"), pinEle = ov.querySelector(".viagem-pin.ele");
  const tiete = ov.querySelector(".viagem-tiete"), vitoria = ov.querySelector(".viagem-cidade.vitoria");
  c.width = VIAGEM.W; c.height = VIAGEM.H;
  const pct = ([x, y]) => [`${(x / VIAGEM.W) * 100}%`, `${(y / VIAGEM.H) * 100}%`];
  const posicionar = (el, p) => { const [l, t] = pct(p); el.style.left = l; el.style.top = t; };
  posicionar(pinEla, VIAGEM.pancas);
  posicionar(pinEle, VIAGEM.campo);
  posicionar(tiete, VIAGEM.tiete);
  posicionar(vitoria, VIAGEM.vitoria);
  [pinEla, pinEle, tiete, vitoria].forEach((el) => el.classList.remove("visivel", "chegou"));
  km.textContent = "";
  card.hidden = true;
  card.classList.remove("terminou");
  card.querySelector(".digitado").textContent = "";
  ov.classList.remove("saindo", "chegou");
  mostrar(ov);
  telaCobertaJogo = true;

  const ida = trilha(VIAGEM.ida), estrada = trilha(VIAGEM.onibus);
  const onibus = spriteMapa(ONIBUS, PALETA_ONIBUS, "#0b1030");
  const coracoes = [];
  const t0 = performance.now();
  let pular = false, chegou = false, fim = false;
  // segundos: os pins, o fio, ela indo até Vitória, a parada na rodoviária, o ônibus, e ele indo até a Tietê
  const T = { pins: 0.4, fio: 1.2, parte: 2.6, ida: 1.6, parada: 1.2, onibus: 5.4, ele: 1.4 };
  const embarca = T.parte + T.ida + T.parada, chega = embarca + T.onibus;
  const quadroViagem = (agora) => {
    let t = (agora - t0) / 1000;
    if (pular) t = 99;
    g.clearRect(0, 0, VIAGEM.W, VIAGEM.H);
    if (t > T.pins) { pinEla.classList.add("visivel"); pinEle.classList.add("visivel"); }
    const u1 = limitar((t - T.parte) / T.ida, 0, 1);                 // Pancas -> Vitória
    const u2 = limitar((t - embarca) / T.onibus, 0, 1);              // o ônibus: Vitória -> Tietê
    const ue = limitar((t - chega + T.ele) / T.ele, 0, 1);           // ele indo até a Tietê
    const ela = u2 > 0 ? estrada.em(u2) : u1 > 0 ? ida.em(u1) : VIAGEM.pancas;
    const ele = [VIAGEM.campo[0] + (VIAGEM.tiete[0] - VIAGEM.campo[0]) * ue, VIAGEM.campo[1] + (VIAGEM.tiete[1] - VIAGEM.campo[1]) * ue];
    posicionar(pinEla, ela);
    posicionar(pinEle, ele);
    if (u1 > 0) ida.rastro(g, u1, "#fbcfe8");                       // o rastro da viagem
    if (u2 > 0) estrada.rastro(g, u2, "#f9a8d4");
    if (u1 >= 1) vitoria.classList.add("visivel");                   // a Rodoviária de Vitória
    if (t > T.fio && u2 < 1) fioVermelho(g, ela, ele, limitar((t - T.fio) / 1.2, 0, 1));   // o fio vai encurtando
    if (u1 >= 1 && u2 < 1) g.drawImage(onibus, Math.round(ela[0] - 5), Math.round(ela[1]));   // ela vai em cima do ônibus
    const feitos = u2 > 0 ? VIAGEM.kmIda + (VIAGEM.kmTotal - VIAGEM.kmIda) * u2 : VIAGEM.kmIda * u1;
    if (!chegou) km.textContent = u1 <= 0 ? "" :
      `${Math.round(feitos).toLocaleString("pt-BR")} km` + (u1 >= 1 ? ` · embarque ${VIAGEM.embarque}` : "");
    if (u2 >= 1 && ue >= 1 && !chegou) {                             // chegaram: a Tietê
      chegou = true;
      tiete.classList.add("visivel");
      ov.classList.add("chegou");
      pinEla.classList.add("chegou"); pinEle.classList.add("chegou");
      km.textContent = "mais de 1.000 km · umas 15 h de ônibus";
      for (let i = 0; i < 18; i++)
        coracoes.push({ x: VIAGEM.tiete[0], y: VIAGEM.tiete[1] - 4, vx: (Math.random() - 0.5) * 50, vy: -15 - Math.random() * 30, vida: 1.4 + Math.random() });
    }
    for (const h of coracoes) {
      h.vida -= 1 / 60; h.x += h.vx / 60; h.y += h.vy / 60; h.vy += 0.5;
      if (h.vida > 0) { g.globalAlpha = Math.min(1, h.vida); g.drawImage(SPRITES.coracao, Math.round(h.x - 4), Math.round(h.y - 4)); }
    }
    g.globalAlpha = 1;
    if (!fim) requestAnimationFrame(quadroViagem);
  };
  requestAnimationFrame(quadroViagem);

  await espera(900);
  mostrar(card);
  await espera(250);
  const escrita = digitar(card.querySelector(".digitado"), VIAGEM.texto, 30);
  escrita.promessa.then(() => card.classList.add("terminou"));
  for (;;) {
    await esperarClique(ov);
    if (!escrita.completo || !chegou) { escrita.completar(); pular = true; await espera(60); continue; }
    break;
  }
  fim = true;
  telaCobertaJogo = false;
  ov.classList.add("saindo");
  await espera(650);
  ov.hidden = true;
  ov.classList.remove("saindo");
}
$(".bilhete-viagem").addEventListener("click", (e) => { e.currentTarget.blur(); viagemDela(); });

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

FOTO_BANHEIRA.addEventListener("load", prepararLuzes, { once: true });
FOTO_QUARTO.addEventListener("load", prepararLuzesQuarto, { once: true });
desenharEnvelope($(".previsao-icone"), 0);              // a previsão lacrada, no convite
{
  const sim = diaDoSim(false);                           // ela já disse sim neste aparelho?
  if (sim) {
    const n = diasAteHoje(dataDeISO(sim));
    const casa = $(".convite-casa");
    casa.textContent = n > 0 ? `Namorando há ${n} ${n === 1 ? "dia" : "dias"} ♥` : "Namorando desde hoje ♥";
    casa.hidden = false;
    $("#comecar span").textContent = "Reviver";
    $(".previsao-lacrada").hidden = true;                // ela já conhece a previsão (ela ainda abre no final)
  }
}
new Image().src = "img/liberdade.jpg";                 // as lembranças já vão carregando
FOTO_QUARTO.src = "img/quarto.jpg";
FOTO_BANHEIRA.src = "img/banheira.jpg";

const imagem = $("#cena");
const comecar = () => {
  document.body.classList.add("pronto");
  roteiro();
};
if (imagem.complete && imagem.naturalWidth) comecar();
else { imagem.addEventListener("load", comecar, { once: true }); imagem.addEventListener("error", comecar, { once: true }); }
