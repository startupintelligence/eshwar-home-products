import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";

const builtFile = (path) => new URL(`../dist/${path}`, import.meta.url);

test("the production build contains the core public routes", async () => {
  const routes = [
    "index.html",
    "products/index.html",
    "about/index.html",
    "contact/index.html",
    "kitchen-guides/index.html",
    "privacy-policy/index.html",
    "cookie-policy/index.html",
    "license/index.html",
    "404.html",
  ];

  for (const route of routes) {
    await assert.doesNotReject(access(builtFile(route)), `Missing built route: ${route}`);
  }
});

test("home and catalogue pages render the direct Call and WhatsApp actions", async () => {
  for (const route of ["index.html", "products/index.html"]) {
    const html = await readFile(builtFile(route), "utf8");

    assert.ok(html.includes('class="contact-call-fab"'), `${route}: missing Call button`);
    assert.ok(html.includes('href="tel:+919941209953"'), `${route}: incorrect Call destination`);
    assert.ok(html.includes('aria-label="Call Eshwar Home Products at +91 99412 09953"'), `${route}: missing Call label`);

    assert.ok(html.includes('class="contact-whatsapp-fab"'), `${route}: missing WhatsApp button`);
    assert.ok(html.includes('href="https://wa.me/919941209953?text='), `${route}: incorrect WhatsApp destination`);
    assert.ok(html.includes('aria-label="WhatsApp Eshwar Home Products"'), `${route}: missing WhatsApp label`);

    assert.ok(html.includes('class="contact-fab-prompt"'), `${route}: missing interaction prompt`);
    assert.ok(html.includes('aria-hidden="true"'), `${route}: prompt must start hidden`);
    assert.ok(html.includes("Need Help? Contact us!"), `${route}: missing prompt copy`);
  }
});

test("the build emits crawl files", async () => {
  await assert.doesNotReject(access(builtFile("robots.txt")));
  await assert.doesNotReject(access(builtFile("sitemap.xml")));
  await assert.doesNotReject(access(builtFile("llms.txt")));
  await assert.doesNotReject(access(builtFile("ai-dataset.json")));

  const llms = await readFile(builtFile("llms.txt"), "utf8");
  const lines = llms.trim().split(/\r?\n/);
  assert.equal(lines[0], "# Eshwar Home Products", "llms.txt must start with store H1");
  assert.ok(lines[2]?.startsWith("> "), "llms.txt must follow H1 with a single blockquote summary");
  const sectionBody = lines.slice(lines.findIndex((line) => line.startsWith("## ")));
  for (const line of sectionBody) {
    if (!line.trim() || line.startsWith("## ")) continue;
    assert.match(line, /^- \[[^\]]+\]\(https:\/\/[^\s)]+\): .+/, `Invalid llms.txt section line: ${line}`);
  }
});
