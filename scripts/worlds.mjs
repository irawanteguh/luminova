import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { portNumber } from "../frontend/src/app/environment.ts";

const { chromium } = createRequire(
  new URL("../frontend/package.json", import.meta.url),
)("playwright");
if (existsSync("frontend/.env")) process.loadEnvFile("frontend/.env");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const url = "http://127.0.0.1:" + portNumber(process.env.FRONTEND_PORT, 5173);
  await page.route("**/world-posters.html", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
  );
  await page.goto(url + "/world-posters.html");
  const ids = [...new Set(process.argv.slice(2))];
  const catalog = JSON.parse(readFileSync("config/adventure.json", "utf8"));
  const images = await page.evaluate(
    async (filter) =>
      (await import("/tests/world-posters.ts")).renderWorlds(filter),
    ids,
  );
  if (
    images.length !==
      (ids.length || catalog.groups.length + catalog.worlds.length) ||
    images.some(
      ({ poster, uri }) =>
        !/^\/adventure\/[a-z0-9-]+\.webp$/.test(poster) ||
        !uri.startsWith("data:image/webp;base64,"),
    )
  )
    throw Error("World render failed");
  const dir = "frontend/public/adventure/";
  mkdirSync(dir, { recursive: true });
  images.forEach(({ poster, uri }) =>
    writeFileSync(
      "frontend/public" + poster,
      Buffer.from(uri.split(",")[1], "base64"),
    ),
  );
} finally {
  await browser.close();
}
