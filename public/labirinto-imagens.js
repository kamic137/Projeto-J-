// Manifesto das imagens ilustradas do labirinto (gerado por docs/labirinto-guias/preparar-imagens.html).
// Coordenadas em px das imagens ja reduzidas. A grade 11 x 17 foi conferida sobre cada andar
// (docs/labirinto-guias/conferir-grade.html): as paredes desenhadas caem nas linhas dela.
const IMAGENS_LAB = {
  andares: [1, 2, 3].map((n) => ({
    arquivo: `img/labirinto/andar-${n}.webp`, largura: 910, altura: 1365,
    grade: { x0: 103.1, y0: 49.8, casa: 64 },
  })),
  casal: {
    arquivo: "img/labirinto/casal.png",
    // x, y, w, h: recorte na folha; peX, peY: ponto entre os pés, dentro do recorte
    poses: {
      baixo0: { x: 0, y: 0, w: 123, h: 144, peX: 62, peY: 142 },
      baixo1: { x: 125, y: 0, w: 123, h: 144, peX: 62, peY: 142 },
      baixo2: { x: 250, y: 0, w: 124, h: 144, peX: 63, peY: 142 },
      cima0: { x: 0, y: 146, w: 123, h: 142, peX: 64, peY: 140 },
      cima1: { x: 125, y: 146, w: 124, h: 142, peX: 64, peY: 140 },
      cima2: { x: 251, y: 146, w: 124, h: 142, peX: 64, peY: 140 },
      direita0: { x: 0, y: 290, w: 119, h: 142, peX: 64, peY: 140 },
      direita1: { x: 121, y: 290, w: 118, h: 142, peX: 63, peY: 140 },
      direita2: { x: 241, y: 290, w: 118, h: 142, peX: 64, peY: 140 },
      esquerda0: { x: 0, y: 434, w: 119, h: 142, peX: 54, peY: 140 },
      esquerda1: { x: 121, y: 434, w: 118, h: 142, peX: 55, peY: 140 },
      esquerda2: { x: 241, y: 434, w: 119, h: 142, peX: 55, peY: 140 },
    },
  },
  objetos: {
    arquivo: "img/labirinto/objetos.png",
    // baseX, baseY: centro da base (onde toca o chão), dentro do recorte
    pecas: {
      z: { x: 0, y: 0, w: 81, h: 36, baseX: 40, baseY: 36 },
      c: { x: 83, y: 0, w: 81, h: 68, baseX: 40, baseY: 67 },
      l: { x: 0, y: 70, w: 91, h: 85, baseX: 46, baseY: 84 },
      f: { x: 93, y: 70, w: 91, h: 38, baseX: 45, baseY: 37 },
      p: { x: 0, y: 157, w: 81, h: 69, baseX: 40, baseY: 69 },
      M: { x: 83, y: 157, w: 66, h: 154, baseX: 33, baseY: 153 },
      T: { x: 0, y: 313, w: 66, h: 165, baseX: 33, baseY: 164 },
      E: { x: 68, y: 313, w: 66, h: 165, baseX: 33, baseY: 164 },
      U: { x: 0, y: 480, w: 67, h: 217, baseX: 33, baseY: 215 },
      uber: { x: 69, y: 480, w: 192, h: 86, baseX: 96, baseY: 85 },
    },
  },
};
// a chave da pose no manifesto: as chaves já são o número do quadro (0 = parado, 1 e 2 = os passos)
IMAGENS_LAB.chavePose = (direcao, quadro) => direcao + quadro;
if (typeof module !== "undefined") module.exports = IMAGENS_LAB;
