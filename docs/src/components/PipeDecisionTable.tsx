const TEXT = {
  en: {
    steps: 'Your steps',
    pipe: 'Pipe',
    async: 'At least one is async',
    syncFallible: 'All are sync, at least one can fail',
    sync: 'All are sync, none can fail',
  },
  ko: {
    steps: '단계 구성',
    pipe: '파이프',
    async: '비동기 단계가 하나라도 있음',
    syncFallible: '모두 동기이고, 실패할 수 있는 단계가 있음',
    sync: '모두 동기이고, 실패하는 단계가 없음',
  },
};

// The one rule for choosing a pipe. Shared by every page so the guidance cannot diverge.
export const PipeDecisionTable = ({ lang }: { lang: 'en' | 'ko' }) => {
  const text = TEXT[lang];
  const rows = [
    [text.async, 'pipeAsyncSideEffect'],
    [text.syncFallible, 'pipeSideEffect'],
    [text.sync, 'pipe'],
  ];

  return (
    <div class="not-prose overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
      {/* `.prose table` is display: block, which would shrink the columns; the wrapper scrolls. */}
      <table class="!table min-w-full">
        <thead class="bg-gray-100 dark:bg-gray-800">
          <tr>
            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-300 dark:border-gray-700">
              {text.steps}
            </th>
            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-300 dark:border-gray-700">
              {text.pipe}
            </th>
          </tr>
        </thead>
        <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
          {rows.map(([steps, name]) => (
            <tr>
              <td class="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                {steps}
              </td>
              <td class="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                <code class="text-xs bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">
                  {name}
                </code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
