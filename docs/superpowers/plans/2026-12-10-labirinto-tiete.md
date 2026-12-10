# Labirinto da Tietê: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** trocar o minijogo "Encontre o Monarca das Sombras" por um labirinto visto de cima, em que o Kami e a Tsunade, de mãos dadas, saem da Rodoviária Tietê até o ponto do Uber.

**Arquitetura:** a lógica do labirinto (mapas, movimento, escadas, lugares errados, caminho da dica e texto final) fica num arquivo novo e puro, `pagina/labirinto.js`. Ele é carregado antes do `app.js` como script comum (global `LAB`) e também roda no Node, para os testes. O desenho no canvas, os controles e o fluxo ficam em `pagina/app.js`, no lugar do `encontreOKami()`, e usam os utilitários que já existem lá.

**Tecnologia:** HTML, CSS e JavaScript puros, sem compilação. Testes com o runner nativo do Node (`node --test`, Node 26).

**Spec:** `docs/superpowers/specs/2026-12-10-labirinto-tiete-design.md`

## Restrições globais

- Textos fixos (exatos):
  - Rótulo: `[ Missão ] Rodoviária Tietê · 26/09/2026`
  - Título: `Encontre o ponto do Uber`
  - Dica: `primeira vez de vocês aqui… cuidado com as passagens bloqueadas`
  - Título no final: `Missão concluída ♥`
- Selos dos andares: `Piso 1 · Plataformas`, `Piso 2 · Saguão`, `Térreo · Rua`.
- Texto final: `Achamos o Uber! (N lugares errados, em X s)`. Quando passou pelos 3 lugares errados, acrescenta ` …igualzinho naquele dia ♥`.
- Contador: `lugares errados: N`.
- Lugares errados (os do dia): passarela do metrô (`M`), ponto de táxi (`T`), estacionamento (`E`).
- O Uber é um sedã preto em pixel art, sem logo.
- Os dois: lado a lado, de mãos dadas, de regata branca. Ele com cabelo cacheado e bigode, sem óculos; ela com cabelo escuro na altura do ombro.
- Pegadas da dica aos 35 s; botão "pular" aos 50 s (relógio real).
- Controle: setas na tela (padrão) ou deslizar, trocados por um botãozinho. A escolha fica salva em `localStorage["galaxia-darling:controle"]` (`"setas"` ou `"deslizar"`). Setas do teclado e WASD sempre funcionam.
- Conquista: `["kami", "Achamos o Uber", "saiu da Tietê com o Kami e achou o Uber", "alguém está perdido na rodoviária"]`. O id continua `kami`.
- Créditos: a linha vira `um par de jians · Patrick Jane`.
- Respeitar `MOVIMENTO_REDUZIDO`: troca de andar sem animação de movimento, só esmaecer.
- Espaço, Enter e Esc são da história (`acaoTeclado`): o jogo não usa essas teclas.
- Sem imagens novas: tudo desenhado no canvas.
- Grade de cada andar: 11 colunas x 17 linhas (em pé), casas de 16 px. A tela interna tem 176 x 272.
- Direção visual (spec, seção "Direção visual"). Imagens de referência em `.superpowers/sdd/2026-12-10-labirinto-tiete/referencias/`, só como estilo, sem copiar:
  - Visão de cima em 3/4: paredes com topo e face da frente, piso com textura, objetos com sombra e luzes com halo.
  - Personagens de RPG com sombreado de 2 a 3 tons, sombra no chão e 4 direções.
  - Kami: pele morena, cabelo preto cacheado volumoso, bigode e cavanhaque, tatuagens nos braços e no pescoço, corrente fina, regata branca, calça escura, tênis branco.
  - Tsunade: pele clara, cabelo escuro liso na altura do ombro, regata branca, jeans claro, unhas vinho.

## Foco da revisão

1. **Seta segurada ao passar pela escada:** ela continua segurando a seta depois da troca de andar. Esperado: os dois saem da escada para a casa seguinte, sem voltar para o outro andar. (Lógica testada na Tarefa 1; o movimento contínuo é verificado na Tarefa 2.)
2. **Tecla ou dedo "preso":** a janela perde o foco, o dedo sai da tela ou o toque é cancelado no meio do movimento. Esperado: os dois param e não andam sozinhos para sempre. (Tarefas 2 e 3.)
3. **Girar o celular no meio do jogo:** a tela se reajusta e o jogo continua de onde estava. (Tarefa 3.)
4. **Deslizar no celular:** arrastar na tela não rola a página nem dá zoom, e tocar no botão de trocar o controle não faz os dois andarem. (Tarefa 3.)
5. **"Pular" no meio do final ou de uma troca de andar:** fecha sem erro e não desbloqueia a conquista. Setas do teclado não rolam a página durante o jogo. (Tarefas 2 e 4.)

