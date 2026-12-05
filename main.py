# -*- coding: utf-8 -*-
# =============================================================================
#  CARTA DE AMOR EM PIXEL ART TIPOGRAFICA  -  tudo feito de "eu te amo"
# -----------------------------------------------------------------------------
#  Instalacao da dependencia:
#      pip install pygame
#
#  Execucao no computador:
#      python main.py
#
#  Versao web (navegador), com pygbag:
#      pip install pygbag
#      pygbag .            -> abre em http://localhost:8000
#      (o GitHub Actions do repositorio gera e publica o site sozinho)
#
#  Controles:
#      Clique/toque na carta / ESPACO .. abre a carta
#      ESPACO ou toque (digitando) ..... mostra a mensagem inteira de uma vez
#      Clique/toque em "aceitar" / ENTER aceita o pedido
#      Nota musical no canto / M ....... liga e desliga a musica
#      R ............................... reinicia a animacao
#      ESC ............................. sai (no computador)
#
#  Celular: com o celular em pe a tela vira retrato (600 x 1000) e todo o
#  layout se reorganiza; deitado, fica paisagem (1000 x 750). Girar o
#  aparelho no meio da animacao mantem a cena onde estava.
#
#  Musica: uma melodia ORIGINAL composta para este projeto (harpa, arpejo,
#  baixo e chocalho, clima aconchegante de jogo de fazendinha), sintetizada
#  por codigo - sem arquivos de audio e sem direitos autorais de terceiros.
#  Ela comeca no primeiro toque/clique (navegadores bloqueiam som antes disso).
#
#  Como funciona a "pixel art tipografica":
#      A tela e uma grade logica de celulas de 10 x 10 px (100 x 75 deitado).
#      Cada celula SEMPRE mostra um caractere da frase "eu te amo " em loop.
#      Tudo (fundo, envelope, selo, bilhete, botao, buque, particulas) e
#      desenhado numa superficie minuscula de 100 x 75 "pixels" que guarda so
#      a COR de cada celula. Ela e ampliada para 1000 x 750 e multiplicada por
#      uma mascara pre-renderizada com as letras: cada letra recebe a cor da
#      sua celula, e as silhuetas surgem so do contraste entre as cores.
#      Os textos "aceitar" e "Quer namorar comigo?" usam uma fonte em pixel art
#      em que cada "pixel" tambem e uma letra de "eu te amo".
#
#  Bibliotecas: so a biblioteca padrao (array, asyncio, io, math, random,
#  struct, sys, time) + pygame. O asyncio e o que permite rodar o mesmo
#  arquivo no navegador (pygbag); array/io/struct montam a musica na memoria.
# =============================================================================

import array
import asyncio
import io
import math
import random
import struct
import sys
import time

import pygame


# =============================================================================
# CONFIGURACOES GERAIS
# =============================================================================
CELULA = 10                            # 10 x 10 px por celula da grade
FPS = 60
NO_NAVEGADOR = sys.platform == "emscripten"   # True quando roda via pygbag

FRASE = "eu te amo "
LETRAS_FRASE = FRASE.replace(" ", "")  # "euteamo": letras usadas como "pixels"
# Cada linha da grade continua a frase 1 letra "adiante" da anterior. Assim os
# espacos da frase formam diagonais limpas (um tecido de "eu te amo") em vez
# de colunas vazias, e as silhuetas ficam bem mais legiveis.
DESLOCAMENTO_LINHA = 1
FONTES_MONO = "consolas,couriernew,dejavusansmono,liberationmono,monospace"
TAMANHO_FONTE_GRADE = 14
# Halo suave ao redor de cada letra: intensidade dos aneis de 1, 2 e 3 px.
# Deixa as silhuetas mais "cheias" sem apagar a leitura de "eu te amo".
HALO_LETRAS = (0.5, 0.28, 0.12)

MENSAGEM = (
    "Eu te amo muito minha princesa, a melhor coisa que me aconteceu foi ter te "
    "conhecido e principalmente ter voltado a falar contigo esse ano. O que eu "
    "sinto por ti e indescritivel e nao pode ser medido por nada nesse mundo, "
    "sinto que nosso amor vem de outras vidas, e tudo que eu mais quero e passar "
    "todas elas com voce meu bem. Para sempre seu Darling"
)
INSTRUCAO = "Clique na carta ou pressione ESPACO para abrir"
INSTRUCAO_TOQUE = "Toque na carta para abrir"
DICA_REINICIAR = "Pressione R para reiniciar"
TEXTO_BOTAO = "aceitar"
PERGUNTA = "Quer namorar comigo?"

# --- Geometria fixa (em celulas da grade) -------------------------------------
ENV_L, ENV_A = 47, 30                  # largura / altura do envelope
BILHETE_DENTRO_L, BILHETE_DENTRO_A = 37, 24   # bilhete guardado no envelope
BORDA_BILHETE = 4                      # espessura da moldura do bilhete (celulas)

# --- Layouts: paisagem (computador / celular deitado) e retrato (em pe) -------
# Posicoes em celulas; AREA_MENSAGEM em pixels. CARTAO_GUARDADO = para onde o
# bilhete encolhe na cena final (centro_x, y, largura, altura).
LAYOUTS = {
    False: {
        "LARGURA": 1000, "ALTURA": 750,
        "ENV_CX": 49.5, "ENV_CY": 40.0,
        "NOTA_FINAL": (8, 3, 83, 66),
        "AREA_MENSAGEM": (150, 100, 690, 438),
        "BOTAO": (57, 55, 28, 9),
        "CARTAO_GUARDADO": (15, 52, 25, 19),
        "BUQUE_BASE": (55, 79),
        "ICONE_SOM": (93, 67),
        "PERGUNTA_LINHAS": ("Quer namorar", "comigo?"),
        "PERGUNTA_Y": 14, "LINHA_FIM_PERGUNTA": 19,
        # coracoes pulsantes ao redor da pergunta: (coluna, linha, fase)
        "CORACOES_PERGUNTA": [(9, 5, 0.0), (91, 5, 0.5), (24, 14, 0.25),
                              (76, 14, 0.75), (4, 15, 0.6), (96, 15, 0.1)],
    },
    True: {
        "LARGURA": 600, "ALTURA": 1000,
        "ENV_CX": 29.5, "ENV_CY": 45.0,
        "NOTA_FINAL": (2, 3, 55, 90),
        "AREA_MENSAGEM": (86, 98, 418, 668),
        "BOTAO": (24, 78, 28, 9),
        "CARTAO_GUARDADO": (29, 112, 25, 19),      # desliza para fora da tela
        "BUQUE_BASE": (29, 101),
        "ICONE_SOM": (53, 93),
        "PERGUNTA_LINHAS": ("Quer", "namorar", "comigo?"),
        "PERGUNTA_Y": 20, "LINHA_FIM_PERGUNTA": 28,
        "CORACOES_PERGUNTA": [(10, 6, 0.0), (49, 6, 0.5), (4, 24, 0.25),
                              (55, 24, 0.75), (16, 35, 0.6), (43, 35, 0.1)],
    },
}


def configurar_layout(retrato):
    """Troca todas as medidas que dependem da orientacao da tela (as funcoes
    leem estes valores globais na hora de desenhar)."""
    g = globals()
    g.update(LAYOUTS[retrato])
    g["RETRATO"] = retrato
    g["AREA_MENSAGEM"] = pygame.Rect(LAYOUTS[retrato]["AREA_MENSAGEM"])
    g["COLUNAS"] = g["LARGURA"] // CELULA
    g["LINHAS"] = g["ALTURA"] // CELULA


configurar_layout(False)               # padrao: paisagem

# --- Tempos das transicoes (segundos) ---------------------------------------
DUR_ABRIR = 1.3        # aba do envelope girando
DUR_SUBIR = 1.5        # bilhete deslizando para fora
DUR_EXPANDIR = 1.7     # bilhete crescendo ate o centro
ATRASO_DIGITACAO = 0.35
ATRASO_BOTAO = 0.6     # depois que a mensagem termina
DUR_BOTAO = 0.7
ESPERA_GUARDAR = 0.3   # a mensagem some antes de o bilhete encolher
DUR_GUARDAR = 1.4      # bilhete encolhendo para o canto
INICIO_BUQUE, DUR_BUQUE = 0.4, 1.8
INICIO_FLORES = 2.0
INICIO_PERGUNTA = 1.0
INICIO_CORACOES = 2.6
INICIO_FAISCAS = 1.4

# --- Paleta -------------------------------------------------------------------
FUNDO_TOPO = (44, 12, 50)              # azul-noite / ameixa
FUNDO_BASE = (96, 16, 42)              # vinho profundo
SOMBRA = (12, 2, 7)

ENV_ABA = (255, 240, 222)              # aba de cima: creme bem claro
ENV_ABA_LUZ = (255, 255, 250)
ENV_LATERAL = (206, 126, 142)          # abas laterais: rosa sombreado
ENV_FRENTE = (242, 180, 184)           # aba de baixo: rosa claro
ENV_DOBRA = (164, 74, 102)
ENV_CONTORNO = (118, 26, 60)           # vincos e bordas: vinho escuro
ENV_FORRO = (242, 148, 176)
ENV_INTERIOR = (112, 40, 72)           # parede interna, na sombra
ENV_INTERIOR_SOMBRA = (64, 16, 38)
ENV_BORDA_INTERNA = (212, 128, 150)

SELO_CORPO = (226, 22, 60)
SELO_PULSO = (255, 64, 96)
SELO_BORDA = (124, 6, 32)
SELO_BRILHO = (255, 178, 192)
SELO_ANEL = (58, 4, 20)

BIL_OURO_ESCURO = (176, 110, 46)
BIL_OURO = (250, 204, 110)
BIL_ROSA = (244, 120, 162)
BIL_ROSA_CLARO = (252, 196, 210)
BIL_PAPEL = (255, 246, 232)            # papel visto "de longe"
BIL_MARCA = (236, 212, 206)            # marca d'agua "eu te amo" do papel
BIL_FUNDO_PAPEL = (253, 245, 233)      # papel limpo entre as letras
BIL_RASCUNHO = (214, 118, 150)         # linhas de texto vistas de longe
BIL_CORACAO = (232, 36, 80)
TEXTO_TINTA = (112, 16, 46)

BOTAO_OURO, BOTAO_OURO_FOCO = (236, 182, 92), (255, 238, 168)
BOTAO_ROSA, BOTAO_ROSA_FOCO = (242, 66, 128), (255, 128, 176)
# miolo rosa-vinho escuro: deixa o rotulo "aceitar" bem legivel por cima
BOTAO_MIOLO, BOTAO_MIOLO_FOCO = (88, 10, 46), (132, 20, 70)
BOTAO_LUZ = (255, 236, 244)
BOTAO_SOMBRA = (178, 136, 136)

TUL_BRANCO = (255, 255, 255)           # petalas: branco puro
TUL_MARFIM = (236, 226, 204)           # ...marfim
TUL_PEROLA = (172, 172, 194)           # ...cinza-perola (vinco entre petalas)
TUL_CINZA = (132, 130, 156)            # ...sombra na base da flor
TUL_CONTORNO = (14, 6, 16)
VERDE_ESMERALDA = (26, 156, 100)
VERDE_FOLHA = (88, 182, 72)
VERDE_FOLHA_ESCURA = (60, 146, 62)
VERDE_ESCURO = (16, 92, 58)
LACO_ROSA = (255, 166, 198)
LACO_CLARO = (255, 218, 232)
LACO_OURO = (246, 206, 120)
LACO_CONTORNO = (72, 12, 38)
FAISCA_CENTRO = (255, 255, 236)
FAISCA_PONTA = (255, 222, 150)

PERGUNTA_TOPO = (255, 248, 252)
PERGUNTA_BASE = (255, 112, 166)
ROTULO_TOPO = (255, 255, 255)
ROTULO_BASE = (255, 210, 228)

PALETA_CORACOES = [
    (255, 92, 132), (255, 140, 172), (236, 38, 80),
    (255, 184, 204), (250, 112, 152), (210, 40, 100),
]

COR_CHAVE = (255, 0, 255)              # cor transparente dos sprites


# =============================================================================
# FUNCOES UTILITARIAS (easing, interpolacao, cores, fontes)
# =============================================================================
def limitar(v, minimo=0.0, maximo=1.0):
    return minimo if v < minimo else maximo if v > maximo else v


def lerp(a, b, t):
    return a + (b - a) * t


def ease_out_cubic(t):
    """Desacelera suavemente no final: rapido no inicio, macio na chegada."""
    t = limitar(t)
    return 1.0 - (1.0 - t) ** 3


def misturar(c1, c2, t):
    return (int(c1[0] + (c2[0] - c1[0]) * t),
            int(c1[1] + (c2[1] - c1[1]) * t),
            int(c1[2] + (c2[2] - c1[2]) * t))


def escurecer(c, fator):
    return (min(255, int(c[0] * fator)),
            min(255, int(c[1] * fator)),
            min(255, int(c[2] * fator)))


def perimetro(x, y, w, h):
    """Lista as celulas da borda de um retangulo, em sentido horario."""
    pts = [(x + i, y) for i in range(w)]
    pts += [(x + w - 1, y + j) for j in range(1, h)]
    pts += [(x + i, y + h - 1) for i in range(w - 2, -1, -1)]
    pts += [(x, y + j) for j in range(h - 2, 0, -1)]
    return pts


