import type { View } from "../../_lib/site";
import "./v4.css";

export function Built4({ view }: { view: View }) {
	return <div className="b4" data-palette={view.palette} />;
}
