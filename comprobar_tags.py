#!/usr/bin/env python3
"""Comprueba que todo enlace de Amazon de Chollo Voltio lleva la etiqueta de afiliado de su canal.

Etiquetas de la marca (todas en la misma cuenta de Amazon Afiliados):
    chollovoltioweb-21   la web chollovoltio.es (botones «Ver en Amazon», cesta, salida /ir/), Telegram y redes
    chollovoltiotg-21    la que llevaba Telegram antes de juntarlas; solo en mensajes ya publicados
    chollovoltio-21      la búsqueda del catálogo (AMAZON_TAG de GitHub); no sale en enlaces públicos nuevos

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

TAG_WEB = "chollovoltioweb-21"  # = sitio/src/core/afiliado.ts
TAG_TELEGRAM = TAG_WEB  # = publicar.py; una sola etiqueta para toda la marca
TAG_TELEGRAM_ANTES = "chollovoltiotg-21"  # mensajes ya publicados
TAG_BUSQUEDA = "chollovoltio-21"  # = variable AMAZON_TAG de GitHub
TAGS_MARCA = {TAG_WEB, TAG_TELEGRAM_ANTES, TAG_BUSQUEDA}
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
                    # Las etiquetas llevan letras: «2026-12-21» es una fecha, no una etiqueta.
                    if et not in TAGS_MARCA and not et.replace("-", "").isdigit():
                        errores.append(f"{rel}:{n}: etiqueta {et} (las de Chollo Voltio: {', '.join(sorted(TAGS_MARCA))})")
    return errores


def descargar(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (comprobar-etiquetas)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", errors="ignore")


def revisar_texto(nombre, texto, validas):
    """Cada enlace de Amazon del texto debe llevar una de las etiquetas válidas de su canal."""
    errores = []
    enlaces = ENLACE_AMAZON.findall(texto)
    for e in enlaces:
        tags = EN_ENLACE.findall(e)
        if not tags:
            errores.append(f"{nombre}: enlace sin etiqueta: {e[:120]}")
        for t in tags:
            if t not in validas:
                errores.append(f"{nombre}: etiqueta {t} en {e[:120]}")
    return errores, len(enlaces)


PAGINAS = [("https://chollovoltio.es/", {TAG_WEB}), ("https://chollovoltio.es/mejores", {TAG_WEB}),
           # los mensajes de Telegram anteriores al 16/12 llevan chollovoltio-21 y siguen valiendo
           ("https://t.me/s/CholloVoltio", {TAG_TELEGRAM, TAG_TELEGRAM_ANTES, TAG_BUSQUEDA})]


def revisar_vivo():
    errores = []
    paginas = list(PAGINAS)
    try:  # además, la primera ficha de chollo de la portada (allí están los botones de compra y cesta)
        ficha = re.search(r'href="(/chollo/[^"#?]+)"', descargar(PAGINAS[0][0]))
        if ficha:
            paginas.append(("https://chollovoltio.es" + ficha.group(1), {TAG_WEB}))
    except Exception:
        pass
    for url, validas in paginas:
        try:
            texto = descargar(url)
        except Exception as e:  # una caída puntual no debe ocultar lo demás
            errores.append(f"{url}: no se pudo descargar ({e})")
            continue
        e, n = revisar_texto(url, texto, validas)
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
        sys.exit(f"{len(unicos)} problemas con las etiquetas de afiliado")
    print("OK: cada canal con su etiqueta")


if __name__ == "__main__":
    main(sys.argv[1:])
