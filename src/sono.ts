// sono.ts — núcleo do ARA 530 Sono.
//
// Tudo é cálculo local e determinístico sobre o diário da noite que a
// própria pessoa mantém (JSON): duração e eficiência do sono, dívida
// acumulada contra a meta, regularidade dos horários (desvio padrão),
// jetlag social (ponto médio do sono em dias úteis × fim de semana),
// ciclos de ~90 minutos para planejar a hora de deitar, nota de higiene
// por noite e correlações simples (cafeína × latência, tela ×
// eficiência). Nenhuma integração externa, nenhuma IA, nenhum sensor.
//
// Ressalva: isto é organização de rotina, não diagnóstico. Ronco alto,
// pausas na respiração, sonolência diurna intensa ou insônia persistente
// pedem avaliação médica.

export interface Noite {
  data: string; // AAAA-MM-DD (a noite que começa neste dia)
  deitou: string; // "HH:MM"
  latenciaMin: number; // minutos até adormecer
  acordou: string; // "HH:MM"
  despertares: number;
  minutosAcordado: number; // tempo acordado durante a noite
  qualidade: number; // 1 (péssima) a 5 (ótima), percepção própria
  cafeinaMg: number;
  telaMin: number; // tela na última hora antes de deitar
  cochiloMin: number;
}

export interface Diario {
  pessoa: string;
  metaMin: number; // meta de sono por noite, em minutos
  noites: Noite[];
}

export const RESSALVA =
  "Organização de rotina do sono, não diagnóstico: ronco alto, pausas na respiração, sonolência diurna intensa ou insônia persistente pedem avaliação médica.";

export class ErroSono extends Error {}

const RE_HORA = /^([01]\d|2[0-3]):([0-5]\d)$/;
const RE_DATA = /^\d{4}-\d{2}-\d{2}$/;

