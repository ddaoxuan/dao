import Image from "next/image";

import avatar from "../_images/avatar.jpg";
import { getDeploy } from "../_data/deploy";
import { type Contributions, getContributions, getRecentActivity } from "../_data/github";
import { profile, slots } from "../_data/profile";
import { getLondonWeather } from "../_data/weather";
import { LondonClock } from "./london-clock";
import { Fill } from "./ui";

const londonTime = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Europe/London",
	day: "numeric",
	month: "short",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
});

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** The contribution calendar as a grid of heat cells; older weeks drop away on narrow screens. */
function Heatmap({ data }: { data: Contributions }) {
	const weeks = data.weeks.slice(-53);
	return (
		<div
			className="heatmap"
			role="img"
			aria-label={`${data.total} contributions on GitHub in the last year`}
			style={{ "--weeks": weeks.length } as React.CSSProperties}
		>
			{weeks.map((week, w) => (
				<div
					key={w}
					className={
						weeks.length - 1 - w >= 26 ? "heatmap__week heatmap__week--older" : "heatmap__week"
					}
				>
					{week.map((day, d) =>
						day ? (
							<span key={d} className="heatmap__day" data-level={day.level} />
						) : (
							<span key={d} className="heatmap__day heatmap__day--none" />
						),
					)}
				</div>
			))}
		</div>
	);
}

/**
 * The hero: a console of real data. The identity card, London time and weather,
 * this site's own deploy, and the GitHub calendar with recent public activity. Any card whose source fails is left out; the grid closes up.
 */
export async function Console() {
	const [contributions, activity, weather] = await Promise.all([
		getContributions(),
		getRecentActivity(3),
		getLondonWeather(),
	]);
	const deploy = getDeploy();

	return (
		<section aria-labelledby="intro-heading" className="console">
			<div className="container console__grid">
				<article className="id">
					<Image
						src={avatar}
						alt={`${profile.name} on GitHub`}
						width={96}
						height={96}
						priority
						className="id__avatar"
					/>
					<div>
						<h1 id="intro-heading">{profile.name}</h1>
						<p className="lead">
							{profile.role} at {profile.employer.name}, based in {profile.location.city}.
							I&apos;ve spent 5+ years building e-commerce storefronts with Next.js.
						</p>
					</div>
					<ul className="id__links" id="contact" aria-label="Contact">
						{profile.links.map((link) => (
							<li key={link.label}>
								<a href={link.href} target="_blank" rel="noopener noreferrer">
									{link.label}
								</a>
							</li>
						))}
						<li>
							<Fill name="email">{slots.email}</Fill>
						</li>
					</ul>
				</article>

				{contributions ? (
					<article className="card card--github" aria-labelledby="github-heading">
						<h2 id="github-heading" className="card__label">
							GitHub
						</h2>
						<p className="github__total">
							<span className="figure github__figure">{contributions.total}</span>
							<span>contributions in the last year</span>
						</p>
						<Heatmap data={contributions} />
						{activity ? (
							<ul className="activity">
								{activity.map((a) => (
									<li key={a.id}>
										<span>
											{a.text}{" "}
											<a href={a.url} target="_blank" rel="noopener noreferrer">
												{a.repo}
											</a>
										</span>
										<time className="figure" dateTime={a.date}>
											{shortDate.format(new Date(a.date))}
										</time>
									</li>
								))}
							</ul>
						) : null}
					</article>
				) : null}

				<article className="card card--time" aria-labelledby="time-heading">
					<h2 id="time-heading" className="card__label">
						London
					</h2>
					<LondonClock />
					{weather ? (
						<p className="card__foot" data-testid="weather">
							<span className="figure">{weather.temperature}°C</span> {weather.summary}
						</p>
					) : null}
				</article>

				<article className="card card--deploy" aria-labelledby="deploy-heading">
					<h2 id="deploy-heading" className="card__label">
						This site
					</h2>
					<dl className="deploy">
						<div>
							<dt>Environment</dt>
							<dd className="figure">{deploy.environment}</dd>
						</div>
						<div>
							<dt>Commit</dt>
							<dd className="figure">
								{deploy.sha && deploy.commitUrl ? (
									<a href={deploy.commitUrl} target="_blank" rel="noopener noreferrer">
										{deploy.sha}
									</a>
								) : (
									deploy.sha ?? "none"
								)}
							</dd>
						</div>
						{deploy.branch ? (
							<div className="deploy__wide">
								<dt>Branch</dt>
								<dd className="figure deploy__branch">{deploy.branch}</dd>
							</div>
						) : null}
						<div className="deploy__wide">
							<dt>Built</dt>
							<dd className="figure">
								<time dateTime={deploy.builtAt}>{londonTime.format(new Date(deploy.builtAt))}</time>
							</dd>
						</div>
					</dl>
					{deploy.message ? <p className="card__foot deploy__message">{deploy.message}</p> : null}
				</article>
			</div>
		</section>
	);
}
