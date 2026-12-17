import type { View } from "../../_lib/site";
import "./v1.css";

export function Built1({ view }: { view: View }) {
	return <div className="b1" data-palette={view.palette} />;
}
