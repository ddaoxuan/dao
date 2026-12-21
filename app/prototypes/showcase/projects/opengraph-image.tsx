import { blocks } from "../_lib/card-grid";
import { OG_SIZE, OG_TYPE, previewImage } from "../_lib/og";

export const alt = "Building blocks in dots: three cubes and one on top in ochre";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
	return previewImage(blocks());
}
