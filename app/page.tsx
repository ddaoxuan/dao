import { Github, Linkedin, Twitter } from "lucide-react";

const inlineLinkStyles =
	"whitespace-nowrap underline transition-colors hover:text-orange-500 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:text-orange-300 motion-reduce:transition-none";

const socialLinkStyles =
	"flex min-h-11 items-center justify-center space-x-2 rounded-lg px-3 py-2 text-white whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none";

export default function Home() {
	return (
		<div className="flex flex-col min-h-dvh text-white">
			<main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8">
				<div className="max-w-md mx-auto text-center">
					<h1 className="text-5xl mb-6">
						Hey<span className="text-4xl">&#128075;</span>, I&apos;m Dawid
					</h1>
					<p className="text-base mb-8 break-words">
						Senior Software Engineer with over 5 years of experience building
						enterprise-scale, high-performance e-commerce storefronts—primarily
						using Next.js{" "}
						<span className="block mt-6 text-xs">
							<span className="text-orange-500">Currently</span>: Senior
							Frontend Developer @
							<a
								className={inlineLinkStyles}
								target="_blank"
								rel="noopener noreferrer"
								href="https://virginexperiencedays.co.uk"
							>
								Virgin Experience Days
							</a>
						</span>
					</p>
					<div className="space-y-4">
						<a
							target="_blank"
							rel="noopener noreferrer"
							href="https://go.daoxuan.dev/x?utm_source=website"
							className={`${socialLinkStyles} bg-blue-600 hover:bg-blue-700 active:bg-blue-800`}
						>
							<Twitter aria-hidden="true" className="w-5 h-5" />
							<span>Follow me on Twitter</span>
						</a>
						<a
							target="_blank"
							rel="noopener noreferrer"
							href="https://go.daoxuan.dev/linkedin?utm_source=website"
							className={`${socialLinkStyles} bg-blue-700 hover:bg-blue-800 active:bg-blue-900`}
						>
							<Linkedin aria-hidden="true" className="w-5 h-5" />
							<span>Connect on LinkedIn</span>
						</a>
						<a
							target="_blank"
							rel="noopener noreferrer"
							href="https://go.daoxuan.dev/github?utm_source=website"
							className={`${socialLinkStyles} bg-gray-800 hover:bg-gray-700 active:bg-gray-900`}
						>
							<Github aria-hidden="true" className="w-5 h-5" />
							<span>Check out my GitHub</span>
						</a>
					</div>
					<span className="text-xs text-gray-400 mt-2">
						Yes, I made it with{" "}
						<a
							className={inlineLinkStyles}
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
