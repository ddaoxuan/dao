import type { View } from "../../_lib/site";
import "./v5.css";

export function Built5({ view }: { view: View }) {
	return <div className="b5" data-palette={view.palette} />;
}