---

### Task 1: a lógica do labirinto (`pagina/labirinto.js`)

**Arquivos:**
- Criar: `pagina/labirinto.js`
- Criar: `testes/labirinto.test.js`
- Incluir no commit: a spec e este plano (`docs/superpowers/`)

**Interfaces:**
- Produz (global `LAB` no navegador; `module.exports = LAB` no Node):
  - `LAB.ANDARES: { nome: string, mapa: string[] }[]`: os 3 andares da Tietê, na ordem `[Plataformas, Saguão, Térreo]`, cada mapa com 17 linhas de 11 caracteres.
  - `LAB.criar(andares) -> Labirinto`: a mesma API ligada a outros mapas (usada nos testes). O próprio `LAB` é `criar(ANDARES)` com `ANDARES` e as constantes abaixo junto.
  - `Labirinto.casa(andar, x, y) -> string`: o caractere da casa, ou `"#"` fora do mapa.
  - `Labirinto.andavel(ch) -> boolean`: verdadeiro para `.` `I` `U` `M` `T` `E` e os dígitos `1` a `9`.
  - `Labirinto.novoEstado() -> { andar, x, y, errados: Set<string> }`: começa no `I`.
  - `Labirinto.tentarAndar(estado, dx, dy) -> Evento`: muda o `estado` e devolve:
    - `{ tipo: "parede" }`: não andou.
    - `{ tipo: "bloqueio", bloqueio: "z"|"c"|"l"|"f"|"p" }`: não andou.
    - `{ tipo: "andou" }`
    - `{ tipo: "escada", de: number, para: number }`: andou até a escada e já está na escada par, no outro andar.
    - `{ tipo: "errado", lugar: "M"|"T"|"E", novo: boolean }`
    - `{ tipo: "uber" }`
  - `Labirinto.caminho(de, ehAlvo = (ch) => ch === "U") -> {andar, x, y}[]`: o menor caminho, sem a casa de partida e com a casa de chegada. Subir ou descer a escada conta como chegar direto na escada par. Devolve `[]` quando não há caminho.
  - `LAB.FALAS_ERRADO: { M, T, E }` e `LAB.FALAS_BLOQUEIO: { z, c, l, f, p }`: uma fala para cada.
  - `LAB.resumo(errados: Set, segundos: number) -> string`: o texto final.

**Legenda dos mapas:**

| Caractere | Significado | Anda? |
|-----------|-------------|-------|
| `#` | parede | não |
| `.` | piso | sim |
| `I` | início, onde o ônibus dela chegou (só nas Plataformas) | sim |
| `U` | embarque por aplicativo (só no Térreo) | sim |
| `M` `T` `E` | metrô, táxi, estacionamento (becos sem saída) | sim |
| `z` `c` `l` `f` `p` | fita de interditado, catraca fechada, carrinho de limpeza, fila do guichê, portão fechado | não |
| `1` a `9` | escada: o mesmo dígito em dois andares é o mesmo lance | sim |
| `b` `g` `r` | ônibus estacionado, balcão (guichê ou lanchonete), rua | não |

Cada lugar errado fica num andar coerente: `M` no Saguão; `T` e `E` no Térreo.

- [ ] **Passo 1: escrever os testes que falham** em `testes/labirinto.test.js`

```js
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
```

- [ ] **Passo 2: rodar e ver falhar**

Rodar: `node --test testes/`
Esperado: FAIL com `Cannot find module '../pagina/labirinto.js'`.

- [ ] **Passo 3: implementar `pagina/labirinto.js`**

`const LAB = (() => { … })();` e, no fim, `if (typeof module !== "undefined") module.exports = LAB;`. `caminho` é uma busca em largura sobre `(andar, x, y)`: ao entrar numa escada, o vizinho vira a escada par. Os três mapas são desenhados à mão seguindo a legenda e a ordem da história: das Plataformas sobe ao Saguão (metrô ali perto), desce ao Térreo (táxi), volta, e acha o estacionamento antes do embarque por aplicativo. Os testes travam as regras. Cada fala é uma frase curta, no tom do site; a do táxi é `Isso é o ponto de táxi… o Uber não para aqui`.

- [ ] **Passo 4: rodar e ver passar**

Rodar: `node --test testes/`
Esperado: todos os testes passam.

- [ ] **Passo 5: commit**

```bash
git add pagina/labirinto.js testes/labirinto.test.js docs/superpowers
git commit -m "Labirinto da Tiete: mapas e logica (testada)"
```

---

### Task 2: o jogo no navegador, jogável pelo teclado do início ao fim