def criar_brilho_radial(w, h, cor, expoente=2.0):
    """Superficie com um brilho radial (para somar com BLEND_RGB_ADD)."""
    surf = pygame.Surface((w, h)).convert()
    meio_w, meio_h = w / 2.0, h / 2.0
    for y in range(h):
        for x in range(w):
            dx = (x + 0.5 - meio_w) / meio_w
            dy = (y + 0.5 - meio_h) / meio_h
            f = max(0.0, 1.0 - math.sqrt(dx * dx + dy * dy)) ** expoente
            surf.set_at((x, y), escurecer(cor, f))
    return surf


def quebrar_linhas(texto, fonte, largura_max):
    """Word wrap: quebra o texto em linhas que cabem em largura_max pixels."""
    linhas, atual = [], ""
    for palavra in texto.split(" "):
        teste = palavra if not atual else atual + " " + palavra
        if fonte.size(teste)[0] <= largura_max:
            atual = teste
        else:
            if atual:
                linhas.append(atual)
            atual = palavra
    if atual:
        linhas.append(atual)
    return linhas


_cache_fontes = {}


def carregar_fonte(tamanho, negrito=True):
    """Fonte do sistema (Consolas...) no computador. No navegador nao existem
    fontes do sistema: usa a fonte embutida no proprio pygame."""
    chave = (tamanho, negrito)
    fonte = _cache_fontes.get(chave)
    if fonte is None:
        fonte = None
        if not NO_NAVEGADOR and "--fonte-padrao" not in sys.argv:
            try:
                fonte = pygame.font.SysFont(FONTES_MONO, tamanho, bold=negrito)
            except Exception:
                fonte = None
        if fonte is None:   # a fonte embutida desenha ~1/3 menor que o tamanho pedido
            fonte = pygame.font.Font(None, int(round(tamanho * 1.5)))
        _cache_fontes[chave] = fonte
    return fonte


def fonte_para_celula(celula, tamanho_max):
    """Maior fonte (ate tamanho_max) em que as letras de "eu te amo" cabem
    numa celula - funciona com qualquer fonte, inclusive a do navegador."""
    chave = ("celula", celula, tamanho_max)
    if chave in _cache_fontes:
        return _cache_fontes[chave]
    escolhida = None
    for tamanho in range(tamanho_max, 4, -1):
        fonte = carregar_fonte(tamanho)
        caixas = [fonte.render(ch, True, (255, 255, 255)).get_bounding_rect()
                  for ch in set(LETRAS_FRASE)]
        altura_e = fonte.render("e", True, (255, 255, 255)).get_bounding_rect().height
        if max(c.width for c in caixas) <= celula and altura_e <= celula - 2:
            escolhida = fonte
            break
    if escolhida is None:
        escolhida = carregar_fonte(5)
    _cache_fontes[chave] = escolhida
    return escolhida


def desloc_vertical(fonte, celula):
    """Mesma linha de base para todas as letras: centraliza a altura do 'e'."""
    ref = fonte.render("e", True, (255, 255, 255)).get_bounding_rect()
    return (celula - ref.height) // 2 - ref.y


