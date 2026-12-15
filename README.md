<p align="center">
  <img src="assets/logo.svg" width="96" alt="Despertador de cabeceira com sinos marcando 21h15">
</p>

<h1 align="center">ARA 530 — Sono</h1>

<p align="center"><em>O despertador marca a hora de deitar. O diário guarda como foi a noite.</em></p>

<p align="center">
  <img src="assets/demo.gif" width="820" alt="Despertador de cabeceira com os ponteiros girando até 21h15, ao lado do diário da noite do Rafael">
</p>

<p align="center">
  <img src="assets/print.png" width="820" alt="Despertador redondo de sinos sobre o criado-mudo, marcando 21h15, e o diário da noite pautado ao lado">
</p>

O **Sono** é o agente de domínio do descanso da família ARA 5xx: um
despertador de cabeceira com diário da noite, morando na sua máquina.
Você anota as noites num JSON simples (deitou, latência, acordou,
despertares, qualidade, cafeína, tela) e ele calcula **100%
localmente**: duração e eficiência do sono, dívida acumulada contra a
sua meta, regularidade dos horários, jetlag social, nota de higiene e
os horários de deitar por ciclos de ~90 minutos.

Sem conta, sem nuvem, sem pulseira ou sensor, sem IA: estatística
honesta sobre o diário que você mesmo escreveu, em TypeScript no
Node 22+ com zero dependências.

> **Ressalva:** isto é organização de rotina, **não diagnóstico**.
> Ronco alto, pausas na respiração, sonolência diurna intensa ou
> insônia persistente pedem avaliação médica. Ciclos de ~90 minutos
> são uma régua de planejamento, não uma promessa fisiológica.

## A demo: dez noites do Rafael

`./bin/ara530 demo` analisa o diário fictício do Rafael (meta de 8h00
por noite), de 30/11 a 09/12/2026 — sempre os mesmos valores, em
qualquer máquina:

| Noite | Deitou | Acordou | Sono | Eficiência | Nota | Dívida |
|---|---|---|---|---|---|---|
| 2026-11-30 | 23:10 | 06:40 | 7h00 | 93,3% | 88 | +1h00 |
| 2026-12-01 | 23:25 | 06:35 | 6h20 | 88,4% | 77 | +1h40 |
| 2026-12-02 | 22:55 | 06:30 | 7h20 | 96,7% | 96 | +0h40 |
| 2026-12-03 | 23:40 | 06:45 | 6h00 | 84,7% | 72 | +2h00 |
| 2026-12-04 | 00:20 | 08:10 | 7h15 | 92,6% | 88 | +0h45 |
| 2026-12-05 | 00:45 | 09:00 | 7h50 | 94,9% | 93 | +0h10 |
| 2026-12-06 | 23:05 | 06:40 | 6h50 | 90,1% | 81 | +1h10 |
| 2026-12-07 | 22:50 | 06:25 | 7h23 | 97,4% | 96 | +0h37 |
| 2026-12-08 | 23:15 | 06:35 | 6h40 | 90,9% | 80 | +1h20 |
| 2026-12-09 | 23:00 | 06:30 | 7h04 | 94,2% | 89 | +0h56 |

O que o diário conta:

- **Sono médio de 6h58** com eficiência média de **92,3%** — ele dorme
  bem o tempo que passa na cama; o problema é a quantidade.
- **Dívida acumulada de 10h18** em dez noites contra a meta de 8h00.
- **Jetlag social de 101 minutos**: o ponto médio do sono no fim de
  semana fica 1h41 depois do dos dias úteis. Regularidade: deitar
  varia ±36 min, acordar varia ±50 min.
- **Nota de higiene média 86,1/100** (fórmula aberta: duração até 40
  pts, eficiência 30, qualidade percebida 20, latência curta 10).
- No diário dele, **cafeína × latência correlacionam 0,96** e
  **tela × eficiência, −0,72** (Pearson) — correlação no próprio
  registro, não prova de causa.

E o despertador já acerta a noite de hoje: para acordar às **06:30**
com latência de 15 min, deite às **21:15** (6 ciclos, 9h00 de sono),
**22:45** (5 ciclos, 7h30) ou **00:15** (4 ciclos, 6h00).

<p align="center">
  <img src="assets/grafico.svg" width="820" alt="Gráfico de barras do sono por noite, de 6h00 a 7h50, abaixo da linha tracejada da meta de 8h00">
</p>

O gráfico acima é gerado pelo próprio código (`./bin/ara530 grafico`),
byte a byte igual a cada geração — o CI confere com `diff`.

## Como rodar

Requer Node 22.18+ (type stripping nativo; sem build, sem
`npm install`).

```sh
./bin/ara530 demo                                   # demo determinística
./bin/ara530 demo --json                            # a mesma demo em JSON
./bin/ara530 analisar exemplo/noites-exemplo.json   # seu diário → JSON
cat meu-diario.json | ./bin/ara530 analisar         # ou pela entrada padrão
./bin/ara530 ciclos 06:30                           # deitar a que horas?
./bin/ara530 ciclos 07:00 20                        # idem, latência de 20 min
./bin/ara530 serve                                  # cabeceira web local
./bin/ara530 grafico > assets/grafico.svg           # regenera o gráfico
./bin/ara530 --version
```

### Formato do diário

Veja [`exemplo/noites-exemplo.json`](exemplo/noites-exemplo.json) (os
mesmos dados da demo). Resumo: `pessoa`, `metaMin` e `noites[]`, cada
uma com `data`, `deitou`/`acordou` (HH:MM), `latenciaMin`,
`despertares`, `minutosAcordado`, `qualidade` (1–5), `cafeinaMg`,
`telaMin` e `cochiloMin`. Valores implausíveis são recusados com erro
claro em português.

## Interface web — a cabeceira

`./bin/ara530 serve` coloca o despertador em
**http://127.0.0.1:5300** (só nesta máquina): parede azul-meia-noite
com estrelas, relógio redondo de sinos sobre o criado-mudo e o diário
pautado ao lado. Os **ponteiros marcam a hora de deitar** escolhida
(botões de 6/5/4 ciclos vindos da API), a tabela das dez noites vem da
demo local, o **checklist de higiene** pontua na hora e a “noite
rápida” calcula duração, eficiência e dívida da noite que você
informar.

## API JSON (local)

| Rota | Método | O que devolve |
|---|---|---|
| `/api/health` (ou `/api/saude`) | GET | `{ok, agente, nome, versao}` |
| `/api/demo` | GET | análise completa da demo |
| `/api/ciclos?acordar=06:30&latencia=15` | GET | horários de deitar por ciclo |
| `/api/analisar` | POST | análise do diário JSON enviado |

Erros em JSON com 400/404/405, corpo limitado e
`Cache-Control: no-store`.

## Testes

```sh
make test    # node --test (21 testes)
make check   # testes + gráfico byte a byte + demo + exemplo
```

Os testes cobrem horários atravessando a meia-noite, eficiência e
ponto médio, a nota de higiene, os ciclos de 90 min, média/desvio/
Pearson, os valores exatos da demo, o exemplo batendo com a demo,
validações, a CLI e a API (health, página, demo, ciclos, analisar,
erros).

## Privacidade

Tudo roda na sua máquina: o servidor escuta só em `127.0.0.1`, não há
log de acesso, telemetria, conta ou chamada de rede externa. Seu
diário da noite é um arquivo seu, onde você quiser guardá-lo.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
