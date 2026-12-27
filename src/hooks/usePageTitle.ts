import { useEffect } from "react";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · Kalaiselvi M.` : "Kalaiselvi M. · Data Analytics Portfolio";
  }, [title]);
}
