import { note } from "../_lib/card-grid";
import { OG_SIZE, OG_TYPE, previewImage } from "../_lib/og";

export const alt = "A short note in dots: a title and a few lines, one phrase in ochre";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
	return previewImage(note(), 900);
}
