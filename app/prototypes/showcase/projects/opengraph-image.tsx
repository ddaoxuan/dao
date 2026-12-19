import { OG_SIZE, caseImage } from "../_lib/og";

export const alt = "Projects by Dawid Dao Xuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
	return caseImage("Projects", "Roles and things built, by Dawid Dao Xuan");
}
