#!/usr/bin/env python3
"""Rehace catalogo.json con lo que hoy vende Amazon.es (Creators API). Se lanza una vez al dia.

Variables de entorno (secretos de GitHub, nunca en archivos):
  CREATORS_API_CREDENTIAL_ID, CREATORS_API_CREDENTIAL_SECRET
  AMAZON_TAG  etiqueta de afiliado de Chollo Voltio
"""
import datetime
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

AQUI = Path(__file__).resolve().parent
MARKET = "www.amazon.es"
TOKEN_URLS = ["https://api.amazon.co.uk/auth/o2/token", "https://api.amazon.com/auth/o2/token"]
API = "https://creatorsapi.amazon/catalog/v1/searchItems"
RECURSOS = ["itemInfo.title", "itemInfo.features", "images.primary.large", "images.variants.large", "offersV2.listings.price", "offersV2.listings.availability"]

# modelo: (lo que tiene que decir el titulo, nombre para buscar)
MODELOS = {
    "Kia EV3": (r"\bkia\b.*\bev\s?3\b|\bev\s?3\b.*\bkia\b", "kia ev3"),
    "BYD Dolphin Surf": (r"dolphin\s*surf", "byd dolphin surf"),
    "BYD Atto 2": (r"\batto\s?2\b", "byd atto 2"),
    "Leapmotor B10": (r"leapmotor.*\bb10\b|\bb10\b.*leapmotor", "leapmotor b10"),
    "BYD Seal": (r"\bbyd\b.*\bseal\b(?!\s*(u\b|0?6\b))", "byd seal"),
    "Renault 5 E-Tech": (r"renault\s*(5|r5)\b.*(e-?tech|el[eé]ctric|202[4-7])", "renault 5 e-tech"),
    # 17/12/2026: los 20 electricos mas vendidos en Espana (sin Tesla), ver sitio/src/datos/coches-top.json
    "Toyota C-HR+": (r"c-?hr\s?\+|c-?hr\s?plus|c-?hr\b.{0,40}(el[eé]ctric|\bbev\b)", "toyota c-hr+"),
    "Deepal S05": (r"deepal\s*s0?5\b", "deepal s05"),
    "Citroën ë-C3": (r"\b[eë]-?\s?c3\b(?!\s*aircross)|citro[eë]n\s*c3\b(?!\s*aircross).*(el[eé]ctric|202[4-7])", "citroen e-c3"),
    "BYD Atto 3": (r"\batto\s?3\b", "byd atto 3"),
    "Skoda Elroq": (r"elroq", "skoda elroq"),
    "Xpeng G6": (r"xpeng.*\bg6\b|\bg6\b.*xpeng", "xpeng g6"),
    "Mercedes CLA": (r"\bcla\b.*(el[eé]ctric|\beq\b|c\s?174|202[5-7])", "mercedes cla electrico"),
    "Kia EV2": (r"\bkia\b.*\bev\s?2\b|\bev\s?2\b.*\bkia\b", "kia ev2"),
    "Volvo EX30": (r"\bex\s?30\b", "volvo ex30"),
    "Cupra Raval": (r"cupra.*raval|raval.*cupra", "cupra raval"),
    "Geely E2": (r"geely.*\be?x?2\b|\bex?2\b.*geely", "geely e2"),
    "Leapmotor B05": (r"leapmotor.*\bb05\b|\bb05\b.*leapmotor", "leapmotor b05"),
    "Volkswagen ID.4": (r"(vw|volkswagen).*\bid\.?\s?4\b|\bid\.?\s?4\b.*(vw|volkswagen)", "vw id4"),
    "Leapmotor T03": (r"leapmotor.*\bt03\b|\bt03\b.*leapmotor", "leapmotor t03"),
}
# 19/12/2026 (vic): cada coche de la web necesita bastantes accesorios propios (la web solo enseña los que tienen >= 20),
# asi que se buscan siempre los tipos a medida, no solo los que piden sus busquedas en Google
# 19/12/2026 (vic): «al menos 20 accesorios por coche, mejor 8 distintos que 5 iguales»: muchos tipos y como mucho
# POR_CONSULTA productos de cada uno
CONSULTAS_MODELO = ["alfombrillas", "alfombrilla maletero", "accesorios", "protector pantalla", "organizador consola",
                    "fundas asientos", "funda llave", "parasol", "soporte movil", "cargador inalambrico",
                    "luces led interior", "protector umbral puerta", "funda volante", "guardabarros"]
