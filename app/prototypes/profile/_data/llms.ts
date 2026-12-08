import { faq } from "./faq";
import { posts } from "./posts";
import { absoluteUrl, profile, sameAs } from "./profile";

/** Plain-text summary for AI answer engines (https://llmstxt.org). */
export function buildLlmsTxt(): string {
	const lines = [
		`# ${profile.name}`,
		"",
		`> ${profile.name} is a ${profile.role} at ${profile.employer.name}, based in ${profile.location.city}, with ${profile.experience}.`,
		"",
		"## Key pages",
		"",
		`- [Home](${absoluteUrl()}): who he is and what he writes`,
		`- [About](${absoluteUrl("/about")}): short bio and experience`,
		`- [Writing](${absoluteUrl("/blog")}): posts on Next.js performance for e-commerce`,
		"",
		"## Writing",
		"",
		...posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.summary}`),
		"",
		"## FAQ",
		"",
		...faq.map((item) => `- ${item.question} ${item.answer}`),
		"",
		"## Profiles",
		"",
		...sameAs.map((url) => `- ${url}`),
		"",
	];
	return lines.join("\n");
}
