"""Pruebas de la web: python3 -m unittest discover web"""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("generar", Path(__file__).with_name("generar.py"))
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)


class Chollos(unittest.TestCase):
    def test_umbral_real(self):
        self.assertTrue(g.es_chollo({"p": 900, "antes": 1100}))      # 18 % y 2 €
        self.assertFalse(g.es_chollo({"p": 950, "antes": 1100}))     # 1,50 €
        self.assertFalse(g.es_chollo({"p": 9500, "antes": 10000}))   # 5 %
        self.assertFalse(g.es_chollo({"p": 900, "antes": None}))
        self.assertFalse(g.es_chollo({"p": 900, "antes": 800}))

    def test_formatos(self):
        self.assertEqual(g.euros(179999), "1.799,99 €")
        self.assertEqual(g.slug("Cámara Ñandú 4K"), "camara-nandu-4k")
        self.assertLessEqual(len(g.corto("x " * 200)), 78)
        self.assertIn("tag=", g.afiliado("B000TEST00"))

    def test_genera_todo(self):
        with tempfile.TemporaryDirectory() as d:
            g.SALIDA = Path(d)
            g.main()
            cat = json.loads((g.RAIZ / "catalogo.json").read_text(encoding="utf-8"))
            fichas = list((Path(d) / "chollo").iterdir())
            self.assertEqual(len(fichas), len({p["asin"] for p in cat}))
            portada = (Path(d) / "index.html").read_text(encoding="utf-8")
            self.assertIn(g.AVISO_AMAZON, portada)
            self.assertIn('rel="sponsored nofollow noopener"', portada)
            for f in ("sitemap.xml", "robots.txt", "llms.txt", "404.html", "aviso-legal/index.html", "privacidad/index.html"):
                self.assertTrue((Path(d) / f).exists(), f)


if __name__ == "__main__":
    unittest.main()
