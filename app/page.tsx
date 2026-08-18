import { Github, Linkedin, Twitter } from "lucide-react";

export default function Home() {
	return (
		<div className="flex min-h-dvh flex-col">
			<main className="portfolio-main flex flex-1 flex-col items-center justify-center">
				<div className="portfolio-intro">
					<h1 className="portfolio-title">
						Hey<span className="portfolio-wave">&#128075;</span>, I&apos;m Dawid
					</h1>
					<p className="portfolio-copy break-words">
						Senior Software Engineer with over 5 years of experience building
						enterprise-scale, high-performance e-commerce storefronts—primarily
						using Next.js{" "}
						<span className="portfolio-employment">
							<span className="portfolio-current">Currently</span>: Senior
							Frontend Developer @
							<a
								className="portfolio-text-link"
								target="_blank"
								rel="noopener noreferrer"
								href="https://virginexperiencedays.co.uk"
							>
								Virgin Experience Days
							</a>
						</span>
					</p>
					<div className="portfolio-links">
						<a
							target="_blank"
							rel="noopener noreferrer"
							href="https://go.daoxuan.dev/x?utm_source=website"
							className="portfolio-social-link"
						>
							<Twitter />
							<span>Follow me on Twitter</span>
						</a>
						<a
							target="_blank"
							rel="noopener noreferrer"
							href="https://go.daoxuan.dev/linkedin?utm_source=website"
							className="portfolio-social-link"
						>
							<Linkedin />
							<span>Connect on LinkedIn</span>
						</a>
						<a
							target="_blank"
							rel="noopener noreferrer"
							href="https://go.daoxuan.dev/github?utm_source=website"
							className="portfolio-social-link"
						>
							<Github />
							<span>Check out my GitHub</span>
						</a>
					</div>
					<span className="portfolio-credit">
						Yes, I made it with{" "}
						<a
							className="portfolio-text-link"
							target="_blank"
							rel="noopener noreferrer"
							href="https://v0.dev/"
						>
							v0
						</a>
					</span>
				</div>
			</main>
		</div>
	);
}