**Arquivos:**
- Modificar: `pagina/index.html`: o `#jogo` (textos, `aria-label` do canvas, selo do andar, contador) e o `<script src="labirinto.js?v=1">` antes do `app.js`.
- Modificar: `pagina/app.js`: a seção "ENCONTRE O KAMI NA TIETÊ" (perto da linha 2943) é substituída. `roteiro()` chama `labirintoDaTiete()`. Atualizar a linha `kami` de `CONQUISTAS`.
- Modificar: `pagina/estilo.css`: o bloco "minijogo" (perto da linha 1310); o canvas deixa de ter `cursor: pointer`.

**Interfaces:**
- Consome: `LAB.ANDARES`, `LAB.novoEstado`, `LAB.tentarAndar`, `LAB.casa`, `LAB.FALAS_ERRADO`, `LAB.FALAS_BLOQUEIO`, `LAB.resumo` (Tarefa 1). Do `app.js`: `$`, `mostrar`, `espera`, `esperarClique`, `desbloquear`, `SPRITES.coracao`, `telaCobertaJogo`, `MOVIMENTO_REDUZIDO`, `limitar`.
- Produz:
  - `async function labirintoDaTiete(): Promise<void>`: abre o `#jogo`, roda até ela fechar e resolve.
  - `entradaJogo`: `{ teclas: string[], botao: string|null, dedo: string|null }`, com `direcaoJogo() -> [dx, dy] | null`. Vale a origem mais recente que estiver ativa. A Tarefa 3 preenche `botao` e `dedo`.
  - `jogoAtual`: `{ fim: boolean, inicio: number, fechar(pulou: boolean): Promise<void> }`, ou `null` fora do jogo. A Tarefa 4 usa para as dicas e o "pular".
  - `function desenharCasal(g, x, y, direcao, quadro)`: os dois de mãos dadas, `direcao` em `"baixo"|"cima"|"esquerda"|"direita"` e `quadro` 0 (parado), 1 ou 2 (passos). Cada um tem cerca de 11 x 22 px, passa da casa para cima e tem sombra no chão.

- [ ] **Passo 1: substituir o jogo antigo**

Apagar `encontreOKami`, `desenharMonarca`, `SOLDADO`, `novaPessoa`, `desenharRodoviaria`, `desenharPessoa` e as listas da multidão (`PELES`, `CABELOS`, `ROUPAS`, `CALCAS`, `TIPOS_CABELO`, `KAMI`, `sorteio`), se ficarem sem uso (confirmar com grep). Manter `telaCobertaJogo`, que outra cena também usa.

- [ ] **Passo 2: implementar `labirintoDaTiete()`**

- Tela interna de 176 x 272 (11 x 17 casas de 16 px), escalada para caber no espaço com `image-rendering: pixelated`.
- Cada andar é pré-desenhado uma vez num canvas próprio, na direção visual das Restrições globais:
  - Paredes com topo e face da frente.
  - Piso com textura e a paleta do andar.
  - Objetos de rodoviária com sombra: bancos, lixeiras, plantas, guichês, painel de partidas e ônibus.
  - Luminárias com halo.
  - Escadas em degraus.
  - Placas com ícone nos lugares errados e no embarque por aplicativo.
  - Os 5 bloqueios bem reconhecíveis.
- O casal é desenhado depois do piso, e as faces de parede das linhas de baixo por cima dele, para dar profundidade.
- O casal anda 1 casa a cada 0,15 s, com movimento suave entre as casas, enquanto `direcaoJogo()` devolver uma direção.
- Escada: escurece e clareia em 0,3 s; com `MOVIMENTO_REDUZIDO`, só esmaece. O selo troca o nome do andar.
- `errado` com `novo`: a fala vai para `.jogo-retorno`, aparece um ✗ na placa e o contador atualiza. `errado` repetido: só a fala.
- `bloqueio`: a fala do bloqueio.
- `uber`: o sedã preto vem pela rua até a calçada; os dois entram (somem); o carro pisca o alerta e sai pela direita, em cerca de 2,5 s. Depois o título vira `Missão concluída ♥`, o `#jogo` ganha a classe `achou`, o retorno mostra `LAB.resumo(...)`, roda `desbloquear("kami")`, e um toque (ou Enter/Espaço, via `esperarClique`) fecha.
- Teclado: `keydown`/`keyup` de setas e WASD enquanto `jogoAtual` existir, com `preventDefault` nas setas.
- `blur` e `visibilitychange` limpam `entradaJogo`.

- [ ] **Passo 3: textos em volta**

No `#jogo`: o rótulo, o título e a dica das Restrições globais. Canvas: `aria-label="Labirinto da Rodoviária Tietê: leve os dois até o ponto do Uber"`. Conquista `kami` com os textos das Restrições globais. Créditos: `um par de jians · Patrick Jane`.

- [ ] **Passo 4: verificar no navegador**

