import { CodeBlock } from '@/components/CodeBlock';
// The files are shown as they are, so the page cannot differ from the tested code.
import tryCatch from '../../../examples/order-workflow/src/try-catch.ts?raw';
import neverthrow from '../../../examples/order-workflow/src/neverthrow.ts?raw';
import effect from '../../../examples/order-workflow/src/effect.ts?raw';
import fpPack from '../../../examples/order-workflow/src/fp-pack.ts?raw';
import throwing from '../../../examples/order-workflow/src/throwing.ts?raw';

const EXAMPLE_URL =
  'https://github.com/superlucky84/fp-pack/tree/main/examples/order-workflow';

const TEXT = {
  en: {
    intro:
      'A step returns its value, or SideEffect.of(...) when it fails. The pipe stops at the first failure, and the result type lists every failure that can happen. A value that succeeds is never wrapped.',
    newFailure:
      'When a step starts to fail in a new way, handle stops compiling until STATUS has an entry for that failure.',
    title: 'The same workflow, four ways',
    tested:
      'Validate the order, check the stock, charge the card, send the receipt. All four versions pass the same tests.',
    source: 'See the code and the tests →',
    rows: [
      [
        'placeOrder returns',
        'Promise<string>',
        'ResultAsync<string, Failure>',
        'Effect<string, Failure>',
        'Promise<string | SideEffect<Failure>>',
      ],
      [
        'A step returns',
        'a value, or throws',
        'Result or ResultAsync',
        'Effect',
        'a value, or SideEffect',
      ],
      [
        'Using the result without a check',
        'compiles',
        'compile error',
        'compile error\u00a0¹',
        'compile error',
      ],
      [
        'A new failure that handle does not know',
        'compiles\u00a0²',
        'compile error',
        'compile error',
        'compile error',
      ],
      [
        'This example bundled, min + gzip',
        '0.5 kB',
        '2.3 kB',
        '34 kB',
        '0.7 kB',
      ],
    ],
    notes: [
      '¹ Until Effect.runPromise, which turns a failure back into a rejection.',
      '² OrderError only accepts known codes, but nothing makes a step throw an OrderError.',
    ],
    whichTitle: 'Which one fits?',
    which: [
      'try/catch is the shortest. It is enough when callers do not need to tell failures apart.',
      'neverthrow fits when you want results as objects with methods such as map, mapErr and orElse.',
      'Effect also covers retries, concurrency, dependency injection and tracing. It fits when you want those across a whole codebase.',
      'fp-pack fits when you want typed failures and keep writing functions and Promises.',
    ],
    same: 'In all four, an exception that no step expects rejects the Promise, and the compiler does not notice a result that nobody reads.',
    startTitle: 'Start with one function',
    start:
      'placeOrder is a function that takes an order and returns a Promise, so nothing around it has to change. Use it in one API handler and leave the rest as it is. If the callers expect exceptions, throw at the boundary:',
  },
  ko: {
    intro:
      '각 단계는 값을 반환하고, 실패하면 SideEffect.of(...)를 반환합니다. 파이프는 첫 실패에서 멈추고, 결과 타입에는 일어날 수 있는 실패가 모두 나옵니다. 성공한 값은 감싸지 않습니다.',
    newFailure:
      '어떤 단계에 새로운 실패가 생기면, STATUS에 그 항목을 추가할 때까지 handle이 컴파일되지 않습니다.',
    title: '같은 주문 처리, 네 가지 방식',
    tested:
      '주문을 검증하고, 재고를 확인하고, 카드를 결제하고, 영수증을 보냅니다. 네 버전 모두 같은 테스트를 통과합니다.',
    source: '코드와 테스트 보기 →',
    rows: [
      [
        'placeOrder의 반환 타입',
        'Promise<string>',
        'ResultAsync<string, Failure>',
        'Effect<string, Failure>',
        'Promise<string | SideEffect<Failure>>',
      ],
      [
        '단계가 반환하는 것',
        '값. 실패하면 throw',
        'Result 또는 ResultAsync',
        'Effect',
        '값. 실패하면 SideEffect',
      ],
      [
        '실패를 확인하지 않고 결과를 쓰면',
        '컴파일됨',
        '컴파일 오류',
        '컴파일 오류\u00a0¹',
        '컴파일 오류',
      ],
      [
        'handle이 모르는 실패가 새로 생기면',
        '컴파일됨\u00a0²',
        '컴파일 오류',
        '컴파일 오류',
        '컴파일 오류',
      ],
      [
        '이 예제의 번들 크기 (min + gzip)',
        '0.5 kB',
        '2.3 kB',
        '34 kB',
        '0.7 kB',
      ],
    ],
    notes: [
      '¹ Effect.runPromise를 거치면 실패가 다시 Promise 거부로 바뀝니다.',
      '² OrderError는 정해진 코드만 받지만, 단계가 반드시 OrderError를 던지도록 강제하는 것은 없습니다.',
    ],
    whichTitle: '무엇을 고를까',
    which: [
      'try/catch가 가장 짧습니다. 호출하는 쪽에서 실패의 종류를 구분할 필요가 없다면 충분합니다.',
      'neverthrow는 결과를 map, mapErr, orElse 같은 메서드가 있는 객체로 다루고 싶을 때 맞습니다.',
      'Effect는 재시도, 동시성, 의존성 주입, 트레이싱까지 다룹니다. 그 기능을 코드베이스 전체에서 쓰고 싶을 때 맞습니다.',
      'fp-pack은 함수와 Promise를 그대로 쓰면서 실패의 타입을 알고 싶을 때 맞습니다.',
    ],
    same: '네 방식 모두, 단계가 예상하지 못한 예외는 Promise를 거부시킵니다. 아무도 읽지 않는 결과는 어느 쪽 컴파일러도 알려주지 않습니다.',
    startTitle: '함수 하나부터 시작하기',
    start:
      'placeOrder는 주문을 받아 Promise를 반환하는 함수이므로 주변 코드를 바꿀 필요가 없습니다. API 핸들러 하나에만 쓰고 나머지는 그대로 두세요. 호출하는 쪽이 예외를 기대한다면 경계에서 던지면 됩니다:',
  },
};

