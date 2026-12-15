// servidor.ts — HTTP local do ARA 530, só em 127.0.0.1:5300.
// Sem log de acesso, Cache-Control: no-store. Nada sai da máquina.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { analisar, horariosParaDeitar, ErroSono } from "./sono.ts";
import type { Diario } from "./sono.ts";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 5300;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
  });
  res.end(corpo);
}

function erroJson(res: ServerResponse, status: number, mensagem: string): void {
  responderJson(res, status, { ok: false, erro: mensagem });
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroSono("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf-8"));
  } catch {
    throw new ErroSono("JSON inválido no corpo da requisição");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const rota = url.pathname;
    try {
      if (rota === "/" && req.method === "GET") {
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "content-security-policy":
            "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'",
        });
        res.end(paginaHtml());
        return;
      }
      if ((rota === "/api/health" || rota === "/api/saude") && req.method === "GET") {
        responderJson(res, 200, { ok: true, agente: "ara530", nome: "Sono", versao: VERSAO });
        return;
      }
      if (rota === "/api/demo" && req.method === "GET") {
        responderJson(res, 200, executarDemo());
        return;
      }
      if (rota === "/api/ciclos" && req.method === "GET") {
        const acordar = url.searchParams.get("acordar") ?? "06:30";
        const latencia = Number(url.searchParams.get("latencia") ?? "15");
        responderJson(res, 200, {
          acordar, latenciaMin: latencia,
          opcoes: horariosParaDeitar(acordar, latencia),
        });
        return;
      }
      if (rota === "/api/analisar" && req.method === "POST") {
        const diario = (await lerJson(req)) as Diario;
        responderJson(res, 200, analisar(diario));
        return;
      }
      if (["/", "/api/health", "/api/saude", "/api/demo", "/api/ciclos", "/api/analisar"].includes(rota)) {
        erroJson(res, 405, "método não permitido nesta rota");
        return;
      }
      erroJson(res, 404, "rota não encontrada nesta cabeceira");
    } catch (e) {
      if (e instanceof ErroSono) erroJson(res, 400, e.message);
      else erroJson(res, 500, "erro interno");
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 530 — despertador na cabeceira em http://127.0.0.1:${porta} (só nesta máquina; Ctrl+C desliga)`);
  });
  return servidor;
}
