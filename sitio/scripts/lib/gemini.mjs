// Textos con Gemini gratis sin quedarse a cero (22/12/2026, Vic: «que no haya días sin publicar»). Mismo archivo en
// teslachollos/scripts/lib, chollovoltio/sitio/scripts/lib y chollobrico/sitio/scripts/lib; en Python, gemini_texto.py.
//
// - La cuota gratuita es POR PROYECTO DE GOOGLE Y POR MODELO y se renueva a medianoche del Pacífico (9:00 en Madrid):
//   cada modelo más de la lista es cuota nueva con las mismas claves.
// - Los artículos empiezan por la última clave. La primera es de los reels: de ella solo se usan los modelos ligeros.
// - Casi todos los fallos son 503 (Google saturado) y no cuota: se espera y se repite hasta PLAZO minutos. Un 429 del
//   día descarta esa clave con ese modelo; un 429 por minuto se repite en la vuelta siguiente.

// Medido el 22/12/2026 con las 3 claves: 20 peticiones al día por clave y modelo. gemini-flash-latest y gemini-3.5-flash no
// están porque gastan la cuota de otro modelo de la lista.
export const MODELOS = ["gemini-3.8-flash", "gemini-4-hydrogen", "gemini-3.6-flash", "gemini-helium", "gemini-3-flash-preview"];
export const LIGEROS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const ESPERAS = [45, 90, 180, 300]; // segundos entre vueltas

export const separarClaves = (texto) => (texto ?? "").split(/[\s,]+/).filter(Boolean);

/** Qué se prueba y en qué orden: [{ n, clave, modelo }] (n = número de la clave en el secreto, desde 1). */
export function combinaciones(claves) {
  const todas = claves.map((clave, i) => ({ n: i + 1, clave }));
  const propias = (todas.length > 1 ? todas.slice(1) : todas).reverse();
  const conReserva = todas.length > 1 ? [...propias, todas[0]] : propias;
  return [
    ...MODELOS.flatMap((modelo) => propias.map((c) => ({ ...c, modelo }))),
    ...LIGEROS.flatMap((modelo) => conReserva.map((c) => ({ ...c, modelo }))),
  ];
}

/** Con esta respuesta, ¿tiene sentido repetir hoy la misma clave con el mismo modelo? */
export function sePuedeRepetir(estado, cuerpo) {
  if (estado === 429) return !/PerDay/i.test(cuerpo);
  return estado >= 500 || estado === 408;
}

/** Crea el redactor. `plazo`: minutos en total, contando todas las peticiones de la ejecución. */
export function crearGemini({ claves, plazo = 25, pedir = fetch, esperar = (s) => new Promise((r) => setTimeout(r, s * 1000)), reloj = Date.now, log = console.log }) {
  const vivas = new Map(combinaciones(claves).map((c) => [`${c.n}|${c.modelo}`, c]));
  const fin = reloj() + plazo * 60_000;

  /** El JSON que devuelve Gemini. Lanza un error con `sinCuota` cuando ya no queda nada que probar o se acaba el plazo. */
  return async function redactar(texto) {
    const cuerpo = JSON.stringify({ contents: [{ parts: [{ text: texto }] }], generationConfig: { responseMimeType: "application/json" } });
    for (let vuelta = 0; ; vuelta++) {
      for (const [id, { n, clave, modelo }] of [...vivas]) {
        const queda = fin - reloj();
        if (queda <= 0) break;
        try {
          const r = await pedir(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": clave },
            body: cuerpo,
            signal: AbortSignal.timeout(Math.min(240_000, queda)),
          });
          if (!r.ok) {
            const repetir = sePuedeRepetir(r.status, await r.text());
            if (!repetir) vivas.delete(id);
            log(`Gemini clave ${n} ${modelo}: HTTP ${r.status}${repetir ? "" : " (hoy ya no se usa)"}`);
            continue;
          }
          const partes = (await r.json()).candidates[0].content.parts;
          const g = JSON.parse(partes.filter((p) => p.text && !p.thought).map((p) => p.text).join(""));
          log(`Gemini: clave ${n}, ${modelo}`);
          return Array.isArray(g) ? g[0] : g;
        } catch (e) {
          log(`Gemini clave ${n} ${modelo}: ${e.name}`);
        }
      }
      const pausa = ESPERAS[Math.min(vuelta, ESPERAS.length - 1)];
      if (!vivas.size || reloj() + pausa * 1000 >= fin)
        throw Object.assign(new Error(vivas.size ? "Gemini sigue saturado y se acaba el tiempo." : "Cuota de Gemini agotada en todas las claves y modelos."), { sinCuota: true });
      log(`Gemini no responde; se repite en ${pausa} s`);
      await esperar(pausa);
    }
  };
}
