#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 530 (820x460).

Cena: o despertador de cabeceira da UI — parede azul-meia-noite com
estrelas e lua, relógio redondo de sinos sobre o criado-mudo e o diário
da noite pautado ao lado. No GIF, os ponteiros giram até a hora de
deitar sugerida (21:15, 6 ciclos para acordar às 06:30).
Dados reais da demo: média 6h58, dívida 10h18, jetlag social 101 min.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
W, H = 820, 460
FONTES = "/usr/share/fonts/truetype/dejavu/"


def fonte(nome, tamanho):
    return ImageFont.truetype(FONTES + nome, tamanho)


ESTRELAS = [(40, 36), (120, 70), (210, 30), (330, 56), (470, 34), (590, 64),
            (700, 40), (770, 96), (60, 140), (760, 180), (420, 96), (250, 110)]


def cena(hora, minuto):
    img = Image.new("RGB", (W, H), (29, 42, 68))
    d = ImageDraw.Draw(img)
    for x, y in ESTRELAS:
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(242, 231, 201))
    # lua crescente
    d.ellipse([728, 24, 784, 80], fill=(242, 231, 201))
    d.ellipse([744, 14, 796, 66], fill=(29, 42, 68))
    # diário da noite (direita)
    d.rounded_rectangle([452, 84, 786, 404], radius=10, fill=(247, 242, 223))
    for y in range(124, 404, 28):
        d.line([(452, y), (786, y)], fill=(185, 201, 214), width=1)
    d.line([(492, 84), (492, 404)], fill=(217, 138, 138), width=2)
    d.text((510, 96), "Diário da noite", font=fonte("DejaVuSerif-Bold.ttf", 25),
           fill=(44, 63, 99))
    linhas = [
        "30/11  23:10→06:40  7h00  93%",
        "01/12  23:25→06:35  6h20  88%",
        "02/12  22:55→06:30  7h20  97%",
        "03/12  23:40→06:45  6h00  85%",
        "05/12  00:45→09:00  7h50  95%",
        "07/12  22:50→06:25  7h23  97%",
    ]
    y = 140
    for linha in linhas:
        d.text((506, y), linha, font=fonte("DejaVuSansMono.ttf", 15),
               fill=(51, 48, 42))
        y += 30
    d.text((510, 332), "média 6h58 · dívida 10h18",
           font=fonte("DejaVuSerif-Italic.ttf", 17), fill=(138, 51, 36))
    d.text((510, 362), "jetlag social 101 min · nota 86,1",
           font=fonte("DejaVuSerif-Italic.ttf", 17), fill=(138, 51, 36))
    # criado-mudo
    d.rectangle([0, 404, W, H], fill=(122, 78, 38))
    d.rectangle([0, 404, W, 414], fill=(169, 116, 63))
    # despertador (esquerda)
    cx, cy, r = 218, 238, 128
    d.ellipse([cx - 138, cy - 168, cx - 52, cy - 112], fill=(232, 201, 106))
    d.ellipse([cx + 52, cy - 168, cx + 138, cy - 112], fill=(232, 201, 106))
    d.ellipse([cx - 10, cy - 182, cx + 10, cy - 162], fill=(215, 221, 226))
    d.line([(cx - 74, cy + 108), (cx - 92, cy + 158)], fill=(109, 39, 27), width=13)
    d.line([(cx + 74, cy + 108), (cx + 92, cy + 158)], fill=(109, 39, 27), width=13)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(247, 242, 223),
              outline=(138, 51, 36), width=20)
    for n in range(1, 13):
        ang = math.radians(n * 30)
        x = cx + math.sin(ang) * (r - 34)
        y = cy - math.cos(ang) * (r - 34)
        d.text((x, y), str(n), font=fonte("DejaVuSerif-Bold.ttf", 21),
               fill=(51, 48, 42), anchor="mm")
    ang_h = math.radians((hora % 12) * 30 + minuto * 0.5)
    ang_m = math.radians(minuto * 6)
    d.line([(cx, cy), (cx + math.sin(ang_h) * 62, cy - math.cos(ang_h) * 62)],
           fill=(51, 48, 42), width=11)
    d.line([(cx, cy), (cx + math.sin(ang_m) * 92, cy - math.cos(ang_m) * 92)],
           fill=(138, 51, 36), width=8)
    d.ellipse([cx - 11, cy - 11, cx + 11, cy + 11], fill=(138, 51, 36),
              outline=(51, 48, 42), width=3)
    d.text((cx, 428), "deite às 21:15 · acorde 06:30",
           font=fonte("DejaVuSerif-Italic.ttf", 18), fill=(242, 231, 201),
           anchor="mm")
    return img


def main():
    assets = RAIZ / "assets"
    assets.mkdir(exist_ok=True)
    cena(21, 15).save(assets / "print.png")
    # Ponteiros girando das 20:00 até 21:15 em 12 quadros.
    quadros = []
    for i in range(12):
        total = 20 * 60 + round(i * 75 / 11)
        quadros.append(cena(total // 60, total % 60))
    quadros[0].save(assets / "demo.gif", save_all=True,
                    append_images=quadros[1:], duration=240, loop=0)
    print("print.png e demo.gif gerados em", assets)


if __name__ == "__main__":
    main()
