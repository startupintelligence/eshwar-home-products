# Eshwar Home Products

A static website and store-discovery guide for **Eshwar Home Products**, a neighbourhood food and pantry store in Perambur, Chennai, Tamil Nadu, India.

- **Website:** https://eshwar-home-products.vercel.app/
- **Repository:** https://github.com/startupintelligence/eshwar-home-products
- **Store address:** 119/1, Paddy Field Road, Chinnaiyan Colony, Perambur, Chennai, Tamil Nadu 600011
- **Phone:** +91 99412 09953
- **Email:** info.eshwarhomeproducts@gmail.com
- **Opening hours:** Monday–Saturday, 9:00 AM–9:00 PM; Sunday closed

This is a **store catalogue and discovery website**, not an online shop. Visitors browse categories, check store information, and contact or visit the store. Product availability, prices, and pack sizes must be confirmed with the store.

## What the website includes

- Store home page, business story, contact details, directions, and Google Maps integration with a non-map fallback.
- Pantry category guide for rice and millets, oils/ghee/dairy, and other pantry essentials.
- Static category content that remains available when Firebase is not configured or no individual products have been published.
- A Firestore-backed catalogue for individual products that the client has published.
- A client workspace at `/admin/` for email/password sign-in, product drafts, editing, publishing, and deleting unpublished drafts.
- WhatsApp, telephone, email, and store-directions actions.
- Cookie preferences. Optional Google Analytics is enabled only after the visitor accepts analytics.
- English-first pages with Tamil business naming and Tamil–English millet reference content.

## Technology

| Area | Implementation |
| --- | --- |
| Site framework | Astro 5, static output |
| Interactive UI | React 19 islands via `@astrojs/react` |
| Language and tooling | TypeScript, JavaScript, Node.js |
| Styling | Shared CSS in `src/styles/`, with page-scoped Astro styles |
| Fonts | Self-hosted Fontsource packages: Plus Jakarta Sans, Fraunces, and Noto Sans Tamil |
| Catalogue and content | JSON and TypeScript files in `src/data/` |
| Client publishing | Firebase Authentication and Cloud Firestore |
| Maps | Google Maps JavaScript API and Google Maps directions links |
| Hosting | Vercel configuration and GitHub Pages workflow |
| Tests | Node.js test runner and Firebase Rules Unit Testing |

The site is generated as static HTML. React is used only for interactive areas such as the live catalogue, map, and client workspace.

## Website routes

### Public pages

| Route | Purpose |
| --- | --- |
| `/` | Home page, store introduction, pantry highlights, FAQs, and store actions |
| `/products/` | Pantry category guide and recently published catalogue items |
| `/about/` | Store story |
| `/perambur-millet-store/` | Local store information and Tamil–English rice/millet reference content |
| `/kitchen-guides/` | Kitchen and pantry guidance |
| `/blog/` | Blog index |
| `/contact/` | Contact options, store details, and directions |
| `/privacy-policy/` | Privacy information |
| `/cookie-policy/` | Cookie and analytics preferences |
| `/license/` | Website use and content licence |

### Utility and restricted routes

| Route | Purpose |
| --- | --- |
| `/admin/` | Client product workspace; marked `noindex, nofollow` |
| `/preview/theme-121/` | Separate design preview; marked `noindex, nofollow` |
| `/thank-you/` | Enquiry confirmation page; marked `noindex, nofollow` |
| `/404.html` | Not-found page |
| `/robots.txt` | Crawler rules, including the admin and confirmation route exclusions |
| `/sitemap.xml` | Sitemap for the published public pages |

Machine-readable public resources are also available at `/llms.txt` and `/ai-dataset.json`.

## Repository structure

```text
.
├── .github/workflows/deploy.yml   # Build, test, and GitHub Pages deployment
├── public/
│   ├── ai-dataset.json            # Machine-readable business and catalogue facts
│   ├── llms.txt                   # Guidance and facts for AI/search systems
│   ├── favicon/                   # Browser favicon
│   ├── icons/                     # App and touch icons
│   └── images/
│       ├── brand/                 # Approved brand marks
│       ├── business/              # Storefront, shop, and map photographs
│       ├── placeholders/          # Representative category artwork
│       ├── products/              # Product photographs supplied for the catalogue
│       └── store/                 # Reserved for approved store photographs
├── scripts/                      # Build-time image optimization scripts
│   └── optimize-rice-images.mjs  # Rice/millet WebP derivative generation
├── src/
│   ├── app/config/                # Site-level configuration
│   ├── assets/images/             # Source images imported and optimized by Astro
│   ├── components/                # Shared site, map, catalogue, and admin components
│   ├── data/                      # Store details, category catalogue, review data
│   ├── features/                  # Notes for portal feature boundaries
│   ├── layouts/                   # Shared page layout and metadata
│   ├── pages/                     # File-based website routes
│   ├── scripts/                   # Browser-side catalogue interactions
│   ├── services/firebase/         # Firebase client, authentication, and product data
│   ├── styles/                    # Brand, responsive, story, and admin CSS
│   ├── types/                     # Shared TypeScript types
│   └── utils/                     # Cookie, maps, and validation helpers
├── tests/
│   ├── csp-browser-check.mjs     # Cloud Chromium CSP and 404 verification
│   ├── firestore.rules.test.mjs  # Firestore authorization tests
│   ├── site-smoke.test.mjs       # Built-site smoke tests
│   └── validation.test.mjs       # Input and utility validation tests
├── astro.config.mjs
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── package.json
├── package-lock.json
└── vercel.json
```

