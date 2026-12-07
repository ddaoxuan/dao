import Image from "next/image";

import { photoCredit, posts, person, PATH, sections, SITE_URL } from "./_data";
import commerceDesktop from "./_images/commerce-desktop.jpg";
import commercePhone from "./_images/commerce-phone.jpg";
import landDesktop from "./_images/land-desktop.jpg";
import placesDesktop from "./_images/places-desktop.jpg";
import portrait from "./_images/portrait.jpg";
import setupStandIn from "./_images/setup-standin.jpg";
import { SectionIndex } from "./_section-index";

// The stream is 912px wide at 1440 and full width under 64rem.
const STREAM = "(min-width: 64rem) 60vw, 100vw";

const jsonLd = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: person.name,
	jobTitle: person.role,
	worksFor: { "@type": "Organization", name: person.employer },
	address: { "@type": "PostalAddress", addressLocality: person.city, addressCountry: "GB" },
	url: `${SITE_URL}${PATH}`,
	image: `${SITE_URL}${portrait.src}`,
	sameAs: ["https://github.com/ddaoxuan"],
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
});

function Out({ href, children }: { href: string; children: React.ReactNode }) {
	return (
		<a href={href} target="_blank" rel="noopener noreferrer">
			{children}
		</a>
	);
}

/** Swaps the user's own files into data-slot frames without touching the layout. */
const slotScript = `window.hallmarkSlots = (m) => { for (const [k, v] of Object.entries(m)) { const s = document.querySelector('[data-slot="' + k + '"]'); if (!s) continue; const im = new Image(); im.src = typeof v === 'string' ? v : v.src; im.alt = (typeof v === 'object' && v.alt) || s.dataset.alt || ''; s.querySelectorAll(':scope > img').forEach((o) => o.remove()); s.prepend(im); } };`;

