# -*- coding: utf-8 -*-
# =============================================================================
#  UMA GALAXIA DE AMOR  -  para voce, my Darling  -  pixel art de "eu te amo"
# -----------------------------------------------------------------------------
#  Instalacao:   pip install pygame
#  Execucao:     python main.py            (dentro da pasta galaxia/)
#  Celular:      python main.py --retrato --toque --extras=16   (para testar)
#
#  Roteiro:
#    1. Convite ........ cartao "Uma galaxia de amor" + botao COMECAR (com as
#                        espadinhas do Kirito e da Asuna)
#    2. Chuva .......... chuva de letras "eu te amo": 3, 2, 1, LINK START! e
#                        DARLING acesos na grade
#    3. Galaxia ........ galaxia espiral com coracao no nucleo, frases em orbita
#                        (Your Name, akai ito, Sword Art Online), lua, planeta,
#                        estrelas cadentes e 6 estrelas que abrem cartinhas;
#                        o fio vermelho do destino liga as estrelas e forma a
#                        "Constelacao Darling"
#    4. Buque .......... tulipas brancas crescendo dentro de um coracao de
#                        coracoezinhos, com "TE AMO, DARLING"
#    5. Carta .......... um cometa (como o de Your Name) cruza o ceu e vira a
#                        carta: o envelope abre, o bilhete sobe, a mensagem e
#                        datilografada e aparece o botao ACEITAR
#    6. Pedido ......... "QUER NAMORAR COMIGO?" sobre o buque
#
#  Tudo e desenhado numa grade de celulas em que cada celula e uma letra de
#  "eu te amo": as formas surgem so da cor de cada letra.
#  Bibliotecas: so a biblioteca padrao (asyncio, math, random, sys) + pygame.
# =============================================================================

import asyncio
import math
import random
import sys
import time

import pygame


# =============================================================================
# TEXTOS (edite a vontade)
# =============================================================================
NOME = "DARLING"
SUBTITULO = "Para você, my Darling"
TITULO_JANELA = "Uma galáxia de amor - para você, my Darling"
# frases que giram em volta da galaxia (Sword Art Online, Your Name, akai ito);
# aparecem 3 por vez, sempre 3 seguidas desta lista
FRASES_ORBITA = ["LINK START!", "KIMI NO NA WA", "AKAI ITO ♥", "MINHA ASUNA", "SUKI DA ♥",
                 "FIO VERMELHO", "PARTY DE DOIS", "MUSUBI", "O FIO NOS UNE"]
# uma cartinha para cada estrela da constelacao: (titulo, mensagem)
ESTRELAS = [
    ("O COMEÇO", "Como o cometa que cruza o céu a cada mil anos, você chegou e mudou o "
                 "meu mundo inteiro."),
    ("AKAI ITO", "Dizem que um fio vermelho invisível liga quem nasceu para se encontrar. "
                 "O meu sempre levou até você."),
    ("LINK START", "Se a vida fosse Aincrad, eu subiria os 100 andares só para te "
                   "encontrar no final."),
    ("SEU NOME", "Mesmo que um dia eu esquecesse tudo, eu escreveria na sua mão: "
                 "eu te amo."),
    ("MUSUBI", "Os fios se entrelaçam, se desfazem e se unem de novo. O tempo pode "
               "girar: eu sempre volto pra você."),
    ("PARTY DE DOIS", "No meu mundo não existe game over: só você e eu, numa party de "
                      "dois, para sempre."),
]
DICA_CONSTELACAO = ("unidas pelo akai ito,", "o fio vermelho do destino")
TITULO_FINAL_RETRATO = ("TE AMO,", "DARLING")
TITULO_FINAL_PAISAGEM = ("TE AMO, DARLING",)

# --- a carta (a mesma do site da carta) ---
MENSAGEM = (
    "Eu te amo muito minha princesa, a melhor coisa que me aconteceu foi ter te "
    "conhecido e principalmente ter voltado a falar contigo esse ano. O que eu "
    "sinto por ti e indescritivel e nao pode ser medido por nada nesse mundo, "
    "sinto que nosso amor vem de outras vidas, e tudo que eu mais quero e passar "
    "todas elas com voce meu bem. Para sempre seu Darling"
)
INSTRUCAO = "Clique na carta ou pressione ESPAÇO para abrir"
INSTRUCAO_TOQUE = "Toque na carta para abrir"
TEXTO_BOTAO = "ACEITAR"
PERGUNTA_RETRATO = ("QUER NAMORAR", "COMIGO?")
PERGUNTA_PAISAGEM = ("QUER NAMORAR COMIGO?",)
LEGENDA_FINAL = ("como Kirito e Asuna,", "como Taki e Mitsuha: só nós dois")


# =============================================================================
# CONFIGURACOES
# =============================================================================
CELULA = 10
FPS = 60
NO_NAVEGADOR = sys.platform == "emscripten"

FRASE = "eu te amo "
LETRAS_FRASE = FRASE.replace(" ", "")
DESLOCAMENTO_LINHA = 1
FONTES_MONO = "consolas,couriernew,dejavusansmono,liberationmono,monospace"
TAMANHO_FONTE_GRADE = 14
HALO_LETRAS = (0.5, 0.28, 0.12)

# tempos (s)
DUR_CHUVA = 10.8
INICIO_ESTRELAS = 3.0          # na galaxia: quando as 6 estrelas aparecem
DUR_ABRIR_CARTAO = 0.35
ESPERA_BOTAO = 2.6             # depois de completar a constelacao
INICIO_COMETA = 8.0            # no buque: quando o cometa traz a carta
DUR_VOO_COMETA = 1.6
DUR_POUSO = 0.7                # o cometa vira envelope
DUR_ABRIR = 1.3                # aba do envelope girando
DUR_SUBIR = 1.5                # bilhete deslizando para fora
DUR_EXPANDIR = 1.7             # bilhete crescendo ate o centro
ATRASO_DIGITACAO = 0.35
ATRASO_BOTAO = 0.6             # depois que a mensagem termina
DUR_BOTAO = 0.7
ESPERA_GUARDAR = 0.3           # a mensagem some antes de o bilhete encolher
DUR_GUARDAR = 1.4              # bilhete encolhendo ate o coracao do buque
INICIO_PERGUNTA = 1.6

# cores
SOMBRA = (8, 3, 12)
ESPACO_TOPO = (8, 8, 30)
ESPACO_BASE = (30, 10, 42)
ROSA = (255, 110, 180)
ROSA_CLARO = (255, 200, 228)
LILAS = (170, 110, 255)
OURO = (246, 206, 120)
OURO_ESCURO = (176, 120, 48)
TEXTO_TINTA = (98, 18, 60)
FIO_VERMELHO = (255, 52, 84)
FIO_VERMELHO_LUZ = (255, 150, 170)

ENV_ABA = (255, 240, 222)
ENV_ABA_LUZ = (255, 255, 250)
ENV_LATERAL = (206, 126, 142)
ENV_FRENTE = (242, 180, 184)
ENV_DOBRA = (164, 74, 102)
ENV_CONTORNO = (118, 26, 60)
ENV_FORRO = (242, 148, 176)
ENV_INTERIOR = (112, 40, 72)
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
BIL_PAPEL = (255, 246, 232)
BIL_MARCA = (236, 212, 206)
BIL_FUNDO_PAPEL = (253, 245, 233)
BIL_RASCUNHO = (214, 118, 150)
BIL_CORACAO = (232, 36, 80)
BOTAO_SOMBRA = (178, 136, 136)

TUL_BRANCO = (255, 255, 255)
TUL_MARFIM = (236, 226, 204)
TUL_PEROLA = (172, 172, 194)
TUL_CINZA = (132, 130, 156)
TUL_CONTORNO = (14, 6, 16)
VERDE_ESMERALDA = (26, 156, 100)
VERDE_FOLHA = (88, 182, 72)
VERDE_FOLHA_ESCURA = (60, 146, 62)
VERDE_ESCURO = (16, 92, 58)
# o laco do buque e o fio vermelho do destino (akai ito)
LACO_ROSA = (222, 30, 66)
LACO_CLARO = (255, 120, 142)
LACO_OURO = (246, 206, 120)
LACO_CONTORNO = (56, 4, 18)

PALETA_CORACOES = [(255, 92, 132), (255, 140, 172), (236, 38, 80),
                   (255, 184, 204), (250, 112, 152), (210, 40, 100)]
COR_CHAVE = (255, 0, 255)

# --- medidas da carta (em celulas), como no site da carta ---
ENV_L, ENV_A = 47, 30
BILHETE_DENTRO_L, BILHETE_DENTRO_A = 37, 24
BORDA_BILHETE = 4
LAYOUT_CARTA = {
    False: {"ENV_CX": 49.5, "ENV_CY": 40.0, "NOTA_FINAL": (8, 3, 83, 66),
            "AREA_MENSAGEM": (150, 100, 690, 438), "BOTAO": (57, 55, 28, 9)},
    True: {"ENV_CX": 29.5, "ENV_CY": 45.0, "NOTA_FINAL": (2, 3, 55, 90),
           "AREA_MENSAGEM": (86, 98, 418, 668), "BOTAO": (24, 78, 28, 9)},
}


def configurar_tela(retrato, extras=0):
    """Paisagem 1000x750 (100x75 celulas) ou retrato 600 x (1000 + extras).
    No retrato a carta fica centralizada na altura a mais."""
    g = globals()
    g["RETRATO"] = retrato
    extras = max(0, min(40, int(extras))) if retrato else 0
    if retrato:
        g["LARGURA"], g["ALTURA"] = 600, 1000 + extras * CELULA
    else:
        g["LARGURA"], g["ALTURA"] = 1000, 750
    g["COLUNAS"] = g["LARGURA"] // CELULA
    g["LINHAS"] = g["ALTURA"] // CELULA
    base, meio = LAYOUT_CARTA[retrato], extras // 2
    g["ENV_CX"], g["ENV_CY"] = base["ENV_CX"], base["ENV_CY"] + meio
    x, y, w, h = base["NOTA_FINAL"]
    g["NOTA_FINAL"] = (x, y + meio, w, h)
    x, y, w, h = base["BOTAO"]
    g["BOTAO"] = (x, y + meio, w, h)
    area = pygame.Rect(base["AREA_MENSAGEM"])
    area.y += meio * CELULA
    g["AREA_MENSAGEM"] = area


configurar_tela(False)


