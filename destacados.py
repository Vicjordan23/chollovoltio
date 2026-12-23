"""Destacados de la semana para el mensaje fijado: las mayores rebajas de hoy, una por grupo y de 15 € o más."""
import publicar

MINIMO = 1500


def elegir():
    catalogo = publicar.leer("catalogo.json", [])
    hoy = max((p["f"] for p in catalogo), default="")
    grupos, elegidos = set(), []
    for p in sorted(catalogo, key=lambda p: (-publicar.rebaja(p), p["asin"])):
        if p["f"] == hoy and p["p"] >= MINIMO and publicar.rebaja(p) >= 10 and p["grupo"] not in grupos:
            grupos.add(p["grupo"])
            elegidos.append((p["titulo"], f"https://www.amazon.es/dp/{p['asin']}?tag={publicar.TAG_TELEGRAM}"))
    return elegidos[:5]
