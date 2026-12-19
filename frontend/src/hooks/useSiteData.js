import { useEffect, useState } from "react";

let cachedSiteData = null;
let pendingPromise = null;

export function useSiteData() {
  const [siteData, setSiteData] = useState(cachedSiteData);

  useEffect(() => {
    if (cachedSiteData) return;

    if (!pendingPromise) {
      pendingPromise = fetch("/api/site-data")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.ok) {
            cachedSiteData = data;
            return data;
          }
          pendingPromise = null;
          return null;
        })
        .catch(() => {
          pendingPromise = null;
          return null;
        });
    }

    pendingPromise.then((data) => {
      if (data) setSiteData(data);
    });
  }, []);

  return siteData;
}
