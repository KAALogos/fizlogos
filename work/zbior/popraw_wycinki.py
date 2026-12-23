# Poprawione wycinki rysunków ze zbioru CKE 2015, którym automatyczna ekstrakcja ucięła opisy osi, jednostki,
# wymiary lub etykiety. Uruchamiać po ekstrakcja.py / dopisz_rysunki.py, a przed do_portalu.py. Skrypt idempotentny.
# Użycie: python work/zbior/popraw_wycinki.py [ścieżka do PDF zbioru]
import sys
from pathlib import Path
import pymupdf
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PDF = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "work/zbior/zrodlo/CKE_2015_zbior_zadan_fizyka_PR.pdf"
# Opisy, których brakuje albo są ucięte już w samym PDF: (x, y linii bazowej, tekst, rozmiar w pt, kursywa).
DOPISKI = {
    "z30_4.png": [(139, 396, "a", 13, True), (316, 442, "III", 12, False)],
    "z103_1.png": [(221, 329, "x", 12, True)],
    "z181_1.png": [(224, 130, "I", 11, True), (324, 217, "U", 11, True), (265.5, 217, "U", 9, True)],
    "z160_1.png": [(367, 163, "mieszadło", 11, False), (384, 196, "płyta", 11, False)],
    "z74_2_3.png": [(462, 390, "ciężarek", 10, False)],
}
# Wycinki po zawężeniu prostokąta dostają przycięte białe marginesy.
PRZYTNIJ = {"z6_1.png", "z8_1_3.png", "z9_2_2.png", "z14_1_2.png", "z101_1.png", "z139_3_4.png", "z157_2_3.png",
            "z160_3_2.png", "z21_1_2.png", "z26_2.png", "z62_4_5.png", "z193_2_4.png"}

