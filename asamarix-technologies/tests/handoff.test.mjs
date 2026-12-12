import test from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/contact.js";

const origin = "https://company.example";
const env = { CONTACT_ORIGINS: origin, TURNSTILE_SITE_KEY: "mock-site-key", TURNSTILE_SECRET: "test-secret",
  EMAIL_ACCOUNT_ID: "0".repeat(32), EMAIL_FROM: "sales@company.example", EMAIL_API_TOKEN: "mock",
  CRM_WEBHOOK_URL: "https://crm.example/lead", CRM_WEBHOOK_TOKEN: "mock-token" };
const fields = { kind: "company", name: "Demo", person: "Test", email: "tester@example.com", service: "partner",
  timeline: "flexible", message: "A fictional referral", "cf-turnstile-response": "token", via: "partners", channel: "referral" };
function request(values, override = {}) {
  const request = new Request(origin + "/contact/", { method: "POST", body: new URLSearchParams(values),
    headers: { Origin: origin } });
  return onRequest({ request, env: { ...env, ...override } });
}
for (const status of [204, 503]) test("accepted email remains successful with CRM status " + status, async t => {
  let emailId, crm;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const payload = JSON.parse(options.body), host = new URL(url).hostname;
    if (host === "challenges.cloudflare.com") return Response.json({ success: true, action: "contact", hostname: "company.example" });
    if (host === "api.cloudflare.com") {
      emailId = payload.text.match(/Inquiry ID: ([^\n]+)/)[1];
      return Response.json({ success: true, result: { queued: [payload.to] } });
    }
    assert.equal(host, "crm.example"); crm = { payload, options }; return new Response(null, { status });
  });
  assert.equal((await request(fields)).status, 200);
  assert.equal(crm.payload.id, emailId); assert.equal(crm.options.headers["Idempotency-Key"], emailId);
  assert.equal(crm.options.redirect, "manual"); assert.equal(crm.options.headers.Authorization, "Bearer mock-token");
  assert.equal(crm.payload.channel, "referral"); assert.equal(crm.payload.via, "partners");
  assert.equal(crm.payload.message, undefined); assert.equal(crm.payload.token, undefined);
});
test("invalid attribution and missing required fields do not reach providers", async t => {
  const calls = t.mock.method(globalThis, "fetch", () => { throw new Error("unexpected request"); });
  for (const invalid of [{ ...fields, via: "other" }, { ...fields, channel: "some-person" }, Object.fromEntries(Object.entries(fields).filter(([key]) => key !== "name"))]) {
    assert.equal((await request(invalid)).status, 400);
  }
  assert.equal(calls.mock.callCount(), 0);
});
test("contact renderer prefills known options and only displays approved booking and response settings", async t => {
  const handlers = new Map();
  class Rewriter { on(key, value) { handlers.set(key, value); return this; } transform(page) { return page; } }
  const original = globalThis.HTMLRewriter;
  globalThis.HTMLRewriter = Rewriter;
  t.after(() => { if (original) globalThis.HTMLRewriter = original; else delete globalThis.HTMLRewriter; });
  const readElement = (selector, value) => {
    const attrs = { value, hidden: true };
    handlers.get(selector).element({ getAttribute: k => attrs[k], setAttribute: (k,v) => attrs[k] = v,
      removeAttribute: k => delete attrs[k], setInnerContent: v => attrs.text = v }); return attrs;
  };
  for (const valid of [true, false]) {
    await onRequest({request: new Request(origin + (valid ? "/contact/?service=advisory&via=advisory&utm_source=github" : "/contact/?service=x&via=x&utm_source=x")),
      next: () => new Response("form"), env: { ...env, BOOKING_URL: valid ? "https://cal.com/example/team" : "https://cal.com.evil.example/",
        REPLY_BUSINESS_DAYS: valid ? "2" : "99" }});
    assert.equal(readElement("#booking").hidden, valid ? undefined : true);
    assert.equal(readElement("#response-window").hidden, valid ? undefined : true);
    assert.equal(readElement("#via").value, valid ? "advisory" : "");
    assert.equal(readElement("#channel").value, valid ? "github" : "");
    assert.equal(readElement("#service option", "advisory").selected, valid ? "" : undefined);
    assert.equal(readElement("#start-inquiry").hidden, undefined);
    const topic = readElement("#inquiry-topic");
    assert.equal(topic.hidden, valid ? undefined : true);
    if (valid) assert.match(topic.text, /Ongoing IT advisory/);
  }
});
