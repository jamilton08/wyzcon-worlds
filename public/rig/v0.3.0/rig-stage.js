// ../faces/src/room/stage.ts
var e = {
	case: 190,
	board: 6,
	cpu: 5,
	cooler: 150,
	dimm: 31,
	m2: 3,
	ssd: 7,
	gpu: 110,
	psu: 82,
	cable: 14,
	fan: 25,
	battery: 3.2,
	paste: 14,
	monitor: 255
}, t = 4, n = 3, r = 6, i = 1.5, a = 60, o = {
	w: 1080,
	d: 620
}, s = 36, c = (n) => {
	let r = n.def.art.sprite;
	return r === "dimm" && !n.seat ? t : e[r] ?? e[n.def.kind] ?? 10;
};
function l(t, a) {
	let l = Math.max(t.width, o.w), u = Math.max(t.height, o.d), d = l / 2, f = u / 2, p = new Map(t.parts.map((e) => [e.uid, e])), m = a.held ? t.ends.some((e) => e.key === `${a.held?.part}:${a.held?.plug}`) : !1, h = /* @__PURE__ */ new Map(), g = (t, i = 0) => {
		let a = h.get(t.uid);
		if (a !== void 0) return a;
		let o = 0, s = t.seat ? p.get(t.seat.port.part) : void 0;
		if (s && i < 8) {
			let a = g(s, i + 1);
			o = s.def.kind === "case" ? a + n + (t.def.kind === "board" ? r : 0) : a + c(s), t.def.kind === "cooler" && (o += (e.cpu ?? 0) + .5);
		}
		return h.set(t.uid, o), o;
	}, _ = t.parts.map((e) => {
		let t = a.held?.part === e.uid && !m, n = e.def.kind === "monitor", r = n ? e.box.w * i : e.box.w;
		return {
			uid: e.uid,
			def: e.def,
			model: e.def.art.sprite,
			x: e.box.x + e.box.w / 2 - d,
			z: n ? e.box.y + 30 - f : e.box.y + e.box.h / 2 - f,
			y: g(e) + (t ? s : 0),
			w: r,
			h: c(e),
			d: n ? 60 : e.box.h,
			seated: e.seat !== null,
			held: t,
			selected: a.selected === e.uid,
			under: e.under
		};
	}), v = new Map(_.map((e) => [e.uid, e])), y = [], b = /* @__PURE__ */ new Map();
	for (let e of t.ports) {
		let t = v.get(e.part);
		if (!t) continue;
		let r = t.def.kind, i = e.box.x + e.box.w / 2 - d, o = e.box.y + e.box.h / 2 - f, s = t.y + t.h;
		r === "case" && (s = t.y + n), r === "monitor" && (s = t.y + 4, o = t.z + 34), b.set(e.key, {
			x: i,
			y: s,
			z: o
		}), e.occupant || y.push({
			key: e.key,
			part: e.part,
			label: e.def.label,
			x: i,
			y: s,
			z: o,
			w: e.box.w,
			d: e.box.h,
			fit: a.fits.has(e.key),
			area: e.box.w * e.box.h > 4e3
		});
	}
	let x = t.ends.map((e) => {
		let t = v.get(e.part), n = e.connection ? b.get(`${e.connection.port.part}:${e.connection.port.port}`) : void 0, r = m && a.held?.part === e.part && a.held.plug === e.def.id, i = n ? {
			x: n.x,
			y: n.y + 5,
			z: n.z
		} : {
			x: e.at.x - d,
			y: (t ? t.y - (t.held ? s : 0) : 0) + 7 + (r ? s : 0),
			z: e.at.y - f
		};
		return {
			key: e.key,
			part: e.part,
			plug: e.def.id,
			at: i,
			connected: e.connection !== null,
			held: r
		};
	}), S = (e, t) => x.find((n) => Math.abs(n.at.x - e) < 1 && Math.abs(n.at.z - t) < 1)?.at, C = t.wires.map((e) => {
		let t = v.get(e.part), n = t ? t.y + Math.min(t.h, 40) * .6 : 8, r = (e) => S(e.x - d, e.y - f) ?? {
			x: e.x - d,
			y: n,
			z: e.y - f
		};
		return {
			key: e.key,
			part: e.part,
			from: r(e.from),
			to: r(e.to)
		};
	});
	return {
		width: l,
		depth: u,
		holding: a.held !== null,
		solids: _,
		sockets: y,
		plugs: x,
		wires: C
	};
}
function u(e) {
	let t = e.w * 130 / 200;
	return {
		centre: {
			x: e.x,
			y: e.y + a + t / 2,
			z: e.z
		},
		w: e.w,
		h: t
	};
}
function d(e) {
	let t = (e) => e.toFixed(1);
	return [
		`${t(e.width)}x${t(e.depth)}${e.holding ? "H" : ""}`,
		...e.solids.map((e) => `${e.uid}@${t(e.x)},${t(e.y)},${t(e.z)},${t(e.w)},${t(e.d)},${t(e.h)}${e.held ? "H" : ""}${e.selected ? "S" : ""}`),
		...e.sockets.map((e) => `${e.key}${e.fit ? "+" : ""}`),
		...e.plugs.map((e) => `${e.key}@${t(e.at.x)},${t(e.at.y)},${t(e.at.z)}${e.held ? "H" : ""}`),
		...e.wires.map((e) => `${e.key}:${t(e.from.x)},${t(e.from.z)}>${t(e.to.x)},${t(e.to.z)}`)
	].join("|");
}
export { d as n, l as r, u as t };

