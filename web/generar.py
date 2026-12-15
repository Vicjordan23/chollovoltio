#!/usr/bin/env python3
"""Genera la web estática de Chollo Voltio a partir de catalogo.json (solo biblioteca estándar).

Uso:
  python3 web/generar.py            -> web/dist (lo que despliega Cloudflare Pages)
  python3 web/generar.py --vista    -> enlaces con index.html, para verla abriendo los archivos

Variables de entorno (en Cloudflare Pages > Settings > Variables; ninguna es secreta):
  SITIO              dominio con https y sin barra final (por defecto https://chollovoltio.es)
  AMAZON_TAG         etiqueta de afiliado (por defecto chollovoltio-21)
  TITULAR_NOMBRE, TITULAR_NIF, TITULAR_DIRECCION, TITULAR_EMAIL   datos del aviso legal
  CF_PAGES_BRANCH    lo pone Cloudflare; si no es main, la web sale con noindex (previews)
"""
import datetime
import html
import json
import os
import re
import shutil
import sys
import unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
SALIDA = AQUI / "dist"

NOMBRE = "Chollo Voltio"
SITIO = os.environ.get("SITIO", "https://chollovoltio.es").strip().rstrip("/")
TAG = os.environ.get("AMAZON_TAG", "").strip() or "chollovoltio-21"
RAMA = os.environ.get("WORKERS_CI_BRANCH") or os.environ.get("CF_PAGES_BRANCH") or "main"
INDEXAR = RAMA in ("main", "")
TELEGRAM = "https://t.me/CholloVoltio"
TIKTOK = "https://www.tiktok.com/@chollovoltio"
EMAIL = os.environ.get("TITULAR_EMAIL", "").strip() or "chollovoltio@gmail.com"
TITULAR = {k: os.environ.get("TITULAR_" + k.upper(), "").strip() for k in ("nombre", "nif", "direccion")}
AVISO_AMAZON = "En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos."
ACTUALIZADO_LEGAL = "15/12/2026"

# Umbrales de «chollo real», los mismos que Chollesla: al menos 10 % y 2 € menos que el precio de referencia.
MIN_PCT = 10
MIN_AHORRO = 200  # céntimos
MAX_PORTADA = 54

TEMAS = {  # grupo del catálogo -> (nombre en la web, frase para el título)
    "Carga": ("Cables de carga tipo 2", "cables de carga tipo 2 para coche eléctrico"),
    "Inflador": ("Infladores de neumáticos", "infladores de neumáticos portátiles"),
    "Aspirador": ("Aspiradores de coche", "aspiradores de coche sin cable"),
    "Cámara": ("Cámaras para coche", "cámaras para coche (dashcam)"),
    "Soporte móvil": ("Soportes de móvil", "soportes de móvil para coche"),
    "Cargador USB": ("Cargadores USB-C", "cargadores USB-C de mechero"),
    "Parasol": ("Parasoles", "parasoles de parabrisas"),
    "Maletero": ("Organizadores de maletero", "organizadores de maletero"),
    "Emergencia": ("Balizas V16", "balizas V16 conectadas"),
    "Nevera": ("Neveras para coche", "neveras portátiles para el coche"),
    "Funda asiento": ("Fundas de asiento", "fundas de asiento universales"),
    "Mascotas": ("Para viajar con perro", "fundas y protectores para viajar con perro"),
    "Organizador asiento": ("Organizadores de asiento", "organizadores para el respaldo del asiento"),
    "Accesorios de carga": ("Accesorios de carga", "bolsas, soportes y adaptadores para el cable de carga"),
    "Arrancador": ("Arrancadores de batería", "arrancadores de batería portátiles"),
    "Limpieza": ("Limpieza del coche", "productos de limpieza para el coche"),
    "Invierno": ("Antihielo e invierno", "fundas antihielo y accesorios de invierno"),
    "Martillo": ("Martillos de emergencia", "martillos rompecristales y cortacinturones"),
    "Luces interior": ("Luces de interior", "luces LED de interior para el coche"),
}
VISTA = False


# ---------- utilidades ----------

def esc(t):
    return html.escape(str(t), quote=True)


