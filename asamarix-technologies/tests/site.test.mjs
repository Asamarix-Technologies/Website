import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { services, industries, resources } from "../site/catalog.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const pub = join(root, "public");
const read = p => readFileSync(join(pub, p), "utf8");
const pages = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const file = path => path.endsWith("/") ? path + "index.html" : path;
test("published content matches its source", () => {
  execFileSync(process.execPath, ["site/build.mjs", "--check"], { cwd: root });
});
test("all buyer pages, assets and internal fragments resolve", () => {
  assert.equal(new Set(pages).size, pages.length);
  const titles = new Set();
  for (const route of [...pages, "/404.html"]) {
    const html = read(file(route));
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, route);
    assert.ok(!titles.has(html.match(/<title>([^<]+)<\/title>/)[1]), route);
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    if (route !== "/404.html") assert.ok(html.includes(`rel="canonical" href="https://asamarix.com${route}"`));
    for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(value.replaceAll("&amp;", "&"), "https://asamarix.com" + route);
      if (url.origin !== "https://asamarix.com") continue;
      assert.ok(existsSync(join(pub, file(url.pathname))), `${route} links to ${value}`);
      if (url.pathname.endsWith("/") && url.hash) assert.ok(read(file(url.pathname)).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${route} links to ${value}`);
    }
  }
});
test("each offering, buyer sector and illustrated guide has a discoverable destination", () => {
  for (const [dir, items] of [["services", services], ["industries", industries], ["resources", resources.filter(x => x.cover)]]) {
    for (const item of items) assert.ok(pages.includes(`/${dir}/${item.id}/`));
  }
  for (const item of resources) assert.ok(existsSync(join(pub, "deliverables", item.id + ".pdf")));
});
