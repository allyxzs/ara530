// demo.test.ts — demo determinística, exemplo batendo com a demo e
// gráfico determinístico.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analisar } from "../src/sono.ts";
import type { Diario } from "../src/sono.ts";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo é determinística e traz os valores-chave", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  const texto = relatorioDemo();
  for (const trecho of ["6h58", "92,3%", "10h18", "jetlag social de 101 min",
    "21:15", "avaliação médica"]) {
    assert.ok(texto.includes(trecho), `demo sem ${trecho}`);
  }
});

test("exemplo/noites-exemplo.json bate com a demo", () => {
  const diario = JSON.parse(
    readFileSync(new URL("../exemplo/noites-exemplo.json", import.meta.url), "utf-8"),
  ) as Diario;
  const doArquivo = analisar(diario);
  const daDemo = executarDemo();
  assert.equal(doArquivo.sonoMedioMin, daDemo.sonoMedioMin);
  assert.equal(doArquivo.dividaAcumuladaMin, daDemo.dividaAcumuladaMin);
  assert.deepEqual(doArquivo.porNoite, daDemo.porNoite);
});

test("grafico é determinístico e mostra meta e média", () => {
  assert.equal(gerarGrafico(), gerarGrafico());
  const svg = gerarGrafico();
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("meta 8h00"));
  assert.ok(svg.includes("7h50")); // melhor noite da demo
});
