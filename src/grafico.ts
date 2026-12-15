// grafico.ts — SVG determinístico gerado pelo próprio código: duração
// do sono de cada noite da demo contra a meta de 8h, desenhado como
// barras de luar sobre a parede azul da cabeceira.

import { executarDemo } from "./demo.ts";
import { duracao, num } from "./sono.ts";

export function gerarGrafico(): string {
  const a = executarDemo();
  const largura = 820, altura = 460;
  const margemEsq = 80, margemDir = 40, topo = 96, base = 384;
  const maximo = Math.max(a.metaMin, ...a.porNoite.map((n) => n.sonoMin)) * 1.08;
  const passo = (largura - margemEsq - margemDir) / a.porNoite.length;
  const larguraBarra = passo * 0.55;
  const yMeta = base - (a.metaMin / maximo) * (base - topo);

  const partes: string[] = [];
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Duração do sono por noite da demo">`);
  partes.push(`<rect width="820" height="460" fill="#1d2a44"/>`);
  // Estrelas fixas (determinísticas).
  const estrelas: Array<[number, number, number]> = [
    [60, 40, 2], [150, 70, 1.6], [300, 34, 2.2], [470, 58, 1.6], [620, 30, 2],
    [730, 66, 1.8], [770, 130, 1.5], [40, 150, 1.5], [700, 210, 1.4], [90, 250, 1.4],
  ];
  for (const [x, y, r] of estrelas) {
    partes.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#f2e7c9" opacity="0.85"/>`);
  }
  // Lua crescente no canto.
  partes.push(`<circle cx="756" cy="52" r="24" fill="#f2e7c9"/>`);
  partes.push(`<circle cx="768" cy="44" r="20" fill="#1d2a44"/>`);
  partes.push(`<text x="80" y="46" font-family="Georgia,serif" font-size="26" fill="#f2e7c9">ARA 530 — sono por noite</text>`);
  partes.push(`<text x="80" y="72" font-family="Georgia,serif" font-size="15" fill="#a9b8d4">Rafael (fictício) · média ${duracao(a.sonoMedioMin)} · dívida acumulada ${duracao(a.dividaAcumuladaMin)}</text>`);
  a.porNoite.forEach((n, i) => {
    const h = (n.sonoMin / maximo) * (base - topo);
    const x = margemEsq + passo * i + (passo - larguraBarra) / 2;
    const y = base - h;
    const cor = n.sonoMin >= a.metaMin ? "#8fd0a8" : "#7fa8d9";
    partes.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${larguraBarra.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${cor}"/>`);
    partes.push(`<text x="${(x + larguraBarra / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#f2e7c9">${duracao(n.sonoMin)}</text>`);
    const rotulo = `${n.data.slice(8, 10)}/${n.data.slice(5, 7)}`;
    partes.push(`<text x="${(x + larguraBarra / 2).toFixed(1)}" y="${base + 24}" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#a9b8d4">${rotulo}</text>`);
  });
  partes.push(`<line x1="${margemEsq - 8}" y1="${yMeta.toFixed(1)}" x2="${largura - margemDir + 8}" y2="${yMeta.toFixed(1)}" stroke="#e8b23a" stroke-width="2" stroke-dasharray="7 5"/>`);
  partes.push(`<text x="${largura - margemDir + 4}" y="${(yMeta - 8).toFixed(1)}" text-anchor="end" font-family="Georgia,serif" font-size="14" fill="#e8b23a">meta ${duracao(a.metaMin)}</text>`);
  partes.push(`<line x1="${margemEsq - 8}" y1="${base}" x2="${largura - margemDir + 8}" y2="${base}" stroke="#f2e7c9" stroke-width="2"/>`);
  partes.push(`<text x="80" y="436" font-family="Georgia,serif" font-size="13" fill="#a9b8d4">Eficiência média ${num(a.eficienciaMediaPct, 1)}% · gerado pelo comando grafico do próprio agente.</text>`);
  partes.push(`</svg>`);
  return partes.join("\n") + "\n";
}
