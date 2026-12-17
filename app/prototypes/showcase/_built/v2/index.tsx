import type { View } from "../../_lib/site";
import "./v2.css";

export function Built2({ view }: { view: View }) {
	return <div className="b2" data-palette={view.palette} />;
}
