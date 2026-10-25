import { useEffect } from "react";
import { getState, subscribe } from "./store";
import { applyViewKey, viewKey } from "./actions";

const readHash = () => decodeURIComponent(window.location.hash.replace(/^#/, ""));

/**
 * Mirrors the open section in the URL hash (#projects, #projects/8, …) so the browser Back
 * button closes / steps back through panels and sections can be shared as links.
 */
export default function useViewHistory() {
  useEffect(() => {
    applyViewKey(readHash());
    let last = viewKey();

    const unsubscribe = subscribe(() => {
      const s = getState();
      // World changes go through a fade; record the view once it has settled.
      if (s.transitioning) return;
      const key = viewKey(s);
      if (key === last) return;
      last = key;
      if (readHash() === key) return;
      const url = `${window.location.pathname}${window.location.search}${key ? `#${key}` : ""}`;
      window.history.pushState(window.history.state, "", url);
    });

    const onPop = () => {
      const key = readHash();
      last = key;
      applyViewKey(key);
    };
    window.addEventListener("popstate", onPop);
    return () => {
      unsubscribe();
      window.removeEventListener("popstate", onPop);
    };
  }, []);
}
