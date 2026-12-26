import { CodeBlock } from '@/components/CodeBlock';
import { navigateTo } from '@/store';

export const Flatten_ko = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      flatten
    </h1>

    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      배열을 한 단계 평탄화
    </p>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      flatten이란 무엇인가?
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <strong class="font-semibold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/20 px-2 py-1 rounded">
        flatten
      </strong>{' '}
      은 배열 안의 배열들을 하나의 새 배열로 이어 붙입니다. 중첩을 한 단계만
      풀고, 더 깊은 배열은 그대로 둡니다. 원본 배열은 바뀌지 않습니다.
    </p>

    <CodeBlock
      language="typescript"
      code={`import { flatten } from 'fp-pack';

flatten([[1, 2], [3], []]);
// [1, 2, 3]

flatten([[[1], [2]], [[3]]]);
// [[1], [2], [3]] - 한 단계만 풀림`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      타입 시그니처
    </h2>

    <CodeBlock
      language="typescript"
      code={`function flatten<T>(arr: readonly (readonly T[])[]): T[];`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      실전 예제
    </h2>

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4">
      페이지별 결과 합치기
    </h3>

    {/* inference-usability: flatten joins pages */}
    <CodeBlock
      language="typescript"
      code={`import { flatten } from 'fp-pack';

const pages = [
  ['Alice', 'Bob'],
  ['Carol', 'Dave'],
  ['Eve'],
];

const users = flatten(pages);
// ['Alice', 'Bob', 'Carol', 'Dave', 'Eve']`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      pipe 안에서 사용하기
    </h3>

    {/* inference-usability: flatten in a pipe */}
    <CodeBlock
      language="typescript"
      code={`import { flatten, map, pipe, uniq } from 'fp-pack';

const posts = [
  { title: 'A', tags: ['ts', 'fp'] },
  { title: 'B', tags: ['fp', 'web'] },
];

const allTags = pipe(
  posts,
  map((post) => post.tags),
  flatten,
  uniq
);
// ['ts', 'fp', 'web']`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      소스 코드
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <code class="text-sm">flatten</code>의 내부 구현을 GitHub에서 확인하세요.
    </p>

    <a
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/array/flatten.ts"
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
        href="/ko/array/flattenDeep"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/array/flattenDeep');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-blue-600 dark:text-blue-400 mb-2">
          flattenDeep →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          중첩을 끝까지 평탄화.
        </p>
      </a>

      <a
        href="/ko/array/flatMap"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/array/flatMap');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-purple-600 dark:text-purple-400 mb-2">
          flatMap →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          매핑과 평탄화를 한 번에 처리.
        </p>
      </a>

      <a
        href="/ko/array/chunk"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/array/chunk');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-green-600 dark:text-green-400 mb-2">
          chunk →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          배열을 묶음으로 나누기.
        </p>
      </a>

      <a
        href="/ko/stream/flatten"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/ko/stream/flatten');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-orange-500 dark:hover:border-orange-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-orange-600 dark:text-orange-400 mb-2">
          stream/flatten →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          이터러블을 위한 지연 버전.
        </p>
      </a>
    </div>
  </div>
);