POR_CONSULTA = 4

# 17/12/2026: lo que la gente busca en Google de cada coche (sitio/scripts/busquedas-google.mjs) decide que mas se
# busca en Amazon para ese modelo: tema: (lo que tiene que aparecer en alguna busqueda, consulta en Amazon)
CONSULTAS_SEGUN_GOOGLE = {
    "pantalla": (r"protector.{0,10}pantalla|cristal templado", "protector pantalla"),
    "fundas": (r"funda.{0,6}asiento", "fundas asientos"),
    "llaves": (r"funda.{0,10}llave|carcasa.{0,10}llave", "funda llave"),
    "carga": (r"cargador(?! inal)|cable", "cargador"),
    "consola": (r"organizador|consola|reposabrazos", "organizador consola"),
}


def consultas_de_modelo(nombre):
    """Consultas de Amazon para un modelo: las de siempre y las que piden sus busquedas reales en Google."""
    base = MODELOS[nombre][1]
    consultas = [f"{q} {base}" for q in CONSULTAS_MODELO]
    try:
        datos = AQUI / "sitio" / "src" / "datos"
        coches = json.loads((datos / "coches-top.json").read_text(encoding="utf-8"))["modelos"]
        busquedas = json.loads((datos / "busquedas-google.json").read_text(encoding="utf-8"))["modelos"]
    except (OSError, ValueError, KeyError):
        return consultas
    coche = next((c for c in coches if c["nombre"] == nombre), None)
    lista = busquedas.get(coche["id"], []) if coche else []
    for patron, consulta in CONSULTAS_SEGUN_GOOGLE.values():
        if any(re.search(patron, b) for b in lista):
            consultas.append(f"{consulta} {base}")
    return list(dict.fromkeys(consultas))

# chollos que valen para cualquier electrico: tema: (lo que tiene que decir el titulo, consulta)
GENERALES = {
    "Inflador": (r"inflador|compresor.{0,30}(aire|neum)", "inflador neumaticos coche portatil"),
    "Aspirador": (r"aspirador", "aspirador coche sin cable"),
    "Carga": (r"(cable|cargador).{0,60}(tipo ?2|coche el[eé]ctrico)", "cable carga coche electrico tipo 2"),
    # 23/12/2026: para las guías de cargador portátil y de cargador de pared
    "Wallbox": (r"^(?!.*(soporte|funda|bolsa)).*(wallbox|(cargador|estaci[oó]n).{0,60}(de pared|mural))", "wallbox cargador pared coche electrico"),
    "Cargador portátil": (r"^(?=.*cargador)(?=.*(schuko|port[aá]til|\bcee\b))(?=.*(tipo ?2|coches? el[eé]ctrico|veh[ií]culos? el[eé]ctrico))", "cargador portatil coche electrico schuko tipo 2"),
    "Cámara": (r"dash ?cam|c[aá]mara.{0,20}coche", "dashcam coche"),
    "Soporte móvil": (r"soporte.{0,30}(m[oó]vil|tel[eé]fono|magsafe)", "soporte movil coche"),
    "Cargador USB": (r"cargador.{0,40}(mechero|usb.?c)", "cargador usb c mechero coche"),
    "Parasol": (r"parasol", "parasol parabrisas coche plegable"),
    "Maletero": (r"organizador.{0,30}maletero", "organizador maletero coche"),
    "Emergencia": (r"baliza v16|luz v16", "baliza v16 conectada dgt"),
    # 15/12/2026: más temas para tener más artículos en la web (decisión de vic)
    "Nevera": (r"nevera|frigor[ií]fico|refrigerador", "nevera portatil coche 12v"),
    "Funda asiento": (r"funda.{0,30}asiento|cubre ?asiento", "fundas asientos coche universales"),
    "Mascotas": (r"(perro|mascota).{0,60}(coche|asiento|maletero)|(coche|asiento|maletero).{0,60}(perro|mascota)", "funda asiento coche perro"),
    "Organizador asiento": (r"organizador.{0,40}(asiento|respaldo)", "organizador asiento trasero coche"),
    "Accesorios de carga": (r"(bolsa|organizador|soporte|colgador).{0,40}cable.{0,40}(carga|tipo ?2|el[eé]ctric)|adaptador.{0,40}(tipo ?2|schuko|cee)", "bolsa cable carga coche electrico"),
    "Arrancador": (r"arrancador", "arrancador bateria coche portatil"),
    "Limpieza": (r"limpieza|microfibra|cera\b|champ[uú]|ambientador", "kit limpieza coche interior"),
    "Invierno": (r"anti.?hielo|antiescarcha|funda.{0,30}parabrisas|cubre ?parabrisas|rasqueta", "funda parabrisas antihielo coche"),
    "Martillo": (r"martillo|rompe ?cristales|corta ?cinturones", "martillo emergencia coche"),
    "Luces interior": (r"(luz|luces|led).{0,40}(interior|ambiente|ambiental)", "luces led interior coche"),
}
EXCLUIR = re.compile(r"juguete|miniatura|1[:/]\d{2}\b|lego|peluche|camiseta|llavero para ni|volante a la derecha|\bRHD\b", re.I)


