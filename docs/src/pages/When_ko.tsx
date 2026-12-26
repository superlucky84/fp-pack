import { CodeBlock } from '@/components/CodeBlock';
import { navigateTo } from '@/store';

export const When_ko = () => (
  <div class="prose prose-lg dark:prose-invert max-w-none">
    <h1 class="text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white mb-6">
      when
    </h1>

    <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
      조건이 참일 때만 함수 적용
    </p>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 mb-6">
      문자열 또는 null을 받으면 <code>when((v) =&gt; v !== null, trim)</code>을
      사용할 수 있습니다. TypeScript가 조건을 확인하기 전에 콜백의 타입을 검사해
      오류가 나면 <code>trim</code>을 <code>(v) =&gt; trim(v)</code>으로
      감싸세요.
    </p>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      when이란 무엇인가?
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <strong class="font-semibold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/20 px-2 py-1 rounded">
        when
      </strong>{' '}
      은 조건부로 변환을 적용하는 함수를 생성합니다. 값을 조건 함수로
      테스트하고, 조건이 true를 반환하면 주어진 함수를 적용합니다. 그렇지 않으면
      원래 값을 변경하지 않고 반환합니다.
      <br />
      <br />
      이는 <strong>조건부 변환</strong>, <strong>데이터 검증</strong>,
      <strong>정규화</strong>, 그리고 <strong>선택적 처리</strong>에 유용합니다.
      <br />
      <br />
      "이 조건이 충족될 때만 이 값을 변환하라"는 의미로 생각하면 됩니다.
    </p>

    <CodeBlock
      language="typescript"
      code={`import { when } from 'fp-pack';

const doubleIfPositive = when(
  (n: number) => n > 0,
  (n) => n * 2
);

doubleIfPositive(5);   // 10 (양수이므로 2배)
doubleIfPositive(-3);  // -3 (음수이므로 변경 없음)
doubleIfPositive(0);   // 0  (0이므로 변경 없음)`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      타입 시그니처
    </h2>

    <CodeBlock
      language="typescript"
      code={`function when<T>(
  predicate: (value: T) => boolean,
  fn: (value: T) => T
): (value: T) => T;

// 조건 함수와 변환 함수를 받음
// 조건부로 변환을 적용하는 함수를 반환`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      기본 사용법
    </h2>

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4">
      간단한 변환
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { when } from 'fp-pack';

// 비어있지 않을 때만 대문자로 변환
const capitalizeIfNotEmpty = when(
  (s: string) => s.length > 0,
  (s) => s.toUpperCase()
);

capitalizeIfNotEmpty('hello');  // 'HELLO'
capitalizeIfNotEmpty('');        // ''

// 짝수일 때만 2배로
const doubleIfEven = when(
  (n: number) => n % 2 === 0,
  (n) => n * 2
);

doubleIfEven(4);   // 8
doubleIfEven(3);   // 3`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      데이터 정규화
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { when } from 'fp-pack';

interface User {
  name: string;
  email: string;
  age?: number;
}

// 대문자가 포함된 경우에만 이메일을 소문자로 정규화
const normalizeEmail = when(
  (user: User) => user.email !== user.email.toLowerCase(),
  (user) => ({ ...user, email: user.email.toLowerCase() })
);

normalizeEmail({ name: 'John', email: 'JOHN@EXAMPLE.COM' });
// { name: 'John', email: 'john@example.com' }

normalizeEmail({ name: 'Jane', email: 'jane@example.com' });
// { name: 'Jane', email: 'jane@example.com' } (변경 없음)`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      다른 헬퍼가 만든 조건
    </h3>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <code>some</code>, <code>every</code> 같은 다른 헬퍼로 조건을 만들 수
      있습니다. 파이프 안에서는 그 콜백이 요소의 타입을 스스로 압니다. 먼저
      변수에 저장하는 함수는 타입을 알려 줄 값이 아직 없으므로 매개변수에 타입을
      적어 주세요. <code>unless</code>와 <code>ifElse</code>도 같습니다.
    </p>

    {/* inference-usability: when with a predicate from another helper */}
    <CodeBlock
      language="typescript"
      code={`import { every, filter, map, pipe, some, unless, when } from 'fp-pack';

type Post = { id: string; done: boolean };
declare const posts: Post[];

// 파이프 안에서는 타입을 적지 않아도 post가 Post
const open: Post[] = pipe(
  posts,
  when(
    some((post) => post.done),
    filter((post) => !post.done)
  )
);

const ids: string[] = pipe(
  posts,
  unless(every((post) => post.done), () => []),
  map((post) => post.id)
);

// 나중에 쓰려고 저장할 때는 요소의 타입을 적기
const withoutDone = when(
  some((post: Post) => post.done),
  filter((post) => !post.done)
);`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      실전 예시
    </h2>

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4">
      입력 검증 및 정제
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { when } from 'fp-pack';
import { pipe } from 'fp-pack';

// 공백이 있을 때만 trim
const trimIfNeeded = when(
  (s: string) => s !== s.trim(),
  (s) => s.trim()
);

// 특수 문자가 있을 때만 제거
const sanitizeIfNeeded = when(
  (s: string) => /[^a-zA-Z0-9]/.test(s),
  (s) => s.replace(/[^a-zA-Z0-9]/g, '')
);

// 여러 조건부 변환 결합
const cleanInput = pipe(
  trimIfNeeded,
  sanitizeIfNeeded
);

cleanInput('  hello@world!  ');  // 'helloworld'
cleanInput('helloworld');         // 'helloworld' (변경 없음)`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      조건부 할인
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { when } from 'fp-pack';

interface CartItem {
  name: string;
  price: number;
  quantity: number;
}

// 수량이 10개 이상일 때만 대량 할인 적용
const applyBulkDiscount = when(
  (item: CartItem) => item.quantity >= 10,
  (item) => ({ ...item, price: item.price * 0.9 })
);

applyBulkDiscount({ name: 'Widget', price: 100, quantity: 15 });
// { name: 'Widget', price: 90, quantity: 15 }

applyBulkDiscount({ name: 'Gadget', price: 50, quantity: 5 });
// { name: 'Gadget', price: 50, quantity: 5 } (할인 없음)`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      성능 최적화
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { when } from 'fp-pack';

// 계산이 비용이 많이 드는 경우(배열 길이 > 1000)에만 캐시
const cacheIfLarge = when(
  (arr: number[]) => arr.length > 1000,
  (arr) => {
    // 비용이 많이 드는 연산
    const cached = arr.map(n => n * n);
    return cached;
  }
);

// 이미 정렬되어 있지 않을 때만 정렬
const sortIfNeeded = when(
  (arr: number[]) => !arr.every((v, i, a) => i === 0 || a[i - 1] <= v),
  (arr) => [...arr].sort((a, b) => a - b)
);

sortIfNeeded([1, 2, 3, 4]);     // [1, 2, 3, 4] (이미 정렬됨)
sortIfNeeded([4, 2, 3, 1]);     // [1, 2, 3, 4] (정렬됨)`}
    />

    <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mb-4 mt-6">
      데이터 처리를 위한 pipe와 함께 사용
    </h3>

    <CodeBlock
      language="typescript"
      code={`import { pipe, when } from 'fp-pack';

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

const processProduct = pipe(
  // 재고가 적을 때만 할인 적용
  when(
    (p: Product) => p.stock < 10,
    (p) => ({ ...p, price: p.price * 0.95 })
  ),
  // 재고가 0일 때만 품절 표시
  when(
    (p: Product) => p.stock === 0,
    (p) => ({ ...p, name: \`\${p.name} (품절)\` })
  )
);

processProduct({ id: 1, name: 'Widget', price: 100, stock: 5 });
// { id: 1, name: 'Widget', price: 95, stock: 5 }

processProduct({ id: 2, name: 'Gadget', price: 50, stock: 0 });
// { id: 2, name: 'Gadget (품절)', price: 47.5, stock: 0 }`}
    />

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      왜 when을 사용하나요?
    </h2>

    <div class="space-y-6">
      <div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          1. 선언적 조건부 로직
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          명시적인 if 문 없이 "이 조건일 때만 실행"하는 로직을 명확하고
          함수형으로 표현합니다.
        </p>
      </div>

      <div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          2. 조합 가능
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          pipe, compose 및 다른 함수형 유틸리티와 쉽게 결합하여 복잡한 데이터
          변환을 만들 수 있습니다.
        </p>
      </div>

      <div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          3. 안전하고 예측 가능
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          항상 같은 타입의 값을 반환하므로 변환 파이프라인에서 안전하게 사용할
          수 있습니다.
        </p>
      </div>

      <div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          4. 테스트 가능
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          순수 함수이므로 두 경로(조건 true와 false)를 독립적으로 쉽게 테스트할
          수 있습니다.
        </p>
      </div>
    </div>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      구현 세부사항
    </h2>

    <CodeBlock
      language="typescript"
      code={`function when<T>(
  predicate: (value: T) => boolean,
  fn: (value: T) => T
): (value: T) => T {
  return (value: T) => (predicate(value) ? fn(value) : value);
}`}
    />

    <div class="mt-6 space-y-4">
      <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
        <strong>작동 방식:</strong>
      </p>
      <ol class="list-decimal list-inside space-y-2 text-sm md:text-base text-gray-700 dark:text-gray-300">
        <li>조건 함수와 변환 함수를 받습니다</li>
        <li>조건을 테스트하는 새 함수를 반환합니다</li>
        <li>조건이 true를 반환하면 변환을 적용합니다</li>
        <li>조건이 false를 반환하면 원래 값을 반환합니다</li>
        <li>부수 효과가 없는 순수 함수입니다</li>
      </ol>
    </div>

    <hr class="border-t border-gray-200 dark:border-gray-700 my-10" />

    <h2 class="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white mb-4">
      소스 코드
    </h2>

    <p class="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
      <code class="text-sm">when</code>의 내부 구현을 GitHub에서 확인하세요.
    </p>

    <a
      href="https://github.com/superlucky84/fp-pack/blob/main/src/implement/control/when.ts"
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
        href="/control/unless"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/control/unless');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-blue-600 dark:text-blue-400 mb-2">
          unless →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          조건이 거짓일 때 함수 적용 - when의 반대입니다.
        </p>
      </a>

      <a
        href="/control/ifElse"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/control/ifElse');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-purple-600 dark:text-purple-400 mb-2">
          ifElse →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          조건에 따라 두 가지 변환 중 하나를 선택합니다.
        </p>
      </a>

      <a
        href="/control/cond"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/control/cond');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-green-600 dark:text-green-400 mb-2">
          cond →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          패턴 매칭으로 여러 조건 분기를 처리합니다.
        </p>
      </a>

      <a
        href="/composition/complement"
        onClick={(e: Event) => {
          e.preventDefault();
          navigateTo('/composition/complement');
        }}
        class="block p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-orange-500 dark:hover:border-orange-500 transition-colors cursor-pointer"
      >
        <h3 class="text-lg md:text-xl font-medium text-orange-600 dark:text-orange-400 mb-2">
          complement →
        </h3>
        <p class="text-sm md:text-base text-gray-700 dark:text-gray-300">
          when과 함께 사용할 조건 함수를 반전합니다.
        </p>
      </a>
    </div>
  </div>
);
