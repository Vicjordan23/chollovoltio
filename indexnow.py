"""Avisa a Bing (y a los demás buscadores de IndexNow) de las páginas nuevas y retiradas de la web.

Uso: python indexnow.py https://dominio.es CLAVE estado.txt [--prueba]
- Lee el sitemap publicado y lo compara con `estado.txt` (las direcciones de la última vez). Sin estado, manda todas.
- La clave no es secreta: es la que se sirve en https://dominio.es/CLAVE.txt para demostrar que la web es nuestra.
- Google no usa IndexNow: allí las páginas siguen entrando por el sitemap.
Archivo igual en Chollesla, Chollo Voltio y Chollobrico: un cambio va en los tres.
"""
import html
import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

API = "https://api.indexnow.org/indexnow"
LOTE = 10000  # Máximo de direcciones por envío.


def pedir(url, datos=None):
    cabeceras = {"User-Agent": "Mozilla/5.0 (IndexNow)"}
    if datos is not None:
        cabeceras["Content-Type"] = "application/json; charset=utf-8"
        datos = json.dumps(datos).encode()
    with urllib.request.urlopen(urllib.request.Request(url, datos, cabeceras), timeout=60) as r:
        return r.status, r.read().decode("utf-8", "replace")


def direcciones(xml, sitio):
    """Páginas del sitemap que son de la web, sin repetir."""
    todas = (html.unescape(x.strip()) for x in re.findall(r"<loc>(.*?)</loc>", xml, re.S))
    return {u for u in todas if u == sitio or u.startswith(sitio + "/")}


def cambios(ahora, antes):
    """Nuevas y retiradas. Si falta más de la mitad del sitemap, algo va mal y no se da nada por retirado."""
    retiradas = antes - ahora if len(ahora) * 2 >= len(antes) else set()
    return sorted(ahora - antes) + sorted(retiradas)


def main(sitio, clave, estado, prueba=False):
    sitio, estado = sitio.rstrip("/"), pathlib.Path(estado)
    try:
        servida = pedir(f"{sitio}/{clave}.txt")[1].strip()
    except urllib.error.HTTPError:
        servida = ""
    if servida != clave and not prueba:
        print("La clave aún no está publicada; se intentará en la próxima vuelta.")
        return
    ahora = direcciones(pedir(f"{sitio}/sitemap.xml")[1], sitio)
    if not ahora:
        sys.exit("El sitemap no trae ninguna página de la web.")
    antes = set(estado.read_text("utf8").split()) if estado.exists() else set()
    enviar = cambios(ahora, antes)
    print(f"{len(ahora)} páginas en el sitemap, {len(enviar)} para avisar.")
    if prueba:
        return
    for i in range(0, len(enviar), LOTE):
        codigo, _ = pedir(API, {"host": sitio.split("//")[1], "key": clave, "keyLocation": f"{sitio}/{clave}.txt", "urlList": enviar[i : i + LOTE]})
        print("IndexNow responde", codigo)  # 200 o 202: recibido. Otro código es un error y para el proceso.
    estado.parent.mkdir(parents=True, exist_ok=True)
    estado.write_text("\n".join(sorted(ahora)), "utf8")


if __name__ == "__main__":
    main(*[a for a in sys.argv[1:] if a != "--prueba"], prueba="--prueba" in sys.argv)
