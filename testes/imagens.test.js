const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const IMG = require("../pagina/labirinto-imagens.js");
const existe = (a) => fs.existsSync(path.join(__dirname, "../pagina", a));

test("os arquivos existem e somam no máximo 2,5 MB", () => {
  const arquivos = [...IMG.andares.map((a) => a.arquivo), IMG.casal.arquivo, IMG.objetos.arquivo];
  for (const a of arquivos) assert.ok(existe(a), a);
  const total = arquivos.reduce((s, a) => s + fs.statSync(path.join(__dirname, "../pagina", a)).size, 0);
  assert.ok(total <= 2.5 * 1024 * 1024, `${(total / 1048576).toFixed(2)} MB`);
});

test("as 12 poses do casal, com os pés na mesma altura por direção", () => {
  for (const d of ["baixo", "cima", "direita", "esquerda"]) {
    const ps = [0, 1, 2].map((q) => IMG.casal.poses[d + q]);
    ps.forEach((p) => assert.ok(p && p.w > 0 && p.h > 0, d));
    assert.ok(Math.max(...ps.map((p) => p.h - p.peY)) - Math.min(...ps.map((p) => p.h - p.peY)) <= 2, `${d}: pés desalinhados`);
  }
});

test("as 10 peças dos objetos", () => {
  for (const k of ["z", "c", "l", "f", "p", "M", "T", "E", "U", "uber"]) assert.ok(IMG.objetos.pecas[k], k);
});

test("a grade de cada andar cabe na imagem", () => {
  for (const a of IMG.andares) {
    assert.ok(a.grade.x0 >= 0 && a.grade.x0 + 11 * a.grade.casa <= a.largura + 1);
    assert.ok(a.grade.y0 >= 0 && a.grade.y0 + 17 * a.grade.casa <= a.altura + 1);
  }
});

test("chavePose: o quadro 0 é o parado (chave 0) e 1 e 2 são os passos", () => {
  assert.equal(IMG.chavePose("baixo", 0), "baixo0");
  assert.equal(IMG.chavePose("esquerda", 1), "esquerda1");
  assert.equal(IMG.chavePose("cima", 2), "cima2");
  for (const d of ["baixo", "cima", "direita", "esquerda"]) for (const q of [0, 1, 2]) assert.ok(IMG.casal.poses[IMG.chavePose(d, q)], d + q);
});
