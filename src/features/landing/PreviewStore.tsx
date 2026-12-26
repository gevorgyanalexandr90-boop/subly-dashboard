import { useState, type ReactNode } from 'react';
import { createDemoState } from '@/data/demo';
import { useIsDark } from '@/hooks/useTheme';
import { AppStoreProvider } from '@/store/AppStore';

/** Runs the real app components on sample data. `inert` keeps them out of the tab order. */
export function PreviewStore({ children, interactive = false }: { children: ReactNode; interactive?: boolean }) {
  const dark = useIsDark();
  const [seed] = useState(() => {
    const demo = createDemoState();
    return { ...demo, settings: { ...demo.settings, theme: dark ? ('dark' as const) : ('light' as const) } };
  });
  return <AppStoreProvider seed={seed}>{interactive ? children : <div inert>{children}</div>}</AppStoreProvider>;
}