def slug(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def euros(c):
    e, s = divmod(int(c), 100)
    return f"{e:,}".replace(",", ".") + f",{s:02d} €"


def fecha_es(iso):
    try:
        d = datetime.date.fromisoformat(iso)
    except (TypeError, ValueError):
        return iso or ""
    return d.strftime("%d/%m/%Y")


def corto(t, maximo=78):
    """Título legible: corta en el primer separador fuerte y, si sigue largo, en una palabra."""
    t = re.sub(r"\s+", " ", t).strip()
    for sep in (" | ", " – ", " - ", ", ", " (", ": "):
        i = t.find(sep, 25)
        if 0 < i <= maximo:
            t = t[:i]
            break
    if len(t) > maximo:
        t = t[:maximo].rsplit(" ", 1)[0]
    return t.rstrip(" ,;:-(")


def limpio(t):
    return re.sub(r"\s+", " ", t).strip()


def afiliado(asin):
    return f"https://www.amazon.es/dp/{asin}?tag={TAG}"


def es_chollo(p):
    a = p.get("antes")
    if not a or a <= p["p"]:
        return False
    ahorro = a - p["p"]
    return ahorro >= MIN_AHORRO and ahorro * 100 / a >= MIN_PCT


def pct(p):
    return round((p["antes"] - p["p"]) * 100 / p["antes"])


def nombre_grupo(g):
    return TEMAS[g][0] if g in TEMAS else g


def ruta_grupo(g, general):
    return f"categoria/{slug(g)}/" if general else f"modelo/{slug(g)}/"


def ruta_ficha(p):
    palabras = slug(corto(p["titulo"], 60)).split("-")[:9]
    return f"chollo/{'-'.join(palabras)}-{p['asin'].lower()}/"


def enlace(desde, ruta):
    """Enlace relativo desde la página `desde` (ruta con barra final o '') a `ruta`."""
    sube = "../" * desde.count("/")
    destino = ruta
    if VISTA and (ruta == "" or ruta.endswith("/")):
        destino += "index.html"
    return (sube + destino) or "./"


def absoluta(ruta):
    return f"{SITIO}/{ruta}"


# ---------- piezas de HTML ----------

FECHA = ""


def cabeza(desde, titulo, descripcion, ruta, extra_ld=None, imagen=None, tipo="website"):
    r = lambda x: enlace(desde, x)
    robots = "index, follow, max-image-preview:large" if INDEXAR else "noindex, nofollow"
    ld = ""
    for bloque in extra_ld or []:
        ld += '<script type="application/ld+json">' + json.dumps(bloque, ensure_ascii=False).replace("</", "<\\/") + "</script>\n"
    imagen = imagen or absoluta("static/og.jpg")
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(titulo)}</title>
<meta name="description" content="{esc(descripcion)}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{esc(absoluta(ruta))}">
<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="{NOMBRE}">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="{esc(titulo)}">
<meta property="og:description" content="{esc(descripcion)}">
<meta property="og:url" content="{esc(absoluta(ruta))}">
<meta property="og:image" content="{esc(imagen)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070c18">
<link rel="icon" type="image/png" sizes="48x48" href="{r('static/favicon-48.png')}">
<link rel="apple-touch-icon" href="{r('static/apple-touch-icon.png')}">
<link rel="stylesheet" href="{r('estilo.css')}">
{ld}</head>
<body data-fecha="{FECHA}">
<header class="barra"><div class="ancho barra-in">
<a class="marca" href="{r('')}"><img src="{r('static/logo-96.png')}" width="44" height="44" alt=""><span>Chollo<b>Voltio</b></span></a>
<nav><a href="{r('')}#chollos">Chollos</a><a href="{r('')}#modelos">Por modelo</a><a href="{r('como-elegimos/')}">Cómo elegimos</a><a class="tg" href="{TELEGRAM}" rel="noopener">Telegram</a></nav>
</div></header>
<main>
<p class="ancho aviso-caducado">Los precios de esta página tienen más de un día y pueden haber cambiado: pulsa «Ver en Amazon» para ver el de hoy.</p>
"""


def pie(desde):
    r = lambda x: enlace(desde, x)
    return f"""</main>
