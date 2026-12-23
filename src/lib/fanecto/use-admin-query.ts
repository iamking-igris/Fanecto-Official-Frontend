import { useCallback, useEffect, useState } from "react";

export function useAdminQuery<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    loader()
      .then((result) => {
        if (!live) return;
        setData(result);
      })
      .catch((err: unknown) => {
        if (!live) return;
        setError(err instanceof Error ? err.message : "Unable to load this page.");
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
    // The caller owns the dependency list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, revision]);

  useEffect(() => {
    const onLive = () => refresh();
    window.addEventListener("fanecto:live", onLive);
    return () => window.removeEventListener("fanecto:live", onLive);
  }, [refresh]);

  return { data, error, loading, refresh, setData };
}
