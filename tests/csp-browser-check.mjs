import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const distDir = path.resolve(root, "dist");
const vercelConfig = JSON.parse(await readFile(path.join(root, "vercel.json"), "utf8"));
const globalHeaders = vercelConfig.headers.find((entry) => entry.source === "/(.*)")?.headers ?? [];
const csp = globalHeaders.find((header) => header.key.toLowerCase() === "content-security-policy")?.value;

if (!csp) {
  throw new Error('Could not find the global Content-Security-Policy header in vercel.json');
}

const routes = ["/", "/products/", "/perambur-millet-store/"];
const assetBasePath = process.env.GITHUB_ACTIONS === "true" ? "/eshwar-home-products" : "";
const mimeTypes = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
    let pathname = decodeURIComponent(requestUrl.pathname);
    if (assetBasePath && (pathname === assetBasePath || pathname.startsWith(`${assetBasePath}/`))) {
      pathname = pathname.slice(assetBasePath.length) || "/";
    }
    let filePath = path.resolve(distDir, `.${pathname}`);

    if (filePath !== distDir && !filePath.startsWith(`${distDir}${path.sep}`)) {
      response.writeHead(403, { "Content-Security-Policy": csp });
      response.end("Forbidden");
      return;
    }

    let fileInfo = await stat(filePath).catch(() => null);
    if (fileInfo?.isDirectory()) filePath = path.join(filePath, "index.html");
    else if (!fileInfo && !path.extname(filePath)) filePath = path.join(filePath, "index.html");

    const body = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] ?? "application/octet-stream",
      "Content-Security-Policy": csp,
      "X-Content-Type-Options": "nosniff",
    });
    response.end(body);
  } catch {
    response.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Security-Policy": csp,
      "X-Content-Type-Options": "nosniff",
    });
    response.end("Not found");
  }
});

const sourceFiles = [
  "src/layouts/SiteLayout.astro",
  "src/components/StoreLocationMap.tsx",
  "src/components/CookieConsent.astro",
  "src/data/store.ts",
  "src/utils/maps.mjs",
];
const originReferences = new Map();
for (const relativePath of sourceFiles) {
  const source = await readFile(path.join(root, relativePath), "utf8");
  for (const match of source.matchAll(/https?:\/\/[a-zA-Z0-9.-]+(?::\d+)?/g)) {
    const origin = new URL(match[0]).origin;
    const files = originReferences.get(origin) ?? new Set();
    files.add(relativePath);
    originReferences.set(origin, files);
  }
  if (source.includes("analytics.ahrefs.com")) {
    const files = originReferences.get("https://analytics.ahrefs.com") ?? new Set();
    files.add(`${relativePath} (selector only; no loader found)`);
    originReferences.set("https://analytics.ahrefs.com", files);
  }
}

const cspDirectives = Object.fromEntries(
  csp.split(";").map((part) => {
    const [name, ...values] = part.trim().split(/\s+/);
    return [name, values];
  }).filter(([name]) => name)
);
console.log("[csp-audit] External URL origins referenced in audited source:");
for (const [origin, files] of [...originReferences].sort(([a], [b]) => a.localeCompare(b))) {
  const host = new URL(origin).host;
  const directives = Object.entries(cspDirectives)
    .filter(([, values]) => values.some((value) => value === origin || value === `https://${host}`))
    .map(([name]) => name);
  console.log(`[csp-audit] ${origin} — ${[...files].join(", ")} — CSP directives containing origin: ${directives.join(", ") || "none (link/data reference; no subresource allow needed)"}`);
}
console.log("[csp-audit] Google Maps runtime also uses maps.googleapis.com and maps.gstatic.com through @vis.gl/react-google-maps.");
console.log("[csp-audit] PUBLIC_FACEBOOK_URL is optional and environment-configured; its origin cannot be known statically.");
console.log("[csp-audit] The audited layout preloads self-hosted font files; fonts.googleapis.com / fonts.gstatic.com are not referenced by these files.");

await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});

const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ headless: true });
const failures = [];

try {
  for (const route of routes) {
    const page = await browser.newPage();
    const pageFailures = [];

    page.on("response", (response) => {
      if (response.status() !== 404) return;
      const detail = response.url();
      console.log(`[browser:404] ${route} ${detail}`);
      pageFailures.push({ type: "http-404", detail });
    });

    page.on("console", (message) => {
      if (message.type() !== "error") return;
      const detail = message.text();
      console.log(`[browser:console.error] ${route} ${detail}`);
      pageFailures.push({ type: "console.error", detail });
    });

    page.on("pageerror", (error) => {
      console.log(`[browser:pageerror] ${route} ${error.stack ?? error.message}`);
      pageFailures.push({ type: "pageerror", detail: error.message });
    });

    await page.addInitScript(() => {
      window.__ehpCspViolations = [];
      window.addEventListener("securitypolicyviolation", (event) => {
        window.__ehpCspViolations.push({
          blockedURI: event.blockedURI,
          violatedDirective: event.violatedDirective,
          effectiveDirective: event.effectiveDirective,
          sourceFile: event.sourceFile,
          lineNumber: event.lineNumber,
          columnNumber: event.columnNumber,
          disposition: event.disposition,
        });
      });
    });

    try {
      const response = await page.goto(`${baseUrl}${route}`, { waitUntil: "load", timeout: 30000 });
      if (!response || response.status() !== 200) {
        const detail = `Expected HTTP 200; received ${response?.status() ?? "no response"}`;
        console.log(`[browser:http] ${route} ${detail}`);
        pageFailures.push({ type: "http", detail });
      } else {
        const responseCsp = response.headers()["content-security-policy"];
        if (responseCsp !== csp) {
          const detail = "Served CSP header does not exactly match vercel.json";
          console.log(`[browser:csp-header] ${route} ${detail}`);
          pageFailures.push({ type: "csp-header", detail });
        } else {
          console.log(`[browser:ok] ${route} HTTP 200; exact vercel.json CSP header applied`);
        }
      }
      await page.waitForTimeout(1500);
      const violations = await page.evaluate(() => window.__ehpCspViolations ?? []);
      for (const violation of violations) {
        const detail = JSON.stringify(violation);
        console.log(`[browser:securitypolicyviolation] ${route} ${detail}`);
        pageFailures.push({ type: "securitypolicyviolation", detail });
      }
    } catch (error) {
      const detail = error.stack ?? error.message;
      console.log(`[browser:navigation-error] ${route} ${detail}`);
      pageFailures.push({ type: "navigation", detail });
    } finally {
      await page.close();
    }

    failures.push(...pageFailures.map((failure) => ({ route, ...failure })));
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

if (failures.length) {
  console.error(`[csp-browser-check] FAILED: ${failures.length} browser issue(s) found.`);
  for (const failure of failures) {
    console.error(`::error title=CSP browser check::${failure.route} ${failure.type}: ${failure.detail.replaceAll("\n", " ")}`);
  }
  process.exitCode = 1;
} else {
  console.log(`[csp-browser-check] PASS: ${routes.length} routes checked; no console.error, pageerror, or securitypolicyviolation events.`);
}