<footer class="pie"><div class="ancho">
<p class="aviso"><strong>Enlaces de afiliado.</strong> {AVISO_AMAZON} Si compras desde un enlace de {NOMBRE} pagas lo mismo y nos llevamos una pequeña comisión.</p>
<p class="aviso">{NOMBRE} no es una web oficial de ninguna marca de coches. Los nombres de modelos y marcas solo indican compatibilidad. Los precios son de Amazon.es en la fecha indicada y pueden cambiar; manda el que veas en Amazon al comprar.</p>
<nav class="pie-links"><a href="{r('como-elegimos/')}">Cómo elegimos los chollos</a><a href="{r('aviso-legal/')}">Aviso legal</a><a href="{r('privacidad/')}">Privacidad</a><a href="{r('cookies/')}">Cookies</a><a href="{TELEGRAM}" rel="noopener">Telegram</a><a href="{TIKTOK}" rel="noopener">TikTok</a></nav>
<p class="mini">© {datetime.date.today().year} {NOMBRE} · Contacto: {esc(EMAIL)}</p>
</div></footer>
<script>{{const f=document.body.dataset.fecha;if(f){{const d=new Date(f+"T00:00:00");if((Date.now()-d.getTime())/864e5>2)document.body.classList.add("caducado")}}}}</script>
</body>
</html>
"""


def boton_amazon(p, clase="boton"):
    return (f'<a class="{clase}" href="{esc(afiliado(p["asin"]))}" rel="sponsored nofollow noopener" target="_blank">'
            f'Ver en Amazon</a>')


def precio_html(p):
    s = f'<span class="precio">{euros(p["p"])}</span>'
    if es_chollo(p):
        s += f' <s class="antes">{euros(p["antes"])}</s> <span class="pct">-{pct(p)} %</span>'
    return s


def tarjeta(desde, p):
    r = lambda x: enlace(desde, x)
    foto = esc(p.get("foto") or "")
    return f"""<article class="tarjeta">
<a class="foto" href="{r(ruta_ficha(p))}"><img src="{foto}" alt="{esc(corto(p['titulo']))}" loading="lazy" width="250" height="250"></a>
<div class="info">
<a class="chip" href="{r(ruta_grupo(p['grupo'], p['general']))}">{esc(nombre_grupo(p['grupo']))}</a>
<h3><a href="{r(ruta_ficha(p))}">{esc(corto(p['titulo']))}</a></h3>
<p class="precios">{precio_html(p)}</p>
{boton_amazon(p)}
</div>
</article>"""


def rejilla(desde, productos):
    return '<div class="rejilla">' + "\n".join(tarjeta(desde, p) for p in productos) + "</div>"


def migas(desde, pasos):
    r = lambda x: enlace(desde, x)
    partes = [f'<a href="{r(ruta)}">{esc(t)}</a>' if ruta is not None else f"<span>{esc(t)}</span>" for t, ruta in pasos]
    return '<nav class="migas" aria-label="Migas de pan">' + " › ".join(partes) + "</nav>"


def ld_migas(pasos):
    return {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": t, "item": absoluta(ruta or "")}
                            for i, (t, ruta) in enumerate(pasos) if ruta is not None or i == len(pasos) - 1],
    }


# ---------- páginas ----------

def escribir(ruta, contenido):
    destino = SALIDA / ruta / "index.html" if ruta.endswith("/") or ruta == "" else SALIDA / ruta
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(contenido, encoding="utf-8")


def ordenar_chollos(cat):
    return sorted((p for p in cat if es_chollo(p)), key=lambda p: (-pct(p), -(p["antes"] - p["p"])))


def portada(cat, grupos, fecha):
    chollos = ordenar_chollos(cat)[:MAX_PORTADA]
    modelos = [g for g, gen in grupos if not gen]
    temas = [g for g, gen in grupos if gen]
    cuenta = lambda g: sum(1 for p in cat if p["grupo"] == g)
    cuenta_ch = lambda g: sum(1 for p in cat if p["grupo"] == g and es_chollo(p))
    faq = [
        ("¿Qué cuenta como chollo en Chollo Voltio?",
         f"Solo marcamos como chollo un producto que hoy cuesta al menos un {MIN_PCT} % y {MIN_AHORRO // 100} € menos que el precio de referencia que muestra Amazon.es. El resto aparece con su precio de hoy, sin etiqueta de oferta."),
        ("¿De dónde salen los precios?",
         "De Amazon.es, consultados una vez al día. Debajo de cada precio verás la fecha. Amazon puede cambiarlo en cualquier momento: el que vale es el que ves en Amazon al comprar."),
        ("¿Para qué coches eléctricos hay accesorios?",
         "Tenemos accesorios a medida para " + ", ".join(modelos) + ", y accesorios que valen para cualquier eléctrico: cables de carga tipo 2, infladores, balizas V16, soportes de móvil y más."),
        ("¿Cuesta algo comprar desde aquí?",
         "No. Los enlaces son de afiliado de Amazon: pagas lo mismo y Chollo Voltio recibe una pequeña comisión que mantiene la web."),
    ]
    ld = [
        {"@context": "https://schema.org", "@type": "WebSite", "name": NOMBRE, "url": absoluta(""), "inLanguage": "es-ES"},
        {"@context": "https://schema.org", "@type": "Organization", "name": NOMBRE, "url": absoluta(""),
         "logo": absoluta("static/logo-512.png"), "email": EMAIL, "sameAs": [TELEGRAM, TIKTOK]},
        {"@context": "https://schema.org", "@type": "ItemList", "name": "Chollos de hoy en accesorios para coche eléctrico",
         "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": absoluta(ruta_ficha(p)), "name": corto(p["titulo"])}
                             for i, p in enumerate(chollos)]},
        {"@context": "https://schema.org", "@type": "FAQPage",
         "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]},
    ]
    titulo = "Chollos en accesorios para coche eléctrico | Chollo Voltio"
    desc = (f"{len(chollos)} chollos reales hoy en accesorios para coche eléctrico en Amazon.es: cables tipo 2, alfombrillas "
            f"para Kia EV3, BYD, Renault 5 y más. Solo descuentos de verdad (≥{MIN_PCT} % y ≥{MIN_AHORRO // 100} €).")
    h = cabeza("", titulo, desc, "", ld)
    lista_modelos = "".join(
        f'<a class="modelo" href="{enlace("", ruta_grupo(g, False))}"><strong>{esc(g)}</strong><span>{cuenta(g)} accesorios'
        + (f' · {cuenta_ch(g)} en chollo' if cuenta_ch(g) else "") + "</span></a>" for g in modelos)
    lista_temas = "".join(
        f'<a class="modelo" href="{enlace("", ruta_grupo(g, True))}"><strong>{esc(nombre_grupo(g))}</strong><span>{cuenta(g)} productos'
        + (f' · {cuenta_ch(g)} en chollo' if cuenta_ch(g) else "") + "</span></a>" for g in temas)
    h += f"""<section class="heroe"><div class="ancho heroe-in">
