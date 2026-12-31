import { useEffect, useState } from 'react';

export type AppRoute =
  | { view: 'experience'; shareId: string | null }
  | { view: 'creator' };

function parseHash(): AppRoute {
  const hash = window.location.hash || '';
  if (hash === '#/create' || hash === '#/edit' || hash.startsWith('#/create?')) {
    return { view: 'creator' };
  }
  const match = hash.match(/^#\/s\/([a-zA-Z0-9_-]+)/);
  if (match) {
    return { view: 'experience', shareId: match[1] };
  }
  return { view: 'experience', shareId: null };
}

export function navigateTo(hash: string) {
  window.location.hash = hash;
}

export function useAppRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => parseHash());

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return route;
}
