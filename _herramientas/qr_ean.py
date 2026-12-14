# Ean, el QR de la app hecho de VERDAD: lleva a la ficha de Google Play y se
# dibuja con el lenguaje del glifo que diseñó Lander (04_identidad-visual/
# 08_aplicaciones/cartel/v2/qr_app): trazos rectos de un grueso, los tres ojos
# y el visor en las cuatro esquinas.
#
#   python _herramientas/qr_ean.py
#
# Cada módulo oscuro es un cuadrado más pequeño que su casilla y se une con sus
# vecinos oscuros de la derecha y de abajo: así los módulos se leen como trazos
# y entre trazo y trazo queda aire, como en el glifo. El lector solo mira el
# centro de cada casilla, así que el QR sigue siendo el mismo. Al final el
# script lo descodifica con OpenCV y con zbar y se niega a guardar uno que no
# se lea.
import os, sys
import segno
from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "https://play.google.com/store/apps/details?id=com.ean.app"
TINTA = "#171718"
GRUESO = 0.76      # grueso del trazo, en módulos (el resto es aire). Medido: con 0,66 OpenCV fallaba la mitad
AIRE = 3           # módulos entre el código y el visor
VISOR_LARGO = 5    # largo de cada brazo del visor, en módulos


def piezas(m):
    """Rectángulos (x, y, w, h) en unidades de módulo, con el origen en el código."""
    n = len(m)
    osc = lambda x, y: 0 <= x < n and 0 <= y < n and m[y][x]
    ojo = lambda x, y: (x < 7 and y < 7) or (x >= n - 7 and y < 7) or (x < 7 and y >= n - 7)
    r, e = [], (1 - GRUESO) / 2
    for y in range(n):
        for x in range(n):
            if not osc(x, y) or ojo(x, y):
                continue
            r.append((x + e, y + e, GRUESO, GRUESO))
            if osc(x + 1, y) and not ojo(x + 1, y):
                r.append((x + e, y + e, 1 + GRUESO, GRUESO))
            if osc(x, y + 1) and not ojo(x, y + 1):
                r.append((x + e, y + e, GRUESO, 1 + GRUESO))
            # cuatro oscuros en cuadro: se rellena el agujerito del medio, que
            # ensuciaba el dibujo (en el glifo no hay puntos blancos sueltos)
            if all(osc(x + i, y + j) and not ojo(x + i, y + j) for i in (0, 1) for j in (0, 1)):
                r.append((x + e, y + e, 1 + GRUESO, 1 + GRUESO))
    for ox, oy in [(0, 0), (n - 7, 0), (0, n - 7)]:
        # anillo de 7 como trazo, y el centro de 3 macizo
        r += [(ox + e, oy + e, 6 + GRUESO, GRUESO), (ox + e, oy + 6 + e, 6 + GRUESO, GRUESO),
              (ox + e, oy + e, GRUESO, 6 + GRUESO), (ox + 6 + e, oy + e, GRUESO, 6 + GRUESO),
              (ox + 2 + e, oy + 2 + e, 2 + GRUESO, 2 + GRUESO)]
    # visor: cuatro esquinas en L fuera del código
    a, L, g = -AIRE - GRUESO, VISOR_LARGO, GRUESO
    b = n + AIRE
    r += [(a, a, L, g), (a, a, g, L), (b + g - L, a, L, g), (b, a, g, L),
          (a, b, L, g), (a, b + g - L, g, L), (b + g - L, b, L, g), (b, b + g - L, g, L)]
    return r


def svg(r, n):
    lo = -AIRE - GRUESO
    lado = n + 2 * (AIRE + GRUESO)
    k = 512 / lado
    f = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
    rects = "".join(f'<rect x="{f((x - lo) * k)}" y="{f((y - lo) * k)}" width="{f(w * k)}" height="{f(h * k)}"/>' for x, y, w, h in r)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" '
            f'role="img" aria-label="QR de Ean en Google Play"><g fill="{TINTA}" shape-rendering="crispEdges">{rects}</g></svg>\n')


def pintar(r, n, px, margen_blanco=4):
    lo = -AIRE - GRUESO - margen_blanco
    lado = n + 2 * (AIRE + GRUESO + margen_blanco)
    k = px / lado
    im = Image.new("L", (px, px), 255)
    d = ImageDraw.Draw(im)
    for x, y, w, h in r:
        d.rectangle([(x - lo) * k, (y - lo) * k, (x - lo + w) * k - 1, (y - lo + h) * k - 1], fill=0)
    return im


def lee(im):
    import cv2, numpy as np
    from pyzbar.pyzbar import decode
    a = np.array(im)
    cv = cv2.QRCodeDetector().detectAndDecode(a)[0]
    zb = [x.data.decode() for x in decode(im)]
    return cv, zb


if __name__ == "__main__":
    qr = segno.make(URL, error="m", micro=False)
    m = [[bool(v) for v in fila] for fila in qr.matrix]
    n = len(m)
    r = piezas(m)
    print(f"versión {qr.version}, {n}×{n} módulos, error {qr.error}")
    from PIL import ImageFilter
    # zbar (el más parecido a los lectores de los móviles) tiene que leerlo
    # SIEMPRE; OpenCV, que es el más torpe con las imágenes pequeñas, al 90 %.
    cv_ok = zb_ok = total = 0
    for px in range(160, 900, 10):
        for borroso in (0, 1, 2):
            im = pintar(r, n, px)
            if borroso:
                im = im.filter(ImageFilter.GaussianBlur(borroso * px / 400))
            cv, zb = lee(im)
            cv_ok += cv == URL; zb_ok += URL in zb; total += 1
    print(f"  se lee: zbar {zb_ok}/{total}, OpenCV {cv_ok}/{total}")
    if zb_ok < total or cv_ok < 0.9 * total:
        sys.exit("No se lee lo bastante bien: no se guarda.")
    open(os.path.join(RAIZ, "assets/img/qr-ean.svg"), "w", encoding="utf-8", newline="\n").write(svg(r, n))
    pintar(r, n, 600, 2).save(os.path.join(os.path.dirname(RAIZ), "00_gestion", "qr_ean_google_play.png"))
    print("guardado assets/img/qr-ean.svg")
