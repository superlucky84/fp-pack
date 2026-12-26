import { CodeBlock } from '@/components/CodeBlock';
import { navigateTo } from '@/store';

export const PipeAsyncSideEffectStrict = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      pipeAsyncSideEffectStrict{' '}
      <span class="text-base align-middle px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200">
        deprecated
      </span>
    </h1>

    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      Deprecated since 0.15.0 — use pipeAsyncSideEffect instead
    </p>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Why is it deprecated?
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      Since 0.15.0, <code class="text-sm">pipeAsyncSideEffect</code> checks
      every step at compile time and tracks the precise effect union (for
      example{' '}
      <code class="text-sm">SideEffect&lt;'NOT_FOUND' | 'INVALID'&gt;</code>) —
      exactly what <code class="text-sm">pipeAsyncSideEffectStrict</code>{' '}
      provided. The early-exit runtime behavior is unchanged.
    </p>

    <div class="bg-amber-50 dark:bg-amber-900/20 p-4 mb-6 rounded border border-amber-200 dark:border-amber-800">
      <p class="text-sm md:text-base text-amber-900 dark:text-amber-200 leading-relaxed">
        <code class="text-sm">pipeAsyncSideEffectStrict</code> remains an
        exported alias of <code class="text-sm">pipeAsyncSideEffect</code> until
        1.0. Existing imports remain available, but mismatches or missing
        inference context that older overloads hid may now produce errors.
      </p>
    </div>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Migration
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      Replace the import and call with the base name. Both names use the same
      inference and checks, including pipeWithDeps. Prefer value-first for
      generic helpers without input context; see the Pipe Choice Guide for the
      0.15.0 migration.
    </p>

    <CodeBlock
      language="typescript"
      code={`// before
import { pipeAsyncSideEffectStrict, SideEffect } from 'fp-pack';
const check = pipeAsyncSideEffectStrict(
  async (n: number) => (n > 0 ? n : SideEffect.of(() => 'NON_POSITIVE' as const)),
  (n: number) => n * 2
);

// after — same precise effect type: number | SideEffect<'NON_POSITIVE'>
import { pipeAsyncSideEffect, SideEffect } from 'fp-pack';
const check = pipeAsyncSideEffect(
  async (n: number) => (n > 0 ? n : SideEffect.of(() => 'NON_POSITIVE' as const)),
  (n: number) => n * 2
);`}
    />

    <div class="flex flex-wrap gap-4 mt-8">
      <a
        href="/async/pipeAsyncSideEffect"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/async/pipeAsyncSideEffect');
        }}
        class="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        Go to pipeAsyncSideEffect
      </a>
      <a
        href="/guide/pipe-choice-guide"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/guide/pipe-choice-guide');
        }}
        class="inline-block px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
      >
        Read the Pipe Selection Guide
      </a>
    </div>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Source Code
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      The alias is a one-line wrapper around pipeAsyncSideEffect.
    </p>

    <a
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/async/pipeAsyncSideEffectStrict.ts"
      target="_blank"
      rel="noopener noreferrer"
      class="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors"
    >
      <svg
        class="w-5 h-5"
        fill="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
      View on GitHub
    </a>
  </div>
);
