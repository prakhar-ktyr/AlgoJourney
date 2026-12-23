import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";

const DIST = new URL("../dist/", import.meta.url);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

/**
 * Serves `dist/` as GitHub Pages does: under /AlgoJourney/, with 404.html for a file that doesn't
 * exist, and pages that the browser may keep for 10 minutes. It doesn't let the browser keep scripts,
 * because the case to test is a saved page whose script is gone.
 */
export async function serveSite() {
  let version = 1;
  let broken = null;
  const requests = [];

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    // Scripts are at assets/<version>/, so each version has other addresses, like the hashes do.
    const [, asked, asset] = pathname.match(/^\/AlgoJourney\/assets\/(\d+)\/(.+)$/) ?? [];
    const gone = asset && (Number(asked) !== version || broken?.test(asset));
    const name = asset ? `assets/${asset}` : pathname.replace("/AlgoJourney/", "") || "index.html";
    const file = gone ? null : await readFile(new URL(name, DIST)).catch(() => null);

    if (request.method === "GET") requests.push({ url: request.url, status: file ? 200 : 404 });
    const body = file ?? (await readFile(new URL("404.html", DIST)));
    const type = TYPES[extname(file ? name : "404.html")];
    response.writeHead(file ? 200 : 404, {
      "Content-Type": type ?? "application/octet-stream",
      "Cache-Control": file && type === "text/html" ? "max-age=600" : "no-store",
    });
    response.end(type ? String(body).replaceAll("assets/", `assets/${version}/`) : body);
  });
  await new Promise((resolve) => server.listen(0, resolve));

  return {
    url: `http://localhost:${server.address().port}/AlgoJourney/`,
    requests,
    /** Publish a new version, which deletes the files of the one before it. */
    deploy: () => version++,
    /** Lose every script whose name matches, in every version. `null` brings them back. */
    lose: (pattern) => (broken = pattern),
    close: () => server.close(),
  };
}
