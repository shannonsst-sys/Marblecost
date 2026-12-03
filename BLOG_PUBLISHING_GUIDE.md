# Marble Cost — Gemini Daily SEO Blog & Weekly Trend Automation Rulebook

> **Goal**: Publish **2 high-intent, Google-SEO-optimized English articles per day** (14/week) + **1 weekly global stone industry trend research update**, each with a custom Architectural Digest-style cover image via `apinebula.ai`, automatically updating `data/blog.json`, `sitemap.xml`, and deploying live via `git push origin main` → Cloudflare.

---

## 1. Publishing Cadence & Content Mix (2 Articles / Day)

| Slot | Focus | Target Audience | Example Titles |
| :--- | :--- | :--- | :--- |
| **Article A (Morning)** | **Cost Guide / Stone Comparison / Specific SKU Deep-Dive** | Importers, Fabricators, Kitchen & Villa Buyers | *Calacatta Gold vs. Taj Mahal Quartzite: 2026 FOB Cost & Durability Guide* |
| **Article B (Afternoon)** | **Design Application / CNC Fabrication / Export & Trend Guide** | Architects, Interior Designers, Hotel Contractors | *How to Specify Bookmatched Backlit Onyx Bars for Five-Star Hotels* |
| **Weekly (Every Monday)** | **Global Stone & Interior Trend Research** | All B2B & Design Buyers | Search web for latest US/EU/UK/AU/Middle East countertop, marble, quartzite, limestone & hospitality trends → save 14 fresh topics into `data/weekly_trends.json` |

---

## 2. Mandatory Google SEO & Quality Rules (Every Article)

1. **Word Count & Depth**: **900–1,400 words** of genuine, practical stone-industry expertise (never generic AI fluff).
2. **Pricing Consistency**: Always reference Marble Cost's **FOB Xiamen ★–★★★★★ price tiers** (`$22–$48/m²` up to `$450+/m²`) and explicitly note that exact pricing depends on the specific slab face, block grade, thickness (`18mm / 20mm / 30mm`), finish (`Polished / Honed / Leathered`), CNC fabrication, and volume.
3. **Internal Linking (Crucial for SEO)**:
   - Every article MUST link to **2–4 exact stone pages** from `data/products.json` using `../stone.html?slug=<slug>` (never invent fake slugs!).
   - Include links to `../collection.html`, `../projects.html`, and `../contact.html`.
4. **Conversion CTA Box**: Every article ends with a clean CTA box pointing to:
   - Quote Form: `../contact.html` (Formspree `mgayweko`)
   - WhatsApp: `https://wa.me/8618702620038`
   - Email: `info@marblecost.com`
   - Location: `Shuitou Town, Quanzhou, Fujian, China` (FOB Xiamen / CIF Worldwide)
5. **Technical SEO Metadata**:
   - `<title>`: 50–62 characters, primary keyword near the front, ending with `| Marble Cost`.
   - `<meta name="description">`: 140–155 characters with clear value + CTA.
   - `<link rel="canonical" href="https://marblecost.com/blog/<slug>.html" />`
   - **JSON-LD Structured Data**: Include BOTH `Article` schema AND `FAQPage` schema (3–4 real buyer FAQs at the bottom of the article) to win Google Rich Snippets & AI Overviews.
6. **Strict Privacy & Brand Guardrails**:
   - **NEVER** mention StoneCat (石猫), any domestic Chinese factory/supplier names, or `data/sources_private.json`.
   - **NEVER** promote engineered/artificial quartz — emphasize **100% authentic natural stone**.
   - **NEVER** commit `.env`, `raw_stones/`, or `data/sources_private.json`.

---

## 3. Cover Image Generation Rule (via `apinebula.ai`)

- For every new article, generate **1 unique 16:9 Architectural Digest-style cover image** using the local `.env` (`NEWAPI_BASE_URL` + `NEWAPI_API_KEY`) with `gemini-2.5-flash-image` (fallback: `gemini-2.5-flash-image-preview`):
  - **Best practice**: Whenever the article features a specific stone from our 153-stone catalog, pass its real slab photo (`public/images/slabs/<slug>.jpg`) as the reference image so the architectural render matches the real stone 100%!
  - Save compressed JPEG (quality 86, ~150–240KB) to `public/images/blog/<article-slug>.jpg`.
  - Zero text, zero watermarks, zero borders.

---

## 4. Exact Publishing Workflow (4 Steps)

1. **Check Duplicates**: Read `data/blog.json` and `data/products.json` so you never repeat an existing slug or topic.
2. **Generate Image & HTML**:
   - Save cover image to `public/images/blog/<slug>.jpg`.
   - Create `blog/<slug>.html` matching the exact layout & CSS (`../styles.css`) of `blog/taj-mahal-quartzite-cost-guide.html`, including `Article` + `FAQPage` JSON-LD.
3. **Update Manifest & Sitemap**:
   - Prepend the new post object to the top of `data/blog.json` (with `category` strictly one of: `"Cost Guide"`, `"Design & Specs"`, `"Sourcing & Export"`).
   - Add `<url><loc>https://marblecost.com/blog/<slug>.html</loc><lastmod>YYYY-MM-DD</lastmod><priority>0.85</priority></url>` to `sitemap.xml`.
4. **Deploy Live**:
   - Run `git add blog/ data/blog.json public/images/blog/ sitemap.xml`
   - `git commit -m "blog: publish <slug>"`
   - `git push origin main` (Cloudflare auto-deploys in ~30 seconds).

---

## 5. Ready-to-Use Daily & Weekly Prompts for Gemini / `/schedule`

### A. Daily Prompt (Run twice a day, or once a day to publish 2 articles)
> Read `f:\Mable Cost\BLOG_PUBLISHING_GUIDE.md`, `f:\Mable Cost\data\blog.json`, `f:\Mable Cost\data\products.json`, and `f:\Mable Cost\data\weekly_trends.json` (if present). Publish **2 new, non-duplicate, high-intent English SEO blog articles** (1 Cost Guide/Comparison + 1 Design/Fabrication/Export Guide) following every rule in `BLOG_PUBLISHING_GUIDE.md`. For each article: generate a unique 16:9 Architectural Digest cover image via `apinebula.ai` (reading `.env`, referencing the real stone slab in `public/images/slabs/` when applicable, saved as compressed JPEG in `public/images/blog/`), write `blog/<slug>.html` with `Article` + `FAQPage` JSON-LD and internal links to `../stone.html?slug=...`, prepend to `data/blog.json`, update `sitemap.xml`, and `git commit` + `git push origin main`.

### B. Weekly Trend Research Prompt (Run every Monday morning)
> Search the web for the latest 2026 global natural stone, luxury marble, Brazilian quartzite, limestone, travertine, kitchen countertop, and 5-star hospitality design trends across the US, Europe, UK, Australia, and the Middle East. Cross-reference with our 153-stone catalog in `f:\Mable Cost\data\products.json` and save 14 fresh, high-search-intent SEO article topics (with target keywords, angle, and linked stone SKUs) into `f:\Mable Cost\data\weekly_trends.json`.
