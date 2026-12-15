// main.ts — CLI do ARA 530 Sono.
//
//   bin/ara530 demo                 dez noites fictícias (determinística)
//   bin/ara530 demo --json          a mesma demo em JSON
//   bin/ara530 analisar [arquivo]   analisa um diário JSON (sem arquivo: stdin)
//   bin/ara530 ciclos 06:30 [15]    horários de deitar p/ acordar às 06:30
//   bin/ara530 serve [--porta 5300] despertador web em 127.0.0.1:5300
//   bin/ara530 grafico [arquivo]    SVG determinístico
//   bin/ara530 help                 esta ajuda
//
// Tudo local: nenhum byte sai desta máquina.

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analisar, duracao, horariosParaDeitar, ErroSono } from "./sono.ts";
import type { Diario } from "./sono.ts";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 530 · Sono ${VERSAO}
O despertador marca a hora de deitar. O diário guarda como foi a noite.

Diário da noite 100% local (TypeScript no Node 22+, zero dependências):
duração e eficiência do sono, dívida acumulada, regularidade dos
horários, jetlag social, ciclos de ~90 min e nota de higiene.

Uso:
  ./bin/ara530 demo                 dez noites fictícias do Rafael
  ./bin/ara530 demo --json          a mesma demo em JSON
  ./bin/ara530 analisar arq.json    analisa seu diário (formato: exemplo/)
  cat diario.json | ./bin/ara530 analisar
  ./bin/ara530 ciclos 06:30         deitar a que horas p/ acordar 06:30
  ./bin/ara530 ciclos 06:30 20      idem, com latência de 20 min
  ./bin/ara530 serve                cabeceira web em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara530 grafico              imprime assets/grafico.svg
  ./bin/ara530 grafico arq.svg      grava o gráfico em arq.svg
  ./bin/ara530 help                 esta ajuda

Ressalva: organização de rotina, não diagnóstico. Ronco alto, pausas na
respiração, sonolência diurna intensa ou insônia persistente pedem
avaliação médica.
`;

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "versao":
        console.log(`ara530-sono ${VERSAO}`);
        return 0;
      case "demo":
        if (args.includes("--json")) {
          console.log(JSON.stringify(executarDemo(), null, 2));
        } else {
          process.stdout.write(relatorioDemo());
        }
        return 0;
      case "analisar": {
        const texto = args[0] && args[0] !== "-"
          ? readFileSync(args[0], "utf-8")
          : readFileSync(0, "utf-8");
        let diario: Diario;
        try {
          diario = JSON.parse(texto) as Diario;
        } catch {
          throw new ErroSono("JSON do diário inválido");
        }
        console.log(JSON.stringify(analisar(diario), null, 2));
        return 0;
      }
      case "ciclos": {
        const acordar = args[0] ?? "06:30";
        const latencia = args[1] !== undefined ? Number(args[1]) : 15;
        console.log(`Para acordar às ${acordar} (latência de ${latencia} min), deite às:`);
        for (const op of horariosParaDeitar(acordar, latencia)) {
          console.log(`  ${op.deitar}  →  ${op.ciclos} ciclos de ~90 min (${duracao(op.sonoMin)} de sono)`);
        }
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        if (args[0]) {
          writeFileSync(args[0], svg);
          console.log(`gráfico gravado em ${args[0]}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroSono(`porta inválida: ${args[i + 1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : e);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
