/*
 * enterprise-commerce: the kayaker on the demo's home page.
 *   node app/prototypes/showcase/_built/v1/sample-kayak.mjs
 * A product card covers the stern and his hip in the screenshot, so those are painted in first,
 * from the lines of the boat that show on either side of it.
 */
import { blur, clamp01, image, mulberry32, plane, save, sharp, smooth, stipple } from "./stipple.mjs";

const BOX = [1262, 372, 590, 640]; // x, y, width, height on the 2160 by 1350 screenshot
const K = 1.5;
const W = Math.round(BOX[2] * K);
const H = Math.round(BOX[3] * K);
const COUNT = 6200;

const BLADE_TOP = "M1692 500 C1690 470 1712 420 1748 396 C1768 383 1786 384 1786 398 C1788 428 1752 480 1712 498 C1704 503 1696 506 1692 500 Z";
const BLADE_LOW = "M1416 800 C1404 792 1370 800 1346 836 C1332 856 1322 872 1328 882 C1340 892 1372 896 1388 884 C1402 872 1412 836 1418 806 Z";
const SHAFT = "M1700 492 L1412 806";

const painted = `
	<path d="M1577 787 L1650 745 L1672 700 L1655 700 L1722 634 L1800 628 L1812 640 C1786 690 1720 752 1577 833 Z" fill="#df7c1f"/>
	<path d="M1577 833 C1720 752 1786 690 1806 648 L1830 640 C1800 712 1700 790 1577 869 Z" fill="#a4561b"/>
	<path d="M1577 836 C1720 756 1786 694 1812 640" stroke="#1c1c1c" stroke-width="13" fill="none"/>
	<path d="M1684 735 C1720 705 1750 680 1788 660" stroke="#33200f" stroke-width="5" fill="none"/>
	<path d="M1577 636 L1668 636 C1666 676 1660 700 1652 722 L1577 716 Z" fill="#b0500f"/>
	<path d="M1640 640 L1668 640 C1666 676 1660 700 1652 722 L1630 722 Z" fill="#8a4210"/>
	<path d="M1577 722 L1654 702 C1672 716 1668 740 1640 756 L1577 778 Z" fill="#2a3346"/>
	<path d="M1577 781 C1640 765 1676 742 1678 712" stroke="#161616" stroke-width="13" fill="none"/>
`;

