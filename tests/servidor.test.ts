// servidor.test.ts — API JSON em 127.0.0.1, porta efêmera.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { diarioDemo } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("GET /api/health e /api/saude", async () => {
  for (const rota of ["/api/health", "/api/saude"]) {
    const r = await fetch(base + rota);
    assert.equal(r.status, 200);
    const d = (await r.json()) as Record<string, unknown>;
    assert.equal(d.ok, true);
    assert.equal(d.agente, "ara530");
  }
});

test("GET / serve o despertador com o diário", async () => {
  const r = await fetch(base + "/");
  assert.equal(r.status, 200);
  const html = await r.text();
  for (const trecho of ["despertador", "mostrador", "Diário da noite", "RESSALVA", "/api/ciclos"]) {
    assert.ok(html.includes(trecho), `página sem ${trecho}`);
  }
  assert.equal(r.headers.get("cache-control"), "no-store");
});

test("GET /api/demo traz as dez noites analisadas", async () => {
  const r = await fetch(base + "/api/demo");
  const d = (await r.json()) as Record<string, any>;
  assert.equal(d.noites, 10);
  assert.equal(d.sonoMedioMin, 418);
  assert.equal(d.dividaAcumuladaMin, 618);
});

test("GET /api/ciclos sugere horários de deitar", async () => {
  const r = await fetch(base + "/api/ciclos?acordar=06:30&latencia=15");
  const d = (await r.json()) as Record<string, any>;
  assert.deepEqual(d.opcoes.map((o: any) => o.deitar), ["21:15", "22:45", "00:15"]);
});

test("POST /api/analisar analisa o diário enviado", async () => {
  const r = await fetch(base + "/api/analisar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(diarioDemo()),
  });
  assert.equal(r.status, 200);
  const d = (await r.json()) as Record<string, any>;
  assert.equal(d.jetlagSocialMin, 101);
});

test("erros: 400 diário inválido, 404 rota, 405 método", async () => {
  const invalido = await fetch(base + "/api/analisar", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ pessoa: "x", metaMin: 10, noites: [] }),
  });
  assert.equal(invalido.status, 400);
  assert.equal((await fetch(base + "/nada")).status, 404);
  assert.equal((await fetch(base + "/api/demo", { method: "POST" })).status, 405);
});
