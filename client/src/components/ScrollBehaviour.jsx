import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** How long to keep a #fragment target pinned while the page above it loads. */
const SETTLE_MS = 2500;

/**
 * Restores the two scroll behaviours a full page load gives you for free and
 * a client-side router does not:
 *
 *   - a new route starts at the top of the page
 *   - a URL with a #fragment scrolls to that element
 *
 * The effect keys on `location.key`, not just the path and hash, so clicking
 * "Get a Quote" a second time after scrolling away still scrolls back down —
 * the URL is the same but it is a new navigation.
 *
 * The fragment case has to wait a frame: React commits the new route's DOM
 * after this effect's first pass, so the target element does not exist yet on
 * the navigation that introduced it. And the homepage's product grid arrives
 * from the API after that, pushing every section below it down — so for a
 * short while the target is re-aligned whenever the page's height changes,
 * until the user scrolls on their own.
 */
export default function ScrollBehaviour() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" in window ? "instant" : "auto" });
      return undefined;
    }

    const id = decodeURIComponent(hash.slice(1));
    let raf2 = 0;
    let observer = null;
    let settleTimer = 0;

    const stopFollowing = () => {
      observer?.disconnect();
      observer = null;
      clearTimeout(settleTimer);
      window.removeEventListener("wheel", stopFollowing);
      window.removeEventListener("touchstart", stopFollowing);
      window.removeEventListener("keydown", stopFollowing);
    };

    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "start" });

        if (typeof ResizeObserver === "undefined") return;
        let lastHeight = document.body.scrollHeight;
        observer = new ResizeObserver(() => {
          const height = document.body.scrollHeight;
          if (height === lastHeight) return;
          lastHeight = height;
          target.scrollIntoView({ behavior: "auto", block: "start" });
        });
        observer.observe(document.body);
        window.addEventListener("wheel", stopFollowing, { passive: true });
        window.addEventListener("touchstart", stopFollowing, { passive: true });
        window.addEventListener("keydown", stopFollowing);
        settleTimer = setTimeout(stopFollowing, SETTLE_MS);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      stopFollowing();
    };
  }, [pathname, hash, key]);

  return null;
}