def criar_ladrilho(fonte, ch, celula, desloc_y, aneis):
    """Uma celula: a letra branca + um halo suave que NAO sai da celula
    (assim os espacos da frase continuam escuros e nitidos)."""
    glifo = fonte.render(ch, True, (255, 255, 255))
    caixa = glifo.get_bounding_rect()
    letra = pygame.Surface((celula, celula)).convert()
    letra.fill((0, 0, 0))
    letra.blit(glifo, ((celula - caixa.width) // 2 - caixa.x, desloc_y))

    ladrilho = letra.copy()
    for raio, intensidade in enumerate(aneis, start=1):
        if intensidade <= 0:
            continue
        halo = pygame.Surface((celula, celula)).convert()
        halo.fill((0, 0, 0))
        for dx in range(-raio, raio + 1):
            for dy in range(-raio, raio + 1):
                if max(abs(dx), abs(dy)) == raio:
                    halo.blit(letra, (dx, dy), special_flags=pygame.BLEND_RGB_MAX)
        k = int(255 * intensidade)
        halo.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
        ladrilho.blit(halo, (0, 0), special_flags=pygame.BLEND_RGB_MAX)
    return ladrilho


def ladrilho_com_alfa(ladrilho):
    """Converte o ladrilho (branco sobre preto) em branco com transparencia."""
    w, h = ladrilho.get_size()
    surf = pygame.Surface((w, h), pygame.SRCALPHA)
    for y in range(h):
        for x in range(w):
            surf.set_at((x, y), (255, 255, 255, ladrilho.get_at((x, y))[0]))
    return surf


# =============================================================================
# PIXEL ART: CORACOES, TULIPAS, LACO, FAISCAS
# =============================================================================
# 'X' = corpo, 'h' = brilho, '.' = vazio
CORACOES_PIXEL = [
    [".X.X.",
     "XhXXX",
     "XXXXX",
     ".XXX.",
     "..X.."],
    [".XX.XX.",
     "XhXXXXX",
     "XXXXXXX",
     ".XXXXX.",
     "..XXX..",
     "...X..."],
    [".XXX.XXX.",
     "XXhXXXXXX",
     "XhXXXXXXX",
     "XXXXXXXXX",
     ".XXXXXXX.",
     "..XXXXX..",
     "...XXX...",
     "....X...."],
    ["..XX...XX..",
     ".XXXX.XXXX.",
     "XXhXXXXXXXX",
     "XhXXXXXXXXX",
     "XXXXXXXXXXX",
     ".XXXXXXXXX.",
     "..XXXXXXX..",
     "...XXXXX...",
     "....XXX....",
     ".....X....."],
]

# Tulipas: W = branco puro (petala da frente), I = marfim (petalas laterais),
#          P = cinza-perola (vincos entre petalas), G = sombra na base
TULIPA_ABERTA = [
    "I.....W.....I",
    "II...WWW...II",
    "III.WWWWW.III",
    "IIIPWWWWWPIII",
    "IIIPWWWWWPIII",
    "IIPWWWWWWWPII",
    "IIPWWWWWWWPII",
    "IPWWWWWWWWWPI",
    "IPWWWWWWWWWPI",
    "PPWWWWWWWWWPP",
    ".PPWWWWWWWPP.",
    "..GPPWWWPPG..",
    "...GGPPPGG...",
    ".....GGG.....",
]
TULIPA_BOTAO = [
    "....W....",
    "...WWI...",
    "..IWWWP..",
    "..IWWWP..",
    ".IIWWWPP.",
    ".IIWWWPP.",
    "IIIWWWPPP",
    "IIIWWWPPP",
    ".IIWWWPP.",
    ".GIWWWPG.",
    "..GPWPG..",
    "...GGG...",
]
PALETA_TULIPA = {"W": TUL_BRANCO, "I": TUL_MARFIM, "P": TUL_PEROLA, "G": TUL_CINZA}

# Laco do buque: R = rosa-suave, L = rosa claro (brilho), O = dourado (no)
LACO = [
    "RRR.....RRR",
    "RLLR...RLLR",
    "RLLLRORLLLR",
    "RLLROOORLLR",
    "RRR.ROR.RRR",
    "...RR.RR...",
    "..RR...RR..",
    ".RR.....RR.",
]
PALETA_LACO = {"R": LACO_ROSA, "L": LACO_CLARO, "O": LACO_OURO}

FAISCA_GRANDE = [".a.", "aCa", ".a."]
FAISCA_PEQUENA = ["C"]
PALETA_FAISCA = {"C": FAISCA_CENTRO, "a": FAISCA_PONTA}

COR_CONTORNO_CORACAO = (34, 3, 14)
_cache_sprites = {}


def _contornar(spr, cheio, alt, larg, cor):
    """Pinta um contorno de 1 celula em volta das celulas cheias."""
    for l in range(-1, alt + 1):
        for c in range(-1, larg + 1):
            if not cheio(l, c) and (cheio(l - 1, c) or cheio(l + 1, c) or
                                    cheio(l, c - 1) or cheio(l, c + 1)):
                spr.set_at((c + 1, l + 1), cor)


def sprite_coracao(tamanho, cor):
    """Sprite (em celulas) de um coracao com brilho, sombra na base e um
    contorno escuro de 1 celula (o 'outline' classico da pixel art)."""
    chave = (tamanho, cor)
    spr = _cache_sprites.get(chave)
    if spr is not None:
        return spr
    mapa = CORACOES_PIXEL[tamanho]
    alt, larg = len(mapa), len(mapa[0])
    spr = pygame.Surface((larg + 2, alt + 2)).convert()
    spr.fill(COR_CHAVE)
    spr.set_colorkey(COR_CHAVE)

    def cheio(l, c):
        return 0 <= l < alt and 0 <= c < larg and mapa[l][c] != "."

    _contornar(spr, cheio, alt, larg, COR_CONTORNO_CORACAO)
    luz = misturar(cor, (255, 255, 255), 0.55)
    escura = escurecer(cor, 0.68)
    for l, linha in enumerate(mapa):
        for c, ch in enumerate(linha):
            if ch == ".":
                continue
            if ch == "h":
                px = luz
            else:
                px = escura if (not cheio(l + 1, c) and l >= alt // 2) else cor
            spr.set_at((c + 1, l + 1), px)
    _cache_sprites[chave] = spr
    return spr


def sprite_mapa(nome, mapa, paleta, contorno=None):
    """Sprite generico a partir de um 'mapa' de texto (1 caractere = 1 celula)."""
    chave = ("mapa", nome)
    spr = _cache_sprites.get(chave)
    if spr is not None:
        return spr
    alt, larg = len(mapa), max(len(linha) for linha in mapa)
    m = 1 if contorno else 0
    spr = pygame.Surface((larg + 2 * m, alt + 2 * m)).convert()
    spr.fill(COR_CHAVE)
    spr.set_colorkey(COR_CHAVE)

    def cheio(l, c):
        return 0 <= l < alt and 0 <= c < len(mapa[l]) and mapa[l][c] != "."

    if contorno:
        _contornar(spr, cheio, alt, larg, contorno)
    for l, linha in enumerate(mapa):
        for c, ch in enumerate(linha):
            if ch != ".":
                spr.set_at((c + m, l + m), paleta[ch])
    _cache_sprites[chave] = spr
    return spr


def desenhar_coracao_implicito(tinta, cx, cy, raio, cor_corpo, cor_borda, cor_brilho):
    """Coracao 'matematico' (x^2 + y^2 - 1)^3 - x^2 y^3 <= 0 rasterizado na grade.
    Usado no selo, pois permite pulsar suavemente de tamanho."""
    if raio < 0.8:
        return
    cyi = int(round(cy))
    alcance = int(raio * 1.4) + 1
    dentro = set()
    for dy in range(-alcance, alcance + 1):
        for dx in range(-alcance, alcance + 1):
            u = dx / raio
            v = -dy / raio + 0.12
            a = u * u + v * v - 1.0
            if a * a * a - u * u * v * v * v <= 0.0:
                dentro.add((dx, dy))
    for dx, dy in dentro:
        borda = ((dx + 1, dy) not in dentro or (dx - 1, dy) not in dentro or
                 (dx, dy + 1) not in dentro or (dx, dy - 1) not in dentro)
        u = dx / raio
        v = -dy / raio + 0.12
        if borda:
            cor = cor_borda
        elif (u + 0.48) ** 2 + (v - 0.5) ** 2 < 0.07:
            cor = cor_brilho
        else:
            cor = cor_corpo
        tinta.set_at((cx + dx, cyi + dy), cor)


# =============================================================================
# FONTE EM PIXEL ART (cada "pixel" e uma letra de "eu te amo")
# =============================================================================
# 8 linhas por letra: 0-1 hastes altas, 2-6 corpo, 7 parte de baixo do 'g'.
FONTE_PIXEL = {
    "Q": [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#", "....."],
    "u": [".....", ".....", "#...#", "#...#", "#...#", "#..##", ".##.#", "....."],
    "e": [".....", ".....", ".###.", "#...#", "#####", "#....", ".###.", "....."],
    "r": [".....", ".....", "#.##.", "##..#", "#....", "#....", "#....", "....."],
    "n": [".....", ".....", "#.##.", "##..#", "#...#", "#...#", "#...#", "....."],
    "a": [".....", ".....", ".###.", "....#", ".####", "#...#", ".####", "....."],
    "m": [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#", "....."],
    "o": [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###.", "....."],
    "c": [".....", ".....", ".###.", "#....", "#....", "#...#", ".###.", "....."],
    "i": [".#.", "...", "##.", ".#.", ".#.", ".#.", "###", "..."],
    "g": [".....", ".....", ".####", "#...#", "#...#", ".####", "....#", ".###."],
    "t": [".#..", ".#..", "####", ".#..", ".#..", ".#..", "..##", "...."],
    "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#..", "....."],
    " ": ["...", "...", "...", "...", "...", "...", "...", "..."],
}
ALTURA_FONTE_PIXEL = 8


class TextoDePixels:
    """Texto em pixel art: cada pixel das letras e uma letra de "eu te amo"
    (com um halo mais forte que o da grade, para os tracos ficarem cheios).
    Cada letra vira um sprite proprio, para poder surgir com brilho/escala e
    ondular separadamente, com uma aura de neon desfocada por tras."""

    HALO = (0.66, 0.46, 0.3, 0.16)

    def __init__(self, linhas, pixel, tamanho_max, cor_topo, cor_base, cor_aura,
                 centro_x, y_topo, entrelinha=8):
        fonte = fonte_para_celula(pixel, tamanho_max)
        dy = desloc_vertical(fonte, pixel)
        aneis = self.HALO[:max(1, pixel // 2 - 1)]
        ladrilhos = {ch: ladrilho_com_alfa(criar_ladrilho(fonte, ch, pixel, dy, aneis))
                     for ch in set(LETRAS_FRASE)}
        alt_px = ALTURA_FONTE_PIXEL * pixel
        gradiente = pygame.Surface((1, alt_px), pygame.SRCALPHA)
        for y in range(alt_px):
            gradiente.set_at((0, y), misturar(cor_topo, cor_base, y / (alt_px - 1)) + (255,))

        self.letras = []
        contador = 0
        y = y_topo
        for linha in linhas:
            larguras = [len(FONTE_PIXEL[ch][0]) for ch in linha]
            total = sum(larguras) + len(linha) - 1          # 1 coluna entre letras
            x = centro_x - total * pixel // 2
            for ch, larg in zip(linha, larguras):
                if ch != " ":
                    branca = pygame.Surface((larg * pixel, alt_px), pygame.SRCALPHA)
                    for l, fileira in enumerate(FONTE_PIXEL[ch]):
                        for c, v in enumerate(fileira):
                            if v == "#":
                                letra = LETRAS_FRASE[contador % len(LETRAS_FRASE)]
                                contador += 1
                                branca.blit(ladrilhos[letra], (c * pixel, l * pixel))
                    colorida = branca.copy()
                    colorida.blit(pygame.transform.scale(gradiente, (larg * pixel, alt_px)),
                                  (0, 0), special_flags=pygame.BLEND_RGBA_MULT)
                    # aura: silhueta branca encolhida e ampliada de novo (= desfoque),
                    # depois tingida com a cor do neon
                    w, h = branca.get_size()
                    silhueta = branca.copy()
                    silhueta.fill((255, 255, 255, 0), special_flags=pygame.BLEND_RGBA_MAX)
                    pequena = pygame.transform.smoothscale(silhueta, (max(1, w // 5),
                                                                      max(1, h // 5)))
                    aura = pygame.transform.smoothscale(pequena, (int(w * 1.3), int(h * 1.25)))
                    aura.fill(cor_aura + (255,), special_flags=pygame.BLEND_RGBA_MULT)
                    self.letras.append({"cor": colorida, "branca": branca, "aura": aura,
                                        "centro": (x + larg * pixel / 2.0, y + alt_px / 2.0)})
                x += (larg + 1) * pixel
            y += alt_px + entrelinha

    def desenhar(self, tela, t_local, t, alfa=1.0, onda=6.0, escala=1.0, brilho=0.0,
                 atraso=0.07, duracao=0.55):
        """t_local: tempo desde que o texto comecou a surgir."""
        n = len(self.letras)
        varredura = ((t * 0.45) % 2.0) * (n + 8) - 4       # faixa de brilho correndo
        for i, letra in enumerate(self.letras):
            ti = t_local - i * atraso
            if ti <= 0:
                continue
            a = ease_out_cubic(ti / duracao)
            esc = lerp(1.9, 1.0, a) * escala                  # surge grande e assenta
            dy = math.sin(t * 3.0 - i * 0.55) * onda * limitar(ti / duracao)
            luz = (1.0 - a) * 0.9 + brilho + 0.45 * max(0.0, 1.0 - abs(i - varredura) / 2.5)
            cor, branca, aura = letra["cor"], letra["branca"], letra["aura"]
            if abs(esc - 1.0) > 0.01:
                w, h = cor.get_size()
                tam = (max(1, int(w * esc)), max(1, int(h * esc)))
                cor = pygame.transform.smoothscale(cor, tam)
                branca = pygame.transform.smoothscale(branca, tam) if luz > 0.02 else branca
                aw, ah = aura.get_size()
                aura = pygame.transform.smoothscale(aura, (max(1, int(aw * esc)),
                                                           max(1, int(ah * esc))))
            cx, cy = letra["centro"]
            centro = (int(cx), int(cy + dy))
            aura.set_alpha(int(150 * limitar(a * alfa)))
            tela.blit(aura, aura.get_rect(center=centro))
            r = cor.get_rect(center=centro)
            cor.set_alpha(int(255 * limitar(a * alfa)))
            tela.blit(cor, r)
            if luz > 0.02:
                branca.set_alpha(int(255 * limitar(luz) * limitar(a * alfa)))
                tela.blit(branca, r)


# =============================================================================
# GRADE DE PIXEL ART TIPOGRAFICA
# =============================================================================
class GradeTipografica:
    """Grade logica 100x75 em que cada celula e um caractere de "eu te amo ".

    - `tinta`: superficie 100x75 com a cor de cada LETRA.
    - `papel`: superficie 100x75 com a cor ENTRE as letras. Fica preta em
      quase toda a tela; so a area limpa do bilhete usa papel claro, para a
      mensagem ficar legivel (as letras viram uma marca d'agua).
    """

    def __init__(self):
        self.fonte = fonte_para_celula(CELULA, TAMANHO_FONTE_GRADE)
        self.tinta = pygame.Surface((COLUNAS, LINHAS)).convert()
        self.papel = pygame.Surface((COLUNAS, LINHAS)).convert()
        self._tinta_grande = None          # so usada se nao der para ampliar direto
        self._papel_grande = pygame.Surface((LARGURA, ALTURA)).convert()
        self.mascara, self.mascara_inversa = self._criar_mascaras()
        self.usa_papel = False
        self.area_papel = None             # (x, y, w, h) em celulas: o miolo do bilhete
        self._direto = None                # ampliar a grade direto na tela?

    @staticmethod
    def caractere(coluna, linha):
        """Letra fixa de cada celula: a frase em loop, deslocada por linha."""
        return FRASE[(coluna + linha * DESLOCAMENTO_LINHA) % len(FRASE)]

    def _criar_mascaras(self):
        """Monta UMA vez a mascara da tela inteira: letras brancas sobre preto."""
        dy = desloc_vertical(self.fonte, CELULA)
        ladrilhos = {ch: criar_ladrilho(self.fonte, ch, CELULA, dy, HALO_LETRAS)
                     for ch in set(LETRAS_FRASE)}
        mascara = pygame.Surface((LARGURA, ALTURA)).convert()
        mascara.fill((0, 0, 0))
        for lin in range(LINHAS):
            for col in range(COLUNAS):
                ch = self.caractere(col, lin)
                if ch != " ":
                    mascara.blit(ladrilhos[ch], (col * CELULA, lin * CELULA))

        inversa = pygame.Surface((LARGURA, ALTURA)).convert()
        inversa.fill((255, 255, 255))
        inversa.blit(mascara, (0, 0), special_flags=pygame.BLEND_RGB_SUB)
        return mascara, inversa

    def limpar(self):
        self.papel.fill((0, 0, 0))
        self.usa_papel = False
        self.area_papel = None

    def compor(self, tela):
        """tela = tinta x letras + papel x (espacos entre as letras)."""
        # 1) letras: amplia a grade de cores direto na tela (sem copia extra)
        #    e multiplica pela mascara de letras
        if self._direto is not False:
            try:
                pygame.transform.scale(self.tinta, (LARGURA, ALTURA), tela)
                self._direto = True
            except (ValueError, pygame.error):
                self._direto = False
                self._tinta_grande = pygame.Surface((LARGURA, ALTURA)).convert()
        if not self._direto:
            pygame.transform.scale(self.tinta, (LARGURA, ALTURA), self._tinta_grande)
            tela.blit(self._tinta_grande, (0, 0))
        tela.blit(self.mascara, (0, 0), special_flags=pygame.BLEND_RGB_MULT)

        # 2) papel claro entre as letras - so na area do bilhete, nao na tela toda
        if not self.usa_papel or self.area_papel is None:
            return
        area = pygame.Rect(self.area_papel).clip(pygame.Rect(0, 0, COLUNAS, LINHAS))
        if area.width <= 0 or area.height <= 0:
            return
        r = pygame.Rect(area.x * CELULA, area.y * CELULA,
                        area.width * CELULA, area.height * CELULA)
        destino = self._papel_grande.subsurface(r)
        pygame.transform.scale(self.papel.subsurface(area), r.size, destino)
        destino.blit(self.mascara_inversa, (0, 0), r, special_flags=pygame.BLEND_RGB_MULT)
        tela.blit(destino, r.topleft, special_flags=pygame.BLEND_RGB_ADD)


# =============================================================================
# FUNDO: "eu te amo" em vinho / azul-noite com ondulacao de brilho
# =============================================================================
class Fundo:
    """Fundo animado. Todas as ondas se repetem a cada PERIODO segundos, entao
    cada quadro e desenhado uma unica vez e guardado: depois do primeiro ciclo
    o fundo custa so uma copia por quadro (essencial para celulares)."""

    PERIODO = 10.0
    QUADROS = 200                      # 20 quadros de fundo por segundo
    W = 2.0 * math.pi / PERIODO        # frequencia base do ciclo

    def __init__(self):
        self.camada = pygame.Surface((COLUNAS, LINHAS)).convert()
        self.render = pygame.Surface((COLUNAS, LINHAS)).convert()
        self.vinheta = self._criar_vinheta()
        self.brilho_central = criar_brilho_radial(COLUNAS, LINHAS, (34, 8, 24), 1.6)
        self.foco_inverso = self._criar_foco_inverso()
        self.estrelas = [(random.randrange(COLUNAS), random.randrange(LINHAS),
                          random.uniform(0, 2 * math.pi), random.choice((1, 2)))
                         for _ in range(int(COLUNAS * LINHAS / 83))]
        self._quadros = {}
        self._focos = {}

    @staticmethod
    def _criar_vinheta():
        surf = pygame.Surface((COLUNAS, LINHAS)).convert()
        inicio_faixa = LINHAS - 9
        for y in range(LINHAS):
            for x in range(COLUNAS):
                dx = (x + 0.5 - COLUNAS / 2) / (COLUNAS / 2)
                dy = (y + 0.5 - LINHAS / 2) / (LINHAS / 2)
                d = math.sqrt(dx * dx + dy * dy) / math.sqrt(2)
                f = 1.0 - 0.55 * d ** 1.8
                if y > inicio_faixa:             # faixa inferior mais escura
                    f *= lerp(1.0, 0.62, (y - inicio_faixa) / 8.0)
                v = int(255 * limitar(f, 0.3, 1.0))
                surf.set_at((x, y), (v, v, v))
        return surf

    @staticmethod
    def _criar_foco_inverso():
        """Quanto escurecer o fundo atras da pergunta (faixa de cima) e atras
        do buque (elipse), guardado invertido: 0 = nao escurece."""
        surf = pygame.Surface((COLUNAS, LINHAS)).convert()
        bx, by = BUQUE_BASE
        fim = LINHA_FIM_PERGUNTA
        for y in range(LINHAS):
            f_faixa = 0.5 if y <= fim else lerp(0.5, 1.0, limitar((y - fim) / 6.0))
            for x in range(COLUNAS):
                d = math.sqrt(((x - bx) / 32.0) ** 2 + ((y - (by - 33)) / 32.0) ** 2)
                f_buque = lerp(0.55, 1.0, limitar((d - 0.6) / 0.4))
                v = 255 - int(255 * min(f_faixa, f_buque))
                surf.set_at((x, y), (v, v, v))
        return surf

    def escurecer_foco(self, tinta, forca):
        """Escurece o fundo atras da pergunta e do buque (forca 0..1).
        Os 16 niveis de forca sao calculados uma vez e reaproveitados."""
        nivel = int(round(limitar(forca) * 16))
        if nivel == 0:
            return
        fator = self._focos.get(nivel)
        if fator is None:
            k = int(255 * nivel / 16)
            escuro = self.foco_inverso.copy()
            escuro.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            fator = pygame.Surface((COLUNAS, LINHAS)).convert()
            fator.fill((255, 255, 255))
            fator.blit(escuro, (0, 0), special_flags=pygame.BLEND_RGB_SUB)
            self._focos[nivel] = fator
        tinta.blit(fator, (0, 0), special_flags=pygame.BLEND_RGB_MULT)

    def _renderizar(self, alvo, t):
        """Desenha um quadro do fundo no instante t (0..PERIODO)."""
        w = self.W
        # 1) gradiente vertical (noite em cima, vinho embaixo) + onda lenta
        for l in range(LINHAS):
            base = misturar(FUNDO_TOPO, FUNDO_BASE, l / (LINHAS - 1))
            onda = 0.5 + 0.5 * math.sin(l * 0.18 - t * w)
            cor = (base[0] + int(14 * onda), base[1] + int(3 * onda), base[2] + int(10 * onda))
            pygame.draw.line(alvo, cor, (0, l), (COLUNAS - 1, l))

        # 2) duas ondas diagonais que se cruzam (interferencia = ondulacao)
        camada = self.camada
        camada.fill((0, 0, 0))
        for k in range(COLUNAS + LINHAS):            # diagonais com col + lin = k
            v = 0.5 + 0.5 * math.sin(k * 0.23 - t * 3 * w)
            pygame.draw.line(camada, (int(30 * v), int(6 * v), int(20 * v)),
                             (k, 0), (k - LINHAS + 1, LINHAS - 1))
        alvo.blit(camada, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
        camada.fill((0, 0, 0))
        for k in range(-LINHAS + 1, COLUNAS):        # diagonais com col - lin = k
            v = 0.5 + 0.5 * math.sin(k * 0.17 + t * 2 * w)
            pygame.draw.line(camada, (int(20 * v), int(5 * v), int(16 * v)),
                             (k, 0), (k + LINHAS - 1, LINHAS - 1))
        alvo.blit(camada, (0, 0), special_flags=pygame.BLEND_RGB_ADD)

        # 3) brilho central + vinheta
        alvo.blit(self.brilho_central, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
        alvo.blit(self.vinheta, (0, 0), special_flags=pygame.BLEND_RGB_MULT)

        # 4) letrinhas que cintilam
        for x, y, fase, voltas in self.estrelas:
            i = math.sin(fase + t * voltas * w)
            if i > 0.6:
                i = ((i - 0.6) / 0.4) ** 2
                alvo.set_at((x, y), misturar(alvo.get_at((x, y)), (255, 172, 206), i))

    def desenhar(self, tinta, t):
        indice = int((t % self.PERIODO) / self.PERIODO * self.QUADROS) % self.QUADROS
        quadro = self._quadros.get(indice)
        if quadro is None:
            self._renderizar(self.render, indice * self.PERIODO / self.QUADROS)
            quadro = self.render.copy()
            self._quadros[indice] = quadro
        tinta.blit(quadro, (0, 0))


# =============================================================================
# PARTICULAS (coracoes e faiscas feitos de "eu te amo")
# =============================================================================
class Coracao:
    __slots__ = ("x", "y", "vx", "vy", "tam", "cor", "vida", "vida_max",
                 "fase", "amp", "grav", "arrasto")

    def __init__(self, x, y, vx, vy, tam, cor, vida_max, amp=0.0, grav=0.0, arrasto=0.0):
        self.x, self.y, self.vx, self.vy = x, y, vx, vy
        self.tam, self.cor = tam, cor
        self.vida, self.vida_max = 0.0, vida_max
        self.fase = random.uniform(0, 2 * math.pi)
        self.amp, self.grav, self.arrasto = amp, grav, arrasto

    def atualizar(self, dt):
        self.vida += dt
        if self.arrasto:
            f = math.exp(-self.arrasto * dt)
            self.vx *= f
            self.vy *= f
        self.vy += self.grav * dt
        self.x += self.vx * dt
        self.y += self.vy * dt

    @property
    def vivo(self):
        return self.vida < self.vida_max

    def desenhar(self, tinta, alfa_extra=1.0):
        alfa = limitar(min(self.vida / 0.5, (self.vida_max - self.vida) / 0.8)) * alfa_extra
        if alfa <= 0.02:
            return
        spr = sprite_coracao(self.tam, self.cor)
        spr.set_alpha(int(255 * alfa))
        w, h = spr.get_size()
        px = self.x + math.sin(self.fase + self.vida * 2.2) * self.amp
        tinta.blit(spr, (int(round(px - w / 2)), int(round(self.y - h / 2))))


class Faisca:
    """Brilho em forma de '+' que sobe piscando perto do buque."""
    __slots__ = ("x", "y", "vx", "vy", "vida", "vida_max", "fase", "grande")

    def __init__(self, x, y, vx, vy, vida_max, grande):
        self.x, self.y, self.vx, self.vy = x, y, vx, vy
        self.vida, self.vida_max = 0.0, vida_max
        self.fase = random.uniform(0, 2 * math.pi)
        self.grande = grande

    def atualizar(self, dt):
        self.vida += dt
        self.vx *= math.exp(-1.5 * dt)
        self.x += self.vx * dt
        self.y += self.vy * dt

    @property
    def vivo(self):
        return self.vida < self.vida_max

    def desenhar(self, tinta):
        alfa = math.sin(math.pi * limitar(self.vida / self.vida_max))
        alfa *= 0.55 + 0.45 * math.sin(self.fase + self.vida * 9.0)     # pisca
        if alfa <= 0.03:
            return
        if self.grande:
            spr = sprite_mapa("faisca_grande", FAISCA_GRANDE, PALETA_FAISCA)
        else:
            spr = sprite_mapa("faisca_pequena", FAISCA_PEQUENA, PALETA_FAISCA)
        spr.set_alpha(int(255 * alfa))
        w, h = spr.get_size()
        tinta.blit(spr, (int(round(self.x - w / 2)), int(round(self.y - h / 2))))


def visibilidade_chuva_pedido(x, y):
    """Na cena final a chuva de coracoes some atras da pergunta e do buque."""
    longe_do_buque = limitar((abs(x - BUQUE_BASE[0]) - 24.0) / 6.0)
    abaixo_da_pergunta = limitar((y - LINHA_FIM_PERGUNTA - 1.0) / 6.0)
    return longe_do_buque * abaixo_da_pergunta


class SistemaParticulas:
    MAX_FLUTUANTES = 16
    TAXA_FLUTUANTES = 4.0    # por segundo
    TAXA_CHUVA = 7.0
    TAXA_FAISCAS = 12.0

    def __init__(self):
        self.reiniciar()

    def reiniciar(self):
        self.flutuantes, self.explosao, self.chuva, self.faiscas = [], [], [], []
        self._acum_flut = 0.0
        self._acum_chuva = 0.0
        self._acum_faisca = 0.0

    def _novo_flutuante(self):
        ang = random.uniform(0, 2 * math.pi)
        x = ENV_CX + math.cos(ang) * random.uniform(28, 42)
        y = ENV_CY + math.sin(ang) * random.uniform(19, 28)
        tam = random.choices((0, 1, 2, 3), weights=(1, 4, 4, 2))[0]
        return Coracao(x, y, random.uniform(-0.6, 0.6), random.uniform(-3.2, -1.2),
                       tam, random.choice(PALETA_CORACOES), random.uniform(3.0, 5.5),
                       amp=random.uniform(0.3, 1.3))

    def _nova_gota(self, so_nas_laterais=False):
        prof = random.choice((0.5, 0.75, 1.0))           # profundidade (parallax)
        tam = {0.5: (0, 1), 0.75: (1, 2), 1.0: (2, 3)}[prof][random.random() < 0.5]
        cor = escurecer(random.choice(PALETA_CORACOES), prof)
        if so_nas_laterais:          # deixa o centro livre para o buque
            bx = BUQUE_BASE[0]
            x = random.choice((random.uniform(-2, max(-1, bx - 29)),
                               random.uniform(min(COLUNAS + 1, bx + 29), COLUNAS + 2)))
        else:
            x = random.uniform(-2, COLUNAS + 2)
        return Coracao(x, LINHAS + 6,
                       0.0, -lerp(6, 15, prof) * random.uniform(0.85, 1.15),
                       tam, cor, 999.0, amp=random.uniform(0.5, 2.5))

    def explodir(self, x, y, quantidade=26):
        """Coracoezinhos que saltam (selo aberto, botao clicado...)."""
        for _ in range(quantidade):
            ang = random.uniform(0, 2 * math.pi)
            vel = random.uniform(7, 20)
            self.explosao.append(Coracao(
                x, y, math.cos(ang) * vel, math.sin(ang) * vel - 5,
                random.choices((0, 1), weights=(3, 1))[0],
                random.choice(PALETA_CORACOES), random.uniform(0.8, 1.5),
                grav=12.0, arrasto=2.4))

    def faiscar(self, x, y, quantidade=8):
        """Rajada de faiscas (quando uma tulipa desabrocha)."""
        for _ in range(quantidade):
            ang = random.uniform(0, 2 * math.pi)
            vel = random.uniform(3, 9)
            self.faiscas.append(Faisca(x, y, math.cos(ang) * vel, math.sin(ang) * vel - 3,
                                       random.uniform(0.6, 1.2), random.random() < 0.5))

    def atualizar(self, dt, gerar_flutuantes, chover, faiscas_em=None,
                  chuva_nas_laterais=False):
        if gerar_flutuantes:
            self._acum_flut += dt * self.TAXA_FLUTUANTES
            while self._acum_flut >= 1.0:
                self._acum_flut -= 1.0
                if len(self.flutuantes) < self.MAX_FLUTUANTES:
                    self.flutuantes.append(self._novo_flutuante())
        if chover:
            self._acum_chuva += dt * self.TAXA_CHUVA
            while self._acum_chuva >= 1.0:
                self._acum_chuva -= 1.0
                self.chuva.append(self._nova_gota(chuva_nas_laterais))
        if faiscas_em is not None:                      # (centro_x, topo, base)
            cx, topo, base = faiscas_em
            self._acum_faisca += dt * self.TAXA_FAISCAS
            while self._acum_faisca >= 1.0:
                self._acum_faisca -= 1.0
                self.faiscas.append(Faisca(
                    cx + random.uniform(-27, 27), random.uniform(topo, base),
                    random.uniform(-0.5, 0.5), -random.uniform(2.0, 5.5),
                    random.uniform(1.6, 3.2), random.random() < 0.4))

        for lista in (self.flutuantes, self.explosao, self.chuva, self.faiscas):
            for p in lista:
                p.atualizar(dt)
        self.flutuantes = [p for p in self.flutuantes if p.vivo]
        self.explosao = [p for p in self.explosao if p.vivo]
        self.chuva = [p for p in self.chuva if p.y > -8]
        self.faiscas = [p for p in self.faiscas if p.vivo]

    def desenhar_fundo(self, tinta, visibilidade=None):
        for p in self.chuva:
            alfa = limitar((LINHAS + 6 - p.y) / 10.0) * limitar((p.y + 8) / 14.0)
            if visibilidade is not None:
                alfa *= visibilidade(p.x, p.y)
            p.desenhar(tinta, alfa)
        for p in self.flutuantes:
            p.desenhar(tinta)

    def desenhar_frente(self, tinta):
        for p in self.faiscas:
            p.desenhar(tinta)
        for p in self.explosao:
            p.desenhar(tinta)


# =============================================================================
# ENVELOPE
# =============================================================================
def caixa_envelope(cx, cy, largura, altura):
    """Arredonda o envelope para a grade (largura impar = simetria perfeita)."""
    w = int(round(largura))
    if w % 2 == 0:
        w += 1
    h = int(round(altura))
    cxi = int(math.floor(cx))
    x0 = cxi - w // 2
    y0 = int(math.floor(cy - h / 2.0 + 0.5))
    return x0, y0, w, h, cxi


def desenhar_envelope(tinta, cx, cy, largura, altura, abertura, brilho, selo, t,
                      conteudo=None):
    """Desenha o envelope na grade.

    abertura: 0 = aba fechada ... 1 = aba totalmente aberta para cima
    brilho:   1 = normal, < 1 = escurecido (recuando para o fundo)
    selo:     escala do selo de coracao (0 = sem selo)
    conteudo: funcao que desenha o que esta DENTRO do envelope (o bilhete)
    """
    x0, y0, w, h, cxi = caixa_envelope(cx, cy, largura, altura)
    x1, y1 = x0 + w - 1, y0 + h - 1
    if brilho < 0.999:
        def f(c):
            return escurecer(c, brilho)
    else:
        def f(c):
            return c

    ponto_c = (cxi, int(round(y0 + (h - 1) * 0.55)))   # onde as dobras se encontram
    prof_aba = (h - 1) * 0.62
    cos_a = math.cos(abertura * math.pi)               # rotacao da aba no eixo X
    apice = (cxi, int(round(y0 + prof_aba * cos_a)))

    # 1) sombra projetada + contorno escuro (separa o envelope do fundo)
    pygame.draw.rect(tinta, SOMBRA, (x0 + 2, y0 + 3, w, h))
    pygame.draw.rect(tinta, SOMBRA, (x0 - 1, y0 - 1, w + 2, h + 2))

    # 2) aba ja virada para cima: vemos o forro rosado (fica atras de tudo)
    if cos_a < 0:
        topo = (apice[0], apice[1] - 1)
        pygame.draw.polygon(tinta, SOMBRA, [(x0 - 1, y0), (x1 + 1, y0), topo])
        pygame.draw.polygon(tinta, f(ENV_FORRO), [(x0, y0), (x1, y0), apice])
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), apice)
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x1, y0), apice)

    # 3) parede interna (sombreada) do envelope
    pygame.draw.rect(tinta, f(ENV_INTERIOR), (x0, y0, w, h))
    pygame.draw.rect(tinta, f(ENV_INTERIOR_SOMBRA), (x0 + 1, y0 + 1, w - 2, max(1, h // 8)))
    pygame.draw.line(tinta, f(ENV_BORDA_INTERNA), (x0, y0), (x1, y0))

    # 4) conteudo guardado (bilhete) - fica entre o fundo e o bolso da frente
    if conteudo is not None:
        conteudo()

    # 5) bolso da frente: abas laterais + aba de baixo
    pygame.draw.polygon(tinta, f(ENV_LATERAL), [(x0, y0), ponto_c, (x0, y1)])
    pygame.draw.polygon(tinta, f(ENV_LATERAL), [(x1, y0), ponto_c, (x1, y1)])
    pygame.draw.polygon(tinta, f(ENV_FRENTE), [(x0, y1), ponto_c, (x1, y1)])
    pygame.draw.line(tinta, f(ENV_DOBRA), (x0, y1), ponto_c)
    pygame.draw.line(tinta, f(ENV_DOBRA), (x1, y1), ponto_c)
    pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), ponto_c, 2)
    pygame.draw.line(tinta, f(ENV_CONTORNO), (x1, y0), ponto_c, 2)
    pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), (x0, y1))
    pygame.draw.line(tinta, f(ENV_CONTORNO), (x1, y0), (x1, y1))
    pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y1), (x1, y1))

    # 6) aba ainda virada para baixo (lado de fora, creme) - na frente de tudo
    if cos_a >= 0:
        pygame.draw.polygon(tinta, f(ENV_ABA), [(x0, y0), (x1, y0), apice])
        if apice[1] - y0 >= 3:
            pygame.draw.line(tinta, f(ENV_ABA_LUZ), (x0 + 3, y0 + 1), (x1 - 3, y0 + 1))
        espessura = 2 if apice[1] - y0 >= 4 else 1
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), apice, espessura)
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x1, y0), apice, espessura)
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), (x1, y0))

    # 7) selo de coracao pulsando, preso na ponta da aba
    if selo > 0.01 and cos_a > 0.3:
        pulso = 0.5 + 0.5 * math.sin(t * 3.4)
        raio = 6.5 * (1.0 + 0.07 * math.sin(t * 3.4)) * selo
        # anel escuro em volta do coracao (destaca o selo do papel creme)
        desenhar_coracao_implicito(tinta, cxi, apice[1] - 1, raio + 1.3,
                                   SELO_ANEL, SELO_ANEL, SELO_ANEL)
        desenhar_coracao_implicito(
            tinta, cxi, apice[1] - 1, raio,
            f(misturar(SELO_CORPO, SELO_PULSO, pulso)), f(SELO_BORDA), f(SELO_BRILHO))


