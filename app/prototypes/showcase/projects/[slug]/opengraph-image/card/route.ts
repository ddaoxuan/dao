// Next 16 ignores an image file's generateStaticParams when it also exports generateImageMetadata, so this route prerenders its cards: https://github.com/vercel/next.js/pull/100899
import { ENTRIES } from "../../../../_data/entries";
import Image from "../../opengraph-image";

export const dynamicParams = false;

export function generateStaticParams() {
	return ENTRIES.map((entry) => ({ slug: entry.slug }));
}

export function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
	return Image({ params });
}