def modelo_vale(modelo, titulo):
    patron = MODELOS[modelo][0]
    if EXCLUIR.search(titulo) or not re.search(patron, titulo, re.I):
        return False
    # el Atto 2 DM-i es el hibrido: solo vale si el anuncio nombra tambien el electrico
    if modelo == "BYD Atto 2" and re.search(r"DM-?i\b", titulo, re.I):
        return bool(re.search(r"\bEV\b|el[eé]ctric", titulo, re.I))
    return True


def general_vale(tema, titulo):
    return not EXCLUIR.search(titulo) and bool(re.search(GENERALES[tema][0], titulo, re.I))


def oferta_de(item):
    """(precio, precio anterior o None) en centimos; None si no hay oferta en stock en euros."""
    ofertas = item.get("offersV2") or {}
    for o in (ofertas.get("listings", []) if isinstance(ofertas, dict) else ofertas):
        if not isinstance(o, dict) or (o.get("availability") or {}).get("type") != "IN_STOCK":
            continue
        precio = o.get("price") or {}
        money = precio.get("money") or {}
        cuanto = money.get("amount")
        if not isinstance(cuanto, (int, float)) or cuanto <= 0 or money.get("currency", "EUR") != "EUR":
            continue
        antes = ((precio.get("savingBasis") or {}).get("money") or {}).get("amount")
        antes = round(antes * 100) if isinstance(antes, (int, float)) and antes > cuanto else None
        return round(cuanto * 100), antes
    return None


def puntos_de(item, maximo=4):
    """Las ventajas que anuncia el vendedor, sin adornos."""
    textos = ((item.get("itemInfo") or {}).get("features") or {}).get("displayValues") or []
    limpios = [re.sub(r"\s+", " ", str(t)).strip(" -•·✅✔★🚗🔥⭐") for t in textos]
    return [t[:300] for t in limpios if len(t) >= 8][:maximo]


def fotos_de(item, primera):
    otras = [((v.get("large") or {}).get("url", "")) for v in (item.get("images") or {}).get("variants") or []]
    return [primera] + [u for u in otras if u and u != primera][:5]


def producto_de(item, grupo, general, hoy, hora=None):
    titulo = ((item.get("itemInfo") or {}).get("title") or {}).get("displayValue", "")
    foto = (((item.get("images") or {}).get("primary") or {}).get("large") or {}).get("url", "")
    asin, oferta = item.get("asin", ""), oferta_de(item)
    vale = general_vale if general else modelo_vale
    if not re.fullmatch(r"[A-Z0-9]{10}", asin) or not foto or not oferta or not vale(grupo, titulo):
        return None
    return {"asin": asin, "titulo": titulo, "grupo": grupo, "general": general,
            "p": oferta[0], "antes": oferta[1], "foto": foto, "f": hoy, "fotos": fotos_de(item, foto), "puntos": puntos_de(item),
            **({"h": hora} if hora else {})}


