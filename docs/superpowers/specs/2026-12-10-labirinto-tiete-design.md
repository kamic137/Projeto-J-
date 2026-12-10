# Labirinto da Tietê: achar o ponto do Uber

Substitui o minijogo "Encontre o Monarca das Sombras" (`encontreOKami()` em `pagina/app.js`).

## Intenção

Em 26/09/2026, no primeiro encontro, o Kami e a Tsunade se perderam juntos na Rodoviária Tietê.
Era a primeira vez dos dois lá. Procurando onde o Uber pegava os passageiros, eles subiram e
desceram escadas várias vezes, erraram o lugar umas 3 vezes e demoraram para achar o certo.

O jogo de hoje (ela precisa achar o Kami no meio da multidão) não conta essa história: eles não
se perderam um do outro, se perderam *juntos*. O labirinto conta: os dois, de mãos dadas,
procurando a saída até o Uber.

## Objetivos

- Recriar o dia: dois andares ou mais ligados por escadas, passagens bloqueadas, 3 lugares
  errados e o ponto certo do Uber no fim.
- Ser fiel ao dia: os dois de regata branca, como na polaroid da Liberdade (que é do mesmo dia).
- Funcionar bem no celular em pé, que é onde ela provavelmente vai jogar.
- Ser curto: cerca de 1 minuto, porque o jogo fica logo no começo da história.

## Não-objetivos

- Labirinto sorteado ou rejogável: o mapa é fixo e desenhado à mão.
- Planta fiel da Tietê real: é uma Tietê de pixel art, inspirada no dia.
- Placar, vidas, derrota ou contagem regressiva.

## Anti-objetivos (seria um fracasso mesmo funcionando)

- Ela ficar travada e a história não andar: sempre há dica e o botão "pular".
- O controle brigar com o celular (rolar a página, dar zoom, o dedo cobrir o caminho).
- Virar um labirinto qualquer, sem os detalhes daquele dia.

## Restrições

- Mesmo lugar na história: `roteiro()` chama o jogo logo depois do `linkStart()`.
- Mesmo elemento `#jogo` (janela de missão do Sistema no topo, tela, retorno, "pular") e o mesmo
  `telaCobertaJogo` (pausa a cena principal enquanto o jogo cobre a tela).
- Pixel art desenhada no canvas, sem imagens novas, no estilo dos bonequinhos de hoje.
- Respeitar `MOVIMENTO_REDUZIDO` (sem tremidas; transições viram esmaecer).
- As teclas Espaço/Enter/Esc já são da história (`acaoTeclado`): o jogo usa setas e WASD.

## Abordagens

1. **Visto de cima, um andar por vez (escolhida).** Cada andar aparece inteiro, visto de cima,
   como nos RPGs antigos. Pisar numa escada troca de andar com uma transição rápida. Dá
   sensação de labirinto, cabe no celular em pé, e o mapa feito à mão garante os 3 erros e as
   passagens bloqueadas na ordem da história.
2. **Visto de lado (prédio cortado ao meio).** O sobe e desce fica muito visível, mas vira um
   corredor, e um prédio largo fica espremido no celular em pé.
3. **Labirinto sorteado.** Dá para jogar de novo, mas perde os 3 erros e a ordem da história.

O Kami escolheu a 1.

## Decidido com o Kami

- Labirinto para os dois saírem da Tietê e acharem o ponto do Uber.
- Obstáculos: passagens bloqueadas.
- Controle: setas na tela **e** deslizar o dedo, com um botãozinho discreto para trocar.
- Fiel ao dia: os dois de regata branca como na polaroid; sai o Monarca das Sombras.
- Visto de cima, um andar por vez.
- Os 3 lugares errados são os de verdade: passarela do metrô, ponto de táxi e estacionamento.
- O Uber é um sedã preto.
- Visual guiado pelas imagens de referência que o Kami mandou (ver "Direção visual").

## Direção visual

O Kami mandou imagens de referência. Elas guiam o estilo, e nada é copiado delas:

- **Labirinto:** masmorra azul vista de cima com tochas, vila roxa à noite, templo na selva com
  vários níveis e escadas, planta de salas ligadas por corredores. Daí vêm:
  - Visão de cima em 3/4: as paredes têm topo e uma face da frente visível, então os ambientes
    leem como salas ligadas por corredores, não como uma grade de quadradinhos.
  - Piso com textura (rejunte, variação, desgaste), objetos com sombra e luzes com halo (nas
    referências são tochas; na rodoviária, luminárias e placas acesas).
  - Escadas desenhadas como degraus e um mapa em pé, no formato da tela do celular.
- **Personagens:** sprites de RPG em pixel art com sombreado em 2 ou 3 tons, sombra no chão e
  andando nas 4 direções.
  - **Kami:** pele morena, cabelo preto cacheado e volumoso, bigode e cavanhaque, tatuagens nos
    braços e no pescoço, corrente fina, regata branca, calça escura e tênis branco.
  - **Tsunade:** pele clara, cabelo escuro liso na altura do ombro, regata branca, calça jeans
    clara e unhas vinho.
  - Os dois iguais à polaroid da Liberdade, que é do mesmo dia.
