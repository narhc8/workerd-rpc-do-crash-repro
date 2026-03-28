# WorkerEntrypoint RPC + DurableObject Co-Export Crash

**Issue:** [cloudflare/workerd#6453](https://github.com/cloudflare/workerd/issues/6453)

## Bug

When a Worker exports both a `WorkerEntrypoint` subclass and a `DurableObject` subclass, any RPC call to the `WorkerEntrypoint` crashes immediately with `wallTime=0 cpuTime=0 outcome=exception`. HTTP `fetch()` to the same worker works fine.

## Reproduce

1. Deploy both workers:
   ```bash
   npm install
   npm run deploy
   ```

2. Test RPC (crashes):
   ```bash
   curl https://<worker-a>.workers.dev/rpc
   # → 500: RPC FAILED: internal error
   ```

3. Test HTTP fetch (works):
   ```bash
   curl https://<worker-a>.workers.dev/fetch
   # → 200: Fetch result: Worker B — HTTP fetch works
   ```

## Structure

- **worker-b**: Target worker that exports both `MyDO extends DurableObject` and `MyService extends WorkerEntrypoint`
- **worker-a**: Caller worker that invokes `worker-b` via RPC (`/rpc`) and HTTP fetch (`/fetch`)

## Expected

Both `/rpc` and `/fetch` should return 200 OK.

## Actual

`/rpc` crashes with `wallTime=0` before any user code executes. `/fetch` works fine.
