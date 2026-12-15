"""Ean web: la política de seguridad (CSP) de cada página, calculada a partir de su propio código.

GitHub Pages no deja poner cabeceras, así que la política va en un <meta http-equiv>. Los scripts
en línea se permiten por su huella (sha256): si alguien colara un <script> en una página, el
navegador no lo ejecutaría. Se ejecuta solo al final de traducir.py, y a mano con:
    python _herramientas/seguridad.py
"""
import base64, hashlib, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGINAS = ["index.html", "404.html", "privacidad/index.html", "borrar-cuenta/index.html",
           "nueva-contrasena/index.html", "en/index.html", "en/privacy/index.html",
           "en/delete-account/index.html", "en/new-password/index.html",
           "cuenta-confirmada/index.html", "en/account-confirmed/index.html"]
SUPABASE = "https://gektywivruclrxbitvmv.supabase.co"
CDN = "https://cdn.jsdelivr.net"   # Matter.js (el pie) y supabase-js (las páginas de cuenta)
CUENTA = ("borrar-cuenta", "nueva-contrasena", "delete-account", "new-password")


def huellas(html):
    out = []
    for m in re.finditer(r"<script(\s[^>]*)?>(.*?)</script>", html, re.S):
        attrs, cuerpo = m.group(1) or "", m.group(2)
        if "src=" in attrs or "application/ld+json" in attrs:
            continue
        h = base64.b64encode(hashlib.sha256(cuerpo.encode("utf-8")).digest()).decode()
        out.append(f"'sha256-{h}'")
    return out


def politica(pagina, html):
    cuenta = pagina.split("/")[-2] in CUENTA if "/" in pagina else False
    connect = "'self'" + (f" {SUPABASE}" if cuenta else "")
    return "; ".join([
        "default-src 'self'",
        "script-src 'self' " + " ".join(huellas(html) + [CDN]),
        "style-src 'self' 'unsafe-inline'",      # los style="--c:0" de las baldas y demás variables
        "img-src 'self' data: blob:",
        "media-src 'self' blob:",
        "font-src 'self'",
        f"connect-src {connect}",
        "object-src 'none'",
        "frame-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "upgrade-insecure-requests",
    ])


def aplicar(pagina):
    ruta = os.path.join(RAIZ, pagina)
    html = open(ruta, encoding="utf-8").read()
    html = re.sub(r'\n\s*<meta http-equiv="Content-Security-Policy"[^>]*>', "", html)
    html = re.sub(r'\n\s*<meta name="referrer"[^>]*>', "", html)
    cuenta = any(c in pagina for c in CUENTA)
    ref = "no-referrer" if cuenta else "strict-origin-when-cross-origin"
    meta = (f'\n  <meta http-equiv="Content-Security-Policy" content="{politica(pagina, html)}">'
            f'\n  <meta name="referrer" content="{ref}">')
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + meta, 1)
    open(ruta, "w", encoding="utf-8", newline="\n").write(html)


def todo():
    for p in PAGINAS:
        aplicar(p)
    print("seguridad: CSP al día en", len(PAGINAS), "páginas")


if __name__ == "__main__":
    todo()
