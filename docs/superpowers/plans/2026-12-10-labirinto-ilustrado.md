# Labirinto ilustrado: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trocar a arte do labirinto da Tietê (andares, objetos e casal) por imagens geradas pelo Kami no Gemini, no estilo da folha de personagens dele, mantendo a lógica, o fluxo e os textos.

**Architecture:** são três peças.
- **Imagens:** ficam em `pagina/img/labirinto/` e são descritas por um manifesto puro, `pagina/labirinto-imagens.js` (global `IMAGENS_LAB`, também `module.exports`): o arquivo, os recortes e a âncora de cada pose e objeto.
- **Desenho:** um módulo novo, `pagina/labirinto-ilustrado.js` (global `ILUSTRADO`), desenha o jogo num canvas em alta resolução, que fica por cima da tela de hoje. `app.js` escolhe entre ele e a arte em pixel de hoje, que fica como reserva se as imagens não carregarem.
- **Grade:** a de `LAB.ANDARES` é refeita para bater com cada imagem.

**Tech Stack:** HTML, CSS e JS puros, sem compilação; testes com `node --test` (Node 26).

**Spec:** `docs/superpowers/specs/2026-12-10-labirinto-ilustrado-design.md`

## Global Constraints

- **Gerador e imagens:** o gerador é o Gemini, com imagem de referência. Cada andar é pedido com a planta-guia do andar mais a folha de personagens do Kami.
- **Planta-guia:** PNG em pé, na proporção 2:3, com a grade 11 x 17 de hoje centralizada.
- **Pedido dos andares:** vista de cima em 3/4; sem pessoas, sem texto escrito, sem bloqueios e sem placas.
- **Clima de cada andar:**
  - Plataformas: concreto azulado com ônibus.
  - Saguão: piso claro com luz quente e o painel de partidas aceso.
  - Térreo: rua roxa de fim de tarde com postes acesos.
- **Folha de objetos, com fundo transparente:**
  - os 5 bloqueios: fita zebrada de interditado, catraca fechada, carrinho de limpeza com placa de piso molhado, fila do guichê e portão fechado;
  - as 4 placas só com ícone: metrô, táxi, "P" e celular/pino do aplicativo;
  - o sedã preto de lado, virado para a direita.
- **Folha de personagens:** 4 linhas (`baixo`, `cima`, `direita`, `esquerda`) por 3 colunas (passo, parado, passo). Quadro 0 é a coluna do meio, 1 a da esquerda e 2 a da direita. Altura no jogo: cerca de 30 px do mapa.
- **Regras da grade:** as regras de hoje continuam valendo e os testes de `testes/labirinto.test.js` continuam verdes:
  - rota de 45 a 80 passos;
  - escada pelo menos 3 vezes;
  - becos M, T e E a no máximo 8 passos da rota;
  - cada bloqueio fecha um atalho;
  - U na calçada, com a rua embaixo.
- **Sem mudar** controles, textos, conquista, pegadas aos 35 s, "pular" aos 50 s, `MOVIMENTO_REDUZIDO` nem `jogoAtual.fechar(pulou)`.
- **Peso:** cerca de 2 MB no total em `pagina/img/labirinto/`. As imagens carregam durante a abertura. Se alguma falhar, o jogo usa a arte em pixel de hoje.
- **Versões:** subir `app.js`, `estilo.css` e qualquer script que mudar; os scripts novos entram com `?v=1`.

## Review Focus

1. **A grade não bate com o desenho:** uma parede pintada onde dá para andar, ou um corredor pintado onde não dá. Ela não pode ficar presa nem atravessar parede. Verificado na Task 3, passo 4.
2. **Rede lenta no celular:** o jogo abre antes de as imagens chegarem. Esperado: espera um pouco ou cai na arte em pixel, sem travar. Task 4, passo 4.
3. **Girar o celular ou redimensionar no meio do jogo:** o canvas de alta resolução acompanha e continua nítido. Task 4, passo 4.
4. **Poses da caminhada com os pés desalinhados:** o casal "pula" entre quadros. Task 2, teste de âncoras e passo 4.
5. **Pular, terminar e reabrir:** o canvas novo some junto com o jogo e não deixa resto na tela. Task 4, passo 4.

---

### Task 1: os guias para o Gemini

**Files:**
- Create: `docs/labirinto-guias/planta-1-plataformas.png`, `planta-2-saguao.png`, `planta-3-terreo.png`
- Create: `docs/labirinto-guias/pedidos.md`, com os textos prontos para o Gemini (3 andares e 1 folha de objetos), em português, cada um dizendo quais imagens anexar.
- Create: `docs/labirinto-guias/gerar-plantas.html`, uma página descartável que desenha as plantas a partir de `pagina/labirinto.js`. Fica para poder refazer.

