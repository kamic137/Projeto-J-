# 💌 Uma carta para você — pixel art feita de "eu te amo"

Animação interativa em Python + pygame em que **tudo na tela é pixel art formada
pela repetição da frase "eu te amo"**: o fundo, o envelope, o selo de coração,
o bilhete, o botão, o buquê de tulipas brancas e as partículas.

Roteiro:

1. **Carta fechada** — envelope flutuando com um selo de coração pulsando.
2. **Abertura** — clique na carta (ou ESPAÇO) e a aba gira para cima.
3. **Bilhete** — o bilhete sai do envelope e cresce até o centro da tela.
4. **Mensagem** — o texto é datilografado letra por letra.
5. **Botão "aceitar"** — surge no canto inferior direito do bilhete, com hover.
6. **Pedido** — um buquê de tulipas brancas floresce e aparece
   "Quer namorar comigo?" com letras ondulando e corações pulsando.

**Música:** uma valsinha aconchegante **original**, composta para este projeto
(harpa, arpejo, baixo e chocalho, no clima dos jogos de fazendinha), gerada
inteiramente por código — sem arquivos de áudio e sem direitos autorais de
terceiros. Ela começa no primeiro toque/clique (os navegadores bloqueiam som
antes disso) e pode ser ligada/desligada na notinha musical do canto.

**Celular:** com o celular em pé a tela vira retrato (600 × 1000) e o layout
inteiro se reorganiza; deitado, fica paisagem (1000 × 750). Girar o aparelho no
meio da animação continua a cena de onde estava.

## Rodar no computador

```bash
pip install -r requirements.txt
python main.py
```

| Tecla / ação                        | O que faz                               |
|-------------------------------------|-----------------------------------------|
| Toque/clique na carta / ESPAÇO      | Abre a carta                            |
| ESPAÇO ou toque (digitando)         | Mostra a mensagem inteira de uma vez    |
| Toque/clique em "aceitar" / ENTER   | Aceita o pedido e abre a cena final     |
| Notinha musical no canto / M        | Liga e desliga a música                 |
| R                                   | Reinicia a animação                     |
| ESC                                 | Sai (só no computador)                  |

Para testar o layout de celular no computador: `python main.py --retrato --toque`.

## Publicar como site (GitHub Pages)

O pygame roda no navegador graças ao [pygbag](https://pygame-web.github.io/),
que transforma o `main.py` em WebAssembly. Este repositório já vem com um
GitHub Actions (`.github/workflows/publicar-site.yml`) que gera e publica o
site sozinho a cada push na branch `main`.

1. Crie um repositório no GitHub e envie estes arquivos para a branch `main`:

   ```bash
   git init
   git add .
   git commit -m "Carta em pixel art: eu te amo"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
   git push -u origin main
   ```

2. No GitHub, abra **Settings → Pages** e, em **Build and deployment → Source**,
   escolha **GitHub Actions**.
3. Abra a aba **Actions**: o fluxo "Publicar site (GitHub Pages)" vai rodar
   (se ele já tinha rodado antes do passo 2, clique em **Run workflow**).
4. Quando terminar, o site fica em
   `https://SEU_USUARIO.github.io/SEU_REPOSITORIO/`.

> O primeiro carregamento no navegador demora alguns segundos: o site baixa o
> Python em WebAssembly antes de começar a animação.

## Testar a versão web no próprio computador (opcional)

```bash
pip install pygbag
pygbag .
```

Depois abra <http://localhost:8000>. (O pygbag recomenda o Python do
python.org; o Python da Microsoft Store pode dar problema com ele.)

## Estrutura

```
main.py                              # o programa inteiro (computador + navegador)
requirements.txt                     # pygame, para rodar no computador
.github/workflows/publicar-site.yml  # gera a versão web e publica no GitHub Pages
```

Sem imagens, fontes ou áudios externos: tudo é desenhado e tocado por código,
só com a biblioteca padrão do Python (`array`, `asyncio`, `io`, `math`,
`random`, `struct`, `sys`, `time`) e o pygame.
