# Eshwar Home Products --- Homepage UX Audit Fix & Redesign Brief

## Instructions for Google AI Studio

Act as a senior UX designer, mobile-first frontend engineer,
accessibility specialist, and careful code reviewer.

Your task is to inspect the existing **Eshwar Home Products** website
codebase and prepare an improved **homepage only**. Use the UX audit
findings and requirements in this document.

**Do not redesign the Products page.** The scope is the homepage route
`/` only.

**Do not deploy, publish, merge, or make production changes.** Work only
in the code environment/branch provided to you. First inspect the
current implementation, then explain the proposed changes, then
implement them in the existing project while preserving its architecture
and functionality.

The approved live website must remain untouched until the work is
reviewed and explicitly approved.

------------------------------------------------------------------------

## 1. Project context

-   Business: **Eshwar Home Products**
-   Website: https://eshwar-home-products.vercel.app/
-   Homepage: `/`
-   Products catalogue: `/products/`
-   Business type: physical grocery/pantry store and product catalogue.
-   Location: Perambur, Chennai, Tamil Nadu, India.
-   Address: 119/1, Paddy Field Road, Chinnaiyan Colony, Perambur,
    Chennai, Tamil Nadu 600011.
-   Phone: +91 99412 09953
-   Email: info.eshwarhomeproducts@gmail.com
-   Opening hours: Monday--Saturday, 9:00 AM--9:00 PM; Sunday closed.
-   Google Maps rating: 4.9 (do not invent a review count).
-   The site is a catalogue/discovery website, **not an e-commerce
    store**. Visitors should explore products and contact or visit the
    physical store. Do not add cart, checkout, online payment, delivery,
    or stock-availability claims.
-   The brand should feel traditional, dependable, natural, premium, and
    welcoming.

### Existing technical context --- verify against the repository before changing anything

The project has previously used: - Astro 5 with static output. - React
19 islands where needed. - Firebase Auth and Firestore for
catalogue-related features. - Vercel hosting. - Existing SEO metadata,
structured data, sitemap, robots.txt, `llms.txt`, and related discovery
files. - Cookie consent controls for optional analytics. - Existing
responsive styles, shared components, and route structure.

Treat the actual checked-out repository as the source of truth. Do not
assume these details are still unchanged. Inspect `package.json`, the
homepage source, shared layouts, styles, components, assets, and
relevant tests before editing.

------------------------------------------------------------------------

## 2. UX audit results

Audit report: https://www.uxauditpro.com/audit/audit_02f3ea360de3/report

The report gives the homepage an overall score of **62/100**.

### Dimension scores

  Dimension              Score
  ------------------- --------
  Navigation            72/100
  Visual hierarchy      78/100
  Friction points       70/100
  Accessibility         42/100
  Conversion design     74/100
  Mobile UX             38/100

### Finding counts

-   2 critical
-   2 major
-   1 minor

**Important audit limitation:** The analyser inspected only the top 50%
of the homepage. The remaining 11,890 pixels were not sent to the
analyser. The findings and score apply only to the portion it saw. Do
not claim that the entire page has been audited.

### Finding 1 --- Critical: invisible category link labels

The labels: - `Rice & Millet Board →` - `Oils & Pantry Board →`

were measured as white text (`#FFFFFF`) on a white background
(`#FFFFFF`), giving a **1.0:1 contrast ratio**. They are effectively
invisible.

Audit location: Our Story section, below the brand panel, around the
middle of the page.

Required fix: - Change the labels to a clearly readable dark colour. -
The site's existing dark brown `#3B1F0A` is a suitable starting point. -
Verify the actual rendered foreground/background combination. - Keep the
links visually consistent with the brand and make their interactive
state clear.

### Finding 2 --- Critical: hero image overlay text fails contrast

The hero text over the image does not meet contrast requirements.

Required fix: - Ensure every text element over the hero image has
sufficient contrast. - Use a restrained dark overlay, a solid/opaque
text panel, or a carefully positioned light surface behind the text. -
Do not apply a heavy overlay that destroys the product photography. -
Test all hero text, including small supporting text and CTA labels. -
Verify contrast using the actual final foreground and background
colours.

### Finding 3 --- Major: mobile hero interactive elements overlap

The audit found multiple interactive elements overlapping in the mobile
hero area.

Required fix: - Inspect the homepage at 320px, 360px, 375px, 390px, and
430px viewport widths. - Rework mobile layout flow so the logo/header,
headline, supporting copy, CTA buttons, and hero image do not collide. -
Avoid absolute positioning for essential text and buttons where it
causes collisions. - Buttons must remain fully visible and independently
tappable. - Check both short and long text wrapping.

### Finding 4 --- Major: mobile category card links overlap

The audit found category card links overlapping on mobile.

