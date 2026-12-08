import { OG_SIZE, caseImage } from "../_lib/og";

export const alt = "About Dawid Dao Xuan";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
	return caseImage("About", "Forward Deployed Engineer at Vercel, based in London");
}
