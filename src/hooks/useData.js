import { useState, useEffect } from "react";
import { api } from "../services/api";
export function useData(url) {
  const [revision, setRevision] = useState(0),
    [result, set] = useState({});
  useEffect(() => {
    let active = true;
    set({});
    api
      .get(url)
      .then((data) => {
        if (active) set({ data, url });
      })
      .catch((e) => {
        if (active) set({ error: e.message, url });
      });
    return () => {
      active = false;
    };
  }, [url, revision]);
  return {
    ...(result.url === url ? result : {}),
    refresh: () => setRevision((v) => v + 1),
  };
}