<div>
<h1>Chollos reales en accesorios para tu coche eléctrico</h1>
<p class="entradilla">Precios de Amazon.es revisados cada día. Solo llamamos chollo a lo que baja de verdad: al menos un {MIN_PCT} % y {MIN_AHORRO // 100} € menos.</p>
<p class="datos"><span><b>{len(chollos)}</b> chollos hoy</span><span><b>{len(cat)}</b> accesorios vigilados</span><span>Actualizado el <b>{fecha_es(fecha)}</b></span></p>
<p class="acciones"><a class="boton" href="#chollos">Ver los chollos</a><a class="boton secundario" href="{TELEGRAM}" rel="noopener">Avisos en Telegram</a></p>
</div>
<img class="heroe-logo" src="static/logo-300.webp" width="300" height="300" alt="Logotipo de Chollo Voltio: carrito con un rayo">
</div></section>
<section class="ancho" id="chollos">
<h2>Chollos de hoy</h2>
<p class="nota">Ordenados por descuento. Precio y precio de referencia de Amazon.es a {fecha_es(fecha)}.</p>
{rejilla("", chollos) if chollos else '<p>Hoy no hay ningún descuento que pase nuestro filtro. Mira los accesorios por modelo o apúntate al canal de Telegram para enterarte del próximo.</p>'}
</section>
<section class="ancho" id="modelos">
<h2>Accesorios por modelo</h2>
<div class="modelos">{lista_modelos}</div>
<h2>Para cualquier eléctrico</h2>
<div class="modelos">{lista_temas}</div>
</section>
<section class="ancho telegram">
<div><h2>Que no se te escape el próximo</h2><p>En el canal de Telegram publicamos los chollos según salen, con foto y precio. Gratis y sin registrarte.</p></div>
<a class="boton" href="{TELEGRAM}" rel="noopener">Unirme a @CholloVoltio</a>
</section>
<section class="ancho faq"><h2>Preguntas frecuentes</h2>
{''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq)}
</section>
"""
    escribir("", h + pie(""))
    return chollos


def pagina_grupo(cat, g, general, fecha):
    ruta = ruta_grupo(g, general)
    prods = [p for p in cat if p["grupo"] == g]
    prods.sort(key=lambda p: (not es_chollo(p), -(pct(p) if es_chollo(p) else 0), p["p"]))
    n_ch = sum(1 for p in prods if es_chollo(p))
    if general:
        nombre = nombre_grupo(g)
        h1 = f"{nombre} para coche eléctrico"
        titulo = f"{nombre} para coche eléctrico: precios hoy | {NOMBRE}"
        desc = f"{len(prods)} {TEMAS[g][1]} en Amazon.es con su precio de hoy ({fecha_es(fecha)})" + (f" y {n_ch} en chollo real." if n_ch else ".")
        pasos = [("Inicio", ""), ("Para cualquier eléctrico", None), (nombre, ruta)]
    else:
        h1 = f"Accesorios para {g}"
        titulo = f"Accesorios {g}: alfombrillas y más, precios hoy | {NOMBRE}"
        desc = f"{len(prods)} accesorios a medida para el {g} en Amazon.es con su precio de hoy ({fecha_es(fecha)})" + (f"; {n_ch} en chollo real." if n_ch else ".")
        pasos = [("Inicio", ""), ("Por modelo", None), (g, ruta)]
    ld = [ld_migas(pasos), {"@context": "https://schema.org", "@type": "CollectionPage", "name": h1, "url": absoluta(ruta),
                            "mainEntity": {"@type": "ItemList", "itemListElement": [
                                {"@type": "ListItem", "position": i + 1, "url": absoluta(ruta_ficha(p))} for i, p in enumerate(prods)]}}]
    h = cabeza(ruta, titulo, desc, ruta, ld)
    intro = (f"Productos de Amazon.es cuyo anuncio dice que son compatibles con el {g}. Comprueba siempre en Amazon el año y la versión de tu coche antes de comprar."
             if not general else "Accesorios que sirven para cualquier coche eléctrico.")
    h += f"""<div class="ancho">{migas(ruta, pasos)}
