# Labirinto ilustrado: personagens e andares no estilo dos modelos do Kami

Substitui a arte do labirinto da Tietê: os personagens (`pagina/labirinto-arte.js`, parte do casal)
e os andares (o resto do mesmo arquivo). A lógica (`pagina/labirinto.js`), o fluxo, os controles e
os textos (`pagina/app.js`) continuam.

## Intenção

O Kami gerou uma folha de personagens dos dois (4 direções x 3 poses de caminhada, fundo
transparente) num gerador de imagens e quer usar exatamente esses modelos no jogo. Eles são bem mais
detalhados que a pixel art de 16 px do labirinto, e a diferença quebraria a cena. Por isso o
labirinto também passa a vir do mesmo gerador, para tudo parecer um só jogo.

## Objetivos

- Os dois no jogo com a folha do Kami: nítidos no celular e com caminhada de verdade (3 poses
  por direção).
- Os 3 andares (Plataformas, Saguão, Térreo · Rua) como ilustrações do mesmo gerador, no mesmo
  estilo dos personagens.
- Os bloqueios, as placas dos lugares errados e do embarque e o Uber (sedã preto) também no mesmo
  estilo.
- A história do jogo não muda:
  - subir e descer escadas pelo menos 3 vezes;
  - 5 tipos de bloqueio que forçam desvio;
  - metrô, táxi e estacionamento como becos perto da rota;
  - o embarque por aplicativo no fim;
  - pegadas aos 35 s e "pular" aos 50 s;
  - os mesmos textos e a mesma conquista.

## Não-objetivos

- Mudar os controles, os textos, as dicas ou a duração (cerca de 1 minuto).
- Planta fiel da Tietê real.
- Câmera rolando: cada andar continua inteiro na tela.

## Anti-objetivos

- Ela ficar presa porque a imagem mostra um caminho que a grade invisível não deixa passar, ou o
  contrário.
- Texto embaralhado nas placas, que gerador de imagem costuma errar.
- O site ficar pesado para carregar no celular.
- A história travar se uma imagem não carregar.

## Abordagens

1. **O Kami gera os 3 andares a partir de guias, e o jogo é montado por cima (escolhida).** Eu
   faço uma planta-guia e um texto pronto por andar. Ele gera as imagens, e eu ajusto a grade
   invisível para bater com o que foi desenhado. É o mais coeso, mas depende das imagens saírem
   com corredores claros.
2. **O Kami gera um conjunto de peças, e eu monto os andares.** A planta fica exata, mas é difícil
   o gerador fazer peças que se encaixem sem emenda, e são muitas.
3. **Eu redesenho o labirinto no código, com mais detalhe.** Não depende dele, mas não chega ao
   estilo dos personagens.

## Decidido com o Kami

- Usar a folha de personagens dele (`folha.png`: 4 linhas, que são frente, costas, direita e
  esquerda, por 3 colunas, que são passo, parado e passo).
- O tamanho dos dois no jogo é o da prévia aprovada: cerca de 30 px do mapa de altura, quase 2
  casas.
- Os andares vêm do gerador dele, pela abordagem 1.
- O gerador é o Gemini, que aceita imagem de referência junto com o texto. Cada pedido vai com a
  planta-guia do andar e a folha de personagens (para o estilo).

## O design

### O trabalho em três etapas

1. **Guias (eu).** Para cada andar, uma planta-guia em PNG (em pé, proporção 2:3) e um texto pronto
   para o Gemini, que recebe junto a planta e a folha de personagens.
   - **A planta:** vista de cima, em pé, com a grade de casas. Marca as paredes, os corredores, as
     escadas, os lugares do metrô, do táxi, do estacionamento e do embarque, onde ficam os ônibus e
     os guichês, e onde vocês começam.
   - **O texto:** pede o mesmo estilo da folha de personagens (mandada junto como referência), vista
     de cima em 3/4, sem pessoas, sem texto escrito, sem bloqueios nem placas (esses vêm à parte),
     e o clima de cada andar:
     - Plataformas: concreto azulado com ônibus.
     - Saguão: piso claro com luz quente e o painel de partidas aceso.
     - Térreo: rua roxa de fim de tarde com postes acesos.
   - **Os objetos:** um terceiro texto pede uma folha de objetos com fundo transparente: os 5
     bloqueios (fita zebrada de interditado, catraca fechada, carrinho de limpeza com placa de piso
     molhado, fila do guichê, portão fechado), as 4 placas só com ícone (metrô, táxi, "P",
     celular/pino do aplicativo) e o sedã preto de lado.
2. **Imagens (o Kami).** Ele gera os 3 andares e a folha de objetos e me manda. Se um andar sair
   com corredores confusos, gera de novo.
3. **Montagem (eu).**
   - **A grade:** para cada andar, refaço a grade invisível de `LAB.ANDARES` (onde dá para andar,
     escadas, lugares errados, bloqueios) em cima da imagem. As regras testadas de hoje continuam
     valendo: rota de 45 a 80 passos, escada pelo menos 3 vezes, becos a no máximo 8 passos da
     rota, cada bloqueio fechando um atalho. Se a imagem pedir, a grade pode mudar de tamanho.
   - **O desenho:** o jogo passa a ser desenhado num canvas em alta resolução (a resolução real da
     tela). Por cima da imagem do andar entram:
     - as pegadas de dica;
     - os bloqueios e as placas, recortados da folha de objetos, nas casas da grade;
     - os ✗ dos lugares errados;
     - o casal, com a sombra;
     - o Uber no final.
   - **O que continua:** a troca de andar (escurece e clareia), a falinha ao bater, o contador e o
     resto do fluxo.

### Os personagens

- Recortados da folha do Kami.
- Parado: a pose do meio da direção. Andando: alterna as duas dos lados.
- Os pés de cada pose alinhados, para não tremer entre os quadros.

### Peso e carregamento

- Imagens convertidas para o tamanho que o celular precisa: andares com cerca de 2,5x a tela
  interna de hoje, e a folha de personagens só com as 12 poses reduzidas.
- Alvo: cerca de 2 MB no total, carregando durante a abertura do site, antes do jogo.
- Se alguma imagem não carregar, o jogo usa a arte em pixel de hoje, para a história não travar.

### Profundidade

Os dois são desenhados sempre por cima da imagem do andar, porque a imagem é uma camada só e as
paredes da frente não cobrem os dois. Numa vista de cima em 3/4 isso é aceitável.

## Fica para quem constrói

- O formato exato das plantas-guia e dos textos.
- Como recortar e posicionar cada objeto e placa.
- A resolução final das imagens, dentro do alvo de peso.
- Como alinhar a grade com cada imagem.
- O tamanho da grade de cada andar.
- Como o canvas de alta resolução acompanha a escala da tela.
