# Blog Studio — Cloudflare Pages + D1

The portfolio remains a static site. Cloudflare Pages Functions provide the small server-side API and SEO-rendered blog pages; D1 stores drafts and published posts. No paid server or framework build step is required.

## One-time Cloudflare setup

1. Keep the Pages project connected to the GitHub repository `Vivekkk-1/premium-mine`. Set the build command empty and the build output directory to `.` (project root). Functions in `functions/` are deployed automatically from a Git-connected Pages project.
2. In Cloudflare dashboard, create a D1 database, for example `vivek-portfolio-blog`.
3. Open that database's Console and run the SQL from `migrations/0001_blog.sql`.
4. In the Pages project, open **Settings → Functions → D1 database bindings**. Add a binding with variable name `BLOG_DB`, selecting the database you made.
5. In **Settings → Variables and Secrets**, add an encrypted secret named `BLOG_ADMIN_SECRET`. Generate a long random password locally; for example, in PowerShell run `$bytes = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); [Convert]::ToBase64String($bytes)`. Save it in a password manager. Do not commit it or send it in chat.
6. Redeploy the Pages project after saving the binding and secret. Bindings and secrets apply to the next deployment.

## Using it

- Admin/editor: `https://www.vivekdube.in/admin/`
- Public blog: `https://www.vivekdube.in/blog/`
- Sitemap: `https://www.vivekdube.in/sitemap.xml`
- `robots.txt` includes the sitemap and disallows crawling the admin/API paths.

The editor supports drafts, publish/update, delete, title, custom URL slug, summary, tags, and Markdown content. Public articles are server-rendered with canonical URLs, descriptions, Open Graph tags, and BlogPosting structured data. After the first deployment, submit `https://www.vivekdube.in/sitemap.xml` in Google Search Console. Search engines decide when and where pages rank; publishing alone cannot guarantee rankings. Prioritize original articles with first-hand analysis, clear answers, useful visuals/data, and links to relevant portfolio projects.

## Free tier notes

Cloudflare's published free limits currently include 5 million D1 rows read/day, 100,000 rows written/day and 5 GB storage. Pages Functions use Workers quotas; Workers Free lists 100,000 requests/day. Pages Free lists 500 deploys/month. Quotas and product terms can change; check Cloudflare's current plan pages before relying on limits. This is ample for a small personal blog, but requests beyond daily quotas can fail until reset.

References: [Pages Functions](https://developers.cloudflare.com/pages/functions/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Pages](https://developers.cloudflare.com/pages/).
