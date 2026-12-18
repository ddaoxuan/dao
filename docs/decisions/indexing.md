# Indexing and promotion of the showcase

The showcase (`app/prototypes/showcase`) stays out of search until it is promoted. One constant decides it: `INDEXED` in `app/prototypes/showcase/_lib/site.ts`. While it is `false`:

- every page carries `<meta name="robots" content="noindex, nofollow">`, from the layout's `SITE_METADATA` (`_lib/metadata.ts`);
- the Markdown twins, `llms.txt` and `llms-full.txt` send `X-Robots-Tag: noindex`;
- `robots.txt` (`app/robots.ts`) allows everything and lists no sitemap.

Set it to `true` and the pages become `index, follow` with large image previews, the noindex headers go, and `robots.txt` names `/sitemap.xml`. `e2e/showcase-seo.spec.ts` and `_lib/metadata.test.ts` assert the prototype state; update them in the same change.

`robots.txt` never disallows the showcase. A crawler has to fetch a page to read its noindex; a disallowed URL can still be listed from links, with no snippet.

The sitemap (`sitemap.ts` in the showcase) is always served and lists every page, never the Markdown twins. A twin's `Link: <page>; rel="canonical"` header folds it into its page.

## Promoting the showcase
1. Set `INDEXED = true`.
2. Moving the showcase to the site root is a separate change. Move the route and set `BASE` to `""` in `_lib/site.ts`; `absolute()`, the canonical URLs, the JSON-LD `@id`s and the sitemap all follow it. Retire the old `app/page.tsx` and `app/favicon.ico`: the root favicon is still listed before the showcase's `icon.svg` on every page. Update `SHOWCASE` in `next.config.ts`.
3. Replace or remove the sample notes in `_data/dump.ts` first. The sitemap and `llms.txt` list them, and the note pages carry `BlogPosting` data.

## Considered
- We rejected `Disallow: /prototypes/` in `robots.txt` because it hides the noindex from crawlers.
- We rejected an empty sitemap while the showcase is noindex. Nothing points to the sitemap until promotion, and an always-full sitemap is one tested code path.
- We rejected per-bot rules for AI crawlers (GPTBot, ClaudeBot, PerplexityBot and others). The `*` rule already allows them, and the site wants to be read.
- We rejected listing the Markdown twins in the sitemap because they would be duplicate URLs. `llms.txt` and the `Link` headers point agents at them instead.
