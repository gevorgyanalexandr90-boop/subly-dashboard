const files = import.meta.glob<string>('../../assets/logos/*.svg', { eager: true, query: '?url', import: 'default' });

/** Logo file URLs keyed by file name, such as "netflix". */
export const SERVICE_LOGOS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace('.svg', ''), url]),
);

/** Finds a logo for services that are not in the catalog. */
export const remoteLogoUrl = (website: string) =>
  `https://www.google.com/s2/favicons?sz=128&domain=${encodeURIComponent(website)}`;
