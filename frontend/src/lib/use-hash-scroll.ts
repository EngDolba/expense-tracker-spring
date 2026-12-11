import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * Scrolls to the element named by the URL's #hash after a client-side
 * navigation, which React Router does not do. Pages render their content only
 * once their data arrives, so it waits up to two seconds for the element.
 */
export function useHashScroll() {
  const { hash, key } = useLocation();

  useEffect(() => {
    const id = elementId(hash);
    if (!id) return;
    let frame = 0;
    const deadline = performance.now() + 2_000;
    const tryScroll = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (performance.now() < deadline) {
        frame = requestAnimationFrame(tryScroll);
      }
    };
    tryScroll();
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);
}

/** The element id a #hash names; a hash that is not valid percent-encoding, such as "#%", names none. */
function elementId(hash: string) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return "";
  }
}
