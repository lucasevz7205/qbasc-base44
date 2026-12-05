import { useSyncExternalStore } from 'react';

const query = '(min-width: 1280px) and (max-height: 900px)';
const matches = () => window.matchMedia(query).matches;
const serverMatches = () => false;
const subscribe = notify => {
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

export function useShortDesktop() {
  return useSyncExternalStore(subscribe, matches, serverMatches);
}