def posicao_selo():
    x0, y0, w, h, cxi = caixa_envelope(ENV_CX, ENV_CY, ENV_L, ENV_A)
    return cxi, int(round(y0 + (h - 1) * 0.62)) - 1


# =============================================================================
# BILHETE (papel claro com borda dourada/rosada) E BOTAO "aceitar"
# =============================================================================
def desenhar_bilhete(tinta, papel, centro_x, y, largura, altura, limpeza, t):
    """Desenha o bilhete na grade.

    limpeza: 0 = papel visto de longe (com linhas de rascunho)
             1 = papel limpo, pronto para receber a mensagem legivel
    papel:   superficie de "papel" da grade (None = nao limpa o fundo)
    """
    w = max(9, int(round(largura)))
    if w % 2 == 0:
        w += 1
    h = max(9, int(round(altura)))
    x = int(round(centro_x)) - w // 2
    y = int(round(y))

    # sombra projetada
    pygame.draw.rect(tinta, SOMBRA, (x + 2, y + 2, w, h))
    # moldura em aneis: dourado escuro > dourado (com luzinhas) > rosa > rosa claro
    pygame.draw.rect(tinta, BIL_OURO_ESCURO, (x, y, w, h))
    pygame.draw.rect(tinta, BIL_OURO, (x + 1, y + 1, w - 2, h - 2))
    desloc = int(t * 6)                       # luzinhas rosas correndo pela borda
    for i, celula in enumerate(perimetro(x + 1, y + 1, w - 2, h - 2)):
        if (i + desloc) % 4 == 0:
            tinta.set_at(celula, BIL_ROSA)
    pygame.draw.rect(tinta, BIL_ROSA, (x + 2, y + 2, w - 4, h - 4))
    pygame.draw.rect(tinta, BIL_ROSA_CLARO, (x + 3, y + 3, w - 6, h - 6))

    # miolo do papel
    b = BORDA_BILHETE
    ix, iy, iw, ih = x + b, y + b, w - 2 * b, h - 2 * b
    cor_papel = misturar(BIL_PAPEL, BIL_MARCA, limpeza)
    pygame.draw.rect(tinta, cor_papel, (ix, iy, iw, ih))
    if papel is not None and limpeza > 0:
        pygame.draw.rect(papel, escurecer(BIL_FUNDO_PAPEL, limpeza), (ix, iy, iw, ih))

    # linhas de "texto" vistas de longe, somem quando o bilhete se abre
    visivel = 1.0 - limitar(limpeza * 2.5)
    if visivel > 0:
        cor = misturar(cor_papel, BIL_RASCUNHO, visivel)
        ly, n = iy + 2, 0
        while ly < iy + ih - 2:
            ultima = ly + 3 >= iy + ih - 2
            comp = (iw - 4) // 2 if ultima else iw - 5 - (n * 7) % 9
            pygame.draw.line(tinta, cor, (ix + 2, ly), (ix + 2 + comp, ly))
            ly += 3
            n += 1
    return (ix, iy, iw, ih)


