r"""
Barri electrocutado para el 404, del vídeo del autor a dos vídeos cortos.

El dibujo (07_video/logo/entrega/2026-10-07/animaciones_app/04_barri_electrocutado_1x1.mp4, 1080x1080,
30 fps, fondo blanco) tiene fotogramas enteros en NEGRO mientras le cae el rayo. En la web la pantalla
entera se pone negra en esos mismos fotogramas: para que vaya clavado, Barri se reproduce como vídeo y la
página mira qué fotograma se está enseñando (requestVideoFrameCallback), en vez de adivinarlo con un reloj.

    ffmpeg -i 04_barri_electrocutado_1x1.mp4 -fps_mode passthrough <carpeta>/%03d.png
    python _herramientas/barri404.py <carpeta>

Escribe assets/video/barri404-entra.mp4 (una vez), assets/video/barri404-bucle.mp4 (en bucle, con la
costura fundida como en la app) y dice qué fotogramas de la entrada son negros: esa lista va en 404.html.
Mismo recorte, escala y fundido que app-ean/scripts/barri_estados_webp.py.
"""
import os
import subprocess
import sys
import tempfile
from PIL import Image

carpeta = sys.argv[1]
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
salida = os.path.join(raiz, 'assets', 'video')
CAJA, PRIMERO, COLA, ULTIMO, ESCALA, FUNDIDO = (290, 0, 790, 830), 7, 90, 150, 0.6, 10


def leer(n):
    im = Image.open(os.path.join(carpeta, f'{n:03d}.png')).convert('RGB').crop(CAJA)
    im = im.point(lambda v: 255 if v >= 250 else v)
    w, h = im.size
    return im.resize((int(w * ESCALA) // 2 * 2, int(h * ESCALA) // 2 * 2), Image.LANCZOS)


def negro(n):
    im = Image.open(os.path.join(carpeta, f'{n:03d}.png')).convert('L')
    return sum(im.getpixel(p) for p in [(5, 5), (1074, 5), (5, 1074), (1074, 1074)]) / 4 < 128


def video(frames, nombre):
    with tempfile.TemporaryDirectory() as tmp:
        for i, f in enumerate(frames):
            f.save(os.path.join(tmp, f'{i:03d}.png'))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(tmp, '%03d.png'),
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-g', '15',
                        '-movflags', '+faststart', '-an', os.path.join(salida, nombre)], check=True)
    print(nombre, len(frames), 'fotogramas', os.path.getsize(os.path.join(salida, nombre)), 'B')


t = [leer(n) for n in range(COLA, ULTIMO + 1)]
bucle = t[FUNDIDO:]
for j in range(FUNDIDO):
    i = len(bucle) - FUNDIDO + j
    bucle[i] = Image.blend(bucle[i], t[j], (j + 1) / (FUNDIDO + 1))
entra = [leer(n) for n in range(PRIMERO, COLA + FUNDIDO)]
video(entra, 'barri404-entra.mp4')
video(bucle, 'barri404-bucle.mp4')
print('negros en la entrada:', [n - PRIMERO for n in range(PRIMERO, COLA + FUNDIDO) if negro(n)])
