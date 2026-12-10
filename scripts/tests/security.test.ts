import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest, NextResponse } from "next/server";
import { publicGuard } from "../../lib/api-guard";
import { POST as exportFree } from "../../app/api/export-free/route";
import { POST as webhook } from "../../app/api/events/route";

let sequence = 0;
function request(path: string, init?: RequestInit): NextRequest {
  sequence += 1;
  const headers = new Headers(init?.headers);
  if (!headers.has("x-forwarded-for")) headers.set("x-forwarded-for", `198.51.100.${sequence}`);
  return new NextRequest(`http://localhost${path}`, { ...init, headers, signal: init?.signal ?? undefined });
}

test("public guard enforces burst limits", async () => {
  const key = `test-burst-${Date.now()}`;
  const req = () => request("/api/test", { method: "POST", headers: { "x-forwarded-for": key } });
  const opts = { limit: 2, dailyLimit: 20, keyPrefix: key };
  assert.ok(!(await publicGuard(req(), opts) instanceof NextResponse));
  assert.ok(!(await publicGuard(req(), opts) instanceof NextResponse));
  const blocked = await publicGuard(req(), opts);
  assert.ok(blocked instanceof NextResponse);
  assert.equal(blocked.status, 429);
});

test("public guard enforces daily quotas", async () => {
  const key = `test-daily-${Date.now()}`;
  const req = () => request("/api/test", { method: "POST", headers: { "x-forwarded-for": key } });
  const opts = { limit: 20, dailyLimit: 2, keyPrefix: key };
  assert.ok(!(await publicGuard(req(), opts) instanceof NextResponse));
  assert.ok(!(await publicGuard(req(), opts) instanceof NextResponse));
  const blocked = await publicGuard(req(), opts);
  assert.ok(blocked instanceof NextResponse);
  assert.equal(blocked.status, 429);
});

test("public guard rejects cross-site browser requests", async () => {
  const crossOrigin = await publicGuard(request("/api/test", { method: "POST", headers: { origin: "https://attacker.example" } }));
  assert.ok(crossOrigin instanceof NextResponse);
  assert.equal(crossOrigin.status, 403);

  const crossSite = await publicGuard(request("/api/test", { method: "POST", headers: { "sec-fetch-site": "cross-site" } }));
  assert.ok(crossSite instanceof NextResponse);
  assert.equal(crossSite.status, 403);
});

test("free export rejects invalid JSON before doing PDF work", async () => {
  const response = await exportFree(request("/api/export-free", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }));
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.error, "missing_fields");
});

test("webhook fails closed without configuration or signature headers", async () => {
  const oldSecret = process.env.RESEND_WEBHOOK_SECRET;
  const oldApiKey = process.env.RESEND_API_KEY;
  delete process.env.RESEND_WEBHOOK_SECRET;
  delete process.env.RESEND_API_KEY;
  const missingConfig = await webhook(request("/api/events", { method: "POST", body: "{}" }));
  assert.equal(missingConfig.status, 503);

  process.env.RESEND_WEBHOOK_SECRET = "whsec_test";
  process.env.RESEND_API_KEY = "re_test";
  const missingHeaders = await webhook(request("/api/events", { method: "POST", body: "{}" }));
  assert.equal(missingHeaders.status, 400);

  const invalid = await webhook(request("/api/events", {
    method: "POST",
    headers: { "svix-id": "evt_test", "svix-timestamp": "1", "svix-signature": "v1,invalid" },
    body: "{}",
  }));
  assert.equal(invalid.status, 400);

  if (oldSecret === undefined) delete process.env.RESEND_WEBHOOK_SECRET;
  else process.env.RESEND_WEBHOOK_SECRET = oldSecret;
  if (oldApiKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = oldApiKey;
});