## Content and catalogue data

- `src/data/store.ts` is the main source for the store name, Tamil name, address, phone, WhatsApp, email, hours, map link, and social profiles.
- `src/data/catalogue.json` defines the three public category groups: **Rice & millets**, **Oils, ghee & dairy**, and **Pantry essentials**.
- `src/data/reviews.json` currently contains an empty list. The home page therefore shows pantry highlights instead of displaying customer testimonials.
- `public/ai-dataset.json` and `public/llms.txt` publish business facts, category descriptions, official pages, and availability guidance for discovery systems.

Keep public business facts consistent across these sources and the page content. Do not add unverified health claims, certifications, prices, pack sizes, review quotations, ratings, or stock promises. The catalogue is a guide, not a live inventory guarantee.

## Images and assets

### Website images

- `src/assets/images/` contains source photographs imported by Astro. The home and pantry pages use these images, and Astro's `getImage()` generates responsive WebP variants for the page.
- `public/images/business/` contains store and map photographs, including responsive WebP versions and original JPEG files.
- `public/images/brand/` contains the approved emblem and optimized 96px and 400px WebP logo files.
- `public/images/placeholders/` contains lightweight 4:3 category illustrations. These are representative artwork, not photographs of specific products or proof of current stock.
- `public/icons/` and `public/favicon/` contain the app, touch, and browser icons.

### Rice, millet, and Aval product photographs

`src/data/riceVarieties.ts` defines **22 rice and whole-millet varieties** (16 traditional rice varieties and 6 whole millets) plus **8 Aval flake varieties**. Each record maps its approved English and Tamil names, untouched original JPEG, and responsive WebP paths.

All 30 product photographs have WebP derivatives and are actively used by the website:

- `public/images/products/rice-millets/` contains 22 original JPEGs, matching `-400.webp` small variants, and larger responsive variants up to 640px. Where a source is narrower than 640px, the larger filename uses its actual width (for example, `-554.webp` or `-500.webp`).
- `public/images/products/aval-flakes/` contains 8 original JPEGs, matching `-400.webp` and `-768.webp` variants.
- `/products/` displays the rice, millet, and Aval photography. The quick-view dialog shows the product photograph with its English and Tamil names. The homepage also displays the Traditional Rice preview.

Keep all original JPEGs unchanged. Maintain the filename and width mappings in `src/data/riceVarieties.ts`; adding a photograph to a folder alone does not register it in the catalogue.

The development server and production build run `npm run optimize:rice-images` automatically. The script reads the approved image paths and target widths directly from `src/data/riceVarieties.ts`, then generates or verifies both the `-400.webp` thumbnail and the mapped larger WebP variant for every one of the 30 records (22 rice/millet and 8 Aval). That is 60 responsive WebP derivatives in total. Rice/millet large variants use their mapped widths (up to 640px); Aval large variants use 768px. Missing, invalid, or incorrectly sized files are regenerated from the untouched JPEG originals. The script fails if a source or mapping is missing, if the expected 22/8 records are not present, or if an output width does not match its filename and data mapping.

Recommended locations for future product photographs:

```text
public/images/products/
├── rice-millets/
├── millet-products/
├── seeds-nuts/
├── oils-ghee/
├── dairy-frozen/
├── pulses-pantry/
└── honey-herbal/
```

Create category folders as images arrive. Keep original client-approved photographs. Use optimized derivatives for production pages, with descriptive lowercase filenames and useful alt text. Do not use stock or generated imagery as real store or product photography.

## Client catalogue workspace

The client workspace is a publishing tool, not a media-upload system.

1. The client signs in at `/admin/` using Firebase email and password.
2. An account must have an active `admin_users/{uid}` document with `active: true` and `role: "products-contact"`.
3. The client creates a product or edits an existing product as a draft.
4. The client reviews the details and explicitly publishes the draft.
5. Publishing writes the public product, removes its draft, and adds an immutable change-history entry in one Firestore batch.

Firestore collections used by the implementation include:

- `admin_users` — authorized client profiles.
- `products` — published products.
- `product_drafts` — unpublished product drafts.
- `categories` — category records.
- `site_settings` and `site_settings_drafts` — settings records.
- `change_history` — append-only publishing history.

