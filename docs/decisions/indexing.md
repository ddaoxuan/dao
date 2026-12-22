# Indexing of the site

The site is served from the domain root and is open to search. One constant decides most of it: `INDEXED` in `app/_lib/site.ts`, which is `true`:

- every page carries `<meta name="robots" content="index, follow, …">` with large image previews, from the root layout's `SITE_METADATA` (`_lib/metadata.ts`);
- `app/sitemap.ts` lists every page, from `sitemapEntries()` in `_lib/sitemap.ts`. It never lists the Markdown twins;
- the Markdown twins, `llms.txt` and `llms-full.txt` send no `X-Robots-Tag`.

Setting it to `false` turns the pages to `noindex, nofollow`, sends the same as `X-Robots-Tag` on the twins and the llms files, and empties the sitemap.

`robots.txt` (`app/robots.ts`) allows everything and names `https://www.daoxuan.dev/sitemap.xml`. A twin's `Link: <page>; rel="canonical"` header folds it into its page. A path with no page answers 404, which keeps it out of search on its own. The 404 page sets its own `robots: { index: false }` in `app/not-found.tsx`, because the layout's `index, follow` would otherwise sit beside the `noindex` Next.js adds to a 404.

The Markdown twins send `Vary: Accept` from their route handler (`app/md/[[...slug]]/route.ts`), on 200s and 404s alike. Agent-readiness checks such as Is Agentic require it on the negotiated home page, and it tells a shared cache that the URL also answers with HTML. HTML pages carry no `Vary: Accept`: Next.js 16.5.3 sets `Vary` itself on pages and drops a value from `next.config`, while a route handler's own value is kept and appended to Next's. Both were measured under `next start`. On Vercel, the CDN applies the `Accept: text/markdown` rewrite before its cache, so HTML and Markdown sit under different paths and stay apart.

History: the site was built under `/prototypes/showcase`, kept out of search there, and then moved to the root and indexed.

## Considered

- We rejected letting the old prototype URLs answer 404, because links shared while the site lived there should keep working. `next.config.ts` redirects each one permanently to the same path at the root.
- We rejected `Disallow` in `robots.txt` as a way to keep a page out of search because it hides the noindex from crawlers.
- We rejected serving a full sitemap while the pages are noindex. Even unlinked, a sitemap listing pages that ask not to be indexed sends crawlers mixed signals.
- We rejected per-bot rules for AI crawlers (GPTBot, ClaudeBot, PerplexityBot and others). The `*` rule already allows them, and the site wants to be read.
- We rejected listing the Markdown twins in the sitemap because they would be duplicate URLs. `llms.txt` and the `Link` headers point agents at them instead.
- We rejected adding `Vary: Accept` to the HTML pages through `proxy.ts`. It would run on every page request only to set one header, and the checks read it only from the Markdown response.
