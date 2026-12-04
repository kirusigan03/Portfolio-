import type { PortiqResponse, PortiqWorkerRequest, PortiqWorkerResponse } from "../types/portiq";

const PREFS_KEY = "portiq-preferences-v1";

export interface PortiqPreferences {
  showRetrievalMeta: boolean;
}

export function loadPortiqPreferences(): PortiqPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { showRetrievalMeta: false };
    const parsed = JSON.parse(raw) as Partial<PortiqPreferences>;
    return { showRetrievalMeta: Boolean(parsed.showRetrievalMeta) };
  } catch {
    return { showRetrievalMeta: false };
  }
}

export function savePortiqPreferences(prefs: PortiqPreferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

interface PendingRequest {
  resolve: (value: PortiqWorkerResponse) => void;
  reject: (reason: Error) => void;
}

class PortiqChatService {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingRequest>();
  private initPromise: Promise<number> | null = null;

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    if (typeof Worker === "undefined") {
      throw new Error("Web Workers are not supported in this environment.");
    }

    const worker = new Worker(new URL("../workers/portiq.worker.ts", import.meta.url), {
      type: "module",
    });

    worker.onmessage = (event: MessageEvent<PortiqWorkerResponse>) => {
      const msg = event.data;
      const entry = this.pending.get(msg.id);
      if (!entry) return;
      this.pending.delete(msg.id);

      if (msg.type === "error") {
        entry.reject(new Error(msg.error));
      } else {
        entry.resolve(msg);
      }
    };

    worker.onerror = (err) => {
      const message = err.message || "PortIQ Web Worker error";
      for (const [, entry] of this.pending) {
        entry.reject(new Error(message));
      }
      this.pending.clear();
    };

    this.worker = worker;
    return worker;
  }

  private send(
    payload: { type: "init" } | { type: "ask"; question: string } | { type: "reset" }
  ): Promise<PortiqWorkerResponse> {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      worker.postMessage({ ...payload, id } as PortiqWorkerRequest);
    });
  }

  async init(): Promise<number> {
    if (this.initPromise) return this.initPromise;
    this.initPromise = this.send({ type: "init" }).then((res) => {
      if (res.type === "ready") return res.documentCount;
      throw new Error("Unexpected worker init response");
    });
    return this.initPromise;
  }

  async ask(question: string): Promise<PortiqResponse> {
    const trimmed = question.trim().slice(0, 500);
    if (!trimmed) {
      throw new Error("Please enter a question.");
    }
    await this.init();
    const res = await this.send({ type: "ask", question: trimmed });
    if (res.type === "answer") {
      return res.response;
    }
    throw new Error("Unexpected worker answer response");
  }

  async resetContext(): Promise<void> {
    if (!this.worker) return;
    await this.send({ type: "reset" });
  }

  dispose(): void {
    this.worker?.terminate();
    this.worker = null;
    this.initPromise = null;
    this.pending.clear();
  }
}

export const portiqService = new PortiqChatService();
