"""Reel de un coche concreto para Chollo Voltio (23/12/2026): «¿Tienes un BYD Dolphin Surf? Guárdate esta web».

El vídeo que mejor funcionó en Chollesla fue uno que llamaba al dueño del coche y presentaba la web (6/12, 4.496 vistas; el
siguiente, 451). Aquí sale martes, jueves y domingo en lugar del reel de producto, con un coche distinto cada vez,
de más a menos vendido. No lleva precios. El dato del coche sale de su ficha en la web (sitio/src/datos/fichas-coches.json).

    python3 reel_coche.py --prueba DIR [ID_DEL_COCHE]    monta uno en DIR sin publicar nada
"""
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from datetime import date
from pathlib import Path

AQUI = Path(__file__).resolve().parent
FABRICA = AQUI / "fabrica"
DATOS = AQUI / "sitio" / "src" / "datos"
DIAS = (1, 3, 6)  # martes, jueves y domingo

# {coche} hablado y en pantalla
GANCHOS = [
    ("¿Tienes un {c}? Guárdate esta web.", "¿TIENES UN\n{C}?"),
    ("¿Acabas de estrenar un {c}? Empieza por aquí.", "¿ESTRENAS\n{C}?"),
    ("Antes de comprar nada para tu {c}, mira esto.", "¿TU COCHE ES UN\n{C}?"),
]
# lo que se dice: patrón en el título del producto
TIPOS = [
    ("alfombrillas", r"^(?!.*(?:carga|inal[aá]mbric|consola|volante|maletero)).*alfombrillas"),
    ("parasoles", r"parasol"),
    ("organizadores", r"organizador|caja de (?:almacenamiento|consola)|bandeja"),
    ("protectores de pantalla", r"protector(?:es)? (?:de )?pantalla"),
    ("cargadores inalámbricos", r"cargador inal[aá]mbrico"),
    ("fundas de asiento", r"^(?!.*perro).*funda.*asiento"),
    ("soportes de móvil", r"soporte (?:de |para )?(?:tel[eé]fono )?m[oó]vil"),
]
# Cómo se lee lo que no es una palabra
DICHO = {"EV3": "e uve tres", "EV2": "e uve dos", "B10": "be diez", "B05": "be cero cinco", "T03": "te cero tres", "S05": "ese cero cinco",
         "G6": "ge seis", "EX30": "e equis treinta", "ID.4": "i de cuatro", "E2": "e dos", "C-HR+": "ce hache erre plus", "CLA": "ce ele a",
         "BYD": "be i griega de", "ë-C3": "e ce tres", "E-Tech": "i tec", "5": "cinco", "2": "dos", "3": "tres"}


def toca(hoy):
    return date.fromisoformat(hoy).weekday() in DIAS


def turno(hoy):
    """0, 1, 2… un número seguido por cada día de reel de coche."""
    d = date.fromisoformat(hoy)
    return (d.toordinal() - 1) // 7 * 3 + sum(x < d.weekday() for x in DIAS)


def coches():
    """Los del catálogo de fichas, de más a menos vendido."""
    puesto = {m["id"]: m["puesto"] for m in json.loads((DATOS / "coches-top.json").read_text(encoding="utf-8"))["modelos"]}
    fichas = json.loads((DATOS / "fichas-coches.json").read_text(encoding="utf-8"))["coches"]
    return sorted(fichas, key=lambda c: puesto.get(c["id"], 99))


def tipos_de(coche, catalogo, n):
    """Tres tipos de accesorio a medida del coche, con dos productos distintos de cada uno."""
    suyos = [p for p in catalogo if p["grupo"] == coche["nombre"] and p.get("fotos")]
    salida, usados = [], set()
    for k in range(len(TIPOS)):
        palabra, patron = TIPOS[(n + k) % len(TIPOS)]
        lista = [p for p in suyos if re.search(patron, p["titulo"], re.I) and p["asin"] not in usados]
        if len(lista) >= 2:
            dos = [lista[(n + j) % len(lista)] for j in range(2)]
            usados.update(p["asin"] for p in dos)
            salida.append((palabra, dos))
        if len(salida) == 3:
            return salida
    return None


def elegir(hoy, catalogo):
    """El coche que toca; si no tiene accesorios de tres tipos, el siguiente."""
    todos, n = coches(), turno(hoy)
    for k in range(len(todos)):
        coche = todos[(n + k) % len(todos)]
        tipos = tipos_de(coche, catalogo, n)
        if tipos:
            return coche, tipos
    raise RuntimeError("ningún coche tiene productos para el reel")


def hablado(nombre):
    """«Kia EV3» -> «Kia {EV3|e uve tres}», para que la voz lo diga bien y el subtítulo salga escrito normal."""
    return " ".join("{%s|%s}" % (t, DICHO[t]) if t in DICHO else t for t in nombre.split())


def dato(coche):
    """Un dato útil de su ficha, sin cifras: (frase, rótulo)."""
    mayor = max(coche["versiones"], key=lambda v: v["kwh"])
    if coche["v2l"] and coche["v2lAdaptador"]:
        return "Por ejemplo, que con un adaptador puede encender una cafetera.", "Da corriente fuera"
    if mayor["ac"] < 11:
        return "Por ejemplo, que un cable trifásico no lo hace cargar más rápido.", "Ojo con el cable"
    return "Por ejemplo, dónde lleva la toma, para acertar con el largo del cable.", "Mide antes el cable"