- **Cores:** cada andar com a sua paleta, dentro das cores do site (roxos, rosas e laranjas de
  fim de tarde):
  - Plataformas: concreto azulado.
  - Saguão: piso claro com luz quente e o painel de partidas aceso em laranja.
  - Térreo: rua roxa de fim de tarde, com postes acesos.

## O design

### A missão

- Topo (janela do Sistema): rótulo `[ Missão ] Rodoviária Tietê · 26/09/2026`, título
  **"Encontre o ponto do Uber"**, dica *"primeira vez de vocês aqui… cuidado com as passagens
  bloqueadas"*.
- Os dois começam na plataforma onde o ônibus dela chegou.

### Os andares

São três andares, e o nome de cada um aparece num selinho no canto da tela ("Piso 1 ·
Plataformas"):

| Andar | O que tem |
|-------|-----------|
| Plataformas | onde o ônibus dela chegou (início), ônibus estacionados, escadas |
| Saguão | guichês, painel de partidas, lanchonete, passarela do metrô |
| Térreo (rua) | ponto de táxi, estacionamento, **embarque por aplicativo** (o certo) |

O mapa é feito à mão, numa grade, e segue estas regras:

- A rota certa usa as escadas pelo menos 3 vezes (sobe e desce, como no dia).
- Os 3 lugares errados (os mesmos daquele dia) ficam em becos sem saída que o caminho natural
  visita: **passarela do metrô**, **ponto de táxi** e **estacionamento**. Cada um tem uma placa
  com ícone.
- Pelo menos 5 passagens bloqueadas, cada uma de um jeito: fita zebrada de "interditado",
  catraca fechada, carrinho de limpeza com placa de piso molhado, fila do guichê e portão
  fechado. Elas são paredes com cara de obstáculo.
- Andando sem saber o caminho, dá para resolver em 40 a 60 segundos.
- Cada andar cabe inteiro na tela, sem rolar: uma grade em pé de 11 colunas por 17 linhas.

### Os dois

- Um só bonequinho: os dois lado a lado, de mãos dadas, com os traços da "Direção visual",
  virados para onde andam (4 direções) e com passinho ao andar.
- Andam de casa em casa na grade, com movimento suave, e continuam andando enquanto o
  controle está pressionado.

### Os controles

- **Setas na tela (padrão):** uma cruz de 4 botões no espaço que sobra ao lado ou abaixo do
  mapa, sem cobrir o labirinto. Segurar o botão continua andando.
- **Deslizar:** o dedo funciona como um joystick. Enquanto ele está na tela, os dois andam na
  direção em que o dedo foi arrastado a partir do toque. A tela não rola nem dá zoom.
- **Botãozinho discreto** no canto da tela para trocar entre os dois modos. A escolha fica
  salva no aparelho.
- **Teclado:** setas e WASD sempre funcionam.

### Os lugares errados e os bloqueios

- Ao chegar num lugar errado, aparece uma fala no retorno (uma diferente para cada lugar), por
  exemplo *"Isso é o ponto de táxi… o Uber não para aqui"*. A placa ganha um ✗ e o contador
  "lugares errados: N" aumenta. Cada lugar conta uma vez só.
- Ao bater num bloqueio, aparece uma falinha curta ("Interditado… por aqui não dá").

### Dicas e "pular"

- Aos 35 s, uma trilha discreta de pegadas mostra os próximos passos até a escada certa (ou até
  o Uber, se já estiverem no térreo certo). O caminho é calculado por busca em largura sobre
  os andares e as escadas.
- Aos 50 s, aparece o botão "pular", como hoje.

### O final

- No ponto certo, o Uber (um sedã preto em pixel art, sem logo) encosta, os dois entram, ele
  pisca o pisca-alerta e sai pela rua.
- O título vira **"Missão concluída ♥"** (a janela muda de cor, como hoje) e o retorno diz
  *"Achamos o Uber! (N lugares errados, em X s)"*.
- Se ela passou pelos 3 lugares errados, o retorno acrescenta *"…igualzinho naquele dia ♥"*.
- Um toque fecha o jogo e a história continua.

### O que muda em volta

- A conquista `kami` mantém o id (quem já desbloqueou continua com ela) e muda o texto para
  **"Achamos o Uber"**, com *"saiu da Tietê com o Kami e achou o Uber"* e a mesma dica
  (*"alguém está perdido na rodoviária"*).
- Nos créditos, sai "o Monarca das Sombras" e ninguém entra no lugar: a linha fica
  "um par de jians · Patrick Jane".
- Sai o código do jogo antigo que fica sem uso: multidão, Monarca, soldados de sombra e o CSS
  do "ARISE".

## Fica para quem constrói

- O desenho exato de cada andar, respeitando as regras acima.
- As cores e os detalhes da pixel art (piso, paredes, placas, ônibus, carro).
- As falas exatas de cada lugar errado e de cada bloqueio.
- O tamanho da casa e da grade, e como a tela escala para caber, sem perder a nitidez.