<h1>{esc(h1)}</h1>
<p class="entradilla">{esc(intro)} {len(prods)} productos, {n_ch} con descuento real hoy. Precios a {fecha_es(fecha)}.</p>
{rejilla(ruta, prods)}
</div>
"""
    escribir(ruta, h + pie(ruta))
    return ruta


def ficha(cat, p, fecha):
    ruta = ruta_ficha(p)
    r = lambda x: enlace(ruta, x)
    nombre = corto(p["titulo"])
    grupo_n = nombre_grupo(p["grupo"])
    ruta_g = ruta_grupo(p["grupo"], p["general"])
    pasos = [("Inicio", ""), (grupo_n, ruta_g), (nombre, ruta)]
    chollo = es_chollo(p)
    if chollo:
        titulo = f"{nombre[:60]} por {euros(p['p'])} (-{pct(p)} %) | {NOMBRE}"
        desc = f"Chollo: {nombre} a {euros(p['p'])} en Amazon.es, antes {euros(p['antes'])} (-{pct(p)} %). Precio comprobado el {fecha_es(p.get('f') or fecha)}."
    else:
        titulo = f"{nombre[:60]}: precio hoy | {NOMBRE}"
        desc = f"{nombre}: {euros(p['p'])} en Amazon.es, comprobado el {fecha_es(p.get('f') or fecha)}. Características y compatibilidad."
    fotos = [f for f in (p.get("fotos") or [p.get("foto")]) if f][:6]
    oferta = {"@type": "Offer", "price": f"{p['p'] / 100:.2f}", "priceCurrency": "EUR", "url": absoluta(ruta),
              "availability": "https://schema.org/InStock", "seller": {"@type": "Organization", "name": "Amazon.es"}}
    producto = {"@context": "https://schema.org", "@type": "Product", "name": nombre, "sku": p["asin"],
                "image": fotos, "description": (p.get("puntos") or [p["titulo"]])[0][:300], "offers": oferta}
    ld = [ld_migas(pasos), producto]
    h = cabeza(ruta, titulo, desc, ruta, ld, imagen=fotos[0] if fotos else None, tipo="product")
    perezosa = ' loading="lazy"'
    galeria = "".join(f'<img src="{esc(f)}" alt="{esc(nombre)}, foto {i + 1}" width="500" height="500"{perezosa if i else ""}>'
                      for i, f in enumerate(fotos))
    puntos = "".join(f"<li>{esc(limpio(x)[:400])}</li>" for x in (p.get("puntos") or [])[:6])
    compat = (f'<p class="compat">Según el anuncio, compatible con <a href="{r(ruta_g)}">{esc(p["grupo"])}</a>. '
              "Revisa en Amazon el año y la versión de tu coche.</p>") if not p["general"] else ""
    otros = [x for x in cat if x["grupo"] == p["grupo"] and x["asin"] != p["asin"]]
    otros.sort(key=lambda x: (not es_chollo(x), x["p"]))
    bloque_precio = f'<p class="precios grande">{precio_html(p)}</p>'
    if chollo:
        bloque_precio += f'<p class="ahorro">Te ahorras {euros(p["antes"] - p["p"])} frente al precio de referencia de Amazon.</p>'
    h += f"""<div class="ancho">{migas(ruta, pasos)}
