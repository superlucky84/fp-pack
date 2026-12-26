import { CodeBlock } from '@/components/CodeBlock';
import { routeHref } from '@/store';

export const Concat_ko = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      concat
    </h1>
    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      두 배열을 변경하지 않고 합칩니다. 두 번째 인자가 결과의 앞에 오므로 뒤에
      붙일 배열을 미리 지정할 수 있습니다.
    </p>
    <CodeBlock
      language="typescript"
      code={`import { concat } from 'fp-pack';

concat([3], [1, 2]); // [1, 2, 3]

const addSuffix = concat([3, 4]);
addSuffix([1, 2]); // [1, 2, 3, 4]`}
    />
    <h2 class="text-2xl font-medium text-gray-900 dark:text-white mt-10 mb-4">
      타입 시그니처
    </h2>
    <CodeBlock
      language="typescript"
      code={`function concat<T>(other: readonly T[]): (arr: readonly T[]) => T[];
function concat<T>(other: readonly T[], arr: readonly T[]): T[];`}
    />
    <a
      class="text-blue-600 dark:text-blue-400"
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/array/concat.ts"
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
        href={routeHref('/stream/concat')}
      >
        stream/concat →
      </a>
    </div>
  </div>
);
