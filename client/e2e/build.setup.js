import { execSync } from "node:child_process";
import { test as setup } from "@playwright/test";

setup("build the site for GitHub Pages", () => {
  setup.setTimeout(180_000);
  execSync("npm run build:ghpages", { cwd: new URL("..", import.meta.url), stdio: "pipe" });
});