Required fix: - Give each category card a clear, separate
interactive/tap area. - Avoid overlapping anchors or nested interactive
elements. - Ensure cards wrap or stack naturally at narrow widths. -
Keep adequate spacing between neighbouring tap targets. - Make the
entire card clickable only if the markup remains semantically valid and
does not contain nested links/buttons.

### Finding 5 --- Minor: limited social proof

The page currently relies mainly on a star rating for social proof.

Required approach: - Improve trust using only genuine, verifiable
information. - You may show the verified 4.9 Google rating if it is
already displayed and the destination/source is clear. - Do not invent a
review count, customer quote, testimonial, customer logo, award,
certification, sales figure, or claim such as "thousands of happy
customers". - If genuine testimonials are not available, use factual
store information, clear contact details, real product photography, and
transparent business information instead.

------------------------------------------------------------------------

## 3. Primary homepage goal

The homepage should quickly answer:

1.  What is Eshwar Home Products?
2.  What kinds of products can visitors find?
3.  Why should visitors trust the store?
4.  What should visitors do next?

The primary conversion goal is to move visitors to the product catalogue
or encourage an in-person store visit.

### Primary CTA

**Explore Products**

-   Link directly to `/products/`.
-   It must be visually prominent above the fold on mobile.
-   Use a descriptive accessible name.
-   It must not be hidden behind a menu or below a large decorative
    hero.

### Secondary CTA

**Get Directions**

-   Link to the verified Google Maps listing for Eshwar Home Products.
-   Use the existing verified Maps URL if it is already stored in the
    repository. If not, use the business listing URL supplied in the
    project context or ask before replacing an existing link.
-   This CTA should clearly communicate that it helps visitors reach the
    physical store.

Optional secondary contact action: - **Call the Store** using
`tel:+919941209953`. - WhatsApp may be retained if the existing verified
link is already in the project. - Do not add multiple equally prominent
primary buttons. Establish one clear primary action.

### CTA hierarchy

1.  Primary: Explore Products.
2.  Secondary: Get Directions.
3.  Supporting contact action: Call or WhatsApp the store.

Avoid vague labels such as "Learn More", "Discover", or "Click Here"
when a more specific action is possible.

------------------------------------------------------------------------

## 4. Recommended page structure

Use this as a design guide, not as a reason to remove useful existing
content. Inspect the current homepage and preserve valuable sections
unless they are redundant or harmful.

### A. Header

-   Use the real official Eshwar Home Products logo from the repository.
-   Do not redraw, reinterpret, crop, simplify, or replace the logo.
-   Keep the brand name readable.
-   Use a compact mobile header.
-   Ensure the hamburger/menu control has a clear accessible name and
    visible focus state.
-   Keep navigation concise.
-   Do not let the header overlap the hero content.
-   Ensure menu open/close behaviour works with keyboard and touch.

### B. Hero section

The hero must communicate the business immediately.

Suggested copy direction (edit only if a stronger, truthful version is
found):

**Eyebrow:** PURE · NATURAL · TRADITIONAL

**Headline:** Goodness from Nature

**Supporting text:** Explore quality rice, millets, flakes and
traditional pantry essentials at Eshwar Home Products.

**Primary CTA:** Explore Products

**Secondary CTA:** Get Directions

Use real, relevant product/store imagery from the repository. Prioritise
food and product photography that accurately represents the catalogue.

Do not use generic AI-generated product packaging, fake labels, or
images that imply products the store does not sell.

### C. Trust / value points

Use a small number of factual, supportable points. Possible themes: -
Traditional pantry essentials. - Rice and millet varieties. - Convenient
access to the physical store. - Helpful in-person product discovery.

Do not claim "100% organic", "certified", "chemical-free", "doctor
recommended", or similar unless the repository contains reliable proof
and the business has explicitly verified the claim.

Use restrained icons only if they improve understanding. Avoid
decorative icon clutter.

### D. Product category preview

Show a concise preview of the real product categories available in the
catalogue.

Possible categories, only if confirmed by current catalogue data: - Rice
& Millets - Aval & Millet Flakes - Chekku Oils - Dairy - Snacks & Pantry

Requirements: - Use actual category labels and current routes. - Make
each category card a separate valid link. - Prevent overlapping hit
areas. - Keep text readable over images. - Make the entire card tappable
only when the HTML structure is valid. - Include a clear link to view
the full catalogue at `/products/`.

Do not copy all product listings onto the homepage. The homepage should
introduce and direct visitors to the catalogue.

### E. Store visit section

Make it easy to visit the physical shop.

Show only verified details: - Eshwar Home Products - 119/1, Paddy Field
Road, Chinnaiyan Colony, Perambur, Chennai, Tamil Nadu 600011 - +91
99412 09953 - Monday--Saturday: 9:00 AM--9:00 PM - Sunday: Closed

