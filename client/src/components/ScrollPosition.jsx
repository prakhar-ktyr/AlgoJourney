import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Starts a page at its top when it's opened through a link, and at the reader's old position on Back
 * and Forward (`POP`). Browsers do the second part too, but Firefox does it before the new page shows
 * up, so it stops at the end of a shorter page.
 *
 * `App.jsx` renders this before the pages, so that a page can still choose another position.
 */
export default function ScrollPosition() {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());

  // This runs when the new page shows up. That can be a moment after the click, because a lesson's
  // text has to load first.
  useLayoutEffect(() => {
    const saved = positions.current;
    if (navigationType !== "POP") window.scrollTo(0, 0);
    else if (saved.has(key)) window.scrollTo(0, saved.get(key));

    const save = () => saved.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key, navigationType]);

  return null;
}
