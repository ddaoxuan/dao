import { areas } from "./expertise";
import { faq } from "./faq";
import { posts } from "./posts";
import { absoluteUrl, profile, sameAs } from "./profile";

/** Plain-text summary for AI answer engines (https://llmstxt.org). */
export function buildLlmsTxt(): string {
	const lines = [
		`# ${profile.name}`,
		"",
		`> ${profile.name} is a London-based ${profile.role} at ${profile.employer.name} with ${profile.experience}. He specialises in Next.js performance, commerce storefronts and the Vercel platform.`,
		"",
		"## Expertise",
		"",
		...areas.map((area) => `- ${area.name}: ${area.summary}`),
		"",
		"## Key pages",
		"",
		`- [Home](${absoluteUrl()}): who he is and what he works on`,
		`- [About](${absoluteUrl("/about")}): experience, engineering principles and skills`,
		`- [Writing](${absoluteUrl("/blog")}): posts on Next.js commerce performance`,
		"",
		"## Writing",
		"",
		...posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.summary}`),
		"",
		"## FAQ",
		"",
		...faq
			.filter((item) => !item.answer.startsWith("TODO"))
			.map((item) => `- ${item.question} ${item.answer}`),
		"",
		"## Profiles",
		"",
		...sameAs.map((url) => `- ${url}`),
		"",
	];
	return lines.join("\n");
}
