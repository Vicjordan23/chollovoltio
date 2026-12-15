import unittest

import comprobar_tags as c


class RevisarTexto(unittest.TestCase):
    def test_bueno(self):
        e, n = c.revisar_texto("x", 'href="https://www.amazon.es/dp/B0D2XT6K4K?tag=chollovoltio-21"')
        self.assertEqual((e, n), ([], 1))

    def test_cesta_con_otra_marca(self):
        e, _ = c.revisar_texto("x", "https://www.amazon.es/gp/aws/cart/add.html?AssociateTag=teslaweb-21&amp;ASIN.1=B0D2XT6K4K")
        self.assertEqual(len(e), 1)
        self.assertIn("teslaweb-21", e[0])

    def test_sin_etiqueta(self):
        e, _ = c.revisar_texto("x", "https://www.amazon.es/dp/B0D2XT6K4K")
        self.assertIn("sin etiqueta", e[0])


if __name__ == "__main__":
    unittest.main()
