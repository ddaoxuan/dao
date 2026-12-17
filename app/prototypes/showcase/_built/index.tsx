import type { View } from "../_lib/site";
import { Built1 } from "./v1";
import { Built2 } from "./v2";
import { Built3 } from "./v3";
import { Built4 } from "./v4";
import { Built5 } from "./v5";
import type { BuiltVariant } from "./variants";

const LAYOUTS = { "1": Built1, "2": Built2, "3": Built3, "4": Built4, "5": Built5 };

export function Built({ variant, view }: { variant: BuiltVariant; view: View }) {
	const Layout = LAYOUTS[variant];
	return <Layout view={view} />;
}