const COLUMNS = ['try/catch', 'neverthrow 8.2', 'Effect 4.2', 'fp-pack'];

export const OrderWorkflow = ({ lang }: { lang: 'en' | 'ko' }) => {
  const text = TEXT[lang];
  const others = [
    ['try/catch', tryCatch],
    ['neverthrow', neverthrow],
    ['Effect', effect],
  ];

  return (
    <div>
      <p class="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
        {text.intro}
      </p>
      <CodeBlock language="typescript" code={fpPack.trimEnd()} />
      <p class="text-gray-700 dark:text-gray-300 leading-relaxed">
        {text.newFailure}
      </p>

      <h2 class="text-3xl font-semibold text-gray-900 dark:text-white mt-10 mb-4">
        {text.title}
      </h2>
      <p class="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
        {text.tested}{' '}
        <a
          href={EXAMPLE_URL}
          class="text-blue-600 dark:text-blue-400 hover:underline"
        >
          {text.source}
        </a>
      </p>

      <div class="not-prose overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 mb-3">
        {/* `.prose table` is display: block, which would shrink the columns; the wrapper scrolls. */}
        <table class="!table min-w-full">
          <thead class="bg-gray-100 dark:bg-gray-800">
            <tr>
              <th class="px-2.5 py-3 border-b border-gray-300 dark:border-gray-700"></th>
              {COLUMNS.map(name => (
                <th class="px-2.5 py-3 text-left text-sm font-semibold whitespace-nowrap text-gray-900 dark:text-white border-b border-gray-300 dark:border-gray-700">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
            {text.rows.map(([label, ...cells], row) => (
              <tr>
                <th
                  scope="row"
                  class="px-2.5 py-3 text-left text-sm font-medium text-gray-900 dark:text-gray-100 min-w-32"
                >
                  {label}
                </th>
                {cells.map(cell => (
                  <td class="px-2.5 py-3 text-sm text-gray-700 dark:text-gray-300">
                    {row === 0 ? <code class="text-[11px]">{cell}</code> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div class="text-sm text-gray-600 dark:text-gray-400 mb-6">
        {text.notes.map(note => (
          <div>{note}</div>
        ))}
      </div>

      {others.map(([name, code]) => (
        <details class="mb-3">
          <summary class="cursor-pointer font-medium text-gray-900 dark:text-white mb-3">
            {name}
          </summary>
          <CodeBlock language="typescript" code={code.trimEnd()} />
        </details>
      ))}

      <h3 class="text-xl md:text-2xl font-medium text-gray-900 dark:text-white mt-8 mb-4">
        {text.whichTitle}
      </h3>
      <ul class="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300 mb-4">
        {text.which.map(item => (
          <li>{item}</li>
        ))}
      </ul>
      <p class="text-gray-700 dark:text-gray-300 leading-relaxed">
        {text.same}
      </p>

      <h2 class="text-3xl font-semibold text-gray-900 dark:text-white mt-10 mb-4">
        {text.startTitle}
      </h2>
      <p class="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
        {text.start}
      </p>
      <CodeBlock language="typescript" code={throwing.trimEnd()} />
    </div>
  );
};
