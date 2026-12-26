import { mount } from 'lithent';
import { appStore, routeHref } from '@/store';

export const Sidebar = mount(renew => {
  const store = appStore.watch(renew);

  return () => {
    const isKorean = store.route.startsWith('/ko');

    const navItems = [
      {
        title: isKorean ? '시작하기' : 'Getting Started',
        items: [
          { title: isKorean ? '소개' : 'Introduction', path: '/' },
          {
            title: isKorean ? '플레이그라운드 ↗' : 'Playground ↗',
            path: '/playground',
          },
          {
            title: isKorean ? '상세 가이드' : 'Detailed Guide',
            path: '/guide',
          },
          {
            title: isKorean ? '파이프 선택 가이드' : 'Pipe Choice Guide',
            path: '/guide/pipe-choice-guide',
          },
          {
            title: isKorean
              ? 'SideEffect 사용 가이드'
              : 'SideEffect Usage Guide',
            path: '/guide/side-effect-guide',
          },
          {
            title: isKorean ? '타입 활용' : 'Type Usage',
            path: '/guide/type-usage',
          },
          {
            title: isKorean ? 'AI Agent Skills' : 'AI Agent Skills',
            path: '/ai-agent-skills',
          },
          {
            title: isKorean ? 'AI Agent Role Add-on' : 'AI Agent Role Add-on',
            path: '/ai-agent-addon',
          },
          {
            title: 'GitHub',
            path: 'https://github.com/superlucky84/fp-pack',
            external: true,
          },
        ],
      },
      {
        title: isKorean ? '조합' : 'Composition',
        items: [
          { title: 'pipe', path: '/composition/pipe' },
          { title: 'pipeStrict (deprecated)', path: '/composition/pipeStrict' },
          { title: 'pipeHint', path: '/composition/pipeHint' },
          { title: 'pipeWithDeps', path: '/composition/pipeWithDeps' },
          { title: 'pipeSideEffect', path: '/composition/pipeSideEffect' },
          {
            title: 'pipeSideEffectStrict (deprecated)',
            path: '/composition/pipeSideEffectStrict',
          },
          { title: 'compose', path: '/composition/compose' },
          { title: 'curry', path: '/composition/curry' },
          { title: 'curryN', path: '/composition/curryN' },
          { title: 'partial', path: '/composition/partial' },
          { title: 'flip', path: '/composition/flip' },
          { title: 'identity', path: '/composition/identity' },
          { title: 'constant', path: '/composition/constant' },
          { title: 'from', path: '/composition/from' },
          { title: 'complement', path: '/composition/complement' },
          { title: 'memoize', path: '/composition/memoize' },
          { title: 'once', path: '/composition/once' },
          { title: 'tap', path: '/composition/tap' },
          { title: 'tap0', path: '/composition/tap0' },
          { title: 'sideEffect', path: '/composition/sideEffect' },
          { title: 'isSideEffect', path: '/composition/isSideEffect' },
          { title: 'matchSideEffect', path: '/composition/matchSideEffect' },
          { title: 'runPipeResult', path: '/composition/runPipeResult' },
        ],
      },
      {
        title: isKorean ? '제어' : 'Control',
        items: [
          { title: 'when', path: '/control/when' },
          { title: 'unless', path: '/control/unless' },
          { title: 'ifElse', path: '/control/ifElse' },
          { title: 'guard', path: '/control/guard' },
          { title: 'tryCatch', path: '/control/tryCatch' },
          { title: 'cond', path: '/control/cond' },
        ],
      },
      {
        title: isKorean ? '디버그' : 'Debug',
        items: [
          { title: 'assert', path: '/debug/assert' },
          { title: 'invariant', path: '/debug/invariant' },
          { title: 'log', path: '/debug/log' },
        ],
      },
      {
        title: isKorean ? '비동기' : 'Async',
        items: [
          { title: 'pipeAsync', path: '/async/pipeAsync' },
          {
            title: 'pipeAsyncStrict (deprecated)',
            path: '/async/pipeAsyncStrict',
          },
          { title: 'pipeAsyncSideEffect', path: '/async/pipeAsyncSideEffect' },
          {
            title: 'pipeAsyncSideEffectStrict (deprecated)',
            path: '/async/pipeAsyncSideEffectStrict',
          },
          { title: 'delay', path: '/async/delay' },
          { title: 'timeout', path: '/async/timeout' },
          { title: 'retry', path: '/async/retry' },
          { title: 'throttle', path: '/async/throttle' },
          { title: 'debounce', path: '/async/debounce' },
          { title: 'debounceLeading', path: '/async/debounceLeading' },
          {
            title: 'debounceLeadingTrailing',
            path: '/async/debounceLeadingTrailing',
          },
        ],
      },
      {
        title: isKorean ? '스트림' : 'Stream',
        items: [
          { title: 'concat', path: '/stream/concat' },
          { title: 'append', path: '/stream/append' },
          { title: 'prepend', path: '/stream/prepend' },
          { title: 'map', path: '/stream/map' },
          { title: 'filter', path: '/stream/filter' },
          { title: 'flatMap', path: '/stream/flatMap' },
          { title: 'flatten', path: '/stream/flatten' },
          { title: 'flattenDeep', path: '/stream/flattenDeep' },
          { title: 'range', path: '/stream/range' },
          { title: 'take', path: '/stream/take' },
          { title: 'takeWhile', path: '/stream/takeWhile' },
          { title: 'drop', path: '/stream/drop' },
          { title: 'dropWhile', path: '/stream/dropWhile' },
          { title: 'chunk', path: '/stream/chunk' },
          { title: 'zip', path: '/stream/zip' },
          { title: 'zipWith', path: '/stream/zipWith' },
          { title: 'find', path: '/stream/find' },
          { title: 'some', path: '/stream/some' },
          { title: 'every', path: '/stream/every' },
          { title: 'reduce', path: '/stream/reduce' },
          { title: 'scan', path: '/stream/scan' },
          { title: 'toArray', path: '/stream/toArray' },
          { title: 'toAsync', path: '/stream/toAsync' },
        ],
      },
      {
        title: isKorean ? '동등성' : 'Equality',
        items: [
          { title: 'includes', path: '/equality/includes' },
          { title: 'isType', path: '/equality/isType' },
          { title: 'isNil', path: '/equality/isNil' },
          { title: 'isEmpty', path: '/equality/isEmpty' },
          { title: 'clamp', path: '/equality/clamp' },
          { title: 'equals', path: '/equality/equals' },
          { title: 'gt', path: '/equality/gt' },
          { title: 'gte', path: '/equality/gte' },
          { title: 'lt', path: '/equality/lt' },
          { title: 'lte', path: '/equality/lte' },
        ],
      },
      {
        title: isKorean ? '배열' : 'Array',
        items: [
          { title: 'chunk', path: '/array/chunk' },
          { title: 'drop', path: '/array/drop' },
          { title: 'dropWhile', path: '/array/dropWhile' },
          { title: 'every', path: '/array/every' },
          { title: 'map', path: '/array/map' },
          { title: 'filter', path: '/array/filter' },
          { title: 'find', path: '/array/find' },
          { title: 'flatMap', path: '/array/flatMap' },
          { title: 'flatten', path: '/array/flatten' },
          { title: 'groupBy', path: '/array/groupBy' },
          { title: 'reduce', path: '/array/reduce' },
          { title: 'some', path: '/array/some' },
          { title: 'sort', path: '/array/sort' },
          { title: 'sortBy', path: '/array/sortBy' },
          { title: 'take', path: '/array/take' },
          { title: 'append', path: '/array/append' },
          { title: 'prepend', path: '/array/prepend' },
          { title: 'concat', path: '/array/concat' },
          { title: 'scan', path: '/array/scan' },
          { title: 'takeWhile', path: '/array/takeWhile' },
          { title: 'uniq', path: '/array/uniq' },
          { title: 'uniqBy', path: '/array/uniqBy' },
          { title: 'unzip', path: '/array/unzip' },
          { title: 'zip', path: '/array/zip' },
          { title: 'zipWith', path: '/array/zipWith' },
          { title: 'zipIndex', path: '/array/zipIndex' },
          { title: 'head', path: '/array/head' },
          { title: 'tail', path: '/array/tail' },
          { title: 'last', path: '/array/last' },
          { title: 'init', path: '/array/init' },
          { title: 'range', path: '/array/range' },
          { title: 'partition', path: '/array/partition' },
          { title: 'flattenDeep', path: '/array/flattenDeep' },
        ],
      },
      {
        title: isKorean ? '객체' : 'Object',
        items: [
          { title: 'assoc', path: '/object/assoc' },
          { title: 'assocPath', path: '/object/assocPath' },
          { title: 'dissoc', path: '/object/dissoc' },
          { title: 'dissocPath', path: '/object/dissocPath' },
          { title: 'entries', path: '/object/entries' },
          { title: 'evolve', path: '/object/evolve' },
          { title: 'has', path: '/object/has' },
          { title: 'hasPath', path: '/object/hasPath' },
          { title: 'keys', path: '/object/keys' },
          { title: 'mapValues', path: '/object/mapValues' },
          { title: 'merge', path: '/object/merge' },
          { title: 'mergeAll', path: '/object/mergeAll' },
          { title: 'mergeDeep', path: '/object/mergeDeep' },
          { title: 'omit', path: '/object/omit' },
          { title: 'path', path: '/object/path' },
          { title: 'pathOr', path: '/object/pathOr' },
          { title: 'pick', path: '/object/pick' },
          { title: 'prop', path: '/object/prop' },
          { title: 'propStrict', path: '/object/propStrict' },
          { title: 'propOr', path: '/object/propOr' },
          { title: 'values', path: '/object/values' },
        ],
      },
      {
        title: isKorean ? '수학' : 'Math',
        items: [
          { title: 'add', path: '/math/add' },
          { title: 'sub', path: '/math/sub' },
          { title: 'mul', path: '/math/mul' },
          { title: 'div', path: '/math/div' },
          { title: 'sum', path: '/math/sum' },
          { title: 'mean', path: '/math/mean' },
          { title: 'min', path: '/math/min' },
          { title: 'max', path: '/math/max' },
          { title: 'round', path: '/math/round' },
          { title: 'floor', path: '/math/floor' },
          { title: 'ceil', path: '/math/ceil' },
          { title: 'randomInt', path: '/math/randomInt' },
        ],
      },
      {
        title: isKorean ? '문자열' : 'String',
        items: [
          { title: 'startsWith', path: '/string/startsWith' },
          { title: 'endsWith', path: '/string/endsWith' },
          { title: 'toLower', path: '/string/toLower' },
          { title: 'toUpper', path: '/string/toUpper' },
          { title: 'trim', path: '/string/trim' },
          { title: 'join', path: '/string/join' },
          { title: 'match', path: '/string/match' },
          { title: 'replace', path: '/string/replace' },
          { title: 'split', path: '/string/split' },
        ],
      },
      {
        title: isKorean ? '널러블' : 'Nullable',
        items: [
          { title: 'maybe', path: '/nullable/maybe' },
          { title: 'fold', path: '/nullable/fold' },
          { title: 'getOrElse', path: '/nullable/getOrElse' },
          { title: 'mapMaybe', path: '/nullable/mapMaybe' },
          { title: 'result', path: '/nullable/result' },
        ],
      },
    ];

    return (
      <>
        {/* Mobile overlay */}
        {store.sidebarOpen && (
          <div
            class="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => {
              store.sidebarOpen = false;
            }}
          />
        )}

        {/* Sidebar */}
        <aside
          class={`
            fixed md:sticky top-16 left-0 z-50 md:z-auto
            w-64 h-[calc(100vh-4rem)]
            flex-shrink-0 border-r border-gray-200 dark:border-gray-800
            bg-white dark:bg-[#1b1b1f] overflow-y-auto
            transition-transform duration-300 ease-in-out
            ${store.sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}
        >
          <nav class="p-6 space-y-8">
            {navItems.map(section => (
              <div key={section.title}>
                <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  {section.title}
                </h3>
                <ul class="space-y-2">
                  {section.items.map(item => {
                    const normalizedRoute =
                      store.route.replace(/\/+$/, '') || '/';
                    const normalizedItem = item.path.replace(/\/+$/, '') || '/';
                    const isActive =
                      normalizedRoute === normalizedItem ||
                      normalizedRoute === `/ko${normalizedItem}` ||
                      (normalizedItem === '/' && normalizedRoute === '/ko');
                    const isExternal = 'external' in item && item.external;

                    return (
                      <li key={item.path}>
                        <a
                          href={isExternal ? item.path : routeHref(item.path)}
                          onClick={(e: MouseEvent) => {
                            if (
                              !isExternal &&
                              !e.metaKey &&
                              !e.ctrlKey &&
                              !e.shiftKey &&
                              !e.altKey
                            ) {
                              store.sidebarOpen = false; // Close sidebar on mobile after navigation
                            }
                          }}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          class={`block px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                          } ${isExternal ? 'flex items-center gap-1' : ''}`}
                        >
                          {item.title}
                          {isExternal && (
                            <svg
                              class="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                              />
                            </svg>
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>
      </>
    );
  };
});
