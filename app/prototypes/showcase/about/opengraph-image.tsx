import { faceMarks } from "../_hero/preview";
import { halftone } from "../_lib/card-grid";
import { OG_SIZE, OG_TYPE, previewImage } from "../_lib/og";

export const alt = "The hero's portrait of Dawid Dao Xuan, in dots";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
	return previewImage(halftone(faceMarks(), 44, 2.2), 1080);
}
