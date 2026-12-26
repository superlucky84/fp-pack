import { CodeBlock } from '@/components/CodeBlock';
import { routeHref } from '@/store';

export const Scan_ko = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      scan
    </h1>
    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      각 단계의 누적 결과를 배열에 담습니다. 초깃값은 첫 계산에만 사용하고 결과
      배열에는 넣지 않습니다. 빈 배열을 입력하면 빈 배열을 반환합니다.
    </p>
    <CodeBlock
      language="typescript"
      code={`import { scan } from 'fp-pack';

const add = (sum: number, n: number) => sum + n;
scan(add, 0, [1, 2, 3]); // [1, 3, 6]

const totals = scan(add, 10);
totals([1, 2]); // [11, 13]
totals([]); // []`}
    />
    <h2 class="text-2xl font-medium text-gray-900 dark:text-white mt-10 mb-4">
      타입 시그니처
    </h2>
    <CodeBlock
      language="typescript"
      code={`function scan<T, R>(fn: (acc: R, value: T) => R): (initial: R) => (arr: readonly T[]) => R[];
function scan<T, R>(fn: (acc: R, value: T) => R, initial: R): (arr: readonly T[]) => R[];
function scan<T, R>(fn: (acc: R, value: T) => R, initial: R, arr: readonly T[]): R[];`}
    />
    <a
      class="text-blue-600 dark:text-blue-400"
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/array/scan.ts"
    >
      소스 보기 ↗
    </a>
    <h2 class="text-2xl font-medium text-gray-900 dark:text-white mt-10 mb-4">
      관련 함수
    </h2>
    <div class="grid gap-4 md:grid-cols-2">
      <a
        class="rounded-lg p-5 bg-gray-50 dark:bg-gray-800 text-blue-600 dark:text-blue-400 hover:underline"
        href={routeHref('/array/reduce')}
      >
        reduce →
      </a>
      <a
        class="rounded-lg p-5 bg-gray-50 dark:bg-gray-800 text-blue-600 dark:text-blue-400 hover:underline"
        href={routeHref('/stream/scan')}
      >
        stream/scan →
      </a>
    </div>
  </div>
);
