import unittest

import comprobar_tags as c


class RevisarTexto(unittest.TestCase):
    def test_bueno(self):
        e, n = c.revisar_texto("x", 'href="https://www.amazon.es/dp/B0D2XT6K4K?tag=chollovoltioweb-21"', {c.TAG_WEB})
        self.assertEqual((e, n), ([], 1))

    def test_cesta_con_otra_marca(self):
        e, _ = c.revisar_texto("x", "https://www.amazon.es/gp/aws/cart/add.html?AssociateTag=teslaweb-21&amp;ASIN.1=B0D2XT6K4K", {c.TAG_WEB})
        self.assertEqual(len(e), 1)
        self.assertIn("teslaweb-21", e[0])

    def test_sin_etiqueta(self):
        e, _ = c.revisar_texto("x", "https://www.amazon.es/dp/B0D2XT6K4K", {c.TAG_WEB})
        self.assertIn("sin etiqueta", e[0])

    def test_web_con_la_etiqueta_de_telegram_es_error(self):
        e, _ = c.revisar_texto("x", "https://www.amazon.es/dp/B0D2XT6K4K?tag=chollovoltiotg-21", {c.TAG_WEB})
        self.assertEqual(len(e), 1)

    def test_etiquetas_del_codigo_coinciden_con_el_comprobador(self):
        import re
        import publicar
        self.assertEqual(publicar.TAG_TELEGRAM, c.TAG_TELEGRAM)
        afiliado = (c.AQUI / "sitio" / "src" / "core" / "afiliado.ts").read_text(encoding="utf-8")
        self.assertIn(f'amazonTag: "{c.TAG_WEB}"', afiliado)


if __name__ == "__main__":
    unittest.main()
