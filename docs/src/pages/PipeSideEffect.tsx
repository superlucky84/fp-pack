import { CodeBlock } from '@/components/CodeBlock';
import { navigateTo } from '@/store';

export const PipeSideEffect = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      pipeSideEffect
    </h1>

    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      Compose functions left to right with SideEffect short-circuiting
    </p>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      What is pipeSideEffect?
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <strong class="font-semibold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/20 px-2 py-1 rounded">
        pipeSideEffect
      </strong>{' '}
      composes functions like <strong>pipe</strong>, but allows returning a{' '}
      <strong class="font-semibold">SideEffect</strong> to halt the pipeline
      early. It also accepts a SideEffect as input and simply returns it
      unchanged. Prefer value-first{' '}
      <code class="text-sm">pipeSideEffect(data, ...)</code> for inference, and
      use function-first when you need a reusable pipeline. Use{' '}
      <strong>pipe</strong> for pure pipelines without early exit.
    </p>

    <CodeBlock
      language="typescript"
      code={`import { pipeSideEffect, SideEffect, runPipeResult } from 'fp-pack';

const validateAge = (age: number) =>
  age >= 18
    ? age
    : SideEffect.of(() => {
        throw new Error('Must be 18 or older');
      });

// runPipeResult must be called OUTSIDE the pipeline
runPipeResult(
  pipeSideEffect(
    15,
    validateAge,
    (age: number) => age * 2,
    (age: number) => \`Age: \${age}\`
  )
); // Throws: Error: Must be 18 or older`}
    />

    <div class="bg-green-50 dark:bg-green-900/20 p-4 mb-6 rounded border border-green-200 dark:border-green-800 mt-6">
      <p class="text-sm md:text-base text-green-800 dark:text-green-200 leading-relaxed">
        <span class="font-medium">✅ When to use pipeSideEffect?</span>
        <br />
        <br />
        All steps are sync and at least one can fail.
        <br />
        <br />
        If no step can fail, use{' '}
        <code class="bg-green-100 dark:bg-green-900/40 px-1 py-0.5 rounded">
          pipe
        </code>
        . If any step is async, use{' '}
        <code class="bg-green-100 dark:bg-green-900/40 px-1 py-0.5 rounded">
          pipeAsyncSideEffect
        </code>
        .
      </p>
    </div>

    <CodeBlock
      language="typescript"
      code={`// All sync, no step can fail: pipe
import { pipe, map, filter } from 'fp-pack';

const processData = pipe(
  users,
  filter(isValid),
  map(transform)
);

// All sync, a step can fail: pipeSideEffect
import { pipeSideEffect, runPipeResult } from 'fp-pack';

const result = runPipeResult(
  pipeSideEffect(
    input,
    validateOrStop,  // Might return SideEffect
    transform,
    save
  )
);`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Type Signature
    </h2>

    <CodeBlock
      language="typescript"
      code={`// E1, E2 = effects a step may return. The result carries their exact union;
// when no step can return a SideEffect, the result is plain R.
function pipeSideEffect<A, B, R>(
  a: A,
  ab: (a: A) => B | SideEffect<E1>,
  bc: (b: B) => R | SideEffect<E2>
): R | SideEffect<E1 | E2>;

function pipeSideEffect<A, B, R>(
  ab: (a: A) => B | SideEffect<E1>,
  bc: (b: B) => R | SideEffect<E2>
): <E = never>(a: A | SideEffect<E>) => R | SideEffect<E1 | E2 | E>;
// A SideEffect given as the input is returned as it is, and its effect E joins the result type.`}
    />

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      Each step can return a normal value or a SideEffect. If a SideEffect
      appears, the pipeline stops immediately and returns it.
    </p>

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4">
      Precise Effect Types
    </h3>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <code class="text-sm">pipeSideEffect</code> keeps the exact union of every
      SideEffect a step can return, so you can narrow precisely across branches.
      Before 0.15.0 this required{' '}
      <code class="text-sm">pipeSideEffectStrict</code>, which is now a
      deprecated alias.
    </p>

    <CodeBlock
      language="typescript"
      code={`import { pipeSideEffect, SideEffect } from 'fp-pack';

// Result type: number | SideEffect<'NEGATIVE' | 0>
const result = pipeSideEffect(
  5,
  (n: number) => (n > 0 ? n : SideEffect.of(() => 'NEGATIVE' as const)),
  (n) => (n > 10 ? n : SideEffect.of(() => 0 as const))
);`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mt-8 mb-4">
      Saved Pipelines as Steps
    </h3>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      A pipeline saved as a function can be a step of another pipeline. The
      result type lists its failures too.
    </p>

    {/* inference-usability: saved pipelines as steps */}
    <CodeBlock
      language="typescript"
      code={`import { pipeSideEffect, SideEffect } from 'fp-pack';

const parse = pipeSideEffect(
  (n: number) => (n > 0 ? n : SideEffect.of(() => 'LOW' as const)),
  (n) => n.toFixed()
);
const measure = pipeSideEffect(
  (s: string) => (s.length < 9 ? s : SideEffect.of(() => 'LONG' as const)),
  (s) => s.length
);

// Result type: number | SideEffect<'LOW' | 'LONG'>
const result = pipeSideEffect(1, parse, measure);

type Parsed = ReturnType<typeof parse>; // string | SideEffect<'LOW'>`}
    />

    <div class="border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20 p-4 mb-6 rounded-r mt-6">
      <p class="text-sm md:text-base text-red-800 dark:text-red-200 leading-relaxed">
        <span class="font-medium">🚨 Critical: runPipeResult Type Safety</span>
        <br />
        <br />
        <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
          runPipeResult&lt;T, R=any&gt;
        </code>{' '}
        has a default type parameter{' '}
        <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
          R=any
        </code>
        .
        <br />
        <br />✅{' '}
        <strong>If the input type is precise, inference is preserved.</strong>
        <br />
        ⚠️{' '}
        <strong>
          If the input is widened to{' '}
          <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
            SideEffect&lt;any&gt;
          </code>{' '}
          or{' '}
          <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
            any
          </code>{' '}
          (for example, a value you annotated as such yourself), the result
          becomes{' '}
          <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
            any
          </code>
          .
        </strong>
        <br />✅{' '}
        <strong>
          If the input is narrowed to{' '}
          <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
            SideEffect&lt;R&gt;
          </code>
          ,{' '}
          <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
            runPipeResult
          </code>{' '}
          returns{' '}
          <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
            R
          </code>
          .
        </strong>
        <br />
        <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded text-xs">
          const result = runPipeResult(widenedValue); // result: any (widened
          input)
        </code>
        <br />
        <br />✅{' '}
        <strong>
          For precise type safety, use{' '}
          <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
            isSideEffect
          </code>{' '}
          type guard:
        </strong>
        <br />
        <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded text-xs">
          if (!isSideEffect(result)) {'{'} /* exact type */ {'}'}
        </code>
        <br />
        <br />
        Or explicitly provide type parameters:
        <br />
        <code class="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded text-xs">
          runPipeResult&lt;SuccessType, ErrorType&gt;(result)
        </code>
      </p>
    </div>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Working with SideEffect
    </h2>

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4">
      Basic SideEffect Usage
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { pipeSideEffect, SideEffect, runPipeResult } from 'fp-pack';

const validateAge = (age: number) => {
  if (age < 0) {
    // Return SideEffect to stop pipeline
    return SideEffect.of(() => {
      throw new Error('Age cannot be negative');
    });
  }
  return age;
};

// runPipeResult must be called OUTSIDE the pipeline
try {
  runPipeResult(
    pipeSideEffect(
      -5,
      validateAge,
      (age: number) => age * 2,  // This won't execute if SideEffect is returned
      (age: number) => \`Age: \${age}\`
    )
  );  // Throws: Error: Age cannot be negative
} catch (error) {
  console.error(error.message);
}

// Normal execution continues
const result = runPipeResult(
  pipeSideEffect(
    10,
    validateAge,
    (age: number) => age * 2,
    (age: number) => \`Age: \${age}\`
  )
);
console.log(result);  // "Age: 20"`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      Conditional Early Exit
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { pipeSideEffect, SideEffect, runPipeResult } from 'fp-pack';

interface User {
  id: number;
  name: string;
  role: 'admin' | 'user';
}

const checkPermission = (user: User) => {
  if (user.role !== 'admin') {
    return SideEffect.of(() => ({
      error: 'Unauthorized',
      message: 'Admin access required'
    }));
  }
  return user;
};

const adminUser = { id: 1, name: 'Alice', role: 'admin' as const };
const normalUser = { id: 2, name: 'Bob', role: 'user' as const };

// Admin can proceed - runPipeResult called OUTSIDE
const result1 = runPipeResult(
  pipeSideEffect(
    adminUser,
    checkPermission,
    (user: User) => {
      console.log(\`Deleting user: \${user.name}\`);
      return { success: true, deletedId: user.id };
    }
  )
);
// Logs: "Deleting user: Alice"
console.log(result1);  // { success: true, deletedId: 1 }

// Normal user gets error immediately
const result2 = runPipeResult(
  pipeSideEffect(
    normalUser,
    checkPermission,
    (user: User) => {
      console.log(\`Deleting user: \${user.name}\`);
      return { success: true, deletedId: user.id };
    }
  )
);
console.log(result2);  // { error: 'Unauthorized', message: 'Admin access required' }`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      Deferred Logging and Side Effects
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { pipeSideEffect, SideEffect, runPipeResult } from 'fp-pack';

const divide = (a: number, b: number) => {
  if (b === 0) {
    return SideEffect.of(() => {
      console.error('Division by zero!');
      return NaN;
    }, 'division-by-zero');  // Optional label for debugging
  }
  return a / b;
};

// Normal calculation - runPipeResult called OUTSIDE
const result1 = runPipeResult(
  pipeSideEffect(
    { a: 10, b: 2 },
    (input: { a: number; b: number }) => divide(input.a, input.b),
    (result: number) => result * 100,
    (result: number) => Math.round(result)
  )
);
console.log(result1);  // 500

// Division by zero executes SideEffect and logs
const result2 = runPipeResult(
  pipeSideEffect(
    { a: 10, b: 0 },
    (input: { a: number; b: number }) => divide(input.a, input.b),
    (result: number) => result * 100,
    (result: number) => Math.round(result)
  )
);
// Logs: "Division by zero!"
console.log(result2);  // NaN`}
    />

    <div class="border-l-4 border-orange-500 bg-orange-50 dark:bg-orange-900/20 p-4 mb-6 rounded-r">
      <p class="text-sm md:text-base text-orange-800 dark:text-orange-200 leading-relaxed">
        <span class="font-medium">⚠️ Important:</span>
        <br />
        <br />
        <code class="bg-orange-100 dark:bg-orange-900/40 px-1 py-0.5 rounded">
          runPipeResult()
        </code>{' '}
        and{' '}
        <code class="bg-orange-100 dark:bg-orange-900/40 px-1 py-0.5 rounded">
          matchSideEffect()
        </code>{' '}
        must be called <strong>OUTSIDE</strong> the{' '}
        <code class="bg-orange-100 dark:bg-orange-900/40 px-1 py-0.5 rounded">
          pipeSideEffect
        </code>{' '}
        chain.
        <br />
        <br />
        A SideEffect stops the chain before later steps run, so a result handler
        inside the pipeline will not receive that effect. Handle the completed
        result at the boundary.
        <br />
        <br />
        Always:{' '}
        <code class="bg-orange-100 dark:bg-orange-900/40 px-1 py-0.5 rounded">
          runPipeResult(pipeline(input))
        </code>
      </p>
    </div>

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      SideEffect Composition Rule
    </h3>

    <div class="border-l-4 border-purple-500 bg-purple-50 dark:bg-purple-900/20 p-4 mb-6 rounded-r">
      <p class="text-sm md:text-base text-purple-800 dark:text-purple-200 leading-relaxed">
        <span class="font-medium">🔄 Critical Rule: SideEffect Contagion</span>
        <br />
        <br />
        When the input or a step can produce an effect,{' '}
        <code class="bg-purple-100 dark:bg-purple-900/40 px-1 py-0.5 rounded">
          pipeSideEffect
        </code>{' '}
        returns{' '}
        <code class="bg-purple-100 dark:bg-purple-900/40 px-1 py-0.5 rounded">
          T | SideEffect&lt;E&gt;
        </code>
        . With no possible effect, it returns{' '}
        <code class="bg-purple-100 dark:bg-purple-900/40 px-1 py-0.5 rounded">
          T
        </code>
        .
        <br />
        <br />
        While the result can contain a SideEffect, continue with{' '}
        <code class="bg-purple-100 dark:bg-purple-900/40 px-1 py-0.5 rounded">
          pipeSideEffect
        </code>
        . After handling or narrowing away the effect, ordinary values can use
        pure pipes again.
      </p>
    </div>

    <CodeBlock
      language="typescript"
      code={`import { pipe, pipeSideEffect, SideEffect } from 'fp-pack';

const validateUserPipeline = pipeSideEffect(
  findUser,
  validateAge
);
// Result type: User | SideEffect

const userId = 1;

// ❌ WRONG - pipe cannot handle SideEffect
const wrongPipeline = pipe(
  userId,
  validateUserPipeline,  // Returns User | SideEffect
  (user) => user.email   // Type error! SideEffect has no 'email' property
);

// ✅ CORRECT - Keep using pipeSideEffect
const correctPipeline = pipeSideEffect(
  userId,
  validateUserPipeline,  // User | SideEffect - handled correctly
  (user) => user.email,  // Automatically skipped if SideEffect
  sendEmail
);`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Choosing Your Pipe
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      Choose by async work and SideEffect early exits. All four pipes check step
      compatibility and infer callbacks through 32 steps after the first
      argument. Compose smaller pipelines for longer inline chains. The guide
      covers these boundaries and the 0.15.0 migration.
    </p>

    <a
      href="/guide/pipe-choice-guide"
      onClick={(e: Event) => {
        e.preventDefault();
        navigateTo('/guide/pipe-choice-guide');
      }}
      class="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      Read the Pipe Selection Guide
    </a>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Source Code
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      View the implementation of <code class="text-sm">pipeSideEffect</code> on
      GitHub to see how it works internally.
    </p>

    <a
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/composition/pipeSideEffect.ts"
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

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      Related Functions
    </h2>

    <div class="grid gap-6 mt-6">
      <a
        href="/composition/pipe"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/composition/pipe');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-blue-600 dark:text-blue-400 mb-2">
          pipe →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          Pure left-to-right function composition without SideEffect
          short-circuiting.
        </p>
      </a>

      <a
        href="/async/pipeAsyncSideEffect"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/async/pipeAsyncSideEffect');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-purple-600 dark:text-purple-400 mb-2">
          pipeAsyncSideEffect →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          Async pipelines with SideEffect short-circuiting.
        </p>
      </a>

      <a
        href="/composition/sideEffect"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/composition/sideEffect');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-orange-500 dark:hover:border-orange-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-orange-600 dark:text-orange-400 mb-2">
          sideEffect →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          Deferred execution container for conditional pipeline halting.
        </p>
      </a>
    </div>
  </div>
);
