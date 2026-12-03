# Daily Gemini SEO Blog Publishing Guide

To publish a new SEO blog article every day (manually or via Gemini automation):

1. **Create the HTML file** in `blog/<your-seo-slug>.html` using any existing file in `blog/` as a template (keep `<title>`, `<meta name="description">`, `Article` JSON-LD schema, and internal links to `../index.html#catalog` + WhatsApp `+86 187 0262 0038` / `info@marblecost.com`).
2. **Add 1 entry to the top of `data/blog.json`** with `slug`, `title`, `category`, `date`, `read_time`, `cover`, `excerpt`, and `url`.
3. **Add the new `<url>` entry to `sitemap.xml`**, then `git add . && git commit -m "blog: add <slug>" && git push` — Cloudflare Pages will auto-deploy in ~5 seconds!
