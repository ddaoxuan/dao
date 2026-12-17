/* The two small programs behind the dot pictures: the dots, and the window the screenshot shows through. */

/** Everything in CSS pixels until the last line. a_pos is 0..1 across the picture's box. */
export const POINT_VERTEX = `
precision highp float;
attribute vec2 a_pos;
attribute vec3 a_meta; // tone, warm, group (1: eyes or pins, 2: flames)
attribute vec4 a_seed;
uniform vec2 u_res, u_radius, u_turn, u_look;
uniform vec4 u_rect, u_lens, u_text;
uniform float u_dpr, u_gather, u_time, u_still, u_rock, u_globe, u_blink;
varying float v_alpha, v_warm, v_size, v_quiet;

void main() {
	vec2 p = a_pos;
	float alpha = 1.0;
	float grow = 1.0;
	bool mark = a_meta.z > 0.5 && a_meta.z < 1.5;

	if (u_globe > 0.0) {
		// The picture is one side of a ball: lift each dot onto it and turn it.
		vec2 q = (p - 0.5) * 2.0 * u_globe;
		float z = sqrt(max(0.0, 1.0 - dot(q, q)));
		float edge = step(0.985, length(q));
		vec3 v = vec3(q, z);
		float c = cos(u_turn.x), s = sin(u_turn.x);
		v = vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s);
		c = cos(u_turn.y); s = sin(u_turn.y);
		v = vec3(v.x, v.y * c + v.z * s, v.z * c - v.y * s);
		alpha *= mix(smoothstep(-0.02, 0.1, v.z), 1.0, edge);
		p = mix(v.xy, q, edge) / (2.0 * u_globe) + 0.5;
		if (mark) grow = 1.0 + 0.1 * sin(u_time * 1.8);
	} else if (mark) {
		p.y = mix(p.y, 0.6635, u_blink * 0.9);
		p += u_look;
	}

	vec2 home = u_rect.xy + p * u_rect.zw;
	vec2 pivot = u_rect.xy + u_rect.zw * vec2(0.5, 0.75);
	vec2 arm = home - pivot;
	home = pivot + vec2(arm.x * cos(u_rock) - arm.y * sin(u_rock), arm.x * sin(u_rock) + arm.y * cos(u_rock));

	// Idle drift: a slow swell neighbours share, and a much smaller wander of each dot's own.
	float swell = 1.6 * u_still;
	home += swell * vec2(sin(u_time * 0.55 + home.y * 0.011), cos(u_time * 0.45 + home.x * 0.009));
	home += 0.45 * u_still * vec2(sin(u_time * (0.5 + a_seed.x) + a_seed.y * 6.28), cos(u_time * (0.5 + a_seed.z) + a_seed.w * 6.28));
	if (a_meta.z > 1.5) {
		// Flames lick: more the higher up the tongue.
		float up = clamp((0.98 - p.y) * 5.0, 0.0, 1.0);
		home += u_still * up * vec2(sin(u_time * 2.6 + p.y * 26.0) * 5.0, -2.0 - 3.0 * sin(u_time * 3.4 + p.x * 40.0));
		grow = 1.0 + 0.25 * sin(u_time * 4.0 + a_seed.x * 6.28) * u_still;
	}

	// Gathering: from a loose cloud above and around, in an arc, each dot in its own time.
	float g = clamp(u_gather * 1.55 - a_seed.x * 0.4 - a_pos.y * 0.15, 0.0, 1.0);
	g = 1.0 - pow(1.0 - g, 3.0);
	float angle = a_seed.y * 6.2832;
	float far = u_rect.z * (0.1 + 0.42 * a_seed.z * a_seed.z);
	vec2 loose = vec2(cos(angle), sin(angle) * 0.8) * far + vec2(0.0, -0.1 * u_rect.w);
	loose += 9.0 * u_still * vec2(sin(u_time * 0.4 + a_seed.w * 6.28), cos(u_time * 0.34 + a_seed.z * 6.28));
	vec2 side = vec2(-loose.y, loose.x);
	home += loose * (1.0 - g) + side * 0.32 * sin(g * 3.1416);
	float brink = smoothstep(0.0, 110.0, home.y) * smoothstep(0.0, 110.0, u_res.y - home.y);
	// Loose dots keep off the words.
	vec2 gap = max(u_text.xy - home, home - u_text.zw);
	brink *= smoothstep(0.0, 36.0, max(gap.x, gap.y));
	alpha *= mix((0.12 + 0.3 * a_seed.w) * brink, 1.0, g * g);

	// The opening: dots inside it crowd to its rim.
	vec2 away = home - u_lens.xy;
	float d = length(away) + 0.001;
	float reach = u_lens.z * 1.34;
	if (u_lens.w > 0.002 && d < reach) {
		float hole = u_lens.z * 0.86 * u_lens.w;
		float out_d = hole + d * (1.0 - hole / reach);
		home += away / d * (out_d - d);
	}

	float r = mix(u_radius.x, u_radius.y, a_meta.x) * grow;
	float least = 0.62;
	if (r < least) { alpha *= max(0.45, (r * r) / (least * least)); r = least; }
	v_alpha = alpha;
	v_warm = a_meta.y;
	v_quiet = step(a_seed.w, 0.24);
	v_size = 2.0 * r * u_dpr + 1.5;
	gl_PointSize = v_size;
	gl_Position = vec4(home.x / u_res.x * 2.0 - 1.0, 1.0 - home.y / u_res.y * 2.0, 0.0, 1.0);
}`;

