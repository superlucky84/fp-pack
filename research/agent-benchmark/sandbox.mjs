// Loaded before an answer. The answer gets fp-pack and its services, and nothing else of Node.
import { registerHooks } from 'node:module';

const ALLOWED = ['fp-pack', 'fp-pack/stream', './services.ts'];

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.endsWith('/solution.ts') && !ALLOWED.includes(specifier)) {
      throw new Error(`the answer imports ${specifier}`);
    }
    return next(specifier, context);
  },
});
process.getBuiltinModule = undefined;
for (const name of ['fetch', 'WebSocket', 'EventSource']) delete globalThis[name];
