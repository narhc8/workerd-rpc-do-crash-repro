interface Env {
  WORKER_B: Service<import("../../worker-b/src/index").MyService>;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Test 1: RPC call (this crashes with wallTime=0)
    if (url.pathname === "/rpc") {
      try {
        const result = await env.WORKER_B.greet("world");
        return new Response(`RPC result: ${result}`);
      } catch (err) {
        return new Response(
          `RPC FAILED: ${err instanceof Error ? err.message : String(err)}`,
          { status: 500 },
        );
      }
    }

    // Test 2: HTTP fetch (this works fine)
    if (url.pathname === "/fetch") {
      try {
        const resp = await env.WORKER_B.fetch(
          new Request("https://fake/health"),
        );
        const text = await resp.text();
        return new Response(`Fetch result: ${text}`);
      } catch (err) {
        return new Response(
          `Fetch FAILED: ${err instanceof Error ? err.message : String(err)}`,
          { status: 500 },
        );
      }
    }

    return new Response(
      "Repro: GET /rpc (crashes) or GET /fetch (works)\n",
    );
  },
};
