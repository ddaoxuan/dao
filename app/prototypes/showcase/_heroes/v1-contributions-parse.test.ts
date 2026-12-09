import { describe, expect, it } from "vitest";

import { countFromLabel, parseContributions } from "./v1-contributions-parse";
import snapshot from "./v1-contributions.snapshot.json";

// Trimmed from the real markup at github.com/users/ddaoxuan/contributions.
const HTML = `
<td tabindex="0" data-ix="1" aria-selected="false" style="width: 10px" data-date="2025-12-14" id="contribution-day-component-0-1" data-level="0" role="gridcell" class="ContributionCalendar-day"></td>
<td tabindex="0" data-ix="0" aria-selected="false" style="width: 10px" data-date="2025-12-07" id="contribution-day-component-0-0" data-level="1" role="gridcell" class="ContributionCalendar-day"></td>
<td tabindex="0" data-ix="0" data-date="2025-12-08" id="contribution-day-component-1-0" data-level="4" class="ContributionCalendar-day"></td>
<tool-tip id="tooltip-a" for="contribution-day-component-0-0" popover="manual" class="sr-only position-absolute">9 contributions on December 7th.</tool-tip>
<tool-tip id="tooltip-b" for="contribution-day-component-0-1" popover="manual" class="sr-only position-absolute">No contributions on December 14th.</tool-tip>
<tool-tip id="tooltip-c" for="contribution-day-component-1-0" popover="manual" class="sr-only position-absolute">1,204 contributions on December 8th.</tool-tip>
`;

describe("parseContributions", () => {
	it("joins each day cell to its tooltip count and sorts by date", () => {
		expect(parseContributions(HTML)).toEqual([
			{ date: "2025-12-07", count: 9, level: 1 },
			{ date: "2025-12-08", count: 1204, level: 4 },
			{ date: "2025-12-14", count: 0, level: 0 },
		]);
	});

	it("reads singular, plural and empty labels", () => {
		expect(countFromLabel("1 contribution on May 2nd.")).toBe(1);
		expect(countFromLabel("No contributions on May 3rd.")).toBe(0);
		expect(countFromLabel("Something else")).toBeUndefined();
	});

	it("ships a full year in the snapshot", () => {
		expect(snapshot.length).toBeGreaterThan(360);
		expect(snapshot.every((d) => d.level >= 0 && d.level <= 4 && d.count >= 0)).toBe(true);
	});
});
