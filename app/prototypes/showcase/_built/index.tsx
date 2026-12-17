import type { CSSProperties } from "react";

import { FEATURED, SIDE_PROJECTS } from "../_data/projects";
import type { View } from "../_lib/site";
import { Cards } from "./cards";
import { Listing } from "./listing";
import { Extras, Kind, Name, Screens } from "./parts";
import type { BuiltVariant } from "./variants";

/** Layout 2: no cards. The screens hang straight on the dark band at different sizes, with captions beside them. */
function Wall({ view }: { view: View }) {
	return (
		<div className="wall">
			{FEATURED.map((project) => (
				<article key={project.slug} className="wall__lead featured">
					<div className="wall__screens">
						<Screens project={project} sizes="(max-width: 60rem) 92vw, 900px" />
					</div>
					<div className="wall__text">
						<Kind project={project} />
						<Name project={project} view={view} />
						<p className="built-line">{project.summary}</p>
						<Extras project={project} />
					</div>
				</article>
			))}
			<ul className="wall__side">
				{SIDE_PROJECTS.map((project) => (
					<li key={project.slug} className="wall__tile side__tile">
						<Screens project={project} sizes="(max-width: 40rem) 92vw, 560px" phone={false} />
						<Kind project={project} />
						<Name project={project} view={view} />
						<p className="built-line">{project.summary}</p>
					</li>
				))}
			</ul>
		</div>
	);
}

/** Width of each name in em, set in Geist 700 at -0.05em, so a name can be sized to fill its column exactly. */
const NAME_EMS: Record<string, number> = {
	"enterprise-commerce": 9.76,
	listedai: 3.74,
	smakiazjisiemianowice: 4.72,
	"land-visualizer": 6.72,
	"places-visited": 6.43,
};

/** Layout 3: each name fills the full width of its column, with its screen under it. */
function Poster({ view }: { view: View }) {
	const fit = (slug: string, title: string) => ({ "--ems": NAME_EMS[slug] ?? title.length * 0.56 }) as CSSProperties;
	return (
		<div className="poster">
			{FEATURED.map((project) => (
				<article key={project.slug} className="poster__lead featured" style={fit(project.slug, project.title)}>
					<Name project={project} view={view} />
					<div className="poster__body">
						<div className="poster__screens">
							<Screens project={project} sizes="(max-width: 60rem) 92vw, 980px" />
						</div>
						<div className="poster__text">
							<Kind project={project} />
							<p className="built-line">{project.summary}</p>
							<Extras project={project} />
						</div>
					</div>
				</article>
			))}
			<ul className="poster__side">
				{SIDE_PROJECTS.map((project) => (
					<li key={project.slug} className="poster__tile side__tile" style={fit(project.slug, project.title)}>
						<Name project={project} view={view} />
						<Screens project={project} sizes="(max-width: 40rem) 92vw, 440px" phone={false} />
						<p className="built-line">{project.summary}</p>
					</li>
				))}
			</ul>
		</div>
	);
}

export function Built({ variant, view }: { variant: BuiltVariant; view: View }) {
	switch (variant) {
		case "1":
			return (
				<Listing
					rows={[...FEATURED, ...SIDE_PROJECTS].map((project) => ({
						slug: project.slug,
						text: (
							<>
								<Kind project={project} />
								<Name project={project} view={view} />
								<p className="built-line">{project.summary}</p>
								{project.group === "side" ? null : <Extras project={project} />}
							</>
						),
						screens: <Screens project={project} sizes="(max-width: 60rem) 92vw, 760px" />,
					}))}
				/>
			);
		case "2":
			return <Wall view={view} />;
		case "3":
			return <Poster view={view} />;
		default:
			return <Cards view={view} />;
	}
}