def desenhar_botao(tinta, papel, aparicao, foco, t):
    """Botao "aceitar" na grade: moldura dourada, anel rosa vibrante e miolo
    rosa-vinho (onde fica o rotulo), tudo em letras "eu te amo".

    aparicao: 0..1 (surge crescendo e ganhando cor a partir do papel)
    foco:     0..1 (mouse em cima: tudo brilha e clareia)
    """
    if aparicao <= 0.01:
        return
    bx, by, bw, bh = BOTAO
    esc = lerp(0.6, 1.0, aparicao)
    w = max(5, int(round(bw * esc)))
    h = max(3, int(round(bh * esc)))
    x = bx + (bw - w) // 2
    y = by + (bh - h) // 2

    def cor(normal, destaque):
        return misturar(BIL_MARCA, misturar(normal, destaque, foco), aparicao)

    # sombra suave no papel + o botao "apaga" o papel claro por baixo dele
    tinta.fill(misturar(BIL_MARCA, BOTAO_SOMBRA, aparicao), (x + 1, y + 1, w, h))
    if papel is not None:
        papel.fill(escurecer(BIL_FUNDO_PAPEL, 1.0 - aparicao), (x, y, w, h))
    tinta.fill(cor(BOTAO_OURO, BOTAO_OURO_FOCO), (x, y, w, h))
    tinta.fill(cor(BOTAO_ROSA, BOTAO_ROSA_FOCO), (x + 1, y + 1, w - 2, h - 2))
    tinta.fill(cor(BOTAO_MIOLO, BOTAO_MIOLO_FOCO), (x + 2, y + 2, w - 4, h - 4))
    # brilho rosa nas pontas do miolo (degrade horizontal suave)
    for dx in (0, 1):
        for lado in (x + 2 + dx, x + w - 3 - dx):
            pygame.draw.line(tinta, cor(misturar(BOTAO_MIOLO, BOTAO_ROSA, 0.45 - 0.2 * dx),
                                        misturar(BOTAO_MIOLO_FOCO, BOTAO_ROSA_FOCO, 0.5)),
                             (lado, y + 2), (lado, y + h - 3))
    # luzinhas correndo na moldura (mais rapidas com o mouse em cima)
    desloc = int(t * (6 + 12 * foco))
    luz = cor(BOTAO_LUZ, (255, 255, 255))
    for i, celula in enumerate(perimetro(x, y, w, h)):
        if (i + desloc) % 5 == 0:
            tinta.set_at(celula, luz)


def rect_botao_px():
    bx, by, bw, bh = BOTAO
    return pygame.Rect(bx * CELULA, by * CELULA, bw * CELULA, bh * CELULA)


