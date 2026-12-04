import initWasm, { PortiqEngine } from "../wasm/portiq-engine/portiq_engine.js";
import knowledgeBase from "../generated/portiq-knowledge.json";
import type { PortiqResponse, PortiqWorkerRequest, PortiqWorkerResponse } from "../types/portiq";

let engine: PortiqEngine | null = null;

async function ensureEngine(): Promise<PortiqEngine> {
  if (engine) return engine;
  await initWasm();
  engine = new PortiqEngine(JSON.stringify(knowledgeBase));
  return engine;
}

self.onmessage = async (event: MessageEvent<PortiqWorkerRequest>) => {
  const msg = event.data;

  try {
    if (msg.type === "init") {
      const instance = await ensureEngine();
      const reply: PortiqWorkerResponse = {
        id: msg.id,
        type: "ready",
        documentCount: instance.documentCount(),
      };
      self.postMessage(reply);
      return;
    }

    if (msg.type === "reset") {
      engine?.resetContext();
      const reply: PortiqWorkerResponse = { id: msg.id, type: "reset_ok" };
      self.postMessage(reply);
      return;
    }

    if (msg.type === "ask") {
      const instance = await ensureEngine();
      const t0 = performance.now();
      const rawJson = instance.ask(msg.question, 0);
      const elapsed = Math.round((performance.now() - t0) * 100) / 100;
      const parsed = JSON.parse(rawJson) as PortiqResponse;
      parsed.processing_ms = elapsed;

      const reply: PortiqWorkerResponse = {
        id: msg.id,
        type: "answer",
        response: parsed,
      };
      self.postMessage(reply);
    }
  } catch (err) {
    const reply: PortiqWorkerResponse = {
      id: msg.id,
      type: "error",
      error: err instanceof Error ? err.message : "PortIQ worker failure",
    };
    self.postMessage(reply);
  }
};