export default function SplitPage() {
	return (
		<div className="sp-shell">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
			/>
			<a className="sp-skip" href="#stream">
				Skip to the work
			</a>

			<header className="sp-id">
				<div className="sp-id__portrait sp-rise" style={{ "--i": 0 } as React.CSSProperties}>
					<Image
						src={portrait}
						alt="Dawid Daoxuan"
						priority
						sizes="(min-width: 64rem) 320px, 88px"
					/>
				</div>
				<div className="sp-id__text">
					<h1>{person.name}</h1>
					<p className="sp-id__line">{person.line}</p>
					<ul className="sp-id__links" aria-label="Elsewhere">
						{person.links.map((link) => (
							<li key={link.label}>
								<Out href={link.href}>{link.label}</Out>
							</li>
						))}
						<li>
							<span className="fill" data-fill="email">
								Email to come
							</span>
						</li>
					</ul>
				</div>
				<SectionIndex items={sections} />
			</header>

			<main className="sp-stream" id="stream">
				<section id="open-source" className="sp-section" aria-labelledby="open-source-h">
					<div className="sp-head">
						<h2 id="open-source-h">Open source</h2>
						<p className="sp-head__meta">
							<Out href="https://github.com/Blazity/enterprise-commerce">Blazity/enterprise-commerce</Out>
						</p>
					</div>
					<figure className="sp-media">
						<div
							className="sp-frame sp-frame--wide sp-rise"
							style={{ "--i": 1 } as React.CSSProperties}
							data-slot="commerce"
							data-kind="product"
							data-alt="enterprise-commerce demo, home page at 1440 wide"
						>
							<Image
								src={commerceDesktop}
								alt="The enterprise-commerce demo store: a kayak hero, category menu and search"
								priority
								sizes={STREAM}
							/>
						</div>
						<figcaption className="sp-caption">
							<div>
								<h3>Enterprise Commerce</h3>
								<p>A Next.js storefront with Shopify and Algolia, built in the open at Blazity.</p>
							</div>
							<ul className="sp-caption__links">
								<li>
									<Out href="https://next-enterprise-commerce.vercel.app">Live demo</Out>
								</li>
								<li>
									<Out href="https://github.com/Blazity/enterprise-commerce">Repository</Out>
								</li>
							</ul>
						</figcaption>
					</figure>
					<div className="sp-pair">
						<div
							className="sp-frame sp-frame--phone"
							data-slot="commerce-phone"
							data-kind="product"
							data-alt="enterprise-commerce demo on a phone"
						>
							<Image
								src={commercePhone}
								alt="The same storefront at phone width"
								sizes="(min-width: 64rem) 260px, 40vw"
							/>
						</div>
						<dl className="sp-figures">
							<div>
								<dt>Stars on GitHub</dt>
								<dd className="figure">708</dd>
							</div>
							<div>
								<dt>My commits</dt>
								<dd className="figure">103</dd>
							</div>
							<div>
								<dt>Rank among contributors</dt>
								<dd className="figure">2nd</dd>
							</div>
						</dl>
					</div>
				</section>

				<section id="projects" className="sp-section" aria-labelledby="projects-h">
					<div className="sp-head">
						<h2 id="projects-h">Projects</h2>
						<p className="sp-head__meta">Two small tools, both live</p>
					</div>
					<figure className="sp-media">
						<div
							className="sp-frame sp-frame--land"
							data-slot="land"
							data-kind="product"
							data-alt="land-visualizer with a garden laid out on a plot"
						>
							<Image
								src={landDesktop}
								alt="land-visualizer: a 100 by 70 metre plot with a house, terrace, greenhouse, vegetable patch, pond and orchard placed on it"
								sizes={STREAM}
							/>
						</div>
						<figcaption className="sp-caption">
							<div>
								<h3>land-visualizer</h3>
								<p>Plan a garden over a bird&rsquo;s-eye view of your land, to scale.</p>
							</div>
							<ul className="sp-caption__links">
								<li>
									<Out href="https://land-visualizer.vercel.app">Live site</Out>
								</li>
								<li>
									<Out href="https://github.com/ddaoxuan/land-visualizer">Repository</Out>
								</li>
							</ul>
						</figcaption>
					</figure>
					<figure className="sp-media sp-media--split">
						<div
							className="sp-frame sp-frame--globe"
							data-slot="places"
							data-kind="product"
							data-alt="places-visited globe turned to Europe"
						>
							<Image
								src={placesDesktop}
								alt="places-visited: a 3D globe turned to Europe with pins on the United Kingdom, Poland, Spain and Greece"
								sizes="(min-width: 64rem) 40vw, 100vw"
							/>
						</div>
						<figcaption className="sp-caption">
							<div>
								<h3>places-visited</h3>
								<p>A globe of the places we&rsquo;ve visited together, with a count for each country.</p>
							</div>
							<ul className="sp-caption__links">
								<li>
									<Out href="https://places-visited-olive.vercel.app">Live site</Out>
								</li>
								<li>
									<Out href="https://github.com/ddaoxuan/places-visited">Repository</Out>
								</li>
							</ul>
						</figcaption>
					</figure>
				</section>

				<section id="work" className="sp-section" aria-labelledby="work-h">
					<div className="sp-head">
						<h2 id="work-h">Work</h2>
						<p className="sp-head__meta">Roles to come</p>
					</div>
					<ol className="sp-rows sp-rows--quiet">
						{[1, 2].map((n) => (
							<li key={n} className="sp-row">
								<span className="sp-row__when">Years</span>
								<span className="sp-row__title">Role</span>
								<span className="sp-row__note">Company</span>
							</li>
						))}
					</ol>
				</section>

				<section id="writing" className="sp-section" aria-labelledby="writing-h">
					<div className="sp-head">
						<h2 id="writing-h">Writing</h2>
						<p className="sp-head__meta">Sample posts, not yet published</p>
					</div>
					<ol className="sp-rows">
						{posts.map((post) => (
							<li key={post.title} className="sp-row">
								<time className="sp-row__when figure" dateTime={post.date}>
									{dateFormat.format(new Date(post.date))}
								</time>
								<h3 className="sp-row__title">{post.title}</h3>
								<p className="sp-row__note">{post.summary}</p>
							</li>
						))}
					</ol>
				</section>

				<section id="setup" className="sp-section" aria-labelledby="setup-h">
					<div className="sp-head">
						<h2 id="setup-h">Setup</h2>
						<p className="sp-head__meta">Desk photo and tools to come</p>
					</div>
					<figure className="sp-media">
						<div
							className="sp-frame sp-frame--band"
							data-slot="setup"
							data-alt="Dawid's desk: the machine, keyboard and screen he works at"
						>
							<Image src={setupStandIn} alt="" sizes={STREAM} />
						</div>
					</figure>
				</section>

				<section id="about" className="sp-section" aria-labelledby="about-h">
					<div className="sp-head">
						<h2 id="about-h">About</h2>
					</div>
					<p className="sp-statement">
						At Vercel I work alongside customer teams as a Forward Deployed Engineer. Outside of that
						I build small tools for my own life, like the two above.
					</p>
				</section>

				<footer className="sp-foot">
					<p>
						{person.name}, {person.city}
					</p>
					<ul>
						{person.links.map((link) => (
							<li key={link.label}>
								<Out href={link.href}>{link.label}</Out>
							</li>
						))}
					</ul>
					<p data-credits="">
						Photograph: <Out href={photoCredit.href}>{photoCredit.label}</Out> ({photoCredit.licence},
						Wikimedia Commons)
					</p>
				</footer>
			</main>
			<script dangerouslySetInnerHTML={{ __html: slotScript }} />
		</div>
	);
}
