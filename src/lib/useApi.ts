import { useEffect, useState } from 'react';
import { publicApi } from './api';

export function useApi<T>(path: string | null): { data: T | null; loading: boolean; error: string | null; reload: () => void } {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let cancelled = false;
    if (!path) { setLoading(false); return; }
    setLoading(true); setError(null);
    publicApi<T>(path).then((d) => { if (!cancelled) { setData(d); setLoading(false); } }).catch(() => { if (!cancelled) { setError('حدث خطأ.'); setLoading(false); } });
    return () => { cancelled = true; };
  }, [path, tick]);
  return { data, loading, error, reload: () => setTick((t) => t + 1) };
}
