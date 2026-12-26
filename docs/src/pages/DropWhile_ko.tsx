import { CodeBlock } from '@/components/CodeBlock';
import { navigateTo } from '@/store';

export const DropWhile_ko = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      dropWhile
    </h1>

    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      조건이 참인 동안 배열 앞에서부터 요소 건너뛰기
    </p>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      dropWhile이란 무엇인가?
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <strong class="font-semibold text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/20 px-2 py-1 rounded">
        dropWhile
      </strong>{' '}
      은 조건 함수가 true를 반환하는 동안 배열 앞에서부터 요소를 건너뜁니다.
      조건을 통과하지 못한 첫 요소부터는 모두 남기며, 뒤에 조건을 만족하는
      요소가 있어도 그대로 둡니다. 원본 배열은 바뀌지 않습니다.
    </p>

    <CodeBlock
      language="typescript"
      code={`import { dropWhile } from 'fp-pack';

dropWhile((n: number) => n < 3, [1, 2, 3, 1, 2]);
// [3, 1, 2] - 3부터 모두 남김

dropWhile((n: number) => n < 3, [5, 1, 2]);
// [5, 1, 2] - 첫 요소가 조건을 통과하지 못해 아무것도 건너뛰지 않음`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      타입 시그니처
    </h2>

    <CodeBlock
      language="typescript"
      code={`function dropWhile<T>(predicate: (value: T) => boolean, arr: readonly T[]): T[];
function dropWhile<T>(predicate: (value: T) => boolean): (arr: readonly T[]) => T[];`}
    />

    <p class="mt-6 text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      타입 가드를 넘겨도 요소의 타입은 그대로입니다. 가드를 통과하는 요소가 뒤에
      다시 나올 수 있기 때문입니다. 그런 요소를 모두 없애려면{' '}
      <code class="text-sm">filter</code>를 사용하세요.
    </p>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      실전 예제
    </h2>

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4">
      앞쪽의 빈 줄 없애기
    </h3>

    {/* inference-usability: dropWhile with the array */}
    <CodeBlock
      language="typescript"
      code={`import { dropWhile } from 'fp-pack';

const lines = ['', '', '제목', '', '본문'];
const content = dropWhile((line) => line === '', lines);
// ['제목', '', '본문']`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      takeWhile과 함께 배열을 둘로 나누기
    </h3>

    {/* inference-usability: takeWhile and dropWhile split an array */}
    <CodeBlock
      language="typescript"
      code={`import { dropWhile, takeWhile } from 'fp-pack';

const args = ['--force', '--verbose', 'build', '--watch'];
const isFlag = (arg: string) => arg.startsWith('--');

const flags = takeWhile(isFlag, args);
// ['--force', '--verbose']

const command = dropWhile(isFlag, args);
// ['build', '--watch']`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      소스 코드
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <code class="text-sm">dropWhile</code>의 내부 구현을 GitHub에서
      확인하세요.
    </p>

    <a
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/array/dropWhile.ts"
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
      GitHub에서 보기
    </a>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      관련 함수
    </h2>

    <div class="grid gap-6 mt-6">
      <a
        href="/ko/array/takeWhile"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/array/takeWhile');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-blue-600 dark:text-blue-400 mb-2">
          takeWhile →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          조건이 참인 동안 요소 가져오기.
        </p>
      </a>

      <a
        href="/ko/array/drop"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/array/drop');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-purple-600 dark:text-purple-400 mb-2">
          drop →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          처음 N개 요소 건너뛰기.
        </p>
      </a>

      <a
        href="/ko/array/filter"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/array/filter');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-green-600 dark:text-green-400 mb-2">
          filter →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          조건을 통과한 요소 모두 남기기.
        </p>
      </a>

      <a
        href="/ko/stream/dropWhile"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/stream/dropWhile');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-orange-500 dark:hover:border-orange-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-orange-600 dark:text-orange-400 mb-2">
          stream/dropWhile →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          이터러블을 위한 지연 버전.
        </p>
      </a>
    </div>
  </div>
);
