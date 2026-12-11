// Labirinto da Tietê: o desenho ilustrado, com as imagens do Gemini (o manifesto é IMAGENS_LAB).
// Desenha num canvas na resolução real da tela: o andar, as pegadas da dica, os bloqueios e as
// placas nas casas da grade (com o ✗ nos lugares já visitados), o casal com a sombra e o Uber.
// Só desenho: os mapas e a lógica ficam em labirinto.js (LAB), e o jogo em app.js. Se alguma
// imagem não carregar, ILUSTRADO.pronto fica false e o jogo usa a arte em pixel (ARTE_LAB).
// Coordenadas da cena em px do mapa: 16 por casa, 176 x 272 por andar (as mesmas da arte em pixel).
const ILUSTRADO = (() => {
  const C = 16;
  const ALTURA_CASAL = 30;                   // os dois com quase 2 casas de altura (a prévia aprovada)
  const ALTURA_POSE = 142;                   // altura das poses na folha (px), para a mesma escala nas 4 direções
  const PE = 15;                             // os pés na base da casa: px a partir do topo dela
  // as peças da folha de objetos, em px do mapa
  const BLOQUEIO = { z: 21, c: 19, l: 19, f: 21, p: 19 };   // largura: de 1 a 1,5 casa
  const PLACA = { M: 27, T: 27, E: 27, U: 30 };             // altura: menores que na folha, para não tapar o labirinto
  // onde cada placa fica em pé, em casas a partir do lugar: a placa sobe por cima de uma parede.
  // T e U ficam na calçada, ao lado da porta do táxi e do ponto do aplicativo.
  const ONDE_PLACA = { M: [0, 0], T: [-1, 1], E: [0, 0], U: [1, 0] };
  const SEDA = 44;                           // o sedã: quase 3 casas de comprimento
  const LANTERNAS = [[179, 48], [8, 44]];    // o farol e a lanterna do sedã na folha (px do recorte), para o pisca-alerta

  const img = { andares: [], casal: null, objetos: null };
  const api = { pronto: false, carregar, desenhar, preparar, soltar };
  let carregando = null;

  // ------------------------------------------------------------------ carregar (uma vez só)
  function baixar(src) {                     // resolve a imagem carregada, ou null se falhar
    return new Promise((ok) => {
      const i = new Image();
      i.onload = () => {
        if (!i.naturalWidth) return ok(null);
        // já decodifica antes do jogo, sem esperar (o resultado do decode() não importa: o jogo desenha de qualquer jeito)
        if (i.decode) i.decode().catch(() => {});
        ok(i);
      };
      i.onerror = () => ok(null);
      i.src = src;
    });
  }

  function carregar() {
    if (typeof IMAGENS_LAB === "undefined") return (carregando = Promise.resolve(false));   // o manifesto não chegou: fica a arte em pixel
    if (!carregando) {
      const n = IMAGENS_LAB.andares.length;
      const fontes = [...IMAGENS_LAB.andares.map((a) => a.arquivo), IMAGENS_LAB.casal.arquivo, IMAGENS_LAB.objetos.arquivo];
      carregando = Promise.all(fontes.map(baixar)).then((imgs) => {
        if (imgs.some((i) => !i)) return false;           // faltou alguma: fica a arte em pixel
        img.andares = imgs.slice(0, n);
        img.casal = imgs[n];
        img.objetos = imgs[n + 1];
        api.pronto = true;
        return true;
      });
    }
    return carregando;
  }

  // ------------------------------------------------------------------ peças
  // o andar já na escala da tela, recortado na grade (refeito só quando o tamanho muda)
  const fundos = [];
  function fundo(andar, w, h) {
    const f = fundos[andar];
    if (f && f.w === w && f.h === h) return f.c;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const gc = c.getContext("2d");
    gc.imageSmoothingEnabled = true;
    gc.imageSmoothingQuality = "high";
    const { grade } = IMAGENS_LAB.andares[andar];
    gc.drawImage(img.andares[andar], grade.x0, grade.y0, LAB.LARGURA * grade.casa, LAB.ALTURA * grade.casa, 0, 0, w, h);
    fundos[andar] = { w, h, c };
    return c;
  }

  // monta os três andares de uma vez (na abertura e quando o tamanho muda), para nenhum quadro do jogo pagar por isso
  function preparar(w, h) {
    if (!api.pronto || !w || !h) return;
    for (let i = 0; i < img.andares.length; i++) fundo(i, w, h);
  }
  function soltar() { fundos.length = 0; }   // depois do jogo: libera os andares já na escala da tela

  // as casas com bloqueio ou placa de cada andar
  const pecas = [];
  function pecasDoAndar(andar) {
    if (!pecas[andar]) {
      pecas[andar] = [];
      LAB.ANDARES[andar].mapa.forEach((linha, y) => [...linha].forEach((ch, x) => {
        if (BLOQUEIO[ch] || PLACA[ch]) pecas[andar].push({ ch, x, y });
      }));
    }
    return pecas[andar];
  }

  function sombra(g, x, y, rx, ry, a) {
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = "#06030e";
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function luz(g, x, y, r, rgb, a) {          // um brilho suave, somando cor (rgb: "255, 240, 190")
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgb}, ${a})`);
    gr.addColorStop(1, `rgba(${rgb}, 0)`);
    g.save();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore();
  }

  // uma peça da folha de objetos com o centro da base em (bx, by) e a largura dada; devolve a escala
  function peca(g, nome, bx, by, largura) {
    const p = IMAGENS_LAB.objetos.pecas[nome], k = largura / p.w;
    g.drawImage(img.objetos, p.x, p.y, p.w, p.h, bx - p.baseX * k, by - p.baseY * k, p.w * k, p.h * k);
    return k;
  }

  function xis(g, x, y, r) {                  // o ✗ vermelho na placa do lugar já visitado
    g.save();
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - r, y - r); g.lineTo(x + r, y + r);
    g.moveTo(x + r, y - r); g.lineTo(x - r, y + r);
    g.strokeStyle = "#2a0610"; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = "#ff3b5c"; g.lineWidth = 1.4; g.stroke();
    g.restore();
  }

  function bloqueiosEPlacas(g, andar, errados) {
    for (const { ch, x, y } of pecasDoAndar(andar)) {
      if (BLOQUEIO[ch]) {                    // em pé na casa, de lado a lado
        const bx = x * C + C / 2, by = y * C + 14;
        sombra(g, bx, by, BLOQUEIO[ch] * 0.45, 1.8, 0.32);
        peca(g, ch, bx, by, BLOQUEIO[ch]);
        continue;
      }
      const p = IMAGENS_LAB.objetos.pecas[ch], largura = (PLACA[ch] * p.w) / p.h;
      const [ox, oy] = ONDE_PLACA[ch];
      const bx = (x + ox) * C + C / 2, by = (y + oy) * C + 13;
      sombra(g, bx, by, 3.2, 1.2, 0.4);
      const k = peca(g, ch, bx, by, largura);
      // a placa é o quadrado de cima do recorte (o resto é o poste): o ✗ no canto dela, sem tapar o ícone todo
      if (errados && errados.has(ch)) xis(g, bx + largura * 0.3, by - p.baseY * k + largura * 0.3, largura * 0.26);
    }
  }

  // os dois: a pose do quadro (0 = parado, 1 e 2 = os dois passos; as chaves do manifesto já são quadros) com os pés na base da casa
  function casal(g, c) {
    const p = IMAGENS_LAB.casal.poses[IMAGENS_LAB.chavePose(c.direcao, c.quadro)];
    const k = ALTURA_CASAL / ALTURA_POSE;
    const px = c.x + C / 2, py = c.y + PE;
    const lado = c.direcao === "esquerda" || c.direcao === "direita";
    g.save();
    g.globalAlpha *= c.alpha;
    sombra(g, px, py, lado ? 9 : 10.5, 2.6, 0.4);
    g.drawImage(img.casal, p.x, p.y, p.w, p.h, px - p.peX * k, py - p.peY * k, p.w * k, p.h * k);
    g.restore();
  }

  // o sedã preto, indo para a direita. (u.x, u.y) é o canto da caixa de 34 x 17 da arte em pixel
  // (o mesmo PARADA/PISTA do jogo): aqui vira o centro da base do carro.
  function uber(g, u) {
    const p = IMAGENS_LAB.objetos.pecas.uber, k = SEDA / p.w;
    const bx = u.x + 17, by = u.y + 15;
    const x0 = bx - p.baseX * k, y0 = by - p.baseY * k;
    g.save();
    g.globalAlpha *= u.alfa === undefined ? 1 : u.alfa;
    luz(g, x0 + SEDA + 8, by - 6, 18, "255, 240, 190", 0.28);   // o facho dos faróis na rua, à frente
    sombra(g, bx, by - 0.5, SEDA * 0.5, 2.4, 0.5);
    g.drawImage(img.objetos, p.x, p.y, p.w, p.h, x0, y0, p.w * k, p.h * k);
    if (u.alerta) for (const [lx, ly] of LANTERNAS) {   // o pisca-alerta, na frente e atrás
      luz(g, x0 + lx * k, y0 + ly * k, 7, "255, 176, 32", 0.85);
      g.fillStyle = "#ffd27a";
      g.fillRect(x0 + lx * k - 1, y0 + ly * k - 0.6, 2, 1.2);
    }
    g.restore();
  }

  // as pegadas da dica: um pé por casa, alternando os lados, apontando para onde se vai
  function pegadas(g, casas, t, calmo) {
    casas.forEach((c, i) => {
      const a = calmo ? 0.6 : 0.6 + 0.35 * Math.sin(t * 4.5 - i * 0.8);
      const lado = i % 2 ? 1 : -1, eixoX = c.dx !== 0;
      g.save();
      g.translate(c.x + C / 2 + (eixoX ? 0 : lado * 2.2), c.y + 11 + (eixoX ? lado * 2.2 : 0));
      g.rotate(Math.atan2(c.dy, c.dx));
      g.globalAlpha *= a;
      for (const [cor, mais] of [["#3a0f2e", 0.55], ["#ff8fb8", 0]]) {   // o contorno e o pé
        g.fillStyle = cor;
        g.beginPath();
        g.ellipse(0.8, 0, 1.7 + mais, 1.2 + mais, 0, 0, Math.PI * 2);   // a sola
        g.ellipse(-1.7, 0, 0.95 + mais, 0.9 + mais, 0, 0, Math.PI * 2); // o calcanhar
        g.fill();
      }
      g.fillStyle = "#ffd0e2";
      g.beginPath();
      g.ellipse(1.7, 0, 0.55, 0.6, 0, 0, Math.PI * 2);                // a ponta do pé
      g.fill();
      g.restore();
    });
  }

  // ------------------------------------------------------------------ o quadro inteiro
  // cena = { andar, errados: Set, pegadas: [{ x, y, dx, dy }], casal: { x, y, direcao, quadro, alpha } | null,
  //          bloqueios: true, uber: { x, y, alerta, alfa } | null, t: segundos, calmo: movimento reduzido }
  // pegadas e casal: (x, y) é o canto de cima à esquerda da casa, em px do mapa.
  function desenhar(g, escala, cena) {
    const w = g.canvas.width, h = g.canvas.height;       // o andar cobre o canvas inteiro (escala ≈ w / 176)
    if (!api.pronto || !w || !h || !escala) return;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.clearRect(0, 0, w, h);
    g.drawImage(fundo(cena.andar, w, h), 0, 0);
    g.setTransform(escala, 0, 0, escala, 0, 0);
    if (cena.pegadas && cena.pegadas.length) pegadas(g, cena.pegadas, cena.t || 0, cena.calmo);
    if (cena.bloqueios) bloqueiosEPlacas(g, cena.andar, cena.errados);
    if (cena.casal && cena.casal.alpha > 0) casal(g, cena.casal);
    if (cena.uber) uber(g, cena.uber);
    g.restore();
  }

  return api;
})();
