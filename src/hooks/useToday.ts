import { useEffect, useState } from 'react';
import { isSameDay, startOfDay } from '@/lib/dates';

/** Midnight today. Refreshes when a tab left open overnight becomes visible again. */
export function useToday(): Date {
  const [today, setToday] = useState(() => startOfDay(new Date()));

  useEffect(() => {
    const refresh = () => {
      const now = startOfDay(new Date());
      setToday((current) => (isSameDay(current, now) ? current : now));
    };
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}