const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="1350">${body}</svg>`);
const card = `<rect x="1578" y="640" width="368" height="488" fill="#fff"/>`;
const plate = await sharp(image("commerce.jpg")).composite([{ input: svg(card + painted) }]).png().toBuffer();
const { data } = await sharp(plate).extract({ left: BOX[0], top: BOX[1], width: BOX[2], height: BOX[3] }).resize(W, H, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });

const [paddle, halo, hull, man, face, crease, under, hair, hand] = await Promise.all([
	plane(`<path d="${BLADE_TOP}" fill="#fff"/><path d="${BLADE_LOW}" fill="#fff"/><path d="${SHAFT}" stroke="#fff" stroke-width="11"/>`, BOX, W, H),
	plane(`<path d="${BLADE_TOP}${BLADE_LOW}" fill="#fff" stroke="#fff" stroke-width="10"/><path d="${SHAFT}" stroke="#fff" stroke-width="25"/>`, BOX, W, H),
	plane(`<path d="M1278 972 L1300 950 L1400 880 L1490 800 L1520 770 L1586 782 L1640 770 L1690 690 L1700 650 L1826 560 L1840 570 L1836 620 L1800 712 L1700 790 L1586 864 L1450 950 L1410 967 L1388 976 L1370 982 L1346 987 L1312 984 L1276 975 Z" fill="#fff"/>`, BOX, W, H),
	plane(`<path d="M1525 520 L1560 510 L1600 520 L1600 560 L1640 535 L1720 600 L1715 630 L1672 625 L1660 725 L1660 770 L1500 800 L1530 750 L1570 720 L1545 670 L1520 710 L1470 735 L1480 690 L1510 660 L1512 620 L1535 600 Z" fill="#fff"/>`, BOX, W, H),
	plane(`<ellipse cx="1562" cy="566" rx="34" ry="46" fill="#fff"/>`, BOX, W, H),
	plane(`<path d="M1572 700 C1600 690 1630 684 1654 676 M1600 655 C1604 676 1602 694 1598 716" stroke="#fff" stroke-width="5" fill="none"/>`, BOX, W, H),
	plane(`<path d="M1284 976 C1400 930 1500 890 1586 838 C1720 762 1786 700 1818 640 L1832 640 C1800 712 1700 790 1586 866 C1500 920 1400 972 1350 994 Z" fill="#fff"/>`, BOX, W, H),
	plane(`<path d="M1536 548 C1536 522 1556 514 1572 516 C1592 518 1600 532 1598 556 L1592 566 L1584 552 L1576 556 L1574 566 L1564 552 C1556 548 1546 552 1536 548 Z" fill="#fff"/>`, BOX, W, H),
	plane(`<path d="M1616 552 L1636 540 L1654 552 L1652 574 L1628 578 L1614 568 Z M1478 712 L1486 694 L1502 690 L1514 702 L1508 716 L1484 728 Z" fill="#fff"/>`, BOX, W, H),
]);

const lum = new Float32Array(W * H);
const orange = new Float32Array(W * H);
const body = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
	const [r, g, b] = [data[i * 3] / 255, data[i * 3 + 1] / 255, data[i * 3 + 2] / 255];
	lum[i] = 0.3 * r + 0.59 * g + 0.11 * b;
	const sat = Math.max(r, g, b) - Math.min(r, g, b);
	orange[i] = smooth(0.3, 0.5, sat) * smooth(0.25, 0.4, r);
	body[i] = Math.max(smooth(0.14, 0.3, sat), smooth(0.72, 0.5, lum[i]));
}
const soft = blur(body, W, H, 2);
const tone = blur(lum, W, H, 1);
const calm = blur(lum, W, H, 3);
const wide = blur(lum, W, H, 9);
const rimIn = blur(body, W, H, 6);
const warmth = blur(orange, W, H, 3);
const paddleIn = blur(paddle, W, H, 5);

const want = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
	if (hull[i] < 0.5 && man[i] < 0.5 && halo[i] < 0.5) {
		// Spray: the specks the photo already has around him.
		want[i] = body[i] > 0.5 ? 0.5 : 0;
		continue;
	}
	const m = smooth(0.35, 0.7, soft[i]);
	const local = (tone[i] - wide[i]) * 3.2;
	const rim = smooth(0.95, 0.62, rimIn[i]) * m;
	const vest = man[i] * smooth(0.35, 0.7, warmth[i]);
	let v = 0;
	if (man[i] > 0.5 && vest < 0.5 && !(hull[i] > 0.5 && warmth[i] > 0.5)) {
		// Him: dark skin and hair on a dark ground, so the tones are lifted and the features pushed.
		const lit = smooth(0.03, 0.4, calm[i]);
		const shape = clamp01((calm[i] - wide[i]) * 4 + 0.25) * 0.6;
		v = hair[i] > 0.5 ? 0.34 + rim * 0.55 : 0.34 + 0.8 * lit ** 0.8 + shape * (0.6 + face[i]) - 0.15 + rim * 0.42;
	} else if (vest >= 0.5) {
		v = 0.46 + local * 0.4 + rim * 0.2 + crease[i] * -0.4;
	} else {
		const lit = smooth(0.12, 0.6, tone[i]);
		v = 0.04 + 0.85 * lit ** 1.25 + 0.5 * Math.max(0, local) * lit + rim * 0.4 + under[i] * 0.2;
	}
	v *= m;
	if (hand[i] > 0.5) v = Math.max(v, 0.62) + rim * 0.2;
	else if (halo[i] > 0.5) v *= 0.08;
	if (paddle[i] > 0.5 && hand[i] < 0.5) v = 0.5 + 0.28 * smooth(0.95, 0.6, paddleIn[i]) + 0.5 * smooth(0.22, 0.5, tone[i]);
	want[i] = clamp01(v / 1.3) * 1.3;
}

const rand = mulberry32(11);
const dots = stipple(want, W, H, COUNT, 5).map(({ x, y }) => {
	const i = Math.min(H - 1, Math.floor(y)) * W + Math.min(W - 1, Math.floor(x));
	return { x: x / W, y: y / H, tone: clamp01(want[i] / 1.2), warm: paddle[i] < 0.5 && rand() < 0.02 + 0.34 * smooth(0.5, 0.9, warmth[i]) };
});
// Spray off the two blades: sparser the further it has flown.
for (const [cx, cy, n, lean] of [[1352, 846, 150, -0.6], [1768, 430, 70, 0.5], [1300, 960, 60, -0.9]])
	for (let k = 0; k < n; k++) {
		const d = 34 + 120 * rand() ** 2;
		const a = -Math.PI / 2 + lean + (rand() - 0.5) * 2.6;
		const [x, y] = [cx + Math.cos(a) * d * 1.1, cy + Math.sin(a) * d * 0.9];
		const i = Math.floor((y - BOX[1]) * K) * W + Math.floor((x - BOX[0]) * K);
		if (x < BOX[0] || y < BOX[1] || x > BOX[0] + BOX[2] || (soft[i] ?? 0) > 0.1 || halo[i] > 0.1) continue;
		dots.push({ x: (x - BOX[0]) / BOX[2], y: (y - BOX[1]) / BOX[3], tone: rand() * 0.5, warm: rand() < 0.08 });
	}
save("kayak", BOX, dots, { radius: [0.7, 1.6] });