# =============================================================================
# BUQUE DE TULIPAS BRANCAS
# =============================================================================
class Buque:
    """Buque desenhado na grade, em coordenadas relativas ao ponto de apoio
    (base dos caules); y negativo = para cima."""

    # cabeca de cada tulipa, na ordem de desenho (de tras para a frente)
    TULIPAS = [(-10, -51), (10, -51), (-20, -41), (20, -41), (0, -43)]
    ATRASO_FLORACAO = [0.0, 0.15, 0.4, 0.55, 0.8]
    LACO_POS = (0, -20)
    # (contorno da folha, cor, nervura base -> ponta)
    FOLHAS = [
        ([(-1, -22), (-8, -27), (-17, -31), (-27, -33), (-19, -27), (-10, -22), (-3, -19)],
         VERDE_FOLHA, ((-2, -21), (-25, -32))),
        ([(1, -22), (8, -27), (17, -31), (27, -33), (19, -27), (10, -22), (3, -19)],
         VERDE_FOLHA, ((2, -21), (25, -32))),
        ([(-1, -19), (-9, -19), (-17, -16), (-25, -10), (-16, -13), (-8, -16)],
         VERDE_FOLHA_ESCURA, ((-2, -19), (-23, -11))),
        ([(1, -19), (9, -19), (17, -16), (25, -10), (16, -13), (8, -16)],
         VERDE_FOLHA_ESCURA, ((2, -19), (23, -11))),
    ]

    @staticmethod
    def _transformacao(ax, ay, t):
        """Balanco senoidal: gira o buque inteiro em torno da base."""
        ang = 0.03 * math.sin(t * 1.1) + 0.012 * math.sin(t * 2.3 + 1.0)
        cs, sn = math.cos(ang), math.sin(ang)

        def p(x, y):
            return (ax + x * cs - y * sn, ay + x * sn + y * cs)
        return p

    def posicao_tulipa(self, i, ax, ay, t):
        hx, hy = self.TULIPAS[i]
        return self._transformacao(ax, ay, t)(hx + 0.6 * math.sin(t * 1.9 + i * 1.3), hy)

    def desenhar(self, tinta, ax, ay, t, abertas):
        p_float = self._transformacao(ax, ay, t)

        def p(x, y):
            px, py = p_float(x, y)
            return int(round(px)), int(round(py))

        lx, ly = self.LACO_POS
        # 1) caules: convergem no laco e se abrem de novo ate a base
        caules = []
        for i, (hx, hy) in enumerate(self.TULIPAS):
            off = max(-2.0, min(2.0, hx * 0.14))
            pontos = [(hx, hy + 6), (lx + off * 0.5, ly), (off * 1.8, 3)]
            caules.append((pontos, VERDE_ESMERALDA if i % 2 == 0 else VERDE_FOLHA))
        for pontos, _ in caules:                                   # sombra
            for a, b in zip(pontos, pontos[1:]):
                pygame.draw.line(tinta, VERDE_ESCURO, p(a[0] + 1, a[1]), p(b[0] + 1, b[1]))
        for pontos, cor in caules:
            for a, b in zip(pontos, pontos[1:]):
                pygame.draw.line(tinta, cor, p(*a), p(*b))

        # 2) folhas com nervura central
        for contorno, cor, (base, ponta) in self.FOLHAS:
            pygame.draw.polygon(tinta, cor, [p(*q) for q in contorno])
            pygame.draw.line(tinta, VERDE_ESCURO, p(*base), p(*ponta))

        # 3) tulipas (botao fechado ou flor semiaberta)
        for i, (hx, hy) in enumerate(self.TULIPAS):
            cx, cy = self.posicao_tulipa(i, ax, ay, t)
            if abertas[i]:
                spr = sprite_mapa("tulipa_aberta", TULIPA_ABERTA, PALETA_TULIPA, TUL_CONTORNO)
            else:
                spr = sprite_mapa("tulipa_botao", TULIPA_BOTAO, PALETA_TULIPA, TUL_CONTORNO)
            w, h = spr.get_size()
            tinta.blit(spr, (int(round(cx)) - w // 2, int(round(cy)) - h // 2))

        # 4) laco amarrando os caules
        spr = sprite_mapa("laco", LACO, PALETA_LACO, LACO_CONTORNO)
        cx, cy = p(lx, ly)
        tinta.blit(spr, (cx - spr.get_width() // 2, cy - spr.get_height() // 2))


# =============================================================================
# TEXTOS SOBREPOSTOS (instrucao, mensagem com maquina de escrever)
# =============================================================================
class TextoContornado:
    """Texto com contorno escuro, legivel sobre o mosaico de letras."""

    def __init__(self, texto, fonte, cor, cor_contorno):
        base = fonte.render(texto, True, cor)
        contorno = fonte.render(texto, True, cor_contorno)
        self.surf = pygame.Surface((base.get_width() + 4, base.get_height() + 4),
                                   pygame.SRCALPHA)
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                if dx or dy:
                    self.surf.blit(contorno, (2 + dx, 2 + dy))
        self.surf.blit(base, (2, 2))

    def desenhar(self, tela, centro, alfa):
        if alfa <= 0.01:
            return
        self.surf.set_alpha(int(255 * limitar(alfa)))
        tela.blit(self.surf, self.surf.get_rect(center=centro))


class CoracaoDeLetras:
    """Coracaozinho em pixel art cujos 'pixels' sao as letras de "eu te amo"."""

    def __init__(self, celula=8):
        fonte = fonte_para_celula(celula, 10)
        mapa = CORACOES_PIXEL[1]
        self.largura = len(mapa[0]) * celula
        self.altura = len(mapa) * celula
        self.surf = pygame.Surface((self.largura, self.altura), pygame.SRCALPHA)
        luz = misturar(BIL_CORACAO, (255, 255, 255), 0.5)
        i = 0
        for l, linha in enumerate(mapa):
            for c, ch in enumerate(linha):
                if ch == ".":
                    continue
                g = fonte.render(LETRAS_FRASE[i % len(LETRAS_FRASE)], True,
                                 luz if ch == "h" else BIL_CORACAO)
                i += 1
                r = g.get_bounding_rect()
                self.surf.blit(g, (c * celula + (celula - r.width) // 2 - r.x,
                                   l * celula + (celula - r.height) // 2 - r.y))

    def desenhar(self, tela, x, centro_y, alfa):
        if alfa <= 0.01:
            return
        self.surf.set_alpha(int(255 * limitar(alfa)))
        tela.blit(self.surf, (x, centro_y - self.altura // 2))


class MensagemDatilografada:
    """Mensagem com efeito de maquina de escrever e quebra automatica de linha."""

    VELOCIDADE = 24.0                      # caracteres por segundo
    PAUSAS = {",": 0.16, ".": 0.45}        # respiro extra apos pontuacao

    def __init__(self, texto, area):
        self.area = area
        self.coracao = CoracaoDeLetras()
        # A assinatura final ganha linha propria, alinhada a direita
        corpo, separador, assinatura = texto.rpartition(". ")
        if separador:
            corpo += "."
        else:
            corpo, assinatura = texto, ""
        espaco_coracao = self.coracao.largura + 14

        # Maior fonte (28 -> 12) em que o texto inteiro cabe no bilhete
        for tamanho in range(28, 11, -1):
            fonte = carregar_fonte(tamanho)
            linhas = quebrar_linhas(corpo, fonte, area.width)
            altura_linha = int(fonte.get_linesize() * 1.25)
            total = len(linhas) + (2 if assinatura else 0)
            if total * altura_linha <= area.height:
                break
        self.fonte = fonte
        self.altura_texto = fonte.get_height()

        y = area.y + (area.height - total * altura_linha) // 2
        self.linhas = []
        for txt in linhas:
            self.linhas.append((txt, area.x, y, fonte.render(txt, True, TEXTO_TINTA)))
            y += altura_linha
        if assinatura:
            y += altura_linha
            x = area.right - fonte.size(assinatura)[0] - espaco_coracao
            self.linhas.append((assinatura, x, y, fonte.render(assinatura, True, TEXTO_TINTA)))

        self.sequencia = "".join(l[0] for l in self.linhas)
        self.cursor = fonte.render("_", True, TEXTO_TINTA)
        self.reiniciar()

    def reiniciar(self):
        self.visiveis = 0
        self.relogio = 0.0
        self.proximo = 1.0 / self.VELOCIDADE
        self.tempo_pos_fim = 0.0

    @property
    def terminou(self):
        return self.visiveis >= len(self.sequencia)

    def completar(self):
        self.visiveis = len(self.sequencia)

    def atualizar(self, dt):
        if self.terminou:
            self.tempo_pos_fim += dt
            return
        self.relogio += dt
        while self.relogio >= self.proximo and not self.terminou:
            self.relogio -= self.proximo
            ch = self.sequencia[self.visiveis]
            self.visiveis += 1
            self.proximo = 1.0 / self.VELOCIDADE + self.PAUSAS.get(ch, 0.0)

    def desenhar_texto_completo(self, superficie):
        for _, x, y, surf in self.linhas:
            superficie.blit(surf, (x, y))

    def desenhar(self, tela, t):
        restantes = self.visiveis
        fim = (self.linhas[0][1], self.linhas[0][2])
        for txt, x, y, surf in self.linhas:
            if restantes <= 0:
                break
            n = min(len(txt), restantes)
            if n == len(txt):
                tela.blit(surf, (x, y))
                larg = surf.get_width()
            else:   # recorta a linha ja renderizada na largura do trecho digitado
                larg = self.fonte.size(txt[:n])[0]
                tela.blit(surf, (x, y), pygame.Rect(0, 0, larg, surf.get_height()))
            restantes -= n
            fim = (x + larg, y)

        if not self.terminou:
            if (t * 2.5) % 1.0 < 0.6:                     # cursor piscando
                tela.blit(self.cursor, (fim[0] + 1, fim[1]))
        else:                                              # coracao piscando
            tf = self.tempo_pos_fim
            alfa = limitar(tf * 3.0) * (0.3 + 0.7 * (0.5 + 0.5 * math.cos(tf * 5.0)))
            self.coracao.desenhar(tela, fim[0] + 14, fim[1] + self.altura_texto // 2, alfa)


# =============================================================================
# MUSICA ORIGINAL (composta para este projeto e sintetizada por codigo)
# =============================================================================
# Valsinha aconchegante em Sol maior, 96 BPM, 16 compassos em loop:
# harpa (melodia), arpejo, baixo e chocalho. Nada de arquivos de audio: cada
# nota e calculada aqui (tabela de onda + envelope), aos poucos, para a
# animacao nao travar enquanto a musica e preparada.
TAXA_AUDIO = 22050
BPM = 96
COLCHEIA = 60.0 / BPM / 2.0
AMOSTRAS_COLCHEIA = int(round(COLCHEIA * TAXA_AUDIO))

# Melodia: (nota MIDI ou None = pausa, duracao em colcheias); 8 colcheias/compasso
MELODIA = [
    (71, 2), (74, 2), (79, 3), (78, 1),   (76, 2), (74, 2), (69, 4),
    (71, 2), (76, 2), (79, 2), (78, 2),   (76, 3), (74, 1), (72, 4),
    (71, 2), (74, 2), (79, 2), (83, 2),   (81, 3), (79, 1), (76, 4),
    (72, 2), (76, 2), (81, 2), (79, 2),   (78, 3), (76, 1), (74, 4),
    (76, 2), (79, 2), (84, 3), (83, 1),   (81, 4), (78, 2), (74, 2),
    (78, 2), (83, 2), (81, 2), (78, 2),   (79, 6), (76, 2),
    (84, 2), (83, 2), (81, 2), (76, 2),   (78, 2), (81, 2), (86, 2), (84, 2),
    (83, 3), (81, 1), (79, 2), (74, 2),   (79, 4), (None, 2), (74, 2),
]
# Um acorde por compasso: (raiz do arpejo, menor?, raiz do baixo)
ACORDES = {"G": (55, False, 43), "D": (50, False, 38), "Em": (52, True, 40),
           "C": (48, False, 36), "Am": (45, True, 45), "Bm": (47, True, 47)}
HARMONIA = ["G", "D", "Em", "C", "G", "Em", "Am", "D",
            "C", "D", "Bm", "Em", "Am", "D", "G", "G"]
ARPEJO_MAIOR = (0, 7, 12, 16, 19, 16, 12, 7)
ARPEJO_MENOR = (0, 7, 12, 15, 19, 15, 12, 7)
CHOCALHO = (0, 0, 1.0, 0, 0, 0, 1.0, 0.5)          # batidas 2 e 4 + um "tsc" leve

# Timbres: harmonicos do ataque (brilho) e do som ja assentado (corpo)
INSTRUMENTOS = {
    "harpa": {"brilho": (1.0, 0.5, 0.32, 0.18, 0.08), "corpo": (1.0, 0.22, 0.06),
              "t_brilho": 0.07, "decai": 0.5, "dur": 1.1, "vol": 0.27},
    "arpejo": {"brilho": (1.0, 0.3, 0.2), "corpo": (1.0, 0.1, 0.12),
               "t_brilho": 0.04, "decai": 0.2, "dur": COLCHEIA, "vol": 0.11},
    "baixo": {"brilho": (1.0, 0.45, 0.15), "corpo": (1.0, 0.25),
              "t_brilho": 0.05, "decai": 0.65, "dur": 1.0, "vol": 0.25},
}


def quinta_do_baixo(raiz):
    return raiz + 7 if raiz + 7 <= 50 else raiz - 5


def notas_da_musica():
    """Todas as (instrumento, nota) da musica, na ordem em que aparecem."""
    vistas, ordem = set(), []

    def add(chave):
        if chave not in vistas:
            vistas.add(chave)
            ordem.append(chave)

    tempo, i = 0, 0
    for compasso, nome in enumerate(HARMONIA):
        raiz, menor, baixo = ACORDES[nome]
        while i < len(MELODIA) and tempo < (compasso + 1) * 8:
            if MELODIA[i][0] is not None:
                add(("harpa", MELODIA[i][0]))
            tempo += MELODIA[i][1]
            i += 1
        add(("baixo", baixo))
        add(("baixo", quinta_do_baixo(baixo)))
        for iv in (ARPEJO_MENOR if menor else ARPEJO_MAIOR):
            add(("arpejo", raiz + iv))
    return ordem


def suavizar_pontas(buf, ataque, soltura):
    """Rampa no comeco e no fim da nota (evita estalos)."""
    n = len(buf)
    for j in range(min(ataque, n)):
        buf[j] = int(buf[j] * j / ataque)
    for j in range(max(0, n - soltura), n):
        buf[j] = int(buf[j] * (n - j) / soltura)


def criar_som(dados, indice):
    """Embrulha amostras 16 bits mono num arquivo WAV: o pygame converte
    sozinho para o formato de audio do aparelho (PC, Android, iPhone)."""
    cabecalho = struct.pack("<4sI4s4sIHHIIHH4sI", b"RIFF", 36 + len(dados), b"WAVE",
                            b"fmt ", 16, 1, 1, TAXA_AUDIO, TAXA_AUDIO * 2, 2, 16,
                            b"data", len(dados))
    if not NO_NAVEGADOR:
        return pygame.mixer.Sound(io.BytesIO(cabecalho + dados))
    # o pygame do navegador nao le arquivo em memoria: grava no disco virtual
    # da pagina, carrega e apaga
    import os
    caminho = "/tmp/carta_musica_%d.wav" % indice
    with open(caminho, "wb") as arquivo:
        arquivo.write(cabecalho)
        arquivo.write(dados)
    som = pygame.mixer.Sound(caminho)
    os.remove(caminho)
    return som


class Musica:
    VOLUME = 0.7
    BLOCO = 2500                 # amostras calculadas por fatia de trabalho

    def __init__(self):
        self.ok = pygame.mixer.get_init() is not None
        self.nucleos = {}
        self.sons = None
        self.canais = []
        self.quer_tocar = False
        self.tocando = False
        self.mudo = False
        self.volume = 0.0
        self.inicio_ms = 0
        self._tabelas = {}
        self._trabalho = self._preparar_tudo() if self.ok else None

    # ------------------------------------------------------------ sintese
    @staticmethod
    def _tabela(harmonicos, n=1024):
        tab = [sum(a * math.sin(2.0 * math.pi * (h + 1) * i / n)
                   for h, a in enumerate(harmonicos)) for i in range(n)]
        pico = max(abs(v) for v in tab)
        return [v / pico for v in tab]

    def _nucleo(self, nome, midi):
        """Calcula uma nota aos poucos (gerador: pausa a cada BLOCO amostras).
        O timbre vai do 'brilho' do ataque ao 'corpo' mais macio, como uma
        corda dedilhada."""
        inst = INSTRUMENTOS[nome]
        if nome not in self._tabelas:
            self._tabelas[nome] = (self._tabela(inst["brilho"]), self._tabela(inst["corpo"]))
            yield
        tb, tc = self._tabelas[nome]
        n = int(inst["dur"] * TAXA_AUDIO)
        passo = 440.0 * 2.0 ** ((midi - 69) / 12.0) * 1024.0 / TAXA_AUDIO
        env = inst["vol"] * 32767.0
        dec = math.exp(-1.0 / (inst["decai"] * TAXA_AUDIO))
        dec_b = math.exp(-1.0 / (inst["t_brilho"] * TAXA_AUDIO))
        buf = array.array("h", bytes(2 * n))
        fase, b = 0.0, 1.0
        for inicio in range(0, n, self.BLOCO):
            for j in range(inicio, min(n, inicio + self.BLOCO)):
                k = int(fase) & 1023
                c = tc[k]
                buf[j] = int((c + (tb[k] - c) * b) * env)
                fase += passo
                env *= dec
                b *= dec_b
            yield
        suavizar_pontas(buf, int(0.004 * TAXA_AUDIO), int(0.04 * TAXA_AUDIO))
        self.nucleos[(nome, midi)] = buf

    @staticmethod
    def _chocalho(volume):
        """Ruido agudo bem curtinho, como um shaker."""
        n = int(0.06 * TAXA_AUDIO)
        buf = array.array("h", bytes(2 * n))
        env = volume * 32767.0
        dec = math.exp(-1.0 / (0.014 * TAXA_AUDIO))
        anterior = 0.0
        for j in range(n):
            x = random.uniform(-1.0, 1.0)
            buf[j] = int((x - anterior) * 0.5 * env)
            anterior = x
            env *= dec
        suavizar_pontas(buf, int(0.002 * TAXA_AUDIO), int(0.01 * TAXA_AUDIO))
        return buf

    # ------------------------------------------------------------ montagem
    @staticmethod
    def _segmento(nucleo, passos):
        """`passos` colcheias de audio: a nota cortada (com fade) ou completada
        com silencio. Tudo em bytes, que o Python junta em velocidade de C."""
        n = passos * AMOSTRAS_COLCHEIA
        if nucleo is None:
            return bytes(2 * n)
        if len(nucleo) <= n:
            return nucleo.tobytes() + bytes(2 * (n - len(nucleo)))
        corte = nucleo[:n]
        f = min(int(0.012 * TAXA_AUDIO), n)
        for j in range(n - f, n):
            corte[j] = int(corte[j] * (n - j) / f)
        return corte.tobytes()

    def _vozes(self):
        """Gera os bytes de cada voz para a musica inteira (16 compassos)."""
        nuc = self.nucleos
        # melodia em 2 canais alternados: cada nota continua soando ate o fim
        # da nota seguinte (como uma harpa de verdade), sem perder o tempo
        segs = []
        for i, (nota, dur) in enumerate(MELODIA):
            prox = MELODIA[(i + 1) % len(MELODIA)][1]
            segs.append(self._segmento(nuc[("harpa", nota)] if nota else None, dur + prox))
        yield b"".join(segs[0::2])
        ultimo, corte = segs[-1], MELODIA[-1][1] * AMOSTRAS_COLCHEIA * 2
        yield ultimo[corte:] + b"".join(segs[1:-1:2]) + ultimo[:corte]

        partes = []
        for nome in HARMONIA:
            raiz, menor, _ = ACORDES[nome]
            for iv in (ARPEJO_MENOR if menor else ARPEJO_MAIOR):
                partes.append(self._segmento(nuc[("arpejo", raiz + iv)], 1))
        yield b"".join(partes)

        partes = []
        for nome in HARMONIA:
            baixo = ACORDES[nome][2]
            partes.append(self._segmento(nuc[("baixo", baixo)], 4))
            partes.append(self._segmento(nuc[("baixo", quinta_do_baixo(baixo))], 4))
        yield b"".join(partes)

        forte, fraco = self._chocalho(0.07), self._chocalho(0.035)
        batidas = {0: None, 1.0: forte, 0.5: fraco}
        compasso = b"".join(self._segmento(batidas[v], 1) for v in CHOCALHO)
        yield compasso * len(HARMONIA)

    def _preparar_tudo(self):
        for nome, midi in notas_da_musica():
            yield from self._nucleo(nome, midi)
        vozes = []
        for dados in self._vozes():
            vozes.append(dados)
            yield
        sons = []
        for indice, dados in enumerate(vozes):
            sons.append(criar_som(dados, indice))
            yield
        self.sons = sons
        self.nucleos = {}                      # nao precisa mais das notas soltas

    def preparar(self, orcamento=0.005):
        """Avanca a sintese por no maximo `orcamento` segundos neste quadro."""
        if self._trabalho is None:
            return
        fim = time.perf_counter() + orcamento
        try:
            while time.perf_counter() < fim:
                next(self._trabalho)
        except StopIteration:
            self._trabalho = None
        except Exception as erro:              # sem audio no aparelho: segue sem musica
            print("musica desativada:", repr(erro))
            self._trabalho = None
            self.ok = False

    # ------------------------------------------------------------ controle
    def tocar(self):
        """Pedido de tocar (vem do primeiro toque/clique do usuario)."""
        self.quer_tocar = True

    def alternar_mudo(self):
        self.mudo = not self.mudo

    def atualizar(self, dt):
        if not self.ok:
            return
        if self.quer_tocar and not self.tocando and self.sons is not None:
            try:
                pygame.mixer.set_reserved(len(self.sons))
                self.canais = [pygame.mixer.Channel(i) for i in range(len(self.sons))]
                for canal, som in zip(self.canais, self.sons):   # todas juntas
                    canal.set_volume(0.0)
                    canal.play(som, loops=-1)
            except pygame.error:
                self.ok = False
                return
            self.tocando = True
            self.inicio_ms = pygame.time.get_ticks()
        if self.tocando:
            alvo = 0.0 if self.mudo else self.VOLUME
            novo = self.volume + (alvo - self.volume) * limitar(
                dt * (0.6 if alvo > self.volume else 5.0))   # entra devagar, sai rapido
            if abs(novo - self.volume) > 0.0005:
                for canal in self.canais:
                    canal.set_volume(novo)
            self.volume = novo

    def batida(self):
        """Fase (0..1) dentro do tempo atual da musica; 0 = em cima da batida."""
        if not self.tocando or self.mudo:
            return None
        segundos = (pygame.time.get_ticks() - self.inicio_ms) / 1000.0
        return (segundos / (2.0 * COLCHEIA)) % 1.0


MAPA_NOTA_MUSICAL = [
    "...XX.",
    "...X.X",
    "...X..",
    "...X..",
    ".XXX..",
    "XXXX..",
    ".XX...",
]


def rect_icone_som_px():
    x, y = ICONE_SOM
    return pygame.Rect((x - 1) * CELULA, (y - 1) * CELULA, 8 * CELULA, 9 * CELULA)


# =============================================================================
# MAQUINA DE ESTADOS DA ANIMACAO
# =============================================================================
class Animacao:
    FECHADA = "carta_fechada"        # Estado 1: espera / interacao
    ABRINDO = "abrindo_envelope"     # Estado 2: aba girando para cima
    SURGINDO = "surgindo_bilhete"    # Estado 3: bilhete sai e se expande
    MENSAGEM = "exibindo_mensagem"   # Estado 4: maquina de escrever + botao
    PEDIDO = "pedido_de_namoro"      # Estado 6: buque + "Quer namorar comigo?"

    def __init__(self, musica=None, toque=False):
        self.musica = musica             # Musica (ou None: sem som)
        self.toque = toque               # tela de toque (celular/tablet)?
        self.grade = GradeTipografica()
        self.fundo = Fundo()
        self.particulas = SistemaParticulas()
        self.buque = Buque()
        self.luz_base = criar_brilho_radial(60, 40, (130, 64, 96), 1.5)
        self._luzes = {}

        fonte_instr = carregar_fonte(19)
        self.instrucao_mouse = TextoContornado(INSTRUCAO, fonte_instr,
                                               (255, 214, 228), (26, 3, 12))
        self.instrucao_toque = TextoContornado(INSTRUCAO_TOQUE, fonte_instr,
                                               (255, 214, 228), (26, 3, 12))
        self.dica = TextoContornado(DICA_REINICIAR, carregar_fonte(16),
                                    (255, 200, 218), (26, 3, 12))
        self.mensagem = MensagemDatilografada(MENSAGEM, AREA_MENSAGEM)

        botao = rect_botao_px()
        self.rotulo = TextoDePixels([TEXTO_BOTAO], 6, 9, ROTULO_TOPO, ROTULO_BASE,
                                    (255, 120, 180), botao.centerx, botao.centery - 21)
        self.pergunta = TextoDePixels(PERGUNTA_LINHAS, 10, TAMANHO_FONTE_GRADE,
                                      PERGUNTA_TOPO, PERGUNTA_BASE, (255, 60, 140),
                                      LARGURA // 2, PERGUNTA_Y)
        self.t = 0.0
        self.mouse = (-1, -1)
        self._cursor_mao = False
        self._ultimo_clique = (-10000, (-100, -100))
        self.reiniciar()

    # ------------------------------------------------- girar o celular
    def instantaneo(self):
        """Onde a animacao esta (para recriar tudo no outro layout)."""
        m = self.mensagem
        return {"estado": self.estado, "t_estado": self.t_estado, "t": self.t,
                "progresso": m.visiveis / max(1, len(m.sequencia)),
                "terminou": m.terminou, "tempo_pos_fim": m.tempo_pos_fim,
                "flores": list(self.flores_abertas), "instrucao": self.alfa_instrucao}

    def restaurar(self, f):
        self.estado, self.t_estado, self.t = f["estado"], f["t_estado"], f["t"]
        m = self.mensagem
        if f["terminou"]:
            m.completar()
        else:   # a quebra de linha muda com a largura: retoma pela proporcao
            m.visiveis = int(f["progresso"] * len(m.sequencia))
        m.tempo_pos_fim = f["tempo_pos_fim"]
        self.flores_abertas = f["flores"]
        self.alfa_instrucao = f["instrucao"]

    # ---------------------------------------------------------------- estados
    def reiniciar(self):
        self.estado = self.FECHADA
        self.t_estado = 0.0
        self.alfa_instrucao = 0.0
        self.foco_botao = 0.0
        self.flores_abertas = [False] * len(Buque.TULIPAS)
        self.camada_mensagem = None
        self.particulas.reiniciar()
        self.mensagem.reiniciar()

    def mudar_estado(self, novo):
        self.estado = novo
        self.t_estado = 0.0

    def abrir(self):
        if self.estado == self.FECHADA:
            self.mudar_estado(self.ABRINDO)
            self.particulas.explodir(*posicao_selo())

    def aparicao_botao(self):
        if self.estado == self.MENSAGEM and self.mensagem.terminou:
            return ease_out_cubic((self.mensagem.tempo_pos_fim - ATRASO_BOTAO) / DUR_BOTAO)
        if self.estado == self.PEDIDO:
            return 1.0 - limitar(self.t_estado / 0.25)        # some rapidinho
        return 0.0

    def botao_ativo(self):
        return self.estado == self.MENSAGEM and self.aparicao_botao() > 0.6

    def aceitar(self):
        """Clique em "aceitar": guarda o bilhete e comeca a cena final."""
        if not self.botao_ativo():
            return
        camada = pygame.Surface((LARGURA, ALTURA), pygame.SRCALPHA)
        self.mensagem.desenhar_texto_completo(camada)
        self.camada_mensagem = camada
        self.mudar_estado(self.PEDIDO)
        bx, by, bw, bh = BOTAO
        self.particulas.explodir(bx + bw / 2.0, by + bh / 2.0, 34)

    def rect_envelope_px(self):
        x0, y0, w, h, _ = caixa_envelope(ENV_CX, ENV_CY, ENV_L, ENV_A)
        return pygame.Rect(x0 * CELULA, y0 * CELULA, w * CELULA, h * CELULA).inflate(20, 20)

    def _gesto(self):
        """Todo toque/clique/tecla: e o momento em que o navegador libera o som."""
        if self.musica is not None:
            self.musica.tocar()

    def _toque_no_icone(self, pos):
        """Nota musical no canto: liga/desliga a musica."""
        if self.musica is None or not self.musica.ok:
            return False
        if not rect_icone_som_px().collidepoint(pos):
            return False
        if self.musica.quer_tocar:
            self.musica.alternar_mudo()
        return True

    def tratar_evento(self, evento):
        if evento.type == pygame.MOUSEMOTION:
            self.mouse = evento.pos
            if getattr(evento, "touch", False):
                self.toque = True
        elif evento.type == pygame.MOUSEBUTTONDOWN and evento.button == 1:
            # no celular o mesmo toque chega duas vezes (toque + clique de
            # compatibilidade do navegador): ignora a repeticao
            agora = pygame.time.get_ticks()
            pos = posicao_do_clique(evento)
            ultimo_t, ultimo_pos = self._ultimo_clique
            self._ultimo_clique = (agora, pos)
            if (agora - ultimo_t < 300 and abs(pos[0] - ultimo_pos[0]) < 24
                    and abs(pos[1] - ultimo_pos[1]) < 24):
                return
            self.mouse = pos
            if getattr(evento, "touch", False):
                self.toque = True
            ja_tocava = self.musica is not None and self.musica.quer_tocar
            self._gesto()
            if ja_tocava and self._toque_no_icone(pos):
                return
            if self.estado == self.FECHADA:
                if self.rect_envelope_px().collidepoint(pos):
                    self.abrir()
            elif self.estado == self.MENSAGEM:
                if not self.mensagem.terminou:
                    self.mensagem.completar()
                elif self.botao_ativo() and rect_botao_px().collidepoint(pos):
                    self.aceitar()
        elif evento.type == pygame.KEYDOWN:
            self._gesto()
            if evento.key == pygame.K_SPACE:
                if self.estado == self.FECHADA:
                    self.abrir()
                elif self.estado == self.MENSAGEM:
                    self.mensagem.completar()
            elif evento.key in (pygame.K_RETURN, pygame.K_KP_ENTER):
                self.aceitar()
            elif evento.key == pygame.K_m and self.musica is not None:
                self.musica.alternar_mudo()
            elif evento.key == pygame.K_r and self.estado != self.FECHADA:
                self.reiniciar()

    def _atualizar_cursor(self):
        """Mãozinha quando o mouse esta sobre algo clicavel."""
        mao = ((self.estado == self.FECHADA and self.rect_envelope_px().collidepoint(self.mouse))
               or (self.botao_ativo() and rect_botao_px().collidepoint(self.mouse))
               or (self.musica is not None and self.musica.ok
                   and rect_icone_som_px().collidepoint(self.mouse)))
        if self.toque:
            mao = False                  # no celular nao ha cursor
        if mao != self._cursor_mao:
            self._cursor_mao = mao
            try:
                pygame.mouse.set_cursor(pygame.SYSTEM_CURSOR_HAND if mao
                                        else pygame.SYSTEM_CURSOR_ARROW)
            except Exception:
                pass

    def _base_buque(self):
        """Ponto de apoio do buque: sobe de baixo da tela com ease_out_cubic."""
        p = ease_out_cubic((self.t_estado - INICIO_BUQUE) / DUR_BUQUE)
        return BUQUE_BASE[0], BUQUE_BASE[1] + (1.0 - p) * 62.0

    def atualizar(self, dt):
        self.t += dt
        self.t_estado += dt

        if self.estado == self.ABRINDO and self.t_estado >= DUR_ABRIR:
            self.mudar_estado(self.SURGINDO)
        elif self.estado == self.SURGINDO and self.t_estado >= DUR_SUBIR + DUR_EXPANDIR:
            self.mudar_estado(self.MENSAGEM)
        elif self.estado == self.MENSAGEM and self.t_estado >= ATRASO_DIGITACAO:
            self.mensagem.atualizar(dt)

        alvo = 1.0 if self.estado == self.FECHADA else 0.0
        self.alfa_instrucao += (alvo - self.alfa_instrucao) * limitar(dt * 4.0)

        em_cima = self.botao_ativo() and rect_botao_px().collidepoint(self.mouse)
        self.foco_botao += ((1.0 if em_cima else 0.0) - self.foco_botao) * limitar(dt * 12.0)
        self._atualizar_cursor()

        faiscas_em = None
        if self.estado == self.PEDIDO:
            ax, ay = self._base_buque()
            # cada tulipa desabrocha na sua vez, com uma rajada de faiscas
            for i, atraso in enumerate(Buque.ATRASO_FLORACAO):
                if not self.flores_abertas[i] and self.t_estado >= INICIO_FLORES + atraso:
                    self.flores_abertas[i] = True
                    self.particulas.faiscar(*self.buque.posicao_tulipa(i, ax, ay, self.t))
            if self.t_estado >= INICIO_FAISCAS:
                faiscas_em = (ax, ay - 56, ay - 6)

        self.particulas.atualizar(
            dt,
            gerar_flutuantes=self.estado == self.FECHADA,
            chover=self.estado in (self.SURGINDO, self.MENSAGEM, self.PEDIDO),
            faiscas_em=faiscas_em,
            chuva_nas_laterais=self.estado == self.PEDIDO)

    # ---------------------------------------------------------------- geometria
    def _geometria(self):
        """Calcula, para o instante atual, onde ficam envelope e bilhete."""
        t, ts = self.t, self.t_estado
        env = dict(cx=ENV_CX, cy=ENV_CY, esc=1.0, brilho=1.0, abertura=0.0, selo=1.0)
        luz = 0.0

        if self.estado == self.FECHADA:
            env["cy"] += math.sin(t * 1.6) * 0.7                 # flutuando
        elif self.estado == self.ABRINDO:
            p = ease_out_cubic(ts / DUR_ABRIR)
            env["cy"] += math.sin(t * 1.6) * 0.7 * (1.0 - p)
            env["abertura"] = p
            env["selo"] = 1.0 - limitar(ts / 0.25)              # selo estoura
            luz = 0.9 * p
        else:
            env["abertura"] = 1.0
            env["selo"] = 0.0

        x0, y0, _, _, cxi = caixa_envelope(env["cx"], env["cy"], ENV_L, ENV_A)
        bil = dict(frente=False, limpeza=0.0,
                   rect=(cxi, y0 + 3, BILHETE_DENTRO_L, BILHETE_DENTRO_A))

        if self.estado in (self.SURGINDO, self.MENSAGEM, self.PEDIDO):
            ts3 = ts if self.estado == self.SURGINDO else DUR_SUBIR + DUR_EXPANDIR
            y_fora = y0 - BILHETE_DENTRO_A          # bilhete todo acima do envelope
            if ts3 < DUR_SUBIR:
                # 3a) o bilhete desliza para cima, saindo de dentro do envelope
                p = ease_out_cubic(ts3 / DUR_SUBIR)
                bil["rect"] = (cxi, lerp(y0 + 3, y_fora, p),
                               BILHETE_DENTRO_L, BILHETE_DENTRO_A)
                luz = 0.9 + 0.1 * math.sin(t * 6.0)
            else:
                # 3b) o bilhete vem para frente e se expande ate o centro
                bruto = limitar((ts3 - DUR_SUBIR) / DUR_EXPANDIR)
                q = ease_out_cubic(bruto)
                nx, ny, nw, nh = NOTA_FINAL
                bil["frente"] = True
                bil["rect"] = (lerp(cxi, nx + nw // 2, q), lerp(y_fora, ny, q),
                               lerp(BILHETE_DENTRO_L, nw, q), lerp(BILHETE_DENTRO_A, nh, q))
                bil["limpeza"] = limitar((bruto - 0.35) / 0.5)
                # ...enquanto o envelope recua para baixo e para o fundo
                env["cy"] = lerp(ENV_CY, ENV_CY + 12, q)
                env["esc"] = lerp(1.0, 0.8, q)
                env["brilho"] = lerp(1.0, 0.45, q)
                luz = 0.9 * (1.0 - q)

        if self.estado == self.PEDIDO:
            # 6) o bilhete encolhe para o canto e o envelope sai por baixo,
            #    abrindo espaco para o buque e para a pergunta
            g = ease_out_cubic((ts - ESPERA_GUARDAR) / DUR_GUARDAR)
            inicio = bil["rect"]
            bil["rect"] = tuple(lerp(a, b, g) for a, b in zip(inicio, CARTAO_GUARDADO))
            bil["limpeza"] = 1.0 - limitar(g * 1.6)
            env["cy"] = lerp(ENV_CY + 12, ENV_CY + 70, g)
            env["brilho"] = lerp(0.45, 0.3, g)

        _, y_topo, _, _, _ = caixa_envelope(env["cx"], env["cy"],
                                            ENV_L * env["esc"], ENV_A * env["esc"])
        return env, bil, luz, (cxi, y_topo)

    # ---------------------------------------------------------------- desenho
    def _desenhar_luz(self, tinta, centro, intensidade):
        """Brilho magico que escapa do envelope aberto."""
        nivel = int(round(limitar(intensidade) * 24))
        if nivel == 0:
            return
        luz = self._luzes.get(nivel)          # 24 niveis prontos, sem copias por quadro
        if luz is None:
            luz = self.luz_base.copy()
            k = int(255 * nivel / 24)
            luz.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            self._luzes[nivel] = luz
        tinta.blit(luz, luz.get_rect(center=centro), special_flags=pygame.BLEND_RGB_ADD)

    def _desenhar_coracoes_pergunta(self, tinta):
        """Coracoezinhos pulsando (tum-tum) ao redor da pergunta - no ritmo da
        musica quando ela esta tocando."""
        alfa = limitar((self.t_estado - INICIO_CORACOES) / 0.6)
        if alfa <= 0.01:
            return
        fase_musica = self.musica.batida() if self.musica is not None else None
        for i, (cx, cy, fase) in enumerate(CORACOES_PERGUNTA):
            if fase_musica is not None:      # pares na batida, impares no contratempo
                batida = (fase_musica + (0.5 if i % 2 else 0.0)) % 1.0 < 0.18
            else:
                batida = ((self.t * 1.25 + fase) % 1.0) < 0.16
            spr = sprite_coracao(2 if batida else 1,
                                 (255, 76, 128) if batida else (236, 40, 90))
            spr.set_alpha(int(255 * alfa))
            w, h = spr.get_size()
            tinta.blit(spr, (cx - w // 2, cy - h // 2))

    def _desenhar_icone_som(self, tinta):
        """Notinha musical (tambem feita de "eu te amo") que pisca no ritmo;
        cinza e riscada quando a musica esta desligada."""
        if self.musica is None or not self.musica.ok:
            return
        x0, y0 = ICONE_SOM
        fase = self.musica.batida()
        if self.musica.mudo:
            cor = (120, 86, 108)
        elif fase is None:
            cor = (214, 120, 162)
        else:
            cor = misturar((236, 120, 170), (255, 226, 238), max(0.0, 1.0 - fase * 2.5))
        for l, linha in enumerate(MAPA_NOTA_MUSICAL):
            for c, ch in enumerate(linha):
                if ch == "X":
                    tinta.set_at((x0 + c, y0 + l), cor)
        if self.musica.mudo:
            pygame.draw.line(tinta, (236, 60, 96), (x0 - 1, y0 + 7), (x0 + 6, y0 - 1))

    def desenhar(self, tela):
        g = self.grade
        tinta, papel = g.tinta, g.papel
        g.limpar()
        pedido = self.estado == self.PEDIDO

        # --- tudo abaixo e pintado na grade 100x75 (vira "eu te amo") ---
        self.fundo.desenhar(tinta, self.t)
        if pedido:
            self.fundo.escurecer_foco(tinta, ease_out_cubic(self.t_estado / 1.2))
            self.particulas.desenhar_fundo(tinta, visibilidade_chuva_pedido)
        else:
            self.particulas.desenhar_fundo(tinta)

        env, bil, luz, topo = self._geometria()
        self._desenhar_luz(tinta, topo, luz)

        conteudo = None
        if not bil["frente"]:
            def conteudo():
                desenhar_bilhete(tinta, None, *bil["rect"], 0.0, self.t)

        desenhar_envelope(tinta, env["cx"], env["cy"], ENV_L * env["esc"], ENV_A * env["esc"],
                          env["abertura"], env["brilho"], env["selo"], self.t, conteudo)

        if bil["frente"]:
            g.area_papel = desenhar_bilhete(tinta, papel, *bil["rect"], bil["limpeza"], self.t)
            g.usa_papel = bil["limpeza"] > 0

        aparicao = self.aparicao_botao()
        desenhar_botao(tinta, papel, aparicao, self.foco_botao, self.t)

        if pedido:
            ax, ay = self._base_buque()
            if ay - 60 < LINHAS:
                self.buque.desenhar(tinta, ax, ay, self.t, self.flores_abertas)
            self._desenhar_coracoes_pergunta(tinta)

        self.particulas.desenhar_frente(tinta)
        self._desenhar_icone_som(tinta)
        g.compor(tela)

        # --- textos por cima da grade ---
        if self.alfa_instrucao > 0.01:
            pisca = 0.35 + 0.65 * (0.5 + 0.5 * math.sin(self.t * 3.0))
            instrucao = self.instrucao_toque if self.toque else self.instrucao_mouse
            instrucao.desenhar(tela, (LARGURA // 2, ALTURA - 42), self.alfa_instrucao * pisca)

        if self.estado == self.MENSAGEM and self.t_estado >= ATRASO_DIGITACAO:
            self.mensagem.desenhar(tela, self.t)
            if self.mensagem.terminou and not self.toque:    # no celular nao ha tecla R
                tf = self.mensagem.tempo_pos_fim
                pisca = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(self.t * 2.5))
                self.dica.desenhar(tela, (LARGURA // 2, ALTURA - 22),
                                   limitar((tf - 0.8) * 1.5) * pisca)

        if aparicao > 0.01:      # rotulo "aceitar" em pixels de "eu te amo"
            self.rotulo.desenhar(tela, 99.0, self.t, alfa=aparicao, onda=0.0,
                                 escala=lerp(0.6, 1.0, aparicao) * (1.0 + 0.08 * self.foco_botao),
                                 brilho=0.35 * self.foco_botao)

        if pedido:
            if self.camada_mensagem is not None and self.t_estado < ESPERA_GUARDAR:
                self.camada_mensagem.set_alpha(
                    int(255 * (1.0 - self.t_estado / ESPERA_GUARDAR)))
                tela.blit(self.camada_mensagem, (0, 0))
            self.pergunta.desenhar(tela, self.t_estado - INICIO_PERGUNTA, self.t, onda=6.0)


# =============================================================================
# NAVEGADOR / CELULAR
# =============================================================================
# Navegadores (principalmente no iPhone) so deixam tocar som depois de um
# toque do usuario. Este trecho guarda os "AudioContext" criados pela pagina e
# os acorda a cada toque/clique/tecla.
JS_LIBERAR_SOM = """
(function () {
  if (window.__cartaSom) return;
  window.__cartaSom = [];
  var Original = window.AudioContext || window.webkitAudioContext;
  if (Original) {
    var Embrulho = function (...args) {
      var ctx = new Original(...args);
      window.__cartaSom.push(ctx);
      return ctx;
    };
    Embrulho.prototype = Original.prototype;
    window.AudioContext = Embrulho;
    if (window.webkitAudioContext) window.webkitAudioContext = Embrulho;
  }
  var acordar = function () {
    window.__cartaSom.forEach(function (c) { if (c.state !== "running") c.resume(); });
  };
  ["pointerdown", "touchend", "mousedown", "keydown"].forEach(function (e) {
    window.addEventListener(e, acordar, true);
  });
  // posicao exata do dedo/mouse em pixels do jogo (o SDL do navegador as vezes
  // entrega o toque na posicao do toque anterior)
  window.cartaPonteiro = "";
  window.addEventListener("pointerdown", function (e) {
    var c = document.querySelector("canvas");
    if (!c) return;
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return;
    window.cartaPonteiro = ((e.clientX - r.left) * c.width / r.width) + "," +
                           ((e.clientY - r.top) * c.height / r.height);
  }, true);
})();
"""


def _janela():
    import platform                    # no pygbag, 'platform.window' e o window do JS
    return platform.window


def preparar_navegador():
    if not NO_NAVEGADOR:
        return
    try:
        janela = _janela()
        janela.eval(JS_LIBERAR_SOM)
        janela.document.body.style.touchAction = "none"     # sem zoom/rolagem ao tocar
    except Exception:
        pass


def posicao_do_clique(evento):
    """Onde o usuario tocou/clicou. No navegador usa a posicao registrada pelo
    JS no proprio toque (mais confiavel que a do SDL)."""
    if NO_NAVEGADOR:
        try:
            texto = str(_janela().cartaPonteiro)
            if "," in texto:
                x, y = texto.split(",")
                return int(float(x)), int(float(y))
        except Exception:
            pass
    return evento.pos


def detectar_retrato():
    """Celular em pe? (no computador: paisagem, ou force com --retrato)."""
    if "--retrato" in sys.argv:
        return True
    if NO_NAVEGADOR:
        try:
            janela = _janela()
            return float(janela.innerHeight) > float(janela.innerWidth) * 1.05
        except Exception:
            return False
    return False


def detectar_toque():
    """Tela de toque (dedo em vez de mouse)?"""
    if "--toque" in sys.argv:
        return True
    if NO_NAVEGADOR:
        try:
            return bool(_janela().matchMedia("(pointer: coarse)").matches)
        except Exception:
            return False
    return False


# =============================================================================
# LOOP PRINCIPAL (async: o mesmo codigo roda no computador e no navegador)
# =============================================================================
async def main():
    preparar_navegador()
    try:
        pygame.mixer.pre_init(TAXA_AUDIO, -16, 1, 1024)
    except Exception:
        pass
    pygame.init()
    configurar_layout(detectar_retrato())
    tela = pygame.display.set_mode((LARGURA, ALTURA))
    pygame.display.set_caption("Uma carta para você - eu te amo")
    relogio = pygame.time.Clock()
    musica = Musica()
    animacao = Animacao(musica, detectar_toque())

    espera_giro = 0.0
    rodando = True
    while rodando:
        # delta time (limitado: num celular lento a animacao segue no tempo certo,
        # mas uma travada longa nao faz a cena "pular")
        dt = min(relogio.tick(FPS) / 1000.0, 1.0 / 10.0)
        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                rodando = False
            elif (evento.type == pygame.KEYDOWN and evento.key == pygame.K_ESCAPE
                  and not NO_NAVEGADOR):
                rodando = False
            else:
                animacao.tratar_evento(evento)

        # o celular girou? refaz o layout e continua a cena de onde estava
        espera_giro += dt
        if NO_NAVEGADOR and espera_giro >= 0.5:
            espera_giro = 0.0
            retrato = detectar_retrato()
            if retrato != RETRATO:
                foto = animacao.instantaneo()
                configurar_layout(retrato)
                tela = pygame.display.set_mode((LARGURA, ALTURA))
                animacao = Animacao(musica, animacao.toque)
                animacao.restaurar(foto)

        animacao.atualizar(dt)
        musica.atualizar(dt)
        animacao.desenhar(tela)
        pygame.display.flip()
        # sintetiza a musica aos pouquinhos (mais depressa se ja pediram para tocar)
        musica.preparar(0.012 if musica.quer_tocar else 0.006)
        await asyncio.sleep(0)       # devolve o controle ao navegador (pygbag)

    pygame.quit()


if __name__ == "__main__":
    asyncio.run(main())
