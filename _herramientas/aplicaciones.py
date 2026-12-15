r"""
Aplicaciones físicas de Ean para la web: las tarjetas en plano (las que se giran) y las fotos del manual.

Sale todo de 04_identidad-visual/09_manual-pdf/Links/aplicaciones (lo que ya va en el manual de identidad) y
se escribe en assets/img/aplicaciones/ en WebP. La tarjeta nevera es troquelada: su blanco de fuera se vuelve
transparente (relleno desde las esquinas) para que encima del verde se vea la silueta y no un rectángulo.

    python _herramientas/aplicaciones.py
"""
import os
from PIL import Image, ImageDraw

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fuente = os.path.join(raiz, '..', '04_identidad-visual', '09_manual-pdf', 'Links', 'aplicaciones')
salida = os.path.join(raiz, 'assets', 'img', 'aplicaciones')
os.makedirs(salida, exist_ok=True)

TARJETAS = {   # nombre en la web: (fichero, alto en px, troquelada)
    'nevera-delante': ('plano_nevera_delante.png', 760, True),
    'nevera-detras': ('plano_nevera_detras.png', 760, True),
    'recetas-delante': ('plano_blanca_delante.png', 760, False),
    'recetas-detras': ('plano_blanca_detras.png', 760, False),
    'coleccion-delante': ('plano_album_delante.png', 520, False),
    'coleccion-detras': ('plano_album_detras_con_pegatinas.png', 520, False),
}
FOTOS = {      # nombre en la web: (fichero, lado largo en px)
    'bolsa-calle': ('bolsa_calle.jpg', 1600),
    'iman-nevera': ('iman_nevera_foto.jpg', 1200),
    'tarjeta-nevera': ('nevera_mano_detras.jpg', 1200),
    'bolsa-detalle': ('bolsa_detalle.jpg', 1200),
    'iman-impresora': ('iman_imprimiendo.jpg', 1400),
    'coleccion-manos': ('album_manos.jpg', 1400),
    'recetas-mano': ('recetas_mano_h.jpg', 1400),
}


def troquel(im):
    im = im.convert('RGBA')
    w, h = im.size
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        ImageDraw.floodfill(im, p, (255, 255, 255, 0), thresh=6)
    return im


for nombre, (f, alto, corte) in TARJETAS.items():
    im = Image.open(os.path.join(fuente, f))
    im = troquel(im) if corte else im.convert('RGB')
    im = im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)
    ruta = os.path.join(salida, nombre + '.webp')
    im.save(ruta, quality=90, method=6)
    print(nombre, im.size, os.path.getsize(ruta) // 1024, 'KB')

for nombre, (f, lado) in FOTOS.items():
    im = Image.open(os.path.join(fuente, f)).convert('RGB')
    im.thumbnail((lado, lado), Image.LANCZOS)
    ruta = os.path.join(salida, nombre + '.webp')
    im.save(ruta, quality=82, method=6)
    print(nombre, im.size, os.path.getsize(ruta) // 1024, 'KB')

# ---- Las piezas de Lander del 15/12 (WeTransfer): dos carteles (PSD en CMYK, pasados a sRGB con su perfil),
# dos tarjetas de visita y dos bolsas (SVG con Murs Gothic, renderizados en el navegador con las fuentes de la web).
# Los originales viven en _originales_wetransfer/ (fuera de git); aquí solo se reducen a WebP.
PIEZAS = {     # nombre en la web: (png renderizado, alto en px)
    'cartel-entrada': ('cartel_entrada.png', 1500),
    'cartel-salida': ('cartel_salida.png', 1500),
    'tote-blanca': ('r18.png', 1200),
    'tote-verde-delante': ('r20.png', 1200),
    'tote-verde-detras': ('r21.png', 1200),
    'visita-delante': ('r19.png', 700),
    'visita-detras': ('r24.png', 700),
    'visita-nevera-delante': ('r23.png', 900),
    'visita-nevera-detras': ('r22.png', 900),
}
originales = os.path.join(raiz, '_originales_wetransfer', 'png')
if os.path.isdir(originales):
    for nombre, (f, alto) in PIEZAS.items():
        im = Image.open(os.path.join(originales, f))
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
        im = im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)
        ruta = os.path.join(salida, nombre + '.webp')
        im.save(ruta, quality=86, method=6)
        print(nombre, im.size, os.path.getsize(ruta) // 1024, 'KB')
