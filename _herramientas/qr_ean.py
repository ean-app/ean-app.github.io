# Ean, el QR de la web (20/12/2026): el QR definitivo SIN el icono de la app, en negro,
# que lleva a https://ean-app.github.io. Es el mismo que va en las piezas
# (04_identidad-visual/08_aplicaciones/cartel/v2/_scripts/qr_web_logo.py); el de con icono
# se queda para las piezas donde no se ve el icono de la app.
# En la web va sin margen blanco alrededor: la página blanca hace de margen.
#
#   python _herramientas/qr_ean.py
#
# Antes de guardar lo descodifica con OpenCV y se niega a guardar uno que no se lea.
import os
import segno, cv2, numpy as np
from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "https://ean-app.github.io"
TINTA = "#000000"

m = [[1 if c else 0 for c in r] for r in segno.make(URL, error="h", boost_error=False, micro=False).matrix]
n = len(m)

rects = []
for y in range(n):
    x = 0
    while x < n:
        if m[y][x]:
            e = x
            while e + 1 < n and m[y][e + 1]: e += 1
            rects.append((x, y, e - x + 1))
            x = e + 1
        else:
            x += 1

# comprobar: se pinta con margen (el lector lo necesita) y se lee
S, Q = 20, 4
img = Image.new("RGB", ((n + 2 * Q) * S,) * 2, "white"); d = ImageDraw.Draw(img)
for x, y, w in rects: d.rectangle([(x + Q) * S, (y + Q) * S, (x + Q + w) * S - 1, (y + Q + 1) * S - 1], fill="black")
leido = cv2.QRCodeDetector().detectAndDecode(cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR))[0]
assert leido == URL, f"no se lee: {leido!r}"

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" width="512" height="512" role="img" '
       f'aria-label="QR de la web de Ean"><g fill="{TINTA}" shape-rendering="crispEdges">'
       + "".join(f'<rect x="{x}" y="{y}" width="{w}" height="1"/>' for x, y, w in rects) + "</g></svg>\n")
open(os.path.join(RAIZ, "assets", "img", "qr-ean.svg"), "w", encoding="utf-8").write(svg)
print("qr-ean.svg guardado y comprobado:", URL)