# =============================================================================
# UTILITARIOS
# =============================================================================
def limitar(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def lerp(a, b, t):
    return a + (b - a) * t


def ease_out_cubic(t):
    t = limitar(t)
    return 1.0 - (1.0 - t) ** 3


def misturar(c1, c2, t):
    return (int(c1[0] + (c2[0] - c1[0]) * t),
            int(c1[1] + (c2[1] - c1[1]) * t),
            int(c1[2] + (c2[2] - c1[2]) * t))


def escurecer(c, f):
    return (min(255, max(0, int(c[0] * f))),
            min(255, max(0, int(c[1] * f))),
            min(255, max(0, int(c[2] * f))))


def perimetro(x, y, w, h):
    pts = [(x + i, y) for i in range(w)]
    pts += [(x + w - 1, y + j) for j in range(1, h)]
    pts += [(x + i, y + h - 1) for i in range(w - 2, -1, -1)]
    pts += [(x, y + j) for j in range(h - 2, 0, -1)]
    return pts


def criar_brilho_radial(w, h, cor, expoente=2.0):
    w, h = max(2, int(w)), max(2, int(h))
    surf = pygame.Surface((w, h)).convert()
    mw, mh = w / 2.0, h / 2.0
    for y in range(h):
        for x in range(w):
            dx, dy = (x + 0.5 - mw) / mw, (y + 0.5 - mh) / mh
            f = max(0.0, 1.0 - math.sqrt(dx * dx + dy * dy)) ** expoente
            surf.set_at((x, y), escurecer(cor, f))
    return surf


def quebrar_linhas(texto, fonte, largura_max):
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


def ponto_coracao(t):
    """Curva classica do coracao (x para a direita, y para baixo), ~[-1, 1]."""
    x = 16 * math.sin(t) ** 3 / 17.0
    y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17.0
    return x, y


_cache_fontes = {}


def carregar_fonte(tamanho, negrito=True):
    chave = (tamanho, negrito)
    fonte = _cache_fontes.get(chave)
    if fonte is None:
        if not NO_NAVEGADOR and "--fonte-padrao" not in sys.argv:
            try:
                fonte = pygame.font.SysFont(FONTES_MONO, tamanho, bold=negrito)
            except Exception:
                fonte = None
        if fonte is None:       # a fonte embutida desenha ~1/3 menor que o pedido
            fonte = pygame.font.Font(None, int(round(tamanho * 1.5)))
        _cache_fontes[chave] = fonte
    return fonte


def fonte_para_celula(celula, tamanho_max):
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
    ref = fonte.render("e", True, (255, 255, 255)).get_bounding_rect()
    return (celula - ref.height) // 2 - ref.y


def criar_ladrilho(fonte, ch, celula, desloc_y, aneis):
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
    w, h = ladrilho.get_size()
    surf = pygame.Surface((w, h), pygame.SRCALPHA)
    for y in range(h):
        for x in range(w):
            surf.set_at((x, y), (255, 255, 255, ladrilho.get_at((x, y))[0]))
    return surf


# =============================================================================
# SPRITES EM PIXEL ART (1 caractere = 1 celula)
# =============================================================================
CORACOES_PIXEL = [
    [".X.X.", "XhXXX", "XXXXX", ".XXX.", "..X.."],
    [".XX.XX.", "XhXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    [".XXX.XXX.", "XXhXXXXXX", "XhXXXXXXX", "XXXXXXXXX", ".XXXXXXX.",
     "..XXXXX..", "...XXX...", "....X...."],
]
TULIPA_ABERTA = [
    "I.....W.....I", "II...WWW...II", "III.WWWWW.III", "IIIPWWWWWPIII",
    "IIIPWWWWWPIII", "IIPWWWWWWWPII", "IIPWWWWWWWPII", "IPWWWWWWWWWPI",
    "IPWWWWWWWWWPI", "PPWWWWWWWWWPP", ".PPWWWWWWWPP.", "..GPPWWWPPG..",
    "...GGPPPGG...", ".....GGG.....",
]
TULIPA_BOTAO = [
    "....W....", "...WWI...", "..IWWWP..", "..IWWWP..", ".IIWWWPP.", ".IIWWWPP.",
    "IIIWWWPPP", "IIIWWWPPP", ".IIWWWPP.", ".GIWWWPG.", "..GPWPG..", "...GGG...",
]
PALETA_TULIPA = {"W": TUL_BRANCO, "I": TUL_MARFIM, "P": TUL_PEROLA, "G": TUL_CINZA}
LACO = [
    "RRR.....RRR", "RLLR...RLLR", "RLLLRORLLLR", "RLLROOORLLR",
    "RRR.ROR.RRR", "...RR.RR...", "..RR...RR..", ".RR.....RR.",
]
PALETA_LACO = {"R": LACO_ROSA, "L": LACO_CLARO, "O": LACO_OURO}
FAISCA_GRANDE = [".a.", "aCa", ".a."]
FAISCA_PEQUENA = ["C"]
PALETA_FAISCA = {"C": (255, 255, 236), "a": (255, 222, 150)}
ESTRELA_MAPA = ["....a....", "....b....", "...aba...", "..abcba..", "abbcccbba",
                "..abcba..", "...aba...", "....b....", "....a...."]
PALETA_ESTRELA = {"a": (150, 130, 255), "b": (255, 236, 186), "c": (255, 255, 255)}
PALETA_ESTRELA_OURO = {"a": (196, 130, 52), "b": (250, 210, 120), "c": (255, 250, 220)}

COR_CONTORNO_CORACAO = (34, 3, 14)
_cache_sprites = {}


def _contornar(spr, cheio, alt, larg, cor):
    for l in range(-1, alt + 1):
        for c in range(-1, larg + 1):
            if not cheio(l, c) and (cheio(l - 1, c) or cheio(l + 1, c) or
                                    cheio(l, c - 1) or cheio(l, c + 1)):
                spr.set_at((c + 1, l + 1), cor)


def sprite_coracao(tamanho, cor):
    chave = ("coracao", tamanho, cor)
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
    luz, escura = misturar(cor, (255, 255, 255), 0.55), escurecer(cor, 0.68)
    for l, linha in enumerate(mapa):
        for c, ch in enumerate(linha):
            if ch == ".":
                continue
            px = luz if ch == "h" else (escura if (not cheio(l + 1, c) and l >= alt // 2) else cor)
            spr.set_at((c + 1, l + 1), px)
    _cache_sprites[chave] = spr
    return spr


def sprite_mapa(nome, mapa, paleta, contorno=None):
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


def sprite_escalado(nome, spr, escala):
    """Sprite ampliado/reduzido em pixel art (para o buque 'crescer')."""
    q = max(1, int(round(escala * 20)))
    chave = ("escala", nome, q)
    s = _cache_sprites.get(chave)
    if s is None:
        w, h = spr.get_size()
        s = pygame.transform.scale(spr, (max(1, round(w * q / 20)), max(1, round(h * q / 20))))
        s.set_colorkey(COR_CHAVE)
        _cache_sprites[chave] = s
    return s


def sprite_lua():
    """Lua crescente desenhada por codigo."""
    chave = ("lua",)
    if chave in _cache_sprites:
        return _cache_sprites[chave]
    n = 13
    spr = pygame.Surface((n, n)).convert()
    spr.fill(COR_CHAVE)
    spr.set_colorkey(COR_CHAVE)
    for y in range(n):
        for x in range(n):
            dx, dy = x - 6, y - 6
            fora = (dx * dx + dy * dy) <= 36
            dentro = ((x - 9.2) ** 2 + (y - 4.8) ** 2) <= 30
            if fora and not dentro:
                borda = ((x - 9.2) ** 2 + (y - 4.8) ** 2) <= 42
                spr.set_at((x, y), (228, 204, 160) if borda else (255, 244, 212))
    _cache_sprites[chave] = spr
    return spr


def sprite_planeta():
    """Planetinha cor-de-rosa com anel dourado."""
    chave = ("planeta",)
    if chave in _cache_sprites:
        return _cache_sprites[chave]
    w, h = 19, 11
    spr = pygame.Surface((w, h)).convert()
    spr.fill(COR_CHAVE)
    spr.set_colorkey(COR_CHAVE)
    cx, cy, r = 9, 5, 4.2

    def anel(frente):
        for x in range(w):
            for y in range(h):
                v = ((x - cx) / 9.2) ** 2 + ((y - cy) / 2.2) ** 2
                if 0.62 <= v <= 1.0 and ((y >= cy) == frente):
                    spr.set_at((x, y), (246, 206, 120) if v < 0.85 else (176, 120, 48))

    anel(False)
    for y in range(h):
        for x in range(w):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                k = (y - (cy - r)) / (2 * r)
                spr.set_at((x, y), misturar((255, 196, 214), (186, 84, 150), k))
    anel(True)
    _cache_sprites[chave] = spr
    return spr


def desenhar_coracao_implicito(tinta, cx, cy, raio, cor_corpo, cor_borda, cor_brilho):
    if raio < 0.8:
        return
    cyi = int(round(cy))
    alcance = int(raio * 1.4) + 1
    dentro = set()
    for dy in range(-alcance, alcance + 1):
        for dx in range(-alcance, alcance + 1):
            u, v = dx / raio, -dy / raio + 0.12
            a = u * u + v * v - 1.0
            if a * a * a - u * u * v * v * v <= 0.0:
                dentro.add((dx, dy))
    for dx, dy in dentro:
        borda = ((dx + 1, dy) not in dentro or (dx - 1, dy) not in dentro or
                 (dx, dy + 1) not in dentro or (dx, dy - 1) not in dentro)
        u, v = dx / raio, -dy / raio + 0.12
        cor = cor_borda if borda else (cor_brilho if (u + 0.48) ** 2 + (v - 0.5) ** 2 < 0.07
                                       else cor_corpo)
        tinta.set_at((int(cx) + dx, cyi + dy), cor)


# =============================================================================
# FONTE EM PIXEL ART (maiusculas com acento; cada "pixel" = letra de "eu te amo")
# =============================================================================
_CORPOS = {
    "A": ".###. #...# #...# ##### #...# #...# #...#",
    "B": "####. #...# #...# ####. #...# #...# ####.",
    "C": ".###. #...# #.... #.... #.... #...# .###.",
    "D": "####. #...# #...# #...# #...# #...# ####.",
    "E": "##### #.... #.... ####. #.... #.... #####",
    "F": "##### #.... #.... ####. #.... #.... #....",
    "G": ".###. #...# #.... #.### #...# #...# .####",
    "H": "#...# #...# #...# ##### #...# #...# #...#",
    "I": "### .#. .#. .#. .#. .#. ###",
    "J": "..### ...#. ...#. ...#. #..#. #..#. .##..",
    "K": "#...# #..#. #.#.. ##... #.#.. #..#. #...#",
    "L": "#.... #.... #.... #.... #.... #.... #####",
    "M": "#...# ##.## #.#.# #.#.# #...# #...# #...#",
    "N": "#...# ##..# #.#.# #..## #...# #...# #...#",
    "O": ".###. #...# #...# #...# #...# #...# .###.",
    "P": "####. #...# #...# ####. #.... #.... #....",
    "Q": ".###. #...# #...# #...# #.#.# #..#. .##.#",
    "R": "####. #...# #...# ####. #.#.. #..#. #...#",
    "S": ".#### #.... #.... .###. ....# ....# ####.",
    "T": "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
    "U": "#...# #...# #...# #...# #...# #...# .###.",
    "V": "#...# #...# #...# #...# #...# .#.#. ..#..",
    "W": "#...# #...# #...# #.#.# #.#.# ##.## #...#",
    "X": "#...# #...# .#.#. ..#.. .#.#. #...# #...#",
    "Y": "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..",
    "Z": "##### ....# ...#. ..#.. .#... #.... #####",
    "1": ".#. ##. .#. .#. .#. .#. ###",
    "2": ".###. #...# ....# ...#. ..#.. .#... #####",
    "3": "####. ....# ....# .###. ....# ....# ####.",
    ",": ".. .. .. .. .. .# #.",
    ".": ". . . . . . #",
    "!": "# # # # # . #",
    "?": ".###. #...# ....# ...#. ..#.. ..... ..#..",
    " ": "... ... ... ... ... ... ...",
    "♥": ".##.##. ####### ####### .#####. ..###.. ...#... .......",
}
ALTURA_FONTE = 10          # 2 linhas de acento + 7 de corpo + 1 de cedilha


def _montar_fonte():
    fonte = {}
    for ch, corpo in _CORPOS.items():
        linhas = corpo.split()
        w = len(linhas[0])
        fonte[ch] = ["." * w, "." * w] + linhas + ["." * w]
    agudo, circ, til = ("...#.", "..#.."), ("..#..", ".#.#."), (".##.#", "#.##.")
    for novo, base, acento in (("Á", "A", agudo), ("Ã", "A", til), ("É", "E", agudo),
                               ("Ê", "E", circ), ("Ó", "O", agudo), ("Õ", "O", til),
                               ("Ú", "U", agudo), ("Â", "A", circ), ("Ô", "O", circ)):
        fonte[novo] = list(acento) + fonte[base][2:]
    fonte["Í"] = ["..#", ".#."] + fonte["I"][2:]
    fonte["Ç"] = fonte["C"][:9] + ["..##."]
    return fonte


FONTE_PIXEL = _montar_fonte()


def largura_texto_pixel(texto):
    return sum(len(FONTE_PIXEL.get(ch, FONTE_PIXEL[" "])[0]) for ch in texto) + max(0, len(texto) - 1)


class TextoDePixels:
    """Texto em pixel art: cada pixel e uma letra de "eu te amo" (com halo e aura
    de neon). Cada letra vira um sprite, para surgir e ondular separadamente."""

    HALO = (0.66, 0.46, 0.3, 0.16)

    def __init__(self, linhas, pixel, cor_topo, cor_base, cor_aura, centro_x, y_topo,
                 entrelinha=6, tamanho_max=None):
        fonte = fonte_para_celula(pixel, tamanho_max or max(6, pixel + 4))
        dy = desloc_vertical(fonte, pixel)
        aneis = self.HALO[:max(1, pixel // 2 - 1)]
        ladrilhos = {ch: ladrilho_com_alfa(criar_ladrilho(fonte, ch, pixel, dy, aneis))
                     for ch in set(LETRAS_FRASE)}
        alt_px = ALTURA_FONTE * pixel
        gradiente = pygame.Surface((1, alt_px), pygame.SRCALPHA)
        for y in range(alt_px):
            gradiente.set_at((0, y), misturar(cor_topo, cor_base, y / (alt_px - 1)) + (255,))
        self.letras = []
        self.altura_total = len(linhas) * alt_px + (len(linhas) - 1) * entrelinha
        contador = 0
        y = y_topo
        for linha in linhas:
            total = largura_texto_pixel(linha)
            x = centro_x - total * pixel // 2
            for ch in linha:
                mapa = FONTE_PIXEL.get(ch, FONTE_PIXEL[" "])
                larg = len(mapa[0])
                if ch != " ":
                    branca = pygame.Surface((larg * pixel, alt_px), pygame.SRCALPHA)
                    for l, fileira in enumerate(mapa):
                        for c, v in enumerate(fileira):
                            if v == "#":
                                letra = LETRAS_FRASE[contador % len(LETRAS_FRASE)]
                                contador += 1
                                branca.blit(ladrilhos[letra], (c * pixel, l * pixel))
                    colorida = branca.copy()
                    colorida.blit(pygame.transform.scale(gradiente, (larg * pixel, alt_px)),
                                  (0, 0), special_flags=pygame.BLEND_RGBA_MULT)
                    w, h = branca.get_size()
                    silhueta = branca.copy()
                    silhueta.fill((255, 255, 255, 0), special_flags=pygame.BLEND_RGBA_MAX)
                    pequena = pygame.transform.smoothscale(silhueta, (max(1, w // 5), max(1, h // 5)))
                    aura = pygame.transform.smoothscale(pequena, (int(w * 1.3), int(h * 1.25)))
                    aura.fill(cor_aura + (255,), special_flags=pygame.BLEND_RGBA_MULT)
                    self.letras.append({"cor": colorida, "branca": branca, "aura": aura,
                                        "centro": (x + larg * pixel / 2.0, y + alt_px / 2.0)})
                x += (larg + 1) * pixel
            y += alt_px + entrelinha

    def desenhar(self, tela, t_local, t, alfa=1.0, onda=0.0, escala=1.0, brilho=0.0,
                 atraso=0.07, duracao=0.55, aura=150):
        n = len(self.letras)
        varredura = ((t * 0.45) % 2.0) * (n + 8) - 4
        for i, letra in enumerate(self.letras):
            ti = t_local - i * atraso
            if ti <= 0:
                continue
            a = ease_out_cubic(ti / duracao)
            esc = lerp(1.9, 1.0, a) * escala
            dy = math.sin(t * 3.0 - i * 0.55) * onda * limitar(ti / duracao)
            luz = (1.0 - a) * 0.9 + brilho + 0.45 * max(0.0, 1.0 - abs(i - varredura) / 2.5)
            cor, branca, au = letra["cor"], letra["branca"], letra["aura"]
            if abs(esc - 1.0) > 0.01:
                w, h = cor.get_size()
                tam = (max(1, int(w * esc)), max(1, int(h * esc)))
                cor = pygame.transform.smoothscale(cor, tam)
                branca = pygame.transform.smoothscale(branca, tam) if luz > 0.02 else branca
                aw, ah = au.get_size()
                au = pygame.transform.smoothscale(au, (max(1, int(aw * esc)), max(1, int(ah * esc))))
            cx, cy = letra["centro"]
            centro = (int(cx), int(cy + dy))
            au.set_alpha(int(aura * limitar(a * alfa)))
            tela.blit(au, au.get_rect(center=centro))
            r = cor.get_rect(center=centro)
            cor.set_alpha(int(255 * limitar(a * alfa)))
            tela.blit(cor, r)
            if luz > 0.02:
                branca.set_alpha(int(255 * limitar(luz) * limitar(a * alfa)))
                tela.blit(branca, r)


# Espadinhas (ponta para cima), mesma altura, 7 x 23 pixels.
# Kirito: Elucidator, a espada de uma mao toda preta: lamina reta e fina com
# um fio de brilho azulado, guarda reta preta e cabo preto.
ESPADA_KIRITO = (["...e...", "...k..."] + ["...ke.."] * 12 +
                 ["..kke..", ".gGGGg.", "ggggggg", "..ghg..", "...h...", "...H...",
                  "...h...", "..gGg..", "...g..."])
PALETA_KIRITO = {"k": (6, 6, 10), "e": (58, 62, 86), "g": (20, 20, 28),
                 "G": (72, 74, 96), "h": (14, 12, 18), "H": (48, 44, 58)}
# Asuna: Lambent Light, o florete de lamina prateada e guarda dourada.
ESPADA_ASUNA = (["...w...", "...w..."] + ["...s..."] * 12 +
                ["..sws..", "yyywyyy", "y..p..y", "y..p..y", ".y.p.y.", "..ypy..",
                 "...p...", "..yyy..", "...y..."])
PALETA_ASUNA = {"w": (255, 255, 255), "s": (206, 218, 242), "y": (246, 204, 110),
                "p": (242, 234, 218)}


def sprite_de_letras(mapa, paleta, p, contorno=(14, 4, 16, 255), letra=0.3, fundo=0.62):
    """Pixel art pequena em que cada pixel e um ladrilho com uma letra de
    "eu te amo" (como a fonte de pixels), com contorno de 1 px.
    letra: quanto a letra clareia em relacao a cor do pixel (0 = mesma cor);
    fundo: quanto o fundo do ladrilho escurece (1 = mesma cor)."""
    fonte = fonte_para_celula(p, p + 3)
    dy = desloc_vertical(fonte, p)
    ladrilhos = {ch: ladrilho_com_alfa(criar_ladrilho(fonte, ch, p, dy, (0.5,)))
                 for ch in set(LETRAS_FRASE)}
    alt, larg = len(mapa), max(len(linha) for linha in mapa)
    surf = pygame.Surface((larg * p + 2, alt * p + 2), pygame.SRCALPHA)
    for l, linha in enumerate(mapa):
        for c, ch in enumerate(linha):
            if ch != ".":
                surf.fill(contorno, (c * p, l * p, p + 2, p + 2))
    i = 0
    for l, linha in enumerate(mapa):
        for c, ch in enumerate(linha):
            if ch == ".":
                continue
            cor = paleta[ch]
            surf.fill(escurecer(cor, fundo) + (255,), (c * p + 1, l * p + 1, p, p))
            ladrilho = ladrilhos[LETRAS_FRASE[i % len(LETRAS_FRASE)]].copy()
            i += 1
            ladrilho.fill(misturar(cor, (255, 255, 255), letra) + (255,), special_flags=pygame.BLEND_RGBA_MULT)
            surf.blit(ladrilho, (c * p + 1, l * p + 1))
    return surf


def superficie_texto(texto, pixel, cor_topo, cor_base, cor_aura):
    """Uma frase inteira ja pronta sobre fundo preto: e somada a tela (BLEND_ADD),
    entao o preto nao aparece e o texto brilha como luz."""
    w = largura_texto_pixel(texto) * pixel + pixel * 8
    h = ALTURA_FONTE * pixel + pixel * 4
    surf = pygame.Surface((w, h)).convert()
    surf.fill((0, 0, 0))
    txt = TextoDePixels([texto], pixel, cor_topo, cor_base, cor_aura, w // 2, pixel * 2)
    txt.desenhar(surf, 99.0, 0.0, brilho=0.0, atraso=0.0, aura=170)
    return surf


# =============================================================================
# GRADE TIPOGRAFICA ("eu te amo" em toda a tela)
# =============================================================================
class GradeTipografica:
    def __init__(self):
        self.fonte = fonte_para_celula(CELULA, TAMANHO_FONTE_GRADE)
        self.tinta = pygame.Surface((COLUNAS, LINHAS)).convert()
        self.papel = pygame.Surface((COLUNAS, LINHAS)).convert()
        self._tinta_grande = None
        self._papel_grande = pygame.Surface((LARGURA, ALTURA)).convert()
        self.mascara, self.mascara_inversa = self._criar_mascaras()
        self.usa_papel = False
        self.area_papel = None
        self._direto = None

    @staticmethod
    def caractere(coluna, linha):
        return FRASE[(coluna + linha * DESLOCAMENTO_LINHA) % len(FRASE)]

    def _criar_mascaras(self):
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
        if not self.usa_papel or self.area_papel is None:
            return
        area = pygame.Rect(self.area_papel).clip(pygame.Rect(0, 0, COLUNAS, LINHAS))
        if area.width <= 0 or area.height <= 0:
            return
        r = pygame.Rect(area.x * CELULA, area.y * CELULA, area.width * CELULA, area.height * CELULA)
        destino = self._papel_grande.subsurface(r)
        pygame.transform.scale(self.papel.subsurface(area), r.size, destino)
        destino.blit(self.mascara_inversa, (0, 0), r, special_flags=pygame.BLEND_RGB_MULT)
        tela.blit(destino, r.topleft, special_flags=pygame.BLEND_RGB_ADD)


# =============================================================================
# CEU: fundo do espaco (em ciclo de 10 s guardado em cache, como na carta)
# =============================================================================
class Ceu:
    PERIODO = 10.0
    QUADROS = 200
    W = 2.0 * math.pi / PERIODO

    def __init__(self):
        self.camada = pygame.Surface((COLUNAS, LINHAS)).convert()
        self.render = pygame.Surface((COLUNAS, LINHAS)).convert()
        self.vinheta = self._criar_vinheta()
        self.nebulosas = pygame.Surface((COLUNAS, LINHAS)).convert()
        self.nebulosas.fill((0, 0, 0))
        for fx, fy, fr, cor in ((0.22, 0.28, 0.55, (46, 10, 40)), (0.8, 0.62, 0.6, (30, 12, 54)),
                                (0.55, 0.12, 0.4, (14, 18, 50)), (0.3, 0.85, 0.45, (40, 8, 36))):
            r = int(max(COLUNAS, LINHAS) * fr)
            brilho = criar_brilho_radial(r * 1.3, r, cor, 1.4)
            self.nebulosas.blit(brilho, brilho.get_rect(center=(int(COLUNAS * fx), int(LINHAS * fy))),
                                special_flags=pygame.BLEND_RGB_ADD)
        cores = [(255, 255, 255), (220, 230, 255), (255, 210, 235), (255, 236, 200)]
        self.estrelas = [(random.randrange(COLUNAS), random.randrange(LINHAS),
                          random.uniform(0, 2 * math.pi), random.choice((1, 2, 3)),
                          random.choice(cores), random.uniform(0.5, 1.0))
                         for _ in range(int(COLUNAS * LINHAS / 34))]
        self._quadros = {}

    @staticmethod
    def _criar_vinheta():
        surf = pygame.Surface((COLUNAS, LINHAS)).convert()
        for y in range(LINHAS):
            for x in range(COLUNAS):
                dx = (x + 0.5 - COLUNAS / 2) / (COLUNAS / 2)
                dy = (y + 0.5 - LINHAS / 2) / (LINHAS / 2)
                d = math.sqrt(dx * dx + dy * dy) / math.sqrt(2)
                v = int(255 * limitar(1.0 - 0.5 * d ** 1.8, 0.35, 1.0))
                surf.set_at((x, y), (v, v, v))
        return surf

    def _renderizar(self, alvo, t):
        w = self.W
        for l in range(LINHAS):
            base = misturar(ESPACO_TOPO, ESPACO_BASE, l / (LINHAS - 1))
            onda = 0.5 + 0.5 * math.sin(l * 0.16 - t * w)
            pygame.draw.line(alvo, (base[0] + int(8 * onda), base[1] + int(6 * onda),
                                    base[2] + int(14 * onda)), (0, l), (COLUNAS - 1, l))
        camada = self.camada
        camada.fill((0, 0, 0))
        for k in range(COLUNAS + LINHAS):
            v = 0.5 + 0.5 * math.sin(k * 0.21 - t * 3 * w)
            pygame.draw.line(camada, (int(10 * v), int(8 * v), int(24 * v)),
                             (k, 0), (k - LINHAS + 1, LINHAS - 1))
        alvo.blit(camada, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
        alvo.blit(self.nebulosas, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
        alvo.blit(self.vinheta, (0, 0), special_flags=pygame.BLEND_RGB_MULT)
        for x, y, fase, voltas, cor, forca in self.estrelas:
            i = 0.5 + 0.5 * math.sin(fase + t * voltas * w)
            alvo.set_at((x, y), misturar(alvo.get_at((x, y)), cor, forca * i ** 1.6))

    def desenhar(self, tinta, t):
        indice = int((t % self.PERIODO) / self.PERIODO * self.QUADROS) % self.QUADROS
        quadro = self._quadros.get(indice)
        if quadro is None:
            self._renderizar(self.render, indice * self.PERIODO / self.QUADROS)
            quadro = self.render.copy()
            self._quadros[indice] = quadro
        tinta.blit(quadro, (0, 0))


class Cadentes:
    """Estrelas cadentes de vez em quando."""

    def __init__(self):
        self.lista = []
        self.espera = random.uniform(1.0, 3.0)

    def atualizar(self, dt, ativas):
        self.espera -= dt
        if ativas and self.espera <= 0:
            self.espera = random.uniform(2.5, 5.5)
            x = random.uniform(COLUNAS * 0.1, COLUNAS * 0.9)
            y = random.uniform(-2, LINHAS * 0.35)
            ang = random.uniform(0.35, 0.65) * (1 if random.random() < 0.5 else -1)
            vel = random.uniform(45, 70)
            self.lista.append([x, y, math.sin(ang) * vel, math.cos(ang) * vel, 0.0,
                               random.uniform(0.6, 1.0)])
        for s in self.lista:
            s[0] += s[2] * dt
            s[1] += s[3] * dt
            s[4] += dt
        self.lista = [s for s in self.lista if s[4] < s[5]]

    def desenhar(self, tinta):
        for x, y, vx, vy, vida, vmax in self.lista:
            f = math.sin(math.pi * vida / vmax)
            v = math.hypot(vx, vy)
            ux, uy = vx / v, vy / v
            for k, (cor, comp) in enumerate((((255, 255, 240), 1), ((255, 200, 235), 5),
                                             ((150, 110, 230), 10))):
                a = (x - ux * (comp - 1 if k else 0), y - uy * (comp - 1 if k else 0))
                b = (x - ux * comp, y - uy * comp)
                pygame.draw.line(tinta, escurecer(cor, f), (int(a[0]), int(a[1])),
                                 (int(b[0]), int(b[1])))


def desenhar_lua_e_planeta(tinta, t, alfa=1.0):
    if alfa <= 0.02:
        return
    lua = sprite_lua()
    lua.set_alpha(int(255 * alfa))
    tinta.blit(lua, (int(COLUNAS * 0.05),
                     int(LINHAS * 0.06) + int(math.sin(t * 0.6) * 0.6)))
    planeta = sprite_planeta()
    planeta.set_alpha(int(255 * alfa))
    px = int(COLUNAS * (0.86 if RETRATO else 0.885)) - planeta.get_width() // 2
    py = int(LINHAS * (0.10 if RETRATO else 0.14)) + int(math.sin(t * 0.8 + 1) * 0.8)
    tinta.blit(planeta, (px, py))


# =============================================================================
# ATO 2: CHUVA DE LETRAS + PALAVRAS ACESAS NA GRADE
# =============================================================================
class Chuva:
    def __init__(self):
        self.gotas = [[random.uniform(-LINHAS, 0), random.uniform(14, 30), random.randint(6, 16)]
                      for _ in range(COLUNAS)]

    def atualizar(self, dt, renovar=True):
        for g in self.gotas:
            g[0] += g[1] * dt
            if g[0] - g[2] > LINHAS and renovar:
                g[0] = random.uniform(-14, 0)
                g[1] = random.uniform(14, 30)
                g[2] = random.randint(6, 16)

    def desenhar(self, tinta, alfa=1.0):
        if alfa <= 0.02:
            return
        cab, meio, cauda = (escurecer((255, 232, 246), alfa), escurecer((255, 92, 170), alfa),
                            escurecer((120, 40, 150), alfa))
        for c, (y, _, comp) in enumerate(self.gotas):
            cabeca = int(y)
            if cabeca - comp > LINHAS or cabeca < 0:
                continue
            metade = cabeca - comp // 2
            pygame.draw.line(tinta, cauda, (c, metade - 1), (c, cabeca - comp))
            pygame.draw.line(tinta, meio, (c, cabeca - 1), (c, metade))
            tinta.set_at((c, cabeca), cab)


def celulas_da_palavra(linhas, kx, ky, cx, cy, entrelinha=3):
    """Celulas da grade que formam o texto na fonte de pixels: cada pixel da
    fonte vira um bloco de kx x ky celulas (ky > kx = letras altas, para
    caber no celular em pe). Aceita varias linhas, centralizadas."""
    if isinstance(linhas, str):
        linhas = [linhas]
    alt_linha = ALTURA_FONTE * ky
    altura = len(linhas) * alt_linha + (len(linhas) - 1) * entrelinha
    y0 = int(cy - altura / 2)
    cel = set()
    for texto in linhas:
        x = int(cx - largura_texto_pixel(texto) * kx / 2)
        for ch in texto:
            mapa = FONTE_PIXEL.get(ch, FONTE_PIXEL[" "])
            for l, fileira in enumerate(mapa):
                for c, v in enumerate(fileira):
                    if v == "#":
                        for i in range(kx):
                            for j in range(ky):
                                cel.add((x + c * kx + i, y0 + l * ky + j))
            x += (len(mapa[0]) + 1) * kx
        y0 += alt_linha + entrelinha
    perto, longe = set(), set()               # duas faixas de sombra em volta
    for (x, y) in cel:
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                p = (x + dx, y + dy)
                if p not in cel:
                    (perto if max(abs(dx), abs(dy)) == 1 else longe).add(p)
    longe -= perto

    def na_grade(conjunto):
        return [(x, y) for (x, y) in conjunto if 0 <= x < COLUNAS and 0 <= y < LINHAS]
    return na_grade(cel), na_grade(perto), na_grade(longe)


CORES_PALAVRA = ((255, 130, 200), (255, 246, 252))
CORES_LINK_START = ((110, 214, 255), (240, 252, 255))     # a luz azul do "Link Start"


class PalavraAcesa:
    """Acende celulas da grade formando a palavra (com sombra para ler bem) e
    um brilho que corre por ela. Cada fase do brilho e desenhada uma vez so e
    guardada: depois cada quadro e um unico blit (leve no celular)."""

    FASES = 16
    VEL = 5.0                          # mesma onda de antes: sin(t * 5 - (x + y) * 0.3)

    def __init__(self, palavra, cores=CORES_PALAVRA):
        self.cel, self.perto, self.longe = palavra
        self.cores = cores
        self._fases = {}

    def _quadro(self, k):
        surf = self._fases.get(k)
        if surf is None:
            surf = pygame.Surface((COLUNAS, LINHAS)).convert()
            surf.fill(COR_CHAVE)
            surf.set_colorkey(COR_CHAVE)
            for p in self.longe:
                surf.set_at(p, (34, 8, 40))
            for p in self.perto:
                surf.set_at(p, (12, 2, 16))
            fase = 2 * math.pi * k / self.FASES
            c0, c1 = self.cores
            for (x, y) in self.cel:
                surf.set_at((x, y), misturar(c0, c1, 0.5 + 0.5 * math.sin(fase - (x + y) * 0.3)))
            self._fases[k] = surf
        return surf

    def desenhar(self, tinta, t, alfa):
        if alfa <= 0.02:
            return
        k = int(t * self.VEL / (2 * math.pi) * self.FASES) % self.FASES
        surf = self._quadro(k)
        surf.set_alpha(int(255 * limitar(alfa)))
        tinta.blit(surf, (0, 0))


# =============================================================================
# ATO 3: GALAXIA, CORACAO DE ESTRELAS, FRASES EM ORBITA, CONSTELACAO
# =============================================================================
def layout_ceu():
    """Posicoes do ato 3: a constelacao (um coracao de 6 estrelas) e a galaxia
    dentro dela. Tudo em celulas e relativo ao tamanho da grade."""
    cx = COLUNAS / 2.0
    if RETRATO:
        topo, base = 26.0, LINHAS - 18.0
        sx = COLUNAS * 0.44
        raio = COLUNAS * 0.46
    else:
        topo, base = 12.0, LINHAS - 18.0
        sx = None
        raio = COLUNAS * 0.36
    sy = (base - topo) / 1.7
    if sx is None:
        sx = min(COLUNAS * 0.46, sy * 1.2)
    sy = min(sy, sx * 1.45)
    folga = (base - topo) - 1.7 * sy
    cy_const = topo + folga / 2.0 + 0.7 * sy
    return {"cx": cx, "cy_const": cy_const, "sx": sx, "sy": sy,
            "cy_gal": cy_const + 0.2 * sy, "raio": raio}


class Galaxia:
    """Galaxia espiral de 2 bracos com rotacao diferencial (o centro gira mais
    rapido) e um coracao de estrelas pulsando no nucleo."""

    INCLINACAO = 0.36
    PISCA = (1.0, 0.84, 0.68, 0.84)          # niveis do cintilar das estrelas

    def __init__(self, lay):
        self.cx, self.cy, self.raio = lay["cx"], lay["cy_gal"], lay["raio"]
        n = min(1000, int(self.raio * self.raio * 0.95))
        self.particulas, self.cores = [], []
        for i in range(n):
            braco = i % 2
            d = random.random() ** 0.75
            ang = braco * math.pi + d * 5.0 + random.gauss(0, 0.06 + 0.22 * (1 - d))
            if d < 0.22:
                cor = misturar((255, 246, 226), (255, 200, 226), d / 0.22)
            elif d < 0.62:
                cor = misturar((255, 156, 214), (226, 120, 255), (d - 0.22) / 0.4)
            else:
                cor = misturar((190, 130, 255), (120, 150, 255), (d - 0.62) / 0.38)
            self.cores.append(cor)
            self.particulas.append((d * self.raio, ang, 0.42 / (0.28 + d),
                                    random.uniform(0, COLUNAS), random.uniform(0, LINHAS),
                                    random.uniform(0, 4.0)))
        self._niveis = {}
        # brilho difuso do disco + nucleo mais claro: da forma a galaxia na grade
        self.nucleo = criar_brilho_radial(self.raio * 2.1, self.raio * 2.1 * self.INCLINACAO * 1.15,
                                          (58, 30, 84), 1.1)
        miolo = criar_brilho_radial(self.raio * 0.8, self.raio * 0.38, (150, 100, 150), 1.5)
        self.nucleo.blit(miolo, miolo.get_rect(center=self.nucleo.get_rect().center),
                         special_flags=pygame.BLEND_RGB_ADD)
        # coracao de estrelas (o "nucleo" da galaxia)
        rr = max(3.5, self.raio * 0.17)
        self.raio_coracao = rr
        alcance = int(rr * 1.4) + 1
        dentro = set()
        for dy in range(-alcance, alcance + 1):
            for dx in range(-alcance, alcance + 1):
                u, v = dx / rr, -dy / rr + 0.12
                a = u * u + v * v - 1.0
                if a * a * a - u * u * v * v * v <= 0.0:
                    dentro.add((dx, dy))
        vizinhos = ((1, 0), (-1, 0), (0, 1), (0, -1))
        self.coracao = []
        for dx, dy in dentro:
            borda = any((dx + ex, dy + ey) not in dentro for ex, ey in vizinhos)
            self.coracao.append((dx, dy, random.uniform(0, 6.3), borda))
        # contorno escuro: separa o coracao do brilho do nucleo
        self.contorno_coracao = sorted({(dx + ex, dy + ey) for dx, dy in dentro for ex, ey in vizinhos
                                        if (dx + ex, dy + ey) not in dentro})

    def _paleta(self, brilho):
        """Cores ja escurecidas por nivel de brilho (evita contas a cada quadro)."""
        q = int(round(limitar(brilho) * 10))
        tabela = self._niveis.get(q)
        if tabela is None:
            b = q / 10.0
            tabela = [tuple(escurecer(c, b * f) for f in self.PISCA) for c in self.cores]
            self._niveis[q] = tabela
        return tabela

    def centro_coracao(self, t):
        return self.cx, self.cy - self.raio_coracao * 0.1 + math.sin(t * 1.4) * 0.5

    def desenhar(self, tinta, t, forma=1.0, escala=1.0, brilho=1.0, coracao=1.0, cy=None):
        cx, cy = self.cx, (self.cy if cy is None else cy)
        k = int(255 * limitar(brilho * forma))
        if k > 4:
            n = self.nucleo
            if abs(escala - 1.0) > 0.02:
                w, h = n.get_size()
                n = pygame.transform.smoothscale(n, (max(2, int(w * escala)), max(2, int(h * escala))))
            if k < 250:
                n = n.copy() if n is self.nucleo else n
                n.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            tinta.blit(n, n.get_rect(center=(int(cx), int(cy))), special_flags=pygame.BLEND_RGB_ADD)
        paleta = self._paleta(brilho)
        inc = self.INCLINACAO
        cos, sin = math.cos, math.sin
        poe = tinta.set_at
        if forma >= 0.999:
            for (r, a0, w, ox, oy, fase), cores in zip(self.particulas, paleta):
                a = a0 + w * t
                r *= escala
                poe((int(cx + r * cos(a)), int(cy + r * sin(a) * inc)), cores[int(fase + t * 3.0) & 3])
        else:
            for (r, a0, w, ox, oy, fase), cores in zip(self.particulas, paleta):
                a = a0 + w * t
                x = lerp(ox, cx + r * escala * cos(a), forma)
                y = lerp(oy, cy + r * escala * sin(a) * inc, forma)
                poe((int(x), int(y)), cores[int(fase + t * 3.0) & 3])
        if coracao > 0.02:
            hx, hy = self.centro_coracao(t)
            hy += cy - self.cy
            pulso = 1.0 + 0.07 * math.sin(t * 3.2)
            k = coracao * brilho
            for dx, dy in self.contorno_coracao:
                p = (int(round(hx + dx * pulso)), int(round(hy + dy * pulso)))
                poe(p, misturar(tinta.get_at(p)[:3], (20, 2, 14), k))
            batida = 0.5 + 0.5 * math.sin(t * 3.2)
            for dx, dy, fase, borda in self.coracao:
                if borda:
                    cor = misturar((255, 150, 196), (255, 240, 248), 0.5 + 0.5 * math.sin(fase + t * 4.0))
                else:
                    cor = misturar((226, 30, 96), (255, 110, 170), 0.35 * batida + 0.3 * math.sin(fase) + 0.3)
                poe((int(round(hx + dx * pulso)), int(round(hy + dy * pulso))), escurecer(cor, k))


class Orbita:
    """Frases em pixel art girando em volta da galaxia, com profundidade.
    Tres "vagas" na orbita; ao passar atras da galaxia (invisivel) cada vaga
    troca de frase, entao as 5 frases se revezam sem amontoar a tela."""

    VAGAS = 3
    NIVEIS = 16
    VELOCIDADE = 0.32

    def __init__(self, lay):
        pixel = 4 if RETRATO else 5
        self.superficies = [superficie_texto(f, pixel, (255, 248, 252), (255, 140, 200), (255, 60, 150))
                            for f in FRASES_ORBITA]
        larg_max = max(s.get_width() for s in self.superficies)
        self.cx, self.cy = lay["cx"] * CELULA, lay["cy_gal"] * CELULA
        self.rx = min(lay["raio"] * 1.12 * CELULA, LARGURA / 2.0 - larg_max * 0.36)
        self.ry = self.rx * (0.62 if RETRATO else 0.42)
        self._cache = {}

    def _imagem(self, i, nivel):
        chave = (i, nivel)
        img = self._cache.get(chave)
        if img is None:
            f = nivel / (self.NIVEIS - 1.0)
            esc = lerp(0.55, 1.0, f)
            s = self.superficies[i]
            w, h = s.get_size()
            img = pygame.transform.smoothscale(s, (max(1, int(w * esc)), max(1, int(h * esc))))
            k = int(255 * limitar((f - 0.08) / 0.92) ** 1.3)
            img.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            self._cache[chave] = img
        return img

    def desenhar(self, tela, t, alfa):
        if alfa <= 0.02:
            return
        n = len(self.superficies)
        k = int(255 * limitar(alfa))
        for v in range(self.VAGAS):
            fase = t * self.VELOCIDADE + 2 * math.pi * v / self.VAGAS + 1.3
            volta = int((fase + math.pi / 2) // (2 * math.pi))   # troca atras da galaxia
            # as vagas passam atras na ordem 2, 1, 0: numerando as passagens assim,
            # as 3 frases na tela sao sempre 3 seguidas da lista (nunca repetidas)
            i = (volta * self.VAGAS + self.VAGAS - 1 - v) % n
            z = math.sin(fase)
            img = self._imagem(i, int(round((z + 1) / 2 * (self.NIVEIS - 1))))
            if k < 250:
                img = img.copy()
                img.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            centro = (int(self.cx + math.cos(fase) * self.rx), int(self.cy + z * self.ry))
            tela.blit(img, img.get_rect(center=centro), special_flags=pygame.BLEND_RGB_ADD)


class Constelacao:
    """6 estrelas sobre a curva do coracao; cada uma abre uma cartinha.
    As achadas viram ouro e se ligam por linhas: a Constelacao Julia."""

    T = [0.0, 0.95, 2.05, math.pi, -2.05, -0.95]

    def __init__(self, lay):
        self.pontos = []
        for t in self.T:
            x, y = ponto_coracao(t)
            self.pontos.append((lay["cx"] + x * lay["sx"], lay["cy_const"] + y * lay["sy"]))
        self.achadas = [False] * len(self.pontos)
        self.t_completa = None

    def completa(self):
        return all(self.achadas)

    def rect_px(self, i):
        x, y = self.pontos[i]
        return pygame.Rect(int((x - 5) * CELULA), int((y - 5) * CELULA), 10 * CELULA, 10 * CELULA)

    def desenhar(self, tinta, t, alfa, alfa_linhas=None):
        if alfa <= 0.02:
            return
        n = len(self.pontos)
        al = alfa if alfa_linhas is None else alfa_linhas
        if al > 0.02:            # as estrelas sao ligadas pelo fio vermelho do destino
            brilho = 0.85 + 0.15 * math.sin(t * 2.0) if self.t_completa is not None else 0.95
            linha = escurecer(FIO_VERMELHO, al * brilho)
            sombra = escurecer((150, 16, 44), al)
            faisca = escurecer(FIO_VERMELHO_LUZ, al)
            for i in range(n):
                j = (i + 1) % n
                if self.achadas[i] and self.achadas[j]:
                    a, b = self.pontos[i], self.pontos[j]
                    pa, pb = (int(a[0]), int(a[1])), (int(b[0]), int(b[1]))
                    pygame.draw.line(tinta, sombra, (pa[0] + 1, pa[1] + 1), (pb[0] + 1, pb[1] + 1))
                    pygame.draw.line(tinta, linha, pa, pb)
                    u = (t * 0.6 + i * 0.29) % 1.0                 # brilho correndo pela linha
                    tinta.set_at((int(lerp(a[0], b[0], u)), int(lerp(a[1], b[1], u))), faisca)
        for i, (x, y) in enumerate(self.pontos):
            xi, yi = int(x), int(y)
            pygame.draw.circle(tinta, misturar(tinta.get_at((xi, yi))[:3], (6, 3, 14), alfa), (xi, yi), 5)
            if self.achadas[i]:
                spr = sprite_mapa("estrela_ouro", ESTRELA_MAPA, PALETA_ESTRELA_OURO)
                spr.set_alpha(int(255 * alfa))
            else:
                pulso = 0.65 + 0.35 * math.sin(t * 4.0 + i)
                spr = sprite_mapa("estrela", ESTRELA_MAPA, PALETA_ESTRELA)
                spr.set_alpha(int(255 * alfa * pulso))
                onda = ((t * 0.7 + i * 0.37) % 1.0)              # "sonar": anel que se abre
                pygame.draw.circle(tinta, escurecer((170, 140, 255), alfa * (1.0 - onda) * 0.9),
                                   (xi, yi), int(4 + onda * 5), 1)
            w, h = spr.get_size()
            tinta.blit(spr, (xi - w // 2, yi - h // 2))


# =============================================================================
# CARTOES (papel com moldura dourada, como a carta) E BOTOES
# =============================================================================
def desenhar_cartao(tinta, papel, cx, y, w, h, t, limpo=True):
    w = max(9, int(round(w)))
    if w % 2 == 0:
        w += 1
    h = max(9, int(round(h)))
    x = int(round(cx)) - w // 2
    y = int(round(y))
    pygame.draw.rect(tinta, SOMBRA, (x + 2, y + 2, w, h))
    pygame.draw.rect(tinta, BIL_OURO_ESCURO, (x, y, w, h))
    pygame.draw.rect(tinta, BIL_OURO, (x + 1, y + 1, w - 2, h - 2))
    desloc = int(t * 6)
    for i, celula in enumerate(perimetro(x + 1, y + 1, w - 2, h - 2)):
        if (i + desloc) % 4 == 0:
            tinta.set_at(celula, BIL_ROSA)
    pygame.draw.rect(tinta, BIL_ROSA, (x + 2, y + 2, w - 4, h - 4))
    pygame.draw.rect(tinta, BIL_ROSA_CLARO, (x + 3, y + 3, w - 6, h - 6))
    ix, iy, iw, ih = x + 4, y + 4, w - 8, h - 8
    pygame.draw.rect(tinta, BIL_MARCA, (ix, iy, iw, ih))
    if limpo and papel is not None:
        pygame.draw.rect(papel, BIL_FUNDO_PAPEL, (ix, iy, iw, ih))
    return (ix, iy, iw, ih)


def desenhar_cartao_noturno(tinta, cx, y, w, h, t):
    """Cartao escuro do convite, com moldura de ouro."""
    w = int(w) | 1
    h = int(h)
    x = int(cx) - w // 2
    y = int(y)
    pygame.draw.rect(tinta, SOMBRA, (x + 2, y + 2, w, h))
    pygame.draw.rect(tinta, OURO_ESCURO, (x, y, w, h))
    pygame.draw.rect(tinta, OURO, (x + 1, y + 1, w - 2, h - 2))
    desloc = int(t * 5)
    for i, celula in enumerate(perimetro(x + 1, y + 1, w - 2, h - 2)):
        if (i + desloc) % 5 == 0:
            tinta.set_at(celula, (255, 160, 205))
    pygame.draw.rect(tinta, (40, 12, 46), (x + 2, y + 2, w - 4, h - 4))
    for yy in range(y + 3, y + h - 3):
        k = (yy - y) / h
        pygame.draw.line(tinta, misturar((28, 12, 52), (48, 12, 44), k), (x + 3, yy), (x + w - 4, yy))
    return pygame.Rect(x, y, w, h)


BOTAO_OURO, BOTAO_OURO_FOCO = (236, 182, 92), (255, 238, 168)
BOTAO_ROSA, BOTAO_ROSA_FOCO = (242, 66, 128), (255, 128, 176)
BOTAO_MIOLO, BOTAO_MIOLO_FOCO = (88, 10, 46), (132, 20, 70)


def desenhar_botao(tinta, rect, aparicao, foco, t, base=(10, 6, 20)):
    if aparicao <= 0.01:
        return
    bx, by, bw, bh = rect
    esc = lerp(0.6, 1.0, aparicao)
    w, h = max(5, int(round(bw * esc))), max(3, int(round(bh * esc)))
    x, y = bx + (bw - w) // 2, by + (bh - h) // 2

    def cor(normal, destaque):
        return misturar(base, misturar(normal, destaque, foco), aparicao)

    tinta.fill(cor(BOTAO_OURO, BOTAO_OURO_FOCO), (x, y, w, h))
    tinta.fill(cor(BOTAO_ROSA, BOTAO_ROSA_FOCO), (x + 1, y + 1, w - 2, h - 2))
    tinta.fill(cor(BOTAO_MIOLO, BOTAO_MIOLO_FOCO), (x + 2, y + 2, w - 4, h - 4))
    desloc = int(t * (6 + 12 * foco))
    luz = cor((255, 236, 244), (255, 255, 255))
    for i, celula in enumerate(perimetro(x, y, w, h)):
        if (i + desloc) % 5 == 0:
            tinta.set_at(celula, luz)


def rect_px(cels):
    x, y, w, h = cels
    return pygame.Rect(x * CELULA, y * CELULA, w * CELULA, h * CELULA)


class Botao:
    @staticmethod
    def pixel():
        return 6

    @classmethod
    def altura_celulas(cls):
        return int(7 * cls.pixel() / CELULA) + 5

    def __init__(self, texto, cx_cel, cy_cel, espadas=False):
        pixel = self.pixel()
        larg = largura_texto_pixel(texto) * pixel
        w = int(larg / CELULA) + 6 + (8 if espadas else 0)
        h = self.altura_celulas()
        self.rect = (int(round(cx_cel - w / 2.0)), int(round(cy_cel - h / 2.0)), w, h)
        r = rect_px(self.rect)
        # o corpo das letras ocupa as linhas 2..8 da fonte (0-1 sao acentos)
        self.rotulo = TextoDePixels([texto], pixel, (255, 255, 255), (255, 210, 228), (255, 120, 180),
                                    r.centerx, r.centery - int(5.5 * pixel))
        self.espadas = []
        if espadas:       # bem pequenas, uma de cada lado: Elucidator e Lambent Light
            p = 3
            # a preta ganha um contorno lilas suave para aparecer no botao escuro
            for mapa, paleta, lado, extra in (
                    (ESPADA_KIRITO, PALETA_KIRITO, -1,
                     dict(contorno=(150, 130, 206, 95), letra=0.08, fundo=1.0)),
                    (ESPADA_ASUNA, PALETA_ASUNA, 1, {})):
                spr = sprite_de_letras(mapa, paleta, p, **extra)
                cx = r.centerx + lado * (larg // 2 + 12 + spr.get_width() // 2)
                self.espadas.append((spr, spr.get_rect(center=(cx, r.centery))))
        self.foco = 0.0

    def contem(self, pos):
        return rect_px(self.rect).inflate(16, 16).collidepoint(pos)

    def atualizar(self, dt, mouse, ativo):
        alvo = 1.0 if ativo and self.contem(mouse) else 0.0
        self.foco += (alvo - self.foco) * limitar(dt * 12.0)

    def desenhar_grade(self, tinta, aparicao, t):
        desenhar_botao(tinta, self.rect, aparicao, self.foco, t)

    def desenhar_rotulo(self, tela, aparicao, t):
        if aparicao > 0.01:
            self.rotulo.desenhar(tela, 99.0, t, alfa=aparicao, escala=lerp(0.6, 1.0, aparicao) *
                                 (1.0 + 0.08 * self.foco),
                                 brilho=(0.3 if RETRATO else 0.18) + 0.3 * self.foco)
            for i, (spr, r) in enumerate(self.espadas):
                spr.set_alpha(int(255 * limitar((aparicao - 0.3) / 0.7)))
                tela.blit(spr, r.move(0, int(round(math.sin(t * 2.2 + i * 1.7) * 1.5 * self.foco))))


class TextoContornado:
    def __init__(self, texto, fonte, cor, cor_contorno):
        base = fonte.render(texto, True, cor)
        contorno = fonte.render(texto, True, cor_contorno)
        self.surf = pygame.Surface((base.get_width() + 4, base.get_height() + 4), pygame.SRCALPHA)
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                if dx or dy:
                    self.surf.blit(contorno, (2 + dx, 2 + dy))
        self.surf.blit(base, (2, 2))

    def desenhar(self, tela, centro, alfa):
        if alfa > 0.01:
            self.surf.set_alpha(int(255 * limitar(alfa)))
            tela.blit(self.surf, self.surf.get_rect(center=centro))


class Datilografo:
    """Mensagem com efeito de maquina de escrever, centralizada numa area."""

    VELOCIDADE = 26.0
    PAUSAS = {",": 0.14, ".": 0.38, ":": 0.2}

    def __init__(self, texto, area):
        for tamanho in range(26, 11, -1):
            fonte = carregar_fonte(tamanho)
            linhas = quebrar_linhas(texto, fonte, area.width)
            altura_linha = int(fonte.get_linesize() * 1.3)
            if len(linhas) * altura_linha <= area.height:
                break
        self.fonte = fonte
        y = area.y + (area.height - len(linhas) * altura_linha) // 2
        self.linhas = []
        for txt in linhas:
            surf = fonte.render(txt, True, TEXTO_TINTA)
            self.linhas.append((txt, area.centerx - surf.get_width() // 2, y, surf))
            y += altura_linha
        self.sequencia = "".join(l[0] for l in self.linhas)
        self.cursor = fonte.render("_", True, TEXTO_TINTA)
        self.visiveis, self.relogio, self.proximo = 0, 0.0, 1.0 / self.VELOCIDADE

    @property
    def terminou(self):
        return self.visiveis >= len(self.sequencia)

    def completar(self):
        self.visiveis = len(self.sequencia)

    def atualizar(self, dt):
        if self.terminou:
            return
        self.relogio += dt
        while self.relogio >= self.proximo and not self.terminou:
            self.relogio -= self.proximo
            ch = self.sequencia[self.visiveis]
            self.visiveis += 1
            self.proximo = 1.0 / self.VELOCIDADE + self.PAUSAS.get(ch, 0.0)

    def desenhar(self, tela, t):
        restantes = self.visiveis
        fim = (self.linhas[0][1], self.linhas[0][2])
        for txt, x, y, surf in self.linhas:
            if restantes <= 0:
                break
            n = min(len(txt), restantes)
            larg = surf.get_width() if n == len(txt) else self.fonte.size(txt[:n])[0]
            tela.blit(surf, (x, y), pygame.Rect(0, 0, larg, surf.get_height()))
            restantes -= n
            fim = (x + larg, y)
        if not self.terminou and (t * 2.5) % 1.0 < 0.6:
            tela.blit(self.cursor, (fim[0] + 1, fim[1]))


class Cartinha:
    """A cartinha que abre ao tocar numa estrela."""

    def __init__(self, indice):
        self.indice = indice
        self.t = 0.0
        self.w = min(COLUNAS - 6, 56 if not RETRATO else 54)
        self.h = min(LINHAS - 12, 44 if RETRATO else 46)
        self.cx = COLUNAS // 2
        self.y = (LINHAS - self.h) // 2
        ix, iy, iw, ih = self.x0 + 4, self.y + 4, self.w - 8, self.h - 8
        titulo, mensagem = ESTRELAS[indice]
        pixel = 5 if RETRATO else 6
        topo_px = iy * CELULA + 22
        self.titulo = TextoDePixels([titulo], pixel, (170, 40, 100), (110, 16, 60), (255, 150, 190),
                                    self.cx * CELULA, topo_px)
        alt_titulo = ALTURA_FONTE * pixel
        area = pygame.Rect(ix * CELULA + 26, topo_px + alt_titulo + 18,
                           iw * CELULA - 52, ih * CELULA - alt_titulo - 22 - 18 - 44)
        self.mensagem = Datilografo(mensagem, area)
        self.dica = TextoContornado("toque para fechar", carregar_fonte(15, False),
                                    (190, 110, 150), (253, 245, 233))
        self.dica_y = (iy + ih) * CELULA - 22
        self.contador = TextoContornado("estrela %d de %d" % (indice + 1, len(ESTRELAS)),
                                        carregar_fonte(13, False), (200, 140, 170), (253, 245, 233))

    @property
    def x0(self):
        w = self.w | 1
        return self.cx - w // 2

    def abertura(self):
        return ease_out_cubic(self.t / DUR_ABRIR_CARTAO)

    def atualizar(self, dt):
        self.t += dt
        if self.t > DUR_ABRIR_CARTAO + 0.15:
            self.mensagem.atualizar(dt)

    def desenhar_grade(self, tinta, papel):
        e = self.abertura()
        w, h = lerp(9, self.w, e), lerp(9, self.h, e)
        y = self.y + (self.h - h) / 2
        return desenhar_cartao(tinta, papel, self.cx, y, w, h, self.t, limpo=e > 0.85)

    def desenhar_texto(self, tela, t):
        if self.abertura() < 0.98:
            return
        self.titulo.desenhar(tela, self.t - DUR_ABRIR_CARTAO, t, aura=90, atraso=0.04)
        self.mensagem.desenhar(tela, t)
        if self.mensagem.terminou:
            self.dica.desenhar(tela, (LARGURA // 2, self.dica_y), 0.6 + 0.4 * math.sin(t * 3))
        self.contador.desenhar(tela, (LARGURA // 2, self.dica_y - 26), 0.8)


# =============================================================================
# ATO 4: BUQUE DE TULIPAS BRANCAS (cresce como o buque de ASCII do video)
# =============================================================================
class Buque:
    TULIPAS = [(-10, -51), (10, -51), (-20, -41), (20, -41), (0, -43)]
    ATRASO_FLORACAO = [0.0, 0.15, 0.4, 0.55, 0.8]
    LACO_POS = (0, -20)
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
    def _transformacao(ax, ay, t, escala):
        ang = 0.03 * math.sin(t * 1.1) + 0.012 * math.sin(t * 2.3 + 1.0)
        cs, sn = math.cos(ang), math.sin(ang)

        def p(x, y):
            x, y = x * escala, y * escala
            return (ax + x * cs - y * sn, ay + x * sn + y * cs)
        return p

    def posicao_tulipa(self, i, ax, ay, t, escala):
        hx, hy = self.TULIPAS[i]
        return self._transformacao(ax, ay, t, escala)(hx + 0.6 * math.sin(t * 1.9 + i * 1.3), hy)

    def desenhar(self, tinta, ax, ay, t, abertas, escala=1.0):
        pf = self._transformacao(ax, ay, t, escala)

        def p(x, y):
            px, py = pf(x, y)
            return int(round(px)), int(round(py))

        espessura = max(1, int(round(escala)))
        lx, ly = self.LACO_POS
        caules = []
        for i, (hx, hy) in enumerate(self.TULIPAS):
            off = max(-2.0, min(2.0, hx * 0.14))
            caules.append(([(hx, hy + 6), (lx + off * 0.5, ly), (off * 1.8, 3)],
                           VERDE_ESMERALDA if i % 2 == 0 else VERDE_FOLHA))
        for pontos, _ in caules:
            for a, b in zip(pontos, pontos[1:]):
                pygame.draw.line(tinta, VERDE_ESCURO, p(a[0] + 1, a[1]), p(b[0] + 1, b[1]), espessura)
        for pontos, cor in caules:
            for a, b in zip(pontos, pontos[1:]):
                pygame.draw.line(tinta, cor, p(*a), p(*b), espessura)
        for contorno, cor, (base, ponta) in self.FOLHAS:
            pygame.draw.polygon(tinta, cor, [p(*q) for q in contorno])
            pygame.draw.line(tinta, VERDE_ESCURO, p(*base), p(*ponta), espessura)
        for i in range(len(self.TULIPAS)):
            cx, cy = self.posicao_tulipa(i, ax, ay, t, escala)
            nome = "tulipa_aberta" if abertas[i] else "tulipa_botao"
            mapa = TULIPA_ABERTA if abertas[i] else TULIPA_BOTAO
            spr = sprite_escalado(nome, sprite_mapa(nome, mapa, PALETA_TULIPA, TUL_CONTORNO), escala)
            w, h = spr.get_size()
            tinta.blit(spr, (int(round(cx)) - w // 2, int(round(cy)) - h // 2))
        spr = sprite_escalado("laco", sprite_mapa("laco", LACO, PALETA_LACO, LACO_CONTORNO), escala)
        cx, cy = p(lx, ly)
        tinta.blit(spr, (cx - spr.get_width() // 2, cy - spr.get_height() // 2))


# =============================================================================
# ATO 5: A CARTA (chega como cometa; envelope, bilhete, mensagem e ACEITAR)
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


def desenhar_envelope(tinta, cx, cy, largura, altura, abertura, brilho, selo, t, conteudo=None):
    """Envelope na grade. abertura: 0 = aba fechada ... 1 = aberta para cima;
    brilho < 1 = escurecido; selo = escala do selo de coracao; conteudo =
    funcao que desenha o bilhete DENTRO do envelope."""
    x0, y0, w, h, cxi = caixa_envelope(cx, cy, largura, altura)
    x1, y1 = x0 + w - 1, y0 + h - 1
    if brilho < 0.999:
        def f(c):
            return escurecer(c, brilho)
    else:
        def f(c):
            return c

    ponto_c = (cxi, int(round(y0 + (h - 1) * 0.55)))       # onde as dobras se encontram
    prof_aba = (h - 1) * 0.62
    cos_a = math.cos(abertura * math.pi)                   # rotacao da aba no eixo X
    apice = (cxi, int(round(y0 + prof_aba * cos_a)))

    pygame.draw.rect(tinta, SOMBRA, (x0 + 2, y0 + 3, w, h))
    pygame.draw.rect(tinta, SOMBRA, (x0 - 1, y0 - 1, w + 2, h + 2))
    if cos_a < 0:                                          # aba ja virada para cima
        topo = (apice[0], apice[1] - 1)
        pygame.draw.polygon(tinta, SOMBRA, [(x0 - 1, y0), (x1 + 1, y0), topo])
        pygame.draw.polygon(tinta, f(ENV_FORRO), [(x0, y0), (x1, y0), apice])
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), apice)
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x1, y0), apice)
    pygame.draw.rect(tinta, f(ENV_INTERIOR), (x0, y0, w, h))
    pygame.draw.rect(tinta, f(ENV_INTERIOR_SOMBRA), (x0 + 1, y0 + 1, w - 2, max(1, h // 8)))
    pygame.draw.line(tinta, f(ENV_BORDA_INTERNA), (x0, y0), (x1, y0))
    if conteudo is not None:
        conteudo()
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
    if cos_a >= 0:                                         # aba ainda fechada (frente)
        pygame.draw.polygon(tinta, f(ENV_ABA), [(x0, y0), (x1, y0), apice])
        if apice[1] - y0 >= 3:
            pygame.draw.line(tinta, f(ENV_ABA_LUZ), (x0 + 3, y0 + 1), (x1 - 3, y0 + 1))
        espessura = 2 if apice[1] - y0 >= 4 else 1
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), apice, espessura)
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x1, y0), apice, espessura)
        pygame.draw.line(tinta, f(ENV_CONTORNO), (x0, y0), (x1, y0))
    if selo > 0.01 and cos_a > 0.3:                        # selo de coracao pulsando
        pulso = 0.5 + 0.5 * math.sin(t * 3.4)
        raio = 6.5 * (1.0 + 0.07 * math.sin(t * 3.4)) * selo
        desenhar_coracao_implicito(tinta, cxi, apice[1] - 1, raio + 1.3, SELO_ANEL, SELO_ANEL, SELO_ANEL)
        desenhar_coracao_implicito(tinta, cxi, apice[1] - 1, raio,
                                   f(misturar(SELO_CORPO, SELO_PULSO, pulso)), f(SELO_BORDA), f(SELO_BRILHO))


def posicao_selo():
    x0, y0, w, h, cxi = caixa_envelope(ENV_CX, ENV_CY, ENV_L, ENV_A)
    return cxi, int(round(y0 + (h - 1) * 0.62)) - 1


def desenhar_bilhete(tinta, papel, centro_x, y, largura, altura, limpeza, t):
    """Bilhete na grade. limpeza: 0 = visto de longe (linhas de rascunho) ...
    1 = papel limpo, pronto para a mensagem legivel."""
    w = max(9, int(round(largura)))
    if w % 2 == 0:
        w += 1
    h = max(9, int(round(altura)))
    x = int(round(centro_x)) - w // 2
    y = int(round(y))
    pygame.draw.rect(tinta, SOMBRA, (x + 2, y + 2, w, h))
    pygame.draw.rect(tinta, BIL_OURO_ESCURO, (x, y, w, h))
    pygame.draw.rect(tinta, BIL_OURO, (x + 1, y + 1, w - 2, h - 2))
    desloc = int(t * 6)
    for i, celula in enumerate(perimetro(x + 1, y + 1, w - 2, h - 2)):
        if (i + desloc) % 4 == 0:
            tinta.set_at(celula, BIL_ROSA)
    pygame.draw.rect(tinta, BIL_ROSA, (x + 2, y + 2, w - 4, h - 4))
    pygame.draw.rect(tinta, BIL_ROSA_CLARO, (x + 3, y + 3, w - 6, h - 6))
    b = BORDA_BILHETE
    ix, iy, iw, ih = x + b, y + b, w - 2 * b, h - 2 * b
    cor_papel = misturar(BIL_PAPEL, BIL_MARCA, limpeza)
    pygame.draw.rect(tinta, cor_papel, (ix, iy, iw, ih))
    if papel is not None and limpeza > 0:
        pygame.draw.rect(papel, escurecer(BIL_FUNDO_PAPEL, limpeza), (ix, iy, iw, ih))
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


def desenhar_botao_aceitar(tinta, papel, aparicao, foco, t):
    """Botao ACEITAR sobre o papel do bilhete (apaga o papel claro por baixo)."""
    if aparicao <= 0.01:
        return
    bx, by, bw, bh = BOTAO
    esc = lerp(0.6, 1.0, aparicao)
    w, h = max(5, int(round(bw * esc))), max(3, int(round(bh * esc)))
    x, y = bx + (bw - w) // 2, by + (bh - h) // 2
    tinta.fill(misturar(BIL_MARCA, BOTAO_SOMBRA, aparicao), (x + 1, y + 1, w, h))
    if papel is not None:
        papel.fill(escurecer(BIL_FUNDO_PAPEL, 1.0 - aparicao), (x, y, w, h))
    desenhar_botao(tinta, BOTAO, aparicao, foco, t, base=BIL_MARCA)


def rect_botao_px():
    return rect_px(BOTAO)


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
        if alfa > 0.01:
            self.surf.set_alpha(int(255 * limitar(alfa)))
            tela.blit(self.surf, (x, centro_y - self.altura // 2))


class MensagemDatilografada:
    """A mensagem da carta, com maquina de escrever e a assinatura numa linha
    propria, alinhada a direita, terminando num coracao que pisca."""

    VELOCIDADE = 24.0
    PAUSAS = {",": 0.16, ".": 0.45}

    def __init__(self, texto, area):
        self.coracao = CoracaoDeLetras()
        corpo, separador, assinatura = texto.rpartition(". ")
        if separador:
            corpo += "."
        else:
            corpo, assinatura = texto, ""
        espaco_coracao = self.coracao.largura + 14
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
            else:
                larg = self.fonte.size(txt[:n])[0]
                tela.blit(surf, (x, y), pygame.Rect(0, 0, larg, surf.get_height()))
            restantes -= n
            fim = (x + larg, y)
        if not self.terminou:
            if (t * 2.5) % 1.0 < 0.6:
                tela.blit(self.cursor, (fim[0] + 1, fim[1]))
        else:
            tf = self.tempo_pos_fim
            alfa = limitar(tf * 3.0) * (0.3 + 0.7 * (0.5 + 0.5 * math.cos(tf * 5.0)))
            self.coracao.desenhar(tela, fim[0] + 14, fim[1] + self.altura_texto // 2, alfa)


class Cometa:
    """O cometa que traz a carta, como o de Your Name: cabeca branca e uma
    cauda azul que se divide, soltando uma segunda cauda rosa."""

    PASSOS = 46

    def __init__(self):
        self.inicio = (COLUNAS + 14.0, -12.0)
        self.fim = (ENV_CX, ENV_CY)
        dx, dy = self.fim[0] - self.inicio[0], self.fim[1] - self.inicio[1]
        comp = math.hypot(dx, dy)
        self.normal = (-dy / comp, dx / comp)
        self.curva = comp * 0.12
        self.cabeca = criar_brilho_radial(21, 17, (255, 240, 252), 1.4)
        self.clarao = criar_brilho_radial(80, 56, (255, 196, 228), 1.4)

    def ponto(self, u):
        (x0, y0), (x1, y1) = self.inicio, self.fim
        c = math.sin(math.pi * u) * self.curva
        return x0 + (x1 - x0) * u + self.normal[0] * c, y0 + (y1 - y0) * u + self.normal[1] * c

    def desenhar_voo(self, tinta, ts):
        u = ease_out_cubic(ts / DUR_VOO_COMETA)
        nx, ny = self.normal
        n = float(self.PASSOS)
        anterior = anterior_rosa = None
        for k in range(self.PASSOS, -1, -1):
            uk = u - k * 0.016
            if uk < 0:
                continue
            f = (1.0 - k / n) ** 1.2
            x, y = self.ponto(uk)
            ponto = (int(round(x)), int(round(y)))
            cor = escurecer(misturar((255, 255, 255), (110, 170, 255), k / n), f)
            if anterior is not None:
                pygame.draw.line(tinta, cor, anterior, ponto, 2 if k < 18 else 1)
            anterior = ponto
            d = max(0.0, k - 5) * 0.24                  # a segunda cauda, que se separa
            rosa = (int(round(x + nx * d)), int(round(y + ny * d)))
            if anterior_rosa is not None and k > 3:
                pygame.draw.line(tinta, escurecer(misturar((255, 160, 210), (230, 60, 120), k / n), f),
                                 anterior_rosa, rosa)
            anterior_rosa = rosa
        hx, hy = self.ponto(u)
        tinta.blit(self.cabeca, self.cabeca.get_rect(center=(int(hx), int(hy))),
                   special_flags=pygame.BLEND_RGB_ADD)
        tinta.set_at((int(hx), int(hy)), (255, 255, 255))

    def desenhar_clarao(self, tinta, intensidade):
        k = int(255 * limitar(intensidade))
        if k > 4:
            c = self.clarao.copy()
            c.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            tinta.blit(c, c.get_rect(center=(int(ENV_CX), int(ENV_CY))), special_flags=pygame.BLEND_RGB_ADD)


# =============================================================================
# PARTICULAS
# =============================================================================
class Faisca:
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

    def desenhar(self, tinta):
        alfa = math.sin(math.pi * limitar(self.vida / self.vida_max))
        alfa *= 0.55 + 0.45 * math.sin(self.fase + self.vida * 9.0)
        if alfa <= 0.03:
            return
        spr = (sprite_mapa("faisca_grande", FAISCA_GRANDE, PALETA_FAISCA) if self.grande
               else sprite_mapa("faisca_pequena", FAISCA_PEQUENA, PALETA_FAISCA))
        spr.set_alpha(int(255 * alfa))
        tinta.blit(spr, (int(self.x) - spr.get_width() // 2, int(self.y) - spr.get_height() // 2))


class Coracao:
    """Coracaozinho de explosao (salta e cai)."""
    __slots__ = ("x", "y", "vx", "vy", "tam", "cor", "vida", "vida_max")

    def __init__(self, x, y, vx, vy, tam, cor, vida_max):
        self.x, self.y, self.vx, self.vy = x, y, vx, vy
        self.tam, self.cor, self.vida, self.vida_max = tam, cor, 0.0, vida_max

    def atualizar(self, dt):
        self.vida += dt
        f = math.exp(-2.4 * dt)
        self.vx *= f
        self.vy = self.vy * f + 12.0 * dt
        self.x += self.vx * dt
        self.y += self.vy * dt

    def desenhar(self, tinta):
        alfa = limitar(min(self.vida / 0.2, (self.vida_max - self.vida) / 0.6))
        if alfa > 0.02:
            spr = sprite_coracao(self.tam, self.cor)
            spr.set_alpha(int(255 * alfa))
            tinta.blit(spr, (int(self.x) - spr.get_width() // 2, int(self.y) - spr.get_height() // 2))


class CoracaoSuave:
    """Coracaozinho que sobe balancando (em volta da carta e na chuva)."""
    __slots__ = ("x", "y", "vx", "vy", "tam", "cor", "vida", "vida_max", "fase", "amp")

    def __init__(self, x, y, vx, vy, tam, cor, vida_max, amp):
        self.x, self.y, self.vx, self.vy = x, y, vx, vy
        self.tam, self.cor, self.vida, self.vida_max = tam, cor, 0.0, vida_max
        self.fase = random.uniform(0, 2 * math.pi)
        self.amp = amp

    def atualizar(self, dt):
        self.vida += dt
        self.x += self.vx * dt
        self.y += self.vy * dt

    def desenhar(self, tinta, alfa_extra=1.0):
        alfa = limitar(min(self.vida / 0.5, (self.vida_max - self.vida) / 0.8)) * alfa_extra
        if alfa <= 0.02:
            return
        spr = sprite_coracao(self.tam, self.cor)
        spr.set_alpha(int(255 * alfa))
        w, h = spr.get_size()
        px = self.x + math.sin(self.fase + self.vida * 2.2) * self.amp
        tinta.blit(spr, (int(round(px - w / 2)), int(round(self.y - h / 2))))


class Particulas:
    def __init__(self):
        self.faiscas, self.coracoes, self.flutuantes, self.chuva = [], [], [], []
        self._acum = self._acum_flut = self._acum_chuva = 0.0

    def faiscar(self, x, y, n=10):
        for _ in range(n):
            a, v = random.uniform(0, 2 * math.pi), random.uniform(3, 10)
            self.faiscas.append(Faisca(x, y, math.cos(a) * v, math.sin(a) * v - 3,
                                       random.uniform(0.6, 1.3), random.random() < 0.5))

    def explodir(self, x, y, n=30):
        for _ in range(n):
            a, v = random.uniform(0, 2 * math.pi), random.uniform(7, 20)
            self.coracoes.append(Coracao(x, y, math.cos(a) * v, math.sin(a) * v - 5,
                                         random.choice((0, 0, 1)), random.choice(PALETA_CORACOES),
                                         random.uniform(0.8, 1.5)))

    def _novo_flutuante(self):
        ang = random.uniform(0, 2 * math.pi)
        x = ENV_CX + math.cos(ang) * random.uniform(28, 42)
        y = ENV_CY + math.sin(ang) * random.uniform(19, 28)
        return CoracaoSuave(x, y, random.uniform(-0.6, 0.6), random.uniform(-3.2, -1.2),
                            random.choices((0, 1, 2), weights=(1, 4, 3))[0],
                            random.choice(PALETA_CORACOES), random.uniform(3.0, 5.5),
                            random.uniform(0.3, 1.3))

    def _nova_gota(self):
        prof = random.choice((0.5, 0.75, 1.0))           # profundidade (parallax)
        tam = {0.5: (0, 1), 0.75: (1, 2), 1.0: (1, 2)}[prof][random.random() < 0.5]
        return CoracaoSuave(random.uniform(-2, COLUNAS + 2), LINHAS + 6, 0.0,
                            -lerp(6, 15, prof) * random.uniform(0.85, 1.15), tam,
                            escurecer(random.choice(PALETA_CORACOES), prof), 999.0,
                            random.uniform(0.5, 2.5))

    def atualizar(self, dt, area_brilhos=None, flutuar=False, chover=False):
        if area_brilhos is not None:
            x0, x1, y0, y1 = area_brilhos
            self._acum += dt * 10.0
            while self._acum >= 1.0:
                self._acum -= 1.0
                self.faiscas.append(Faisca(random.uniform(x0, x1), random.uniform(y0, y1),
                                           random.uniform(-0.5, 0.5), -random.uniform(2, 5.5),
                                           random.uniform(1.6, 3.2), random.random() < 0.4))
        if flutuar:
            self._acum_flut += dt * 4.0
            while self._acum_flut >= 1.0:
                self._acum_flut -= 1.0
                if len(self.flutuantes) < 16:
                    self.flutuantes.append(self._novo_flutuante())
        if chover:
            self._acum_chuva += dt * 7.0
            while self._acum_chuva >= 1.0:
                self._acum_chuva -= 1.0
                self.chuva.append(self._nova_gota())
        for lista in (self.faiscas, self.coracoes, self.flutuantes, self.chuva):
            for p in lista:
                p.atualizar(dt)
        self.faiscas = [p for p in self.faiscas if p.vida < p.vida_max]
        self.coracoes = [p for p in self.coracoes if p.vida < p.vida_max]
        self.flutuantes = [p for p in self.flutuantes if p.vida < p.vida_max]
        self.chuva = [p for p in self.chuva if p.y > -8]

    def desenhar_fundo(self, tinta, visibilidade=None):
        """Chuva de coracoes e coracoes flutuando (ficam atras da carta)."""
        for p in self.chuva:
            alfa = limitar((LINHAS + 6 - p.y) / 10.0) * limitar((p.y + 8) / 14.0)
            if visibilidade is not None:
                alfa *= visibilidade(p.x, p.y)
            p.desenhar(tinta, alfa)
        for p in self.flutuantes:
            p.desenhar(tinta)

    def desenhar(self, tinta):
        for p in self.faiscas:
            p.desenhar(tinta)
        for p in self.coracoes:
            p.desenhar(tinta)


# =============================================================================
# MAQUINA DE ESTADOS
# =============================================================================
class GalaxiaDeAmor:
    CONVITE = "convite"
    CHUVA = "chuva_de_letras"
    GALAXIA = "galaxia"
    BUQUE = "buque"
    COMETA = "cometa_trazendo_a_carta"
    FECHADA = "carta_fechada"
    ABRINDO = "abrindo_envelope"
    SURGINDO = "surgindo_bilhete"
    MENSAGEM = "exibindo_mensagem"
    PEDIDO = "pedido_de_namoro"
    CENA_FINAL = (BUQUE, COMETA, FECHADA, ABRINDO, SURGINDO, MENSAGEM, PEDIDO)
    CARTA = (FECHADA, ABRINDO, SURGINDO, MENSAGEM)

    def __init__(self, toque=False):
        self.toque = toque
        self.grade = GradeTipografica()
        self.ceu = Ceu()
        self.cadentes = Cadentes()
        self.chuva = Chuva()
        lay = layout_ceu()
        self.galaxia = Galaxia(lay)
        self.orbita = Orbita(lay)
        self.constelacao = Constelacao(lay)
        self.buque = Buque()
        self.particulas = Particulas()
        self.cometa = Cometa()
        self.cartinha = None

        # palavras acesas na chuva: 3, 2, 1, LINK START! e o nome
        cx, cy = COLUNAS // 2, LINHAS // 2
        k_num = 6 if RETRATO else 7
        kx, ky = (1, 2) if RETRATO else (2, 2)          # no retrato: letras altas
        self.palavras = {n: PalavraAcesa(celulas_da_palavra(n, k_num, k_num, cx, cy))
                         for n in ("3", "2", "1")}
        self.palavras["link"] = PalavraAcesa(celulas_da_palavra(["LINK", "START!"], kx, ky, cx, cy,
                                                                entrelinha=4), CORES_LINK_START)
        self.palavras["nome"] = PalavraAcesa(celulas_da_palavra(NOME, kx, ky, cx, cy))

        # convite: o cartao e medido a partir do conteudo (titulo, subtitulo, botao)
        pixel = 6 if RETRATO else 7
        self.subtitulo = TextoContornado(SUBTITULO, carregar_fonte(22, False), (255, 214, 232), (26, 4, 30))
        alt_titulo = 2 * ALTURA_FONTE * pixel + pixel * 2
        alt_sub = self.subtitulo.surf.get_height()
        alt_botao = Botao.altura_celulas() * CELULA
        alt_px = 50 + alt_titulo + 22 + alt_sub + 30 + alt_botao + 50
        ch = int(math.ceil(alt_px / float(CELULA)))
        cy0 = max(2, (LINHAS - ch) // 2 - (2 if RETRATO else 0))
        ccx = COLUNAS // 2
        self.cartao_convite = (ccx, cy0, min(COLUNAS - 6, 53), ch)
        topo_titulo = (cy0 + 5) * CELULA
        self.titulo_convite = TextoDePixels(["UMA GALÁXIA", "DE AMOR"], pixel, (255, 246, 252),
                                            (255, 130, 190), (255, 60, 150), ccx * CELULA,
                                            topo_titulo, entrelinha=pixel * 2)
        self.subtitulo_y = topo_titulo + alt_titulo + 22 + alt_sub // 2
        centro_botao = (self.subtitulo_y + alt_sub // 2 + 30 + alt_botao / 2.0) / CELULA
        self.botao_comecar = Botao("COMEÇAR", ccx, centro_botao, espadas=True)
        self.botao_continuar = Botao("CONTINUAR", COLUNAS // 2, LINHAS - 8)

        # textos da galaxia
        self.dica_estrelas = TextoContornado("toque nas estrelas que brilham",
                                             carregar_fonte(18, False), (255, 214, 232), (20, 4, 26))
        pixel_rotulo = 4 if RETRATO else 5
        self.rotulo_constelacao = TextoDePixels(["CONSTELAÇÃO " + NOME], pixel_rotulo,
                                                (255, 255, 255), (255, 228, 150), (230, 150, 50),
                                                LARGURA // 2, 28)
        fonte_dica = carregar_fonte(15, False)
        linhas_dica = DICA_CONSTELACAO if RETRATO else (" ".join(DICA_CONSTELACAO),)
        y = 28 + ALTURA_FONTE * pixel_rotulo + 10
        self.dica_constelacao = []
        for texto in linhas_dica:
            self.dica_constelacao.append((TextoContornado(texto, fonte_dica, (255, 170, 186), (20, 4, 26)), y))
            y += 20
        self.contadores = [TextoContornado("%d de %d" % (i, len(ESTRELAS)), carregar_fonte(15, False),
                                           (246, 206, 120), (20, 4, 26)) for i in range(len(ESTRELAS) + 1)]

        # titulo do buque e a pergunta final ocupam o mesmo lugar, no topo
        y_titulo = 30 if RETRATO else 22
        linhas_final = TITULO_FINAL_RETRATO if RETRATO else TITULO_FINAL_PAISAGEM
        self.titulo_final = TextoDePixels(linhas_final, 8, (255, 248, 252), (255, 112, 166),
                                          (255, 60, 140), LARGURA // 2, y_titulo, entrelinha=8)
        pixel_pergunta = 7 if RETRATO else 6
        linhas_pergunta = PERGUNTA_RETRATO if RETRATO else PERGUNTA_PAISAGEM
        alt_pergunta = (len(linhas_pergunta) * ALTURA_FONTE * pixel_pergunta
                        + (len(linhas_pergunta) - 1) * pixel_pergunta)
        alt_topo = max(self.titulo_final.altura_total, alt_pergunta)
        self.pergunta = TextoDePixels(linhas_pergunta, pixel_pergunta, (255, 248, 252), (255, 112, 166),
                                      (255, 60, 140), LARGURA // 2,
                                      y_titulo + (self.titulo_final.altura_total - alt_pergunta) // 2,
                                      entrelinha=pixel_pergunta)
        self.fim_titulo_final = y_titulo + alt_topo
        fonte_legenda = carregar_fonte(17, False)
        linhas_legenda = LEGENDA_FINAL if RETRATO else (" ".join(LEGENDA_FINAL),)
        self.legenda = [TextoContornado(texto, fonte_legenda, (255, 214, 232), (20, 4, 26))
                        for texto in linhas_legenda]

        # a carta
        self.mensagem = MensagemDatilografada(MENSAGEM, AREA_MENSAGEM)
        botao = rect_botao_px()
        self.rotulo_aceitar = TextoDePixels([TEXTO_BOTAO], 6, (255, 255, 255), (255, 210, 228),
                                            (255, 120, 180), botao.centerx, botao.centery - 33)
        fonte_instr = carregar_fonte(19)
        self.instrucao_mouse = TextoContornado(INSTRUCAO, fonte_instr, (255, 214, 228), (26, 3, 12))
        self.instrucao_toque = TextoContornado(INSTRUCAO_TOQUE, fonte_instr, (255, 214, 228), (26, 3, 12))
        self.luz_base = criar_brilho_radial(60, 40, (130, 64, 96), 1.5)
        self._luzes = {}

        self.foco = 0.0                   # escurece o ceu enquanto uma cartinha esta aberta
        self.t = 0.0
        self.mouse = (-1, -1)
        self._ultimo_clique = (-10.0, (-100, -100))
        self._cursor_mao = False
        self.reiniciar()

    # ------------------------------------------------------------ estado
    def reiniciar(self):
        self.estado = self.CONVITE
        self.t_estado = 0.0
        self.t_buque = 0.0                # relogio da cena final (o buque nao volta ao zero)
        self.cartinha = None
        self.constelacao.achadas = [False] * len(ESTRELAS)
        self.constelacao.t_completa = None
        self.flores = [False] * len(Buque.TULIPAS)
        self.foco_carta = 0.0
        self.alfa_instrucao = 0.0
        self.foco_botao = 0.0
        self.camada_mensagem = None
        self._pousou = False
        self._estourou = False
        self.mensagem.reiniciar()

    def mudar(self, novo):
        self.estado = novo
        self.t_estado = 0.0

    def instantaneo(self):
        m = self.mensagem
        return {"estado": self.estado, "t_estado": self.t_estado, "t": self.t, "t_buque": self.t_buque,
                "achadas": list(self.constelacao.achadas), "flores": list(self.flores),
                "completa": self.constelacao.t_completa, "foco_carta": self.foco_carta,
                "progresso": m.visiveis / max(1, len(m.sequencia)), "terminou": m.terminou,
                "tempo_pos_fim": m.tempo_pos_fim, "pousou": self._pousou, "estourou": self._estourou}

    def restaurar(self, f):
        self.estado, self.t_estado, self.t = f["estado"], f["t_estado"], f["t"]
        self.t_buque = f["t_buque"]
        self.constelacao.achadas = f["achadas"]
        self.constelacao.t_completa = f["completa"]
        self.flores = f["flores"]
        self.foco_carta = f["foco_carta"]
        self._pousou, self._estourou = f["pousou"], f["estourou"]
        m = self.mensagem
        if f["terminou"]:
            m.completar()
        else:          # a quebra de linha muda com a largura: retoma pela proporcao
            m.visiveis = int(f["progresso"] * len(m.sequencia))
        m.tempo_pos_fim = f["tempo_pos_fim"]

    def aparicao_continuar(self):
        tc = self.constelacao.t_completa
        if self.estado != self.GALAXIA or tc is None or self.cartinha is not None:
            return 0.0
        return ease_out_cubic((self.t_estado - tc - ESPERA_BOTAO) / 0.6)

    def aparicao_aceitar(self):
        if self.estado == self.MENSAGEM and self.mensagem.terminou:
            return ease_out_cubic((self.mensagem.tempo_pos_fim - ATRASO_BOTAO) / DUR_BOTAO)
        if self.estado == self.PEDIDO:
            return 1.0 - limitar(self.t_estado / 0.25)
        return 0.0

    def aceitar_ativo(self):
        return self.estado == self.MENSAGEM and self.aparicao_aceitar() > 0.6

    def rect_envelope_px(self):
        x0, y0, w, h, _ = caixa_envelope(ENV_CX, ENV_CY, ENV_L, ENV_A)
        return pygame.Rect(x0 * CELULA, y0 * CELULA, w * CELULA, h * CELULA).inflate(20, 20)

    # ------------------------------------------------------------ eventos
    def tratar_evento(self, evento):
        if evento.type == pygame.MOUSEMOTION:
            self.mouse = evento.pos
        elif evento.type == pygame.MOUSEBUTTONDOWN and evento.button == 1:
            pos = posicao_do_clique(evento)
            ultimo_t, ultimo_pos = self._ultimo_clique
            self._ultimo_clique = (self.t, pos)
            if (self.t - ultimo_t < 0.3 and abs(pos[0] - ultimo_pos[0]) < 24
                    and abs(pos[1] - ultimo_pos[1]) < 24):
                return
            self.mouse = pos
            if getattr(evento, "touch", False):
                self.toque = True
            self._clique(pos)
        elif evento.type == pygame.KEYDOWN:
            if evento.key in (pygame.K_SPACE, pygame.K_RETURN, pygame.K_KP_ENTER):
                self._tecla_avancar()
            elif evento.key == pygame.K_r:
                self.reiniciar()

    def _clique(self, pos):
        if self.estado == self.CONVITE:
            if self.t_estado > 1.0 and self.botao_comecar.contem(pos):
                self._comecar()
        elif self.estado == self.GALAXIA:
            if self.cartinha is not None:
                self._mexer_na_cartinha()
                return
            if self.aparicao_continuar() > 0.6 and self.botao_continuar.contem(pos):
                self._ir_para_buque()
                return
            if self.t_estado >= INICIO_ESTRELAS:
                for i in range(len(ESTRELAS)):
                    if not self.constelacao.achadas[i] and self.constelacao.rect_px(i).collidepoint(pos):
                        self._abrir_estrela(i)
                        return
        elif self.estado == self.FECHADA:
            if self.rect_envelope_px().collidepoint(pos):
                self._abrir_carta()
        elif self.estado == self.MENSAGEM:
            if not self.mensagem.terminou:
                self.mensagem.completar()
            elif self.aceitar_ativo() and rect_botao_px().collidepoint(pos):
                self._aceitar()

    def _tecla_avancar(self):
        if self.estado == self.CONVITE and self.t_estado > 1.0:
            self._comecar()
        elif self.estado == self.GALAXIA:
            if self.cartinha is not None:
                self._mexer_na_cartinha()
            elif self.aparicao_continuar() > 0.6:
                self._ir_para_buque()
            elif self.t_estado >= INICIO_ESTRELAS:
                for i, achada in enumerate(self.constelacao.achadas):
                    if not achada:
                        self._abrir_estrela(i)
                        break
        elif self.estado == self.FECHADA:
            self._abrir_carta()
        elif self.estado == self.MENSAGEM:
            if not self.mensagem.terminou:
                self.mensagem.completar()
            else:
                self._aceitar()

    def _comecar(self):
        self.particulas.explodir(*self._centro_botao(self.botao_comecar), 26)
        self.mudar(self.CHUVA)

    @staticmethod
    def _centro_botao(botao):
        x, y, w, h = botao.rect
        return x + w / 2.0, y + h / 2.0

    def _abrir_estrela(self, i):
        self.constelacao.achadas[i] = True
        x, y = self.constelacao.pontos[i]
        self.particulas.faiscar(x, y, 14)
        self.cartinha = Cartinha(i)

    def _mexer_na_cartinha(self):
        c = self.cartinha
        if c.abertura() < 0.98:
            return
        if not c.mensagem.terminou:
            c.mensagem.completar()
            return
        self.cartinha = None
        if self.constelacao.completa() and self.constelacao.t_completa is None:
            self.constelacao.t_completa = self.t_estado
            for x, y in self.constelacao.pontos:
                self.particulas.faiscar(x, y, 8)

    def _ir_para_buque(self):
        self.particulas.explodir(*self._centro_botao(self.botao_continuar), 30)
        self.t_buque = 0.0
        self.mudar(self.BUQUE)

    def _abrir_carta(self):
        if self.estado == self.FECHADA:
            self.mudar(self.ABRINDO)
            self.particulas.explodir(*posicao_selo())

    def _aceitar(self):
        """ACEITAR: a mensagem some, o bilhete vai para o coracao do buque e
        chega a pergunta."""
        if not self.aceitar_ativo():
            return
        camada = pygame.Surface((LARGURA, ALTURA), pygame.SRCALPHA)
        self.mensagem.desenhar_texto_completo(camada)
        self.camada_mensagem = camada
        self.mudar(self.PEDIDO)
        bx, by, bw, bh = BOTAO
        self.particulas.explodir(bx + bw / 2.0, by + bh / 2.0, 34)

    # ------------------------------------------------------------ tempo
    def atualizar(self, dt):
        self.t += dt
        self.t_estado += dt
        ts = self.t_estado
        if self.estado in self.CENA_FINAL:
            self.t_buque += dt

        if self.estado == self.CHUVA:
            self.chuva.atualizar(dt, renovar=ts < DUR_CHUVA - 2.2)
            if ts >= DUR_CHUVA:
                self.mudar(self.GALAXIA)
        elif self.estado == self.BUQUE and ts >= INICIO_COMETA:
            self.mudar(self.COMETA)
            self._pousou = False
        elif self.estado == self.COMETA:
            if not self._pousou and ts >= DUR_VOO_COMETA:
                self._pousou = True               # o cometa chegou: vira a carta
                self.particulas.faiscar(ENV_CX, ENV_CY, 30)
                self.particulas.explodir(ENV_CX, ENV_CY, 22)
            if ts >= DUR_VOO_COMETA + DUR_POUSO:
                self.mudar(self.FECHADA)
        elif self.estado == self.ABRINDO and ts >= DUR_ABRIR:
            self.mudar(self.SURGINDO)
        elif self.estado == self.SURGINDO and ts >= DUR_SUBIR + DUR_EXPANDIR:
            self.mudar(self.MENSAGEM)
        elif self.estado == self.MENSAGEM and ts >= ATRASO_DIGITACAO:
            self.mensagem.atualizar(dt)
        elif self.estado == self.PEDIDO and not self._estourou and ts >= ESPERA_GUARDAR + DUR_GUARDAR * 0.95:
            self._estourou = True                 # o bilhete entra no coracao do buque
            ax, ay, esc = self._buque_pose()
            alvo = (ax, ay - self._anel(esc)[2])
            self.particulas.faiscar(*alvo, n=24)
            self.particulas.explodir(*alvo, n=30)

        if self.cartinha is not None:
            self.cartinha.atualizar(dt)
        alvo = 1.0 if self.cartinha is not None else 0.0
        self.foco += (alvo - self.foco) * limitar(dt * 6.0)

        if self.estado in (self.COMETA,) + self.CARTA:
            alvo = 1.0
        elif self.estado == self.PEDIDO:
            alvo = 1.0 if ts < ESPERA_GUARDAR + DUR_GUARDAR * 0.6 else 0.0
        else:
            alvo = 0.0
        self.foco_carta += (alvo - self.foco_carta) * limitar(dt * 3.0)
        alvo = 1.0 if self.estado == self.FECHADA else 0.0
        self.alfa_instrucao += (alvo - self.alfa_instrucao) * limitar(dt * 4.0)

        ativo_comecar = self.estado == self.CONVITE and self.t_estado > 1.0
        self.botao_comecar.atualizar(dt, self.mouse, ativo_comecar)
        self.botao_continuar.atualizar(dt, self.mouse, self.aparicao_continuar() > 0.6)
        em_cima = self.aceitar_ativo() and rect_botao_px().collidepoint(self.mouse)
        self.foco_botao += ((1.0 if em_cima else 0.0) - self.foco_botao) * limitar(dt * 12.0)
        self.cadentes.atualizar(dt, self.estado in (self.CONVITE, self.GALAXIA, self.BUQUE, self.PEDIDO))

        brilhos = None
        if self.estado in self.CENA_FINAL:
            ax, ay, esc = self._buque_pose()
            for i, atraso in enumerate(Buque.ATRASO_FLORACAO):
                if not self.flores[i] and self.t_buque >= 3.0 + atraso:
                    self.flores[i] = True
                    self.particulas.faiscar(*self.buque.posicao_tulipa(i, ax, ay, self.t, esc), n=9)
            if self.estado in (self.BUQUE, self.PEDIDO) and self.t_buque > 2.0:
                brilhos = (COLUNAS * 0.08, COLUNAS * 0.92, LINHAS * 0.25, LINHAS * 0.95)
        self.particulas.atualizar(dt, brilhos, flutuar=self.estado == self.FECHADA,
                                  chover=self.estado in (self.SURGINDO, self.MENSAGEM, self.PEDIDO))
        self._atualizar_cursor()

    def _atualizar_cursor(self):
        mao = ((self.estado == self.CONVITE and self.t_estado > 1.0 and self.botao_comecar.contem(self.mouse))
               or (self.aparicao_continuar() > 0.6 and self.botao_continuar.contem(self.mouse))
               or (self.estado == self.FECHADA and self.rect_envelope_px().collidepoint(self.mouse))
               or (self.aceitar_ativo() and rect_botao_px().collidepoint(self.mouse)))
        if self.estado == self.GALAXIA and self.cartinha is None and self.t_estado >= INICIO_ESTRELAS:
            mao = mao or any(not a and self.constelacao.rect_px(i).collidepoint(self.mouse)
                             for i, a in enumerate(self.constelacao.achadas))
        if self.toque:
            mao = False
        if mao != self._cursor_mao:
            self._cursor_mao = mao
            try:
                pygame.mouse.set_cursor(pygame.SYSTEM_CURSOR_HAND if mao else pygame.SYSTEM_CURSOR_ARROW)
            except Exception:
                pass

    # ------------------------------------------------------------ buque (pose)
    def _buque_pose(self):
        """Base, escala e altura do buque: sobe do rodape e cresce (como o buque
        de letras do video) ate caber entre o titulo e o fim da tela."""
        maxima, ay_final, _ = self._buque_final()
        e = ease_out_cubic((self.t_buque - 0.8) / 3.2)
        escala = lerp(0.3, maxima, e)
        ay = ay_final + (1.0 - ease_out_cubic((self.t_buque - 0.4) / 1.6)) * 30
        return COLUNAS / 2.0, ay, escala

    def _buque_final(self):
        """(escala final, pe do buque, topo do coracao) quando o buque terminou de
        crescer. No retrato sobra altura: o buque desce um pouco e a galaxia
        fica no ceu, entre o titulo e o coracao."""
        maxima = min(1.0, (COLUNAS - 4) / 56.0)
        topo = self.fim_titulo_final / float(CELULA) + 2.0
        _, sy, dy = self._anel(maxima)
        acima = dy + 0.72 * sy
        folga = (LINHAS + 1) - topo - acima - 3 * maxima
        ay_final = LINHAS + 1 if folga <= 0 else topo + acima + folga * (0.75 if RETRATO else 0.5)
        return maxima, ay_final, ay_final - acima

    @staticmethod
    def _anel(esc):
        """Coracao de coracoezinhos que emoldura o buque: (largura, altura,
        distancia do pe do buque ate o centro do coracao)."""
        return (min(40.0 * esc, COLUNAS * 0.44), 36.0 * esc * (1.2 if RETRATO else 1.0), 36.0 * esc)

    def _galaxia_no_buque(self):
        """(centro y, escala, brilho) da galaxia quando o buque ja esta na tela."""
        _, _, topo_coracao = self._buque_final()
        fim_titulo = self.fim_titulo_final / float(CELULA)
        vao = topo_coracao - fim_titulo
        altura = 2.0 * self.galaxia.raio * Galaxia.INCLINACAO
        if RETRATO and vao > altura * 0.5:
            return fim_titulo + vao / 2.0, min(0.85, vao * 0.8 / altura), 0.7
        return self.galaxia.cy, 0.85, 0.32

    # ------------------------------------------------------------ carta (geometria)
    def _geometria(self):
        """Onde ficam envelope e bilhete neste instante (como no site da carta)."""
        t, ts = self.t, self.t_estado
        env = dict(cy=ENV_CY, esc=1.0, brilho=1.0, abertura=0.0, selo=1.0)
        luz = 0.0
        if self.estado == self.FECHADA:
            env["cy"] += math.sin(t * 1.6) * 0.7
        elif self.estado == self.ABRINDO:
            p = ease_out_cubic(ts / DUR_ABRIR)
            env["cy"] += math.sin(t * 1.6) * 0.7 * (1.0 - p)
            env["abertura"] = p
            env["selo"] = 1.0 - limitar(ts / 0.25)
            luz = 0.9 * p
        else:
            env["abertura"] = 1.0
            env["selo"] = 0.0

        x0, y0, _, _, cxi = caixa_envelope(ENV_CX, env["cy"], ENV_L, ENV_A)
        bil = dict(frente=False, limpeza=0.0, visivel=True,
                   rect=(cxi, y0 + 3, BILHETE_DENTRO_L, BILHETE_DENTRO_A))
        if self.estado in (self.SURGINDO, self.MENSAGEM, self.PEDIDO):
            ts3 = ts if self.estado == self.SURGINDO else DUR_SUBIR + DUR_EXPANDIR
            y_fora = y0 - BILHETE_DENTRO_A
            if ts3 < DUR_SUBIR:                           # sai de dentro do envelope
                p = ease_out_cubic(ts3 / DUR_SUBIR)
                bil["rect"] = (cxi, lerp(y0 + 3, y_fora, p), BILHETE_DENTRO_L, BILHETE_DENTRO_A)
                luz = 0.9 + 0.1 * math.sin(t * 6.0)
            else:                                         # vem para frente e cresce
                bruto = limitar((ts3 - DUR_SUBIR) / DUR_EXPANDIR)
                q = ease_out_cubic(bruto)
                nx, ny, nw, nh = NOTA_FINAL
                bil["frente"] = True
                bil["rect"] = (lerp(cxi, nx + nw // 2, q), lerp(y_fora, ny, q),
                               lerp(BILHETE_DENTRO_L, nw, q), lerp(BILHETE_DENTRO_A, nh, q))
                bil["limpeza"] = limitar((bruto - 0.35) / 0.5)
                env["cy"] = lerp(ENV_CY, ENV_CY + 12, q)
                env["esc"] = lerp(1.0, 0.8, q)
                env["brilho"] = lerp(1.0, 0.45, q)
                luz = 0.9 * (1.0 - q)
        if self.estado == self.PEDIDO:
            # o bilhete encolhe ate o coracao do buque; o envelope sai por baixo
            g = ease_out_cubic((ts - ESPERA_GUARDAR) / DUR_GUARDAR)
            ax, ay, esc = self._buque_pose()
            alvo = (ax, ay - self._anel(esc)[2] - 4.5, 9, 9)
            bil["rect"] = tuple(lerp(a, b, g) for a, b in zip(bil["rect"], alvo))
            bil["limpeza"] = 1.0 - limitar(g * 1.6)
            bil["visivel"] = (ts - ESPERA_GUARDAR) < DUR_GUARDAR * 0.95
            env["cy"] = lerp(ENV_CY + 12, max(ENV_CY + 70, LINHAS + 40), g)   # sai da tela
            env["brilho"] = lerp(0.45, 0.3, g)
        _, y_topo, _, _, _ = caixa_envelope(ENV_CX, env["cy"], ENV_L * env["esc"], ENV_A * env["esc"])
        return env, bil, luz, (cxi, y_topo)

    # ------------------------------------------------------------ desenho
    def desenhar(self, tela):
        g = self.grade
        tinta, papel = g.tinta, g.papel
        g.limpar()
        ts, t = self.t_estado, self.t
        medir = MEDIDOR.marca if MEDIDOR else (lambda nome: None)
        self.ceu.desenhar(tinta, t)
        medir("ceu")

        if self.estado == self.CONVITE:
            desenhar_lua_e_planeta(tinta, t, ease_out_cubic(ts / 1.5))
            self.cadentes.desenhar(tinta)
            ccx, cy0, cw, ch = self.cartao_convite
            e = ease_out_cubic(ts / 0.9)
            desenhar_cartao_noturno(tinta, ccx, cy0 + (1 - e) * 6, lerp(12, cw, e), lerp(8, ch, e), t)
            self.botao_comecar.desenhar_grade(tinta, ease_out_cubic((ts - 1.0) / 0.7), t)

        elif self.estado == self.CHUVA:
            fim = ease_out_cubic((ts - (DUR_CHUVA - 2.2)) / 2.2)
            self.chuva.desenhar(tinta, 1.0 - 0.6 * fim)
            for nome, a, b in (("3", 1.2, 2.3), ("2", 2.4, 3.5), ("1", 3.6, 4.7),
                               ("link", 4.9, 6.7), ("nome", 6.9, 9.8)):
                if a <= ts < b:
                    alfa = limitar((ts - a) / 0.25) * limitar((b - ts) / 0.35)
                    self.palavras[nome].desenhar(tinta, t, alfa)
            if fim > 0:                                     # as letras viram estrelas
                self.galaxia.desenhar(tinta, t, forma=0.0, brilho=fim * 0.8, coracao=0.0)

        elif self.estado == self.GALAXIA:
            forma = ease_out_cubic(ts / 3.0)
            desenhar_lua_e_planeta(tinta, t, ease_out_cubic(ts / 2.0))
            self.cadentes.desenhar(tinta)
            self.galaxia.desenhar(tinta, t, forma=forma, coracao=ease_out_cubic((ts - 1.5) / 1.5))
            self.constelacao.desenhar(tinta, t, ease_out_cubic((ts - INICIO_ESTRELAS) / 1.0))
            self.botao_continuar.desenhar_grade(tinta, self.aparicao_continuar(), t)
            if self.foco > 0.01:                            # o ceu escurece atras da cartinha
                k = int(255 * (1.0 - 0.6 * self.foco))
                tinta.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            if self.cartinha is not None:
                g.area_papel = self.cartinha.desenhar_grade(tinta, papel)
                g.usa_papel = self.cartinha.abertura() > 0.85

        else:                                               # buque, carta e pedido
            self._desenhar_cena_buque(tinta)
            if self.foco_carta > 0.01:                      # o buque recua atras da carta
                k = int(255 * (1.0 - 0.62 * self.foco_carta))
                tinta.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            self.particulas.desenhar_fundo(tinta, self._visibilidade_chuva
                                           if self.estado == self.PEDIDO else None)
            self._desenhar_carta(tinta, papel)
        medir("cena")
        self.particulas.desenhar(tinta)
        medir("particulas")
        g.compor(tela)
        medir("compor")
        self._desenhar_textos(tela)
        medir("textos")

    def _desenhar_cena_buque(self, tinta):
        t, tb = self.t, self.t_buque
        recuo = ease_out_cubic(tb / 1.6)
        astros = 1.0
        if RETRATO and self.estado == self.PEDIDO:     # no retrato abrem espaco para a pergunta
            astros = 1.0 - limitar((self.t_estado - 0.8) / 1.0)
        desenhar_lua_e_planeta(tinta, t, astros)
        self.cadentes.desenhar(tinta)
        gy, gesc, gbri = self._galaxia_no_buque()
        self.galaxia.desenhar(tinta, t, escala=lerp(1.0, gesc, recuo), brilho=lerp(1.0, gbri, recuo),
                              coracao=1.0 - recuo, cy=lerp(self.galaxia.cy, gy, recuo))
        self.constelacao.desenhar(tinta, t, 1.0 - recuo, alfa_linhas=1.0 - recuo)
        ax, ay, esc = self._buque_pose()
        self._desenhar_coracao_de_coracoes(tinta, ax, ay, esc)
        self.buque.desenhar(tinta, ax, ay, t, self.flores, esc)

    def _visibilidade_chuva(self, x, y):
        """No pedido a chuva de coracoes so aparece fora do coracao do buque."""
        ax, _, esc = self._buque_pose()
        sx = self._anel(esc)[0]
        return limitar((abs(x - ax) - sx - 3.0) / 4.0) * limitar((y - self.fim_titulo_final / CELULA) / 6.0)

    def _desenhar_luz(self, tinta, centro, intensidade):
        """Brilho magico que escapa do envelope aberto."""
        nivel = int(round(limitar(intensidade) * 24))
        if nivel == 0:
            return
        luz = self._luzes.get(nivel)
        if luz is None:
            luz = self.luz_base.copy()
            k = int(255 * nivel / 24)
            luz.fill((k, k, k), special_flags=pygame.BLEND_RGB_MULT)
            self._luzes[nivel] = luz
        tinta.blit(luz, luz.get_rect(center=centro), special_flags=pygame.BLEND_RGB_ADD)

    def _desenhar_carta(self, tinta, papel):
        t, ts = self.t, self.t_estado
        g = self.grade
        if self.estado == self.COMETA:
            if ts < DUR_VOO_COMETA:
                self.cometa.desenhar_voo(tinta, ts)
            else:                                           # o cometa pousa e vira envelope
                p = limitar((ts - DUR_VOO_COMETA) / DUR_POUSO)
                e = ease_out_cubic(p)
                self.cometa.desenhar_clarao(tinta, (1.0 - p) ** 1.5)
                desenhar_envelope(tinta, ENV_CX, ENV_CY, ENV_L * lerp(0.15, 1.0, e),
                                  ENV_A * lerp(0.15, 1.0, e), 0.0, 1.0, e, t)
            return
        if self.estado not in self.CARTA + (self.PEDIDO,):
            return
        env, bil, luz, topo = self._geometria()
        self._desenhar_luz(tinta, topo, luz)
        conteudo = None
        if not bil["frente"]:
            def conteudo():
                desenhar_bilhete(tinta, None, *bil["rect"], 0.0, t)
        if self.estado != self.PEDIDO or env["cy"] - ENV_A * 1.2 < LINHAS:   # (com a aba aberta)
            desenhar_envelope(tinta, ENV_CX, env["cy"], ENV_L * env["esc"], ENV_A * env["esc"],
                              env["abertura"], env["brilho"], env["selo"], t, conteudo)
        if bil["frente"] and bil["visivel"]:
            g.area_papel = desenhar_bilhete(tinta, papel, *bil["rect"], bil["limpeza"], t)
            g.usa_papel = bil["limpeza"] > 0
        desenhar_botao_aceitar(tinta, papel, self.aparicao_aceitar(), self.foco_botao, t)

    def _desenhar_coracao_de_coracoes(self, tinta, ax, ay, esc):
        """Coracao grande feito de coracoezinhos em volta das tulipas, com um
        brilho que corre pela borda; no pedido todos batem juntos (tum-tum)."""
        alfa = ease_out_cubic((self.t_buque - 3.4) / 1.4)
        if alfa <= 0.02:
            return
        sx, sy, dy = self._anel(esc)
        cx, cy = ax, ay - dy
        n = 34
        onda = (self.t * 7.0) % n
        batida = (self.estado == self.PEDIDO and self.t_estado > INICIO_PERGUNTA
                  and (self.t * 1.25) % 1.0 < 0.16)
        for i in range(n):
            if (i + 0.5) / n > alfa:
                continue
            x, y = ponto_coracao(2 * math.pi * i / n)
            perto = abs(((i - onda + n / 2) % n) - n / 2) < 1.5
            if batida:
                spr = sprite_coracao(1, (255, 90, 140))
            else:
                spr = sprite_coracao(1 if perto else 0, (255, 130, 176) if perto else (236, 40, 90))
            w, h = spr.get_size()
            tinta.blit(spr, (int(cx + x * sx) - w // 2, int(cy + y * sy) - h // 2))

    def _desenhar_textos(self, tela):
        ts, t = self.t_estado, self.t
        if self.estado == self.CONVITE:
            if ts > 0.6:
                self.titulo_convite.desenhar(tela, ts - 0.6, t, onda=2.0)
            if ts > 1.4:
                self.subtitulo.desenhar(tela, (LARGURA // 2, self.subtitulo_y), limitar((ts - 1.4) / 0.6))
            self.botao_comecar.desenhar_rotulo(tela, ease_out_cubic((ts - 1.0) / 0.7), t)
        elif self.estado == self.GALAXIA:
            completa = self.constelacao.t_completa
            alfa = ease_out_cubic((ts - 2.0) / 1.5)
            alfa *= 1.0 - 0.4 * ease_out_cubic((ts - INICIO_ESTRELAS) / 1.0)    # cede espaco as estrelas
            alfa *= 1.0 - self.foco
            if completa is not None:                    # a constelacao vira a estrela da cena
                alfa *= 1.0 - limitar((ts - completa) / 1.2)
            self.orbita.desenhar(tela, t, alfa)
            achadas = sum(self.constelacao.achadas)
            if self.cartinha is None and completa is None and ts >= INICIO_ESTRELAS + 0.8:
                a = limitar((ts - INICIO_ESTRELAS - 0.8) / 0.8) * (1.0 - self.foco)
                self.dica_estrelas.desenhar(tela, (LARGURA // 2, ALTURA - 66), a * (0.6 + 0.4 * math.sin(t * 2.5)))
                self.contadores[achadas].desenhar(tela, (LARGURA // 2, ALTURA - 38), a)
            if completa is not None and self.cartinha is None:
                self.rotulo_constelacao.desenhar(tela, ts - completa - 0.4, t, atraso=0.05, onda=1.5,
                                                 aura=70, brilho=0.12)
                a = limitar((ts - completa - 1.6) / 0.8)
                for texto, y in self.dica_constelacao:
                    texto.desenhar(tela, (LARGURA // 2, y), a)
                self.botao_continuar.desenhar_rotulo(tela, self.aparicao_continuar(), t)
            if self.cartinha is not None:
                self.cartinha.desenhar_texto(tela, t)
        elif self.estado in self.CENA_FINAL:
            if self.estado != self.PEDIDO:
                self.titulo_final.desenhar(tela, self.t_buque - 2.0, t, onda=6.0, alfa=1.0 - self.foco_carta)
            if self.alfa_instrucao > 0.01:
                pisca = 0.35 + 0.65 * (0.5 + 0.5 * math.sin(t * 3.0))
                instrucao = self.instrucao_toque if self.toque else self.instrucao_mouse
                instrucao.desenhar(tela, (LARGURA // 2, ALTURA - 42), self.alfa_instrucao * pisca)
            if self.estado == self.MENSAGEM and ts >= ATRASO_DIGITACAO:
                self.mensagem.desenhar(tela, t)
            aparicao = self.aparicao_aceitar()
            if aparicao > 0.01:
                self.rotulo_aceitar.desenhar(tela, 99.0, t, alfa=aparicao,
                                             escala=lerp(0.6, 1.0, aparicao) * (1.0 + 0.08 * self.foco_botao),
                                             brilho=0.35 * self.foco_botao)
            if self.estado == self.PEDIDO:
                if self.camada_mensagem is not None and ts < ESPERA_GUARDAR:
                    self.camada_mensagem.set_alpha(int(255 * (1.0 - ts / ESPERA_GUARDAR)))
                    tela.blit(self.camada_mensagem, (0, 0))
                self.pergunta.desenhar(tela, ts - INICIO_PERGUNTA, t, onda=6.0)
                a = limitar((ts - INICIO_PERGUNTA - 3.0) / 1.0)
                y = ALTURA - 34 - 24 * (len(self.legenda) - 1)
                for texto in self.legenda:
                    texto.desenhar(tela, (LARGURA // 2, y), a)
                    y += 24


# =============================================================================
# NAVEGADOR / CELULAR (igual a carta)
# =============================================================================
JS_PONTEIRO = """
(function () {
  if (window.cartaPronto) return;
  window.cartaPronto = true;
  window.cartaPonteiro = "";
  window.addEventListener("pointerdown", function (e) {
    var c = document.getElementById("canvas");      // o do jogo (ha outros na pagina)
    if (!c) return;
    var r = c.getBoundingClientRect();
    if (!r.width || !r.height) return;
    window.cartaPonteiro = ((e.clientX - r.left) * c.width / r.width) + "," +
                           ((e.clientY - r.top) * c.height / r.height);
  }, true);
})();
"""


def _janela():
    import platform
    return platform.window


def preparar_navegador():
    if not NO_NAVEGADOR:
        return
    try:
        janela = _janela()
        janela.eval(JS_PONTEIRO)
        janela.document.body.style.touchAction = "none"
        janela.document.body.style.background = "#08061a"
    except Exception:
        pass


def ajustar_canvas():
    if not NO_NAVEGADOR:
        return
    try:
        janela = _janela()
        canvas = janela.document.getElementById("canvas")
        w, h = float(canvas.clientWidth), float(canvas.clientHeight)
        if w <= 0 or h <= 0 or abs(w / h - LARGURA / ALTURA) > 0.01:
            janela.window_resize()
    except Exception:
        pass


def avisar_que_carregou():
    if not NO_NAVEGADOR:
        return
    try:
        _janela().eval("window.cartaPronta && window.cartaPronta()")
    except Exception:
        pass


def posicao_do_clique(evento):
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
    if "--retrato" in sys.argv:
        return True
    if NO_NAVEGADOR:
        try:
            janela = _janela()
            return float(janela.innerHeight) > float(janela.innerWidth) * 1.05
        except Exception:
            return False
    return False


def linhas_extras_retrato():
    for arg in sys.argv:
        if arg.startswith("--extras="):
            return int(arg.split("=", 1)[1])
    if NO_NAVEGADOR:
        try:
            janela = _janela()
            w, h = float(janela.innerWidth), float(janela.innerHeight)
            return int(600 * h / w / CELULA) - 100
        except Exception:
            return 0
    return 0


def detectar_toque():
    if "--toque" in sys.argv:
        return True
    if NO_NAVEGADOR:
        try:
            return bool(_janela().matchMedia("(pointer: coarse)").matches)
        except Exception:
            return False
    return False


# =============================================================================
# LOOP PRINCIPAL
# =============================================================================
class Medidor:
    """Mede quanto tempo cada parte do quadro leva e imprime a media no
    console a cada 2 s. Liga com ?medir no endereco (ou --medir no PC)."""

    def __init__(self):
        self.soma, self.quadros = {}, 0
        self.inicio = self._t = time.perf_counter()

    def comeco(self):
        self._t = time.perf_counter()

    def marca(self, nome):
        agora = time.perf_counter()
        self.soma[nome] = self.soma.get(nome, 0.0) + (agora - self._t)
        self._t = agora

    def quadro(self, estado):
        self.quadros += 1
        agora = time.perf_counter()
        if agora - self.inicio >= 2.0:
            partes = " ".join("%s=%.1f" % (k, 1000.0 * v / self.quadros) for k, v in self.soma.items())
            print("[medir] %s fps=%.0f ms: %s" % (estado, self.quadros / (agora - self.inicio), partes))
            self.soma, self.quadros, self.inicio = {}, 0, agora


MEDIDOR = None


def pedir_medicao():
    if "--medir" in sys.argv:
        return True
    if NO_NAVEGADOR:
        try:
            return "medir" in str(_janela().location.search)
        except Exception:
            return False
    return False


async def main():
    global MEDIDOR
    preparar_navegador()
    if pedir_medicao():
        MEDIDOR = Medidor()
    pygame.display.init()
    pygame.font.init()
    retrato = detectar_retrato()
    configurar_tela(retrato, linhas_extras_retrato() if retrato else 0)
    tela = pygame.display.set_mode((LARGURA, ALTURA))
    pygame.display.set_caption(TITULO_JANELA)
    ajustar_canvas()
    relogio = pygame.time.Clock()
    cena = GalaxiaDeAmor(detectar_toque())

    espera_giro = 0.0
    avisou = False
    rodando = True
    while rodando:
        dt = min(relogio.tick(FPS) / 1000.0, 1.0 / 10.0)
        for evento in pygame.event.get():
            if evento.type == pygame.QUIT:
                rodando = False
            elif evento.type == pygame.KEYDOWN and evento.key == pygame.K_ESCAPE and not NO_NAVEGADOR:
                rodando = False
            else:
                cena.tratar_evento(evento)

        espera_giro += dt
        if NO_NAVEGADOR and espera_giro >= 0.5:
            espera_giro = 0.0
            retrato = detectar_retrato()
            if retrato != RETRATO:
                foto = cena.instantaneo()
                configurar_tela(retrato, linhas_extras_retrato() if retrato else 0)
                tela = pygame.display.set_mode((LARGURA, ALTURA))
                _cache_sprites.clear()
                cena = GalaxiaDeAmor(cena.toque)
                cena.restaurar(foto)
            ajustar_canvas()

        if MEDIDOR:
            MEDIDOR.comeco()
        cena.atualizar(dt)
        if MEDIDOR:
            MEDIDOR.marca("atualizar")
        cena.desenhar(tela)
        pygame.display.flip()
        if MEDIDOR:
            MEDIDOR.marca("flip")
            MEDIDOR.quadro(cena.estado)
        if not avisou:
            avisar_que_carregou()
            avisou = True
        await asyncio.sleep(0)

    pygame.quit()


if __name__ == "__main__":
    asyncio.run(main())