Provide a clear **Get Directions** action.

If an embedded map already exists, ensure it does not dominate mobile
performance. A static map preview with a link may be better than a heavy
embed.

### F. Genuine trust and social proof

-   Retain the verified 4.9 Google rating only if the existing
    source/link is accurate.
-   Do not invent review counts.
-   Do not create fake testimonial cards or fabricated customer
    names/photos.
-   If there is no verified review content, use factual business details
    instead.

### G. Footer

Keep the existing legal and contact links working. Preserve the current
privacy, cookies, and license/legal pages. Do not remove required links
or alter their meaning. Ensure phone, email, maps, and navigation links
work.

------------------------------------------------------------------------

## 5. Visual design direction

### Brand feel

-   Premium but approachable.
-   Traditional, natural, and dependable.
-   Warm, earthy, and product-led.
-   Clean and modern without looking like a generic SaaS landing page.

### Colour direction

Use the established brown-led Eshwar identity. The following colours are
starting points, not permission to replace existing approved tokens
without inspection:

-   Dark brown: `#3B1F0A`
-   Espresso: `#2A1A10`
-   Warm cream: `#F6F1E7`
-   Soft off-white: `#FAF8F5`
-   Natural muted green may be used sparingly as a supporting accent.
-   Gold may be used sparingly for small highlights.

Rules: - Maintain strong text contrast. - Do not use white text on white
backgrounds. - Avoid excessive pure white sections if they conflict with
the established brand. - Avoid deep blue, purple gradients, rainbow
gradients, neon effects, and glossy glassmorphism. - Avoid excessive
shadows, blur, floating orbs, sparkles, and decorative background
effects. - Use a consistent spacing and typography system. - Do not use
emoji as interface icons. - Avoid unnecessary pill-shaped buttons. Use
clear, purposeful button shapes.

### Typography

-   Use existing self-hosted fonts where available.
-   Do not introduce a new third-party font dependency without a clear
    need.
-   Use a readable type scale and comfortable line height.
-   Ensure headings wrap cleanly on narrow screens.
-   Avoid excessively large hero text that pushes the primary CTA below
    the fold.

### Imagery

-   Use the actual logo and actual repository product/store images.
-   Preserve image subject and proportions.
-   Use suitable `object-fit` and `object-position`.
-   Avoid stretching, low-resolution enlargement, and arbitrary crops.
-   Add meaningful alt text for informative images.
-   Use empty alt text for purely decorative images.
-   Optimise images for mobile and avoid loading large images
    unnecessarily.

------------------------------------------------------------------------

## 6. Mobile-first requirements

Mobile UX is the lowest audit dimension (38/100), so treat mobile as the
primary design target.

Test these viewport widths: - 320px - 360px - 375px - 390px - 430px

At minimum verify: - No horizontal page overflow. - No overlapping text,
images, buttons, cards, or navigation. - The primary CTA is visible
early in the page. - All tap targets are comfortably usable; aim for at
least 44×44 CSS pixels where practical. - Category links do not
overlap. - Text is not clipped or truncated unexpectedly. - Menu opens,
closes, and can be used with keyboard. - Focus indicators are visible. -
Sticky elements, if any, do not cover content. - Images do not cause
layout shifts. - Long product/category names wrap gracefully. - The page
remains usable with browser zoom and larger text settings.

Do not solve mobile problems by hiding important content or disabling
functionality.

------------------------------------------------------------------------

## 7. Accessibility requirements

Target WCAG 2.2 AA where applicable.

-   Normal text contrast: at least 4.5:1.
-   Large text contrast: at least 3:1.
-   Non-text controls and meaningful UI graphics: at least 3:1 where
    required.
-   All interactive elements must be keyboard accessible.
-   Use semantic landmarks and heading order.
-   Use real buttons for actions and anchors for navigation.
-   Do not nest interactive controls.
-   Provide accessible names for icon-only controls.
-   Ensure focus is visible.
-   Do not rely on colour alone to communicate state.
-   Respect `prefers-reduced-motion`.
-   Ensure menus and dialogs, if present, manage focus correctly.
-   Provide useful alt text without keyword stuffing.

Do not claim WCAG compliance unless the relevant checks have actually
been performed.

------------------------------------------------------------------------

## 8. Performance requirements

Keep the site fast, especially on low-end mobile devices and slower
networks.

-   Preserve Astro's static rendering approach where the current
    architecture supports it.
-   Avoid turning static content into unnecessary client-side React
    components.
-   Avoid adding large libraries for small UI effects.
-   Avoid autoplay video and heavy animations.
-   Avoid blur filters, complex shadows, and excessive motion.
-   Use responsive image sizes and modern formats where the current
    build supports them.
-   Lazy-load below-the-fold images where appropriate.
-   Do not lazy-load the primary above-the-fold hero image if that would
    delay the main content; use suitable priority loading.