<article class="ficha">
<div class="galeria" tabindex="0" aria-label="Fotos del producto">{galeria}</div>
<div class="ficha-info">
{'<span class="sello">Chollo real</span>' if chollo else ''}
<h1>{esc(nombre)}</h1>
{bloque_precio}
<p class="nota">Precio de Amazon.es comprobado el {fecha_es(p.get('f') or fecha)}. Puede cambiar; el válido es el que muestra Amazon al comprar.</p>
{boton_amazon(p, "boton grande")}
{compat}
<p class="mini">{AVISO_AMAZON}</p>
</div>
</article>
<section class="detalles"><h2>Lo que dice el vendedor</h2>
<p class="mini">Título completo en Amazon: {esc(p['titulo'])}</p>
<ul>{puntos}</ul>
</section>
{f'<section><h2>Más {esc(grupo_n if p["general"] else "accesorios para " + p["grupo"])}</h2>{rejilla(ruta, otros[:8])}</section>' if otros else ''}
</div>
"""
    escribir(ruta, h + pie(ruta))
    return ruta


def legal(ruta, titulo, cuerpo):
    pasos = [("Inicio", ""), (titulo, ruta)]
    h = cabeza(ruta, f"{titulo} | {NOMBRE}", f"{titulo} de {NOMBRE}.", ruta, [ld_migas(pasos)])
    h += f'<div class="ancho texto">{migas(ruta, pasos)}<h1>{esc(titulo)}</h1>{cuerpo}<p class="mini">Actualizado el {ACTUALIZADO_LEGAL}.</p></div>\n'
    escribir(ruta, h + pie(ruta))
    return ruta


def dato(v):
    return esc(v) if v else '<span class="pendiente">(pendiente de completar)</span>'


def paginas_legales():
    t = TITULAR
    rutas = []
    rutas.append(legal("como-elegimos/", "Cómo elegimos los chollos", f"""
