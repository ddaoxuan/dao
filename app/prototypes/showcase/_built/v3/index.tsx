import type { View } from "../../_lib/site";
import "./v3.css";

export function Built3({ view }: { view: View }) {
	return <div className="b3" data-palette={view.palette} />;
}