# (katalog ekstrakcji, plik, strona, prostokąt w punktach PDF, dpi, obszary do zamalowania)
WYCINKI = [
    ("work/zbior/z1-22", "z2_1.png", 6, (134, 360, 466, 558), 144, []),
    ("work/zbior/z1-22", "z2_2_2.png", 7, (126, 240, 473, 447), 144, []),
    ("work/zbior/z1-22", "z5_1.png", 202, (80, 94, 524, 196), 144, []),
    ("work/zbior/z1-22", "z8_1.png", 10, (236, 320, 396, 440), 144, []),
    ("work/zbior/z1-22", "z8_1_2.png", 203, (68, 546, 232, 708), 144, []),
    ("work/zbior/z1-22", "z9_1.png", 10, (72, 604, 474, 796), 144, []),
    ("work/zbior/z1-22", "z9_2_3.png", 205, (69, 157, 258, 262), 144, []),
    ("work/zbior/z1-22", "z9_3_2.png", 205, (69, 425, 258, 529), 144, [(69, 524, 108, 529), (122, 524, 258, 529)]),
    ("work/zbior/z1-22", "z10_2_1.png", 11, (446, 509, 548, 632), 150, [(446, 628, 470, 632)]),
    ("work/zbior/z1-22", "z10_2_2.png", 354, (72, 68, 290, 345), 144, []),
    ("work/zbior/z1-22", "z10_2_3.png", 206, (72, 317, 290, 590), 144, []),
    ("work/zbior/z1-22", "z19_2.png", 17, (408, 84, 520, 180), 144, []),
    ("work/zbior/z1-22", "z19_2_2.png", 355, (69, 615, 178, 706), 144, []),
    ("work/zbior/z23-33", "z23_1_2.png", 20, (220, 414, 408, 562), 144, []),
    ("work/zbior/z23-33", "z23_3_3.png", 21, (168, 126, 374, 246), 144, []),
    ("work/zbior/z23-33", "z23_4_4.png", 217, (74, 72, 338, 252), 144, []),
    ("work/zbior/z23-33", "z26_1.png", 358, (68, 188, 384, 313), 144, []),
    ("work/zbior/z23-33", "z26_1_3.png", 220, (68, 176, 384, 280), 144, []),
    ("work/zbior/z23-33", "z31_3_3.png", 33, (145, 76, 430, 211), 144, []),
    ("work/zbior/z23-33", "z33_1.png", 35, (103, 268, 492, 383), 144, []),
    ("work/zbior/z34-52", "z35_1.png", 38, (90, 180, 181, 295), 144, []),
    ("work/zbior/z34-52", "z35_1_2.png", 38, (230, 181, 330, 295), 144, []),
    ("work/zbior/z34-52", "z35_1_3.png", 38, (388, 184, 500, 295), 144, []),
    ("work/zbior/z34-52", "z40_1.png", 44, (320, 84, 551, 202), 144, []),
    ("work/zbior/z34-52", "z46_1.png", 47, (92, 493, 456, 558), 144, []),
    ("work/zbior/z34-52", "z46_2_2.png", 47, (408, 653, 517, 766), 144, []),
    ("work/zbior/z34-52", "z47_1.png", 48, (70, 210, 252, 307), 144, []),
    ("work/zbior/z34-52", "z47_1_2.png", 48, (290, 208, 486, 310), 144, []),
    ("work/zbior/r1.3", "z58_1.png", 59, (124, 74, 482, 280), 144, []),
    ("work/zbior/r1.3", "z59_2.png", 59, (145, 597, 384, 714), 144, []),
    ("work/zbior/r1.3", "z59_2_2.png", 368, (74, 469, 312, 590), 144, []),
    ("work/zbior/r1.3", "z62_1_2.png", 62, (78, 331, 444, 476), 144, []),
    ("work/zbior/r1.3", "z62_1_3.png", 63, (90, 76, 444, 222), 144, []),
    ("work/zbior/r1.3", "z62_1_4.png", 369, (68, 160, 332, 304), 144, []),
    ("work/zbior/r1.3", "z64_1.png", 66, (164, 82, 434, 188), 144, []),
    ("work/zbior/z68-86", "z69_1.png", 73, (70, 398, 392, 606), 144, []),
    ("work/zbior/z68-86", "z75_2_2.png", 374, (76, 182, 340, 409), 144, []),
    ("work/zbior/z68-86", "z75_2_3.png", 255, (68, 452, 340, 680), 144, []),
    ("work/zbior/z68-86", "z79_3_2.png", 80, (156, 70, 416, 356), 144, []),
    ("work/zbior/z68-86", "z81_1.png", 81, (168, 364, 276, 503), 144, []),
    ("work/zbior/z68-86", "z81_1_2.png", 81, (316, 366, 424, 503), 144, []),
    ("work/zbior/z68-86", "z82_3_2.png", 376, (75, 449, 302, 623), 144, []),
    ("work/zbior/z68-86", "z85_1.png", 84, (156, 368, 394, 566), 144, []),
    ("work/zbior/z68-86", "z86_1.png", 85, (145, 129, 412, 317), 144, []),
    ("work/zbior/z87-100", "z89_1.png", 87, (90, 74, 359, 262), 144, []),
    ("work/zbior/z87-100", "z89_3_2.png", 266, (86, 594, 222, 732), 144, []),
    ("work/zbior/z87-100", "z89_3_3.png", 266, (220, 585, 370, 732), 144, []),
    ("work/zbior/z87-100", "z89_3_4.png", 266, (368, 592, 506, 732), 144, []),
    ("work/zbior/z87-100", "z92_1.png", 89, (194, 528, 418, 696), 144, []),
    ("work/zbior/z87-100", "z93_1.png", 91, (158, 298, 428, 471), 144, []),
    ("work/zbior/z87-100", "z94_2.png", 93, (72, 322, 517, 540), 144, []),
    ("work/zbior/z87-100", "z97_1.png", 97, (170, 66, 404, 248), 144, []),
    ("work/zbior/z87-100", "z98_1.png", 98, (458, 90, 524, 280), 144, [(458, 90, 470, 280)]),
    ("work/zbior/r1.5a", "z108_3_2.png", 109, (300, 234, 544, 372), 144, []),
    ("work/zbior/r1.5a", "z113_2_3.png", 112, (244, 339, 486, 470), 144, []),
    ("work/zbior/r1.5a", "z119_1_2.png", 116, (108, 78, 508, 208), 144, []),
    ("work/zbior/r1.5a", "z119_1_4.png", 287, (68, 624, 325, 762), 144, []),
    ("work/zbior/r1.5a", "z120_1.png", 117, (80, 73, 386, 300), 144, []),
    ("work/zbior/r1.5b", "z122_3.png", 389, (70, 68, 505, 404), 150, []),
    ("work/zbior/r1.5b", "z123_2.png", 120, (58, 125, 532, 628), 144, []),
    ("work/zbior/r1.5b", "z123_3.png", 390, (60, 82, 533, 587), 144, [(60, 581, 250, 587)]),
    ("work/zbior/r1.5b", "z123_3_2.png", 291, (58, 288, 540, 776), 144, []),
    ("work/zbior/r1.5b", "z124_1.png", 121, (436, 140, 502, 229), 144, []),
    ("work/zbior/r1.5b", "z124_1_3.png", 121, (80, 447, 432, 596), 144, []),
    ("work/zbior/r1.5b", "z129_1.png", 127, (134, 257, 432, 475), 144, []),
    ("work/zbior/r1.5b", "z129_1_3.png", 395, (74, 84, 397, 394), 144, []),
    ("work/zbior/r1.5b", "z131_2_2.png", 131, (68, 276, 536, 462), 144, []),
    ("work/zbior/r1.5b", "z131_3_2.png", 131, (68, 516, 536, 701), 144, []),
    ("work/zbior/r1.5b", "z131_3_3.png", 301, (68, 408, 536, 584), 144, []),
    ("work/zbior/r1.5b", "z136_0.png", 137, (95, 147, 500, 262), 150, []),
    ("work/zbior/r1.5b", "z136_4.png", 308, (71, 333, 510, 553), 144, []),
    ("work/zbior/r1.5b", "z138_1_5.png", 141, (104, 124, 200, 264), 144, []),
    ("work/zbior/r1.5b", "z138_1_6.png", 141, (321, 154, 468, 316), 144, []),
    ("work/zbior/r1.5b", "z138_1_7.png", 141, (104, 381, 200, 521), 144, []),
    ("work/zbior/r1.5b", "z138_1_8.png", 141, (321, 411, 469, 572), 144, []),
    ("work/zbior/r1.5b", "z138_1_9.png", 401, (70, 237, 370, 386), 144, []),
    ("work/zbior/r1.5b", "z138_2_2.png", 311, (68, 661, 268, 762), 144, []),
    ("work/zbior/r1.5b", "z139_1.png", 142, (70, 645, 355, 755), 144, []),
    ("work/zbior", "z148_1.png", 151, (410, 418, 520, 526), 144, []),
    ("work/zbior", "z149_1_2.png", 405, (65, 440, 225, 600), 144, []),
    ("work/zbior", "z152_1_4.png", 321, (68, 70, 222, 254), 144, []),
    ("work/zbior", "z154_1_2.png", 157, (173, 292, 391, 375), 144, []),
    ("work/zbior", "z154_2_4.png", 157, (181, 647, 402, 737), 144, []),
    ("work/zbior", "z159_3_2.png", 163, (166, 242, 404, 367), 144, []),
    ("work/zbior", "z165_1.png", 173, (73, 422, 445, 682), 144, []),
    ("work/zbior/r1.7", "z167_1.png", 176, (79, 226, 298, 388), 144, []),
    ("work/zbior/r1.7", "z167_1_2.png", 176, (307, 192, 484, 388), 144, []),
    ("work/zbior/r1.7", "z176_3.png", 414, (80, 86, 297, 214), 144, []),
    ("work/zbior/r1.7", "z180_1.png", 184, (133, 160, 474, 274), 144, []),
    ("work/zbior/r1.7", "z181_1_2.png", 185, (102, 325, 491, 547), 144, []),
    ("work/zbior/r1.7", "z182_3.png", 187, (98, 560, 452, 746), 144, []),
    ("work/zbior/r1.7", "z184_2.png", 190, (100, 250, 496, 468), 144, []),
    ("work/zbior/r1.7", "z184_2_3.png", 342, (75, 113, 345, 200), 144, [(312, 110, 336, 119)]),
    ("work/zbior/r1.8", "z189_1_2.png", 345, (68, 125, 478, 311), 144, [(68, 108, 140, 128)]),
    ("work/zbior/r1.8", "z191_1.png", 196, (152, 587, 443, 728), 144, []),
    ("work/zbior/r1.8", "z191_2_2.png", 197, (104, 160, 486, 300), 144, []),
    ("work/zbior/r1.8", "z191_2_4.png", 417, (72, 523, 440, 658), 144, []),
    ("work/zbior/r1.8", "z191_2_6.png", 347, (72, 376, 440, 512), 144, []),
    ("work/zbior/z68-86", "z74_2_3.png", 76, (248, 378, 531, 497), 144, []),
    ("work/zbior/z68-86", "z80_1.png", 80, (183.5, 541.5, 425, 760.0), 144, []),
    ("work/zbior/z87-100", "z90_1.png", 88, (180, 380, 364.5, 502.5), 144, []),
    ("work/zbior", "z163_4_4.png", 171, (170, 103.0, 409.0, 199.0), 144, []),
    ("work/zbior", "z153_2_3.png", 156, (104.0, 221.0, 467.0, 497), 144, []),
    ("work/zbior/z34-52", "z47_2_3.png", 238, (338.0, 516.5, 518.0, 635), 144, [(338, 619, 418, 640), (431, 619, 520, 640), (338, 625.5, 520, 640), (416, 621.8, 427.3, 640)]),
    ("work/zbior/z1-22", "z8_1_3.png", 204, (75.0, 361, 253.0, 461.0), 144, []),
    ("work/zbior/z1-22", "z9_2_2.png", 353, (67.5, 199, 294.5, 288), 144, []),
    ("work/zbior/z1-22", "z14_1_2.png", 210, (75.0, 456, 223.0, 550.0), 144, []),
    ("work/zbior/r1.5a", "z101_1.png", 102, (179.5, 179.0, 427.0, 357), 144, []),
    ("work/zbior/r1.5b", "z139_3_4.png", 313, (69.0, 470, 451.5, 733), 144, []),
    ("work/zbior", "z157_2_3.png", 324, (67.5, 333, 395.5, 524), 144, []),
    ("work/zbior", "z160_3_2.png", 409, (64.0, 321, 401.0, 515.0), 144, []),
    ("work/zbior/z1-22", "z21_1_2.png", 214, (68.0, 134, 303.0, 315), 144, []),
    ("work/zbior/z23-33", "z26_2.png", 358, (67.5, 441, 326.5, 535.0), 144, []),
    ("work/zbior/r1.8", "z191_1_2.png", 347, (75.0, 69.5, 471.5, 171), 144, [(317, 165, 332, 172)]),
    ("work/zbior/r1.3", "z62_4_4.png", 370, (69.0, 101, 246.0, 172), 144, []),
    ("work/zbior/r1.3", "z62_4_5.png", 247, (69.0, 268, 246.0, 326), 144, []),
    ("work/zbior/z68-86", "z79_2_2.png", 258, (410, 518.0, 528.5, 627), 144, []),
    ("work/zbior/r1.8", "z193_2_4.png", 348, (67.5, 651, 231.5, 767.0), 144, []),
    ("work/zbior/z1-22", "z22_1.png", 19, (144.0, 525.0, 429.5, 794.5), 144, [(140, 520, 300, 539)]),
    ("work/zbior/z1-22", "z6_1.png", 9, (67.5, 534, 473.0, 615.5), 144, []),
    ("work/zbior/z23-33", "z30_4.png", 31, (136, 386.0, 480.0, 562.5), 144, []),
    ("work/zbior/r1.5a", "z103_1.png", 104, (198.0, 318.0, 528.5, 397.0), 144, []),
    ("work/zbior/r1.7", "z181_1.png", 185, (193.0, 122.5, 335.0, 222.5), 144, []),
    ("work/zbior", "z160_1.png", 164, (165.0, 67.0, 453.0, 213.0), 144, [(366, 152, 420, 169), (383, 185, 415, 201)]),
]

