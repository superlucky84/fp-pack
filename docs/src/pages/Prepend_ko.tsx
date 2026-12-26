import { CodeBlock } from '@/components/CodeBlock';
import { routeHref } from '@/store';

export const Prepend_ko = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      prepend
    </h1>
    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      배열 앞에 값 하나를 추가한 새 배열을 반환합니다. 원본 배열은 그대로
      유지됩니다.
    </p>
    <CodeBlock
      language="typescript"
      code={`import { prepend } from 'fp-pack';

prepend(0, [1, 2]); // [0, 1, 2]

prepend(0)([]); // [0]`}
    />
    <h2 class="text-2xl font-medium text-gray-900 dark:text-white mt-10 mb-4">
      타입 시그니처
    </h2>
    <CodeBlock
      language="typescript"
      code={`function prepend<T>(value: T): (arr: readonly T[]) => T[];
function prepend<T>(value: T, arr: readonly T[]): T[];`}
    />
    <a
      class="text-blue-600 dark:text-blue-400"
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/array/prepend.ts"
    >
      소스 보기 ↗
    </a>
    <h2 class="text-2xl font-medium text-gray-900 dark:text-white mt-10 mb-4">
      관련 함수
    </h2>
    <div class="grid gap-4 md:grid-cols-2">
      <a
        class="rounded-lg p-5 bg-gray-50 dark:bg-gray-800 text-blue-600 dark:text-blue-400 hover:underline"
        href={routeHref('/array/append')}
      >
        append →
      </a>
      <a
        class="rounded-lg p-5 bg-gray-50 dark:bg-gray-800 text-blue-600 dark:text-blue-400 hover:underline"
        href={routeHref('/stream/prepend')}
      >
        stream/prepend →
      </a>
    </div>
  </div>
);
