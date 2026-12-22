"use client";

import { useEffect, useRef } from "react";

import { dot, mulberry32, tokenRgb } from "../_lib/dots";

const four = ["10010", "10010", "10010", "11111", "00010", "00010", "00010"];
const zero = ["01110", "11011", "10001", "10001", "10001", "11011", "01110"];
const pattern = four.map((row, i) => `${row}00${zero[i]}00${row}`);
const step = 9;
const grain = 3;
const height = (pattern.length * grain + 2) * step;
const width = (pattern[0].length * grain + 2) * step;

export function Dotted404() {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;

		const draw = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
			canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
			ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

			const random = mulberry32(404);
			ctx.fillStyle = `rgb(${tokenRgb(canvas, "--color-quiet").join(" ")})`;
			ctx.beginPath();
			pattern.forEach((row, j) => {
				Array.from(row).forEach((cell, i) => {
					if (cell === "0") return;
					for (let y = 0; y < grain; y++) {
						for (let x = 0; x < grain; x++) {
							const px = (i * grain + x + 1.5) * step + (random() - 0.5) * 2;
							const py = (j * grain + y + 1.5) * step + (random() - 0.5) * 2;
							dot(ctx, px, py, 1.6 + random() * 1.2);
						}
					}
				});
			});
			ctx.fill();
		};

		const observer = new ResizeObserver(draw);
		observer.observe(canvas);
		return () => observer.disconnect();
	}, []);

	return (
		<canvas
			aria-hidden="true"
			className="lost__dots"
			ref={ref}
			width={width}
			height={height}
			style={{ aspectRatio: `${width} / ${height}` }}
		/>
	);
}