-   Reserve image dimensions/aspect ratios to reduce layout shift.
-   Avoid unnecessary network requests.
-   Do not add paid services or paid dependencies.

------------------------------------------------------------------------

## 9. SEO and existing functionality --- preserve carefully

Inspect and preserve existing: - Page title and meta description. -
Canonical URL. - Open Graph and social metadata. - Structured data /
JSON-LD. - Sitemap and robots configuration. - Internal links and
routes. - Cookie consent behaviour. - Analytics consent rules. - Contact
and WhatsApp links. - Existing accessibility and performance
improvements.

Do not: - Add fabricated ratings, review counts, testimonials, awards,
or certifications. - Add misleading product availability or delivery
promises. - Add checkout or e-commerce functionality. - Expose API keys,
Firebase secrets, or other credentials. - weaken Firestore security
rules. - Change Firebase Auth behaviour. - Change service-worker
behaviour without a demonstrated requirement. - Modify unrelated product
catalogue or admin features. - Remove existing legal pages. - Change
route names without a clear reason and redirect plan.

------------------------------------------------------------------------

## 10. Required implementation workflow

Follow these steps in order.

### Step 1 --- Inspect before editing

Inspect: - Homepage route source. - Shared layout and header/footer
components. - Homepage styles and design tokens. - Logo and image
assets. - Existing links and CTA destinations. - Existing tests and
scripts. - `package.json` and build configuration. - Existing SEO and
structured data.

Identify the exact files that need changes. Do not edit unrelated files.

### Step 2 --- Report the current implementation

Before editing, provide a short report: - Existing homepage structure. -
Existing hero and CTA behaviour. - Exact locations of the two contrast
problems, if still present in code. - Exact mobile elements that can
overlap. - Relevant components/styles to change. - Any audit finding
that cannot be verified from source.

Do not assume the audit findings still exist; verify them against
current code.

### Step 3 --- Propose the implementation

Provide a concise plan with: - Files to change. - What will change in
each file. - How each of the five audit findings will be addressed. -
How existing functionality and SEO will be preserved.

Do not begin broad refactoring.

### Step 4 --- Implement homepage improvements

Implement the approved plan in the existing stack. - Homepage only. -
Keep existing project conventions. - Prefer minimal, maintainable
changes. - Reuse existing components and tokens. - Do not create a
second homepage route or theme preview. - Do not create a separate
temporary live website.

### Step 5 --- Validate

Run the existing project checks where available, such as: - Type
checking / Astro check. - Linting. - Unit tests. - Build. - Existing
smoke tests.

Also perform manual or automated responsive checks at the viewport
widths listed above.

Check: - CTA destinations. - Navigation. - Category card links. -
Contact links. - Maps link. - Contrast. - Keyboard interaction. -
Horizontal overflow. - Console/runtime errors.

Do not claim a check passed unless it was actually run and passed.

### Step 6 --- Summarise the result

Provide: 1. Files changed. 2. UX audit findings fixed. 3. Any findings
not fully resolved and why. 4. Commands/tests run and their actual
results. 5. Mobile viewport checks performed. 6. Any remaining risks. 7.
Confirmation that no production deployment, merge, or publish action was
taken.

------------------------------------------------------------------------

## 11. Acceptance criteria

The work is ready for review only when:

-   [ ] Scope is limited to the homepage `/`.
-   [ ] The primary CTA says **Explore Products** and links to
    `/products/`.
-   [ ] The secondary CTA says **Get Directions** and opens the correct
    store listing.
-   [ ] Hero text has sufficient contrast over its background.
-   [ ] The two category labels are readable and no longer have a 1.0:1
    contrast ratio.
-   [ ] Mobile hero controls do not overlap.
-   [ ] Category cards do not overlap and have independent tap areas.
-   [ ] The mobile page has no horizontal overflow at 320--430px.
-   [ ] Navigation works with touch and keyboard.
-   [ ] No fake reviews, review counts, claims, or certifications were
    added.
-   [ ] Real logo and real repository imagery are used.
-   [ ] Existing routes, catalogue, contact details, legal pages, SEO,
    and consent behaviour are preserved.
-   [ ] Existing project checks and build pass, or failures are clearly
    documented.
-   [ ] No production deployment, merge, or publish action was taken.

------------------------------------------------------------------------

## 12. Final instruction

Prioritise **clarity, accessibility, mobile usability, and a strong next
action** over visual decoration.

The homepage should make it immediately obvious that Eshwar Home
Products is a physical store offering traditional pantry products, and
that visitors can either:

1.  **Explore Products** in the catalogue, or
2.  **Get Directions** to visit the store.

Keep the design premium, warm, brown-led, trustworthy, lightweight, and
easy to use.

Do not change the Products page as part of this task.
