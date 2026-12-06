// Current London weather from open-meteo (no key), refreshed with ISR.
// Returns null on any failure so the line simply does not render.

const URL =
	"https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,weather_code&timezone=Europe%2FLondon";

export type Weather = { temperature: number; summary: string };

/** WMO weather codes, in plain words. Exported for tests. */
export function describeWeatherCode(code: number): string {
	if (code === 0) return "clear";
	if (code <= 2) return "partly cloudy";
	if (code === 3) return "overcast";
	if (code === 45 || code === 48) return "fog";
	if (code >= 51 && code <= 57) return "drizzle";
	if (code >= 61 && code <= 67) return "rain";
	if (code >= 71 && code <= 77) return "snow";
	if (code >= 80 && code <= 82) return "showers";
	if (code >= 85 && code <= 86) return "snow showers";
	if (code >= 95) return "thunderstorms";
	return "unsettled";
}

export async function getLondonWeather(): Promise<Weather | null> {
	try {
		const res = await fetch(URL, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(4000) });
		if (!res.ok) return null;
		const data = (await res.json()) as { current?: { temperature_2m?: number; weather_code?: number } };
		const t = data.current?.temperature_2m;
		const code = data.current?.weather_code;
		if (typeof t !== "number" || typeof code !== "number") return null;
		return { temperature: Math.round(t), summary: describeWeatherCode(code) };
	} catch {
		return null;
	}
}