def hoy_madrid():
    try:
        from zoneinfo import ZoneInfo
        return datetime.datetime.now(ZoneInfo("Europe/Madrid")).date().isoformat()
    except ImportError:  # Python antiguo en el PC: la hora del equipo
        return datetime.date.today().isoformat()


def hora_madrid():
    """Hora H:MM que la web enseña junto al precio (la pide Amazon). Sin zona horaria no se inventa: None."""
    try:
        from zoneinfo import ZoneInfo
        d = datetime.datetime.now(ZoneInfo("Europe/Madrid"))
        return f"{d.hour}:{d.minute:02d}"
    except ImportError:
        return None


def post_json(url, cuerpo, cabeceras):
    req = urllib.request.Request(url, data=json.dumps(cuerpo).encode(), method="POST",
                                 headers={"Content-Type": "application/json", **cabeceras})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def obtener_token():
    cid = os.environ.get("CREATORS_API_CREDENTIAL_ID")
    sec = os.environ.get("CREATORS_API_CREDENTIAL_SECRET")
    if not cid or not sec:
        sys.exit("Faltan los secretos CREATORS_API_CREDENTIAL_ID / CREATORS_API_CREDENTIAL_SECRET")
    for url in TOKEN_URLS:
        try:
            r = post_json(url, {"grant_type": "client_credentials", "client_id": cid,
                                "client_secret": sec, "scope": "creatorsapi::default"}, {})
            if r.get("access_token"):
                return r["access_token"]
        except urllib.error.HTTPError as e:
            print(f"Token: HTTP {e.code} en {url}")
    sys.exit("No se pudo obtener el token de la Creators API")


def buscar(token, tag, consulta, general):
    cuerpo = {"partnerTag": tag, "marketplace": MARKET, "keywords": consulta, "searchIndex": "All",
              "itemCount": 10, "languagesOfPreference": ["es_ES"], "resources": RECURSOS}
    if general:
        cuerpo["minReviewsRating"] = 4  # los accesorios de modelos nuevos aun no tienen opiniones
    for intento in range(3):
        try:
            r = post_json(API, cuerpo, {"Authorization": f"Bearer {token}", "x-marketplace": MARKET})
            time.sleep(1.2)
            return (r.get("searchResult") or {}).get("items") or []
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                sys.exit(f"Sin acceso a la API (HTTP {e.code})")
            print(f"  {consulta}: HTTP {e.code}")
            time.sleep(5 * (intento + 1))
    return []


def main():
    tag = os.environ.get("AMAZON_TAG")
    if not tag:
        sys.exit("Falta AMAZON_TAG (etiqueta de afiliado de Chollo Voltio)")
    hoy, hora = hoy_madrid(), hora_madrid()  # la hora de inicio: ningún precio es más viejo que ella
    token = obtener_token()
    catalogo = {}
    consultas = [(m, False, q) for m in MODELOS for q in consultas_de_modelo(m)]
    consultas += [(t, True, q) for t, (_, q) in GENERALES.items()]
    for grupo, general, consulta in consultas:
        nuevos = 0
        for item in buscar(token, tag, consulta, general):
            if not general and nuevos >= POR_CONSULTA:
                break  # variedad: el resto de tipos de accesorio del coche cuenta mas que el quinto juego de alfombrillas
            p = producto_de(item, grupo, general, hoy, hora)
            if p and p["asin"] not in catalogo:
                catalogo[p["asin"]] = p
                nuevos += 1
    for grupo in [*MODELOS, *GENERALES]:
        print(f"{grupo}: {sum(p['grupo'] == grupo for p in catalogo.values())}")
    if not catalogo:
        sys.exit("La busqueda no ha devuelto nada: se conserva el catalogo anterior")
    (AQUI / "catalogo.json").write_text(json.dumps(list(catalogo.values()), ensure_ascii=False, indent=1),
                                        encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
