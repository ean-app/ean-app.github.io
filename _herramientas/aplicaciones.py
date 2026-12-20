r"""
Aplicaciones físicas de Ean para la web: la foto de la tarjeta nevera del manual y las piezas de Lander.

La foto sale de 04_identidad-visual/09_manual-pdf/Links/aplicaciones y se escribe en assets/img/aplicaciones/ en WebP.

    python _herramientas/aplicaciones.py
"""
import os
from PIL import Image

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fuente = os.path.join(raiz, '..', '04_identidad-visual', '09_manual-pdf', 'Links', 'aplicaciones')
salida = os.path.join(raiz, 'assets', 'img', 'aplicaciones')
os.makedirs(salida, exist_ok=True)

FOTOS = {}     # nombre en la web: (fichero, lado largo en px); ahora no va ninguna foto del manual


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
    'tote-blanca-detras': ('r18b.png', 1200),   # la misma sin «lo que entra, se come»
    'tote-verde-delante': ('r20.png', 1200),
    'tote-verde-detras': ('r21.png', 1200),
    'visita-delante': ('r19.png', 700),
    'visita-detras': ('r24.png', 700),
    'visita-nevera-delante': ('r23.png', 900),
    'visita-nevera-detras': ('r22.png', 900),
}
# El 20/12 llegaron las versiones definitivas (WeTransfer y SVG de Lander): los carteles con el QR real y las tarjetas
# y la bolsa blanca con el QR y el sello de Google Play (Google Sans, ahora libre en Google Fonts). Se renderizan con
# _originales_wetransfer/ver20/render.py en png20/; la bolsa verde no cambió y sigue saliendo de png/.
NUEVAS = {'cartel-entrada', 'cartel-salida', 'tote-blanca', 'tote-blanca-detras', 'visita-delante', 'visita-detras',
          'visita-nevera-delante', 'visita-nevera-detras'}
originales = os.path.join(raiz, '_originales_wetransfer', 'png')
if os.path.isdir(originales):
    for nombre, (f, alto) in PIEZAS.items():
        carpeta = originales + '20' if nombre in NUEVAS else originales
        im = Image.open(os.path.join(carpeta, f))
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
        if nombre.startswith('tote'):   # las bolsas se recortan a su silueta: así las dos miden lo mismo de ancho en la web
            im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
        im = im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)
        ruta = os.path.join(salida, nombre + '.webp')
        im.save(ruta, quality=86, method=6)
        print(nombre, im.size, os.path.getsize(ruta) // 1024, 'KB')