doc = pymupdf.open(PDF)
for katalog, plik, strona, rect, dpi, maski in WYCINKI:
    z, clip = dpi / 72, pymupdf.Rect(*rect)
    strony = pymupdf.open()
    strony.insert_pdf(doc, from_page=strona - 1, to_page=strona - 1)
    page = strony[0]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=clip, alpha=False)
    for m in maski:
        pix.set_rect((pymupdf.Rect(*m) * pymupdf.Matrix(z, z)).irect, (255, 255, 255))
    cel = ROOT / katalog / "rysunki" / plik
    pix.save(cel)
    if plik in DOPISKI or plik in PRZYTNIJ:
        im = Image.open(cel).convert("RGB")
        rys = ImageDraw.Draw(im)
        for x, y, tekst, pt, kursywa in DOPISKI.get(plik, []):
            font = ImageFont.truetype("timesi.ttf" if kursywa else "times.ttf", round(pt * z))
            rys.text(((x - clip.x0) * z, (y - clip.y0) * z), tekst, fill=(0, 0, 0), font=font, anchor="ls")
        if plik in PRZYTNIJ:
            x0, y0, x1, y1 = ImageChops.difference(im, Image.new("RGB", im.size, (255, 255, 255))).getbbox()
            im = im.crop((max(x0 - 8, 0), max(y0 - 8, 0), min(x1 + 8, im.width), min(y1 + 8, im.height)))
        im.save(cel)
print("poprawiono", len(WYCINKI))