def guion(hoy, coche, tipos):
    from reels_dia import plano
    n, c = turno(hoy), hablado(coche["nombre"])
    nombre = "coche-" + coche["id"]
    carpeta = FABRICA / "reales" / nombre
    p = lambda k, mov, **extra: plano(carpeta, k, mov, **extra)
    voz, pantalla = GANCHOS[n % len(GANCHOS)]
    frase, rotulo = dato(coche)
    uno, dos, tres = (t[0] for t in tipos)
    lineas = [
        {"id": "gancho", "voz": "narra", "pausa": 0.1, "texto": voz.replace("{c}", c),
         "planos": [p(1, "acerca", rotulo={"txt": pantalla.replace("{C}", coche["nombre"].upper()), "estilo": "gancho", "chip": "CHOLLOVOLTIO.ES", "fijo": True, "y": 0.235})]},
        {"id": "l0", "voz": "narra", "texto": "Tiene la ficha de tu coche, con lo que conviene saber antes de comprar.",
         "planos": [p(3, "izq", efecto="destello", sonido="golpe", rotulo={"txt": "La ficha de tu coche", "estilo": "beneficio"})]},
        {"id": "l1", "voz": "narra", "texto": frase, "planos": [p(5, "der", rotulo={"txt": rotulo, "estilo": "beneficio"})]},
        {"id": "l2", "voz": "narra", "texto": f"Y {uno}, {dos} o {tres} para tu modelo, con el precio del día.",
         "planos": [p(2, "sube"), p(4, "izq", desde=f"{dos.split()[0]}#1"), p(6, "der", desde=f"{tres.split()[0]}#1", rotulo={"txt": "Hechos para tu modelo", "estilo": "beneficio"})]},
        # En TikTok e Instagram no hay enlace en el texto: la gente llega buscando el nombre en Google
        {"id": "cierre", "voz": "narra", "texto": f"Busca Chollo Voltio en Google, y mándaselo a quien tenga un {c}.",
         "planos": [p(1, "acerca", modo="cierre"), p(3, "aleja", modo="cierre", desde="mándaselo#1")]},
    ]
    dicho = voz.replace("{c}", coche["nombre"])
    return nombre, {
        "titulo": f"{dicho} | chollovoltio.es", "estilo": "viral", "marca": "voltio", "fecha": hoy, "sin_telegram": True,
        "producto": {"promo": True, "campana": "voltio-" + nombre, "ficha_web": f"https://chollovoltio.es/coches/{coche['id']}", "cierre_titulo": "Búscalo en",
                     "etiqueta_extra": "#" + re.sub(r"[^0-9A-Za-zÀ-ÿ]", "", coche["nombre"])},
        "resumen": f"{dicho} Maletero, medidas, qué cable le vale y accesorios para el {coche['nombre']}, con el precio del día.",
        "fotos_origen": "Fichas de Amazon.es: " + ", ".join(x["asin"] for _, dos_ in tipos for x in dos_), "datos": [],
        "voces": {"narra": {"gemini": "Fenrir", "ritmo": 1.0, "rate": "+12%", "edge": "es-ES-AlvaroNeural",
                            "estilo": "Creador joven hablando a cámara a un amigo, con energía; vocaliza bien el nombre de la web. Nada de teletienda"}},
        "musica": [{"estilo": ["electronica", "alegre", "aventura"][n % 3]}], "cola": 0.8, "lineas": lineas}


def montar(hoy, destino, catalogo, solo=None):
    """Monta el vídeo en `destino` y devuelve los textos por red."""
    from publicar_reels import seccion
    if solo:
        coche = next(c for c in coches() if c["id"] == solo)
        tipos = tipos_de(coche, catalogo, turno(hoy))
        if not tipos:
            raise RuntimeError(f"{solo} no tiene accesorios de tres tipos")
    else:
        coche, tipos = elegir(hoy, catalogo)
    carpeta = FABRICA / "reales" / ("coche-" + coche["id"])
    shutil.rmtree(carpeta, ignore_errors=True)
    (carpeta / "fotos").mkdir(parents=True)
    # a01 y a02 del primer tipo, a03 y a04 del segundo…: cada frase enseña productos distintos
    for k, prod in enumerate((x for _, dos in tipos for x in dos), 1):
        req = urllib.request.Request(re.sub(r"\._[^./]*_\.", "._SL1500_.", prod["fotos"][0]), headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            (carpeta / "fotos" / f"a{k:02d}.jpg").write_bytes(r.read())
    nombre, g = guion(hoy, coche, tipos)
    (carpeta / "guion.json").write_text(json.dumps(g, ensure_ascii=False, indent=1), encoding="utf-8")
    video = FABRICA / "PUBLICAR" / f"voltio-{nombre}.mp4"
    video.unlink(missing_ok=True)
    for voz in ["auto", "edge"] if os.environ.get("GEMINI_API_KEY", "").strip() else ["edge"]:
        subprocess.run([sys.executable, str(FABRICA / "reales" / "montar.py"), "video", nombre], env=dict(os.environ, VOZ_PROVEEDOR=voz))
        if video.exists():
            break
    if not video.exists():
        raise RuntimeError("el montador no ha dado un vídeo publicable")
    texto = video.with_suffix(".txt").read_text(encoding="utf-8")
    shutil.move(str(video), str(destino))
    return {red: seccion(texto, red) for red in ("facebook", "instagram", "tiktok")}


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] != "--prueba":
        sys.exit(__doc__)
    from reels_dia import ahora_madrid
    carpeta_, solo_ = Path(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else None
    carpeta_.mkdir(parents=True, exist_ok=True)
    textos = montar(ahora_madrid().strftime("%Y-%m-%d"), carpeta_ / f"coche-{solo_ or 'hoy'}.mp4",
                    json.loads((AQUI / "catalogo.json").read_text(encoding="utf-8")), solo_)
    (carpeta_ / "textos.txt").write_text("\n\n".join(f"## {r}\n{t}" for r, t in textos.items()), encoding="utf-8")
    print(textos["facebook"])
