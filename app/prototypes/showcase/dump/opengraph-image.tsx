import { OG_SIZE, caseImage } from "../_lib/og";

export const alt = "The dump, by Dawid Dao Xuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
	return caseImage("Dump", "Notes, TILs, links and snippets by Dawid Dao Xuan");
}
