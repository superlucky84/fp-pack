import { appStore, isKoreanRoute, routeHref } from '@/store';

export function NotFound() {
  const ko = isKoreanRoute();
  const store = appStore.watch();
  return (
    <section class="py-16 text-gray-900 dark:text-white">
      <h1 class="text-3xl font-semibold mb-4">
        {ko ? '404 · 페이지를 찾을 수 없습니다' : '404 · Page not found'}
      </h1>
      <p class="mb-8 break-all">{store.route}</p>
      <button
        type="button"
        class="rounded-lg bg-blue-600 text-white px-4 py-2"
        onClick={() => {
          store.searchOpen = true;
        }}
      >
        {ko ? '문서 검색' : 'Search documentation'}
      </button>
      <a href={routeHref('/')} class="ml-6 underline">
        {ko ? '홈으로' : 'Home'}
      </a>
    </section>
  );
}