Servir com `python -m http.server 5500 --bind 127.0.0.1` dentro de `pagina/`. Abrir `http://127.0.0.1:5500/` e rodar `labirintoDaTiete()` no console.
Esperado:
- Sem erros no console.
- Pelas setas, dá para ir do início ao Uber passando pelos 3 lugares errados.
- O final mostra `Achamos o Uber! (3 lugares errados, em X s) …igualzinho naquele dia ♥`.
- A conquista aparece, e Enter fecha o jogo.
- Segurando a seta através de uma escada, os dois não voltam para o andar anterior.
- Trocar de aba com a seta apertada faz os dois pararem.
- As setas não rolam a página.

- [ ] **Passo 5: commit**

```bash
git add pagina/app.js pagina/index.html pagina/estilo.css
git commit -m "Labirinto da Tiete: o jogo no lugar do Monarca"
```

---

### Task 3: controles de toque (setas na tela e deslizar)

**Arquivos:**
- Modificar: `pagina/index.html`: dentro do `#jogo`, uma `.jogo-setas` com 4 botões `data-dir="cima|baixo|esquerda|direita"` (aria-labels `Andar para cima` etc.) e um `button.jogo-controle` discreto no canto da tela (`aria-label="Trocar o controle: setas ou deslizar"`).
- Modificar: `pagina/app.js`: dentro de `labirintoDaTiete()`.
- Modificar: `pagina/estilo.css`: o layout do palco.

**Interfaces:**
- Consome: `entradaJogo` e `direcaoJogo()` (Tarefa 2).
- Produz: `const CHAVE_CONTROLE = "galaxia-darling:controle"`; a classe `#jogo.deslizar` quando o modo é deslizar (esconde as setas).

- [ ] **Passo 1: implementar**

- Setas na tela: `pointerdown` liga `entradaJogo.botao`; `pointerup`, `pointercancel` e `pointerleave` desligam. Segurar continua andando.
- Deslizar: `pointerdown` no canvas guarda a origem e captura o ponteiro. Em `pointermove`, com mais de 10 px de distância, `entradaJogo.dedo` vira o eixo dominante. `pointerup` e `pointercancel` desligam. No modo deslizar, o canvas fica com `touch-action: none`.
- O botão de trocar alterna o modo, salva em `CHAVE_CONTROLE` e não mexe nos dois.
- Layout: em pé, as setas ficam abaixo do mapa; deitado, ao lado. Nunca por cima do labirinto.
- Ao girar a tela ou redimensionar, a escala do canvas é refeita e o estado continua.

- [ ] **Passo 2: verificar no navegador**

Repetir a Tarefa 2 em 375 x 812 (preset mobile) e em 1024 x 768, com o mouse fazendo as vezes do dedo.
Esperado:
- Setas na tela: segurar anda e soltar para.
- Deslizar: arrastar anda na direção do arraste, e a página não rola.
- O botão troca o modo, e a escolha continua depois de recarregar.
- Girar de 375 x 812 para 812 x 375 no meio do jogo mantém os dois no mesmo lugar.
- Soltar o ponteiro fora do botão para os dois.

- [ ] **Passo 3: commit**

```bash
git add pagina/app.js pagina/index.html pagina/estilo.css
git commit -m "Labirinto da Tiete: setas na tela e deslizar, com botao para trocar"
```

---

### Task 4: dicas, "pular" e publicação

**Arquivos:**
- Modificar: `pagina/app.js`, `pagina/index.html` (versões: `estilo.css?v=37`, `app.js?v=38`, `labirinto.js?v=1`).

**Interfaces:**
- Consome: `LAB.caminho` (Tarefa 1) e `jogoAtual` (Tarefa 2).

- [ ] **Passo 1: implementar**

- Aos 35 s do relógio real, sem ter terminado, mostrar pegadas pulsando nas próximas 6 casas de `LAB.caminho(estado)` que estão no andar atual. Recalcular a cada passo.
- Aos 50 s, mostrar o `.jogo-pular`. Ele chama `jogoAtual.fechar(true)`: fecha em qualquer momento (troca de andar, carro chegando) sem desbloquear a conquista.

- [ ] **Passo 2: verificar no navegador**

Esperado:
- Parado por 35 s, as pegadas aparecem e levam até o Uber, passando pelas escadas.
- Aos 50 s, o "pular" aparece.
- "Pular" no meio do carro chegando fecha sem erro, e a conquista não aparece.
- Com movimento reduzido (`prefers-reduced-motion`), a troca de andar só esmaece.
- Toda a história continua depois do jogo (constelação etc.).
- `node --test testes/` continua passando.

- [ ] **Passo 3: commit**

```bash
git add pagina/app.js pagina/index.html
git commit -m "Labirinto da Tiete: pegadas de dica, pular e versoes"
```