Public visitors can read published products. Drafts and administrative records are restricted by Firestore rules. Published products cannot be directly deleted through the current rules.

**Image uploads are not enabled.** Firebase Storage is not configured in this project. Under the current setup, approved product photographs are managed in the GitHub repository by Quantora Digital. Store contact details and other public site settings are maintained in source code, not in the client dashboard.

## Local development

Use Node.js 22 and npm.

```bash
npm ci
npm run dev
```

The local development server uses port 3000.

### Available commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Astro development server |
| `npm run check` | Runs Astro and TypeScript checks |
| `npm run test:validation` | Runs input-validation and utility tests |
| `npm run test:rules` | Starts the Firestore emulator and runs security-rules tests |
| `npm run optimize:rice-images` | Generates or verifies both responsive WebP sizes for all 22 rice/millet and 8 Aval photographs; also runs before development and production builds |
| `npm run build` | Runs validation tests, Astro checks, image optimization, the production build, and the site smoke test |
| `node tests/csp-browser-check.mjs` | Runs the Chromium browser check for CSP headers/violations, console and page errors, and exact 404 response URLs; GitHub Actions provides Chromium |
| `npm run preview` | Serves the built site locally |

The Firestore rules tests use the Firebase emulator and the demo project ID `demo-eshwar-home-products`. The `build` script does not run the Firestore rules suite; the GitHub Actions workflow runs that suite as a separate step.

## Environment variables

Copy `.env.example` to `.env` for local configuration.

| Variable | Purpose |
| --- | --- |
| `PUBLIC_FIREBASE_API_KEY` | Firebase web app API key |
| `PUBLIC_FIREBASE_APP_ID` | Firebase web app ID |
| `PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Authentication domain |
| `PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `PUBLIC_GA4_ID` | Optional Google Analytics 4 measurement ID |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps browser API key |
| `PUBLIC_GOOGLE_MAPS_API_KEY` | Alternative supported Google Maps browser API key |
| `PUBLIC_FACEBOOK_URL` | Optional official Facebook page URL |

The Maps component accepts either Maps variable. Restrict browser API keys to the required APIs and approved website referrers in the relevant Google Cloud project.

Variables prefixed with `PUBLIC_` or `VITE_` are exposed to client-side code by the build configuration. They must not contain service-account credentials, private keys, passwords, or other server-only secrets. Firebase web configuration and browser Maps keys are public client configuration and must be protected with Firebase and Google Cloud restrictions.

## SEO, privacy, and security

- Shared metadata, canonical URLs, Open Graph and Twitter card tags, favicon links, and `GroceryStore` structured data are provided by `src/layouts/SiteLayout.astro`.
- `/sitemap.xml` lists the public indexable pages. Admin, preview, 404, and thank-you pages are excluded from the sitemap; restricted pages also use noindex where applicable.
- `/robots.txt`, `/llms.txt`, and `/ai-dataset.json` provide crawler guidance and machine-readable business information.
- Cookie preferences are managed by `CookieConsent.astro`. Optional Google Analytics remains disabled until the visitor accepts analytics.
- `vercel.json` configures Content Security Policy and additional response security headers for Vercel deployments.
- Firestore authorization is enforced by `firestore.rules`, not only by the client interface.

Review policy wording and third-party service behavior periodically. A published policy page is not, by itself, a certification or legal-compliance guarantee.

## Deployment

### Vercel

The repository includes `vercel.json` for response security headers. The Astro configuration uses the root path and the canonical site URL `https://eshwar-home-products.vercel.app/` when the Vercel environment is detected.

Configure the required Firebase and optional Maps, Analytics, and Facebook variables in the hosting environment as needed.

### GitHub Pages

`.github/workflows/deploy.yml` runs on pushes and pull requests to `main`, and can also be started manually. It uses Node.js 22 and npm to:

1. Install dependencies with `npm ci`.
2. Run Astro/TypeScript checks.
3. Run Firestore security-rules tests.
4. Run the production build.
5. Upload and deploy the `dist/` output to GitHub Pages on pushes to `main`.

The Astro configuration applies the `/eshwar-home-products` base path for GitHub Pages builds. The configured project URL is:

https://startupintelligence.github.io/eshwar-home-products/

## Maintenance notes

- Keep `package-lock.json` in sync with `package.json`; CI installs with `npm ci`.
- Keep the main store details in `src/data/store.ts` consistent with structured data, `public/llms.txt`, and `public/ai-dataset.json`.
- Confirm product availability, prices, pack sizes, and descriptions with the store before publishing.
- Do not treat category placeholder artwork as product photography.
- Do not enable direct media uploads or add Firebase Storage without a separately reviewed change to the hosting and Firebase plan.
- Keep the theme preview separate from the approved main storefront design until it has been approved.

---

Maintained by **Quantora Digital** for Eshwar Home Products.
