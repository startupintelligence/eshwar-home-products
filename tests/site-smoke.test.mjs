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
});