<p>{NOMBRE} vigila cada día accesorios para coches eléctricos que se venden en Amazon.es: piezas a medida para modelos concretos (como el Kia EV3, los BYD o el Renault 5 E-Tech) y accesorios que sirven para cualquier eléctrico, como cables de carga tipo 2, infladores o balizas V16.</p>
<h2>Qué es un chollo real</h2>
<p>Un producto solo lleva la etiqueta de chollo si hoy cuesta <strong>al menos un {MIN_PCT} % y al menos {MIN_AHORRO // 100} € menos</strong> que el precio de referencia que muestra Amazon.es. No inventamos precios «antes» ni descuentos: si Amazon no da un precio de referencia, el producto sale con su precio de hoy y sin etiqueta.</p>
<h2>Cómo se actualiza</h2>
<p>Una vez al día consultamos Amazon.es y rehacemos la lista. Cada precio lleva la fecha en que se comprobó. Amazon y sus vendedores pueden cambiar precios y existencias en cualquier momento.</p>
<h2>Qué no hacemos</h2>
<ul><li>No publicamos opiniones ni puntuaciones inventadas.</li><li>No cobramos a las marcas por aparecer.</li><li>No somos una web oficial de ningún fabricante de coches.</li></ul>
<h2>Cómo se financia</h2>
<p>Con los enlaces de afiliado de Amazon. {AVISO_AMAZON} Tú pagas lo mismo.</p>
<p>Si ves un precio o una compatibilidad que no cuadra, escríbenos a {esc(EMAIL)}.</p>"""))
    rutas.append(legal("aviso-legal/", "Aviso legal", f"""
<h2>Titular</h2>
<p>En cumplimiento del artículo 10 de la Ley 34/2002 (LSSI), se informa de que esta web, {NOMBRE}, es de:</p>
<ul><li>Titular: {dato(t['nombre'])}</li><li>NIF: {dato(t['nif'])}</li><li>Dirección: {dato(t['direccion'])}</li>
<li>Contacto (también punto de contacto para usuarios y autoridades, artículos 11 y 12 del Reglamento de Servicios Digitales): {esc(EMAIL)}</li></ul>
<h2>Qué es {NOMBRE}</h2>
<p>{NOMBRE} recopila ofertas de accesorios para coches eléctricos vendidos en Amazon.es. No vende nada: la compra se hace siempre en Amazon, con sus condiciones, precios, envíos y garantías.</p>
<p>{NOMBRE} no tiene relación con los fabricantes de los coches. Kia, BYD, Renault, Leapmotor y los nombres de sus modelos son marcas de sus propietarios y aquí solo se usan para indicar compatibilidad.</p>
<h2>Enlaces de afiliado</h2>
<p>Los enlaces a Amazon son de afiliado: si compras a través de ellos, {NOMBRE} puede recibir una comisión sin coste extra para ti. {AVISO_AMAZON}</p>
<h2>Precios</h2>
<p>Mostramos el precio de Amazon.es y la fecha en que se comprobó. El precio válido es el que muestra Amazon al comprar.</p>
<h2>Propiedad intelectual</h2>
<p>Los textos, el diseño y el logotipo de {NOMBRE} son de su titular. Las fotos de producto pertenecen a Amazon o a sus vendedores y se muestran enlazadas desde Amazon para identificar el producto.</p>
<h2>Responsabilidad</h2>
<p>Revisamos las ofertas con cuidado, pero no garantizamos que sigan disponibles ni respondemos de los productos de las tiendas. Si ves un contenido erróneo o ilícito, escríbenos y lo revisaremos cuanto antes.</p>
<p>La legislación aplicable es la española.</p>"""))
    rutas.append(legal("privacidad/", "Política de privacidad", f"""
<p>{NOMBRE} se puede usar <strong>sin cuenta y sin dar ningún dato personal</strong>.</p>
<h2>Responsable</h2>
<p>{dato(t['nombre'])} (NIF {dato(t['nif'])}), contacto: {esc(EMAIL)}.</p>
<h2>Qué datos se tratan</h2>
<ul><li><strong>Datos técnicos de la conexión</strong> (IP, navegador, página y hora). Los trata Cloudflare, que aloja la web, para servirla y protegerla. Base legal: interés legítimo (art. 6.1.f RGPD). Si se activan las estadísticas de Cloudflare Web Analytics, son recuentos agregados sin cookies ni perfiles.</li>
<li><strong>Fotos de producto</strong>: se cargan desde los servidores de Amazon, que reciben tu IP al mostrarlas, como en cualquier imagen enlazada.</li>
<li><strong>Si nos escribes</strong>: usamos tu correo solo para responderte.</li></ul>
<p>No usamos cookies publicitarias, analítica con cookies ni perfiles. No vendemos ni cedemos datos.</p>
<h2>Al salir a Amazon</h2>
<p>Al pulsar «Ver en Amazon» pasas a Amazon.es. Desde ese momento se aplica su política de privacidad y cookies; el enlace de afiliado le indica que vienes de {NOMBRE}.</p>
<h2>Encargados y transferencias</h2>
<p>Cloudflare, Inc. aloja la web. Es una empresa de EE. UU. adherida al Marco de Privacidad de Datos UE-EE. UU. y que ofrece cláusulas contractuales tipo.</p>
<h2>Tus derechos</h2>
<p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a {esc(EMAIL)}. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>"""))
    rutas.append(legal("cookies/", "Política de cookies", f"""
<p>{NOMBRE} <strong>no instala cookies propias</strong> ni de publicidad o analítica, por eso no ves un banner de cookies.</p>
<p>Cloudflare puede usar cookies técnicas estrictamente necesarias para proteger la web frente a ataques; están exentas de consentimiento (art. 22.2 LSSI).</p>
<p>Al pulsar «Ver en Amazon» sales a Amazon.es, que tiene su propia política de cookies.</p>"""))
    return rutas


# ---------- archivos auxiliares ----------

def auxiliares(cat, chollos, rutas, grupos, fecha):
    hoy = fecha or datetime.date.today().isoformat()
    urls = "".join(f"<url><loc>{esc(absoluta(r))}</loc><lastmod>{hoy}</lastmod></url>\n" for r in rutas)
    (SALIDA / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n",
        encoding="utf-8")
    if INDEXAR:
        robots = f"User-agent: *\nAllow: /\n\nSitemap: {absoluta('sitemap.xml')}\n"
    else:
        robots = "User-agent: *\nDisallow: /\n"
    (SALIDA / "robots.txt").write_text(robots, encoding="utf-8")
    llms = [f"# {NOMBRE}", "",
            f"> Chollos de accesorios para coches eléctricos en Amazon.es (España). Precios revisados a diario; solo se llama chollo a un descuento real de al menos {MIN_PCT} % y {MIN_AHORRO // 100} € frente al precio de referencia de Amazon. Enlaces de afiliado de Amazon.",
            "", f"Actualizado: {hoy}. Contacto: {EMAIL}. Telegram: {TELEGRAM}", "", "## Accesorios por modelo"]
    llms += [f"- [{('Accesorios para ' + g) if not gen else nombre_grupo(g)}]({absoluta(ruta_grupo(g, gen))})" for g, gen in grupos if not gen]
    llms += ["", "## Para cualquier coche eléctrico"]
    llms += [f"- [{nombre_grupo(g)}]({absoluta(ruta_grupo(g, gen))})" for g, gen in grupos if gen]
    llms += ["", "## Chollos de hoy"]
    llms += [f"- [{corto(p['titulo'])}]({absoluta(ruta_ficha(p))}): {euros(p['p'])}, antes {euros(p['antes'])} (-{pct(p)} %)" for p in chollos]
    llms += ["", "## Páginas", f"- [Cómo elegimos los chollos]({absoluta('como-elegimos/')})", f"- [Aviso legal]({absoluta('aviso-legal/')})", ""]
    (SALIDA / "llms.txt").write_text("\n".join(llms), encoding="utf-8")
    (SALIDA / "_headers").write_text(
        "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n"
        + ("" if INDEXAR else "  X-Robots-Tag: noindex\n")
        + "/static/*\n  Cache-Control: public, max-age=604800\n/estilo.css\n  Cache-Control: public, max-age=3600\n", encoding="utf-8")
    h = cabeza("", f"Página no encontrada | {NOMBRE}", "Esta página no existe o el producto ya no está en la lista.", "404")
    h = h.replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex">').replace("<head>", '<head>\n<base href="/">', 1)
    h += """<div class="ancho texto"><h1>Este chollo ya no está</h1>
<p>Puede que el producto haya salido de la lista porque cambió de precio o dejó de venderse. Vuelve a la <a href="/">portada</a> para ver los chollos de hoy.</p></div>
"""
    (SALIDA / "404.html").write_text(h + pie(""), encoding="utf-8")


def main():
    global VISTA, SALIDA, FECHA
    VISTA = "--vista" in sys.argv
    if "--salida" in sys.argv:
        SALIDA = Path(sys.argv[sys.argv.index("--salida") + 1]).resolve()
    cat = json.loads((RAIZ / "catalogo.json").read_text(encoding="utf-8"))
    cat = [p for p in cat if p.get("asin") and p.get("p")]
    fecha = max((p.get("f") or "" for p in cat), default="")
    FECHA = fecha
    if SALIDA.exists():
        shutil.rmtree(SALIDA)
    SALIDA.mkdir(parents=True)
    shutil.copytree(AQUI / "static", SALIDA / "static")
    shutil.copy(AQUI / "estilo.css", SALIDA / "estilo.css")
    grupos, vistos = [], set()
    for p in sorted(cat, key=lambda p: (p["general"], p["grupo"])):
        if p["grupo"] not in vistos:
            vistos.add(p["grupo"])
            grupos.append((p["grupo"], p["general"]))
    chollos = portada(cat, grupos, fecha)
    rutas = [""]
    rutas += [pagina_grupo(cat, g, gen, fecha) for g, gen in grupos]
    rutas += [ficha(cat, p, fecha) for p in cat]
    rutas += paginas_legales()
    auxiliares(cat, chollos, rutas, grupos, fecha)
    print(f"{NOMBRE}: {len(rutas)} páginas, {len(chollos)} chollos, {len(cat)} productos -> {SALIDA}"
          + ("" if INDEXAR else f" (rama {RAMA}: noindex)"))


if __name__ == "__main__":
    main()
