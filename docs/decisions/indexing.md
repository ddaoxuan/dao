# Indexing of the site

The site is served from the domain root and is open to search. One constant decides most of it: `INDEXED` in `app/_lib/site.ts`, which is `true`:

- every page carries `<meta name="robots" content="index, follow, …">` with large image previews, from the root layout's `SITE_METADATA` (`_lib/metadata.ts`);
- `app/sitemap.ts` lists every page, from `sitemapEntries()` in `_lib/sitemap.ts`. It never lists the Markdown twins;
- the Markdown twins, `llms.txt` and `llms-full.txt` send no `X-Robots-Tag`.

Setting it to `false` turns the pages to `noindex, nofollow`, sends the same as `X-Robots-Tag` on the twins and the llms files, and empties the sitemap.

`robots.txt` (`app/robots.ts`) allows everything and names `https://www.daoxuan.dev/sitemap.xml`. A twin's `Link: <page>; rel="canonical"` header folds it into its page. A path with no page answers 404, which keeps it out of search on its own.

Responses carry no `Vary: Accept`, and `next.config` sets none. Next.js 16.5.3 sets `Vary` itself on pages and drops a value from `next.config`. Route handlers, such as the Markdown twins and `llms.txt`, keep the value. Both were measured under `next start`. Vercel was last checked on Next.js 15, on a preview deployment, and it dropped the value too. Nothing on Vercel has been re-checked on Next.js 16. We rely on Vercel's CDN applying the `Accept: text/markdown` rewrite before its cache, which keeps HTML and Markdown apart. No check of that is recorded. A shared cache in front of Vercel could still mix HTML and Markdown.

History: the site was built under `/prototypes/showcase`, kept out of search there, and then moved to the root and indexed.

## Considered

- We rejected letting the old showcase URLs answer 404, because links shared while the site lived there should keep working. `next.config.ts` redirects each one permanently to the same path at the root.
- We rejected `Disallow` in `robots.txt` as a way to keep a page out of search because it hides the noindex from crawlers.
- We rejected serving a full sitemap while the pages are noindex. Even unlinked, a sitemap listing pages that ask not to be indexed sends crawlers mixed signals.
- We rejected per-bot rules for AI crawlers (GPTBot, ClaudeBot, PerplexityBot and others). The `*` rule already allows them, and the site wants to be read.
- We rejected listing the Markdown twins in the sitemap because they would be duplicate URLs. `llms.txt` and the `Link` headers point agents at them instead.
