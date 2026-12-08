// This site's own deploy, from Vercel's system environment variables, read at
// build time. Outside Vercel (local, CI) it reports a local build.

export type Deploy = {
	onVercel: boolean;
	/** production, preview or development on Vercel; "local" elsewhere. */
	environment: string;
	sha: string | null;
	message: string | null;
	branch: string | null;
	commitUrl: string | null;
	builtAt: string;
};

// Module scope runs once per build, so this is the build time.
const BUILT_AT = new Date().toISOString();

export function getDeploy(env: NodeJS.ProcessEnv = process.env): Deploy {
	const sha = env.VERCEL_GIT_COMMIT_SHA || null;
	const owner = env.VERCEL_GIT_REPO_OWNER;
	const slug = env.VERCEL_GIT_REPO_SLUG;
	return {
		onVercel: Boolean(env.VERCEL),
		environment: env.VERCEL_ENV || "local",
		sha: sha ? sha.slice(0, 7) : null,
		message: env.VERCEL_GIT_COMMIT_MESSAGE?.split("\n")[0]?.trim() || null,
		branch: env.VERCEL_GIT_COMMIT_REF || null,
		commitUrl: sha && owner && slug ? `https://github.com/${owner}/${slug}/commit/${sha}` : null,
		builtAt: BUILT_AT,
	};
}
