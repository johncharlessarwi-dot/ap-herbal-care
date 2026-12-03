import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const config = readFileSync(new URL("../netlify.toml", import.meta.url), "utf8");

test("Netlify applies security headers to every static page", () => {
  assert.match(config, /\[\[headers\]\]\s*\n\s*for\s*=\s*"\/\*"/);
  assert.match(config, /\[headers\.values\]/);
});

test("security headers prevent MIME sniffing and framing", () => {
  assert.match(config, /^\s*X-Content-Type-Options\s*=\s*"nosniff"/m);
  assert.match(config, /^\s*X-Frame-Options\s*=\s*"DENY"/m);
  assert.match(config, /frame-ancestors 'none'/);
  assert.match(config, /object-src 'none'/);
});

test("CSP excludes inline scripts and disallows form submission to third parties", () => {
  const policy = /^\s*Content-Security-Policy\s*=\s*"([^"]+)"/m.exec(config)?.[1];
  assert.ok(policy);
  assert.match(policy, /script-src 'self'/);
  assert.match(policy, /form-action 'self'/);
  const scriptSource = policy.split(";").map((directive) => directive.trim()).find((directive) => directive.startsWith("script-src ")) ?? "";
  const imageSource = policy.split(";").map((directive) => directive.trim()).find((directive) => directive.startsWith("img-src ")) ?? "";
  assert.ok(policy.includes("default-src 'self'"));
  assert.ok(policy.includes("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com"));
  assert.ok(policy.includes("font-src 'self' https://fonts.gstatic.com"));
  assert.equal(imageSource, "img-src 'self' data:");
  assert.doesNotMatch(scriptSource, /unsafe-eval|unsafe-inline/);
});

test("privacy headers remove sensitive browser capabilities", () => {
  assert.match(config, /^\s*Permissions-Policy\s*=\s*"[^"]*geolocation=\(\)/m);
  assert.match(config, /^\s*Referrer-Policy\s*=\s*"strict-origin-when-cross-origin"/m);
  assert.match(config, /^\s*Strict-Transport-Security\s*=\s*"max-age=\d+"/m);
});

test('CSP prevents all framing and upgrades insecure subresources', () => {
  const config = fs.readFileSync(path.join(root, 'netlify.toml'), 'utf8');
  const policy = config.match(/Content-Security-Policy = "([^"]+)"/)?.[1] || '';
  assert.match(policy, /(?:^|; )frame-src 'none'(?:;|$)/);
  assert.match(policy, /(?:^|; )upgrade-insecure-requests(?:;|$)/);
});
