#!/usr/bin/env python3
"""Comprueba que todo enlace de Amazon de Chollo Voltio lleva la etiqueta de afiliado de la marca (chollovoltio-21).

Dos modos:
    python3 comprobar_tags.py --codigo   revisa el código del repo (web, Telegram, reels): ninguna otra etiqueta fija
    python3 comprobar_tags.py --vivo     descarga chollovoltio.es y t.me/s/CholloVoltio y revisa cada enlace publicado

Falla (código de salida 1) si algún enlace de Amazon sale sin etiqueta o con la de otra marca
(Chollesla usa tesla*-21 y Recetas freidoras*-21). El workflow «Comprobar etiquetas» lo lanza en cada cambio
y una vez al día; si falla, GitHub avisa por correo.

Solo biblioteca estándar.
"""
import re
import sys
import urllib.request
from pathlib import Path

TAG = "chollovoltio-21"  # el mismo valor que sitio/src/core/afiliado.ts y la variable AMAZON_TAG de GitHub
AQUI = Path(__file__).resolve().parent

# Etiquetas de Amazon (todas acaban en -21 en Amazon.es)
ETIQUETA = re.compile(r"(?<![\w-])([a-z0-9]+(?:-[a-z0-9]+)*-21)(?![\w-])")
# Etiqueta dentro de un enlace: tag=… o AssociateTag=… (también codificado en URL o en JSON)
EN_ENLACE = re.compile(r"(?:[?&]|&amp;|\\u0026|%26|%3F)(?:tag|AssociateTag)(?:=|%3D|\\u003d)([A-Za-z0-9-]+)")
ENLACE_AMAZON = re.compile(r"https?://(?:www\.)?amazon\.es/[^\s\"'<>\\]+")

# Archivos que comparten las 3 marcas y nombran a propósito las etiquetas de Chollesla y Recetas para SUS vídeos.
# Chollo Voltio no usa esas ramas (reels.py solo toma funciones auxiliares de reels_dia.py).
COMPARTIDOS = {"reels_dia.py", "fabrica/reales/montar.py"}
CARPETAS = ["sitio/src", "web", "fabrica", "."]
EXTENSIONES = {".py", ".ts", ".tsx", ".mjs", ".js", ".yml", ".yaml", ".jsonc"}


def revisar_codigo():
    """Busca etiquetas fijas distintas de la de la marca en el código que publica algo."""
    errores = []
    vistos = set()
    for carpeta in CARPETAS:
        base = AQUI / carpeta
        archivos = base.glob("*") if carpeta == "." else base.rglob("*")
        for f in archivos:
            rel = f.relative_to(AQUI).as_posix()
            if (not f.is_file() or f.suffix not in EXTENSIONES or rel in vistos or rel in COMPARTIDOS
                    or "node_modules" in rel or "/." in "/" + rel or "test" in f.name):
                continue
            vistos.add(rel)
            for n, linea in enumerate(f.read_text(encoding="utf-8", errors="ignore").splitlines(), 1):
                for et in ETIQUETA.findall(linea):
                    if et != TAG:
                        errores.append(f"{rel}:{n}: etiqueta {et} (debería ser {TAG})")
    return errores


def descargar(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (comprobar-etiquetas)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", errors="ignore")


def revisar_texto(nombre, texto):
    """Cada enlace de Amazon del texto debe llevar exactamente la etiqueta de la marca."""
    errores = []
    enlaces = ENLACE_AMAZON.findall(texto)
    for e in enlaces:
        tags = EN_ENLACE.findall(e)
        if not tags:
            errores.append(f"{nombre}: enlace sin etiqueta: {e[:120]}")
        for t in tags:
            if t != TAG:
                errores.append(f"{nombre}: etiqueta {t} en {e[:120]}")
    return errores, len(enlaces)


PAGINAS = ["https://chollovoltio.es/", "https://chollovoltio.es/mejores", "https://t.me/s/CholloVoltio"]


def revisar_vivo():
    errores = []
    paginas = list(PAGINAS)
    try:  # además, la primera ficha de chollo de la portada (allí están los botones de compra y cesta)
        ficha = re.search(r'href="(/chollo/[^"#?]+)"', descargar(PAGINAS[0]))
        if ficha:
            paginas.append("https://chollovoltio.es" + ficha.group(1))
    except Exception:
        pass
    for url in paginas:
        try:
            texto = descargar(url)
        except Exception as e:  # una caída puntual no debe ocultar lo demás
            errores.append(f"{url}: no se pudo descargar ({e})")
            continue
        e, n = revisar_texto(url, texto)
        print(f"{url}: {n} enlaces de Amazon, {len(e)} con problema")
        errores += e
    return errores


def main(args):
    if not args or args[0] not in ("--codigo", "--vivo"):
        sys.exit(__doc__)
    errores = revisar_codigo() if args[0] == "--codigo" else revisar_vivo()
    # Sin repetir líneas iguales (una página puede tener el mismo enlace 100 veces)
    unicos = list(dict.fromkeys(errores))
    for e in unicos[:50]:
        print(f"::error::{e}")
    if unicos:
        sys.exit(f"{len(unicos)} problemas con la etiqueta de afiliado (debe ser {TAG})")
    print(f"OK: todo con {TAG}")


if __name__ == "__main__":
    main(sys.argv[1:])
