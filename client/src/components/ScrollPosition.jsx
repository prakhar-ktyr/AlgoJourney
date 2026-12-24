import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const STORAGE_KEY = "scroll-positions";

/** Where the reader was on each page in this tab's history, by the key of its history entry. */
const positions = loadPositions();

function loadPositions() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function storePositions() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  } catch {
    /* ignore */
  }
}

/** False while a lesson's or note's text is missing (see `Loaded.jsx`) and the page is too short. */
const isComplete = () => !document.querySelector("[data-incomplete]");

/**
 * Starts a page at its top when it's opened through a link, and where the reader left it on Back,
 * Forward and a reload. The browser can't do the second part, because a text loads after its page.
 *
 * `App.jsx` renders this before the pages, so that a page can still choose another position.
 */
export default function ScrollPosition() {
  const { key } = useLocation();

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const restore = () => {
      if (!isComplete()) return;
      observer.disconnect();
      if (positions[key]) window.scrollTo(0, positions[key]);
    };
    const observer = new MutationObserver(restore);
    observer.observe(document.body, { childList: true, subtree: true });
    restore();

    const save = () => {
      if (isComplete()) positions[key] = window.scrollY;
    };
    // Browsers send this before a reload too, and phones before they close a tab in the background.
    const saveAndStore = () => {
      save();
      storePositions();
    };
    document.addEventListener("visibilitychange", saveAndStore);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", saveAndStore);
      save();
    };
  }, [key]);

  return null;
}
