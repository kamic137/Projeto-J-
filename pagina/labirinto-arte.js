// Labirinto da Tietê: a arte em pixel (os andares, o casal e o Uber), toda desenhada no canvas.
// Só desenho: os mapas e a lógica ficam em labirinto.js, e o jogo em app.js.
// Visão de cima em 3/4: paredes com topo e face da frente, piso com textura, objetos com sombra
// e luzes com halo. Cada andar é desenhado uma vez (fundo + "frente" de cada linha).
const ARTE_LAB = (() => {
  const C = 16;                              // a casa tem 16 x 16 px
  const COLS = 11, LINHAS = 17;
  const W = C * COLS, H = C * LINHAS;        // a tela interna: 176 x 272
  const FACE = 10;                           // altura da face da frente das paredes
  const BORDA = 4;                           // a borda (capa) do topo das paredes
  const LABIO = 2;                           // o topo das paredes de baixo sobe um pouco sobre o piso

  // ------------------------------------------------------------------ utilitários
  function tela(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function ret(g, x, y, w, h, cor) { g.fillStyle = cor; g.fillRect(x, y, w, h); }
  function semente(n) {                      // aleatório repetível: o mesmo andar sai sempre igual
    let s = n >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }
  function elipse(g, cx, cy, rx, ry, cor, a = 1) {   // elipse de pixels (sem serrilhado borrado)
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = cor;
    for (let dy = -ry; dy <= ry; dy++) {
      const meia = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))));
      if (meia > 0) g.fillRect(Math.round(cx - meia), Math.round(cy + dy), meia * 2, 1);
    }
    g.restore();
  }
  function sombra(g, cx, cy, rx, ry, a = 0.34) { elipse(g, cx, cy, rx, ry, "#06030e", a); }
  function halo(g, x, y, r, cor, forca = 0.3, achatado = 0.8) {   // luz em anéis, somando cor
    g.save();
    g.globalCompositeOperation = "lighter";
    for (let i = 4; i >= 1; i--) elipse(g, x, y, Math.round((r * i) / 4), Math.round((r * i * achatado) / 4), cor, forca / 4);
    g.restore();
  }
  function pixels(g, x, y, linhas, paleta, espelhar = false) {    // mapa de letras -> pixels
    const larg = linhas[0].length;
    for (let l = 0; l < linhas.length; l++)
      for (let k = 0; k < linhas[l].length; k++) {
        const ch = linhas[l][k];
        if (ch === "." || !paleta[ch]) continue;
        g.fillStyle = paleta[ch];
        g.fillRect(x + (espelhar ? larg - 1 - k : k), y + l, 1, 1);
      }
  }

  // letrinhas de 5 px de altura para as placas
  const LETRAS = {
    T: ["###", ".#.", ".#.", ".#.", ".#."],
    A: [".#.", "#.#", "###", "#.#", "#.#"],
    X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
    I: ["#", "#", "#", "#", "#"],
    P: ["##.", "#.#", "##.", "#..", "#.."],
    M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
    G: [".##", "#..", "#.#", "#.#", ".##"],
    U: ["#.#", "#.#", "#.#", "#.#", "###"],
    C: [".##", "#..", "#..", "#..", ".##"],
    H: ["#.#", "#.#", "###", "#.#", "#.#"],
    E: ["###", "#..", "##.", "#..", "###"],
    F: ["###", "#..", "##.", "#..", "#.."],
  };
  function texto(g, x, y, s, cor) {
    let cx = x;
    for (const ch of s) {
      const L = LETRAS[ch];
      for (let l = 0; l < 5; l++) for (let k = 0; k < L[l].length; k++) if (L[l][k] === "#") ret(g, cx + k, y + l, 1, 1, cor);
      cx += L[0].length + 1;
    }
  }

  // ------------------------------------------------------------------ os dois (11 x 22 cada)
  // Kami: pele morena, cabelo preto cacheado, bigode e cavanhaque, tatuagens, corrente, regata
  // branca, calça escura e tênis branco. Tsunade: pele clara, cabelo escuro liso no ombro, regata
  // branca, jeans claro e unhas vinho. O = contorno.
  const PALETA_KAMI = {
    o: "#1a1022", H: "#191215", h: "#3e2c33", S: "#b5774d", s: "#8c5636", E: "#1a1012", M: "#20151a",
    T: "#4a3946", C: "#e9dfb8", W: "#f6f3ee", w: "#c6bfd8", P: "#2c2b40", p: "#1c1b2b", N: "#f4f2f7", n: "#a9a4bd",
  };
  const PALETA_TSUNADE = {
    o: "#1a1022", H: "#2a1a1d", h: "#56393a", S: "#f5d4bd", s: "#dfb196", E: "#24161a", B: "#f2a3b0", L: "#c46a7c",
    W: "#f6f3ee", w: "#c6bfd8", P: "#9dbfe6", p: "#7097c6", N: "#f4f2f7", n: "#a9a4bd", V: "#6e1630",
  };
  const CORPOS = {
    kami: {
      baixo: [
        "..o.ooo.o..",
        ".oHohHhoHo.",
        "oHhHHHHHhHo",
        "oHHhHHHhHHo",
        "oHSSSSSSSHo",
        "oHSESSSESHo",
        ".oSSSsSSSo.",
        ".oSsMMMsSo.",
        "..oSSMSSo..",
        "...oTSTo...",
        ".ooSCWCSoo.",
        "oSTWWCWWTSo",
        "oTSWWWWWSTo",
        "oSTWWWWWwSo",
        "oSswWWWwwso",
        "oSoPPPPPoSo",
      ],
      cima: [
        "...o.o.o...",
        "..oHoHoHo..",
        ".oHhHHHhHo.",
        "oHHHhHhHHHo",
        "oHhHHhHHhHo",
        "oHHhHHHhHHo",
        ".oHHHhHHHo.",
        ".oHhHHHhHo.",
        "..oSSSSSo..",
        "...oTTTo...",
        ".ooSWWWSoo.",
        "oSTWWWWWTSo",
        "oTSWWWWWSTo",
        "oSTWWWWWwSo",
        "oSswWWWwwso",
        "oSoPPPPPoSo",
      ],
      lado: [
        "..o.oo.o...",
        ".oHHhHHHo..",
        "oHhHHHHHHo.",
        "oHHHhHHhHHo",
        "oHhHHHHSSo.",
        "oHHHsSSESo.",
        ".oHHSSSSSSo",
        ".oHSSSMMMo.",
        "..oSSSSMo..",
        "...oTSSo...",
        "...oWWWWo..",
        "..oWWSTWo..",
        "..oWWTSwo..",
        "..oWWSTwo..",
        "..oWwSSwo..",
        "..oPPSSpo..",
      ],
    },
    tsunade: {
      baixo: [
        "...........",
        "...ooooo...",
        "..oHHhHHo..",
        ".oHHHhHHHo.",
        ".oHHHSHHHo.",
        ".oHSSSSSHo.",
        ".oHESSSEHo.",
        ".oHBSsSBHo.",
        ".oHSSLSSHo.",
        ".oHHoSoHHo.",
        ".oHoSWSoHo.",
        "oSHWWWWWHSo",
        "oSoWWWWWoSo",
        "oSoWWWWWoSo",
        "oSowWWWwoSo",
        "oVoPPPPPoVo",
      ],
      cima: [
        "...........",
        "...ooooo...",
        "..oHHhHHo..",
        ".oHHHhHHHo.",
        ".oHhHHHhHo.",
        ".oHHHhHHHo.",
        ".oHHHHHhHo.",
        ".oHhHHHHHo.",
        ".oHHHhHHHo.",
        ".oHHHHHHHo.",
        ".ohHoSoHho.",
        "oSHWWWWWHSo",
        "oSoWWWWWoSo",
        "oSoWWWWWoSo",
        "oSowWWWwoSo",
        "oVoPPPPPoVo",
      ],
      lado: [
        "...........",
        "...ooooo...",
        "..oHHHhHo..",
        ".oHHhHHHHo.",
        ".oHHHHHHSo.",
        ".oHHHHSESo.",
        ".oHHHHSSSSo",
        ".oHHHHSSBo.",
        ".oHHHHoSo..",
        ".oHHHoSo...",
        "..oHoWWWo..",
        "..oWWSWWo..",
        "..oWWSWwo..",
        "..oWWSWwo..",
        "..owWSWwo..",
        "..oPPVPpo..",
      ],
    },
  };
  const PERNAS = {       // 6 linhas, quadro 0 (parado), 1 e 2 (passos)
    frente: [
      ["..oPPPPPo..", "..oPPpPPo..", "..oPPoPPo..", "..oPpoPpo..", "..oNNoNNo..", "..ooo.ooo.."],
      ["..oPPPPPo..", "..oPPpPPo..", "..oPPoPPo..", "..oPpoNNo..", "..oNNoooo..", "..ooo......"],
      ["..oPPPPPo..", "..oPPpPPo..", "..oPPoPPo..", "..oNNoPpo..", "..ooooNNo..", "......ooo.."],
    ],
    lado: [
      ["...oPPPpo..", "...oPPPpo..", "...oPPPpo..", "...oPPpo...", "...oNNNNo..", "...ooooo..."],
      ["...oPPPpo..", "..oPPopPPo.", "..oPo..oPo.", ".oPo...oPo.", ".oNNo..oNNo", ".ooo...ooo."],
      ["...oPPPpo..", "...oPPPo...", "...oPpPo...", "..oPo.oPo..", "..oNNooNNo.", "..ooo.ooo.."],
    ],
  };

  function pessoa(quem, vista, quadro) {
    const c = tela(11, 22), g = c.getContext("2d");
    const paleta = quem === "kami" ? PALETA_KAMI : PALETA_TSUNADE;
    const sobe = quadro ? 1 : 0;                         // no passo o corpo sobe 1 px
    pixels(g, 0, -sobe, CORPOS[quem][vista], paleta);
    pixels(g, 0, 16, PERNAS[vista === "lado" ? "lado" : "frente"][quadro], paleta);
    if (sobe) pixels(g, 0, 15, [CORPOS[quem][vista][15]], paleta);   // tapa o vão da cintura
    return c;
  }

  // o casal pronto, por direção e quadro: { c, ox, oy } (deslocamento a partir da casa)
  const casal = {};
  function montarCasal(direcao, quadro) {
    const outro = quadro === 1 ? 2 : quadro === 2 ? 1 : 0;   // os passos dos dois se alternam
    const lado = direcao === "esquerda" || direcao === "direita";
    const c = tela(22, 26), g = c.getContext("2d");
    if (!lado) {
      const vista = direcao === "baixo" ? "baixo" : "cima";
      const kami = pessoa("kami", vista, quadro), tsu = pessoa("tsunade", vista, outro);
      // de frente: ele à esquerda dela; de costas, à direita (os dois viram juntos)
      const [xk, xt] = direcao === "baixo" ? [1, 10] : [10, 1];
      g.drawImage(kami, xk, 2);
      g.drawImage(tsu, xt, 3);
      // as mãos dadas no meio
      const mao = 10;
      ret(g, mao, 17, 2, 1, PALETA_KAMI.S);
      ret(g, mao + 1, 18, 1, 1, PALETA_TSUNADE.S);
      ret(g, mao, 18, 1, 1, PALETA_KAMI.s);
      ret(g, mao + 1, 17, 1, 1, PALETA_TSUNADE.V);
    } else {
      // de lado: ela um pouco atrás e acima (do outro lado dele), de mãos dadas por trás
      const tsu = pessoa("tsunade", "lado", outro), kami = pessoa("kami", "lado", quadro);
      g.drawImage(tsu, 9, 0);
      g.drawImage(kami, 3, 3);
      ret(g, 11, 18, 2, 1, PALETA_TSUNADE.S);              // as mãos dadas entre os dois
      ret(g, 11, 19, 1, 1, PALETA_KAMI.S);
      ret(g, 13, 18, 1, 1, PALETA_TSUNADE.V);
    }
    if (direcao === "esquerda") {                          // de lado, a esquerda é o espelho
      const e = tela(22, 26), ge = e.getContext("2d");
      ge.translate(22, 0); ge.scale(-1, 1); ge.drawImage(c, 0, 0);
      return { c: e, ox: -3, oy: -11 };
    }
    return { c, ox: -3, oy: -11 };
  }
  function desenharCasal(g, x, y, direcao = "baixo", quadro = 0) {
    const k = direcao + quadro;
    if (!casal[k]) casal[k] = montarCasal(direcao, quadro);
    const lado = direcao === "esquerda" || direcao === "direita";
    sombra(g, Math.round(x) + 8, Math.round(y) + 14, lado ? 7 : 9, 2, 0.4);
    g.drawImage(casal[k].c, Math.round(x) + casal[k].ox, Math.round(y) + casal[k].oy);
  }

  // ------------------------------------------------------------------ o Uber: sedã preto, sem logo
  // de lado, indo para a direita; (x, y) é o canto de cima à esquerda (34 x 17)
  function desenharSeda(g, x, y, alerta = false, roda = 0) {
    x = Math.round(x); y = Math.round(y);
    const o = "#06040c", preto = "#18151f", sombraCarro = "#0e0c15", ombro = "#4c4672", reflexo = "#2e2944";
    const ceu = "#6a5f9a", cromo = "#a9a4c4", vidro = "#25304e", vidroCeu = "#8c7fc0", vidroSol = "#f6a6c8";
    // o facho dos faróis na rua, à frente
    g.save();
    g.globalCompositeOperation = "lighter";
    const facho = g.createRadialGradient(x + 40, y + 11, 0, x + 40, y + 11, 16);
    facho.addColorStop(0, "rgba(255, 240, 190, 0.32)");
    facho.addColorStop(1, "rgba(255, 240, 190, 0)");
    g.fillStyle = facho;
    g.fillRect(x + 24, y - 5, 34, 32);
    g.restore();
    sombra(g, x + 17, y + 15, 18, 2, 0.55);
    // a cabine: vidro de trás inclinado, teto e para-brisa
    for (let j = 0; j < 6; j++) {
      const e = x + 11 - j, d = x + 22 + Math.round(j * 0.9);
      ret(g, e - 1, y + j, d - e + 3, 1, o);
      if (j === 0) { ret(g, e, y, d - e + 1, 1, "#5a5486"); continue; }
      ret(g, e, y + j, d - e + 1, 1, vidro);
      ret(g, e, y + j, 1, 1, vidroCeu);                    // a borda do vidro pega o céu
    }
    ret(g, x + 12, y + 1, 9, 1, "#3a3456");               // o teto (de cima, mais escuro)
    ret(g, x + 17, y + 1, 1, 5, o);                       // a coluna do meio
    ret(g, x + 13, y + 2, 3, 1, vidroCeu); ret(g, x + 14, y + 3, 2, 1, vidroSol);   // o pôr do sol no vidro
    ret(g, x + 20, y + 2, 3, 1, vidroCeu); ret(g, x + 21, y + 3, 2, 1, vidroSol); ret(g, x + 22, y + 4, 2, 1, vidroCeu);
    // a lataria
    ret(g, x + 1, y + 6, 32, 1, o);
    ret(g, x, y + 7, 34, 7, o);
    ret(g, x + 1, y + 7, 32, 6, preto);
    ret(g, x + 2, y + 7, 30, 1, ombro);                   // o brilho do ombro
    ret(g, x + 3, y + 7, 8, 1, ceu); ret(g, x + 24, y + 7, 6, 1, ceu);
    ret(g, x + 1, y + 9, 32, 1, reflexo);                 // o reflexo da rua na porta
    ret(g, x + 6, y + 9, 10, 1, "#3c3658"); ret(g, x + 19, y + 9, 8, 1, "#3c3658");
    ret(g, x + 2, y + 10, 30, 1, cromo);                  // o friso cromado
    ret(g, x + 1, y + 11, 32, 2, sombraCarro);
    ret(g, x + 17, y + 7, 1, 5, o);                       // as portas e as maçanetas
    ret(g, x + 26, y + 7, 1, 4, o);
    ret(g, x + 13, y + 8, 2, 1, cromo); ret(g, x + 22, y + 8, 2, 1, cromo);
    ret(g, x + 27, y + 6, 4, 1, o); ret(g, x + 27, y + 6, 3, 1, ombro);   // o capô
    ret(g, x + 3, y + 6, 5, 1, o); ret(g, x + 4, y + 6, 4, 1, ombro);     // o porta-malas
    // os faróis e as lanternas
    ret(g, x + 32, y + 8, 2, 2, "#fff6d0"); ret(g, x + 31, y + 8, 1, 1, "#ffe28a");
    ret(g, x, y + 8, 2, 2, "#e0303f"); ret(g, x + 2, y + 8, 1, 1, "#ff7a86");
    if (alerta) {                                         // o pisca-alerta
      ret(g, x + 31, y + 7, 2, 1, "#ffb020"); ret(g, x + 1, y + 7, 2, 1, "#ffb020");
      halo(g, x + 32, y + 8, 9, "#ffb020", 0.6);
      halo(g, x + 1, y + 8, 9, "#ffb020", 0.6);
    }
    // as rodas, nas caixas de roda
    for (const rx of [x + 7, x + 27]) {
      elipse(g, rx, y + 12, 5, 2, o);
      elipse(g, rx, y + 13, 4, 3, o);
      elipse(g, rx, y + 13, 3, 2, "#24212e");
      ret(g, rx - 1, y + 12, 2, 2, roda % 2 ? "#b6b2cc" : "#8a86a0");
      ret(g, rx + (roda % 2 ? -2 : 1), y + 13, 1, 1, "#5a5670");
    }
  }

  // ------------------------------------------------------------------ temas dos andares
  const TEMAS = [
    { // Piso 1 · Plataformas: concreto azulado, luz fria
      vazio: "#0a0d1c", vazioPonto: "#111733",
      topo: "#4a5a80", topoClaro: "#7586b0", topoEscuro: "#28314f",
      face: "#35425f", faceClaro: "#4c5b80", faceEscuro: "#212940", faixa: "#3a78c8", faixaClara: "#8ab8f0",
      piso: ["#57647f", "#5b6884", "#535f7a"], pisoClaro: "#6b7995", pisoEscuro: "#48536f", rejunte: "#404a64",
      asfalto: "#363c52", asfaltoClaro: "#444b63", asfaltoEscuro: "#2c3144",
      luz: "#9fcfff", tinta: null,
    },
    { // Piso 2 · Saguão: piso claro e luz quente
      vazio: "#140c1a", vazioPonto: "#21142a",
      topo: "#8b6c5c", topoClaro: "#b8937c", topoEscuro: "#523a35",
      face: "#9c7765", faceClaro: "#b89180", faceEscuro: "#6c4f45", faixa: "#5b3b30", faixaClara: "#86604f",
      piso: ["#d6c8b0", "#cfc0a7", "#dacdb6"], pisoClaro: "#e8dcc6", pisoEscuro: "#b9a98f", rejunte: "#ad9d84",
      luz: "#ffcf8a", tinta: null,
    },
    { // Térreo · Rua: fim de tarde roxo, postes acesos
      vazio: "#0d0818", vazioPonto: "#1a1030",
      topo: "#5d4b80", topoClaro: "#8a74b0", topoEscuro: "#33264f",
      face: "#4a3c68", faceClaro: "#5f4e82", faceEscuro: "#2e2447", faixa: "#3a2d55", faixaClara: "#6e5c94",
      piso: ["#776a98", "#72658f", "#7b6e9c"], pisoClaro: "#9184b4", pisoEscuro: "#62557f", rejunte: "#574b74",
      calcada: ["#8a80a6", "#857ba1", "#8f85ab"], calcadaClara: "#a39ac0",
      asfalto: "#2c2640", asfaltoClaro: "#383052", asfaltoEscuro: "#221d33",
      luz: "#ffb070", tinta: "#cdb8ee",
    },
  ];

  // ------------------------------------------------------------------ peças do cenário
  const ehParede = (A, x, y) => {
    if (x < 0 || y < 0 || x >= COLS || y >= LINHAS) return true;
    if (A === LAB.ANDARES[2] && (y >= 14)) return false;   // no Térreo a rua atravessa a tela
    return A.mapa[y][x] === "#";
  };

  function chaoBase(g, T, X, Y, rnd, andar, cx, cy) {
    if (andar === 0) {                                   // lajes de concreto
      ret(g, X, Y, C, C, T.piso[(rnd() * 3) | 0]);
      ret(g, X, Y, C, 1, T.rejunte); ret(g, X, Y, 1, C, T.rejunte);
      ret(g, X + 1, Y + 1, C - 1, 1, T.pisoClaro);
      for (let i = 0; i < 7; i++) ret(g, X + 1 + ((rnd() * 15) | 0), Y + 2 + ((rnd() * 14) | 0), 1, 1, rnd() < 0.6 ? T.pisoEscuro : T.pisoClaro);
      if (rnd() < 0.2) {                                 // uma rachadura
        let px = X + 3 + ((rnd() * 9) | 0), py = Y + 3 + ((rnd() * 8) | 0);
        for (let i = 0; i < 4; i++) { ret(g, px, py, 1, 1, T.rejunte); px += rnd() < 0.5 ? 1 : 0; py += 1; }
      }
    } else if (andar === 1) {                            // granito claro em xadrez, polido
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const cor = (cx * 2 + i + cy * 2 + j) % 2 ? T.piso[0] : T.piso[2];
        ret(g, X + i * 8, Y + j * 8, 8, 8, cor);
        ret(g, X + i * 8, Y + j * 8, 8, 1, T.rejunte); ret(g, X + i * 8, Y + j * 8, 1, 8, T.rejunte);
        ret(g, X + i * 8 + 1, Y + j * 8 + 1, 3, 1, T.pisoClaro);
        ret(g, X + i * 8 + 1, Y + j * 8 + 2, 1, 1, T.pisoClaro);
      }
      for (let i = 0; i < 3; i++) ret(g, X + 1 + ((rnd() * 15) | 0), Y + 1 + ((rnd() * 15) | 0), 1, 1, T.pisoEscuro);
    } else if (cx <= 5 && cy < 14) {                     // Térreo, lá dentro: pedra polida em xadrez
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const cor = (cx * 2 + i + cy * 2 + j) % 2 ? T.piso[0] : T.piso[2];
        ret(g, X + i * 8, Y + j * 8, 8, 8, cor);
        ret(g, X + i * 8, Y + j * 8, 8, 1, T.rejunte); ret(g, X + i * 8, Y + j * 8, 1, 8, T.rejunte);
        ret(g, X + i * 8 + 1, Y + j * 8 + 1, 2, 1, T.pisoClaro);
      }
      for (let i = 0; i < 3; i++) ret(g, X + 1 + ((rnd() * 15) | 0), Y + 1 + ((rnd() * 15) | 0), 1, 1, T.pisoEscuro);
    } else {                                             // Térreo, lá fora: calçada de concreto
      ret(g, X, Y, C, C, T.calcada[(rnd() * 3) | 0]);
      ret(g, X, Y, C, 1, T.rejunte); ret(g, X, Y, 1, C, T.rejunte);
      ret(g, X + 1, Y + 1, C - 1, 1, T.calcadaClara);
      for (let i = 0; i < 6; i++) ret(g, X + 1 + ((rnd() * 15) | 0), Y + 2 + ((rnd() * 14) | 0), 1, 1, rnd() < 0.6 ? T.pisoEscuro : T.calcadaClara);
      if (rnd() < 0.25) { const gx = X + 1 + ((rnd() * 13) | 0); ret(g, gx, Y + 1, 1, 2, "#3d6a5a"); ret(g, gx + 1, Y + 1, 1, 1, "#5a8a6a"); }
    }
  }

  function asfalto(g, T, X, Y, w, h, rnd) {
    ret(g, X, Y, w, h, T.asfalto);
    for (let i = 0; i < (w * h) / 14; i++) ret(g, X + ((rnd() * w) | 0), Y + ((rnd() * h) | 0), 1, 1, rnd() < 0.5 ? T.asfaltoClaro : T.asfaltoEscuro);
  }

  function pisoTatil(g, x, y, w, h) {                    // a faixa amarela de alerta
    ret(g, x, y, w, h, "#d9a92e");
    for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j += 2) ret(g, x + i, y + j, 1, 1, "#f2cc5a");
  }

  // o topo e a face de uma casa de parede
  function parede(g, A, T, cx, cy, estilo = "parede") {
    const X = cx * C, Y = cy * C;
    const aberto = (dx, dy) => !ehParede(A, cx + dx, cy + dy);
    const N = aberto(0, -1), S = aberto(0, 1), Oe = aberto(-1, 0), L = aberto(1, 0);
    const fimTopo = S ? C - FACE : C;
    if (estilo === "sebe") return sebe(g, T, X, Y, N, S, Oe, L, fimTopo, cx, cy);
    if (estilo === "canteiro") return canteiro(g, T, X, Y, N, S, Oe, L, fimTopo, cx, cy);
    ret(g, X, Y, C, fimTopo, T.vazio);
    for (let i = 0; i < 3; i++) ret(g, X + ((cx * 7 + cy * 3 + i * 5) % 14) + 1, Y + ((cx * 5 + cy * 11 + i * 7) % 12) + 1, 1, 1, T.vazioPonto);
    // a capa de pedra na beira de cada lado aberto
    const capa = (x, y, w, h) => ret(g, x, y, w, h, T.topo);
    if (Oe) { capa(X, Y, BORDA, fimTopo); ret(g, X, Y, 1, fimTopo, T.topoClaro); ret(g, X + BORDA, Y, 1, fimTopo, T.topoEscuro); }
    if (L) { capa(X + C - BORDA, Y, BORDA, fimTopo); ret(g, X + C - 1, Y, 1, fimTopo, T.topoClaro); ret(g, X + C - BORDA - 1, Y, 1, fimTopo, T.topoEscuro); }
    if (S) {
      capa(X, Y + fimTopo - BORDA, C, BORDA);
      ret(g, X, Y + fimTopo - BORDA - 1, C, 1, T.topoEscuro);
      ret(g, X, Y + fimTopo - 1, C, 1, T.topoClaro);
      if (Oe) ret(g, X, Y + fimTopo - BORDA - 1, 1, BORDA + 1, T.topoClaro);
      if (L) ret(g, X + C - 1, Y + fimTopo - BORDA - 1, 1, BORDA + 1, T.topoClaro);
    }
    // cantos de dentro (só a diagonal aberta)
    const quina = (dx, dy, x, y) => { if (!aberto(dx, 0) && !aberto(0, dy) && aberto(dx, dy)) { capa(x, y, BORDA, BORDA); ret(g, x, y, BORDA, 1, T.topoClaro); } };
    quina(-1, -1, X, Y); quina(1, -1, X + C - BORDA, Y);
    if (!S) { quina(-1, 1, X, Y + C - BORDA); quina(1, 1, X + C - BORDA, Y + C - BORDA); }
    // as juntas das pedras da capa
    for (let i = 3 + ((cx + cy) % 2) * 3; i < C - 1; i += 6) {
      if (S) ret(g, X + i, Y + fimTopo - BORDA, 1, BORDA - 1, T.topoEscuro);
    }
    for (let j = 3 + ((cx + cy) % 2) * 3; j < fimTopo - 1; j += 6) {
      if (Oe) ret(g, X + 1, Y + j, BORDA - 1, 1, T.topoEscuro);
      if (L) ret(g, X + C - BORDA, Y + j, BORDA - 1, 1, T.topoEscuro);
    }
    if (N) {                                             // o lábio: o topo da parede da frente sobe sobre o piso
      ret(g, X, Y - LABIO, C, BORDA + LABIO - 1, T.topo);
      ret(g, X, Y - LABIO, C, 1, T.topoClaro);
      ret(g, X, Y + BORDA - 1, C, 1, T.topoEscuro);
      for (let i = 2 + (cx % 2) * 3; i < C; i += 6) ret(g, X + i, Y - LABIO + 1, 1, BORDA + LABIO - 2, T.topoEscuro);
      if (Oe) ret(g, X, Y - LABIO, 1, BORDA + LABIO, T.topoClaro);
      if (L) ret(g, X + C - 1, Y - LABIO, 1, BORDA + LABIO, T.topoClaro);
    }
    if (S) faceParede(g, T, X, Y + fimTopo, cx, cy, A);
  }

  function faceParede(g, T, X, Y, cx, cy, A) {          // a face da frente: FACE px de altura
    ret(g, X, Y, C, FACE, T.face);
    ret(g, X, Y, C, 1, T.faceClaro);
    if (T === TEMAS[0]) {                                // painéis de concreto com a faixa azul
      ret(g, X, Y + 3, C, 2, T.faixa);
      ret(g, X, Y + 3, C, 1, T.faixaClara);
      if (cx % 2 === 0) ret(g, X + 15, Y + 1, 1, FACE - 2, T.faceEscuro);
      ret(g, X, Y + 6, C, 1, T.faceClaro);
    } else if (T === TEMAS[1]) {                         // reboco quente com rodapé de madeira
      ret(g, X, Y + 5, C, 4, T.faixa);
      ret(g, X, Y + 5, C, 1, T.faixaClara);
      for (let i = 3 + (cx % 2) * 4; i < C; i += 8) ret(g, X + i, Y + 6, 1, 3, T.faceEscuro);
    } else {                                             // tijolinho roxo
      for (let j = 0; j < 3; j++) {
        ret(g, X, Y + 2 + j * 3, C, 1, T.faceEscuro);
        for (let i = (j + cx) % 2 ? 2 : 6; i < C; i += 8) ret(g, X + i, Y + 3 + j * 3, 1, 2, T.faceEscuro);
      }
    }
    ret(g, X, Y + FACE - 1, C, 1, T.faceEscuro);
    const ab = (dx) => !ehParede(A, cx + dx, cy) && ehParede(A, cx + dx, cy + 1);
    if (ab(-1)) ret(g, X, Y, 1, FACE, T.faceClaro);
    if (ab(1)) ret(g, X + C - 1, Y, 1, FACE, T.faceEscuro);
  }

  function sebe(g, T, X, Y, N, S, Oe, L, fimTopo, cx, cy) {   // muro baixo com folhagem roxa
    const fol = ["#3a2a5e", "#4c3778", "#634a96", "#7d62b0"];
    ret(g, X, Y, C, fimTopo, fol[0]);
    const rnd = semente(cx * 31 + cy * 17 + 5);
    for (let i = 0; i < 14; i++) {
      const px = X + ((rnd() * 14) | 0), py = Y + ((rnd() * Math.max(1, fimTopo - 3)) | 0);
      elipse(g, px + 1, py + 1, 2, 1, fol[1]);
      ret(g, px, py, 2, 1, fol[2]);
      if (rnd() < 0.4) ret(g, px + 1, py, 1, 1, fol[3]);
    }
    if (N) { ret(g, X, Y - LABIO, C, LABIO + 1, fol[1]); for (let i = 1; i < C; i += 3) ret(g, X + i, Y - LABIO, 2, 1, fol[2]); }
    if (S) {
      ret(g, X, Y + fimTopo, C, FACE, "#4a405e");           // a mureta de pedra
      ret(g, X, Y + fimTopo, C, 1, "#6c6284");
      for (let j = 0; j < 3; j++) for (let i = (j % 2) * 4; i < C; i += 8) ret(g, X + i, Y + fimTopo + 2 + j * 3, 1, 2, "#352d47");
      for (let j = 0; j < 3; j++) ret(g, X, Y + fimTopo + 1 + j * 3, C, 1, "#352d47");
      for (let i = 0; i < C; i += 2) ret(g, X + i, Y + fimTopo, 1, 1 + ((i * 7 + cx) % 3), fol[1]);   // folhas caindo
    }
  }

  function canteiro(g, T, X, Y, N, S, Oe, L, fimTopo, cx, cy) {  // canteiro com grama
    ret(g, X, Y, C, fimTopo, "#2c4a50");
    const rnd = semente(cx * 13 + cy * 29 + 1);
    for (let i = 0; i < 10; i++) ret(g, X + ((rnd() * 15) | 0), Y + ((rnd() * fimTopo) | 0), 1, 2, rnd() < 0.5 ? "#3d6a6a" : "#22393f");
    const borda = "#7a6d96", bordaClara = "#a596c4";
    if (Oe) { ret(g, X, Y, 2, fimTopo, borda); ret(g, X, Y, 1, fimTopo, bordaClara); }
    if (L) { ret(g, X + C - 2, Y, 2, fimTopo, borda); ret(g, X + C - 1, Y, 1, fimTopo, bordaClara); }
    if (N) { ret(g, X, Y - LABIO, C, LABIO + 2, borda); ret(g, X, Y - LABIO, C, 1, bordaClara); }
    if (S) {
      ret(g, X, Y + fimTopo - 2, C, 2, borda); ret(g, X, Y + fimTopo - 2, C, 1, bordaClara);
      ret(g, X, Y + fimTopo, C, FACE, "#4a405e");
      ret(g, X, Y + fimTopo, C, 1, "#6c6284");
      for (let j = 0; j < 3; j++) ret(g, X, Y + fimTopo + 3 + j * 3, C, 1, "#352d47");
    }
  }

  // ------------------------------------------------------------------ objetos
  function luminaria(g, x, y, cor) {                     // arandela na face da parede
    ret(g, x - 2, y, 5, 3, "#1b1626");
    ret(g, x - 1, y + 1, 3, 1, "#fffbe8");
    ret(g, x - 2, y + 3, 5, 1, cor);
  }

  function cadeiras(g, X, Y, n, cor, corEscura, corClara) {   // fileira de assentos encostada na parede
    const w = n * 5 - 1;
    sombra(g, X + w / 2, Y + 10, w / 2 + 1, 2, 0.32);
    ret(g, X, Y + 7, w, 1, "#2a2640");                    // a barra de metal
    ret(g, X + 1, Y + 8, 1, 2, "#2a2640"); ret(g, X + w - 2, Y + 8, 1, 2, "#2a2640");
    for (let i = 0; i < n; i++) {
      const sx = X + i * 5;
      ret(g, sx, Y, 4, 4, corEscura);                     // o encosto
      ret(g, sx, Y, 4, 1, cor);
      ret(g, sx + 1, Y + 1, 2, 1, corClara);
      ret(g, sx, Y + 4, 4, 2, cor);                       // o assento
      ret(g, sx, Y + 4, 4, 1, corClara);
      ret(g, sx, Y + 6, 4, 1, corEscura);
    }
  }

  function banco(g, X, Y, w, cor, corEscura) {           // banco de madeira (ripas)
    sombra(g, X + w / 2, Y + 10, w / 2, 2, 0.3);
    ret(g, X, Y + 1, w, 2, corEscura);                    // encosto
    ret(g, X, Y + 1, w, 1, cor);
    ret(g, X, Y + 4, w, 2, cor);                          // assento em ripas
    ret(g, X, Y + 6, w, 2, cor);
    ret(g, X, Y + 5, w, 1, corEscura);
    ret(g, X, Y + 8, w, 1, corEscura);
    ret(g, X + 1, Y + 3, 1, 7, "#2a1d24"); ret(g, X + w - 2, Y + 3, 1, 7, "#2a1d24");
    ret(g, X + 1, Y + 4, w - 2, 1, "rgba(255,255,255,0.18)");
  }

  function cartaz(g, x, y, tipo) {                        // cartaz na face da parede (10 x 7)
    ret(g, x - 1, y - 1, 12, 9, "#120c1c");
    if (tipo === "praia") {                               // propaganda de viagem: o mar de Vitória
      ret(g, x, y, 10, 3, "#ffb36b"); ret(g, x, y, 10, 1, "#ff7aa8");
      ret(g, x + 6, y + 1, 2, 2, "#fff1a8");
      ret(g, x, y + 3, 10, 2, "#3aa0d8"); ret(g, x, y + 5, 10, 2, "#f1d9a6");
    } else if (tipo === "relogio") {                      // relógio digital
      ret(g, x, y, 10, 7, "#14101c");
      pixels(g, x + 1, y + 2, ["##..#.##", "..#.#..#", "#...#.#."], { "#": "#ff4060" });
    } else if (tipo === "mapa") {                         // mapa da rodoviária
      ret(g, x, y, 10, 7, "#e9e4f2");
      ret(g, x + 1, y + 1, 3, 2, "#7aa6e0"); ret(g, x + 5, y + 1, 4, 2, "#f2a3b0"); ret(g, x + 1, y + 4, 8, 2, "#a8d8a0");
      ret(g, x + 4, y + 3, 1, 1, "#e5243b");
    } else {                                              // pôr do sol (show)
      ret(g, x, y, 10, 7, "#7c3aed"); ret(g, x, y + 3, 10, 2, "#ec4899"); ret(g, x, y + 5, 10, 2, "#fb923c");
      ret(g, x + 3, y + 2, 4, 2, "#fde68a");
    }
    ret(g, x, y, 10, 1, "rgba(255,255,255,0.25)");
  }

  function lixeira(g, x, y) {
    sombra(g, x + 3, y + 8, 4, 1, 0.35);
    ret(g, x, y, 6, 8, "#2a3a2e");
    ret(g, x, y, 6, 2, "#4f6b55");
    ret(g, x + 1, y, 4, 1, "#7a9a80");
    ret(g, x + 1, y + 3, 1, 4, "#3d5443");
    ret(g, x + 2, y + 4, 2, 2, "#e8e0c8");                // o símbolo
  }

  function planta(g, x, y, folhas = ["#2f6b4a", "#3f8a5e", "#5fb07a"]) {
    sombra(g, x + 4, y + 13, 5, 1, 0.35);
    ret(g, x + 1, y + 8, 6, 5, "#8a5a3c");                // vaso
    ret(g, x + 1, y + 8, 6, 1, "#b07a52");
    ret(g, x + 2, y + 12, 4, 1, "#5e3a26");
    elipse(g, x + 4, y + 5, 4, 4, folhas[0]);
    elipse(g, x + 3, y + 4, 3, 2, folhas[1]);
    ret(g, x + 2, y + 2, 2, 1, folhas[2]); ret(g, x + 5, y + 4, 1, 1, folhas[2]); ret(g, x + 3, y + 6, 1, 1, folhas[2]);
  }

  function arvore(g, x, y) {                              // ipê roxo (de cima), para o canteiro; (x, y) é o pé
    sombra(g, x + 2, y + 1, 11, 3, 0.45);
    ret(g, x, y - 8, 3, 9, "#3a2630"); ret(g, x, y - 8, 1, 9, "#5a4050");
    const fol = ["#3b2763", "#553a8a", "#7254ad", "#9479cf", "#c4a8ee"];
    elipse(g, x + 1, y - 16, 13, 9, "#1e1236");
    elipse(g, x + 1, y - 16, 12, 8, fol[0]);
    elipse(g, x - 1, y - 18, 10, 6, fol[1]);
    elipse(g, x + 5, y - 15, 5, 3, fol[1]);
    elipse(g, x - 3, y - 20, 6, 3, fol[2]);
    elipse(g, x + 4, y - 19, 3, 2, fol[2]);
    for (const [a, b] of [[-6, -21], [-2, -22], [3, -20], [6, -17], [-8, -17], [0, -14], [-4, -15]]) ret(g, x + a, y + b, 2, 1, fol[3]);
    for (const [a, b] of [[-5, -22], [2, -21], [7, -16]]) ret(g, x + a, y + b, 1, 1, fol[4]);
  }

  function poste(g, x, y, alto = 26) {                    // poste de rua aceso; (x, y) é o pé
    sombra(g, x + 1, y, 3, 1, 0.45);
    ret(g, x - 1, y - 3, 4, 3, "#2a2340");
    ret(g, x, y - alto, 2, alto, "#1e1830");
    ret(g, x, y - alto, 1, alto, "#5a4e7a");
    ret(g, x - 4, y - alto - 2, 9, 3, "#1e1830");          // a luminária
    ret(g, x - 3, y - alto - 2, 7, 1, "#3a3054");
    ret(g, x - 3, y - alto + 1, 7, 1, "#fff0c8");
    ret(g, x - 2, y - alto + 2, 5, 1, "#ffd08a");
  }

  function placa(g, x, y, tipo) {                         // placa com ícone (13 x 9)
    const fundos = { M: "#1d4fb8", T: "#f3c623", E: "#1d4fb8", U: "#7c3aed", seta: "#1f7a52" };
    ret(g, x - 1, y - 1, 15, 11, "#120c1c");
    ret(g, x, y, 13, 9, fundos[tipo]);
    ret(g, x, y, 13, 1, "rgba(255,255,255,0.35)");
    if (tipo === "M") texto(g, x + 4, y + 2, "M", "#ffffff");
    if (tipo === "E") texto(g, x + 5, y + 2, "P", "#ffffff");
    if (tipo === "T") { ret(g, x, y, 13, 9, "#f3c623"); texto(g, x + 1, y + 2, "TAXI", "#1a1022"); }
    if (tipo === "U") {                                   // celular com o alfinete do mapa
      ret(g, x + 2, y + 1, 5, 7, "#f5f0ff"); ret(g, x + 3, y + 2, 3, 4, "#2b1d4a"); ret(g, x + 4, y + 7, 1, 1, "#2b1d4a");
      ret(g, x + 8, y + 2, 3, 3, "#fb7185"); ret(g, x + 9, y + 5, 1, 2, "#fb7185"); ret(g, x + 9, y + 3, 1, 1, "#ffe4e6");
    }
    if (tipo === "seta") { ret(g, x + 6, y + 2, 1, 6, "#ffffff"); ret(g, x + 5, y + 3, 3, 1, "#ffffff"); ret(g, x + 4, y + 4, 5, 1, "#ffffff"); }
  }

  function xis(g, x, y) {                                 // o ✗ vermelho na placa visitada
    const L = ["oo...oo", "oXo.oXo", ".oXoXo.", "..oXo..", ".oXoXo.", "oXo.oXo", "oo...oo"];
    pixels(g, x, y, L, { o: "#2a0610", X: "#ff3b5c" });
  }

  function escada(g, T, X, Y, sobe) {                    // degraus vistos de cima; sobem (ou descem) para o norte
    ret(g, X, Y, C, C, "#120d1e");                        // o vão da escada
    for (let i = 0; i < 5; i++) {
      // i = 0 é o degrau de baixo (perto de quem chega); clareiam subindo, escurecem descendo
      const u = i / 4;
      const tom = sobe ? 0.5 + 0.5 * u : 0.95 - 0.7 * u;
      const cor = (k) => `rgb(${Math.round((178 + k) * tom + 22)}, ${Math.round((172 + k) * tom + 18)}, ${Math.round((196 + k) * tom + 30)})`;
      const yy = Y + C - 4 - i * 3;
      ret(g, X + 3, yy, 10, 2, cor(0));                   // o piso do degrau
      ret(g, X + 3, yy, 10, 1, cor(40));                  // a quina iluminada
      ret(g, X + 3, yy + 2, 10, 1, cor(-90));             // o espelho (sombra)
    }
    // as laterais e o corrimão
    ret(g, X + 1, Y, 2, C, "#4a4560"); ret(g, X + 13, Y, 2, C, "#4a4560");
    ret(g, X + 1, Y, 1, C, "#8d88a8"); ret(g, X + 14, Y, 1, C, "#2e2a40");
    ret(g, X + 2, Y, 1, C, "#c9c6dc"); ret(g, X + 13, Y, 1, C, "#c9c6dc");
    // a setinha amarela: sobe ou desce
    const seta = ["...o...", "..oYo..", ".oYYYo.", "ooYYYoo", "..oYo..", "..oYo..", "..ooo.."];
    pixels(g, X + 5, Y + 4, sobe ? seta : [...seta].reverse(), { o: "#1a1022", Y: "#ffd34d" });
  }

  function onibus(g, X, Y, w, cor, faixa, frenteDireita) {   // ônibus de lado (w x 22)
    const o = "#0e0b18";
    sombra(g, X + w / 2, Y + 21, w / 2, 2, 0.45);
    ret(g, X, Y, w, 21, o);
    ret(g, X + 1, Y + 1, w - 2, 6, "#e9e7f0");            // o teto
    ret(g, X + 1, Y + 1, w - 2, 1, "#ffffff");
    ret(g, X + 8, Y + 2, 10, 3, "#b9b6c8"); ret(g, X + 8, Y + 2, 10, 1, "#d8d6e4");   // o ar-condicionado
    ret(g, X + w - 20, Y + 3, 6, 2, "#b9b6c8");
    ret(g, X + 1, Y + 7, w - 2, 12, cor);                 // a lateral
    ret(g, X + 1, Y + 7, w - 2, 1, "#ffffff");
    ret(g, X + 2, Y + 8, w - 4, 5, "#1c2a48");            // as janelas
    for (let i = X + 7; i < X + w - 4; i += 7) ret(g, i, Y + 8, 1, 5, cor);
    for (let i = X + 3; i < X + w - 4; i += 7) ret(g, i, Y + 8, 2, 1, "#6f8fc4");
    ret(g, X + 1, Y + 14, w - 2, 2, faixa);               // a faixa da empresa
    ret(g, X + 1, Y + 16, w - 2, 1, rgba("#000000", 0.25));
    const fx = frenteDireita ? X + w - 6 : X + 1;          // o para-brisa e a porta
    ret(g, fx, Y + 8, 5, 6, "#2a3d66"); ret(g, fx + (frenteDireita ? 3 : 1), Y + 8, 1, 3, "#8fb0e0");
    ret(g, frenteDireita ? X + w - 5 : X + 2, Y + 7, 3, 1, "#ffa726");   // o letreiro
    const px = frenteDireita ? X + w - 12 : X + 7;
    ret(g, px, Y + 9, 4, 8, "#22314f"); ret(g, px + 2, Y + 9, 1, 8, "#0e0b18");
    ret(g, frenteDireita ? X + w - 2 : X + 1, Y + 16, 1, 2, "#fff3c0");  // farol
    ret(g, frenteDireita ? X + 1 : X + w - 2, Y + 16, 1, 2, "#e0303f");  // lanterna
    for (const rx of [X + 8, X + w - 9]) {                // as rodas
      elipse(g, rx, Y + 19, 3, 2, o);
      ret(g, rx - 1, Y + 18, 2, 2, "#5a566e");
    }
    ret(g, X + 1, Y + 18, w - 2, 1, rgba("#000000", 0.3));
  }

  function carroDeCima(g, X, Y, cor, corEscura) {         // carro estacionado, de frente para cima (12 x 16)
    const o = "#0e0b18";
    sombra(g, X + 6, Y + 15, 7, 2, 0.45);
    ret(g, X, Y + 1, 12, 15, o);
    ret(g, X + 1, Y, 10, 1, o);
    ret(g, X + 1, Y + 1, 10, 14, cor);
    ret(g, X + 2, Y + 4, 8, 3, "#2b3d5c"); ret(g, X + 3, Y + 4, 2, 1, "#7d98c4");   // para-brisa
    ret(g, X + 2, Y + 7, 8, 4, corEscura);                // teto
    ret(g, X + 3, Y + 7, 6, 1, rgba("#ffffff", 0.35));
    ret(g, X + 2, Y + 11, 8, 2, "#2b3d5c");               // vidro de trás
    ret(g, X + 1, Y + 1, 2, 1, "#fff3c0"); ret(g, X + 9, Y + 1, 2, 1, "#fff3c0");   // faróis
    ret(g, X + 1, Y + 15, 10, 1, corEscura);
    ret(g, X + 1, Y + 14, 2, 1, "#e0303f"); ret(g, X + 9, Y + 14, 2, 1, "#e0303f");
  }

  function taxi(g, x, y) {                                // táxi branco parado na rua (de lado, 30 x 16)
    const o = "#0e0b18";
    sombra(g, x + 15, y + 15, 15, 2, 0.45);
    ret(g, x + 10, y - 2, 8, 3, o); ret(g, x + 11, y - 1, 6, 1, "#f3c623");   // o luminoso TÁXI
    ret(g, x + 6, y + 1, 17, 6, o); ret(g, x + 7, y + 2, 15, 4, "#2b3d5c");
    ret(g, x + 14, y + 2, 1, 4, "#e6e3ee"); ret(g, x + 8, y + 2, 3, 1, "#7d98c4");
    ret(g, x, y + 6, 30, 7, o);
    ret(g, x + 1, y + 6, 28, 6, "#e6e3ee"); ret(g, x + 1, y + 6, 28, 1, "#ffffff");
    ret(g, x + 1, y + 9, 28, 1, "#f3c623");
    ret(g, x + 28, y + 8, 2, 2, "#fff6d0"); ret(g, x, y + 8, 2, 2, "#e0303f");
    for (const rx of [x + 6, x + 23]) { elipse(g, rx, y + 13, 3, 2, o); ret(g, rx - 1, y + 12, 2, 2, "#6a6680"); }
  }

  function balcao(g, X, Y, w, madeira, madeiraEscura, tampo) {   // balcão (guichê ou lanchonete)
    sombra(g, X + w / 2, Y + 15, w / 2, 2, 0.3);
    ret(g, X, Y + 4, w, 4, tampo);                        // o tampo
    ret(g, X, Y + 4, w, 1, "#ffffff");
    ret(g, X, Y + 8, w, 7, madeira);                      // a frente
    ret(g, X, Y + 8, w, 1, madeiraEscura);
    for (let i = 4; i < w; i += 8) ret(g, X + i, Y + 9, 1, 6, madeiraEscura);
    ret(g, X, Y + 14, w, 1, madeiraEscura);
  }

  function pessoinha(g, x, y, camisa, cabelo, pele) {    // gente da fila (6 x 12), de costas
    sombra(g, x + 3, y + 12, 3, 1, 0.35);
    ret(g, x + 1, y, 4, 4, cabelo);
    ret(g, x + 1, y + 3, 4, 1, pele);
    ret(g, x, y + 4, 6, 5, camisa);
    ret(g, x, y + 4, 6, 1, rgba("#ffffff", 0.3));
    ret(g, x + 1, y + 9, 2, 3, "#2c2b40"); ret(g, x + 3, y + 9, 2, 3, "#2c2b40");
  }

  // ------------------------------------------------------------------ os 5 bloqueios
  function bloqueio(g, tipo, X, Y, T) {
    if (tipo === "z") {                                   // fita zebrada de interditado entre dois cones
      for (const cx of [X + 1, X + 11]) {
        sombra(g, cx + 2, Y + 14, 3, 1, 0.4);
        ret(g, cx, Y + 12, 5, 2, "#1a1022");
        ret(g, cx + 1, Y + 5, 3, 8, "#ff6a1a");
        ret(g, cx + 2, Y + 3, 1, 2, "#ff6a1a");
        ret(g, cx + 1, Y + 8, 3, 2, "#f6f3ee");
        ret(g, cx + 1, Y + 5, 1, 8, "#ffa060");
      }
      for (const fy of [Y + 4, Y + 9]) {
        ret(g, X + 2, fy, 12, 3, "#f6f3ee");
        for (let i = 0; i < 12; i++) if (Math.floor((i + (fy - Y)) / 2) % 2) ret(g, X + 2 + i, fy, 1, 3, "#e5243b");
        ret(g, X + 2, fy + 3, 12, 1, rgba("#000000", 0.35));
      }
    } else if (tipo === "c") {                            // catraca fechada: dois gabinetes de inox e os braços
      ret(g, X, Y + 11, C, 4, "#3a3f55");                 // a base no chão
      ret(g, X, Y + 11, C, 1, "#5a6080");
      for (const bx of [X, X + 11]) {
        sombra(g, bx + 2, Y + 14, 3, 1, 0.45);
        ret(g, bx, Y + 3, 5, 3, "#c9cede");               // o tampo
        ret(g, bx, Y + 3, 5, 1, "#eef0f8");
        ret(g, bx, Y + 6, 5, 8, "#7d8399");               // a frente
        ret(g, bx, Y + 6, 1, 8, "#a4aac0");
        ret(g, bx + 4, Y + 6, 1, 8, "#5a5f75");
        ret(g, bx + 1, Y + 8, 3, 2, "#2a2d3c");           // o leitor do bilhete
        ret(g, bx + 2, Y + 8, 1, 1, "#ff2d4a");
      }
      ret(g, X + 5, Y + 7, 6, 2, "#e6e9f4");              // o braço atravessado
      ret(g, X + 5, Y + 9, 6, 1, "#4a4f66");
      ret(g, X + 5, Y + 4, 1, 3, "#c9cede"); ret(g, X + 6, Y + 3, 1, 2, "#c9cede");   // os outros braços
      ret(g, X + 5, Y + 10, 1, 2, "#9ea3bd");
      pixels(g, X + 6, Y - 3, ["oooo", "oRRo", "oWWo", "oRRo", "oooo"], { o: "#1a1022", R: "#e5243b", W: "#ffffff" });   // proibido passar
      ret(g, X + 7, Y + 2, 2, 5, "#2a2640");
      halo(g, X + 8, Y - 1, 6, "#ff2d4a", 0.4);
    } else if (tipo === "l") {                            // carrinho de limpeza e placa de piso molhado
      elipse(g, X + 8, Y + 12, 7, 3, "#9fd4ff", 0.55);    // a poça
      ret(g, X + 5, Y + 11, 3, 1, "#e6f6ff");
      sombra(g, X + 5, Y + 13, 5, 1, 0.4);
      ret(g, X + 1, Y + 5, 8, 7, "#2f6fb0");              // o carrinho
      ret(g, X + 1, Y + 5, 8, 1, "#6aa8e8");
      ret(g, X + 2, Y + 3, 5, 3, "#ffd23f");              // o balde
      ret(g, X + 2, Y + 3, 5, 1, "#fff0a0");
      ret(g, X + 7, Y - 4, 1, 9, "#c8a46a");              // o esfregão
      ret(g, X + 6, Y + 4, 3, 2, "#e8e0d0");
      ret(g, X + 1, Y + 12, 2, 2, "#1a1022"); ret(g, X + 7, Y + 12, 2, 2, "#1a1022");
      // a placa amarela de piso molhado (em pé, como um "A")
      sombra(g, X + 12, Y + 14, 4, 1, 0.4);
      const P = ["..oo..", ".oYYo.", ".oYYo.", "oYKYYo", "oYKKYo", "oYYKYo", "oYKYKo", "oYYYYo", "oooooo"];
      pixels(g, X + 9, Y + 5, P, { o: "#1a1022", Y: "#ffd23f", K: "#1a1022" });
    } else if (tipo === "f") {                            // a fila do guichê, com fita de separação
      const gente = [["#e0526a", "#2a1a1d", "#e8b48f"], ["#3f9a6a", "#6b4423", "#c98e62"], ["#f0b429", "#1f1410", "#f5d0b5"], ["#5b7fd6", "#3b2416", "#a86b45"]];
      pessoinha(g, X + 1, Y - 2, ...gente[0]);
      pessoinha(g, X + 9, Y - 1, ...gente[1]);
      pessoinha(g, X + 4, Y + 2, ...gente[2]);
      pessoinha(g, X + 10, Y + 4, ...gente[3]);
      for (const px of [X, X + 15]) { ret(g, px, Y + 9, 1, 6, "#c9c6dc"); ret(g, px, Y + 9, 1, 1, "#ffffff"); }
      ret(g, X + 1, Y + 10, 14, 1, "#c0263c");
    } else if (tipo === "p") {                            // portão fechado com cadeado
      sombra(g, X + 8, Y + 15, 8, 1, 0.4);
      ret(g, X, Y - 6, C, 21, "#2a2438");
      ret(g, X + 1, Y - 5, 14, 19, "#151020");
      for (let i = X + 2; i < X + 15; i += 3) { ret(g, i, Y - 5, 1, 19, "#8e88a8"); ret(g, i, Y - 5, 1, 1, "#c8c2e0"); }
      ret(g, X + 1, Y - 2, 14, 1, "#8e88a8"); ret(g, X + 1, Y + 10, 14, 1, "#8e88a8");
      ret(g, X + 5, Y + 3, 6, 1, "#c9a227");              // a corrente
      ret(g, X + 6, Y + 3, 4, 4, "#e8c547"); ret(g, X + 7, Y + 1, 2, 2, "#c9a227");   // o cadeado
      ret(g, X + 7, Y + 5, 2, 1, "#5a4410");
    }
  }

  // ------------------------------------------------------------------ cada andar
  // Itens: { linha, desenhar(g) }. Tudo que fica "em pé" numa linha é redesenhado por cima dos
  // dois quando eles estão numa linha de cima (profundidade).
  const NIVEL = [1, 2, 0];                               // Piso 1, Piso 2 e Térreo (para saber se sobe)

  function estiloParede(andar, x, y) {
    if (andar !== 2) return "parede";
    if (y === 13) return "parede";                       // a fachada para a rua
    if ((x === 7 || x === 8) && (y === 9 || y === 10)) return "canteiro";
    if (x >= 6 && y <= 13) return "sebe";
    if (x === 10 && y <= 13) return "sebe";
    return "parede";
  }

  function montar(andar, errados) {
    const A = LAB.ANDARES[andar], T = TEMAS[andar];
    const fundo = tela(W, H), g = fundo.getContext("2d");
    const rnd = semente(1234 + andar * 977);
    const itens = [];
    const item = (linha, desenhar, z = 0) => itens.push({ linha, desenhar, z });
    const ch = (x, y) => LAB.casa(andar, x, y);

    // 1. o chão
    for (let y = 0; y < LINHAS; y++) for (let x = 0; x < COLS; x++) chaoBase(g, T, x * C, y * C, rnd, andar, x, y);
    pisoDoAndar[andar](g, T, rnd);
    // sombra das paredes no chão (oclusão)
    for (let y = 0; y < LINHAS; y++) for (let x = 0; x < COLS; x++) {
      if (ehParede(A, x, y)) continue;
      const X = x * C, Y = y * C;
      if (ehParede(A, x, y - 1)) { ret(g, X, Y, C, 3, rgba("#06030e", 0.28)); ret(g, X, Y, C, 1, rgba("#06030e", 0.3)); }
      if (ehParede(A, x - 1, y)) ret(g, X, Y, 2, C, rgba("#06030e", 0.22));
      if (ehParede(A, x + 1, y)) ret(g, X + C - 1, Y, 1, C, rgba("#06030e", 0.15));
    }

    // 2. as escadas, os lugares e os bloqueios
    for (let y = 0; y < LINHAS; y++) for (let x = 0; x < COLS; x++) {
      const c = ch(x, y), X = x * C, Y = y * C;
      if (/[1-9]/.test(c)) {
        let par = 0;
        LAB.ANDARES.forEach((B, i) => { if (i !== andar && B.mapa.some((l) => l.includes(c))) par = i; });
        escada(g, T, X, Y, NIVEL[par] > NIVEL[andar]);
      }
      if ("zclfp".includes(c)) item(y, (gg) => bloqueio(gg, c, X, Y, T), 1);
    }

    // 3. as paredes, linha por linha
    for (let y = 0; y < LINHAS; y++) for (let x = 0; x < COLS; x++)
      if (ehParede(A, x, y)) {
        const estilo = estiloParede(andar, x, y);
        item(y, (gg) => parede(gg, A, T, x, y, estilo), 0);
      }

    // 4. os objetos do andar
    objetosDoAndar[andar](item, T, rnd, errados);

    itens.sort((a, b) => a.linha - b.linha || a.z - b.z);
    for (const it of itens) it.desenhar(g);

    // 5. a luz do andar
    luzesDoAndar[andar](g, T);

    // a "frente" de cada linha: o que está em pé nela, copiado do fundo já iluminado
    const frente = [];
    for (let y = 0; y < LINHAS; y++) {
      const daLinha = itens.filter((it) => it.linha === y);
      if (!daLinha.length) continue;
      const topo = y * C - 2 * C;
      const f = tela(W, 3 * C), gf = f.getContext("2d");
      gf.translate(0, -topo);
      for (const it of daLinha) it.desenhar(gf);
      gf.setTransform(1, 0, 0, 1, 0, 0);
      gf.globalCompositeOperation = "source-in";
      gf.drawImage(fundo, 0, -topo);
      frente[y] = { c: f, y: topo };
    }
    return { fundo, frente };
  }

  // ---------------- Piso 1 · Plataformas
  const pisoDoAndar = [
    (g, T, rnd) => {
      // as baias dos ônibus, abertas para baixo: colunas 1-3 e 7-9 das linhas 12-16, e a traseira na 11
      asfalto(g, T, C, 12 * C, 3 * C, 5 * C, rnd);
      asfalto(g, T, 7 * C, 12 * C, 3 * C, 5 * C, rnd);
      asfalto(g, T, 2 * C, 11 * C, 2 * C, C, rnd);
      asfalto(g, T, 7 * C, 11 * C, 2 * C, C, rnd);
      for (const bx of [2 * C, 7 * C])                     // o zebrado amarelo atrás dos ônibus
        for (let j = 1; j < C - 1; j++) for (let i = (j * 2) % 8; i < 2 * C; i += 8) ret(g, bx + i, 11 * C + j, Math.min(3, 2 * C - i), 1, "#c9a63a");
      pisoTatil(g, 2 * C, 11 * C - 3, 2 * C, 3);           // a beira da plataforma
      pisoTatil(g, 7 * C, 11 * C - 3, 2 * C, 3);
      pisoTatil(g, C, 12 * C - 3, C, 3);
      pisoTatil(g, 9 * C, 12 * C - 3, C, 3);
      pisoTatil(g, 2 * C - 2, 11 * C, 2, C);
      pisoTatil(g, 9 * C, 11 * C, 2, C);
      pisoTatil(g, 4 * C, 11 * C, 2, 6 * C);               // a ilha onde ela desceu, até o fim da tela
      pisoTatil(g, 7 * C - 2, 11 * C, 2, 6 * C);
      // vagas pintadas, entre os ônibus
      for (const bx of [C, 7 * C]) for (const y of [12 * C, 13 * C + 10, 15 * C + 4]) ret(g, bx, y, 3 * C, 1, "#c9cddc");
    },
    // ---------------- Piso 2 · Saguão
    (g, T) => {
      // a passarela do metrô: piso azul com setas
      ret(g, C, 7 * C, C, C, "#5a77b8");
      ret(g, C, 7 * C, C, 1, "#3a5590");
      for (let i = 0; i < 2; i++) pixels(g, C + 3 + i * 6, 7 * C + 5, ["..W", ".W.", "W..", ".W.", "..W"], { W: "#dfe8ff" });
      ret(g, 0, 7 * C + 2, C, C - 4, "#1f2d5a");           // a entrada da passarela
      ret(g, 2, 7 * C + 3, C - 2, C - 6, "#2f4a8a");
      halo(g, 6, 7 * C + 8, 10, "#7fb2ff", 0.35);
      // um tapete na frente dos guichês
      ret(g, C + 2, 2 * C + 2, 2 * C - 4, C - 4, "#7a2e3e");
      ret(g, C + 3, 2 * C + 3, 2 * C - 6, C - 6, "#9a3e50");
    },
    // ---------------- Térreo · Rua
    (g, T, rnd) => {
      asfalto(g, T, 6 * C, 2 * C, 4 * C, 2 * C, rnd);     // o estacionamento: as vagas na linha 2
      for (let x = 6 * C; x <= 10 * C; x += C) ret(g, x, 2 * C, 1, C - 2, "#c9c2dc");
      ret(g, 6 * C, 3 * C - 2, 4 * C, 1, "#c9c2dc");
      asfalto(g, T, 0, 15 * C, W, 2 * C, rnd);              // a rua (a calçada é a linha 14)
      for (let x = 2; x < W; x += 14) ret(g, x, 16 * C, 7, 1, "#e8d27a");
      ret(g, 0, 15 * C, W, 2, "#9d93bb"); ret(g, 0, 15 * C, W, 1, "#c7bde0");   // o meio-fio
      ret(g, 0, 15 * C + 2, W, 1, "#1a1528");
      // o embarque por aplicativo, na beira da calçada: a faixa pintada e o ícone no chão
      const ux = 7 * C, uy = 14 * C;
      for (let i = 0; i < C; i += 4) { ret(g, ux + i, uy + 1, 2, 1, "#f472b6"); ret(g, ux + i, uy + C - 3, 2, 1, "#f472b6"); }
      ret(g, ux, uy + 1, 1, C - 3, "#f472b6"); ret(g, ux + C - 1, uy + 1, 1, C - 3, "#f472b6");
      ret(g, 7 * C + 4, uy + 4, 8, 8, "#7c3aed");
      ret(g, 7 * C + 5, uy + 5, 3, 6, "#f5f0ff"); ret(g, 7 * C + 6, uy + 6, 1, 3, "#2b1d4a");
      ret(g, 7 * C + 9, uy + 5, 2, 2, "#fb7185"); ret(g, 7 * C + 9, uy + 7, 1, 2, "#fb7185");
      // o ponto de táxi: a vaga amarela pintada no chão
      const tx = 3 * C + 1, ty = 13 * C + 2;
      ret(g, tx, ty, C - 2, 1, "#e8c547"); ret(g, tx, ty + C - 5, C - 2, 1, "#e8c547");
      ret(g, tx, ty, 1, C - 4, "#e8c547"); ret(g, tx + C - 3, ty, 1, C - 4, "#e8c547");
      for (let i = 2; i < C - 4; i += 3) ret(g, tx + i, ty + 2 + (i % 2), 1, 1, "#c9a63a");
    },
  ];

  const objetosDoAndar = [
    // ---------------- Piso 1 · Plataformas
    (item, T, rnd, errados) => {
      const cad = (x, y, n) => (g) => cadeiras(g, x, y, n, "#3a74c8", "#22457e", "#7fb0ee");
      item(1, cad(C + 2, C + 1, 6), 1);
      item(1, cad(3 * C + 2, C + 1, 5), 1);
      item(3, (g) => lixeira(g, C + 1, 3 * C + 4), 1);
      item(2, (g) => planta(g, 6 * C + 1, 2 * C - 3), 1);
      item(6, cad(3 * C + 2, 6 * C + 1, 6), 1);
      item(6, (g) => planta(g, C + 1, 6 * C - 3), 1);
      item(6, (g) => lixeira(g, 8 * C + 5, 6 * C + 1), 1);
      item(10, (g) => lixeira(g, 4 * C + 1, 10 * C + 1), 1);
      item(10, cad(C + 2, 10 * C + 1, 6), 1);
      item(10, cad(7 * C + 2, 10 * C + 1, 6), 1);
      // cartazes, relógio e mapa nas paredes
      item(0, (g) => cartaz(g, C + 3, 8, "praia"), 2);
      item(0, (g) => cartaz(g, 4 * C + 3, 8, "mapa"), 2);
      item(5, (g) => cartaz(g, 3 * C + 3, 5 * C + 8, "show"), 2);
      item(5, (g) => cartaz(g, 7 * C + 3, 5 * C + 8, "relogio"), 2);
      item(9, (g) => cartaz(g, 3 * C + 3, 9 * C + 8, "praia"), 2);
      // placas na parede: a setinha da escada e os números das plataformas
      item(2, (g) => placa(g, 8 * C + 1, 2 * C + 7, "seta"), 2);
      for (const [x, n] of [[2, 1], [7, 2]]) item(9, (g) => {
        ret(g, x * C + 1, 9 * C + 6, 13, 8, "#0e1a33"); ret(g, x * C + 2, 9 * C + 7, 11, 6, "#173a7a");
        if (n === 1) { ret(g, x * C + 7, 9 * C + 8, 1, 4, "#ffffff"); ret(g, x * C + 6, 9 * C + 8, 1, 1, "#ffffff"); }
        else { pixels(g, x * C + 6, 9 * C + 8, ["##.", "..#", ".#.", "###"], { "#": "#ffffff" }); }
      }, 2);
      // os ônibus nas baias, três de cada lado (o dela é o de cima, à esquerda, com a faixa rosa, ao lado de onde ela desceu)
      const cores = [["#f5f2f7", "#ec4899"], ["#e8e6ee", "#f97316"], ["#eceaf2", "#3a78c8"], ["#eceaf2", "#22a06b"], ["#f0eef4", "#7c3aed"], ["#e8e6ee", "#e5243b"]];
      [12 * C + 1, 13 * C + 11, 15 * C + 5].forEach((y, i) => {
        const linha = Math.floor((y + 21) / C);
        item(linha, (g) => onibus(g, C + 1, y, 3 * C - 2, ...cores[2 * i], true), 1);
        item(linha, (g) => onibus(g, 7 * C + 1, y, 3 * C - 2, ...cores[2 * i + 1], false), 1);
      });
      // luminárias nas faces
      for (const [x, y] of [[2, 0], [3, 0], [7, 2], [1, 5], [4, 5], [8, 5], [1, 9], [4, 9], [6, 9], [8, 9]])
        item(y, (g) => luminaria(g, x * C + 8, y * C + C - FACE + 1, "#9fcfff"), 2);
    },
    // ---------------- Piso 2 · Saguão
    (item, T, rnd, errados) => {
      // os guichês com a moça atrás do vidro
      item(1, (g) => {
        for (const x of [C, 2 * C]) {
          ret(g, x + 4, C + 1, 6, 4, "#3b2416"); ret(g, x + 5, C + 4, 4, 2, "#e8b48f");   // a atendente
          ret(g, x + 3, C + 6, 8, 2, "#7c3aed");
        }
        balcao(g, C, C, 2 * C, "#8a5a3c", "#5e3a26", "#e9dfc8");
        ret(g, C, C - 1, 2 * C, 1, rgba("#cfe8ff", 0.6));   // o vidro
        ret(g, C + 15, C - 1, 1, 6, "#5e3a26");
      }, 1);
      item(0, (g) => {                                    // o letreiro dos guichês
        ret(g, C + 3, 6, 2 * C - 6, 9, "#120c1c"); ret(g, C + 4, 7, 2 * C - 8, 7, "#173a7a");
        ret(g, C + 4, 7, 2 * C - 8, 1, "#3a64b0");
        texto(g, C + 5, 8, "GUICHE", "#ffd34d");
      }, 2);
      // o painel de partidas, aceso em laranja
      item(0, (g) => {
        ret(g, 6 * C - 1, 2, 3 * C + 2, 13, "#0c0812");
        ret(g, 6 * C, 3, 3 * C, 11, "#16101e");
        ret(g, 6 * C, 3, 3 * C, 2, "#2a1a10");
        const r2 = semente(77);
        for (let l = 0; l < 3; l++) for (let i = 0; i < 3 * C - 2; i++) if (r2() < 0.6) ret(g, 6 * C + 1 + i, 6 + l * 3, 1, 2, r2() < 0.8 ? "#ff9f1c" : "#ffd27a");
        ret(g, 6 * C + 1, 3, 10, 1, "#ff9f1c");
      }, 2);
      // a lanchonete: balcão com vitrine de salgados, cafeteira e banquinhos
      item(12, (g) => {
        balcao(g, 2 * C, 12 * C - 2, 2 * C, "#b0452e", "#7a2c1d", "#f1e4cc");
        ret(g, 2 * C + 3, 12 * C + 1, 10, 3, rgba("#cfe8ff", 0.7));   // a vitrine
        for (let i = 0; i < 4; i++) ret(g, 2 * C + 4 + i * 2, 12 * C + 2, 1, 1, "#e8a23a");
        ret(g, 3 * C + 4, 12 * C - 5, 6, 6, "#3a3a46"); ret(g, 3 * C + 5, 12 * C - 4, 4, 2, "#8a8a9a");   // cafeteira
        ret(g, 3 * C + 6, 12 * C - 1, 2, 1, "#f5f0ff");
      }, 1);
      item(10, (g) => {                                   // o letreiro do café, com a xícara
        ret(g, C + 3, 10 * C + 6, 2 * C - 6, 9, "#120c1c"); ret(g, C + 4, 10 * C + 7, 2 * C - 8, 7, "#b0452e");
        ret(g, C + 4, 10 * C + 7, 2 * C - 8, 1, "#e07050");
        texto(g, C + 5, 10 * C + 8, "CAFE", "#fff3d6");
        pixels(g, C + 21, 10 * C + 9, ["###.", "#.##", "###.", ".#.."], { "#": "#fff3d6" });
      }, 2);
      for (const x of [2, 3]) item(13, (g) => {           // banquinhos
        sombra(g, x * C + 8, 13 * C + 6, 3, 1, 0.35);
        ret(g, x * C + 6, 13 * C + 1, 5, 2, "#e8c547"); ret(g, x * C + 8, 13 * C + 3, 1, 3, "#3a3a46");
      }, 1);
      // espera: bancos, plantas e lixeiras
      const madeira = "#b07a52", madeiraEscura = "#7a4e30";
      item(6, (g) => banco(g, 6 * C + 1, 6 * C, 2 * C - 2, madeira, madeiraEscura), 1);
      item(6, (g) => planta(g, 9 * C + 4, 6 * C - 3), 1);
      item(11, (g) => banco(g, 7 * C + 1, 11 * C, 2 * C - 2, madeira, madeiraEscura), 1);
      item(11, (g) => planta(g, 6 * C + 7, 11 * C - 3), 1);
      item(1, (g) => planta(g, 6 * C + 1, C - 3), 1);
      item(3, (g) => lixeira(g, 8 * C + 6, 3 * C + 3), 1);
      item(6, (g) => lixeira(g, 2 * C + 1, 6 * C + 1), 1);
      item(13, (g) => lixeira(g, 9 * C + 6, 13 * C + 2), 1);
      item(5, (g) => cartaz(g, 6 * C + 3, 5 * C + 8, "mapa"), 2);
      item(10, (g) => cartaz(g, 7 * C + 3, 10 * C + 8, "show"), 2);
      item(0, (g) => cartaz(g, 3 * C + 3, 8, "relogio"), 2);
      // a placa do metrô na parede da passarela
      item(6, (g) => { placa(g, C + 1, 6 * C + 5, "M"); if (errados.has("M")) xis(g, C + 9, 6 * C + 1); }, 2);
      // luminárias quentes
      for (const [x, y] of [[3, 0], [9, 0], [4, 5], [7, 5], [6, 10], [8, 10], [4, 10]])
        item(y, (g) => luminaria(g, x * C + 8, y * C + C - FACE + 1, "#ffcf8a"), 2);
    },
    // ---------------- Térreo · Rua
    (item, T, rnd, errados) => {
      // o estacionamento: os carros parados e a placa "P"
      item(2, (g) => carroDeCima(g, 8 * C + 2, 2 * C - 1, "#b8344a", "#7d1f30"), 1);
      item(2, (g) => carroDeCima(g, 9 * C + 2, 2 * C - 1, "#9aa3b8", "#636b80"), 1);
      item(1, (g) => { placa(g, 7 * C + 1, C + 7, "E"); if (errados.has("E")) xis(g, 7 * C + 9, C + 3); }, 2);
      // a fachada para a rua: janelas acesas e a placa do táxi
      for (const x of [1, 2, 4, 5, 6, 8, 9])
        item(13, (g) => {
          ret(g, x * C + 3, 13 * C + C - FACE + 2, 4, 5, "#ffd27a"); ret(g, x * C + 9, 13 * C + C - FACE + 2, 4, 5, "#ffd27a");
          ret(g, x * C + 3, 13 * C + C - FACE + 4, 4, 1, "#c98a3a"); ret(g, x * C + 9, 13 * C + C - FACE + 4, 4, 1, "#c98a3a");
        }, 2);
      item(13, (g) => { placa(g, 2 * C + 2, 13 * C + 1, "T"); if (errados.has("T")) xis(g, 2 * C + 12, 13 * C - 4); }, 3);
      item(16, (g) => taxi(g, 2 * C - 2, 15 * C + 1), 1);
      // o ponto do aplicativo: plaquinha no poste, na calçada ao lado do U
      item(14, (g) => {
        sombra(g, 8 * C + 8, 14 * C + 13, 3, 1, 0.45);
        ret(g, 8 * C + 7, 14 * C - 6, 2, 19, "#2a2340"); ret(g, 8 * C + 7, 14 * C - 6, 1, 19, "#6a5d8a");
        placa(g, 8 * C + 2, 13 * C + 1, "U");
      }, 2);
      // lá dentro: bancos e plantas
      item(6, (g) => cadeiras(g, C + 2, 6 * C + 1, 6, "#8a5ad0", "#5a3a96", "#c4a2f2"), 1);
      item(1, (g) => cartaz(g, 2 * C + 3, C + 8, "show"), 2);
      item(2, (g) => planta(g, 4 * C + 4, 2 * C - 3), 1);
      item(8, (g) => lixeira(g, 4 * C + 6, 8 * C + 4), 1);
      // o canteiro com a árvore e os postes da rua
      item(10, (g) => arvore(g, 8 * C - 2, 10 * C + 8), 2);
      item(10, (g) => poste(g, 7 * C + 2, 10 * C + 14), 3);
      item(4, (g) => poste(g, 10 * C + 1, 4 * C + 12), 2);
      item(8, (g) => poste(g, 10 * C + 1, 8 * C + 12), 2);
      item(12, (g) => poste(g, 5 * C + 13, 12 * C + 12), 2);
      // luminárias nas paredes de dentro
      for (const [x, y] of [[1, 1], [3, 1], [1, 5], [3, 9]])
        item(y, (g) => luminaria(g, x * C + 8, y * C + C - FACE + 1, "#ffb070"), 2);
    },
  ];

  // ------------------------------------------------------------------ luzes
  function poca(g, x, y, r, cor, forca) {                 // poça de luz suave no chão
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(cor, forca));
    gr.addColorStop(1, rgba(cor, 0));
    g.save();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore();
  }
  function vinheta(g, forca) {                            // escurece as beiradas, como nos RPGs
    const gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72);
    gr.addColorStop(0, "rgba(6, 3, 14, 0)");
    gr.addColorStop(1, `rgba(6, 3, 14, ${forca})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  }
  const luzesDoAndar = [
    (g, T) => {
      for (const [x, y] of [[2, 0], [3, 0], [7, 2], [1, 5], [4, 5], [8, 5], [1, 9], [4, 9], [6, 9], [8, 9]])
        halo(g, x * C + 8, y * C + C + 2, 16, T.luz, 0.22);
      halo(g, 10 * C - 4, 2 * C + 6, 14, "#b8ffcf", 0.12);
      halo(g, 2 * C + 8, 9 * C + 10, 10, "#7fb2ff", 0.15);
      for (const [x, y] of [[3, 2.2], [8, 2.2], [3, 7], [8, 7], [3, 10.6], [8, 10.6], [5.5, 12.5], [5.5, 15]]) poca(g, x * C, y * C, 30, "#8fc4ff", 0.1);
      vinheta(g, 0.45);
    },
    (g, T) => {
      for (const [x, y] of [[3, 0], [9, 0], [4, 5], [7, 5], [6, 10], [8, 10], [4, 10]])
        halo(g, x * C + 8, y * C + C + 2, 18, T.luz, 0.2);
      halo(g, 7 * C + 8, 12, 28, "#ff9f1c", 0.28, 0.7);    // o painel de partidas
      halo(g, 2 * C, 12, 18, "#ffd34d", 0.14);
      halo(g, 3 * C, 11 * C + 4, 14, "#ff9a5a", 0.14);
      halo(g, C + 6, 7 * C + 8, 14, "#7fb2ff", 0.22);
      for (const [x, y] of [[3, 2.5], [8, 3], [3.5, 7], [8, 7.5], [3, 13.5], [8, 13.5]]) poca(g, x * C, y * C, 34, "#ffb35c", 0.11);
      vinheta(g, 0.5);
    },
    (g, T) => {
      g.save();                                           // o roxo do fim de tarde
      g.globalCompositeOperation = "multiply";
      g.fillStyle = T.tinta;
      g.fillRect(0, 0, W, H);
      g.restore();
      for (const [x, y] of [[7 * C + 3, 10 * C - 12], [10 * C + 2, 4 * C - 14], [10 * C + 2, 8 * C - 14], [5 * C + 14, 12 * C - 14]])
        halo(g, x, y + 12, 24, "#ffb070", 0.3);
      for (const [x, y] of [[1, 1], [3, 1], [1, 5], [3, 9]]) halo(g, x * C + 8, y * C + C + 2, 16, "#ffb070", 0.2);
      for (const x of [1, 2, 4, 5, 6, 8, 9]) halo(g, x * C + 8, 13 * C + 11, 10, "#ffd27a", 0.16);
      halo(g, 8 * C + 8, 13 * C + 5, 10, "#c084fc", 0.3);
      halo(g, 7 * C + 7, C + 11, 10, "#7fb2ff", 0.2);
      halo(g, 2 * C + 8, 13 * C + 5, 10, "#ffd34d", 0.25);
      for (const [x, y] of [[7 * C + 3, 11 * C], [10 * C, 5 * C], [10 * C, 9 * C], [6 * C, 13 * C + 4], [3 * C, 4 * C], [3 * C, 8 * C]]) poca(g, x, y, 30, "#ff9a6a", 0.12);
      poca(g, 3 * C, 15 * C + 10, 24, "#fff0c0", 0.12);   // os faróis do táxi
      vinheta(g, 0.55);
    },
  ];

  // ------------------------------------------------------------------ cache por andar (e ✗ visitados)
  const cache = new Map();
  function andar(i, errados = new Set()) {
    const chave = i + ":" + [...errados].sort().join("");
    if (!cache.has(chave)) cache.set(chave, montar(i, errados));
    return cache.get(chave);
  }

  // o painel de partidas pisca de leve (desenhado por cima, quadro a quadro)
  function animar(g, i, t) {
    if (i !== 1) return;
    const passo = Math.floor(t * 2.5);
    const r = semente(passo * 13 + 5);
    for (let k = 0; k < 6; k++) {
      const l = (r() * 3) | 0, x = (r() * (3 * C - 2)) | 0;
      ret(g, 6 * C + 1 + x, 6 + l * 3, 1, 2, r() < 0.5 ? "#16101e" : "#ffd27a");
    }
  }

  // as pegadas da dica: um par de pés alternados por casa, rosa quente com contorno escuro (legível nos três pisos)
  function pegadas(g, casas, t, parado = false) {         // casas: { x, y, dx, dy }[] (dx, dy: o rumo do passo)
    casas.forEach((c, i) => {
      const a = parado ? 0.6 : 0.6 + 0.35 * Math.sin(t * 4.5 - i * 0.8);
      const lado = i % 2 ? 1 : -1;
      const eixoX = c.dx !== 0;
      // o pé tem 2 x 4 (largura x comprimento) e fica um pouco para o lado do caminho
      const cx = c.x * C + 8 + (eixoX ? 0 : lado * 2), cy = c.y * C + 8 + (eixoX ? lado * 2 : 0);
      const w = eixoX ? 4 : 2, h = eixoX ? 2 : 4;
      const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
      g.save();
      g.globalAlpha = a * 0.55;
      ret(g, x0 - 1, y0 - 1, w + 2, h + 2, "#3a0f2e");   // contorno
      g.globalAlpha = a;
      ret(g, x0, y0, w, h, "#ff8fb8");
      const dedo = eixoX ? [c.dx > 0 ? x0 + w - 1 : x0, y0] : [x0, c.dy > 0 ? y0 + h - 1 : y0];
      ret(g, dedo[0], dedo[1], 1, 1, "#ffd0e2");          // a ponta do pé
      g.restore();
    });
  }

  return { CASA: C, W, H, andar, animar, pegadas, desenharCasal, desenharSeda };
})();

// os dois de mãos dadas: (x, y) é o canto de cima à esquerda da casa onde estão
function desenharCasal(g, x, y, direcao, quadro) { ARTE_LAB.desenharCasal(g, x, y, direcao, quadro); }
