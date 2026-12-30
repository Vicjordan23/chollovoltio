import assert from "node:assert/strict";
import { test } from "node:test";
import { canalPinterest } from "../pinterest.mjs";

const pide = (ruta, respuesta) => canalPinterest(new Request(`https://chollovoltio.es${ruta}`), async (url) => respuesta ?? new Response(url));

test("sirve solo los tableros", async () => {
  const res = await pide("/pinterest/coches.xml");
  assert.equal(await res.text(), "https://raw.githubusercontent.com/Vicjordan23/chollovoltio/pines/coches.xml?web");
  assert.match(res.headers.get("content-type"), /rss/);
  assert.equal(await pide("/pinterest/otro.xml"), null);
  assert.equal(await pide("/coches"), null);
});

test("si GitHub falla, 503 y que vuelva luego", async () => {
  assert.equal((await pide("/pinterest/carga.xml", new Response("", { status: 404 }))).status, 503);
});