export const POINT_FRAGMENT = `
precision mediump float;
uniform vec3 u_ink, u_warm;
varying float v_alpha, v_warm, v_size, v_quiet;
void main() {
	float d = length(gl_PointCoord - 0.5) * v_size;
	float a = clamp(v_size * 0.5 - 0.25 - d, 0.0, 1.0) * v_alpha * (1.0 - 0.22 * v_quiet * (1.0 - v_warm));
	gl_FragColor = vec4(mix(u_ink, u_warm, v_warm) * a, a);
}`;

export const LENS_VERTEX = `
attribute vec2 a_corner;
uniform vec2 u_res;
uniform vec3 u_lens;
varying vec2 v_px;
void main() {
	v_px = u_lens.xy + a_corner * u_lens.z;
	gl_Position = vec4(v_px.x / u_res.x * 2.0 - 1.0, 1.0 - v_px.y / u_res.y * 2.0, 0.0, 1.0);
}`;

/** The screenshot as a halftone: whole in the middle, breaking into dots toward the rim. */
export const LENS_FRAGMENT = `
precision highp float;
uniform sampler2D u_image;
uniform vec4 u_rect, u_shot;
uniform vec3 u_lens;
uniform float u_dpr;
varying vec2 v_px;
const float CELL = 7.0;
vec3 look(vec2 px, out float there) {
	vec2 uv = u_shot.xy + (px - u_rect.xy) / u_rect.zw * u_shot.zw;
	there = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
	return texture2D(u_image, uv).rgb;
}
void main() {
	vec2 turned = vec2(v_px.x + v_px.y, v_px.y - v_px.x) * 0.70711;
	vec2 mid = (floor(turned / CELL) + 0.5) * CELL;
	vec2 cell = vec2(mid.x - mid.y, mid.x + mid.y) * 0.70711;
	float from = distance(cell, u_lens.xy) / u_lens.z;
	float size = CELL * 0.76 * (1.0 - smoothstep(0.62, 0.97, from));
	float ink = clamp((size - distance(v_px, cell)) * u_dpr + 0.5, 0.0, 1.0) * step(0.05, size);
	float there;
	vec3 shot = look(v_px, there);
	ink *= there;
	gl_FragColor = vec4(shot * 0.95 * ink, ink);
}`;

export function program(gl: WebGLRenderingContext, vertex: string, fragment: string) {
	const handle = gl.createProgram();
	for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
		const shader = gl.createShader(type);
		if (!shader) return null;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(handle, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(handle);
	if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) return null;
	const places = new Map<string, WebGLUniformLocation | null>();
	const at = (name: string) => {
		if (!places.has(name)) places.set(name, gl.getUniformLocation(handle, name));
		return places.get(name) ?? null;
	};
	return { handle, at };
}
