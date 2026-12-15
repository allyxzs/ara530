# Changelog

## 1.0.0 — 2026-12-15

- Lançamento do ARA 530 — Sono (TypeScript no Node 22+, zero
  dependências), agente de domínio da família 5xx: rotina, qualidade e
  higiene do sono 100% locais, sem sensor nem integração externa.
- Análise do diário da noite em JSON: duração e eficiência por noite,
  dívida acumulada contra a meta, regularidade dos horários (desvio
  padrão), jetlag social (ponto médio do sono em dias úteis × fim de
  semana), nota de higiene com fórmula aberta e correlações de Pearson
  (cafeína × latência, tela × eficiência).
- Planejador de ciclos de ~90 minutos: horários de deitar para acordar
  na hora desejada, contando a latência.
- Despertador de cabeceira em `127.0.0.1:5300`: relógio redondo de
  sinos cujos ponteiros marcam a hora de deitar escolhida, diário da
  noite pautado, checklist de higiene e “noite rápida”; API JSON
  `/api/health`, `/api/demo`, `/api/ciclos`, `/api/analisar`.
- CLI `demo` (determinística, diário fictício), `analisar`, `ciclos`,
  `serve`, `grafico`, `versao` e `help`; gráfico SVG gerado pelo
  próprio código.
- Ressalva clara na UI, no README e na saída da análise: organização
  de rotina, não diagnóstico; sintomas persistentes pedem avaliação
  médica.
