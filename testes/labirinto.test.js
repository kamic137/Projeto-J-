const { test } = require("node:test");
const assert = require("node:assert/strict");
const LAB = require("../pagina/labirinto.js");

const casas = (fn) => LAB.ANDARES.flatMap((a, andar) =>
  a.mapa.flatMap((linha, y) => [...linha].map((ch, x) => ({ andar, x, y, ch })))).filter(fn);
const vizinhasAndaveis = (c) => [[1, 0], [-1, 0], [0, 1], [0, -1]]
  .filter(([dx, dy]) => LAB.andavel(LAB.casa(c.andar, c.x + dx, c.y + dy))).length;

test("três andares de 11 x 17, só com a legenda", () => {
  assert.deepEqual(LAB.ANDARES.map((a) => a.nome), ["Piso 1 · Plataformas", "Piso 2 · Saguão", "Térreo · Rua"]);
  for (const a of LAB.ANDARES) {
    assert.equal(a.mapa.length, 17);
    for (const l of a.mapa) assert.match(l, /^[#.IUMTEzclfp1-9bgr]{11}$/);
  }
});

test("um início nas Plataformas e um Uber no Térreo, na calçada da rua", () => {
  assert.deepEqual(casas((c) => c.ch === "I").map((c) => c.andar), [0]);
  const u = casas((c) => c.ch === "U");
  assert.deepEqual(u.map((c) => c.andar), [2]);
  assert.equal(LAB.casa(2, u[0].x, u[0].y + 1), "r");
});

test("lugares errados nos andares certos e sem saída", () => {
  assert.deepEqual(casas((c) => "MTE".includes(c.ch)).map((c) => c.ch + c.andar).sort(), ["E2", "M1", "T2"]);
  for (const c of casas((c) => "MTE".includes(c.ch))) assert.equal(vizinhasAndaveis(c), 1, c.ch);
});

test("os cinco tipos de bloqueio aparecem", () => {
  for (const b of "zclfp") assert.ok(casas((c) => c.ch === b).length >= 1, b);
});

test("cada escada liga dois andares diferentes e nenhuma encosta em outra", () => {
  const escadas = casas((c) => /[1-9]/.test(c.ch));
  for (const d of new Set(escadas.map((c) => c.ch))) {
    const par = escadas.filter((c) => c.ch === d);
    assert.equal(par.length, 2, d);
    assert.notEqual(par[0].andar, par[1].andar, d);
  }
  for (const c of escadas)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      assert.doesNotMatch(LAB.casa(c.andar, c.x + dx, c.y + dy), /[1-9]/);
});

test("a rota certa tem de 45 a 80 passos e sobe ou desce escada pelo menos 3 vezes", () => {
  const e = LAB.novoEstado();
  const rota = LAB.caminho(e);
  assert.ok(rota.length >= 45 && rota.length <= 80, `rota com ${rota.length} passos`);
  const trocas = [e, ...rota].filter((p, i, r) => i > 0 && p.andar !== r[i - 1].andar).length;
  assert.ok(trocas >= 3, `${trocas} trocas de andar`);
});

test("cada lugar errado fica a no máximo 8 passos da rota certa", () => {
  const e = LAB.novoEstado();
  const rota = [e, ...LAB.caminho(e)];
  for (const lugar of "MTE") {
    const desvio = Math.min(...rota.map((p) => LAB.caminho(p, (ch) => ch === lugar).length || Infinity));
    assert.ok(desvio <= 8, `${lugar} a ${desvio} passos`);
  }
});

test("todo lugar errado e todo bloqueio têm fala", () => {
  for (const l of "MTE") assert.ok(LAB.FALAS_ERRADO[l]);
  for (const b of "zclfp") assert.ok(LAB.FALAS_BLOQUEIO[b]);
});

// um labirinto de brinquedo para o movimento
const MINI = LAB.criar([
  { nome: "a", mapa: ["#####", "#I.1#", "#z.T#", "#####"] },
  { nome: "b", mapa: ["#####", "#1.U#", "#####", "#####"] },
]);

test("tentarAndar: parede, bloqueio, piso, lugar errado, escada e Uber", () => {
  const e = MINI.novoEstado();
  assert.deepEqual([e.andar, e.x, e.y], [0, 1, 1]);
  assert.deepEqual(MINI.tentarAndar(e, -1, 0), { tipo: "parede" });
  assert.deepEqual(MINI.tentarAndar(e, 0, 1), { tipo: "bloqueio", bloqueio: "z" });
  assert.deepEqual([e.x, e.y], [1, 1]);
  assert.deepEqual(MINI.tentarAndar(e, 1, 0), { tipo: "andou" });
  assert.deepEqual(MINI.tentarAndar(e, 0, 1), { tipo: "andou" });
  assert.deepEqual(MINI.tentarAndar(e, 1, 0), { tipo: "errado", lugar: "T", novo: true });
  assert.deepEqual(MINI.tentarAndar(e, -1, 0), { tipo: "andou" });
  assert.deepEqual(MINI.tentarAndar(e, 1, 0), { tipo: "errado", lugar: "T", novo: false });
  assert.deepEqual([...e.errados], ["T"]);
  MINI.tentarAndar(e, -1, 0); MINI.tentarAndar(e, 0, -1);
  assert.deepEqual(MINI.tentarAndar(e, 1, 0), { tipo: "escada", de: 0, para: 1 });
  assert.deepEqual([e.andar, e.x, e.y], [1, 1, 1]);
  assert.deepEqual(MINI.tentarAndar(e, -1, 0), { tipo: "parede" });   // não volta sozinho pela escada
  assert.deepEqual(MINI.tentarAndar(e, 1, 0), { tipo: "andou" });
  assert.deepEqual(MINI.tentarAndar(e, 1, 0), { tipo: "uber" });
});

test("caminho atravessa a escada e devolve [] sem saída", () => {
  assert.deepEqual(MINI.caminho(MINI.novoEstado()).map((p) => [p.andar, p.x, p.y]),
    [[0, 2, 1], [1, 1, 1], [1, 2, 1], [1, 3, 1]]);
  assert.deepEqual(MINI.caminho(MINI.novoEstado(), (ch) => ch === "M"), []);
});

test("resumo do final", () => {
  assert.equal(LAB.resumo(new Set(), 41.6), "Achamos o Uber! (sem nenhum lugar errado, em 42 s)");
  assert.equal(LAB.resumo(new Set(["T"]), 0.2), "Achamos o Uber! (1 lugar errado, em 1 s)");
  assert.equal(LAB.resumo(new Set(["T", "E"]), 30), "Achamos o Uber! (2 lugares errados, em 30 s)");
  assert.equal(LAB.resumo(new Set(["M", "T", "E"]), 58),
    "Achamos o Uber! (3 lugares errados, em 58 s) …igualzinho naquele dia ♥");
});

test("cada bloqueio fecha um atalho: abrir qualquer um deixa a rota certa mais curta", () => {
  const rota = (andares) => { const l = LAB.criar(andares); return l.caminho(l.novoEstado()).length; };
  const base = rota(LAB.ANDARES);
  for (const b of "zclfp") {
    const aberto = LAB.ANDARES.map((a) => ({ nome: a.nome, mapa: a.mapa.map((l) => l.replaceAll(b, ".")) }));
    assert.ok(rota(aberto) < base, `${b}: ${rota(aberto)} não é menor que ${base}`);
  }
});
