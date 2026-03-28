import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";

/**
 * Minimal DurableObject — its mere presence in the module graph
 * is enough to crash RPC calls to the WorkerEntrypoint below.
 */
export class MyDO extends DurableObject {
  async sayHello(): Promise<string> {
    return "hello from DO";
  }
}

/**
 * WorkerEntrypoint that other workers call via RPC.
 * When MyDO is also exported, RPC calls crash with wallTime=0
 * before any user code executes.
 */
export class MyService extends WorkerEntrypoint {
  async greet(name: string): Promise<string> {
    return `Hello, ${name}!`;
  }

  override async fetch(request: Request): Promise<Response> {
    return new Response("Worker B is alive (fetch works)");
  }
}

// Default export for HTTP fetch (this path works fine)
export default {
  async fetch(request: Request, env: any): Promise<Response> {
    return new Response("Worker B — HTTP fetch works");
  },
};
