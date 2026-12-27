import assert from "node:assert/strict";
import { test } from "node:test";
import { conCopia } from "../cache-paginas.mjs";

function entorno() {
  const guardado = new Map();
  const cache = {
    match: async (k) => guardado.get(k.url)?.clone(),
    put: async (k, r) => void guardado.set(k.url, new Response(await r.text(), { status: r.status, headers: r.headers })),
  };
  const espera = [];
  let veces = 0;
  const pide = async (ruta, { version = "v1", cabeceras = {}, respuesta = {}, metodo = "GET" } = {}) => {
    const res = await conCopia(new Request(`https://web.es${ruta}`, { method: metodo, headers: cabeceras }), version, { waitUntil: (p) => espera.push(p) }, async () => {
      veces++;
      return new Response(`pagina ${veces}`, { status: respuesta.status ?? 200, headers: { "content-type": "text/html; charset=utf-8", "x-nextjs-prerender": "1", vary: "RSC, Next-Url", ...respuesta.headers } });
    }, cache);
    await Promise.all(espera);
    return res;
  };
  return { pide, veces: () => veces };
}

test("una página fija se genera una vez y luego sale de la copia, sin que el navegador la guarde", async () => {
  const e = entorno();
  await e.pide("/guias");
  const res = await e.pide("/guias?utm_source=tiktok");
  assert.equal(await res.text(), "pagina 1");
  assert.equal(res.headers.get("cache-control"), "public, max-age=0, must-revalidate");
  assert.equal(res.headers.get("vary"), "RSC, Next-Url");
  assert.equal(res.headers.get("x-vary"), null);
  assert.equal(e.veces(), 1);
});

test("un despliegue nuevo no enseña la copia anterior", async () => {
  const e = entorno();
  await e.pide("/guias");
  assert.equal(await (await e.pide("/guias", { version: "v2" })).text(), "pagina 2");
});

test("no se copian datos de navegación, panel, api, errores, cookies ni páginas que no son fijas", async () => {
  for (const [ruta, opciones] of [
    ["/guias?_rsc=abc", {}],
    ["/guias", { cabeceras: { rsc: "1" } }],
    ["/admin/panel", {}],
    ["/api/visita", {}],
    ["/guias", { metodo: "POST" }],
    ["/guias", { version: "" }],
    ["/nada", { respuesta: { status: 404 } }],
    ["/guias", { respuesta: { headers: { "x-nextjs-prerender": "0" } } }],
    ["/guias", { respuesta: { headers: { "set-cookie": "a=1" } } }],
  ]) {
    const e = entorno();
    await e.pide(ruta, opciones);
    await e.pide(ruta, opciones);
    assert.equal(e.veces(), 2, `${ruta} ${JSON.stringify(opciones)}`);
  }
});