export function horaParaMin(hora: string): number {
  const m = RE_HORA.exec(hora);
  if (!m) throw new ErroSono(`hora inválida (use HH:MM): ${JSON.stringify(hora)}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

export function minParaHora(min: number): string {
  const total = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Minutos de `de` até `ate`, atravessando a meia-noite se preciso. */
export function diferencaMin(de: string, ate: string): number {
  const d = horaParaMin(ate) - horaParaMin(de);
  return d > 0 ? d : d + 1440;
}

function faixa(nome: string, valor: number, min: number, max: number): void {
  if (!Number.isFinite(valor) || valor < min || valor > max) {
    throw new ErroSono(`${nome} fora da faixa plausível (${min}–${max}): ${valor}`);
  }
}

export function validar(diario: Diario): Diario {
  if (!diario || typeof diario !== "object") throw new ErroSono("diário inválido");
  faixa("metaMin", diario.metaMin, 240, 720);
  if (!Array.isArray(diario.noites) || diario.noites.length === 0) {
    throw new ErroSono("diário sem noites");
  }
  for (const n of diario.noites) {
    if (!RE_DATA.test(n.data) || Number.isNaN(Date.parse(n.data))) {
      throw new ErroSono(`data inválida (use AAAA-MM-DD): ${JSON.stringify(n.data)}`);
    }
    horaParaMin(n.deitou);
    horaParaMin(n.acordou);
    faixa("latenciaMin", n.latenciaMin, 0, 300);
    faixa("despertares", n.despertares, 0, 30);
    faixa("minutosAcordado", n.minutosAcordado, 0, 480);
    faixa("qualidade", n.qualidade, 1, 5);
    faixa("cafeinaMg", n.cafeinaMg, 0, 2000);
    faixa("telaMin", n.telaMin, 0, 600);
    faixa("cochiloMin", n.cochiloMin, 0, 480);
    const cama = diferencaMin(n.deitou, n.acordou);
    if (cama < 60 || cama > 1080) {
      throw new ErroSono(`tempo na cama implausível em ${n.data}: ${cama} min`);
    }
    if (n.latenciaMin + n.minutosAcordado >= cama) {
      throw new ErroSono(`latência + tempo acordado maior que o tempo na cama em ${n.data}`);
    }
  }
  return diario;
}

export interface ResumoNoite {
  data: string;
  deitou: string;
  acordou: string;
  tempoNaCamaMin: number;
  sonoMin: number;
  eficienciaPct: number;
  latenciaMin: number;
  despertares: number;
  qualidade: number;
  dividaMin: number; // meta − sono (positivo = ficou devendo)
  notaHigiene: number; // 0–100
  pontoMedio: string; // meio do sono, HH:MM
}

/**
 * Nota de higiene da noite (0–100), fórmula aberta e simples:
 * duração vs meta até 40 pts, eficiência até 30, qualidade percebida
 * até 20, latência curta até 10 (≤15 min = cheio, zera aos 75 min).
 */
export function notaHigiene(sonoMin: number, eficienciaPct: number,
  qualidade: number, latenciaMin: number, metaMin: number): number {
  const duracao = 40 * Math.min(1, sonoMin / metaMin);
  const eficiencia = 30 * Math.min(1, eficienciaPct / 100);
  const percebida = 20 * (qualidade / 5);
  const latencia = 10 * Math.max(0, Math.min(1, (75 - latenciaMin) / 60));
  return Math.round((duracao + eficiencia + percebida + latencia) * 10) / 10;
}

export function resumirNoite(n: Noite, metaMin: number): ResumoNoite {
  const cama = diferencaMin(n.deitou, n.acordou);
  const sono = cama - n.latenciaMin - n.minutosAcordado;
  const eficiencia = (100 * sono) / cama;
  const inicioSono = horaParaMin(n.deitou) + n.latenciaMin;
  return {
    data: n.data,
    deitou: n.deitou,
    acordou: n.acordou,
    tempoNaCamaMin: cama,
    sonoMin: sono,
    eficienciaPct: arredondar(eficiencia, 1),
    latenciaMin: n.latenciaMin,
    despertares: n.despertares,
    qualidade: n.qualidade,
    dividaMin: metaMin - sono,
    notaHigiene: notaHigiene(sono, eficiencia, n.qualidade, n.latenciaMin, metaMin),
    pontoMedio: minParaHora(inicioSono + sono / 2),
  };
}

export function media(valores: number[]): number {
  return valores.reduce((a, b) => a + b, 0) / valores.length;
}

/** Desvio padrão populacional. */
export function desvioPadrao(valores: number[]): number {
  if (valores.length < 2) return 0;
  const m = media(valores);
  return Math.sqrt(media(valores.map((v) => (v - m) ** 2)));
}

/** Correlação de Pearson; null se não houver variação ou dados bastantes. */
export function pearson(xs: number[], ys: number[]): number | null {
  if (xs.length < 4 || xs.length !== ys.length) return null;
  const mx = media(xs);
  const my = media(ys);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  }
  if (dx === 0 || dy === 0) return null;
  return arredondar(num / Math.sqrt(dx * dy), 2);
}

export interface OpcaoCiclo {
  ciclos: number;
  deitar: string;
  sonoMin: number;
}

/**
 * Horários de deitar para acordar às `acordar`, contando ciclos de
 * ~90 min de sono + a latência até adormecer. É uma régua de
 * planejamento, não uma promessa fisiológica.
 */
export function horariosParaDeitar(acordar: string, latenciaMin = 15,
  ciclos: number[] = [6, 5, 4]): OpcaoCiclo[] {
  faixa("latenciaMin", latenciaMin, 0, 120);
  const alvo = horaParaMin(acordar);
  return ciclos.map((c) => ({
    ciclos: c,
    deitar: minParaHora(alvo - latenciaMin - c * 90),
    sonoMin: c * 90,
  }));
}

/** Minutos desde as 18h — régua que não quebra na meia-noite. */
function desde18h(hora: string): number {
  return (horaParaMin(hora) - 18 * 60 + 1440) % 1440;
}

function diaDaSemana(data: string): number {
  return new Date(`${data}T12:00:00Z`).getUTCDay(); // 0=dom … 6=sáb
}

export interface Analise {
  pessoa: string;
  noites: number;
  metaMin: number;
  sonoMedioMin: number;
  eficienciaMediaPct: number;
  latenciaMediaMin: number;
  qualidadeMedia: number;
  dividaAcumuladaMin: number; // soma das noites abaixo da meta
  saldoLiquidoMin: number; // soma(meta − sono): positivo = devendo
  regularidadeDeitarMin: number; // desvio padrão do horário de deitar
  regularidadeAcordarMin: number;
  jetlagSocialMin: number | null; // |ponto médio fds − dias úteis|
  notaHigieneMedia: number;
  correlacaoCafeinaLatencia: number | null;
  correlacaoTelaEficiencia: number | null;
  porNoite: ResumoNoite[];
  ressalva: string;
}

export function analisar(diarioBruto: Diario): Analise {
  const diario = validar(diarioBruto);
  const noites = [...diario.noites].sort((a, b) => a.data.localeCompare(b.data));
  const porNoite = noites.map((n) => resumirNoite(n, diario.metaMin));

  const pontosUteis: number[] = [];
  const pontosFds: number[] = [];
  noites.forEach((n, i) => {
    const dia = diaDaSemana(n.data);
    // Noite de sexta (5) e de sábado (6) = fim de semana.
    (dia === 5 || dia === 6 ? pontosFds : pontosUteis).push(desde18h(porNoite[i].pontoMedio));
  });
  const jetlag = pontosUteis.length > 0 && pontosFds.length > 0
    ? Math.round(Math.abs(media(pontosFds) - media(pontosUteis)))
    : null;

  return {
    pessoa: diario.pessoa,
    noites: noites.length,
    metaMin: diario.metaMin,
    sonoMedioMin: Math.round(media(porNoite.map((n) => n.sonoMin))),
    eficienciaMediaPct: arredondar(media(porNoite.map((n) => n.eficienciaPct)), 1),
    latenciaMediaMin: arredondar(media(porNoite.map((n) => n.latenciaMin)), 1),
    qualidadeMedia: arredondar(media(porNoite.map((n) => n.qualidade)), 1),
    dividaAcumuladaMin: porNoite.reduce((s, n) => s + Math.max(0, n.dividaMin), 0),
    saldoLiquidoMin: porNoite.reduce((s, n) => s + n.dividaMin, 0),
    regularidadeDeitarMin: Math.round(desvioPadrao(noites.map((n) => desde18h(n.deitou)))),
    regularidadeAcordarMin: Math.round(desvioPadrao(noites.map((n) => horaParaMin(n.acordou)))),
    jetlagSocialMin: jetlag,
    notaHigieneMedia: arredondar(media(porNoite.map((n) => n.notaHigiene)), 1),
    correlacaoCafeinaLatencia: pearson(
      noites.map((n) => n.cafeinaMg), noites.map((n) => n.latenciaMin)),
    correlacaoTelaEficiencia: pearson(
      noites.map((n) => n.telaMin), porNoite.map((n) => n.eficienciaPct)),
    porNoite,
    ressalva: RESSALVA,
  };
}

export function arredondar(v: number, casas: number): number {
  const p = 10 ** casas;
  return Math.round(v * p) / p;
}

/** 465 → "7h45"; 480 → "8h00". */
export function duracao(min: number): string {
  const sinal = min < 0 ? "−" : "";
  const abs = Math.abs(Math.round(min));
  return `${sinal}${Math.floor(abs / 60)}h${String(abs % 60).padStart(2, "0")}`;
}

/** Número em pt-BR com vírgula decimal. */
export function num(v: number, casas = 0): string {
  return v.toLocaleString("pt-BR", {
    minimumFractionDigits: casas, maximumFractionDigits: casas,
  });
}