**Interfaces:**
- Consome: `LAB.ANDARES` de `pagina/labirinto.js`.

- [ ] **Step 1: desenhar as plantas a partir da grade de hoje**
  - Fundo neutro e grade 11 x 17 centralizada na proporção 2:3.
  - Paredes em cinza-escuro e piso claro.
  - Escadas com degraus e uma seta mostrando para onde levam.
  - Ônibus (`b`), balcões (`g`) e rua (`r`) com formas simples.
  - Os lugares M, T, E e U pintados com uma cor clara de "área", com legenda fora da planta, na margem.
  - O início marcado.
  - Bloqueios (`zclfp`) desenhados como piso, porque vêm à parte.
  - Nada de personagens.
- [ ] **Step 2: escrever `pedidos.md`**
  - Cada pedido de andar descreve o estilo (o mesmo da folha anexada), a vista, a proporção, o clima e a regra principal: "siga a planta: paredes onde ela tem paredes, corredores onde ela tem corredores; sem pessoas, sem texto, sem placas".
  - O pedido de objetos lista as 10 peças com fundo transparente, numa grade com espaço entre elas.
- [ ] **Step 3: conferir**
  - Abrir as 3 plantas e comparar com `LAB.ANDARES`: toda casa andável está clara, toda parede escura, e cada escada tem o par certo.
  - Mandar as plantas e o `pedidos.md` para o Kami. **A execução para aqui** até ele mandar as imagens: os 3 andares e a folha de objetos.
- [ ] **Step 4: commit**

```bash
git add docs/labirinto-guias docs/superpowers
git commit -m "Labirinto ilustrado: plantas-guia e pedidos para o Gemini"
```

---

### Task 2: as imagens no site e o manifesto

**Files:**
- Create: `pagina/img/labirinto/` com:
  - `andar-1.webp`, `andar-2.webp`, `andar-3.webp`;
  - `casal.png`: as 12 poses reduzidas, numa folha compacta;
  - `objetos.png`: as 10 peças recortadas.
- Create: `pagina/labirinto-imagens.js`, o manifesto (global `IMAGENS_LAB`, também `module.exports`).
- Create: `testes/imagens.test.js`.
- Create: `docs/labirinto-guias/preparar-imagens.html`, a página que recorta, reduz e exporta. Fica para poder refazer.

**Interfaces:**
- Produz `IMAGENS_LAB`:
  - `andares: [{ arquivo, largura, altura, grade: { x0, y0, casa } }]`: onde a grade 11 x 17 cai em cada imagem, em px da imagem.
  - `casal: { arquivo, poses: { [direcao + quadro]: { x, y, w, h, peX, peY } } }`: as 12 chaves de `baixo0` a `esquerda2`; `peX` e `peY` são o ponto entre os pés.
  - `objetos: { arquivo, pecas: { z, c, l, f, p, M, T, E, U, uber: { x, y, w, h, baseX, baseY } } }`.

- [ ] **Step 1: escrever o teste que falha** (`testes/imagens.test.js`)

```js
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
```

- [ ] **Step 2: rodar e ver falhar**

Rodar: `node --test testes/`
Esperado: FAIL com `Cannot find module '../pagina/labirinto-imagens.js'`.

- [ ] **Step 3: preparar as imagens e o manifesto**
  - **Andares:** reduzidos para cerca de 2,5 x 176 de largura (`grade.casa` por volta de 40 px) e exportados em WebP com qualidade por volta de 82.
  - **Casal:** cada célula da folha recortada pelo canal alfa. A âncora vai entre os pés, na base comum da linha. As poses são reduzidas para cerca de 30 x 2,5 x 1,2 px de altura (sobra para telas 3x) e montadas numa folha compacta.
  - **Objetos:** recortados pelo canal alfa, com a base no chão.
- [ ] **Step 4: rodar e ver passar; conferir as poses**

Rodar: `node --test testes/`
Esperado: tudo verde.

Conferir também uma folha de controle com as 12 poses sobre o piso. Os pés não podem pular entre quadros.
- [ ] **Step 5: commit**

```bash
git add pagina/img/labirinto pagina/labirinto-imagens.js testes/imagens.test.js docs/labirinto-guias
git commit -m "Labirinto ilustrado: imagens do Gemini no site e manifesto"
```

---

### Task 3: a grade alinhada às imagens

**Files:**
- Modify: `pagina/labirinto.js` (`ANDARES`).
- Modify: `testes/labirinto.test.js`, só se o tamanho da grade mudar (hoje são 11 x 17).

**Interfaces:**
- Consome: as imagens e `IMAGENS_LAB.andares[i].grade` (Task 2).
- Mantém a API inteira de `LAB`.

