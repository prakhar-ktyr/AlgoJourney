import { Suspense, use } from "react";

/** How long the page before this one stays while the text loads. Most texts are there sooner. */
const MOMENT = 300;

/** How long a failure is kept back, because `index.html` may be loading the site's new version. */
const RECOVERY = 2000;

const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));

/** What each promise needs here. `use` has to get the same promises on every render. */
const records = new WeakMap();
let count = 0;

function recordOf(promise) {
  if (!records.has(promise)) {
    const outcome = promise.then(
      (value) => ({ value }),
      () => wait(RECOVERY, { failed: true }),
    );
    const outcomeOrMoment = Promise.race([outcome, wait(MOMENT)]);
    records.set(promise, { id: ++count, outcome, outcomeOrMoment });
  }
  return records.get(promise);
}

/**
 * Shows what `children` returns for a promise's value: the text of a lesson or note, which is a file
 * of its own. Until it's there, the page before it stays for a moment, then "Loading…" shows up. If it
 * can't be loaded, a message says so. `data-incomplete` tells `ScrollPosition.jsx` about both.
 */
export default function Loaded({ promise, children }) {
  const { id, outcome, outcomeOrMoment } = recordOf(promise);
  const loading = (
    <p data-incomplete className="min-h-screen text-gray-500">
      Loading…
    </p>
  );
  return (
    <Suspense fallback={loading}>
      <WaitFor promise={outcomeOrMoment}>
        <Suspense key={id} fallback={loading}>
          <Outcome promise={outcome}>{children}</Outcome>
        </Suspense>
      </WaitFor>
    </Suspense>
  );
}

function WaitFor({ promise, children }) {
  use(promise);
  return children;
}

function Outcome({ promise, children }) {
  const { failed, value } = use(promise);
  return failed ? <LoadError /> : children(value);
}

/** A browser remembers that a file failed to load for as long as the page is open, hence the reload. */
function LoadError() {
  return (
    <div role="alert" data-incomplete className="min-h-screen">
      <p className="mb-4">This page couldn&apos;t be loaded. Check your internet connection.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition"
      >
        Try again
      </button>
    </div>
  );
}
