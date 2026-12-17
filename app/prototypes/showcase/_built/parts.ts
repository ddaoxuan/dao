import type { ProjectEntry } from "../_data/types";
import { type View, href } from "../_lib/site";

export const projectHref = (view: View, project: ProjectEntry) => href(view, `/projects/${project.slug}`);

export function shotsOf(project: ProjectEntry) {
	return {
		desktop: project.shots.find((shot) => shot.kind === "desktop"),
		phone: project.shots.find((shot) => shot.kind === "mobile"),
	};
}
