import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequest } from "../functions/_middleware.js";

const origin = "https://website.example";
const request = source => new Request(origin + "/services/?utm_source=" + source);
test("only the 26 buyer page paths and their slash variants enter the Functions router", () => {
  const config = JSON.parse(readFileSync(new URL("../public/_routes.json", import.meta.url)));
  const sitemap = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  assert.deepEqual(new Set(config.include), new Set(pages.flatMap(p => p === "/" ? [p] : [p, p.slice(0,-1)])));
});
test("untagged and unknown campaigns leave the response alone, including redirects and downloads", async () => {
  for (const [source, response] of [["", new Response("untagged")], ["someone@example.com", new Response("unknown")],
    ["linkedin", Response.redirect(origin + "/contact/")], ["partner", new Response("sample",{headers:{"Content-Type":"application/pdf"}})]]) {
    assert.equal(await onRequest({request: request(source), next: async () => response}), response);
  }
});
test("tagged HTML preserves inquiry fields and fragments before any browser scripts run", async t => {
  let handler;
  const original = globalThis.HTMLRewriter;
  globalThis.HTMLRewriter = class {
    on(selector, callback) { assert.equal(selector, "a[href]"); handler = callback; return this; }
    transform(response) { return response; }
  };
  t.after(() => { if (original) globalThis.HTMLRewriter = original; else delete globalThis.HTMLRewriter; });
  const response = await onRequest({request: request("linkedin"), next: async () =>
    new Response("page", {headers:{"Content-Type":"text/html", ETag:"old", "X-Robots-Tag":"noindex"}})});
  const rewrite = href => {
    let value = href;
    handler.element({getAttribute: () => href, setAttribute: (name,destination) => { assert.equal(name,"href"); value = destination; }});
    return value;
  };
  assert.equal(rewrite("/contact/?service=integration&amp;via=logistics#kind"), "/contact/?service=integration&amp;via=logistics&amp;utm_source=linkedin#kind");
  assert.equal(rewrite("/?utm_source=old"), "/?utm_source=linkedin");
  for (const href of ["#main", "/assets/sample.pdf", "mailto:supplier@example.com", "//external.example/", "https://external.example/"]) assert.equal(rewrite(href),href);
  assert.equal(response.headers.get("etag"),null);
  assert.match(response.headers.get("cache-control"),/no-store/);
  assert.equal(response.headers.get("x-robots-tag"),"noindex");
});
