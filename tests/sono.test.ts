// sono.test.ts — núcleo: horários, eficiência, ciclos, estatísticas.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisar, desvioPadrao, diferencaMin, duracao, horariosParaDeitar,
  horaParaMin, media, minParaHora, notaHigiene, pearson, resumirNoite,
  ErroSono,
} from "../src/sono.ts";
import type { Noite } from "../src/sono.ts";
import { diarioDemo } from "../src/demo.ts";

test("horaParaMin e minParaHora são inversas", () => {
  assert.equal(horaParaMin("23:10"), 1390);
  assert.equal(minParaHora(1390), "23:10");
  assert.equal(minParaHora(-75), "22:45");
  assert.throws(() => horaParaMin("25:00"), ErroSono);
  assert.throws(() => horaParaMin("meia-noite"), ErroSono);
});

test("diferencaMin atravessa a meia-noite", () => {
  assert.equal(diferencaMin("23:10", "06:40"), 450);
  assert.equal(diferencaMin("00:45", "09:00"), 495);
});

test("resumirNoite: duração, eficiência, dívida e ponto médio", () => {
  const noite: Noite = {
    data: "2026-11-30", deitou: "23:10", latenciaMin: 20, acordou: "06:40",
    despertares: 1, minutosAcordado: 10, qualidade: 4, cafeinaMg: 100,
    telaMin: 30, cochiloMin: 0,
  };
  const r = resumirNoite(noite, 480);
  assert.equal(r.tempoNaCamaMin, 450);
  assert.equal(r.sonoMin, 420);
  assert.equal(r.eficienciaPct, 93.3);
  assert.equal(r.dividaMin, 60);
  assert.equal(r.pontoMedio, "03:00");
});

test("notaHigiene: noite perfeita perto de 100, noite ruim bem abaixo", () => {
  assert.equal(notaHigiene(480, 100, 5, 10, 480), 100);
  assert.ok(notaHigiene(360, 84.7, 3, 45, 480) < 75);
});

test("horariosParaDeitar conta ciclos de 90 min + latência", () => {
  const opcoes = horariosParaDeitar("06:30", 15);
  assert.deepEqual(opcoes.map((o) => o.deitar), ["21:15", "22:45", "00:15"]);
  assert.deepEqual(opcoes.map((o) => o.sonoMin), [540, 450, 360]);
  assert.equal(horariosParaDeitar("07:00", 0, [5])[0].deitar, "23:30");
  assert.throws(() => horariosParaDeitar("06:30", 999), ErroSono);
});

test("media, desvioPadrao e pearson", () => {
  assert.equal(media([2, 4, 6]), 4);
  assert.equal(desvioPadrao([5, 5, 5]), 0);
  assert.ok(Math.abs(desvioPadrao([0, 10]) - 5) < 1e-9);
  assert.equal(pearson([1, 2, 3, 4], [2, 4, 6, 8]), 1);
  assert.equal(pearson([1, 2, 3, 4], [8, 6, 4, 2]), -1);
  assert.equal(pearson([1, 2], [1, 2]), null); // dados de menos
  assert.equal(pearson([7, 7, 7, 7], [1, 2, 3, 4]), null); // sem variação
});

test("duracao formata em h e min", () => {
  assert.equal(duracao(480), "8h00");
  assert.equal(duracao(418), "6h58");
  assert.equal(duracao(618), "10h18");
});

test("analisar a demo: valores exatos das dez noites", () => {
  const a = analisar(diarioDemo());
  assert.equal(a.noites, 10);
  assert.equal(a.sonoMedioMin, 418);
  assert.equal(a.eficienciaMediaPct, 92.3);
  assert.equal(a.dividaAcumuladaMin, 618);
  assert.equal(a.saldoLiquidoMin, 618);
  assert.equal(a.regularidadeDeitarMin, 36);
  assert.equal(a.regularidadeAcordarMin, 50);
  assert.equal(a.jetlagSocialMin, 101);
  assert.equal(a.notaHigieneMedia, 86.1);
  assert.equal(a.correlacaoCafeinaLatencia, 0.96);
  assert.equal(a.correlacaoTelaEficiencia, -0.72);
  assert.match(a.ressalva, /avaliação médica/);
});

test("validação recusa diário implausível", () => {
  const d = diarioDemo();
  assert.throws(() => analisar({ ...d, metaMin: 60 }), ErroSono);
  assert.throws(() => analisar({ ...d, noites: [] }), ErroSono);
  const noiteRuim = { ...d.noites[0], qualidade: 9 };
  assert.throws(() => analisar({ ...d, noites: [noiteRuim] }), ErroSono);
  const semSono = { ...d.noites[0], latenciaMin: 440, minutosAcordado: 20 };
  assert.throws(() => analisar({ ...d, noites: [semSono] }), ErroSono);
});