- [ ] **Step 1: sobrepor a grade de hoje a cada imagem** numa página de conferência: a imagem do andar com a grade e as letras de `LAB.ANDARES` por cima, semitransparentes.
- [ ] **Step 2: refazer cada mapa** para que:
  - `#` caia em parede ou objeto desenhado, e `.` em piso livre;
  - escadas, ônibus, balcões e rua batam com o desenho;
  - M, T, E e U caiam nas áreas pintadas;
  - bloqueios `zclfp` fiquem em piso livre que forme atalho (eles são desenhados por cima).
  Mantendo todas as regras dos testes.
- [ ] **Step 3: rodar os testes**

Rodar: `node --test testes/`
Esperado: tudo verde.
- [ ] **Step 4: conferir as sobreposições**
  - Salvar as 3 sobreposições finais e olhar casa por casa: nenhum piso andável sobre parede desenhada, nenhum corredor desenhado bloqueado na grade (Foco 1).
  - Ajustar `grade` no manifesto se a imagem estiver deslocada.
- [ ] **Step 5: commit**

```bash
git add pagina/labirinto.js pagina/labirinto-imagens.js testes/labirinto.test.js
git commit -m "Labirinto ilustrado: grade de cada andar alinhada à imagem"
```

---

### Task 4: o desenho em alta resolução

**Files:**
- Create: `pagina/labirinto-ilustrado.js` (global `ILUSTRADO`).
- Modify: `pagina/app.js`: o laço de `labirintoDaTiete()` escolhe o desenho; o pré-carregamento entra na abertura do site.
- Modify: `pagina/index.html`: um canvas `.jogo-tela-hd` sobreposto a `.jogo-tela`, os scripts novos e as versões.
- Modify: `pagina/estilo.css`: posicionar o canvas novo.

**Interfaces:**
- Consome: `IMAGENS_LAB` (Task 2) e `LAB` (Task 3).
- Produz:
  - `ILUSTRADO.carregar() -> Promise<boolean>`: começa a baixar as imagens uma vez só e resolve `true` quando todas carregaram, ou `false` se alguma falhar.
  - `ILUSTRADO.pronto: boolean`.
  - `ILUSTRADO.desenhar(g, escala, cena)`. `g` é o contexto do canvas de alta resolução e `escala` são os px de tela por px do mapa. `cena = { andar, errados: Set, pegadas: [{x, y}], casal: { x, y, direcao, quadro, alpha }, bloqueios: true, uber: { x, y, alerta } | null }`, em coordenadas do mapa (176 x 272 por andar).

- [ ] **Step 1: implementar `ILUSTRADO`**
  - A ordem de desenho: a imagem do andar, as pegadas, os bloqueios e as placas nas casas da grade (os ✗ sobre as placas dos lugares já visitados), a sombra e o casal (pose de `IMAGENS_LAB.casal`, com os pés na base da casa), e o Uber.
  - `imageSmoothingQuality = "high"`.
- [ ] **Step 2: ligar no jogo**
  - Se `ILUSTRADO.pronto`, `labirintoDaTiete()` monta a `cena` no lugar das chamadas de `ARTE_LAB` e desenha no canvas HD. O canvas HD tem o tamanho em CSS da tela vezes `devicePixelRatio`, refeito no `ResizeObserver` que já existe.
  - Se não estiver pronto, tudo fica como hoje.
  - A troca de andar, a batida e o fim usam as mesmas variáveis de hoje (alpha, deslocamento).
  - Chamar `ILUSTRADO.carregar()` no início da história, para baixar durante a abertura.
- [ ] **Step 3: rodar os testes**

Rodar: `node --test testes/`
Esperado: tudo verde.
- [ ] **Step 4: conferir no navegador** (servir `pagina/` na porta 5500, já que a 8765 é bloqueada)
  - **Celular em pé (375 x 812) e deitado (812 x 375):** jogar do início ao Uber passando pelos 3 lugares errados.
  - **Durante o jogo:** girar a tela no meio; as pegadas aos 35 s; "pular" aos 50 s; "pular" no meio do carro.
  - **Reabrir:** fechar e abrir de novo sem sobrar nada do canvas.
  - **Imagens bloqueadas** (simular falha): o jogo cai na arte em pixel.
  - **Movimento reduzido.**
  - **Console:** nenhum erro.
  - Salvar capturas e mandar para o Kami.
- [ ] **Step 5: commit**

```bash
git add pagina/labirinto-ilustrado.js pagina/app.js pagina/index.html pagina/estilo.css
git commit -m "Labirinto ilustrado: o jogo desenhado com as imagens do Gemini"
```
