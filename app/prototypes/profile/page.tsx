import type { Metadata } from "next";
import Link from "next/link";

import { EssayIndex, SayHello } from "./_components/blocks";
import { JsonLd } from "./_components/json-ld";
import { Container, Fill, path } from "./_components/ui";
import { areas } from "./_data/expertise";
import { formatDate, posts } from "./_data/posts";
import { profile, slots } from "./_data/profile";
import { pageMetadata, personSchema, websiteSchema } from "./_data/seo";

const description = `${profile.name} is a London-based ${profile.role} at ${profile.employer.name}, with ${profile.experience}. Writing on Next.js performance, commerce storefronts and the Vercel platform.`;

export const metadata: Metadata = pageMetadata({
	title: `${profile.name}: Next.js performance and commerce storefronts`,
	description,
	path: "",
});

export default function ProfileHomePage() {
	const [latest] = posts;

	return (
		<>
			<JsonLd data={websiteSchema()} />
			<JsonLd data={personSchema()} />

			<section aria-labelledby="intro-heading" className="hero">
				<Container className="hero__grid">
					<div>
						<h1 id="intro-heading">
							I make Next.js <br />
							storefronts fast
						</h1>
						<p className="lead">
							Writing from {profile.location.city} on Next.js performance and commerce.
						</p>
					</div>
					<div className="plate">
						<div className="plate__body">
							<p className="meta">
								<time dateTime={latest.date}>{formatDate(latest.date)}</time>
							</p>
							<h2>{latest.title}</h2>
							<p className="plate__summary">{latest.summary}</p>
							<Link href={path(`/blog/${latest.slug}`)} className="btn">
								Read the essay
							</Link>
						</div>
					</div>
				</Container>
			</section>

			<section aria-labelledby="writing-heading" className="section">
				<Container>
					<div className="head">
						<h2 id="writing-heading">Three essays on fast storefronts</h2>
					</div>
					<EssayIndex posts={posts} />
				</Container>
			</section>

			<section aria-label="In short" className="band-ink">
				<Container>
					<p className="statement">Storefronts on Next.js for 5+ years. Now at Vercel.</p>
				</Container>
			</section>

			<section aria-labelledby="work-heading" className="section section--l">
				<Container>
					<div className="head">
						<h2 id="work-heading">What I work on</h2>
					</div>
					<dl className="rows">
						{areas.map((area) => (
							<div key={area.id}>
								<dt>{area.name}</dt>
								<dd>{area.summary}</dd>
							</div>
						))}
						<div>
							<dt>Lately</dt>
							<dd>
								<Fill name="now">{slots.now}</Fill>
							</dd>
						</div>
					</dl>
				</Container>
			</section>

			<SayHello />
		</>
	);
}
