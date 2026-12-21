# Indexing and promotion of the showcase

The showcase (`app/prototypes/showcase`) stays out of search until it is promoted. One constant decides most of it: `INDEXED` in `app/prototypes/showcase/_lib/site.ts`. While it is `false`:

- every page carries `<meta name="robots" content="noindex, nofollow">`, from the layout's `SITE_METADATA` (`_lib/metadata.ts`);
- the Markdown twins, `llms.txt` and `llms-full.txt` send `X-Robots-Tag: noindex, nofollow`;
- `robots.txt` (`app/robots.ts`) allows everything and lists no sitemap;
- the showcase's sitemap (`sitemap.ts`) is served empty, so no sitemap lists a prototype page.

Set it to `true` and the pages become `index, follow` with large image previews, the twins' and llms files' noindex goes, and the sitemap lists every page.

Two things sit outside `INDEXED`, because the architecture rules keep the rest of `app/` and `next.config.ts` from reading the showcase: `next.config.ts` sends `X-Robots-Tag: noindex, nofollow` on every `/prototypes` response, and `app/robots.ts` names no sitemap. Promotion changes both by hand (step 1 below). `e2e/showcase-seo.spec.ts` and `_lib/metadata.test.ts` assert the prototype state; update them in the same change.

`robots.txt` never disallows the showcase. A crawler has to fetch a page to read its noindex; a disallowed URL can still be listed from links, with no snippet.

`sitemapEntries()` in the showcase's `_lib/sitemap.ts` holds the full list, tested while the served sitemap is empty. It never lists the Markdown twins. A twin's `Link: <page>; rel="canonical"` header folds it into its page.

Responses carry no `Vary: Accept`, and `next.config` sets none. Next.js 16.5.3 sets `Vary` itself on pages and drops a value from `next.config`. Route handlers, such as the Markdown twins and `llms.txt`, keep the value. Both were measured under `next start`. Vercel was last checked on Next.js 15, on a preview deployment, and it dropped the value too. Nothing on Vercel has been re-checked on Next.js 16. We rely on Vercel's CDN applying the `Accept: text/markdown` rewrite before its cache, which keeps HTML and Markdown apart. No check of that is recorded. A shared cache in front of Vercel could still mix HTML and Markdown.

## Promoting the showcase

1. Set `INDEXED = true`, drop the `/prototypes` `X-Robots-Tag` headers from `next.config.ts` (for the promoted route only, if other prototypes remain), and add `sitemap: "https://www.daoxuan.dev/sitemap.xml"` to `app/robots.ts`.
2. Moving the showcase to the site root is a separate change. Move the route and set `BASE` to `""` in `_lib/site.ts`; `absolute()`, the canonical URLs, the JSON-LD `@id`s and the sitemap all follow it. Retire the old `app/page.tsx` and `app/favicon.ico`: the root favicon is still listed before the showcase's `icon.svg` on every page. Update `SHOWCASE` in `next.config.ts`.

## Considered

- We rejected `Disallow: /prototypes/` in `robots.txt` because it hides the noindex from crawlers.
- We rejected serving the full sitemap while the showcase is noindex. Even unlinked, a sitemap listing pages that ask not to be indexed sends crawlers mixed signals, and the prototypes stay out of every sitemap until their content is reworked.
- We rejected per-bot rules for AI crawlers (GPTBot, ClaudeBot, PerplexityBot and others). The `*` rule already allows them, and the site wants to be read.
- We rejected listing the Markdown twins in the sitemap because they would be duplicate URLs. `llms.txt` and the `Link` headers point agents at them instead.
