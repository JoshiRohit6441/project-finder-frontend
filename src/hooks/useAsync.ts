import { useCallback, useEffect, useRef, useState } from "react";
import { apiUrl } from "../lib/env";

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback((silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    fn()
      .then(setData)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, loading, reload, setData };
}

export function useInterval(fn: () => void, ms: number) {
  useEffect(() => {
    const id = setInterval(fn, ms);
    return () => clearInterval(id);
  }, [fn, ms]);
}

export function useLiveEvents(events: string[], onEvent: () => void) {
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const eventKey = events.join("|");
  useEffect(() => {
    const token = localStorage.getItem("pf_token");
    if (!token) return undefined;
    const source = new EventSource(apiUrl(`/api/live/stream?token=${encodeURIComponent(token)}`));
    const handler = () => onEventRef.current();
    eventKey.split("|").filter(Boolean).forEach((event) => source.addEventListener(event, handler));
    return () => {
      eventKey.split("|").filter(Boolean).forEach((event) => source.removeEventListener(event, handler));
      source.close();
    };
  }, [eventKey]);
}
