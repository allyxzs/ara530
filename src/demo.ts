// demo.ts — demonstração determinística e offline: dez noites do diário
// fictício do Rafael. Os mesmos dados estão em exemplo/noites-exemplo.json;
// um teste garante que os dois batem.

import { analisar, duracao, horariosParaDeitar, num } from "./sono.ts";
import type { Analise, Diario } from "./sono.ts";

export function diarioDemo(): Diario {
  return {
    pessoa: "Rafael (fictício)",
    metaMin: 480,
    noites: [
      { data: "2026-11-30", deitou: "23:10", latenciaMin: 20, acordou: "06:40", despertares: 1, minutosAcordado: 10, qualidade: 4, cafeinaMg: 100, telaMin: 30, cochiloMin: 0 },
      { data: "2026-12-01", deitou: "23:25", latenciaMin: 35, acordou: "06:35", despertares: 2, minutosAcordado: 15, qualidade: 3, cafeinaMg: 200, telaMin: 60, cochiloMin: 0 },
      { data: "2026-12-02", deitou: "22:55", latenciaMin: 15, acordou: "06:30", despertares: 0, minutosAcordado: 0, qualidade: 5, cafeinaMg: 50, telaMin: 15, cochiloMin: 0 },
      { data: "2026-12-03", deitou: "23:40", latenciaMin: 45, acordou: "06:45", despertares: 2, minutosAcordado: 20, qualidade: 3, cafeinaMg: 300, telaMin: 90, cochiloMin: 0 },
      { data: "2026-12-04", deitou: "00:20", latenciaMin: 25, acordou: "08:10", despertares: 1, minutosAcordado: 10, qualidade: 4, cafeinaMg: 150, telaMin: 70, cochiloMin: 0 },
      { data: "2026-12-05", deitou: "00:45", latenciaMin: 20, acordou: "09:00", despertares: 1, minutosAcordado: 5, qualidade: 4, cafeinaMg: 80, telaMin: 80, cochiloMin: 0 },
      { data: "2026-12-06", deitou: "23:05", latenciaMin: 30, acordou: "06:40", despertares: 1, minutosAcordado: 15, qualidade: 3, cafeinaMg: 120, telaMin: 50, cochiloMin: 40 },
      { data: "2026-12-07", deitou: "22:50", latenciaMin: 12, acordou: "06:25", despertares: 0, minutosAcordado: 0, qualidade: 5, cafeinaMg: 40, telaMin: 10, cochiloMin: 0 },
      { data: "2026-12-08", deitou: "23:15", latenciaMin: 28, acordou: "06:35", despertares: 2, minutosAcordado: 12, qualidade: 3, cafeinaMg: 180, telaMin: 65, cochiloMin: 0 },
      { data: "2026-12-09", deitou: "23:00", latenciaMin: 18, acordou: "06:30", despertares: 1, minutosAcordado: 8, qualidade: 4, cafeinaMg: 90, telaMin: 25, cochiloMin: 0 },
    ],
  };
}

export function executarDemo(): Analise {
  return analisar(diarioDemo());
}

export function relatorioDemo(): string {
  const a = executarDemo();
  const linhas: string[] = [];
  linhas.push("ARA 530 — Sono · diário da noite do Rafael (fictício)");
  linhas.push(`Dez noites anotadas à cabeceira, meta de ${duracao(a.metaMin)} por noite.`);
  linhas.push("");
  linhas.push("Noite       Deitou  Acordou  Sono   Efic.   Nota  Dívida");
  for (const n of a.porNoite) {
    linhas.push(
      `${n.data}  ${n.deitou}   ${n.acordou}   ${duracao(n.sonoMin)}  ${num(n.eficienciaPct, 1).padStart(5)}%  ` +
      `${num(n.notaHigiene).padStart(4)}  ${n.dividaMin > 0 ? "+" + duracao(n.dividaMin) : duracao(n.dividaMin)}`);
  }
  linhas.push("");
  linhas.push(`Sono médio: ${duracao(a.sonoMedioMin)} · eficiência média ${num(a.eficienciaMediaPct, 1)}% · ` +
    `latência média ${num(a.latenciaMediaMin)} min · qualidade média ${num(a.qualidadeMedia, 1)}/5`);
  linhas.push(`Dívida acumulada: ${duracao(a.dividaAcumuladaMin)} em ${a.noites} noites ` +
    `(saldo líquido ${duracao(a.saldoLiquidoMin)} contra a meta)`);
  linhas.push(`Regularidade: deitar varia ±${a.regularidadeDeitarMin} min · acordar varia ±${a.regularidadeAcordarMin} min` +
    (a.jetlagSocialMin !== null ? ` · jetlag social de ${a.jetlagSocialMin} min` : ""));
  linhas.push(`Nota de higiene média: ${num(a.notaHigieneMedia, 1)}/100`);
  if (a.correlacaoCafeinaLatencia !== null) {
    linhas.push(`Correlação cafeína × latência: ${num(a.correlacaoCafeinaLatencia, 2)} ` +
      `(mais cafeína, mais tempo para adormecer — no diário dele)`);
  }
  if (a.correlacaoTelaEficiencia !== null) {
    linhas.push(`Correlação tela × eficiência: ${num(a.correlacaoTelaEficiencia, 2)} ` +
      `(mais tela antes de deitar, sono menos eficiente — no diário dele)`);
  }
  linhas.push("");
  linhas.push("Para acordar às 06:30 (latência de 15 min), o despertador sugere deitar:");
  for (const op of horariosParaDeitar("06:30", 15)) {
    linhas.push(`  ${op.deitar}  →  ${op.ciclos} ciclos de ~90 min (${duracao(op.sonoMin)} de sono)`);
  }
  linhas.push("");
  linhas.push(a.ressalva);
  return linhas.join("\n") + "\n";
}
