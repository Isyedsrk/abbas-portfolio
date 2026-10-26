import { useEffect, useState } from "react";

/** Phone widths only. Tablets and desktops keep the side dock and HUD. */
export const MOBILE_INSPECT_QUERY = "(max-width: 767px)";

export default function useMobileInspect() {
  const [mobile, setMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MOBILE_INSPECT_QUERY).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_INSPECT_QUERY);
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return mobile;
}
