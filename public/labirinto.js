// Labirinto da Tietê: mapas e lógica (sem desenho). No navegador vira o global LAB;
// no Node é exportado para os testes.
const LAB = (() => {
  const LARGURA = 11;
  const ALTURA = 17;
  const BLOQUEIOS = "zclfp";
  const VIZINHAS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // Legenda: # parede, . piso, I início, U embarque por aplicativo, M T E lugares errados,
  // z c l f p bloqueios, 1-9 escadas (mesmo dígito = mesmo lance), b ônibus/carro/vaga, g balcão,
  // r rua (no Térreo, também a calçada lá fora: só o U, na beira, é pisável).
  // Cada mapa segue a imagem do andar (pagina/img/labirinto/andar-N.webp, grade em IMAGENS_LAB):
  // a casa onde os pés pisam é parede se ali a imagem mostra parede, a face de uma parede ou um objeto.
  const ANDARES = [
    {
      nome: "Piso 1 · Plataformas",
      mapa: [
        "###########",
        "#....######",
        "#....#.##1#",
        "#....#....#",
        "##.###.##.#",
        "##.###.##c#",
        "#.........#",
        "#.........#",
        "#####.###.#",
        "#####z###.#",
        "#.........#",
        "#.bb...bb.#",
        "#bbb...bbb#",
        "#bbbI..bbb#",
        "#bbb...bbb#",
        "#bbb...bbb#",
        "#bbb...bbb#",
      ],
    },
    {
      nome: "Piso 2 · Saguão",
      mapa: [
        "###########",
        "#gg.2#...3#",
        "#....f....#",
        "#....#....#",
        "##..####..#",
        "##..####..#",
        "##...#....#",
        "#M...l....#",
        "##...#....#",
        "###.#####.#",
        "###.#####.#",
        "#....#....#",
        "#.gg.#4...#",
        "#....#....#",
        "#....#....#",
        "#1..##...##",
        "###########",
      ],
    },
    {
      nome: "Térreo · Rua",
      mapa: [
        "###########",
        "###########",
        "#2...#bEbb#",
        "#....#....#",
        "##..##....#",
        "##..##4...#",
        "#....#....#",
        "#....p....#",
        "#....#....#",
        "#3#..#.##.#",
        "###.##.##.#",
        "###.##....#",
        "###.##....#",
        "###T###.###",
        "rrrrrrrUrrr",
        "rrrrrrrrrrr",
        "rrrrrrrrrrr",
      ],
    },
  ];

  const FALAS_ERRADO = {
    M: "Passarela do metrô… ai, não era por aqui. Bora voltar!",
    T: "Isso é o ponto de táxi… o Uber não para aqui",
    E: "Estacionamento? Ninguém espera Uber aqui, só carro parado…",
  };

  const FALAS_BLOQUEIO = {
    z: "Fita de interditado. Esse caminho não vai.",
    c: "Catraca fechada. Sem bilhete, sem passagem!",
    l: "Carrinho de limpeza e piso molhado. Dá a volta, amor.",
    f: "Fila enorme no guichê. Não dá nem pra furar.",
    p: "Portão fechado. Tem que achar outro jeito.",
  };

  function resumo(errados, segundos) {
    const n = errados.size;
    const lugares = n === 0 ? "sem nenhum lugar errado" : n === 1 ? "1 lugar errado" : `${n} lugares errados`;
    const s = Math.max(1, Math.round(segundos));
    return `Achamos o Uber! (${lugares}, em ${s} s)` + (n === 3 ? " …igualzinho naquele dia ♥" : "");
  }

  // Liga a lógica a um conjunto de andares (os testes usam mapas de brinquedo).
  function criar(andares) {
    const casa = (andar, x, y) => {
      const a = andares[andar];
      if (!a || y < 0 || y >= a.mapa.length) return "#";
      return a.mapa[y][x] || "#";
    };
    const andavel = (ch) => /^[.IUMTE1-9]$/.test(ch);

    // cada dígito aponta para as suas duas pontas
    const escadas = {};
    andares.forEach((a, andar) => a.mapa.forEach((linha, y) => [...linha].forEach((ch, x) => {
      if (/[1-9]/.test(ch)) (escadas[ch] = escadas[ch] || []).push({ andar, x, y });
    })));
    const par = (ch, andar, x, y) =>
      escadas[ch].find((e) => e.andar !== andar || e.x !== x || e.y !== y);

    function novoEstado() {
      for (let andar = 0; andar < andares.length; andar++)
        for (let y = 0; y < andares[andar].mapa.length; y++) {
          const x = andares[andar].mapa[y].indexOf("I");
          if (x >= 0) return { andar, x, y, errados: new Set() };
        }
      throw new Error("mapa sem início");
    }

    function tentarAndar(estado, dx, dy) {
      const x = estado.x + dx;
      const y = estado.y + dy;
      const ch = casa(estado.andar, x, y);
      if (BLOQUEIOS.includes(ch)) return { tipo: "bloqueio", bloqueio: ch };
      if (!andavel(ch)) return { tipo: "parede" };
      if (/[1-9]/.test(ch)) {
        const de = estado.andar;
        const p = par(ch, de, x, y);
        Object.assign(estado, { andar: p.andar, x: p.x, y: p.y });
        return { tipo: "escada", de, para: p.andar };
      }
      estado.x = x;
      estado.y = y;
      if (ch === "U") return { tipo: "uber" };
      if ("MTE".includes(ch)) {
        const novo = !estado.errados.has(ch);
        estado.errados.add(ch);
        return { tipo: "errado", lugar: ch, novo };
      }
      return { tipo: "andou" };
    }

    // Busca em largura: o menor caminho até uma casa que satisfaça ehAlvo.
    function caminho(de, ehAlvo = (ch) => ch === "U") {
      const chave = (p) => `${p.andar},${p.x},${p.y}`;
      const anterior = new Map([[chave(de), null]]);
      const fila = [{ andar: de.andar, x: de.x, y: de.y }];
      for (let i = 0; i < fila.length; i++) {
        const atual = fila[i];
        for (const [dx, dy] of VIZINHAS) {
          const x = atual.x + dx;
          const y = atual.y + dy;
          const ch = casa(atual.andar, x, y);
          if (!andavel(ch)) continue;
          const prox = /[1-9]/.test(ch) ? par(ch, atual.andar, x, y) : { andar: atual.andar, x, y };
          const k = chave(prox);
          if (anterior.has(k)) continue;
          anterior.set(k, atual);
          if (ehAlvo(casa(prox.andar, prox.x, prox.y))) {
            const rota = [];
            for (let p = prox; chave(p) !== chave(de); p = anterior.get(chave(p)))
              rota.unshift({ andar: p.andar, x: p.x, y: p.y });
            return rota;
          }
          fila.push({ andar: prox.andar, x: prox.x, y: prox.y });
        }
      }
      return [];
    }

    return { ANDARES: andares, LARGURA, ALTURA, FALAS_ERRADO, FALAS_BLOQUEIO, resumo, casa, andavel, novoEstado, tentarAndar, caminho };
  }

  return { ...criar(ANDARES), criar };
})();

if (typeof module !== "undefined") module.exports = LAB;
