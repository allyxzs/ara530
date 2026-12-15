// cli.test.ts — comandos da CLI pelo executar() exportado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { executar } from "../src/main.ts";

function capturar(fn: () => number): { codigo: number; saida: string } {
  const original = console.log;
  const pedacos: string[] = [];
  console.log = (...args: unknown[]) => pedacos.push(args.join(" "));
  try {
    return { codigo: fn(), saida: pedacos.join("\n") };
  } finally {
    console.log = original;
  }
}

test("--version e help", () => {
  const versao = capturar(() => executar(["--version"]));
  assert.equal(versao.codigo, 0);
  assert.match(versao.saida, /ara530-sono 1\.0\.0/);
  const ajuda = capturar(() => executar(["help"]));
  assert.match(ajuda.saida, /ciclos 06:30/);
});

test("ciclos 06:30 lista 21:15, 22:45 e 00:15", () => {
  const r = capturar(() => executar(["ciclos", "06:30"]));
  assert.equal(r.codigo, 0);
  for (const hora of ["21:15", "22:45", "00:15"]) assert.ok(r.saida.includes(hora));
});

test("demo --json e comando desconhecido", () => {
  const r = capturar(() => executar(["demo", "--json"]));
  assert.equal(JSON.parse(r.saida).sonoMedioMin, 418);
  const erroOriginal = console.error;
  console.error = () => {};
  try {
    assert.equal(executar(["voar"]), 2);
  } finally {
    console.error = erroOriginal;
  }
});
