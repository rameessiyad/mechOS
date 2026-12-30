import { useEffect, useRef } from 'react';

export function useDebouncedCallback<T>(callback: (value: T) => void, delay = 300) {
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (value: T) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => callback(value), delay);
  };
}
