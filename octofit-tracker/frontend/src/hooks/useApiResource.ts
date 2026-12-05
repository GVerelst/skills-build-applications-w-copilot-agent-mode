import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type ResourceState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

export function useApiResource<T>(path: string): ResourceState<T> {
  const [state, setState] = useState<ResourceState<T>>({ data: null, loading: true, error: null });

  useEffect(() => {
    let active = true;
    setState({ data: null, loading: true, error: null });
    getJson<T>(path)
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (active) {
          const message = error instanceof Error ? error.message : 'Unknown error';
          setState({ data: null, loading: false, error: `Unable to load data: ${message}` });
        }
      });
    return () => { active = false; };
  }, [path]);

  return state;
}
