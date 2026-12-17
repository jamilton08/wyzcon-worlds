import { r as e } from "./rig-stage.js";
// ../../node_modules/.pnpm/immer@11.2.14/node_modules/immer/dist/immer.mjs
var t = Symbol.for("immer-nothing"), n = Symbol.for("immer-draftable"), r = Symbol.for("immer-state");
function i(e, ...t) {
	throw Error(`[Immer] minified error nr: ${e}. Full error at: https://bit.ly/3cXEKWf`);
}
var a = Object, o = a.getPrototypeOf, s = "constructor", c = "prototype", l = "configurable", u = "enumerable", d = "writable", f = "value", p = (e) => !!e && !!e[r];
function m(e) {
	return !e || typeof e != "object" && typeof e != "function" ? !1 : _(e) || w(e) || !!e[n] || !!e[s]?.[n] || T(e) || E(e);
}
var h = a[c][s].toString(), g = /* @__PURE__ */ new WeakMap();
function _(e) {
	if (!e || !D(e)) return !1;
	let t = o(e);
	if (t === null || t === a[c]) return !0;
	let n = a.hasOwnProperty.call(t, s) && t[s];
	if (n === Object) return !0;
	if (!O(n)) return !1;
	let r = g.get(n);
	return r === void 0 && (r = Function.toString.call(n), g.set(n, r)), r === h;
}
function v(e, t, n = !0) {
	let r = y(e);
	if (r === 0) {
		let r = n ? Reflect.ownKeys(e) : a.keys(e);
		for (let n = 0; n < r.length; n++) {
			let i = r[n];
			t(i, e[i], e);
		}
	} else if (r === 1) for (let n = 0; n < e.length; n++) t(n, e[n], e);
	else e.forEach((n, r) => t(r, n, e));
}
function y(e) {
	let t = e[r];
	return t ? t.type_ : w(e) ? 1 : T(e) ? 2 : E(e) ? 3 : 0;
}
var b = (e, t, n = y(e)) => n === 2 ? e.has(t) : a[c].hasOwnProperty.call(e, t), x = (e, t, n = y(e)) => n === 2 ? e.get(t) : e[t], S = (e, t, n, r = y(e)) => {
	r === 2 ? e.set(t, n) : r === 3 ? e.add(n) : e[t] = n;
};
function C(e, t) {
	return e === t ? e !== 0 || 1 / e == 1 / t : e !== e && t !== t;
}
var w = Array.isArray, T = (e) => e instanceof Map, E = (e) => e instanceof Set, D = (e) => typeof e == "object", O = (e) => typeof e == "function", k = (e) => typeof e == "boolean";
function ee(e) {
	let t = +e;
	return Number.isInteger(t) && String(t) === e;
}
var A = (e) => e.copy_ || e.base_, te = (e) => e.modified_ ? e.copy_ : e.base_, ne = Array[c][Symbol.iterator];
function re(e, t) {
	if (T(e)) return new Map(e);
	if (E(e)) return new Set(e);
	if (w(e)) return a.isFrozen(e) && a.getPrototypeOf(e) === Array[c] && e[Symbol.iterator] === ne && (t !== !0 || !e.includes(void 0)) ? [...e] : Array[c].slice.call(e);
	let n = _(e);
	if (t === !0 || t === "class_only" && !n) {
		let t = a.getOwnPropertyDescriptors(e);
		delete t[r];
		let n = Reflect.ownKeys(t);
		for (let r = 0; r < n.length; r++) {
			let i = n[r], a = t[i];
			a[d] === !1 && (a[d] = !0, a[l] = !0), (a.get || a.set) && (t[i] = {
				[l]: !0,
				[d]: !0,
				[u]: a[u],
				[f]: e[i]
			});
		}
		return a.create(o(e), t);
	}
	{
		let t = o(e);
		if (t !== null && n) return { ...e };
		let r = a.create(t);
		return a.assign(r, e);
	}
}
function j(e, t = !1) {
	return se(e) || p(e) || !m(e) || (y(e) > 1 && a.defineProperties(e, {
		set: oe,
		add: oe,
		clear: oe,
		delete: oe
	}), a.freeze(e), t && v(e, ie, !1)), e;
}
function ie(e, t) {
	t !== null && (typeof t == "object" || typeof t == "function") && j(t, !0);
}
function ae() {
	i(2);
}
var oe = { [f]: ae };
function se(e) {
	return e === null || !D(e) || a.isFrozen(e);
}
var ce = "MapSet", le = "Patches", ue = "ArrayMethods", de = {};
function fe(e) {
	let t = de[e];
	return t || i(0, e), t;
}
var pe = (e) => !!de[e], me, he = () => me, ge = (e, t) => ({
	drafts_: [],
	parent_: e,
	immer_: t,
	canAutoFreeze_: !0,
	unfinalizedDrafts_: 0,
	handledSet_: void 0,
	processedForPatches_: void 0,
	mapSetPlugin_: pe(ce) ? fe(ce) : void 0,
	arrayMethodsPlugin_: pe(ue) ? fe(ue) : void 0
});
function _e(e, t) {
	t && (e.patchPlugin_ = fe(le), e.patches_ = [], e.inversePatches_ = [], e.patchListener_ = t);
}
function ve(e) {
	ye(e), e.drafts_.forEach(xe), e.drafts_ = null;
}
function ye(e) {
	e === me && (me = e.parent_);
}
var be = (e) => me = ge(me, e);
function xe(e) {
	e.type_ === 0 || e.type_ === 1 ? e.revoke_() : e.revoked_ = !0;
}
function Se(e, n) {
	n.unfinalizedDrafts_ = n.drafts_.length;
	let a = n.drafts_[0].draft_;
	if (e !== void 0 && e !== a) {
		a[r].modified_ && (ve(n), i(4)), m(e) && (e = Ce(n, e));
		let { patchPlugin_: t } = n;
		t && t.generateReplacementPatches_(a[r].base_, e, n);
	} else e = Ce(n, a);
	return we(n) && (Te(n), j(e, !0)), ve(n), n.patches_ && n.patchListener_(n.patches_, n.inversePatches_), e === t ? void 0 : e;
}
function Ce(e, t) {
	if (se(t)) return t;
	let n = t[r];
	if (!n) return Ie(t, e);
	if (!Ae(n, e)) return t;
	if (!n.modified_) return n.base_;
	if (!n.finalized_) {
		let { callbacks_: t } = n;
		if (t) for (; t.length > 0;) t.pop()(e);
		Pe(n, e);
	}
	return n.copy_;
}
var we = (e) => !e.parent_ && e.immer_.autoFreeze_ && e.canAutoFreeze_;
function Te(e) {
	let t = e.drafts_;
	for (let e = t.length - 1; e >= 0; e--) {
		let n = t[e], { copy_: r } = n;
		if (!n.modified_ || !r || se(r)) continue;
		if (!se(n.base_) || n.type_ === 3) {
			j(r, !0);
			continue;
		}
		let { assigned_: i } = n;
		if (n.type_ === 1 && n.allIndicesReassigned_) {
			if (Ee(i)) {
				j(r, !0);
				continue;
			}
		} else i && i.forEach((e, t) => {
			e && De(n, r, t) && j(x(r, t, n.type_), !0);
		});
		j(r);
	}
}
function Ee(e) {
	for (let [t, n] of e) if (n && t !== "length") return !0;
	return !1;
}
function De(e, t, n) {
	switch (e.type_) {
		case 2: return !0;
		case 1: return Oe(n);
		default: return typeof n == "string" && Object.prototype.propertyIsEnumerable.call(t, n);
	}
}
function Oe(e) {
	let t = +e;
	return t >>> 0 === t && "" + t == "" + e;
}
function ke(e) {
	e.finalized_ = !0, e.scope_.unfinalizedDrafts_--;
}
var Ae = (e, t) => e.scope_ === t, je = [];
function Me(e, t, n, r) {
	let i = A(e), a = e.type_;
	if (r !== void 0 && x(i, r, a) === t) {
		S(i, r, n, a);
		return;
	}
	if (!e.draftLocations_) {
		let t = e.draftLocations_ = /* @__PURE__ */ new Map();
		v(i, (e, n) => {
			if (p(n)) {
				let r = t.get(n) || [];
				r.push(e), t.set(n, r);
			}
		});
	}
	let o = e.draftLocations_.get(t) ?? je;
	for (let e of o) S(i, e, n, a);
}
function Ne(e, t, n) {
	e.callbacks_.push(function(r) {
		let i = t;
		if (!i || !Ae(i, r)) return;
		r.mapSetPlugin_?.fixSetContents(i);
		let a = te(i);
		Me(e, i.draft_ ?? i, a, n), Pe(i, r);
	});
}
function Pe(e, t) {
	if (e.modified_ && !e.finalized_ && (e.type_ === 3 || e.type_ === 1 && e.allIndicesReassigned_ || (e.assigned_?.size ?? 0) > 0)) {
		let { patchPlugin_: n } = t;
		if (n) {
			let r = n.getPath(e);
			r && n.generatePatches_(e, r, t);
		}
		ke(e);
	}
}
function Fe(e, t, n) {
	let { scope_: i } = e;
	if (p(n)) {
		let a = n[r];
		Ae(a, i) && a.callbacks_.push(function() {
			Ke(e), Me(e, n, te(a), t);
		});
	} else m(n) && e.callbacks_.push(function() {
		let r = A(e);
		e.type_ === 3 ? r.has(n) && Ie(n, i) : x(r, t, e.type_) === n && i.drafts_.length > 1 && (e.assigned_.get(t) ?? !1) === !0 && e.copy_ && Ie(x(e.copy_, t, e.type_), i);
	});
}
function Ie(e, t) {
	if (!t.immer_.autoFreeze_ && t.unfinalizedDrafts_ < 1) return e;
	let n = t.handledSet_ ??= /* @__PURE__ */ new Set();
	if (p(e) || n.has(e) || !m(e) || se(e)) return e;
	n.add(e);
	let i = y(e), a = i === 3 ? new Set(e) : e;
	return i === 3 && e.clear(), v(a, (n, a) => {
		if (a === null || typeof a != "object" && typeof a != "function") i === 3 && e.add(a);
		else if (p(a)) {
			let o = a[r];
			Ae(o, t) ? (S(e, n, te(o), i), ke(o)) : i === 3 && e.add(a);
		} else m(a) && Ie(a, t), i === 3 && e.add(a);
	}, t.immer_.shouldUseStrictIteration()), e;
}
function Le(e, t) {
	let n = w(e), r = {
		type_: +!!n,
		scope_: t ? t.scope_ : he(),
		modified_: !1,
		finalized_: !1,
		assigned_: void 0,
		parent_: t,
		base_: e,
		draft_: null,
		copy_: null,
		revoke_: null,
		isManual_: !1,
		callbacks_: void 0
	}, i = r, a = ze;
	n && (i = [r], a = Be);
	let { revoke: o, proxy: s } = Proxy.revocable(i, a);
	return r.draft_ = s, r.revoke_ = o, [s, r];
}
var Re = Object.prototype.hasOwnProperty, ze = {
	get(e, t) {
		if (t === r) return e;
		let n = e.scope_.arrayMethodsPlugin_, i = e.type_ === 1 && typeof t == "string";
		if (i && n?.isArrayOperationMethod(t)) return n.createMethodInterceptor(e, t);
		let a = A(e);
		if (!Re.call(a, t)) return Ue(e, a, t);
		let o = a[t];
		if (e.finalized_ || o === null || typeof o != "object" && typeof o != "function" || !m(o) || i && e.operationMethod && n?.isMutatingArrayMethod(e.operationMethod) && ee(t)) return o;
		if (o === Ve(e.base_, t) || He(e, t, o)) {
			Ke(e);
			let n = e.type_ === 1 ? +t : t, r = Je(e.scope_, o, e, n);
			return e.copy_[n] = r;
		}
		return o;
	},
	has(e, t) {
		return t in A(e);
	},
	ownKeys(e) {
		return Reflect.ownKeys(A(e));
	},
	set(e, t, n) {
		let i = A(e), a = Re.call(i, t) ? void 0 : We(i, t);
		if (a?.set) return a.set.call(e.draft_, n), !0;
		if (!e.modified_) {
			let i = Ve(A(e), t), a = i?.[r];
			if (a && a.base_ === n) return e.copy_[t] = n, e.assigned_.delete(t), !0;
			if (C(n, i) && (n !== void 0 || b(e.base_, t, e.type_))) return !0;
			Ke(e), Ge(e);
		}
		return e.copy_[t] === n && (n !== void 0 || b(e.copy_, t, e.type_)) || Number.isNaN(n) && Number.isNaN(e.copy_[t]) || (e.copy_[t] = n, e.assigned_.set(t, !0), Fe(e, t, n)), !0;
	},
	deleteProperty(e, t) {
		return Ke(e), Ve(e.base_, t) !== void 0 || t in e.base_ ? (e.assigned_.set(t, !1), Ge(e)) : e.assigned_.delete(t), e.copy_ && delete e.copy_[t], !0;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = A(e), r = Reflect.getOwnPropertyDescriptor(n, t);
		return r && {
			[d]: !0,
			[l]: e.type_ !== 1 || t !== "length",
			[u]: r[u],
			[f]: n[t]
		};
	},
	defineProperty() {
		i(11);
	},
	getPrototypeOf(e) {
		return o(e.base_);
	},
	setPrototypeOf() {
		i(12);
	}
}, Be = {
	get(e, t, n) {
		return ze.get(e[0], t, n);
	},
	has(e, t) {
		return t in A(e[0]);
	},
	ownKeys(e) {
		return Reflect.ownKeys(A(e[0]));
	},
	getOwnPropertyDescriptor(e, t) {
		return ze.getOwnPropertyDescriptor(e[0], t);
	},
	defineProperty() {
		i(11);
	},
	getPrototypeOf(e) {
		return o(e[0].base_);
	},
	setPrototypeOf() {
		i(12);
	}
};
Be.deleteProperty = function(e, t) {
	return Be.set.call(this, e, t, void 0);
}, Be.set = function(e, t, n) {
	return ze.set.call(this, e[0], t, n, e[0]);
};
function Ve(e, t) {
	let n = e[r];
	return (n ? A(n) : e)[t];
}
function He(e, t, n) {
	if (e.type_ !== 1 || !e.allIndicesReassigned_ || !m(n) || n[r]) return !1;
	let i = e;
	return (i.baseRefs_ ??= new Set(i.base_)).has(n);
}
function Ue(e, t, n) {
	let r = We(t, n);
	return r ? f in r ? r[f] : r.get?.call(e.draft_) : void 0;
}
function We(e, t) {
	if (!(t in e)) return;
	let n = o(e);
	for (; n;) {
		let e = Object.getOwnPropertyDescriptor(n, t);
		if (e) return e;
		n = o(n);
	}
}
function Ge(e) {
	e.modified_ || (e.modified_ = !0, e.parent_ && Ge(e.parent_));
}
function Ke(e) {
	e.copy_ ||= (e.assigned_ = /* @__PURE__ */ new Map(), re(e.base_, e.scope_.immer_.useStrictShallowCopy_));
}
var qe = class {
	constructor(e) {
		this.autoFreeze_ = !0, this.useStrictShallowCopy_ = !1, this.useStrictIteration_ = !1, this.produce = (e, n, r) => {
			if (O(e) && !O(n)) {
				let t = n;
				n = e;
				let r = this;
				return function(e = t, ...i) {
					return r.produce(e, (e) => n.call(this, e, ...i));
				};
			}
			O(n) || i(6), r !== void 0 && !O(r) && i(7);
			let a;
			if (m(e)) {
				let t = be(this), i = Je(t, e, void 0), o = !0;
				try {
					a = n(i), o = !1;
				} finally {
					o ? ve(t) : ye(t);
				}
				return _e(t, r), Se(a, t);
			}
			if (!e || !D(e)) {
				if (a = n(e), a === void 0 && (a = e), a === t && (a = void 0), this.autoFreeze_ && j(a, !0), r) {
					let t = [], n = [];
					fe(le).generateReplacementPatches_(e, a, {
						patches_: t,
						inversePatches_: n
					}), r(t, n);
				}
				return a;
			}
			i(1, e);
		}, this.produceWithPatches = (e, t) => {
			if (O(e)) return (t, ...n) => this.produceWithPatches(t, (t) => e(t, ...n));
			let n, r;
			return [
				this.produce(e, t, (e, t) => {
					n = e, r = t;
				}),
				n,
				r
			];
		}, k(e?.autoFreeze) && this.setAutoFreeze(e.autoFreeze);
		let n = e?.useStrictShallowCopy;
		(k(n) || n === "class_only") && this.setUseStrictShallowCopy(n), k(e?.useStrictIteration) && this.setUseStrictIteration(e.useStrictIteration);
	}
	createDraft(e) {
		m(e) || i(8), p(e) && (e = Ye(e));
		let t = be(this), n = Je(t, e, void 0);
		return n[r].isManual_ = !0, ye(t), n;
	}
	finishDraft(e, t) {
		let n = e && e[r];
		n && n.isManual_ || i(9);
		let { scope_: a } = n;
		return _e(a, t), Se(void 0, a);
	}
	setAutoFreeze(e) {
		this.autoFreeze_ = e;
	}
	setUseStrictShallowCopy(e) {
		this.useStrictShallowCopy_ = e;
	}
	setUseStrictIteration(e) {
		this.useStrictIteration_ = e;
	}
	shouldUseStrictIteration() {
		return this.useStrictIteration_;
	}
	applyPatches(e, t) {
		let n;
		for (n = t.length - 1; n >= 0; n--) {
			let r = t[n];
			if (r.path.length === 0 && r.op === "replace") {
				e = r.value;
				break;
			}
		}
		n > -1 && (t = t.slice(n + 1));
		let r = fe(le).applyPatches_;
		return p(e) ? r(e, t) : this.produce(e, (e) => r(e, t));
	}
};
function Je(e, t, n, r) {
	let [i, a] = T(t) ? fe(ce).proxyMap_(t, n) : E(t) ? fe(ce).proxySet_(t, n) : Le(t, n);
	return (n?.scope_ ?? he()).drafts_.push(a), a.callbacks_ = n?.callbacks_ ?? [], a.key_ = r, n && r !== void 0 ? Ne(n, a, r) : a.callbacks_.push(function(e) {
		e.mapSetPlugin_?.fixSetContents(a);
		let { patchPlugin_: t } = e;
		a.modified_ && t && t.generatePatches_(a, [], e);
	}), i;
}
function Ye(e) {
	return p(e) || i(10, e), Xe(e);
}
function Xe(e) {
	if (!m(e) || se(e)) return e;
	let t = e[r], n, i = !0;
	if (t) {
		if (!t.modified_) return t.base_;
		t.finalized_ = !0, n = re(e, t.scope_.immer_.useStrictShallowCopy_), i = t.scope_.immer_.shouldUseStrictIteration();
	} else n = re(e, !0);
	let a = n, o = E(n);
	o && (n = /* @__PURE__ */ new Set());
	let s = t && !o ? t.base_ : void 0;
	return v(a, (e, r) => {
		(s === void 0 || r !== x(s, e, t.type_)) && S(n, e, Xe(r));
	}, i), t && (t.finalized_ = !1), n;
}
globalThis.Iterator?.from;
var Ze = new qe().produce, Qe = {
	id: "hint.use",
	shape(e) {
		return typeof e.id == "string" && e.id !== "" ? null : "hint.use needs the \"id\" of a hint.";
	},
	check(e, t) {
		let n = e.marks?.hints ?? {};
		return t.id in n ? n[t.id] === null ? null : {
			code: "hint.used",
			why: "That hint is already open."
		} : {
			code: "hint.unknown",
			why: "This job has no such hint."
		};
	},
	apply(e, t) {
		return e.marks && (e.marks.hints[t.id] = e.clockMs), t.id;
	}
}, $e = {
	code: "hint.locked",
	why: "That hint is not open yet. Keep looking, or wait a little."
};
// ../engine/src/core/refs.ts
function et(e, t) {
	return `${e}:${t}`;
}
function M(e, t) {
	return `${e}:${t}`;
}
function tt(e, t) {
	return `${e}#${t}`;
}
function N(e) {
	let t = e.indexOf(":");
	return t <= 0 || t === e.length - 1 || e.indexOf(":", t + 1) !== -1 ? null : {
		part: e.slice(0, t),
		name: e.slice(t + 1)
	};
}
// ../engine/src/core/graph.ts
function P(e, t, n) {
	let r = e.parts[n];
	return r ? t.part(r.def) : void 0;
}
function F(e, t) {
	return e.kind === "cable" || t.lead === !0;
}
function nt(e) {
	return e.plugs.filter((t) => !F(e, t));
}
function rt(e) {
	let t = e.indexOf(":");
	return t === -1 ? {
		family: e,
		key: null
	} : {
		family: e.slice(0, t),
		key: e.slice(t + 1)
	};
}
function it(e, t) {
	return e.type === t.type || (t.accepts?.includes(e.type) ?? !1);
}
function at(e, t, n) {
	let r = rt(e.type), i = rt(t.type), a = n.connector(r.family), o = n.connector(i.family);
	if (r.family === i.family) {
		let e = (e, t) => (t === null ? void 0 : e?.keys?.[t]) ?? t ?? "unkeyed", n = e(a, r.key), s = e(o, i.key);
		return a?.mismatch ? a.mismatch.replaceAll("{plug}", n).replaceAll("{port}", s).replaceAll("{label}", t.label) : `This plug is keyed ${n} and ${t.label} is keyed ${s}, so it does not go in.`;
	}
	let s = a?.plug ?? `a ${e.type} plug`, c = o?.port ?? `a ${t.type} port`, l = a?.lookalikes?.[i.family];
	return `This is ${s}. ${t.label} is ${c}.${l ? ` ${l}` : ""}`;
}
function ot(e, t, n, r, i) {
	let a = P(e, t, r);
	if (a) for (let e of a.ports) {
		if (!e.covers?.includes(i)) continue;
		let t = n.inPort.get(M(r, e.id));
		if (t) return t;
	}
}
function st(e, t, n, r) {
	let i = r;
	for (let r = 0; i !== void 0 && r < 32; r += 1) {
		let r = n.seatOf.get(i);
		if (!r) return;
		let a = ot(e, t, n, r.port.part, r.port.port);
		if (a) return a;
		i = r.port.part;
	}
}
function ct(e, t, n) {
	let r = P(e, t, n);
	return r ? `The ${r.name}` : `"${n}"`;
}
function lt(e, t, n, r) {
	return P(e, t, n)?.ports.find((e) => e.id === r)?.label ?? r;
}
function ut(e, t) {
	return e?.plugs.find((e) => e.id === t)?.label ?? t;
}
// ../engine/src/core/view.ts
var dt = /* @__PURE__ */ new WeakMap();
function ft(e) {
	let t = dt.get(e);
	if (t) return t;
	let n = {
		bin: [],
		bench: [],
		inCase: []
	};
	for (let t of pt(e.parts)) {
		let r = e.parts[t];
		r && (r.at === "bin" ? n.bin.push(t) : r.at === "bench" ? n.bench.push(t) : n.inCase.push(t));
	}
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
	for (let t of pt(e.connections)) {
		let n = e.connections[t];
		if (n) {
			r.set(`${n.port.part}:${n.port.port}`, n), n.kind === "seat" && !a.has(n.plug.part) && a.set(n.plug.part, n);
			for (let e of [n.plug.part, n.port.part]) {
				let t = i.get(e);
				t ? t.push(n) : i.set(e, [n]);
			}
		}
	}
	let o = {
		where: n,
		inPort: r,
		ofPart: i,
		seatOf: a
	};
	return dt.set(e, o), o;
}
function pt(e) {
	return Object.keys(e).sort();
}
// ../engine/src/core/connect.ts
function mt(e, t, n, r, i) {
	let a = P(e, t, n), o = a?.plugs.find((e) => e.id === r), s = et(n, r);
	e.connections[s] = {
		uid: s,
		kind: a && o && F(a, o) ? "cable" : "seat",
		plug: {
			part: n,
			plug: r
		},
		port: {
			part: i.part,
			port: i.port
		},
		firm: "seated"
	}, vt(e, t);
}
function ht(e, t, n) {
	for (let t of pt(e.connections)) {
		let r = e.connections[t];
		r && r.kind === "seat" && r.plug.part === n && delete e.connections[t];
	}
	vt(e, t);
}
function gt(e, t, n, r) {
	delete e.connections[et(n, r)], vt(e, t);
}
function _t(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e, t) => {
		let r = n.get(e);
		r ? r.push(t) : n.set(e, [t]);
	};
	for (let t of pt(e.connections)) {
		let n = e.connections[t];
		n && (r(n.plug.part, n.port.part), r(n.port.part, n.plug.part));
	}
	let i = /* @__PURE__ */ new Set();
	for (let n of pt(e.parts)) {
		let r = e.parts[n];
		r && r.at !== "bin" && t.part(r.def)?.kind === "case" && i.add(n);
	}
	let a = /* @__PURE__ */ new Set(), o = [...i];
	for (; o.length > 0;) {
		let e = o.pop();
		for (let t of n.get(e) ?? []) a.has(t) || i.has(t) || (a.add(t), o.push(t));
	}
	let s = /* @__PURE__ */ new Map();
	for (let t of pt(e.parts)) {
		let n = e.parts[t];
		n && n.at !== "bin" && s.set(t, a.has(t) ? "in-case" : "bench");
	}
	return s;
}
function vt(e, t) {
	for (let [n, r] of _t(e, t)) {
		let t = e.parts[n];
		t && t.at !== r && (t.at = r);
	}
}
// ../engine/src/actions/cable.ts
function yt(e, t, n, r) {
	let i = P(e, t.catalog, n);
	if (!i) return {
		code: "part.unknown",
		why: `There is no part called "${n}" here.`
	};
	let a = i.plugs.find((e) => e.id === r);
	return a ? F(i, a) ? null : {
		code: "cable.not-a-wire",
		why: "That plug is not on a wire. Seat the part with part.seat."
	} : {
		code: "plug.unknown",
		why: `The ${i.name} has no plug called "${r}".`
	};
}
var bt = {
	id: "cable.connect",
	shape(e) {
		return typeof e.cable == "string" ? typeof e.end == "string" ? typeof e.port != "string" || !N(e.port) ? "cable.connect needs \"port\": where it goes, as \"<part uid>:<port id>\"." : null : "cable.connect needs \"end\": which plug of it." : "cable.connect needs \"cable\": the uid of the part the wire belongs to.";
	},
	check(e, t, n) {
		let r = N(t.port);
		return r ? yt(e, n, t.cable, t.end) ?? n.gate({
			do: "connect",
			part: t.cable,
			plug: t.end,
			to: {
				part: r.part,
				port: r.name
			}
		}) : {
			code: "action.malformed",
			why: "cable.connect needs \"port\" as \"<part uid>:<port id>\"."
		};
	},
	apply(e, t, n) {
		let r = N(t.port);
		return r && mt(e, n.catalog, t.cable, t.end, {
			part: r.part,
			port: r.name
		}), `${t.cable}:${t.end} in ${t.port}`;
	}
}, xt = {
	id: "cable.disconnect",
	shape(e) {
		return typeof e.cable == "string" ? typeof e.end == "string" ? null : "cable.disconnect needs \"end\": which plug of it." : "cable.disconnect needs \"cable\": the uid of the part the wire belongs to.";
	},
	check(e, t, n) {
		return yt(e, n, t.cable, t.end) ?? n.gate({
			do: "unplug",
			part: t.cable,
			plug: t.end
		});
	},
	apply(e, t, n) {
		return gt(e, n.catalog, t.cable, t.end), `${t.cable}:${t.end}`;
	}
};
// ../engine/src/core/log.ts
function St(e, t) {
	e.log.push(t), e.log.length > 200 && e.log.splice(0, e.log.length - 200);
}
// ../engine/src/core/gates.ts
function Ct(e, t, n, r) {
	for (let i of e) {
		let e = i.check(t, n, r);
		if (e) return e;
	}
	return null;
}
// ../engine/src/core/reduce.ts
function wt(e, t, n) {
	let r = { refused: {
		code: "action.malformed",
		why: "An action must be an object with a type."
	} };
	if (typeof t != "object" || !t || Array.isArray(t)) return r;
	let i = t, a = i.type;
	if (typeof a != "string") return r;
	let o = Hn.get(a);
	if (!o) return { refused: {
		code: "action.unknown",
		why: `This version of Rig has no action called "${a}".`
	} };
	let s = o.shape(i);
	if (s !== null) return { refused: {
		code: "action.malformed",
		why: s
	} };
	let c = ft(e), l = {
		catalog: n,
		view: c,
		gate: (t) => Ct(Pt(), e, t, {
			catalog: n,
			view: c
		})
	}, u = o.check(e, i, l);
	return u ? { refused: u } : {
		refused: null,
		type: a,
		record: i,
		handler: o
	};
}
function Tt(e, t, n) {
	return wt(e, t, n).refused;
}
function Et(e, t, n) {
	let r = wt(e, t, n);
	if (r.refused) return {
		machine: e,
		events: [],
		refused: r.refused
	};
	let { type: i, record: a, handler: o } = r, s = [];
	return {
		machine: Ze(e, (t) => {
			let r = o.apply(t, a, Ot(t, n, s, e));
			St(t, typeof r == "string" ? {
				atMs: t.clockMs,
				kind: "action",
				type: i,
				note: r
			} : {
				atMs: t.clockMs,
				kind: "action",
				type: i
			});
		}),
		events: s
	};
}
function Dt(e, t) {
	let n = [];
	return {
		machine: Ze(e, (r) => {
			r.clockMs += 100;
			let i = Ot(r, t, n, e);
			for (let e of jt()) e.step(r, i);
		}),
		events: n
	};
}
function Ot(e, t, n, r) {
	return {
		catalog: t,
		before: r,
		view: ft(r),
		emit(t, r) {
			let i = JSON.parse(JSON.stringify(r));
			n.push({
				...i,
				type: t,
				atMs: e.clockMs
			});
		}
	};
}
var kt = [], At = -1;
function jt() {
	return At !== Gn.revision && (kt = Gn.all().sort((e, t) => e.order - t.order || (e.id < t.id ? -1 : +(e.id > t.id))), At = Gn.revision), kt;
}
var Mt = [], Nt = -1;
function Pt() {
	return Nt !== Un.revision && (Mt = Un.all().sort((e, t) => e.order - t.order || (e.id < t.id ? -1 : +(e.id > t.id))), Nt = Un.revision), Mt;
}
function Ft() {
	return Pt();
}
// ../engine/src/core/wiring.ts
var It = /* @__PURE__ */ new WeakMap();
function Lt(e, t, n) {
	let r = It.get(e.connections);
	if (r?.parts === e.parts) return r.wiring;
	let i = (n) => t.part(e.parts[n]?.def ?? ""), a = pt(e.parts).filter((t) => e.parts[t]?.at !== "bin"), o = (e) => a.filter((t) => i(t)?.kind === e), s = (t) => e.parts[t]?.health === "ok", c = (e) => rt(e.type).family, l = (e, t) => n.inPort.get(M(e, t)), u = (e) => e !== void 0 && e.firm === "seated", d = (t, n) => {
		let r = l(t, n);
		if (!u(r) || i(r.plug.part)?.kind !== "cable") return null;
		let a = i(r.plug.part)?.plugs.find((e) => e.id !== r.plug.plug), o = a ? e.connections[`${r.plug.part}:${a.id}`] : void 0;
		return u(o) && s(r.plug.part) ? {
			part: o.port.part,
			port: o.port.port
		} : null;
	}, f = o("board")[0] ?? null, p = f ? i(f) : void 0, m = (e) => (p?.ports ?? []).filter((t) => c(t) === e), h = (e) => f === null ? [] : m(e).flatMap((e) => {
		let t = l(f, e.id);
		return u(t) ? [{
			port: e,
			c: t
		}] : [];
	}), g = null;
	if (f) for (let e of m("atx24")) {
		let t = d(f, e.id);
		t && i(t.part)?.kind === "psu" && (g = t.part);
	}
	let _ = (e, t) => {
		let n = d(e, t);
		return n !== null && g !== null && n.part === g;
	}, v = h("socket")[0]?.c.plug.part ?? null, y = f !== null && m("eps8").some((e) => _(f, e.id)), b = h("dimm").map(({ port: e, c: t }) => ({
		part: t.plug.part,
		port: e.id,
		working: s(t.plug.part)
	})), x = null, S = h("pcie-x16").find(({ c: e }) => i(e.plug.part)?.kind === "gpu");
	if (S) {
		let e = i(S.c.plug.part), t = (e?.ports ?? []).filter((e) => c(e) === "pcie8"), n = e?.props.needsPowerCable === !0;
		x = {
			part: S.c.plug.part,
			powered: s(S.c.plug.part) && (!n || t.some((e) => _(S.c.plug.part, e.id)))
		};
	}
	let C = null, w = h("cooler")[0];
	if (w && v) {
		let e = w.c.plug.part, t = (i(v)?.ports ?? []).some((e) => c(e) === "paste" && u(l(v, e.id))), r = (n.ofPart.get(e) ?? []).find((t) => t.kind === "cable" && t.plug.part === e && t.port.part === f), a = r ? p?.ports.find((e) => e.id === r.port.port) : void 0;
		C = {
			part: e,
			paste: t,
			fanIn: a ? p?.props.cpuFanHeader === a.id ? "cpu" : "other" : null
		};
	}
	let T = o("storage").map((e) => {
		let t = i(e), r = n.seatOf.get(e), a = r && r.port.part === f ? p?.ports.find((e) => e.id === r.port.port) : void 0;
		if (a && c(a) === "m2") {
			let n = t?.plugs.find((e) => e.id === r?.plug.plug)?.protocol;
			return n !== void 0 && (a.protocols ?? []).includes(n) ? {
				part: e,
				detected: !0
			} : {
				part: e,
				detected: !1,
				why: "protocol"
			};
		}
		let o = (t?.ports ?? []).filter((e) => c(e) === "sata-data"), s = (t?.ports ?? []).filter((e) => c(e) === "sata-power"), l = o.some((t) => {
			let n = d(e, t.id);
			return n !== null && n.part === f;
		});
		return s.some((t) => _(e, t.id)) ? l ? {
			part: e,
			detected: !0
		} : {
			part: e,
			detected: !1,
			why: "no-data"
		} : {
			part: e,
			detected: !1,
			why: "no-power"
		};
	}), E = h("fp-header").some(({ c: e }) => i(e.plug.part)?.kind === "case"), D = h("cr2032").some(({ c: e }) => s(e.plug.part)), O = [...new Set(h("fan4").map(({ c: e }) => e.plug.part))], k = null;
	if (x?.powered) {
		let e = i(x.part)?.ports.find((e) => c(e) === "hdmi");
		k = e ? M(x.part, e.id) : null;
	} else if (!x && v && f && i(v)?.props.graphics === !0) {
		let e = m("hdmi")[0];
		k = e ? M(f, e.id) : null;
	}
	let ee = null, A = o("monitor")[0];
	if (A) {
		let e = i(A)?.ports.find((e) => c(e) === "hdmi"), t = e ? d(A, e.id) : null;
		ee = {
			part: A,
			on: t ? M(t.part, t.port) : null
		};
	}
	let te = {
		board: f,
		psu: g,
		cpu: v,
		memory: b,
		gpu: x,
		cooler: C,
		drives: T,
		frontPanel: E,
		battery: D,
		cpuPower: y,
		output: k,
		monitor: ee,
		fans: O
	};
	return It.set(e.connections, {
		parts: e.parts,
		wiring: te
	}), te;
}
// ../engine/src/core/rng.ts
function Rt(e) {
	return Math.trunc(e) >>> 0;
}
function zt() {
	return {
		table: "none",
		partitions: [],
		health: {
			hours: 0,
			reallocated: 0,
			crcErrors: 0
		}
	};
}
function Bt() {
	return {
		cmosOk: !0,
		bootOrder: [],
		dateTime: "2026-01-01T08:00:00",
		memoryProfile: "default",
		fanCurve: "normal",
		setupOnNextBoot: !1
	};
}
function Vt(e, t, n) {
	let r = {};
	for (let t of e.start.parts) r[t.uid] = {
		uid: t.uid,
		def: t.def,
		at: t.at === "bin" ? "bin" : "bench",
		health: "ok"
	};
	let i = /* @__PURE__ */ new Map();
	for (let t of e.bin ?? []) {
		let e = (i.get(t) ?? 0) + 1;
		i.set(t, e);
		let n = tt(t, e);
		r[n] = {
			uid: n,
			def: t,
			at: "bin",
			health: "ok"
		};
	}
	let a = Rt(n ?? e.seed ?? 1), o = {};
	for (let t of e.goals) o[t.id] = "open";
	let s = {};
	for (let t of e.hints ?? []) s[t.id] = null;
	let c = e.goals.length > 0 || (e.hints ?? []).length > 0, l = {};
	for (let n of Object.keys(r).sort()) t.part(r[n]?.def ?? "")?.kind === "storage" && (l[n] = {
		...zt(),
		...e.start.disks?.[n]
	});
	return {
		schema: 1,
		catalog: t.version,
		seed: a,
		rng: a,
		clockMs: 0,
		parts: r,
		connections: {},
		power: {
			button: "up",
			psu: "off",
			switch: e.start.power?.switch ?? "off"
		},
		thermal: {},
		boot: {
			phase: "off",
			sinceMs: 0,
			leds: {},
			screen: { kind: "off" }
		},
		firmware: {
			...Bt(),
			...e.start.firmware
		},
		disks: l,
		os: null,
		faults: [],
		goals: o,
		...c ? { marks: {
			met: {},
			hints: s
		} } : {},
		log: []
	};
}
function Ht(e, t, n) {
	let r = Vt(e, t, n);
	for (let [n, i] of e.start.connect) {
		let e = N(n), a = N(i);
		e && a && mt(r, t, e.part, e.name, {
			part: a.part,
			port: a.name
		});
	}
	vt(r, t);
	for (let n of e.faults) Kn.get(n.kind)?.apply(r, n.params ? {
		target: n.target,
		params: n.params
	} : { target: n.target }, { catalog: t }), r.faults.push(n.params ? {
		id: n.id,
		kind: n.kind,
		target: n.target,
		params: n.params
	} : {
		id: n.id,
		kind: n.kind,
		target: n.target
	});
	return qt(r, t, Lt(r, t, ft(r))) && (r.power.psu = "standby"), r;
}
function Ut(e, t, n) {
	let r = [], i = Vt(e, t);
	return e.start.connect.forEach(([e, a], o) => {
		let s = N(e), c = N(a);
		if (!s || !c) return;
		let l = {
			do: "connect",
			part: s.part,
			plug: s.name,
			to: {
				part: c.part,
				port: c.name
			}
		}, u = Ct(Ft(), i, l, {
			catalog: t,
			view: ft(i)
		});
		u ? r.push({
			where: `${n}.connect[${o}] ["${e}", "${a}"]`,
			what: `cannot be done by hand at this point in the list: ${u.why}`
		}) : i = Ze(i, (e) => {
			mt(e, t, l.part, l.plug, l.to);
		});
	}), r;
}
// ../engine/src/systems/running.ts
var Wt = {
	power: 300,
	cpu: 500,
	memory: 800,
	video: 500,
	devices: 1200,
	select: 300,
	loader: 600,
	os: 3e3
};
function Gt(e, t, n, r) {
	let i = (n.board ? t.catalog.part(e.parts[n.board]?.def ?? "") : void 0)?.props.bootMs?.[r];
	return typeof i == "number" ? i : Wt[r] ?? 0;
}
var Kt = (e) => e.boot.phase !== "off";
function qt(e, t, n) {
	let r = n.psu ?? Object.keys(e.parts).sort().find((n) => e.parts[n]?.at !== "bin" && t.part(e.parts[n]?.def ?? "")?.kind === "psu");
	return r !== void 0 && e.parts[r]?.health === "ok" && e.power.switch === "on";
}
function I(e, t, n) {
	let r = e.boot.phase;
	e.boot.phase = n, e.boot.sinceMs = e.clockMs, t.emit("phase", {
		from: r,
		to: n
	});
}
function Jt(e, t, n, r) {
	(e.boot.leds[n] ?? !1) !== r && (r ? e.boot.leds[n] = !0 : delete e.boot.leds[n], t.emit("led", {
		led: n,
		on: r
	}));
}
function Yt(e, t, n, r) {
	if (!Kt(e)) return;
	let i = e.boot.phase;
	for (let n of Object.keys(e.boot.leds)) Jt(e, t, n, !1);
	delete e.boot.beeps, e.boot.screen = { kind: "off" }, r ? e.boot.halted = {
		at: i,
		code: r
	} : delete e.boot.halted, I(e, t, "off"), e.power.psu === "on" && (e.power.psu = "standby"), t.emit("shutdown", { reason: n }), St(e, {
		atMs: e.clockMs,
		kind: "event",
		type: "shutdown",
		note: r ?? n
	});
}
function Xt(e) {
	e.firmware = {
		...Bt(),
		cmosOk: !1,
		setupOnNextBoot: !0
	};
}
// ../engine/src/actions/firmware.ts
var Zt = /* @__PURE__ */ new Set([
	"power",
	"cpu",
	"memory",
	"video",
	"devices"
]), Qt = {
	code: "firmware.not-open",
	why: "The firmware setup is not open. Start the machine and press the setup key while it starts."
}, $t = {
	id: "firmware.enter",
	shape: () => null,
	check(e) {
		return e.boot.phase === "off" ? {
			code: "firmware.off",
			why: "The machine is off. Start it, then press the setup key."
		} : Zt.has(e.boot.phase) ? null : {
			code: "firmware.too-late",
			why: "It is too late for the setup key. Restart the machine and press it sooner."
		};
	},
	apply(e) {
		e.firmware.setupOnNextBoot = !0;
	}
}, en = {
	id: "firmware.set",
	shape(e) {
		let { key: t, value: n } = e;
		return t === "bootOrder" ? Array.isArray(n) && n.every((e) => typeof e == "string") ? null : "firmware.set bootOrder needs a list of part uids." : t === "fanCurve" ? n === "quiet" || n === "normal" || n === "full" ? null : "firmware.set fanCurve needs \"quiet\", \"normal\" or \"full\"." : t === "memoryProfile" ? n === "default" || n === "fast" ? null : "firmware.set memoryProfile needs \"default\" or \"fast\"." : "firmware.set needs \"key\": bootOrder, fanCurve or memoryProfile.";
	},
	check(e, t, n) {
		if (e.boot.phase !== "setup") return Qt;
		if (t.key === "bootOrder") {
			let r = t.value.find((t) => n.catalog.part(e.parts[t]?.def ?? "")?.kind !== "storage");
			if (r !== void 0) return {
				code: "firmware.not-a-drive",
				why: `"${r}" is not a drive in this machine.`
			};
		}
		return null;
	},
	apply(e, t) {
		return t.key === "bootOrder" ? e.firmware.bootOrder = [...t.value] : t.key === "fanCurve" ? e.firmware.fanCurve = t.value : e.firmware.memoryProfile = t.value, t.key;
	}
}, tn = {
	id: "firmware.exit",
	shape: () => null,
	check: (e) => e.boot.phase === "setup" ? null : Qt,
	apply(e, t, n) {
		I(e, n, "select");
	}
};
// ../engine/src/actions/power.ts
function nn(e, t) {
	return pt(e.parts).some((n) => e.parts[n]?.at !== "bin" && t.catalog.part(e.parts[n]?.def ?? "")?.kind === "case") ? null : {
		code: "power.no-button",
		why: "There is no power button: the button is on the case, and no case is on the bench."
	};
}
var rn = {
	id: "power.press",
	shape: () => null,
	check: (e, t, n) => nn(e, n),
	apply(e, t, n) {
		let r = Lt(n.before, n.catalog, n.view);
		return Kt(e) ? (r.frontPanel && Yt(e, n, "user"), "off") : (delete e.boot.halted, r.frontPanel ? e.power.psu === "tripped" ? e.boot.halted = {
			at: "off",
			code: "power.overload"
		} : qt(e, n.catalog, r) ? (e.power.psu = "standby", I(e, n, "power")) : e.boot.halted = {
			at: "off",
			code: e.power.switch === "off" ? "power.switch-off" : "power.psu-dead"
		} : e.boot.halted = {
			at: "off",
			code: "power.no-front-panel"
		}, "on");
	}
}, an = {
	id: "power.hold",
	shape: () => null,
	check(e, t, n) {
		return nn(e, n) ?? (Kt(e) ? null : {
			code: "power.already-off",
			why: "The machine is already off."
		});
	},
	apply(e, t, n) {
		Lt(n.before, n.catalog, n.view).frontPanel && Yt(e, n, "user");
	}
}, on = {
	id: "dead-part",
	cause: "The part is dead.",
	apply(e, t) {
		let n = e.parts[t.target];
		n && (n.health = "dead");
	}
}, sn = "Nothing happens when the power button is pressed.", cn = {
	id: "power",
	check(e, { wiring: t }) {
		let n = [];
		return t.frontPanel || n.push({
			code: "power.no-front-panel",
			severity: "blocks",
			parts: t.board ? [t.board] : [],
			symptom: sn,
			cause: "The case's front-panel lead is not on the board's front-panel header, so the power button is connected to nothing."
		}), e.power.switch === "off" && n.push({
			code: "power.switch-off",
			severity: "blocks",
			parts: t.psu ? [t.psu] : [],
			symptom: sn,
			cause: "The power supply's switch is off."
		}), t.board && !t.psu && n.push({
			code: "power.no-24pin",
			severity: "blocks",
			parts: [t.board],
			symptom: "Nothing happens, or the power supply fan twitches and stops.",
			cause: "The 24-pin motherboard power cable does not join the power supply to the board."
		}), t.psu && e.parts[t.psu]?.health !== "ok" && n.push({
			code: "power.psu-dead",
			severity: "blocks",
			parts: t.psu ? [t.psu] : [],
			symptom: sn,
			cause: "The power supply is dead."
		}), n;
	}
}, ln = {
	id: "cpu",
	check(e, { wiring: t }) {
		if (!t.board) return [];
		let n = "Fans spin, the CPU debug LED stays lit and the screen stays dark.";
		return t.cpu ? e.parts[t.cpu]?.health === "ok" ? t.cpuPower ? [] : [{
			code: "cpu.no-power",
			severity: "blocks",
			parts: [t.board],
			symptom: n,
			cause: "The 8-pin CPU power cable does not join the power supply to the board's CPU power header."
		}] : [{
			code: "cpu.dead",
			severity: "blocks",
			parts: [t.cpu],
			symptom: n,
			cause: "The processor is dead."
		}] : [{
			code: "cpu.missing",
			severity: "blocks",
			parts: [t.board],
			symptom: n,
			cause: "There is no processor in the socket."
		}];
	}
}, un = {
	id: "memory",
	check(e, { wiring: t, catalog: n }) {
		if (!t.board) return [];
		if (t.memory.filter((e) => e.working).length === 0) return [{
			code: "memory.none",
			severity: "blocks",
			parts: t.memory.length > 0 ? t.memory.map((e) => e.part) : [t.board],
			symptom: "Fans spin, the DRAM debug LED stays lit, the board beeps and the screen stays dark.",
			cause: t.memory.length > 0 ? "No memory stick in the board works." : "There is no memory in the board."
		}];
		let r = n.part(e.parts[t.board]?.def ?? "")?.props.memory?.slotOrder ?? [], i = new Set(r.slice(0, t.memory.length));
		return r.length > 0 && t.memory.some((e) => !i.has(e.port)) ? [{
			code: "memory.slot-order",
			severity: "warns",
			parts: t.memory.map((e) => e.part),
			symptom: "The machine works. Memory may run slower than it could.",
			cause: "The memory is not in the slots the board's manual says to fill first."
		}] : [];
	}
}, dn = {
	id: "video",
	check(e, { wiring: t }) {
		if (!t.board || !t.cpu) return [];
		let n = [], r = "Fans spin, the VGA debug LED stays lit, the board beeps and the screen stays dark.";
		return t.gpu && !t.gpu.powered ? n.push({
			code: "video.gpu-no-power",
			severity: "blocks",
			parts: [t.gpu.part],
			symptom: r,
			cause: "The graphics card has no PCIe power cable from the power supply, or the card is dead."
		}) : t.output || n.push({
			code: "video.none",
			severity: "blocks",
			parts: [t.cpu],
			symptom: r,
			cause: "There is no graphics card, and this processor has no graphics of its own."
		}), t.monitor && t.output && t.monitor.on !== t.output && n.push({
			code: t.monitor.on ? "display.wrong-output" : "display.no-cable",
			severity: "warns",
			parts: [t.monitor.part],
			symptom: "The machine runs, but the monitor says there is no signal.",
			cause: t.monitor.on ? "The monitor is cabled to an output that is not in use. With a graphics card installed, the picture comes from the card." : "The monitor is not cabled to the machine."
		}), n;
	}
}, fn = {
	id: "storage",
	check(e, { wiring: t }) {
		let n = [], r = {
			"no-power": "The drive has no power cable from the power supply.",
			"no-data": "The drive has no data cable to the board.",
			protocol: "The drive is in a slot that does not speak its protocol: a SATA M.2 drive in an NVMe-only slot."
		};
		for (let e of t.drives) !e.detected && e.why && n.push({
			code: `storage.${e.why}`,
			severity: "warns",
			parts: [e.part],
			symptom: "The drive does not appear in the firmware or the operating system.",
			cause: r[e.why]
		});
		let i = t.drives.some((t) => t.detected && e.disks[t.part]?.partitions.some((e) => e.role === "efi" && e.loader?.ok === !0));
		if (t.board && !i) {
			let e = t.drives.filter((e) => e.detected).map((e) => e.part);
			n.push({
				code: "boot.no-device",
				severity: "blocks",
				parts: e.length > 0 ? e : [t.board],
				symptom: "The machine starts, then the screen says there is no bootable device. The BOOT debug LED stays lit.",
				cause: e.length > 0 ? "No drive the firmware can see has an operating system on it." : "The firmware cannot see any drive."
			});
		}
		return n;
	}
}, pn = {
	id: "thermal",
	check(e, { wiring: t }) {
		if (!t.cpu) return [];
		if (!t.cooler) return [{
			code: "thermal.no-cooler",
			severity: "degrades",
			parts: [t.cpu],
			symptom: "The machine starts, then shuts itself off within seconds.",
			cause: "There is no cooler on the processor. It overheats and the board cuts the power."
		}];
		let n = [];
		return t.cooler.paste || n.push({
			code: "thermal.no-paste",
			severity: "degrades",
			parts: [t.cooler.part],
			symptom: "The machine works, but slows down after a few minutes of hard work.",
			cause: "There is no thermal paste between the processor and the cooler."
		}), t.cooler.fanIn === null ? n.push({
			code: "thermal.no-fan",
			severity: "degrades",
			parts: [t.cooler.part],
			symptom: "The cooler fan does not spin. The machine shuts itself off after a few minutes.",
			cause: "The cooler's fan lead is not plugged into the board."
		}) : t.cooler.fanIn === "other" && n.push({
			code: "thermal.fan-header",
			severity: "warns",
			parts: [t.cooler.part],
			symptom: "The machine works. The cooler fan does not speed up when the processor gets hot.",
			cause: "The cooler's fan lead is on a system fan header, not the CPU fan header."
		}), n;
	}
};
// ../engine/src/systems/boot.ts
function mn(e, t, n, r) {
	e.boot.halted = {
		at: e.boot.phase,
		code: n.code
	}, r && (e.boot.beeps = r, t.emit("beep", { pattern: r })), I(e, t, "halted"), St(e, {
		atMs: e.clockMs,
		kind: "event",
		type: "halted",
		note: n.code
	});
}
function hn(e, t) {
	let n = t.drives.filter((e) => e.detected).map((e) => e.part), r = e.firmware.bootOrder.filter((e) => n.includes(e));
	return [...r, ...n.filter((e) => !r.includes(e))];
}
function gn(e, t, n, r) {
	let i = (n) => n ? t.catalog.part(e.parts[n]?.def ?? "")?.name ?? n : "none", a = n.memory.filter((e) => e.working).reduce((n, r) => n + Number(t.catalog.part(e.parts[r.part]?.def ?? "")?.props.sizeGB ?? 0), 0), o = [
		`${i(n.board)} firmware`,
		`Processor: ${i(n.cpu)}`,
		`Memory: ${a} GB`
	];
	if (r) {
		let t = hn(e, n);
		o.push(t.length > 0 ? `Drives: ${t.map(i).join(", ")}` : "Drives: none found"), e.firmware.cmosOk || o.push("Settings were reset to defaults. Check the battery."), o.push("Press the setup key to enter setup.");
	}
	return o;
}
var _n = {
	id: "boot",
	order: 20,
	step(e, t) {
		let n = e.boot;
		if (n.phase === "off" || n.phase === "halted" || n.phase === "desktop" || n.phase === "setup") return;
		let { before: r, catalog: i } = t, a = Lt(r, i, t.view);
		if (e.clockMs - n.sinceMs < Gt(e, t, a, n.phase)) return;
		let o = Yn(r, i), s = (a.board ? i.part(r.parts[a.board]?.def ?? "") : void 0)?.props.beeps ?? {}, c = (e) => {
			n.screen = e, t.emit("screen", { screen: e });
		};
		switch (n.phase) {
			case "power": {
				let r = Xn(o, "power.");
				if (r) {
					n.halted = {
						at: "power",
						code: r.code
					}, I(e, t, "off"), St(e, {
						atMs: e.clockMs,
						kind: "event",
						type: "halted",
						note: r.code
					});
					return;
				}
				e.power.psu = "on", Jt(e, t, "cpu", !0), I(e, t, "cpu");
				return;
			}
			case "cpu": {
				let n = Xn(o, "cpu.");
				if (n) return mn(e, t, n);
				Jt(e, t, "cpu", !1), Jt(e, t, "dram", !0), I(e, t, "memory");
				return;
			}
			case "memory": {
				let n = Xn(o, "memory.");
				if (n) return mn(e, t, n, s.memory);
				Jt(e, t, "dram", !1), Jt(e, t, "vga", !0), I(e, t, "video");
				return;
			}
			case "video": {
				let n = Xn(o, "video.");
				if (n) return mn(e, t, n, s.video);
				Jt(e, t, "vga", !1), Jt(e, t, "boot", !0), c({
					kind: "post",
					lines: gn(r, t, a, !1)
				}), I(e, t, "devices");
				return;
			}
			case "devices":
				if (c({
					kind: "post",
					lines: gn(r, t, a, !0)
				}), e.firmware.setupOnNextBoot) {
					e.firmware.setupOnNextBoot = !1, c({
						kind: "setup",
						page: "main",
						cursor: ""
					}), I(e, t, "setup");
					return;
				}
				I(e, t, "select");
				return;
			case "select": {
				let n = Xn(o, "boot.");
				if (n) return c({ kind: "no-boot" }), mn(e, t, n);
				Jt(e, t, "boot", !1), I(e, t, "loader");
				return;
			}
			case "loader":
				c({ kind: "os-boot" }), I(e, t, "os");
				return;
			case "os":
				c({ kind: "desktop" }), I(e, t, "desktop"), St(e, {
					atMs: e.clockMs,
					kind: "event",
					type: "desktop"
				});
				return;
			default: return;
		}
	}
};
// ../engine/src/model/catalog.ts
function vn(e) {
	return e !== void 0 && "ratedW" in e;
}
// ../engine/src/systems/heat.ts
var yn = {
	roomC: 25,
	noPasteFactor: .25,
	noFanFactor: .1
}, bn = /* @__PURE__ */ new Set([
	"power",
	"cpu",
	"memory",
	"video",
	"devices",
	"select",
	"loader",
	"os"
]), xn = {
	id: "heat",
	order: 30,
	step(e, t) {
		let { before: n, catalog: r } = t, i = Lt(n, r, t.view), a = r.catalog.environment ?? yn;
		for (let t of Object.keys(e.thermal).sort()) {
			let o = r.part(n.parts[t]?.def ?? "");
			if (t === i.cpu || o?.kind !== "cpu") continue;
			let s = e.thermal[t] ?? a.roomC, c = s - .1 * (o.thermal?.coolingWPerC ?? .05) * (s - a.roomC) / (o.thermal?.capacityJPerC ?? 8);
			c - a.roomC < .01 && c - a.roomC > -.01 ? delete e.thermal[t] : e.thermal[t] = c;
		}
		if (!i.cpu) return;
		let o = r.part(n.parts[i.cpu]?.def ?? ""), s = i.cooler ? r.part(n.parts[i.cooler.part]?.def ?? "") : void 0, c = Kt(e) && e.boot.phase !== "power", l = o?.thermal?.coolingWPerC ?? .05, u = o?.thermal?.capacityJPerC ?? 8;
		if (i.cooler && s) {
			let e = c && i.cooler.fanIn !== null;
			l = (s.thermal?.coolingWPerC ?? 1) * (i.cooler.paste ? 1 : a.noPasteFactor) * (e ? 1 : a.noFanFactor), u += s.thermal?.capacityJPerC ?? 0;
		}
		let d = o?.power && !vn(o.power) ? o.power : {
			idleW: 0,
			loadW: 0
		}, f = c ? bn.has(e.boot.phase) ? d.loadW : d.idleW : 0, p = e.thermal[i.cpu] ?? a.roomC, m = p + .1 * (f - l * (p - a.roomC)) / u;
		!c && m - a.roomC < .01 && m - a.roomC > -.01 && (m = a.roomC), (m !== p || e.thermal[i.cpu] === void 0) && (e.thermal[i.cpu] = m);
		let h = o?.thermal?.maxC;
		c && h !== void 0 && m > h && Yt(e, t, "thermal", "thermal.shutdown");
	}
}, Sn = {
	id: "power",
	order: 10,
	step(e, t) {
		let { before: n, catalog: r } = t, i = Lt(n, r, t.view);
		if (!qt(e, r, i)) {
			e.power.psu !== "off" && (Yt(e, t, "power", "power.lost"), e.power.psu = "off", i.battery || Xt(e));
			return;
		}
		if (e.power.psu === "off" && (e.power.psu = "standby"), !Kt(e) || e.boot.phase === "power") return;
		if (!i.psu) {
			Yt(e, t, "power", "power.lost");
			return;
		}
		let a = r.part(n.parts[i.psu]?.def ?? "")?.power, o = 0;
		for (let e of pt(n.parts)) {
			let i = n.parts[e], a = i && i.at !== "bin" ? r.part(i.def)?.power : void 0;
			a && !vn(a) && t.view.ofPart.has(e) && (o += a.loadW);
		}
		vn(a) && o > a.ratedW && (Yt(e, t, "power", "power.overload"), e.power.psu = "tripped");
	}
}, Cn = {
	id: "part.remove",
	shape(e) {
		return typeof e.part == "string" ? null : "part.remove needs \"part\": the uid of the part to lift out.";
	},
	check(e, t, n) {
		return n.gate({
			do: "remove",
			part: t.part
		});
	},
	apply(e, t, n) {
		return ht(e, n.catalog, t.part), t.part;
	}
}, wn = {
	id: "part.seat",
	shape(e) {
		return typeof e.part == "string" ? typeof e.port != "string" || !N(e.port) ? "part.seat needs \"port\": where it goes, as \"<part uid>:<port id>\"." : e.plug !== void 0 && typeof e.plug != "string" ? "part.seat's \"plug\" must be a plug id." : null : "part.seat needs \"part\": the uid of the part to seat.";
	},
	check(e, t, n) {
		let r = P(e, n.catalog, t.part);
		if (!r) return {
			code: "part.unknown",
			why: `There is no part called "${t.part}" here.`
		};
		let i = Tn(r, t.plug);
		if (typeof i != "string") return i.refused(ct(e, n.catalog, t.part));
		let a = N(t.port);
		return a ? n.gate({
			do: "connect",
			part: t.part,
			plug: i,
			to: {
				part: a.part,
				port: a.name
			}
		}) : {
			code: "action.malformed",
			why: "part.seat needs \"port\" as \"<part uid>:<port id>\"."
		};
	},
	apply(e, t, n) {
		let r = P(e, n.catalog, t.part), i = r ? Tn(r, t.plug) : null, a = N(t.port);
		return typeof i == "string" && a && mt(e, n.catalog, t.part, i, {
			part: a.part,
			port: a.name
		}), `${t.part} in ${t.port}`;
	}
};
function Tn(e, t) {
	if (t !== void 0) {
		let n = e.plugs.find((e) => e.id === t);
		return n && F(e, n) ? { refused: () => ({
			code: "seat.is-wire",
			why: "That plug is on a wire. Plug it in with cable.connect."
		}) } : t;
	}
	let n = nt(e);
	return n.length === 1 && n[0] ? n[0].id : n.length === 0 ? { refused: (e) => ({
		code: "seat.no-plug",
		why: `${e} does not seat in anything.`
	}) } : { refused: (e) => ({
		code: "seat.which-plug",
		why: `${e} has more than one plug. Say which one.`
	}) };
}
// ../engine/src/actions/part-take.ts
var En = {
	id: "part.take",
	shape(e) {
		return typeof e.part == "string" ? null : "part.take needs \"part\": the uid of the part to take.";
	},
	check(e, t) {
		let n = e.parts[t.part];
		return n ? n.at === "bin" ? null : {
			code: "part.not-in-bin",
			why: "That part is already out of the tray."
		} : {
			code: "part.unknown",
			why: `There is no part called "${t.part}" here.`
		};
	},
	apply(e, t) {
		let n = e.parts[t.part];
		return n && (n.at = "bench"), t.part;
	}
};
// ../engine/src/actions/paste-apply.ts
function Dn(e, t, n, r) {
	let i = P(e, t, n), a = P(e, t, r), o = i ? nt(i)[0] : void 0;
	if (!o || !a) return null;
	let s = a.ports.find((e) => it(o, e));
	return s ? {
		plug: o.id,
		port: s.id
	} : null;
}
var On = {
	id: "paste.apply",
	shape(e) {
		return typeof e.paste == "string" ? typeof e.cpu == "string" ? null : "paste.apply needs \"cpu\": the uid of the processor." : "paste.apply needs \"paste\": the uid of the tube.";
	},
	check(e, t, n) {
		let r = P(e, n.catalog, t.paste);
		if (!r) return {
			code: "part.unknown",
			why: `There is no part called "${t.paste}" here.`
		};
		if (r.kind !== "paste") return {
			code: "paste.not-paste",
			why: `The ${r.name} is not thermal paste.`
		};
		let i = P(e, n.catalog, t.cpu);
		if (!i) return {
			code: "part.unknown",
			why: `There is no part called "${t.cpu}" here.`
		};
		let a = Dn(e, n.catalog, t.paste, t.cpu);
		return a ? e.connections[et(t.paste, a.plug)] ? {
			code: "paste.used",
			why: "This tube has been used up. Take a fresh one."
		} : n.view.inPort.has(M(t.cpu, a.port)) ? {
			code: "paste.already",
			why: `There is already thermal paste on the ${i.name}.`
		} : n.gate({
			do: "connect",
			part: t.paste,
			plug: a.plug,
			to: {
				part: t.cpu,
				port: a.port
			}
		}) : {
			code: "paste.no-surface",
			why: `Thermal paste does not go on the ${i.name}.`
		};
	},
	apply(e, t, n) {
		let r = Dn(e, n.catalog, t.paste, t.cpu);
		return r && mt(e, n.catalog, t.paste, r.plug, {
			part: t.cpu,
			port: r.port
		}), `on ${t.cpu}`;
	}
}, kn = {
	id: "psu.switch",
	shape(e) {
		return e.to === "on" || e.to === "off" ? null : "psu.switch needs \"to\": \"on\" or \"off\".";
	},
	check(e, t, n) {
		return pt(e.parts).some((t) => {
			let r = e.parts[t];
			return r !== void 0 && r.at !== "bin" && n.catalog.part(r.def)?.kind === "psu";
		}) ? e.power.switch === t.to ? {
			code: "psu.already",
			why: `The power supply's switch is already ${t.to}.`
		} : null : {
			code: "psu.none",
			why: "There is no power supply on the bench to switch."
		};
	},
	apply(e, t) {
		return e.power.switch = t.to, t.to;
	}
}, An = {
	id: "fit.present",
	order: 10,
	check(e, t, { catalog: n }) {
		if (t.do !== "connect") return null;
		for (let r of [t.part, t.to.part]) {
			let t = e.parts[r];
			if (!t || !n.part(t.def)) return {
				code: "part.unknown",
				why: `There is no part called "${r}" here.`
			};
			if (t.at === "bin") return {
				code: "part.in-bin",
				why: `${ct(e, n, r)} is still in the tray. Take it out first.`
			};
		}
		return P(e, n, t.part)?.plugs.some((e) => e.id === t.plug) ? P(e, n, t.to.part)?.ports.some((e) => e.id === t.to.port) ? t.part === t.to.part ? {
			code: "fit.self",
			why: "A part cannot plug into itself."
		} : null : {
			code: "port.unknown",
			why: `${ct(e, n, t.to.part)} has no port called "${t.to.port}".`
		} : {
			code: "plug.unknown",
			why: `${ct(e, n, t.part)} has no plug called "${t.plug}".`
		};
	}
}, jn = {
	id: "fit.plug-free",
	order: 20,
	check(e, t, { catalog: n }) {
		if (t.do !== "connect") return null;
		let r = e.connections[et(t.part, t.plug)];
		if (!r) return null;
		let i = lt(e, n, r.port.part, r.port.port), a = P(e, n, t.part), o = a?.plugs.find((e) => e.id === t.plug);
		return {
			code: "fit.plug-busy",
			why: a !== void 0 && o !== void 0 && F(a, o) ? `That end is already in ${i}. Unplug it first.` : `That is already in ${i}. Take it out first.`
		};
	}
}, Mn = {
	id: "fit.one-per-port",
	order: 30,
	check(e, t, { catalog: n, view: r }) {
		if (t.do !== "connect") return null;
		let i = r.inPort.get(M(t.to.part, t.to.port));
		return i ? {
			code: "fit.port-busy",
			why: `${lt(e, n, t.to.part, t.to.port)} already has the ${P(e, n, i.plug.part)?.name ?? "something"} in it.`
		} : null;
	}
}, Nn = {
	id: "fit.keying",
	order: 40,
	check(e, t, { catalog: n }) {
		if (t.do !== "connect") return null;
		let r = P(e, n, t.part)?.plugs.find((e) => e.id === t.plug), i = P(e, n, t.to.part)?.ports.find((e) => e.id === t.to.port);
		return !r || !i || it(r, i) ? null : {
			code: "fit.keying",
			why: at(r, i, n)
		};
	}
}, Pn = {
	id: "fit.order",
	order: 50,
	check(e, t, { catalog: n, view: r }) {
		if (t.do !== "connect") return null;
		let i = P(e, n, t.to.part)?.ports.find((e) => e.id === t.to.port);
		for (let a of i?.covers ?? []) {
			if (r.inPort.has(M(t.to.part, a))) continue;
			let o = lt(e, n, t.to.part, a);
			return {
				code: "fit.order",
				why: `${i?.label ?? t.to.port} goes over ${o}, and ${o} is empty. Fill ${o} first.`
			};
		}
		return null;
	}
}, Fn = {
	id: "fit.covered",
	order: 60,
	check(e, t, { catalog: n, view: r }) {
		let i;
		if (t.do === "connect") i = ot(e, n, r, t.to.part, t.to.port) ?? st(e, n, r, t.to.part);
		else if (t.do === "remove") i = st(e, n, r, t.part);
		else return null;
		return !i || i.plug.part === t.part ? null : {
			code: "fit.covered",
			why: `${ct(e, n, i.plug.part)} is in the way. Remove it first.`
		};
	}
}, In = {
	id: "remove.seated",
	order: 10,
	check(e, t, { catalog: n, view: r }) {
		return t.do === "remove" ? e.parts[t.part] ? r.seatOf.has(t.part) ? null : {
			code: "remove.not-seated",
			why: `${ct(e, n, t.part)} is not seated in anything.`
		} : {
			code: "part.unknown",
			why: `There is no part called "${t.part}" here.`
		} : null;
	}
}, Ln = {
	id: "remove.wires",
	order: 70,
	check(e, t, { catalog: n, view: r }) {
		if (t.do !== "remove") return null;
		let i = P(e, n, t.part), a = [], o = [];
		for (let s of r.ofPart.get(t.part) ?? []) s.kind === "cable" && (s.plug.part === t.part ? a.push(`its ${ut(i, s.plug.plug)} from ${lt(e, n, s.port.part, s.port.port)}`) : o.push(lt(e, n, s.port.part, s.port.port)));
		if (a.length > 0) return {
			code: "remove.wires",
			why: `Unplug ${a.join(" and ")} first.`
		};
		if (o.length > 0) {
			let e = o.slice(0, 3).join(", ") + (o.length > 3 ? ` and ${o.length - 3} more` : "");
			return {
				code: "remove.wires",
				why: `Unplug ${o.length === 1 ? "the cable" : "the cables"} from ${e} first.`
			};
		}
		return null;
	}
}, Rn = {
	id: "unplug.connected",
	order: 10,
	check(e, t) {
		return t.do === "unplug" ? e.parts[t.part] ? e.connections[et(t.part, t.plug)] ? null : {
			code: "cable.not-connected",
			why: "That end is not plugged into anything."
		} : {
			code: "part.unknown",
			why: `There is no part called "${t.part}" here.`
		} : null;
	}
};
// ../engine/src/builtins.ts
function zn({ partKinds: e, actions: t, gateRules: n, outcomeRules: r, systems: i, faultKinds: a }) {
	e.register({
		id: "battery",
		title: "Battery"
	}), e.register({
		id: "board",
		title: "Motherboard"
	}), e.register({
		id: "cable",
		title: "Cable"
	}), e.register({
		id: "case",
		title: "Case"
	}), e.register({
		id: "cooler",
		title: "CPU cooler"
	}), e.register({
		id: "cpu",
		title: "Processor"
	}), e.register({
		id: "fan",
		title: "Fan"
	}), e.register({
		id: "gpu",
		title: "Graphics card"
	}), e.register({
		id: "memory",
		title: "Memory"
	}), e.register({
		id: "monitor",
		title: "Monitor"
	}), e.register({
		id: "paste",
		title: "Thermal paste"
	}), e.register({
		id: "psu",
		title: "Power supply"
	}), e.register({
		id: "storage",
		title: "Storage"
	}), t.register(En), t.register(wn), t.register(Cn), t.register(bt), t.register(xt), t.register(On), t.register(kn), t.register(Qe), t.register(rn), t.register(an), t.register($t), t.register(en), t.register(tn), n.register(An), n.register(jn), n.register(Mn), n.register(Nn), n.register(Pn), n.register(Fn), n.register(In), n.register(Ln), n.register(Rn), r.register(cn), r.register(ln), r.register(un), r.register(dn), r.register(fn), r.register(pn), i.register(Sn), i.register(_n), i.register(xn), a.register(on);
}
// ../engine/src/core/registry.ts
var Bn = class {
	what;
	#e = /* @__PURE__ */ new Map();
	#t = 0;
	constructor(e) {
		this.what = e;
	}
	get revision() {
		return this.#t;
	}
	register(e) {
		if (typeof e.id != "string" || e.id === "") throw Error(`A ${this.what} needs an id.`);
		if (this.#e.has(e.id)) throw Error(`The ${this.what} "${e.id}" is registered twice.`);
		return this.#e.set(e.id, e), this.#t += 1, e;
	}
	get(e) {
		return this.#e.get(e);
	}
	has(e) {
		return this.#e.has(e);
	}
	ids() {
		return [...this.#e.keys()].sort();
	}
	all() {
		return this.ids().map((e) => this.#e.get(e));
	}
}, Vn = new Bn("part kind"), Hn = new Bn("action"), Un = new Bn("gate rule"), Wn = new Bn("outcome rule"), Gn = new Bn("tick system"), Kn = new Bn("fault kind"), qn = new Bn("save migration");
zn({
	partKinds: Vn,
	actions: Hn,
	gateRules: Un,
	outcomeRules: Wn,
	systems: Gn,
	faultKinds: Kn,
	migrations: qn
});
// ../engine/src/core/findings.ts
var Jn = /* @__PURE__ */ new WeakMap();
function Yn(e, t) {
	let n = Jn.get(e);
	if (n) return n;
	let r = ft(e), i = {
		catalog: t,
		view: r,
		wiring: Lt(e, t, r)
	}, a = Wn.all().flatMap((t) => t.check(e, i));
	return Jn.set(e, a), a;
}
function Xn(e, ...t) {
	return e.find((e) => e.severity === "blocks" && t.some((t) => e.code.startsWith(t)));
}
// ../engine/src/core/goals.ts
function Zn(e, t, n) {
	if ("reached" in e) return t.boot.phase === e.reached;
	if ("stable" in e) return t.boot.phase === e.stable.phase && t.clockMs - t.boot.sinceMs >= e.stable.forMs;
	if ("finding" in e) return Yn(t, n).some((t) => t.code === e.finding) === e.present;
	if ("disk" in e) {
		let n = t.disks[e.disk.part];
		if (!n || e.disk.table !== void 0 && n.table !== e.disk.table) return !1;
		let r = e.disk.partition;
		return !r || n.partitions.some((e) => (r.fs === void 0 || e.fs === r.fs) && (r.label === void 0 || e.label === r.label) && (r.minGB === void 0 || e.sizeGB >= r.minGB));
	}
	return "firmware" in e ? e.firmware.bootFirst === void 0 || t.firmware.bootOrder[0] === e.firmware.bootFirst : "os" in e ? !1 : "all" in e ? e.all.every((e) => Zn(e, t, n)) : "any" in e ? e.any.some((e) => Zn(e, t, n)) : !Zn(e.not, t, n);
}
function Qn(e, t, n) {
	let r = t.goals.filter((t) => e.goals[t.id] === "open" && Zn(t.check, e, n));
	return r.length === 0 ? {
		machine: e,
		events: []
	} : {
		machine: Ze(e, (e) => {
			e.marks ??= {
				met: {},
				hints: {}
			};
			for (let t of r) e.goals[t.id] = "met", e.marks.met[t.id] = e.clockMs;
		}),
		events: r.map((t) => ({
			type: "goal",
			atMs: e.clockMs,
			id: t.id,
			points: t.points
		}))
	};
}
function $n(e, t, n) {
	let r = t.scoring?.hintCost ?? 0;
	return (t.hints ?? []).map((t) => {
		let i = e.marks?.hints[t.id] ?? null, a = t.after.minutes === void 0 || e.clockMs >= t.after.minutes * 6e4, o = t.after.findings === void 0 || Yn(e, n).some((e) => t.after.findings?.includes(e.code)), s = {
			id: t.id,
			usedAtMs: i,
			unlocked: i !== null || a && o,
			cost: r
		};
		return i !== null && (s.text = t.text), s;
	});
}
function er(e, t, n) {
	let r = t.goals.map((t) => ({
		id: t.id,
		text: t.text,
		points: t.points,
		met: e.goals[t.id] === "met",
		atMs: e.marks?.met[t.id] ?? null
	})), i = Object.keys(e.marks?.hints ?? {}).sort().flatMap((t) => {
		let n = e.marks?.hints[t];
		return typeof n == "number" ? [{
			id: t,
			atMs: n
		}] : [];
	}).sort((e, t) => e.atMs - t.atMs || (e.id < t.id ? -1 : 1)), a = new Set(t.faults.map((e) => e.target)), o = [];
	for (let [r, i] of t.start.connect) {
		let t = r.slice(0, r.lastIndexOf(":")), s = n.part(e.parts[t]?.def ?? "");
		if (!s || s.kind === "cable" || a.has(t) || o.includes(t)) continue;
		let [c = "", l = ""] = [i.slice(0, i.lastIndexOf(":")), i.slice(i.lastIndexOf(":") + 1)], u = Object.keys(e.connections).sort().map((t) => e.connections[t]).find((e) => e?.port.part === c && e.port.port === l);
		u && u.plug.part !== t && o.push(t);
	}
	let s = r.reduce((e, t) => e + t.points, 0), c = r.reduce((e, t) => e + (t.met ? t.points : 0), 0), l = {
		hints: i.length * (t.scoring?.hintCost ?? 0),
		replacedGood: o.length * (t.scoring?.replacedCost ?? 0)
	};
	return {
		scenario: {
			id: t.id,
			version: t.version
		},
		goals: r,
		done: r.length > 0 && r.every((e) => e.met),
		simMs: e.clockMs,
		hints: i,
		replacedGood: o,
		possible: s,
		goalPoints: c,
		cost: l,
		earned: Math.max(0, c - l.hints - l.replacedGood)
	};
}
// ../engine/src/core/picture.ts
function tr(e, t) {
	return t.monitor ? e.boot.screen.kind === "off" || t.output === null || t.monitor.on !== t.output ? { kind: "no-signal" } : e.boot.screen : null;
}
// ../engine/src/core/catalog-index.ts
var nr = /* @__PURE__ */ new WeakMap();
function rr(e) {
	let t = nr.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let t of e.parts) {
		n.set(t.id, t);
		for (let e of t.ports) r.set(`${t.id}:${e.id}`, e);
		for (let e of t.plugs) i.set(`${t.id}:${e.id}`, e);
	}
	let a = /* @__PURE__ */ new Map();
	for (let t of e.manuals) a.set(t.id, t);
	let o = /* @__PURE__ */ new Map();
	for (let t of e.connectors ?? []) o.set(t.id, t);
	let s = {
		version: e.version,
		catalog: e,
		part: (e) => n.get(e),
		manual: (e) => a.get(e),
		port: (e, t) => r.get(`${e}:${t}`),
		plug: (e, t) => i.get(`${e}:${t}`),
		connector: (e) => o.get(e)
	};
	return nr.set(e, s), s;
}
function ir(e, t) {
	let n = ar(e), r = ar(t);
	return !n || !r || n[0] !== r[0] ? !1 : r[0] === 0 ? n[1] === r[1] && n[2] >= r[2] : n[1] > r[1] || n[1] === r[1] && n[2] >= r[2];
}
function ar(e) {
	let t = /^(\d+)\.(\d+)\.(\d+)$/.exec(e);
	return t ? [
		Number(t[1]),
		Number(t[2]),
		Number(t[3])
	] : null;
}
// ../engine/src/core/check.ts
var or = class extends Error {
	problems;
	constructor(e, t) {
		let n = t.map((e) => `  ${e.where}: ${e.what}`);
		super(`${e} has ${t.length === 1 ? "1 problem" : `${t.length} problems`}:
${n.join("\n")}`), this.name = "RigDataError", this.problems = t;
	}
}, sr = /^[a-z0-9]+(?:[-.][a-z0-9]+)*$/, cr = /^[a-z0-9]+(?:[-:+.][a-z0-9]+)*$/, lr = /^[a-z0-9]+(?:[-.#][a-z0-9]+)*$/, ur = /^\d+\.\d+\.\d+$/;
function L(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function R(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function dr(e) {
	return typeof e == "string" && e.trim() !== "";
}
function fr(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "string");
}
var pr = class {
	problems = [];
	add(e, t) {
		this.problems.push({
			where: e,
			what: t
		});
	}
	id(e, t, n, r, i) {
		let a = e[t];
		return typeof a != "string" || !r.test(a) ? (this.add(`${n}.${t}`, `must be ${i}, but is ${z(a)}.`), null) : a;
	}
	text(e, t, n) {
		let r = e[t];
		return dr(r) ? r : (this.add(`${n}.${t}`, `must be a non-empty string, but is ${z(r)}.`), null);
	}
	list(e, t, n) {
		let r = e[t];
		return Array.isArray(r) ? r : (this.add(`${n}.${t}`, `must be a list, but is ${z(r)}.`), null);
	}
};
function z(e) {
	return e === void 0 ? "missing" : typeof e == "string" ? `"${e}"` : Array.isArray(e) ? "a list" : L(e) ? "an object" : String(e);
}
function mr(e) {
	let t = new pr();
	if (!L(e)) return t.add("catalog", `must be an object, but is ${z(e)}.`), t.problems;
	t.id(e, "version", "catalog", ur, "a version like \"1.2.3\"");
	let n = /* @__PURE__ */ new Set();
	t.list(e, "manuals", "catalog")?.forEach((e, r) => hr(t, e, r, n));
	let r = null;
	if (e.connectors !== void 0) {
		r = /* @__PURE__ */ new Set();
		let n = r;
		t.list(e, "connectors", "catalog")?.forEach((e, r) => gr(t, e, r, n));
	}
	if (e.environment !== void 0) {
		let n = e.environment;
		L(n) && R(n.roomC) && [n.noPasteFactor, n.noFanFactor].every((e) => R(e) && e > 0 && e <= 1) || t.add("catalog.environment", "must be { roomC, noPasteFactor, noFanFactor }, with both factors above 0 and at most 1.");
	}
	let i = /* @__PURE__ */ new Set();
	return t.list(e, "parts", "catalog")?.forEach((e, a) => yr(t, e, a, i, n, r)), t.problems;
}
function hr(e, t, n, r) {
	let i = `manuals[${n}]`;
	if (!L(t)) {
		e.add(i, `must be an object, but is ${z(t)}.`);
		return;
	}
	let a = e.id(t, "id", i, sr, "a lowercase id like \"wz-b1\"");
	a && (i = `${i} "${a}"`, r.has(a) && e.add(i, "this manual id is used twice."), r.add(a)), e.text(t, "title", i);
	let o = /* @__PURE__ */ new Set();
	e.list(t, "sections", i)?.forEach((t, n) => {
		let r = `${i}.sections[${n}]`;
		if (!L(t)) {
			e.add(r, `must be an object, but is ${z(t)}.`);
			return;
		}
		let a = e.id(t, "id", r, sr, "a lowercase id like \"debug-leds\"");
		if (a && (o.has(a) && e.add(`${r}.id`, `"${a}" is used twice in this manual.`), o.add(a)), e.text(t, "heading", r), t.text !== void 0 && !fr(t.text) && e.add(`${r}.text`, "must be a list of paragraphs (strings)."), t.table !== void 0) {
			let n = t.table;
			if (!L(n) || !fr(n.head) || !Array.isArray(n.rows)) e.add(`${r}.table`, "must have \"head\" (a list of strings) and \"rows\" (a list of rows).");
			else {
				let t = n.head.length;
				n.rows.forEach((n, i) => {
					fr(n) && n.length === t || e.add(`${r}.table.rows[${i}]`, `must be a list of ${t} strings, one per column.`);
				});
			}
		}
	});
}
function gr(e, t, n, r) {
	let i = `connectors[${n}]`;
	if (!L(t)) {
		e.add(i, `must be an object, but is ${z(t)}.`);
		return;
	}
	let a = e.id(t, "id", i, sr, "a connector family like \"dimm\"");
	a && (i = `${i} "${a}"`, r.has(a) && e.add(i, "this connector family is described twice."), r.add(a)), e.text(t, "plug", i), e.text(t, "port", i);
	for (let n of ["keys", "lookalikes"]) {
		let r = t[n];
		r === void 0 || L(r) && Object.values(r).every(dr) || e.add(`${i}.${n}`, "must be an object of non-empty strings, or be left out.");
	}
	t.mismatch !== void 0 && !dr(t.mismatch) && e.add(`${i}.mismatch`, "must be a sentence, or be left out.");
}
function _r(e, t, n, r) {
	let i = e.id(t, "type", n, cr, "a physical type like \"dimm:ddr5\"");
	i && r && vr(e, i, `${n}.type`, r);
}
function vr(e, t, n, r) {
	let i = t.split(":")[0] ?? t;
	r.has(i) || e.add(n, `"${t}" belongs to the connector family "${i}", which the catalog's connectors do not describe.`);
}
function yr(e, t, n, r, i, a) {
	let o = `parts[${n}]`;
	if (!L(t)) {
		e.add(o, `must be an object, but is ${z(t)}.`);
		return;
	}
	let s = e.id(t, "id", o, sr, "a lowercase id like \"mem-d5-16\"");
	s && (o = `${o} "${s}"`, r.has(s) && e.add(o, "this part id is used twice."), r.add(s)), typeof t.kind == "string" && Vn.has(t.kind) || e.add(`${o}.kind`, `${z(t.kind)} is not a registered part kind (known: ${Vn.ids().join(", ")}).`), e.text(t, "name", o), t.about !== void 0 && (L(t.about) ? (e.text(t.about, "what", `${o}.about`), e.text(t.about, "does", `${o}.about`), t.about.tip !== void 0 && e.text(t.about, "tip", `${o}.about`)) : e.add(`${o}.about`, `must be an object with "what" and "does", but is ${z(t.about)}.`));
	let c = /* @__PURE__ */ new Set();
	e.list(t, "ports", o)?.forEach((t, n) => {
		let r = `${o}.ports[${n}]`;
		if (!L(t)) {
			e.add(r, `must be an object, but is ${z(t)}.`);
			return;
		}
		let i = e.id(t, "id", r, sr, "a lowercase id like \"dimm-a2\"");
		if (i && (c.has(i) && e.add(`${r}.id`, `"${i}" is used twice on this part.`), c.add(i)), _r(e, t, r, a), e.text(t, "label", r), t.accepts !== void 0) {
			if (!fr(t.accepts) || t.accepts.length === 0 || !t.accepts.every((e) => cr.test(e))) e.add(`${r}.accepts`, "must be a non-empty list of physical types like [\"m2:b+m\"], or be left out.");
			else if (a) for (let n of t.accepts) vr(e, n, `${r}.accepts`, a);
		}
		if (t.size !== void 0 && (!Sr(t.size) || t.size[0] <= 0 || t.size[1] <= 0) && e.add(`${r}.size`, "must be [width, height] in millimetres, both above 0."), t.covers === void 0 || fr(t.covers) && t.covers.length !== 0 || e.add(`${r}.covers`, "must be a non-empty list of port ids on this part, or be left out."), t.protocols === void 0 || fr(t.protocols) && t.protocols.length !== 0 || e.add(`${r}.protocols`, "must be a non-empty list of strings like [\"nvme\"], or be left out."), t.at !== void 0 && !Sr(t.at) && e.add(`${r}.at`, "must be [x, y] in millimetres."), t.link !== void 0) {
			let n = t.link;
			(!L(n) || !Cr(n.lanes) || !R(n.gbps) || n.gbps <= 0) && e.add(`${r}.link`, "must be { lanes: a whole number of 1 or more, gbps: a number above 0 }.");
		}
	});
	let l = /* @__PURE__ */ new Set();
	e.list(t, "plugs", o)?.forEach((t, n) => {
		let r = `${o}.plugs[${n}]`;
		if (!L(t)) {
			e.add(r, `must be an object, but is ${z(t)}.`);
			return;
		}
		let i = e.id(t, "id", r, sr, "a lowercase id like \"edge\"");
		if (i && (l.has(i) && e.add(`${r}.id`, `"${i}" is used twice on this part.`), l.add(i)), _r(e, t, r, a), t.protocol !== void 0 && !dr(t.protocol) && e.add(`${r}.protocol`, "must be a string like \"sata\", or be left out."), t.label !== void 0 && !dr(t.label) && e.add(`${r}.label`, "must be plain words like \"fan lead\", or be left out."), t.lead !== void 0 && typeof t.lead != "boolean" && e.add(`${r}.lead`, "must be true or false."), t.at !== void 0 && !Sr(t.at) && e.add(`${r}.at`, "must be [x, y] in millimetres."), t.seated !== void 0) {
			let n = t.seated;
			Array.isArray(n) && n.length === 4 && n.every(R) && n[2] > 0 && n[3] > 0 || e.add(`${r}.seated`, "must be [dx, dy, width, height] in millimetres, with a width and height above 0.");
		}
	}), Array.isArray(t.ports) && t.ports.forEach((t, n) => {
		if (L(t) && fr(t.covers)) for (let r of t.covers) r === t.id ? e.add(`${o}.ports[${n}].covers`, "a port cannot cover itself.") : c.has(r) || e.add(`${o}.ports[${n}].covers`, `names "${r}", which is not a port on this part.`);
	}), t.power !== void 0 && br(e, t.power, `${o}.power`), t.thermal !== void 0 && xr(e, t.thermal, `${o}.thermal`), L(t.props) || e.add(`${o}.props`, `must be an object (use {} when the kind has no extra facts), but is ${z(t.props)}.`);
	let u = t.art;
	(!L(u) || !dr(u.sprite) || !Sr(u.sizeMm) || u.sizeMm[0] <= 0 || u.sizeMm[1] <= 0) && e.add(`${o}.art`, "must be { sprite: a name, sizeMm: [width, height] } with sizes above 0."), t.manual !== void 0 && (typeof t.manual == "string" && i.has(t.manual) || e.add(`${o}.manual`, `names the manual ${z(t.manual)}, which is not in the catalog's manuals.`));
}
function br(e, t, n) {
	if (!L(t)) e.add(n, `must be an object, but is ${z(t)}.`);
	else if ("ratedW" in t) {
		let r = t.rails, i = L(r) && [
			r.v12,
			r.v5,
			r.v3_3
		].every((e) => R(e) && e >= 0);
		(!R(t.ratedW) || t.ratedW <= 0 || !i) && e.add(n, "a supply must be { ratedW: watts above 0, rails: { v12, v5, v3_3 } } with amps of 0 or more.");
	} else (!R(t.idleW) || !R(t.loadW) || t.idleW < 0 || t.loadW < t.idleW) && e.add(n, "a draw must be { idleW, loadW } in watts, with idleW of 0 or more and loadW not below idleW.");
}
function xr(e, t, n) {
	if (!L(t)) e.add(n, `must be an object, but is ${z(t)}.`);
	else {
		for (let r of [
			"capacityJPerC",
			"tdpW",
			"coolingWPerC",
			"maxC",
			"throttleC"
		]) {
			let i = t[r];
			i !== void 0 && (!R(i) || i < 0) && e.add(`${n}.${r}`, `must be a number of 0 or more, but is ${z(i)}.`);
		}
		R(t.throttleC) && R(t.maxC) && t.throttleC >= t.maxC && e.add(n, "throttleC must be below maxC: a part slows down before it shuts off.");
	}
}
function Sr(e) {
	return Array.isArray(e) && e.length === 2 && R(e[0]) && R(e[1]);
}
function Cr(e) {
	return typeof e == "number" && Number.isInteger(e) && e >= 1;
}
function wr(e) {
	let t = mr(e);
	if (t.length > 0) throw new or("The catalog", t);
}
function Tr(e, t) {
	let n = new pr();
	if (!L(e)) return n.add("scenario", `must be an object, but is ${z(e)}.`), n.problems;
	let r = n.id(e, "id", "scenario", sr, "a lowercase id like \"dead-silent\""), i = r ? `scenario "${r}"` : "scenario";
	n.id(e, "version", i, ur, "a version like \"1.0.0\""), n.text(e, "title", i);
	let a = n.id(e, "catalog", i, ur, "the catalog version it was written for, like \"0.1.0\"");
	a && !ir(t.version, a) && n.add(`${i}.catalog`, `was written for catalog ${a}, which catalog ${t.version} does not satisfy.`);
	let o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), c = e.start;
	if (L(c) ? n.list(c, "parts", `${i}.start`)?.forEach((e, r) => {
		let a = `${i}.start.parts[${r}]`;
		if (!L(e)) {
			n.add(a, `must be an object, but is ${z(e)}.`);
			return;
		}
		let c = n.id(e, "uid", a, lr, "a lowercase id like \"ram1\" (no \":\")"), l = typeof e.def == "string" ? e.def : null;
		l && t.part(l) || n.add(`${a}.def`, `${z(e.def)} is not a part in catalog ${t.version}.`), e.at !== void 0 && e.at !== "bin" && e.at !== "bench" && e.at !== "in-case" && n.add(`${a}.at`, `must be "bin", "bench" or "in-case", but is ${z(e.at)}.`), c && (o.has(c) && n.add(`${a}.uid`, `"${c}" is used twice.`), l && o.set(c, l), e.at === "bin" && s.add(c));
	}) : n.add(`${i}.start`, `must be an object, but is ${z(c)}.`), e.bin !== void 0) {
		let r = /* @__PURE__ */ new Map();
		n.list(e, "bin", i)?.forEach((e, a) => {
			let c = `${i}.bin[${a}]`;
			if (typeof e != "string" || !t.part(e)) {
				n.add(c, `${z(e)} is not a part in catalog ${t.version}.`);
				return;
			}
			let l = (r.get(e) ?? 0) + 1;
			r.set(e, l);
			let u = tt(e, l);
			o.has(u) && n.add(c, `the spare would get the uid "${u}", which start.parts already uses.`), o.set(u, e), s.add(u);
		});
	}
	if (L(c)) {
		if (Er(n, c, `${i}.start`, t, o, s), Or(n, c.firmware, `${i}.start.firmware`, o), c.power !== void 0) {
			let e = c.power;
			(!L(e) || !Object.keys(e).every((e) => e === "switch") || e.switch !== void 0 && e.switch !== "on" && e.switch !== "off") && n.add(`${i}.start.power`, "must be { switch: \"on\" or \"off\" } and nothing else.");
		}
		if (c.disks !== void 0) {
			if (!L(c.disks)) n.add(`${i}.start.disks`, "must be an object keyed by the uid of a drive.");
			else for (let [e, r] of Object.entries(c.disks)) {
				let a = o.get(e);
				a && t.part(a)?.kind === "storage" || n.add(`${i}.start.disks.${e}`, `"${e}" is not a drive in this scenario.`), (!L(r) || r.partitions !== void 0 && !Array.isArray(r.partitions)) && n.add(`${i}.start.disks.${e}`, "must be a disk: { table, partitions, health }, any of them left out.");
			}
		}
		c.os !== void 0 && n.add(`${i}.start.os`, "is not supported yet: the operating system arrives in milestone 6.");
	}
	let l = /* @__PURE__ */ new Set();
	n.list(e, "faults", i)?.forEach((e, t) => {
		let r = `${i}.faults[${t}]`;
		if (!L(e)) {
			n.add(r, `must be an object, but is ${z(e)}.`);
			return;
		}
		let a = n.id(e, "id", r, sr, "a lowercase id like \"f1\"");
		if (a && (l.has(a) && n.add(`${r}.id`, `"${a}" is used twice.`), l.add(a)), typeof e.kind != "string" || !Kn.has(e.kind)) {
			let t = Kn.ids();
			n.add(`${r}.kind`, `${z(e.kind)} is not a registered fault kind (known: ${t.length > 0 ? t.join(", ") : "none yet"}).`);
		}
		let s = n.text(e, "target", r);
		s && !o.has(s.split(":")[0] ?? s) && n.add(`${r}.target`, `"${s}" is not a part in this scenario.`), e.params !== void 0 && !L(e.params) && n.add(`${r}.params`, "must be an object, or be left out.");
	});
	let u = /* @__PURE__ */ new Set();
	if (n.list(e, "goals", i)?.forEach((e, t) => {
		let r = `${i}.goals[${t}]`;
		if (!L(e)) {
			n.add(r, `must be an object, but is ${z(e)}.`);
			return;
		}
		let a = n.id(e, "id", r, sr, "a lowercase id like \"boots\"");
		a && (u.has(a) && n.add(`${r}.id`, `"${a}" is used twice.`), u.add(a)), (!R(e.points) || e.points < 0) && n.add(`${r}.points`, `must be a number of 0 or more, but is ${z(e.points)}.`), n.text(e, "text", r), L(e.check) || n.add(`${r}.check`, `must be a goal check object, but is ${z(e.check)}.`);
	}), e.scoring !== void 0) {
		if (!L(e.scoring)) n.add(`${i}.scoring`, `must be an object, but is ${z(e.scoring)}.`);
		else for (let t of ["hintCost", "replacedCost"]) {
			let r = e.scoring[t];
			r !== void 0 && (!R(r) || r < 0) && n.add(`${i}.scoring.${t}`, `must be a number of 0 or more, but is ${z(r)}.`);
		}
	}
	if (e.story !== void 0 && (L(e.story) ? (n.text(e.story, "from", `${i}.story`), n.text(e.story, "complaint", `${i}.story`), e.story.office !== void 0 && typeof e.story.office != "string" && n.add(`${i}.story.office`, `must be the id of an office, but is ${z(e.story.office)}.`)) : n.add(`${i}.story`, `must be an object, but is ${z(e.story)}.`)), e.hints !== void 0) {
		let t = /* @__PURE__ */ new Set();
		n.list(e, "hints", i)?.forEach((e, r) => {
			let a = `${i}.hints[${r}]`;
			if (!L(e)) {
				n.add(a, `must be an object, but is ${z(e)}.`);
				return;
			}
			let o = n.id(e, "id", a, sr, "a lowercase id like \"h1\"");
			o && (t.has(o) && n.add(`${a}.id`, `"${o}" is used twice.`), t.add(o)), L(e.after) || n.add(`${a}.after`, "must be { minutes } or { findings }, saying when the hint unlocks."), n.text(e, "text", a);
		});
	}
	if (e.seed !== void 0) {
		let t = e.seed;
		(typeof t != "number" || !Number.isInteger(t) || t < 0 || t > 0xffffffff) && n.add(`${i}.seed`, `must be a whole number from 0 to 4294967295, but is ${z(t)}.`);
	}
	return n.problems.length === 0 && n.problems.push(...Ut(e, t, `${i}.start`)), n.problems;
}
function Er(e, t, n, r, i, a) {
	let o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
	e.list(t, "connect", n)?.forEach((t, c) => {
		let l = `${n}.connect[${c}]`;
		if (!Array.isArray(t) || t.length !== 2 || typeof t[0] != "string" || typeof t[1] != "string") {
			e.add(l, "must be [plug, port], like [\"ram1:edge\", \"board:dimm-a2\"].");
			return;
		}
		let [u, d] = t, f = Dr(e, u, `${l} plug`, i, a), p = Dr(e, d, `${l} port`, i, a);
		f && !r.plug(f.def, f.name) && e.add(`${l} plug "${u}"`, `the part "${f.def}" has no plug called "${f.name}".`), p && !r.port(p.def, p.name) && e.add(`${l} port "${d}"`, `the part "${p.def}" has no port called "${p.name}".`), f && p && f.part === p.part && e.add(l, `plugs "${f.part}" into itself.`), o.has(u) && e.add(`${l} plug "${u}"`, "is already plugged in somewhere else."), s.has(d) && e.add(`${l} port "${d}"`, "already has something in it."), o.add(u), s.add(d);
	});
}
function Dr(e, t, n, r, i) {
	let a = N(t);
	if (!a) return e.add(`${n} "${t}"`, "must be \"<part uid>:<name>\"."), null;
	let o = r.get(a.part);
	return o ? (i.has(a.part) && e.add(`${n} "${t}"`, `the part "${a.part}" is in the bin, so it cannot be connected.`), {
		part: a.part,
		def: o,
		name: a.name
	}) : (e.add(`${n} "${t}"`, `the part "${a.part}" is not in start.parts.`), null);
}
function Or(e, t, n, r) {
	if (t === void 0) return;
	if (!L(t)) {
		e.add(n, `must be an object, but is ${z(t)}.`);
		return;
	}
	let i = [
		"cmosOk",
		"bootOrder",
		"dateTime",
		"memoryProfile",
		"fanCurve",
		"setupOnNextBoot"
	];
	for (let r of Object.keys(t)) i.includes(r) || e.add(`${n}.${r}`, `is not a firmware setting (known: ${i.join(", ")}).`);
	for (let r of ["cmosOk", "setupOnNextBoot"]) t[r] !== void 0 && typeof t[r] != "boolean" && e.add(`${n}.${r}`, "must be true or false.");
	t.bootOrder !== void 0 && (fr(t.bootOrder) ? t.bootOrder.forEach((t, i) => {
		r.has(t) || e.add(`${n}.bootOrder[${i}]`, `the part "${t}" is not in the scenario.`);
	}) : e.add(`${n}.bootOrder`, "must be a list of part uids.")), t.dateTime === void 0 || typeof t.dateTime == "string" && kr.test(t.dateTime) || e.add(`${n}.dateTime`, "must look like \"2026-01-01T08:00:00\"."), t.memoryProfile !== void 0 && t.memoryProfile !== "default" && t.memoryProfile !== "fast" && e.add(`${n}.memoryProfile`, "must be \"default\" or \"fast\"."), t.fanCurve !== void 0 && t.fanCurve !== "quiet" && t.fanCurve !== "normal" && t.fanCurve !== "full" && e.add(`${n}.fanCurve`, "must be \"quiet\", \"normal\" or \"full\".");
}
var kr = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
function Ar(e, t) {
	let n = Tr(e, t);
	if (n.length > 0) throw new or("The scenario", n);
}
// ../engine/src/core/hash.ts
function jr(e) {
	return Mr(e, "$");
}
function Mr(e, t) {
	if (e === null) return "null";
	switch (typeof e) {
		case "boolean": return e ? "true" : "false";
		case "number":
			if (!Number.isFinite(e)) throw TypeError(`State holds a number that is not finite at ${t}.`);
			return Object.is(e, -0) ? "0" : JSON.stringify(e);
		case "string": return JSON.stringify(e);
		case "object": break;
		default: throw TypeError(`State holds a ${typeof e} at ${t}; only JSON values belong in state.`);
	}
	if (Array.isArray(e)) {
		let n = [];
		for (let r = 0; r < e.length; r += 1) {
			let i = e[r];
			if (i === void 0) throw TypeError(`State holds an empty array slot at ${t}[${r}].`);
			n.push(Mr(i, `${t}[${r}]`));
		}
		return `[${n.join(",")}]`;
	}
	let n = e, r = [];
	for (let e of Object.keys(n).sort()) {
		let i = n[e];
		i !== void 0 && r.push(`${JSON.stringify(e)}:${Mr(i, `${t}.${e}`)}`);
	}
	return `{${r.join(",")}}`;
}
function Nr(e) {
	return Ir(Pr(jr(e)));
}
function Pr(e) {
	let t = [];
	for (let n = 0; n < e.length; n += 1) {
		let r = e.charCodeAt(n);
		if (r >= 55296 && r <= 56319) {
			let t = n + 1 < e.length ? e.charCodeAt(n + 1) : 0;
			t >= 56320 && t <= 57343 ? (r = 65536 + (r - 55296 << 10) + (t - 56320), n += 1) : r = 65533;
		} else r >= 56320 && r <= 57343 && (r = 65533);
		r < 128 ? t.push(r) : r < 2048 ? t.push(192 | r >> 6, 128 | r & 63) : r < 65536 ? t.push(224 | r >> 12, 128 | r >> 6 & 63, 128 | r & 63) : t.push(240 | r >> 18, 128 | r >> 12 & 63, 128 | r >> 6 & 63, 128 | r & 63);
	}
	return t;
}
var Fr = new Int32Array([
	0x428a2f98,
	0x71374491,
	0xb5c0fbcf,
	0xe9b5dba5,
	961987163,
	0x59f111f1,
	0x923f82a4,
	0xab1c5ed5,
	0xd807aa98,
	310598401,
	607225278,
	0x550c7dc3,
	0x72be5d74,
	0x80deb1fe,
	0x9bdc06a7,
	0xc19bf174,
	0xe49b69c1,
	0xefbe4786,
	0xfc19dc6,
	604807628,
	770255983,
	0x4a7484aa,
	0x5cb0a9dc,
	0x76f988da,
	0x983e5152,
	0xa831c66d,
	0xb00327c8,
	0xbf597fc7,
	0xc6e00bf3,
	0xd5a79147,
	0x6ca6351,
	338241895,
	666307205,
	773529912,
	0x4d2c6dfc,
	0x53380d13,
	0x650a7354,
	0x766a0abb,
	0x81c2c92e,
	0x92722c85,
	0xa2bfe8a1,
	0xa81a664b,
	0xc24b8b70,
	0xc76c51a3,
	0xd192e819,
	0xd6990624,
	0xf40e3585,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	0x4ed8aa4a,
	0x5b9cca4f,
	0x682e6ff3,
	0x748f82ee,
	0x78a5636f,
	0x84c87814,
	0x8cc70208,
	0x90befffa,
	0xa4506ceb,
	0xbef9a3f7,
	0xc67178f2
]);
function Ir(e) {
	let t = e.length, n = (t + 8 >> 6) + 1 << 6, r = new Uint8Array(n);
	r.set(e), r[t] = 128;
	let i = t * 8;
	r[n - 4] = i >>> 24 & 255, r[n - 3] = i >>> 16 & 255, r[n - 2] = i >>> 8 & 255, r[n - 1] = i & 255;
	let a = Math.floor(i / 4294967296);
	r[n - 8] = a >>> 24 & 255, r[n - 7] = a >>> 16 & 255, r[n - 6] = a >>> 8 & 255, r[n - 5] = a & 255;
	let o = new Int32Array([
		0x6a09e667,
		0xbb67ae85,
		0x3c6ef372,
		0xa54ff53a,
		0x510e527f,
		0x9b05688c,
		528734635,
		0x5be0cd19
	]), s = /* @__PURE__ */ new Int32Array(64);
	for (let e = 0; e < n; e += 64) {
		for (let t = 0; t < 16; t += 1) {
			let n = e + t * 4;
			s[t] = B(r, n) << 24 | B(r, n + 1) << 16 | B(r, n + 2) << 8 | B(r, n + 3);
		}
		for (let e = 16; e < 64; e += 1) {
			let t = B(s, e - 15), n = B(s, e - 2), r = Lr(t, 7) ^ Lr(t, 18) ^ t >>> 3, i = Lr(n, 17) ^ Lr(n, 19) ^ n >>> 10;
			s[e] = B(s, e - 16) + r + B(s, e - 7) + i | 0;
		}
		let t = B(o, 0), n = B(o, 1), i = B(o, 2), a = B(o, 3), c = B(o, 4), l = B(o, 5), u = B(o, 6), d = B(o, 7);
		for (let e = 0; e < 64; e += 1) {
			let r = Lr(c, 6) ^ Lr(c, 11) ^ Lr(c, 25), o = c & l ^ ~c & u, f = d + r + o + B(Fr, e) + B(s, e) | 0, p = (Lr(t, 2) ^ Lr(t, 13) ^ Lr(t, 22)) + (t & n ^ t & i ^ n & i) | 0;
			d = u, u = l, l = c, c = a + f | 0, a = i, i = n, n = t, t = f + p | 0;
		}
		o[0] = B(o, 0) + t | 0, o[1] = B(o, 1) + n | 0, o[2] = B(o, 2) + i | 0, o[3] = B(o, 3) + a | 0, o[4] = B(o, 4) + c | 0, o[5] = B(o, 5) + l | 0, o[6] = B(o, 6) + u | 0, o[7] = B(o, 7) + d | 0;
	}
	let c = "";
	for (let e = 0; e < 8; e += 1) c += (B(o, e) >>> 0).toString(16).padStart(8, "0");
	return c;
}
function Lr(e, t) {
	return e >>> t | e << 32 - t;
}
function B(e, t) {
	return e[t];
}
// ../engine/src/core/invariants.ts
function Rr(e, t) {
	let n = [], r = (e, t) => {
		n.push({
			where: e,
			what: t
		});
	};
	e.schema !== 1 && r("schema", `must be 1, but is ${String(e.schema)}.`), (!Number.isInteger(e.clockMs) || e.clockMs < 0 || e.clockMs % 100 != 0) && r("clockMs", `must be a multiple of 100 ms, but is ${String(e.clockMs)}.`);
	for (let t of ["seed", "rng"]) {
		let n = e[t];
		(!Number.isInteger(n) || n < 0 || n > 0xffffffff) && r(t, `must be an unsigned 32-bit integer, but is ${String(n)}.`);
	}
	for (let [n, i] of Object.entries(e.parts)) {
		let e = `parts.${n}`;
		i.uid !== n && r(e, `is filed under "${n}" but says its uid is "${i.uid}".`), lr.test(n) || r(e, "is not a valid uid."), t.part(i.def) || r(e, `is a "${i.def}", which is not in catalog ${t.version}.`);
	}
	let i = /* @__PURE__ */ new Set();
	for (let [n, a] of Object.entries(e.connections)) {
		let o = `connections.${n}`;
		(a.uid !== n || n !== et(a.plug.part, a.plug.plug)) && r(o, "its uid must be \"<plug part>:<plug>\".");
		let s = e.parts[a.plug.part], c = e.parts[a.port.part];
		s || r(o, `its plug is on "${a.plug.part}", which is not a part of this machine.`), c || r(o, `its port is on "${a.port.part}", which is not a part of this machine.`);
		let l = s ? t.plug(s.def, a.plug.plug) : void 0, u = c ? t.port(c.def, a.port.port) : void 0;
		s && !l && r(o, `"${s.def}" has no plug called "${a.plug.plug}".`), c && !u && r(o, `"${c.def}" has no port called "${a.port.port}".`), l && u && !it(l, u) && r(o, `a ${l.type} plug is in a ${u.type} port, which it does not fit.`);
		let d = s ? t.part(s.def) : void 0;
		d && l && a.kind === "cable" !== F(d, l) && r(o, `is marked "${a.kind}", which is wrong for that plug.`), (s?.at === "bin" || c?.at === "bin") && r(o, "connects a part that is still in the bin."), a.plug.part === a.port.part && r(o, "plugs a part into itself.");
		let f = `${a.port.part}:${a.port.port}`;
		i.has(f) && r(o, `the port ${f} has two plugs in it.`), i.add(f);
	}
	for (let [n, a] of Object.entries(e.parts)) for (let e of t.part(a.def)?.ports ?? []) if (e.covers && i.has(M(n, e.id))) for (let t of e.covers) i.has(M(n, t)) || r(`parts.${n}`, `${e.label} is filled over ${t}, which is empty.`);
	for (let [n, i] of _t(e, t)) {
		let t = e.parts[n]?.at;
		t !== i && r(`parts.${n}.at`, `is "${String(t)}", but its connections put it at "${i}".`);
	}
	for (let [t, n] of Object.entries(e.thermal)) Number.isFinite(n) || r(`thermal.${t}`, "must be a finite temperature."), e.parts[t] || r(`thermal.${t}`, "is the temperature of a part this machine does not have.");
	for (let n of Object.keys(e.disks)) {
		let i = e.parts[n];
		i && t.part(i.def)?.kind === "storage" || r(`disks.${n}`, "is the disk of something that is not a drive in this machine.");
	}
	return e.boot.phase === "off" && (Object.keys(e.boot.leds).length > 0 || e.boot.screen.kind !== "off") && r("boot", "the machine is off, but an LED is lit or the screen is on."), e.boot.phase !== "off" && e.boot.phase !== "power" && e.power.psu !== "on" && r("power.psu", `the machine is running, but its power supply is "${e.power.psu}".`), e.log.length > 200 && r("log", `holds ${e.log.length} entries; the cap is 200.`), e.boot.sinceMs > e.clockMs && r("boot.sinceMs", "is later than the clock."), n;
}
// ../engine/src/core/save.ts
var zr = /^[0-9a-f]{64}$/, Br = 2e6;
function Vr(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Hr(e) {
	let t = [], n = (e, n) => {
		t.push({
			where: e,
			what: n
		});
	};
	if (!Vr(e)) return n("save", "must be an object."), t;
	typeof e.engine == "string" && ur.test(e.engine) || n("save.engine", "must be a version like \"0.1.0\"."), typeof e.catalog == "string" && ur.test(e.catalog) || n("save.catalog", "must be a version like \"0.1.0\"."), (typeof e.schema != "number" || !Number.isInteger(e.schema) || e.schema < 1) && n("save.schema", "must be a whole number of 1 or more.");
	let r = e.scenario;
	if (Vr(r) && typeof r.id == "string" && typeof r.version == "string" || n("save.scenario", "must be { id, version }."), (typeof e.seed != "number" || !Number.isInteger(e.seed) || e.seed < 0 || e.seed > 0xffffffff) && n("save.seed", "must be a whole number from 0 to 4294967295."), !Array.isArray(e.actions)) n("save.actions", "must be a list.");
	else {
		let t = 0;
		e.actions.forEach((e, r) => {
			let i = `save.actions[${r}]`;
			if (!Vr(e) || !Vr(e.action) || typeof e.action.type != "string") {
				n(i, "must be { atMs, action } where the action has a type.");
				return;
			}
			let a = e.atMs;
			typeof a != "number" || !Number.isInteger(a) || a < 0 || a % 100 != 0 ? n(`${i}.atMs`, "must be a multiple of 100 ms.") : (a < t && n(`${i}.atMs`, "is earlier than the action before it."), t = a);
		});
	}
	return Vr(e.snapshot) || n("save.snapshot", "must be a machine state."), typeof e.hash == "string" && zr.test(e.hash) || n("save.hash", "must be 64 hex digits."), e.refused !== void 0 && !Array.isArray(e.refused) && n("save.refused", "must be a list, or be left out."), t;
}
function Ur(e, t = {}) {
	let n = t.to ?? 1, r = t.using ?? qn, i = Hr(e);
	if (i.length > 0) throw new or("The save", i);
	let a = e;
	if (a.schema > n) throw new or("The save", [{
		where: "save.schema",
		what: `is ${a.schema}, made by a newer Rig. This Rig reads schema ${n} and older.`
	}]);
	for (; a.schema < n;) {
		let e = a.schema, t = r.all().find((t) => t.from === e);
		if (!t) throw new or("The save", [{
			where: "save.schema",
			what: `is ${e}, and there is no migration from schema ${e}.`
		}]);
		if (a = t.migrate(a), a.schema !== t.to || a.schema <= e) throw Error(`The save migration "${t.id}" did not move the save from schema ${e} to ${t.to}.`);
	}
	return a;
}
function Wr(e, t, n) {
	let r = Ur(e), i = [];
	if ((r.scenario.id !== t.id || r.scenario.version !== t.version) && i.push({
		where: "save.scenario",
		what: `is ${r.scenario.id} ${r.scenario.version}, but this is ${t.id} ${t.version}.`
	}), ir(n.version, r.catalog) || i.push({
		where: "save.catalog",
		what: `was made with catalog ${r.catalog}, which catalog ${n.version} does not satisfy.`
	}), i.length === 0) {
		let e;
		try {
			e = Nr(r.snapshot);
		} catch {
			e = null;
		}
		if (e !== r.hash) i.push({
			where: "save.hash",
			what: "does not match the snapshot: the file was changed or damaged."
		});
		else for (let e of Rr(r.snapshot, n)) i.push({
			where: `save.snapshot.${e.where}`,
			what: e.what
		});
	}
	if (i.length > 0) throw new or("The save", i);
	return r;
}
function Gr(e, t, n) {
	let r = Ur(e), i = r.hash, a = j(Ht(t, n, r.seed), !0), o = 0, s = (e) => {
		for (; a.clockMs < e;) {
			if (o >= 2e6) return !1;
			a = Qn(Dt(a, n).machine, t, n).machine, o += 1;
		}
		return !0;
	};
	for (let e = 0; e < r.actions.length; e += 1) {
		let o = r.actions[e];
		if (o.atMs < a.clockMs) return {
			ok: !1,
			reason: "clock",
			detail: `Action ${e} is stamped earlier than the one before it.`,
			expected: i
		};
		if (!s(o.atMs)) return {
			ok: !1,
			reason: "too-long",
			detail: `The replay passed ${Br} steps.`,
			expected: i
		};
		let c = Et(a, o.action, n);
		if (c.refused) return {
			ok: !1,
			reason: "refused",
			detail: `Action ${e} (${o.action.type}) was refused on replay: ${c.refused.code}.`,
			expected: i
		};
		a = Qn(c.machine, t, n).machine;
	}
	let c = r.snapshot.clockMs;
	if (typeof c != "number" || c < a.clockMs || c % 100 != 0) return {
		ok: !1,
		reason: "clock",
		detail: "The snapshot is stamped earlier than the last action.",
		expected: i
	};
	if (!s(c)) return {
		ok: !1,
		reason: "too-long",
		detail: `The replay passed ${Br} steps.`,
		expected: i
	};
	let l = Nr(a);
	return l === i ? {
		ok: !0,
		hash: l,
		machine: a
	} : {
		ok: !1,
		reason: "hash",
		detail: "The replay ended in a different state from the save.",
		hash: l,
		expected: i
	};
}
// ../engine/src/version.ts
var Kr = "0.3.0", qr = /* @__PURE__ */ new WeakSet(), Jr = /* @__PURE__ */ new WeakMap();
function Yr(e, t) {
	qr.has(e) || (wr(e), qr.add(e));
	let n = rr(e), r = Jr.get(t);
	return r?.has(e) || (Ar(t, n), r || (r = /* @__PURE__ */ new WeakSet(), Jr.set(t, r)), r.add(e)), n;
}
function Xr(e) {
	let { scenario: t } = e, n = Yr(e.catalog, t), r, i = [], a = [];
	if (e.save !== void 0) {
		let o = Wr(JSON.parse(JSON.stringify(e.save)), t, n);
		r = j(o.snapshot, !0), i.push(...o.actions.map((e) => j(e, !0))), a.push(...o.refused ?? []);
	} else r = j(Ht(t, n, e.seed), !0);
	let o = 0, s = /* @__PURE__ */ new Map(), c = (e) => {
		let t, n = !1;
		for (let r of e) {
			let e = s.get(r.type);
			if (e) for (let i of [...e]) try {
				i(r);
			} catch (e) {
				n || (t = e), n = !0;
			}
		}
		if (n) throw t;
	};
	return {
		get state() {
			return r;
		},
		get view() {
			return ft(r);
		},
		get findings() {
			return Yn(r, n);
		},
		get wiring() {
			return Lt(r, n, ft(r));
		},
		get report() {
			return er(r, t, n);
		},
		get hints() {
			return $n(r, t, n);
		},
		get picture() {
			return tr(r, Lt(r, n, ft(r)));
		},
		scenario: t,
		catalog: n,
		refusals: a,
		dispatch(e) {
			let o;
			try {
				o = JSON.parse(JSON.stringify(e));
			} catch {
				o = null;
			}
			let s = o?.type === "hint.use" && $n(r, t, n).some((e) => e.id === o.id && !e.unlocked) ? {
				machine: r,
				events: [],
				refused: { ...$e }
			} : Et(r, o, n);
			if (s.refused) {
				let { code: e, why: t } = s.refused;
				return a.push({
					atMs: r.clockMs,
					action: o,
					code: e
				}), a.length > 200 && a.splice(0, a.length - 200), c([{
					type: "refused",
					atMs: r.clockMs,
					action: o,
					code: e,
					why: t
				}]), {
					ok: !1,
					refused: s.refused
				};
			}
			i.push(j({
				atMs: r.clockMs,
				action: o
			}, !0));
			let l = Qn(s.machine, t, n);
			r = l.machine;
			let u = [...s.events, ...l.events];
			return c([...u, {
				type: "changed",
				atMs: r.clockMs
			}]), {
				ok: !0,
				events: u
			};
		},
		can(e) {
			return Tt(r, e, n);
		},
		tick(e) {
			if (typeof e != "number" || !Number.isFinite(e) || e < 0) throw TypeError(`tick() needs a time in ms of 0 or more, but got ${String(e)}.`);
			o += e;
			let i = [], a = !1;
			for (; o >= 100;) {
				o -= 100;
				let e = Dt(r, n), s = Qn(e.machine, t, n);
				r = s.machine;
				for (let t of e.events) i.push(t);
				for (let e of s.events) i.push(e);
				a = !0;
			}
			return a && c([...i, {
				type: "changed",
				atMs: r.clockMs
			}]), i;
		},
		on(e, t) {
			let n = s.get(e);
			n || (n = /* @__PURE__ */ new Set(), s.set(e, n));
			let r = t;
			return n.add(r), () => {
				s.get(e)?.delete(r);
			};
		},
		save() {
			let e = {
				engine: Kr,
				catalog: n.version,
				schema: 1,
				scenario: {
					id: t.id,
					version: t.version
				},
				seed: r.seed,
				actions: [...i],
				snapshot: r,
				hash: Nr(r)
			};
			return a.length > 0 && (e.refused = [...a]), e;
		}
	};
}
var Zr = {
	create: Xr,
	hash(e) {
		return Nr(e);
	},
	replay(e) {
		let t = Yr(e.catalog, e.scenario);
		return Gr(e.save, e.scenario, t);
	}
};
// ../engine/src/core/intent.ts
function Qr(e, t, n, r, i) {
	let a = P(e, t, n), o = a?.plugs.find((e) => e.id === r);
	return a?.kind === "paste" ? {
		type: "paste.apply",
		paste: n,
		cpu: i.part
	} : a && o && F(a, o) ? {
		type: "cable.connect",
		cable: n,
		end: r,
		port: M(i.part, i.port)
	} : {
		type: "part.seat",
		part: n,
		plug: r,
		port: M(i.part, i.port)
	};
}
function $r(e, t, n, r) {
	let i = P(e, t, n), a = i?.plugs.find((e) => e.id === r);
	return i && a && F(i, a) ? {
		type: "cable.disconnect",
		cable: n,
		end: r
	} : {
		type: "part.remove",
		part: n
	};
}
// ../../node_modules/.pnpm/preact@11.3.0/node_modules/preact/dist/preact.mjs
var V, ei, ti, ni, ri, ii, ai, oi, si, ci, li, ui = Symbol.for("pv"), di = {}, fi = [], pi = /^m(i|n|o|s|text|space)$/, mi = Array.isArray, hi = fi.slice, gi = Object.assign;
function _i(e) {
	e && e.parentNode && e.remove();
}
function vi(e, t, n) {
	var r, i, a, o = {}, s = arguments.length;
	for (a in t) a == "key" ? r = t[a] : a == "ref" && typeof e != "function" ? i = t[a] : o[a] = t[a];
	return s > 2 && (o.children = s > 3 ? hi.call(arguments, 2) : n), yi(e, o, r, i, null);
}
function yi(e, t, n, r, i) {
	var a = {
		type: e,
		props: t,
		key: n,
		ref: r,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: ui,
		__v: i || ++ei,
		__i: -1,
		__u: 0
	};
	return !i && V.vnode && V.vnode(a), a;
}
function H(e) {
	return e.children;
}
function bi(e, t) {
	this.props = e, this.context = t, this.__g = 0;
}
function xi(e, t) {
	if (t != null) {
		for (var n; t < e.__k.length; t++) if ((n = e.__k[t]) && n.__e) return n.__e;
		if (typeof e.type != "function" || e.props.__P) return null;
	}
	return e.__ && xi(e.__, e.__i + 1);
}
function Si(e) {
	(8 & e.__g || (e.__g |= 8, ni.push(e), ii++)) && ri == V.debounceRendering || ((ri = V.debounceRendering) || queueMicrotask)(Ci);
}
function Ci() {
	try {
		for (var e, t, n, r, i, a, o, s = 1; ni.length;) if (V.__k && V.__k(), ni.length > s && ni.sort(ai), e = ni.shift(), s = ni.length, e && 8 & e.__g && (i = e.__P) && (r = (t = e.__v).__e, a = [], o = [], (n = gi({ constructor: ui }, t)).__v = t.__v + 1, V.vnode && V.vnode(n), ji(i, n, t, e.__n, i.namespaceURI, 32 & t.__u ? [r] : null, a, r || xi(t), 32 & t.__u, o), n.__v = t.__v, n.__.__k[n.__i] = n, Pi(a, n, o), t.__ = t.__e = null, n.__e != r)) for (; (n = n.__) && n.__c && !n.props.__P;) n.__e = null, n.__k.some(function(e) {
			return e && (n.__e = e.__e);
		});
	} finally {
		(ii = ni.length) && (ri || queueMicrotask)(Ci);
	}
}
function wi(e, t, n, r, i, a, o, s, c, l, u) {
	var d, f, p, m, h, g, _, v = r.__k || fi;
	for (mi(t) || (t = [t]), c = Ti(n, t, v, c, g = t.length), d = 0; d < g; d++) (p = n.__k[d]) != null && (f = ~p.__i && v[p.__i] || di, p.__i = d, _ = ji(e, p, f, i, a, o, s, c, l, u), m = p.__e, (f.ref != p.ref || 8 & f.__u) && (f.ref && Ii(f.ref, null, p, f), p.ref && u.push(p.ref, p.__c || m, p)), h ||= m, !(4 & p.__u) || p.__v && c && c == f.__e && typeof p.type == "function" ? typeof p.type == "function" && _ !== void 0 ? c = _ : m && (c = m.nextSibling) : c = Ei(p, c, e, !f.__v), f.__ && (f.__ = f.__e = null), p.__u &= -21);
	return n.__e = h, c;
}
function Ti(e, t, n, r, i) {
	var a, o, s, c, l, u, d, f, p, m = n.length, h = m, g = 0, _ = 0, v = e.__k = Array(i);
	for (a = 0; a < i; a++) (o = t[a]) != null && typeof o != "boolean" && typeof o != "function" ? (typeof o != "object" || o.constructor === String ? o = v[a] = yi(null, o) : mi(o) ? o = v[a] = yi(H, { children: o }) : o.constructor === ui && o.__b ? o = v[a] = yi(o.type, o.props, o.key, o.ref, o.__v) : v[a] = o, c = a + g, o.__ = e, o.__b = e.__b + 1, s = null, ~(l = o.__i = Di(o, n, c, h)) && (h--, (s = n[l]) && (s.__u |= 2)), s && s.__v ? (o.__u |= 16, l == c - 1 ? g-- : l == c + 1 ? g++ : l != c && (l > c ? g-- : g++, _ = 1)) : (~l || (i > m ? g-- : i < m && g++), typeof o.type != "function" && (o.__u |= 4))) : v[a] = null;
	if (_) {
		for (u = [], d = [], a = 0; a < i; a++) if ((o = v[a]) && 16 & o.__u) {
			for (g = 0, f = u.length; g < f;) u[p = g + f >> 1] < o.__i ? g = p + 1 : f = p;
			u[g] = o.__i, d[a] = g + 1;
		}
		for (g = u.length; a--;) d[a] && (d[a] == g ? g-- : v[a].__u |= 4);
	}
	if (h) for (a = 0; a < m; a++) !(s = n[a]) || 2 & s.__u || (s.__e == r && (r = xi(s)), Li(s, s));
	return r;
}
function Ei(e, t, n, r) {
	var i, a, o, s, c;
	if (typeof e.type == "function") {
		if (e.props.__P) return t;
		if (i = e.__k) for (a = 0; a < i.length; a++) (o = i[a]) && (o.__ = e, t = Ei(o, t, n, !1));
		return t;
	}
	for (t && !t.parentNode && (t = xi(e)) && !t.parentNode && (t = null), s = e.__e, c = t; c && c.nodeType == 8;) c = c.nextSibling;
	for (s != c && (!r && n.moveBefore && s.parentNode ? n.moveBefore(s, t) : n.insertBefore(s, t || null)), t = s; (t &&= t.nextSibling) && t.nodeType == 8 && !t.data.startsWith("$s"););
	return t;
}
function Di(e, t, n, r) {
	var i, a = e.key, o = e.type, s = t[n], c = s && !(2 & s.__u);
	if (s === null && a == null || c && a == s.key && o == s.type) return n;
	if (r > +!!c) {
		for (i = n - 1; i >= 0; i--) if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
		for (i = n + 1; i < t.length; i++) if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
	}
	return -1;
}
function Oi(e, t, n) {
	n ??= "", t[0] == "-" ? e.setProperty(t, n) : e[t] = n;
}
function ki(e, t, n, r, i) {
	var a, o;
	if (t == "style") {
		if (typeof n == "string") e.style.cssText = n;
		else {
			if (typeof r == "string" && (e.style.cssText = r = ""), r) for (t in r) n && t in n || Oi(e.style, t);
			if (n) for (t in n) r && n[t] === r[t] || Oi(e.style, t, n[t]);
		}
	} else if (t[0] == "o" && t[1] == "n") typeof n != "function" && (n = null), (e.__e ||= {})[t] = n, n && typeof r == "function" || (o = li[t] || (li[t] = Ai(t)), (e.__a ||= {})[t] = ci, a = t != (t = t.replace(si, "$1")), (t = t.slice(2))[0] < "a" && (t = t.toLowerCase()), n ? e.addEventListener(t, o, a) : e.removeEventListener(t, o, a));
	else {
		if (i == "http://www.w3.org/2000/svg") t = t.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
		else if (t != "width" && t != "height" && t != "href" && t != "list" && t != "form" && t != "tabIndex" && t != "download" && t != "rowSpan" && t != "colSpan" && t != "role" && t != "popover" && t in e) try {
			e[t] = n ?? "";
			return;
		} catch {}
		if (typeof n == "function") return;
		n == null || !1 === n && t[4] != "-" ? e.removeAttribute(t) : e.setAttribute(t, t == "popover" && n == 1 ? "" : n);
	}
}
function Ai(e) {
	return function(t) {
		var n = this.__e;
		if (n) {
			if (n = n[e], t[oi] == null) t[oi] = ci++;
			else if (t[oi] < this.__a[e]) return;
			return n(V.event ? V.event(t) : t);
		}
	};
}
function ji(e, t, n, r, i, a, o, s, c, l) {
	var u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E, D, O = t.type;
	if (t.constructor !== ui) return null;
	128 & n.__u && (c = 32 & n.__u, u = n.__c.__z) && (t.__u |= c, d = a = [], u.nodeType == 8 ? s = Mi(u, a) : a.push(u), s = a[0] || s), (u = V.__b) && u(t);
	e: if (typeof O == "function") {
		f = o.length;
		try {
			if (_ = t.props, v = (u = O.prototype) && u.render, y = (u = O.contextType) && r[u.__c], b = u ? y ? y.props.value : u.__ : r, (p = n.__c) ? (t.__c = p, 2 & p.__g && (p.__g |= 1)) : (v ? t.__c = p = new O(_, b) : (t.__c = p = new bi(_, b), p.constructor = O, p.render = Ri), y && y.sub(p), p.state || (p.state = {}), p.__n = r, p.__g |= 8, p.__h = [], p.__k = []), v && (p.__s || (p.__s = p.state), O.getDerivedStateFromProps && (p.__s == p.state && (p.__s = gi({}, p.__s)), gi(p.__s, O.getDerivedStateFromProps(_, p.__s)))), m = p.props, h = p.state, p.__v = t, n.__c) {
				if (_ !== m && v && !O.getDerivedStateFromProps && p.componentWillReceiveProps && p.componentWillReceiveProps(_, b), t.__v == n.__v && !(8 & p.__g) || !(4 & p.__g) && p.shouldComponentUpdate && !1 === p.shouldComponentUpdate(_, p.__s, b)) {
					t.__v != n.__v && (p.props = _, p.state = p.__s, p.__g &= -9), t.__e = n.__e, t.__k = n.__k, t.__k.some(function(e) {
						e && (e.__ = t);
					}), fi.push.apply(p.__h, p.__k), p.__k = [], p.__h.length && o.push(p), s = xi(n);
					break e;
				}
				p.componentWillUpdate && p.componentWillUpdate(_, p.__s, b), v && p.componentDidUpdate && p.__h.push(function() {
					p.componentDidUpdate(m, h, g);
				});
			} else v && !O.getDerivedStateFromProps && p.componentWillMount && p.componentWillMount(), v && p.componentDidMount && p.__h.push(p.componentDidMount);
			p.context = b, p.props = _, p.__P = e, p.__g &= -5, x = V.__r, S = v ? 1 : 25;
			do
				p.__g &= -9, x && x(t), u = p.render(p.props, p.state = p.__s, p.context);
			while (8 & p.__g && --S);
			v && (fi.push.apply(p.__h, p.__k), p.__k = []), p.state = p.__s, p.getChildContext && (r = gi({}, r, p.getChildContext())), v && n.__c && p.getSnapshotBeforeUpdate && (g = p.getSnapshotBeforeUpdate(m, h)), C = u && u.type === H && u.key == null ? u.props.children : u, _.__P && (u = s, i = (e = _.__P).namespaceURI, c = a = null, n.props && n.props.__P != e && (n.__k.some(function(e) {
				e && Li(e, e);
			}), n.__k = null), s = n.__k && xi(n, 0)), s = wi(e, C, t, n, r, i, a, o, s, c, l), _.__P && (t.__e = null, s = u), t.__u &= -161, d && d.some(_i), p.__h.length && o.push(p), 1 & p.__g && (p.__g &= -4);
		} catch (e) {
			if (o.length = f, t.__v = null, c || a) {
				if (e && e.then) {
					if (t.__u |= 128 | c, a) {
						for (~(E = a.indexOf(s || void 0)) || (E = a.length); (D = a[E - 1]) && D.nodeType == 8;) E--;
						for (; E < a.length; E++) if (D = a[E]) {
							if (a[E] = null, w) {
								if (D == T) break;
							} else {
								if (D.nodeType != 8) break;
								D.data.startsWith("$s") && (T = Mi(w = D));
							}
						}
					}
					if (!w) {
						for (; s && s.nodeType == 8 && s.nextSibling;) s = s.nextSibling;
						w = s;
					}
					(u = Mi(w = t.__c.__z || (t.__c.__z = w))) ? (t.__e = w, s = u) : t.__e = s, s &&= s.nextSibling;
				} else a && a.some(_i);
			} else t.__e = n.__e;
			t.__k ||= n.__k || [], t.__k.some(function(e) {
				e && (e.__ = t);
			}), e && e.then || Ni(t), (u = n.__c) && u.__v != t && ((t.__c = u).__v = t), V.__e(e, t, n);
		}
	} else s = t.__e = Fi(n.__e, t, n, r, i, a, o, c, l, e);
	return (u = V.diffed) && u(t), s;
}
function Mi(e, t) {
	if (e && e.nodeType == 8 && e.data.startsWith("$s")) for (var n = 1; e = e.nextSibling;) {
		if (e.nodeType == 8) {
			if (e.data.startsWith("$s")) n++;
			else if (e.data.startsWith("/$s") && !--n) return e;
		}
		t && t.push(e);
	}
}
function Ni(e) {
	e && (e.__c && (e.__c.__g |= 4), e.__k && e.__k.some(Ni));
}
function Pi(e, t, n) {
	for (var r = 0; r < n.length;) Ii(n[r++], n[r++], n[r++]);
	V.__c && V.__c(t, e), e.some(function(t) {
		try {
			e = t.__h, t.__h = [], e.some(function(e) {
				e.call(t);
			});
		} catch (e) {
			V.__e(e, t.__v);
		}
	});
}
function Fi(e, t, n, r, i, a, o, s, c, l) {
	var u, d, f, p, m, h, g, _, v = n.props || di, y = t.props, b = t.type;
	if (b == "svg" ? i = "http://www.w3.org/2000/svg" : b == "math" ? i = "http://www.w3.org/1998/Math/MathML" : i ||= "http://www.w3.org/1999/xhtml", a) {
		for (u = 0; u < a.length; u++) if ((m = a[u]) && (b ? m.localName == b : m.nodeType == 3)) {
			e = m, a[u] = null;
			break;
		}
	}
	if (!e) {
		if (_ = l.ownerDocument || document, !b) return _.createTextNode(y);
		e = _.createElementNS(i, b, y.is ? y : l), s &&= (V.__m && V.__m(t, a), !1), a = null;
	}
	if (b) {
		if (l = b == "template" && e.content || e, a = b == "textarea" && y.defaultValue != null ? null : a && hi.call(l.childNodes), !s && a) for (v = {}, u = 0; u < e.attributes.length; u++) v[(m = e.attributes[u]).name] = m.value;
		for (u in v) m = v[u], u == "dangerouslySetInnerHTML" ? f = m : u == "children" || u in y || u == "value" && "defaultValue" in y || u == "checked" && "defaultChecked" in y || ki(e, u, null, m, i);
		for (u in y) m = y[u], u == "children" ? p = m : u == "dangerouslySetInnerHTML" ? d = m : u == "value" ? h = m : u == "checked" ? g = m : s && typeof m != "function" || v[u] === m || ki(e, u, m, v[u], i);
		d ? (s || f && (d.__html == f.__html || d.__html == e.innerHTML) || (e.innerHTML = d.__html), t.__k = []) : (f && (e.textContent = ""), (b == "foreignObject" || i == "http://www.w3.org/1998/Math/MathML" && pi.test(b)) && (i = "http://www.w3.org/1999/xhtml"), wi(l, p, t, n, r, i, a, o, a ? a[0] : n.__k && xi(n, 0), s, c), a && a.some(_i)), s && b != "textarea" || (u = "value", b == "progress" && h == null ? e.removeAttribute(u) : h == null || h === e[u] && (b != "progress" || h) || ki(e, u, h, v[u], i), u = "checked", g != null && g != e[u] && ki(e, u, g, v[u], i));
	} else v === y || s && e.data == y || (e.data = y);
	return e;
}
function Ii(e, t, n, r) {
	try {
		typeof e == "function" ? t ? t.__x = e(t) || 1 : (r &&= r.__c || r.__e) && (t = r.__x) && (r.__x = null, typeof t == "function" ? t() : e(null)) : e.current = t;
	} catch (e) {
		V.__e(e, n);
	}
}
function Li(e, t, n) {
	var r, i, a, o;
	if (V.unmount && V.unmount(e), !(r = e.ref) || r.current && r.current != e.__e || Ii(r, null, t, e), r = e.__c) {
		if (r.componentWillUnmount) try {
			r.componentWillUnmount();
		} catch (e) {
			V.__e(e, t);
		}
		r.__P = r.__n = null;
	}
	if (r = e.__k) for (o = 0; o < r.length; o++) r[o] && Li(r[o], t, typeof e.type != "function" || n && !e.props.__P);
	n || ((r = e.__c) && (r = r.__z) && (i = Mi(r, a = [])) && (r == e.__e && a.some(_i), _i(i), _i(r)), _i(e.__e)), e.__e = e.__c = e.__ = null;
}
function Ri(e, t, n) {
	return this.constructor(e, n);
}
function zi(e, t) {
	var n, r, i, a;
	V.__ && V.__(e, t), t.nodeType == 9 && (t = t.documentElement), r = (n = e && 32 & e.__u) ? null : t.__k, t.__k = yi(H, { children: [e] }), i = [], a = [], ji(t, t.__k, r || di, di, t.namespaceURI, r ? null : t.firstChild ? hi.call(t.childNodes) : null, i, r ? r.__e : t.firstChild, n, a), Pi(i, t.__k, a), t.__k.props.children = null;
}
V = { __e: function(e, t, n, r) {
	for (var i, a, o; t = t.__;) if ((i = t.__c) && (t = i.__v) && !(1 & i.__g)) {
		i.__g |= 4;
		try {
			if ((o = (a = i.constructor) && a.getDerivedStateFromError) && i.setState(a.getDerivedStateFromError(e)), i.componentDidCatch && (i.componentDidCatch(e, r || {}), o = 1), o && 8 & i.__g) return void (i.__g |= 2);
		} catch (t) {
			e = t;
		}
	}
	throw ii = 0, e;
} }, ei = 0, ti = function(e) {
	return e != null && e.constructor === ui;
}, bi.prototype.setState = function(e, t) {
	var n = this.__s;
	n && n != this.state || (n = this.__s = gi({}, this.state)), typeof e == "function" && (e = e(gi({}, n), this.props)), e && (gi(n, e), this.__v && (t && this.__k.push(t), Si(this)));
}, bi.prototype.forceUpdate = function(e) {
	this.__v && (this.__g |= 4, e && this.__h.push(e), Si(this));
}, bi.prototype.render = H, ni = [], ii = 0, ai = function(e, t) {
	return e.__v.__b - t.__v.__b;
}, oi = Symbol(), si = /(PointerCapture)$|Capture$/i, ci = 0, li = {};
function Bi(e, t, n) {
	let r = !1, i = null, a = null, o = (n) => {
		if (i = null, r) {
			if (a !== null) {
				let t = Math.min(Math.max(n - a, 0), 250);
				t > 0 && e.tick(t);
			}
			a = n, i = t.request(o);
		}
	}, s = () => {
		r = !1, a = null, i !== null && t.cancel(i), i = null;
	};
	return {
		get running() {
			return r;
		},
		run() {
			r || (r = !0, a = null, i = t.request(o), n?.(!0));
		},
		pause() {
			r && (s(), n?.(!1));
		},
		stop() {
			s();
		}
	};
}
function Vi(e) {
	return {
		request: (t) => e.requestAnimationFrame(t),
		cancel: (t) => {
			e.cancelAnimationFrame(t);
		}
	};
}
// ../../node_modules/.pnpm/preact@11.3.0/node_modules/preact/hooks/dist/hooks.mjs
var Hi, Ui, Wi, Gi = Object.is, Ki = 0, qi = [], Ji = [], U = V, Yi = U.__r, Xi = U.diffed, Zi = U.__c, Qi = U.unmount;
function $i(e) {
	var t = Hi++;
	U.__h && U.__h(Ui, t, Ki || e), Ki = 0;
	var n = Ui.__H || (Ui.__H = {
		__: [],
		__h: []
	});
	return n.__[t] || (n.__[t] = {});
}
function W(e, t) {
	var n = $i(3);
	!U.__s && ca(n.__H, t) && (n.__P = !0, n.__ = e, n.u = t, Ui.__H.__h.push(n));
}
function G(e) {
	return Ki = 5, ea(function() {
		return { current: e };
	}, []);
}
function ea(e, t) {
	var n = $i(7);
	return ca(n.__H, t) && (n.__ = e(), n.__H = t), n.__;
}
function ta(e) {
	for (var t, n = [], r = function() {
		try {
			oa(t);
		} catch (r) {
			e ? U.__e(r, { __: (t = t.__P) && t.__v }) : (t.__c = function() {
				throw r;
			}, n.push(t));
		}
	}; t = Ji.shift();) r();
	Ji = n;
}
function na() {
	var e;
	do
		for (ta(1); e = qi.shift();) {
			var t = e.__H;
			if (e.__P && t) try {
				t.__h.some(oa), t.__h.some(sa), t.__h = [];
			} catch (n) {
				t.__h = [], U.__e(n, e.__v);
			}
		}
	while (Ji.length);
}
U.__k = ta, U.__r = function(e) {
	Yi && Yi(e);
	var t = e.__c, n = t.__H;
	n && (Ui == t ? t.__h = [] : (n.__h.some(oa), n.__h.some(sa)), n.__h = [], n.__.some(function(e) {
		e.__N && (e.__ = e.__N), e.u = e.__N = void 0;
	})), Ui = t, Hi = 0;
}, U.diffed = function(e) {
	Xi && Xi(e);
	var t = e.__c;
	t && t.__H && (t.__H.__h.length && aa(qi.push(t)), t.__H.__.some(function(e) {
		e.u && (e.__H = e.u);
	})), Ui = null;
}, U.__c = function(e, t) {
	t.some(function(e) {
		try {
			e.__h.some(oa), e.__h = e.__h.filter(function(e) {
				return !e.__ || sa(e);
			});
		} catch (t) {
			e.__h = [function() {
				throw t;
			}];
		}
	}), Zi && Zi(e, t);
}, U.unmount = function(e) {
	Qi && Qi(e);
	var t, n, r = e.__c;
	r && r.__H && (r.__H.__.some(function(r) {
		try {
			if (r.__P && r.__c) {
				if (n === void 0) {
					for (n = e.__; n && (!n.__c || !n.__c.__P);) n = n.__;
					n &&= n.__c;
				}
				r.__P = n, aa(Ji.push(r));
			} else oa(r);
		} catch (e) {
			t = e;
		}
	}), r.__H = void 0, t && U.__e(t, r.__v));
};
var ra = typeof requestAnimationFrame == "function";
function ia(e) {
	var t = function() {
		clearTimeout(n), ra && cancelAnimationFrame(r), setTimeout(e);
	}, n = setTimeout(t, 35), r = ra && requestAnimationFrame(t);
}
function aa(e) {
	e != 1 && Wi == U.requestAnimationFrame || ((Wi = U.requestAnimationFrame) || ia)(na);
}
function oa(e) {
	var t = e.__c;
	typeof t == "function" && (e.__c = void 0, t());
}
function sa(e) {
	e.__c = e.__();
}
function ca(e, t) {
	return !e || e.length != t.length || t.some(function(t, n) {
		return !Gi(t, e[n]);
	});
}
// ../../node_modules/.pnpm/@preact+signals-core@1.15.0/node_modules/@preact/signals-core/dist/signals-core.module.js
var la = Symbol.for("preact-signals");
function ua() {
	if (ha > 1) ha--;
	else {
		var e, t = !1;
		for ((function() {
			var e = ya;
			for (ya = void 0; e !== void 0;) {
				var t = e.S;
				if (t.v === e.v) for (var n = t.t; n !== void 0; n = n.x) n.i === e.i && (n.i = t.i);
				e = e.o;
			}
		})(); ma !== void 0;) {
			var n = ma;
			for (ma = void 0, ga++; n !== void 0;) {
				var r = n.u;
				if (n.u = void 0, n.f &= -3, !(8 & n.f) && Sa(n)) try {
					n.c();
				} catch (n) {
					t ||= (e = n, !0);
				}
				n = r;
			}
		}
		if (ga = 0, ha--, t) throw e;
	}
}
function da(e) {
	if (ha > 0) return e();
	va = ++_a, ha++;
	try {
		return e();
	} finally {
		ua();
	}
}
var fa, K = void 0;
function pa(e) {
	var t = K, n = fa;
	K = void 0, fa = void 0;
	try {
		return e();
	} finally {
		K = t, fa = n;
	}
}
var ma = void 0, ha = 0, ga = 0, _a = 0, va = 0, ya = void 0, ba = 0;
function xa(e) {
	if (K !== void 0) {
		var t = e.n;
		if (t === void 0 || t.t !== K) return t = {
			i: 0,
			S: e,
			p: K.s,
			n: void 0,
			t: K,
			e: void 0,
			x: void 0,
			r: t
		}, K.s !== void 0 && (K.s.n = t), K.s = t, e.n = t, 32 & K.f && e.S(t), t;
		if (t.i === -1) return t.i = 0, t.n !== void 0 && (t.n.p = t.p, t.p !== void 0 && (t.p.n = t.n), t.p = K.s, t.n = void 0, K.s.n = t, K.s = t), t;
	}
}
function q(e, t) {
	this.v = e, this.i = 0, this.n = void 0, this.t = void 0, this.l = 0, this.W = t?.watched, this.Z = t?.unwatched, this.name = t?.name;
}
q.prototype.brand = la, q.prototype.h = function() {
	return !0;
}, q.prototype.S = function(e) {
	var t = this, n = this.t;
	n !== e && e.e === void 0 && (e.x = n, this.t = e, n === void 0 ? pa(function() {
		var e;
		(e = t.W) == null || e.call(t);
	}) : n.e = e);
}, q.prototype.U = function(e) {
	var t = this;
	if (this.t !== void 0) {
		var n = e.e, r = e.x;
		n !== void 0 && (n.x = r, e.e = void 0), r !== void 0 && (r.e = n, e.x = void 0), e === this.t && (this.t = r, r === void 0 && pa(function() {
			var e;
			(e = t.Z) == null || e.call(t);
		}));
	}
}, q.prototype.subscribe = function(e) {
	var t = this;
	return ja(function() {
		var n = t.value;
		pa(function() {
			return e(n);
		});
	}, { name: "sub" });
}, q.prototype.valueOf = function() {
	return this.value;
}, q.prototype.toString = function() {
	return this.value + "";
}, q.prototype.toJSON = function() {
	return this.value;
}, q.prototype.peek = function() {
	var e = this;
	return pa(function() {
		return e.value;
	});
}, Object.defineProperty(q.prototype, "value", {
	get: function() {
		var e = xa(this);
		return e !== void 0 && (e.i = this.i), this.v;
	},
	set: function(e) {
		if (e !== this.v) {
			if (ga > 100) throw Error("Cycle detected");
			(function(e) {
				ha !== 0 && ga === 0 && e.l !== va && (e.l = va, ya = {
					S: e,
					v: e.v,
					i: e.i,
					o: ya
				});
			})(this), this.v = e, this.i++, ba++, ha++;
			try {
				for (var t = this.t; t !== void 0; t = t.x) t.t.N();
			} finally {
				ua();
			}
		}
	}
});
function J(e, t) {
	return new q(e, t);
}
function Sa(e) {
	for (var t = e.s; t !== void 0; t = t.n) if (t.S.i !== t.i || !t.S.h() || t.S.i !== t.i) return !0;
	return !1;
}
function Ca(e) {
	for (var t = e.s; t !== void 0; t = t.n) {
		var n = t.S.n;
		if (n !== void 0 && (t.r = n), t.S.n = t, t.i = -1, t.n === void 0) {
			e.s = t;
			break;
		}
	}
}
function wa(e) {
	for (var t = e.s, n = void 0; t !== void 0;) {
		var r = t.p;
		t.i === -1 ? (t.S.U(t), r !== void 0 && (r.n = t.n), t.n !== void 0 && (t.n.p = r)) : n = t, t.S.n = t.r, t.r !== void 0 && (t.r = void 0), t = r;
	}
	e.s = n;
}
function Ta(e, t) {
	q.call(this, void 0, t), this.x = e, this.s = void 0, this.g = ba - 1, this.f = 4;
}
Ta.prototype = new q(), Ta.prototype.h = function() {
	if (this.f &= -3, 1 & this.f) return !1;
	if ((36 & this.f) == 32 || (this.f &= -5, this.g === ba)) return !0;
	if (this.g = ba, this.f |= 1, this.i > 0 && !Sa(this)) return this.f &= -2, !0;
	var e = K;
	try {
		Ca(this), K = this;
		var t = this.x();
		(16 & this.f || this.v !== t || this.i === 0) && (this.v = t, this.f &= -17, this.i++);
	} catch (e) {
		this.v = e, this.f |= 16, this.i++;
	}
	return K = e, wa(this), this.f &= -2, !0;
}, Ta.prototype.S = function(e) {
	if (this.t === void 0) {
		this.f |= 36;
		for (var t = this.s; t !== void 0; t = t.n) t.S.S(t);
	}
	q.prototype.S.call(this, e);
}, Ta.prototype.U = function(e) {
	if (this.t !== void 0 && (q.prototype.U.call(this, e), this.t === void 0)) {
		this.f &= -33;
		for (var t = this.s; t !== void 0; t = t.n) t.S.U(t);
	}
}, Ta.prototype.N = function() {
	if (!(2 & this.f)) {
		this.f |= 6;
		for (var e = this.t; e !== void 0; e = e.x) e.t.N();
	}
}, Object.defineProperty(Ta.prototype, "value", { get: function() {
	if (1 & this.f) throw Error("Cycle detected");
	var e = xa(this);
	if (this.h(), e !== void 0 && (e.i = this.i), 16 & this.f) throw this.v;
	return this.v;
} });
function Ea(e, t) {
	return new Ta(e, t);
}
function Da(e) {
	var t = e.j;
	if (e.j = void 0, typeof t == "function") {
		ha++;
		var n = K;
		K = void 0;
		try {
			t();
		} catch (t) {
			throw e.x = void 0, e.f &= -2, e.f |= 8, Oa(e), t;
		} finally {
			K = n, ua();
		}
	}
}
function Oa(e) {
	for (var t = e.s; t !== void 0; t = t.n) t.S.U(t);
	e.s = void 0, Da(e);
}
function ka(e) {
	if (K !== this) throw Error("Out-of-order effect");
	wa(this), K = e, this.f &= -2;
	try {
		8 & this.f && Oa(this);
	} finally {
		ua();
	}
}
function Aa(e, t) {
	this.x = e, this.j = void 0, this.s = void 0, this.u = void 0, this.f = 32, this.name = t?.name, fa && fa.push(this);
}
Aa.prototype.c = function() {
	var e = this.S();
	try {
		if (8 & this.f || this.x === void 0) return;
		var t = this.x();
		typeof t == "function" && (this.j = t);
	} finally {
		e();
	}
}, Aa.prototype.S = function() {
	if (1 & this.f) throw Error("Cycle detected");
	this.f |= 1, this.f &= -9, Da(this), Ca(this), ha++;
	var e = K;
	return K = this, ka.bind(this, e);
}, Aa.prototype.N = function() {
	2 & this.f || (this.f |= 2, this.u = ma, ma = this);
}, Aa.prototype.d = function() {
	this.x = void 0, this.f |= 8, 1 & this.f || Oa(this);
}, Aa.prototype.dispose = function() {
	this.d();
};
function ja(e, t) {
	var n = new Aa(e, t);
	try {
		n.c();
	} catch (e) {
		throw n.d(), e;
	}
	var r = n.d.bind(n);
	return r[Symbol.dispose] = r, r;
}
// ../../node_modules/.pnpm/@preact+signals@2.12.0_preact@11.3.0/node_modules/@preact/signals/dist/signals.module.js
var Ma, Na, Pa = typeof window < "u" && !!window.__PREACT_SIGNALS_DEVTOOLS__, Fa = [];
ja(function() {
	Ma = this.N;
})();
function Ia(e, t) {
	V[e] = t.bind(null, V[e] || function() {});
}
function La(e) {
	if (Na) {
		var t = Na;
		Na = void 0, t();
	}
	Na = e && e.S();
}
function Ra(e) {
	var t = this, n = e.data, r = Y(n);
	r.name = "ReactiveDom", r.value = n;
	var i = ea(function() {
		for (var e = t, n = t.__v; n = n.__;) if (n.__c) {
			n.__c.__$f |= 4;
			break;
		}
		var i = Ea(function() {
			var e = r.value.value;
			return e === 0 ? 0 : !0 === e ? "" : e || "";
		}), a = Ea(function() {
			return !Array.isArray(i.value) && !ti(i.value);
		}), o = ja(function() {
			if (this.N = Ha, a.value) {
				var t = i.value;
				e.__v && e.__v.__e && e.__v.__e.nodeType === 3 && (e.__v.__e.data = t);
			}
		}), s = t.__$u.d;
		return t.__$u.d = function() {
			o(), s.call(this);
		}, [a, i];
	}, []), a = i[0], o = i[1];
	return a.value ? o.peek() : o.value;
}
Ra.displayName = "ReactiveTextNode", Object.defineProperties(q.prototype, {
	constructor: {
		configurable: !0,
		value: vi(H, null).constructor
	},
	type: {
		configurable: !0,
		value: Ra
	},
	props: {
		configurable: !0,
		get: function() {
			var e = this;
			return { data: { get value() {
				return e.value;
			} } };
		}
	},
	__b: {
		configurable: !0,
		value: 1
	}
}), Ia("__b", function(e, t) {
	if (La(), typeof t.type == "string") {
		var n, r = t.props;
		for (var i in r) if (i !== "children") {
			var a = r[i];
			a instanceof q && (n || (t.__np = n = {}), n[i] = a, r[i] = a.peek());
		}
	}
	e(t);
}), Ia("__r", function(e, t) {
	if (e(t), t.type !== H) {
		La();
		var n, r = t.__c;
		r && (r.__$f &= -2, (n = r.__$u) === void 0 && (r.__$u = n = function(e, t) {
			var n;
			return ja(function() {
				n = this;
			}, { name: t }), n.c = e, n;
		}(function(e) {
			return function() {
				var t;
				Pa && ((t = this.y) == null || t.call(this)), e.__$f |= 1, e.setState({});
			};
		}(r), typeof t.type == "function" ? t.type.displayName || t.type.name : ""))), La(n);
	}
}), Ia("__e", function(e, t, n, r) {
	La(), e(t, n, r);
}), Ia("diffed", function(e, t) {
	La();
	var n;
	if (typeof t.type == "string" && (n = t.__e)) {
		var r = t.__np, i = t.props, a = n.U;
		if (a) for (var o in a) {
			var s = a[o];
			s === void 0 || r && o in r || (s.d(), a[o] = void 0);
		}
		if (r) for (var c in a || (a = {}, n.U = a), r) {
			var l = a[c], u = r[c];
			l === void 0 ? (l = za(n, c, u, i), a[c] = l) : l.o(u, i);
		}
	}
	e(t);
});
function za(e, t, n, r) {
	var i = t in e && e.ownerSVGElement === void 0, a = J(n);
	return {
		o: function(e, t) {
			a.value = e, r = t;
		},
		d: ja(function() {
			this.N = Ha;
			var n = a.value.value;
			r[t] !== n && (r[t] = n, i ? e[t] = n : n != null && (!1 !== n || t[4] === "-") ? e.setAttribute(t, n) : e.removeAttribute(t));
		})
	};
}
Ia("unmount", function(e, t) {
	if (typeof t.type == "string") {
		var n = t.__e;
		if (n) {
			var r = n.U;
			if (r) for (var i in n.U = void 0, r) {
				var a = r[i];
				a && a.d();
			}
		}
		var o = t.__np;
		if (o) {
			var s = t.props;
			for (var c in o) s[c] = o[c];
		}
		t.__np = void 0;
	} else {
		var l = t.__c;
		if (l) {
			l.__$f |= 8;
			var u = l.__$u;
			u && (l.__$u = void 0, u.d());
			var d = l.__$m;
			if (d) {
				l.__$m = void 0;
				for (var f; f = d.pop();) f[Symbol.dispose] && f[Symbol.dispose]();
			}
		}
	}
	e(t);
}), Ia("__k", function(e) {
	return pa(e);
}), Ia("__h", function(e, t, n, r) {
	r < 3 && (t.__$f |= 2), e(t, n, r);
}), bi.prototype.shouldComponentUpdate = function(e, t) {
	if (this.__R) return !0;
	var n = this.__$u, r = n && n.s !== void 0;
	for (var i in t) return !0;
	if (this.__f || typeof this.u == "boolean" && !0 === this.u) {
		var a = 2 & this.__$f;
		if (!(r || a || 4 & this.__$f) || 1 & this.__$f) return !0;
	} else if (!(r || 4 & this.__$f) || 3 & this.__$f) return !0;
	for (var o in e) if (o !== "__source" && e[o] !== this.props[o]) return !0;
	for (var s in this.props) if (!(s in e)) return !0;
	return !1;
};
function Y(e, t) {
	return ea(function() {
		return J(e, t);
	}, []);
}
var Ba = function(e) {
	queueMicrotask(function() {
		queueMicrotask(e);
	});
};
function Va() {
	da(function() {
		for (var e; e = Fa.shift();) Ma.call(e);
	});
}
function Ha() {
	Fa.push(this) === 1 && (V.requestAnimationFrame || Ba)(Va);
}
// ../faces/src/bench/scene.ts
var Ua = 16, Wa = 14, Ga = 400, Ka = [
	"case",
	"monitor",
	"board",
	"psu",
	"gpu",
	"cooler",
	"storage",
	"fan",
	"cpu",
	"memory",
	"battery",
	"paste",
	"cable"
];
function qa(e) {
	let t = Ka.indexOf(e);
	return t === -1 ? Ka.length : t;
}
function Ja(e, t, n, r = {}) {
	let i = [], a = [], o = [], s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = (n) => t.part(e.parts[n]?.def ?? ""), u = pt(e.parts).filter((t) => e.parts[t]?.at !== "bin" && l(t) !== void 0), d = (e) => (n.ofPart.get(e) ?? []).filter((t) => t.kind === "cable" && t.plug.part === e).length, f = (e, t, r, u) => {
		let d = l(e);
		if (!d) return;
		let p = {
			kind: "part",
			uid: e,
			def: d,
			box: t,
			seat: r,
			under: u
		};
		a.push(p), i.push(p), s.set(e, t);
		let m = t.w / d.art.sizeMm[0], h = t.h / d.art.sizeMm[1], g = [...d.ports].sort((e, t) => Number(t.covers !== void 0) - Number(e.covers !== void 0)), _ = new Set(d.ports.filter((t) => n.inPort.has(M(e, t.id))).map((e) => e.id)), v = new Set(d.ports.filter((e) => _.has(e.id)).flatMap((e) => e.covers ?? [])), y = [];
		for (let r of g) {
			let [a, s] = r.at ?? [0, 0], [d, p] = r.size ?? [12, 12], g = {
				x: t.x + a * m,
				y: t.y + s * h,
				w: d * m,
				h: p * h
			}, _ = M(e, r.id), b = n.inPort.get(_) ?? null, x = u || v.has(r.id), S = {
				kind: "port",
				key: _,
				part: e,
				def: r,
				box: g,
				occupant: b,
				under: x
			};
			if (o.push(S), i.push(S), c.set(_, g), b?.kind === "seat") {
				let e = l(b.plug.part)?.plugs.find((e) => e.id === b.plug.plug), t = e?.seated ? {
					x: g.x + e.seated[0],
					y: g.y + e.seated[1],
					w: e.seated[2],
					h: e.seated[3]
				} : g;
				y.push({
					over: r.covers !== void 0,
					draw: () => {
						f(b.plug.part, t, b, x);
					}
				});
			}
		}
		for (let e of y) e.over || e.draw();
		for (let e of y) e.over && e.draw();
	}, p = u.filter((e) => !n.seatOf.has(e)), m = p.filter((e) => l(e)?.kind === "case"), h = p.filter((e) => l(e)?.kind !== "case").filter((e) => !(l(e)?.kind === "cable" && d(e) > 0)).sort((e, t) => qa(l(e)?.kind ?? "") - qa(l(t)?.kind ?? "") || (e < t ? -1 : 1)), g = Ua, _ = Ua, v = Ua;
	for (let e of m) {
		let t = l(e);
		t && (f(e, {
			x: Ua,
			y: v,
			w: t.art.sizeMm[0],
			h: t.art.sizeMm[1]
		}, null, !1), g = Math.max(g, Ua + t.art.sizeMm[0]), v += t.art.sizeMm[1] + Wa, _ = v);
	}
	let y = r.matBelow === !0 || m.length === 0, b = y ? Ua : g + 28, x = y ? _ : Ua, S = y ? Math.max(480, g - Ua) : Ga, C = b, w = x, T = 0;
	for (let e of h) {
		let t = l(e);
		if (!t) continue;
		let [n, r] = t.art.sizeMm;
		C > b && C + n > b + S && (C = b, w += T + Wa, T = 0), f(e, {
			x: C,
			y: w,
			w: n,
			h: r
		}, null, !1), C += n + Wa, T = Math.max(T, r), t.kind === "monitor" && (C = b + S);
	}
	let E = [], D = [], O = (e) => ({
		x: e.x + e.w / 2,
		y: e.y + e.h / 2
	});
	for (let t of u) {
		let n = l(t);
		if (!n) continue;
		let r = n.plugs.filter((e) => F(n, e));
		if (r.length === 0) continue;
		let i = s.get(t), a = r.map((n) => {
			let r = e.connections[`${t}:${n.id}`], i = r ? c.get(M(r.port.part, r.port.port)) : void 0;
			return i ? O(i) : null;
		});
		if (n.kind === "cable") {
			let n = a.find((e) => e !== null) ?? null, o = r.map((e, t) => a[t] || (n ? {
				x: n.x + 26,
				y: n.y + 30
			} : i ? {
				x: i.x + (t === 0 ? 6 : i.w - 6),
				y: i.y + i.h / 2
			} : {
				x: 0,
				y: 0
			}));
			r.forEach((n, r) => {
				E.push({
					key: `${t}:${n.id}`,
					part: t,
					def: n,
					at: o[r],
					connection: e.connections[`${t}:${n.id}`] ?? null
				});
			}), n && o[0] && o[1] && D.push({
				key: t,
				part: t,
				from: o[0],
				to: o[1]
			});
			continue;
		}
		if (!i) continue;
		let o = i.w / n.art.sizeMm[0], u = i.h / n.art.sizeMm[1];
		r.forEach((r, s) => {
			let [c, l] = r.at ?? [n.art.sizeMm[0], 0], d = {
				x: i.x + c * o,
				y: i.y + l * u
			}, f = a[s] ?? {
				x: d.x + 16,
				y: d.y + 20
			};
			E.push({
				key: `${t}:${r.id}`,
				part: t,
				def: r,
				at: f,
				connection: e.connections[`${t}:${r.id}`] ?? null
			}), D.push({
				key: `${t}:${r.id}`,
				part: t,
				from: d,
				to: f
			});
		});
	}
	let k = 496, ee = 200;
	for (let e of a) k = Math.max(k, e.box.x + e.box.w), ee = Math.max(ee, e.box.y + e.box.h);
	for (let e of E) k = Math.max(k, e.at.x + 12), ee = Math.max(ee, e.at.y + 12);
	return y || (k = Math.max(k, b + S)), {
		width: k + Ua,
		height: ee + Ua,
		layers: i,
		parts: a,
		ports: o,
		ends: E,
		wires: D
	};
}
function Ya(e, t) {
	let n = t.x - e.x, r = t.y - e.y, i = Math.min(60, 12 + Math.hypot(n, r) * .18), a = (e) => Math.round(e * 10) / 10;
	return `M${a(e.x)} ${a(e.y)} C${a(e.x + n * .25)} ${a(e.y + r * .1 + i)} ${a(t.x - n * .25)} ${a(t.y - r * .1 + i)} ${a(t.x)} ${a(t.y)}`;
}
// ../faces/src/bench/controller.ts
function Xa(e, t) {
	let n = J(null), r = J(null), i = J(null), a = J(!1), o = (t) => e.catalog.part(e.state.parts[t]?.def ?? ""), s = (e) => o(e)?.name ?? e, c = (e) => {
		let t = N(e);
		return (t && o(t.part)?.ports.find((e) => e.id === t.name)?.label) ?? e;
	}, l = (e, t) => o(e)?.plugs.find((e) => e.id === t)?.label ?? t, u = (e, t = "info") => {
		i.value = {
			text: e,
			tone: t
		};
	}, d = Ea(() => (t.state.value, Ja(e.state, e.catalog, e.view, { matBelow: a.value }))), f = Ea(() => {
		let t = n.value, r = /* @__PURE__ */ new Set();
		if (!t) return r;
		for (let n of d.value.ports) {
			if (n.occupant || n.under) continue;
			let i = Qr(e.state, e.catalog, t.part, t.plug, {
				part: n.part,
				port: n.def.id
			});
			e.can(i) === null && r.add(n.key);
		}
		return r;
	}), p = (t) => {
		let n = o(t);
		if (!n) return null;
		let r = n.plugs.filter((n) => e.state.connections[`${t}:${n.id}`] === void 0), i = r.find((e) => !F(n, e));
		return i ? i.id : n.kind === "cable" ? r[0]?.id ?? null : null;
	}, m = (e, t) => {
		n.value = {
			part: e,
			plug: t
		}, r.value = e;
		let i = o(e), a = i?.plugs.find((e) => e.id === t), c = i && a && F(i, a) ? `the ${l(e, t)} of the ${i.name}` : `the ${s(e)}`;
		return u(f.value.size > 0 ? `Holding ${c}. Choose where it goes.` : `Holding ${c}. Nothing on the bench takes it yet.`), !0;
	}, h = (e) => (e.ok || u(e.refused.why, "refused"), e.ok);
	return {
		held: n,
		selected: r,
		message: i,
		scene: d,
		fits: f,
		matBelow: a,
		say: u,
		partName: s,
		freePlug: p,
		seated: (t) => e.view.seatOf.has(t),
		pick(t, a) {
			if (e.state.parts[t]?.at === "bin" && !h(e.dispatch({
				type: "part.take",
				part: t
			}))) return !1;
			let o = a ?? p(t);
			return o === null || e.state.connections[`${t}:${o}`] !== void 0 ? (n.value = null, r.value = t, i.value = null, !1) : m(t, o);
		},
		pickEnd(t, n) {
			return e.state.connections[`${t}:${n}`] !== void 0 && !h(e.dispatch({
				type: "cable.disconnect",
				cable: t,
				end: n
			})) ? !1 : m(t, n);
		},
		place(t) {
			let i = n.value, a = N(t);
			if (!i || !a) return !1;
			let d = Qr(e.state, e.catalog, i.part, i.plug, {
				part: a.part,
				port: a.name
			});
			if (!h(e.dispatch(d))) return !1;
			n.value = null, r.value = i.part;
			let f = o(i.part), p = f?.plugs.find((e) => e.id === i.plug), m = f && p && F(f, p) ? `The ${l(i.part, i.plug)} of the ${f.name}` : `The ${s(i.part)}`;
			return u(d.type === "paste.apply" ? `Thermal paste is on the ${s(a.part)}.` : `${m} is in ${c(t)}.`), !0;
		},
		cancel() {
			n.value && u("Put down."), n.value = null;
		},
		remove(t) {
			let n = e.view.seatOf.get(t), i = n ? c(`${n.port.part}:${n.port.port}`) : "";
			return h(e.dispatch({
				type: "part.remove",
				part: t
			})) ? (r.value = t, u(`The ${s(t)} is out of ${i}.`), !0) : !1;
		},
		unplug(t, n) {
			let r = e.state.connections[`${t}:${n}`], i = r ? c(`${r.port.part}:${r.port.port}`) : "";
			return h(e.dispatch($r(e.state, e.catalog, t, n))) ? (u(`The ${l(t, n)} of the ${s(t)} is out of ${i}.`), !0) : !1;
		},
		select(e) {
			r.value = e;
		},
		partLabel(e) {
			if (e.seat) {
				let t = c(`${e.seat.port.part}:${e.seat.port.port}`);
				return `${e.def.name}, in ${t}${e.under ? ", under another part" : ""}`;
			}
			return `${e.def.name}, ${e.def.kind === "case" ? "on the bench" : "on the mat"}`;
		},
		portLabel(e) {
			let t = s(e.part);
			if (e.occupant) return `${e.def.label} on the ${t}, holds the ${s(e.occupant.plug.part)}`;
			let r = n.value ? f.value.has(e.key) ? ", fits what you are holding" : ", does not fit what you are holding" : "";
			return `${e.def.label} on the ${t}, empty${r}`;
		},
		endLabel(e) {
			let t = `${e.def.label ?? e.def.id} of the ${s(e.part)}`, n = t.charAt(0).toUpperCase() + t.slice(1);
			return e.connection ? `${n}, in ${c(`${e.connection.port.part}:${e.connection.port.port}`)}` : `${n}, not plugged in`;
		}
	};
}
// ../faces/src/bench/gestures.ts
var Za = 6, X = {
	part: (e) => `[data-part="${CSS.escape(e)}"]`,
	end: (e) => `[data-end="${CSS.escape(e)}"]`,
	port: (e) => `[data-port="${CSS.escape(e)}"]`,
	tray: (e) => `[data-tray="${CSS.escape(e)}"]`
};
function Qa(e, t, n) {
	let r = !1, i = (t) => t.kind === "end" ? e.pickEnd(t.part, t.plug) : e.pick(t.part), a = null, o = (e) => {
		let n = () => {
			let n = t(), r = n?.querySelector(e);
			r && n?.activeElement !== r && r.focus();
		};
		a !== null && clearTimeout(a), n();
		let r = t()?.activeElement ?? null;
		a = setTimeout(() => {
			a = null;
			let e = t()?.activeElement ?? null;
			e && e !== r && e.isConnected || n();
		}, 0);
	}, s = () => e.scene.value.ports.filter((t) => e.fits.value.has(t.key)).map((e) => e.key);
	return {
		take: i,
		focus: o,
		swallowClick() {
			let e = r;
			return r = !1, e;
		},
		focusFirstFit(e) {
			let t = s()[0];
			t === void 0 ? e !== void 0 && o(e) : o(X.port(t));
		},
		focusNextFit(e, t) {
			let n = s();
			if (n.length === 0) return;
			let r = n.indexOf(e), i = n[(r === -1 ? 0 : r + t + n.length) % n.length];
			i !== void 0 && o(X.port(i));
		},
		press(a, o) {
			if (a.button !== 0 || a.pointerType === "touch") return;
			let s = a.currentTarget.ownerDocument.defaultView;
			if (!s) return;
			let c = a.clientX, l = a.clientY, u = !1, d = (e) => {
				let t = n(), r = t?.parentElement?.getBoundingClientRect();
				t && r && (t.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`);
			}, f = (t) => {
				if (!u) {
					if (Math.abs(t.clientX - c) + Math.abs(t.clientY - l) < Za) return;
					if (o.kind === "part" && e.seated(o.part) && e.freePlug(o.part) === null && !e.remove(o.part) || !i(o)) {
						m();
						return;
					}
					u = !0;
					let r = n();
					r && (r.textContent = e.partName(o.part), r.hidden = !1);
				}
				d(t);
			}, p = (n) => {
				if (m(), !u) return;
				r = !0, setTimeout(() => {
					r = !1;
				}, 0);
				let i = t()?.elementsFromPoint?.(n.clientX, n.clientY) ?? [], a = i.map((e) => e.closest("[data-port]")?.getAttribute("data-port")).filter((e) => typeof e == "string"), o = i.map((e) => e.closest("[data-room]")).find((e) => e != null), s = a.find((t) => e.fits.value.has(t)) ?? a[0] ?? o?.rigPortAt?.(n.clientX, n.clientY) ?? void 0;
				s ? e.place(s) : e.cancel();
			}, m = () => {
				s.removeEventListener("pointermove", f), s.removeEventListener("pointerup", p), s.removeEventListener("pointercancel", p);
				let e = n();
				e && (e.hidden = !0);
			};
			s.addEventListener("pointermove", f), s.addEventListener("pointerup", p), s.addEventListener("pointercancel", p);
		}
	};
}
// ../../node_modules/.pnpm/preact@11.3.0/node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var $a = Symbol.for("pv"), eo = 0;
Array.isArray;
function Z(e, t, n, r, i, a) {
	t ||= {};
	var o, s, c = t;
	if ("ref" in c && typeof e != "function") for (s in c = {}, t) s == "ref" ? o = t[s] : c[s] = t[s];
	var l = {
		type: e,
		props: c,
		key: n,
		ref: o,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: $a,
		__v: --eo,
		__i: -1,
		__u: 0
	};
	return (i || a) && (l.__source = i, l.__self = a), V.vnode && V.vnode(l), l;
}
// ../faces/src/bench/sprites.tsx
var Q = new Bn("sprite"), $ = {
	line: "#1e1b4b",
	pcb: "#243a6b",
	pcbLight: "#34518f",
	slot: "#141a33",
	metal: "#c9cee0",
	metalDark: "#9aa1bd",
	steel: "#e7e9f3",
	gold: "#e0b04a",
	green: "#2f7d5b",
	greenDark: "#215c43",
	chip: "#1b1f38",
	body: "#3b3f63",
	bodyDark: "#2a2d4a",
	violet: "#7c3aed",
	paste: "#b8bccb",
	paper: "#ffffff"
}, to = (e, t, n, r, i = $.paper) => /* @__PURE__ */ Z("text", {
	x: e,
	y: t,
	"font-size": n,
	fill: i,
	"text-anchor": "middle",
	"dominant-baseline": "central",
	"aria-hidden": "true",
	children: r
});
Q.register({
	id: "case",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "10",
			fill: $.metalDark
		}),
		/* @__PURE__ */ Z("rect", {
			x: "8",
			y: "8",
			width: e - 16,
			height: t - 16,
			rx: "6",
			fill: $.steel
		}),
		/* @__PURE__ */ Z("rect", {
			x: "8",
			y: t - 126,
			width: e - 16,
			height: "6",
			fill: $.metal
		}),
		/* @__PURE__ */ Z("rect", {
			x: e - 20,
			y: "60",
			width: "10",
			height: "180",
			rx: "4",
			fill: $.metal
		})
	] })
}), Q.register({
	id: "board",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "4",
			fill: $.pcb
		}),
		/* @__PURE__ */ Z("path", {
			d: `M40 ${t - 40}H${e - 60}M${e * .55} 20V${t * .5}M30 ${t * .52}H${e * .3}`,
			stroke: $.pcbLight,
			"stroke-width": "1.6",
			fill: "none"
		}),
		/* @__PURE__ */ Z("rect", {
			x: "0",
			y: "14",
			width: "26",
			height: "128",
			rx: "2",
			fill: $.metalDark
		}),
		/* @__PURE__ */ Z("rect", {
			x: e * .72,
			y: t * .74,
			width: "38",
			height: "38",
			rx: "3",
			fill: $.metal
		})
	] })
}), Q.register({
	id: "cpu",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "2",
			fill: $.greenDark
		}),
		/* @__PURE__ */ Z("rect", {
			x: "4",
			y: "5",
			width: e - 8,
			height: t - 10,
			rx: "3",
			fill: $.metal
		}),
		/* @__PURE__ */ Z("path", {
			d: `M2 ${t - 2}h6l-6-6z`,
			fill: $.gold
		})
	] })
}), Q.register({
	id: "cooler",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			x: "10",
			width: e - 44,
			height: t,
			rx: "4",
			fill: $.metal
		}),
		/* @__PURE__ */ Z("path", {
			d: Array.from({ length: 7 }, (n, r) => `M10 ${12 + r * ((t - 24) / 6)}H${e - 34}`).join(""),
			stroke: $.metalDark,
			"stroke-width": "2"
		}),
		/* @__PURE__ */ Z("rect", {
			x: e - 34,
			y: "6",
			width: "30",
			height: t - 12,
			rx: "4",
			fill: $.body
		}),
		/* @__PURE__ */ Z("circle", {
			cx: e - 19,
			cy: t / 2,
			r: "11",
			fill: $.bodyDark
		}),
		/* @__PURE__ */ Z("path", {
			class: "rig-spin",
			d: `M${e - 19} ${t / 2 - 9}v18M${e - 28} ${t / 2}h18`,
			stroke: $.metalDark,
			"stroke-width": "3",
			"stroke-linecap": "round"
		})
	] })
}), Q.register({
	id: "dimm",
	draw: ({ w: e, h: t, def: n }) => {
		if (t > e) return /* @__PURE__ */ Z("g", { children: [
			/* @__PURE__ */ Z("rect", {
				width: e,
				height: t,
				rx: "1.5",
				fill: $.green
			}),
			/* @__PURE__ */ Z("rect", {
				x: "-1",
				y: "0",
				width: e + 2,
				height: "7",
				rx: "1.5",
				fill: $.steel
			}),
			/* @__PURE__ */ Z("rect", {
				x: "-1",
				y: t - 7,
				width: e + 2,
				height: "7",
				rx: "1.5",
				fill: $.steel
			})
		] });
		let r = e * (n.props.type === "ddr4" ? .57 : .5);
		return /* @__PURE__ */ Z("g", { children: [
			/* @__PURE__ */ Z("rect", {
				width: e,
				height: t,
				rx: "2",
				fill: $.green
			}),
			/* @__PURE__ */ Z("path", {
				d: Array.from({ length: 4 }, (n, r) => `M${12 + e / 4.4 * r} 6h${e / 6.4}v${t * .42}h-${e / 6.4}z`).join(""),
				fill: $.chip
			}),
			/* @__PURE__ */ Z("rect", {
				y: t - 6,
				width: e,
				height: "6",
				fill: $.gold
			}),
			/* @__PURE__ */ Z("rect", {
				x: r - 2,
				y: t - 7,
				width: "4",
				height: "7",
				fill: $.steel
			}),
			to(e / 2, t * .76, 6.5, String(n.props.type ?? "").toUpperCase())
		] });
	}
}), Q.register({
	id: "m2",
	draw: ({ w: e, h: t, def: n }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "2",
			fill: $.green
		}),
		/* @__PURE__ */ Z("rect", {
			width: "5",
			height: t,
			fill: $.gold
		}),
		/* @__PURE__ */ Z("rect", {
			x: e * .2,
			y: t * .18,
			width: e * .28,
			height: t * .64,
			rx: "1",
			fill: $.chip
		}),
		/* @__PURE__ */ Z("rect", {
			x: e * .56,
			y: t * .18,
			width: e * .28,
			height: t * .64,
			rx: "1",
			fill: $.chip
		}),
		/* @__PURE__ */ Z("circle", {
			cx: e - 4,
			cy: t / 2,
			r: "2.4",
			fill: $.steel
		}),
		to(e * .34, t / 2, 6, String(n.props.interface ?? "").toUpperCase())
	] })
}), Q.register({
	id: "ssd",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "5",
			fill: $.body
		}),
		/* @__PURE__ */ Z("rect", {
			x: "8",
			y: "10",
			width: e * .6,
			height: t - 20,
			rx: "3",
			fill: $.bodyDark
		}),
		to(8 + e * .3, t / 2, 9, "SATA")
	] })
}), Q.register({
	id: "psu",
	draw: ({ w: e, h: t, def: n }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "5",
			fill: $.bodyDark
		}),
		/* @__PURE__ */ Z("circle", {
			cx: t / 2,
			cy: t / 2,
			r: t / 2 - 10,
			fill: $.body
		}),
		/* @__PURE__ */ Z("circle", {
			cx: t / 2,
			cy: t / 2,
			r: "7",
			fill: $.bodyDark
		}),
		to(t / 2, t - 8, 7, `${String(n.power?.ratedW ?? "")} W`)
	] })
}), Q.register({
	id: "gpu",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "5",
			fill: $.body
		}),
		/* @__PURE__ */ Z("rect", {
			x: "14",
			y: t * .25,
			width: e - 70,
			height: t * .5,
			rx: "4",
			fill: $.bodyDark
		}),
		/* @__PURE__ */ Z("rect", {
			x: "18",
			y: t - 6,
			width: "88",
			height: "6",
			fill: $.gold
		}),
		to(e * .4, t / 2, 9, "GRAPHICS")
	] })
}), Q.register({
	id: "fan",
	draw: ({ w: e, h: t }) => {
		if (e < t / 2) return /* @__PURE__ */ Z("g", { children: [/* @__PURE__ */ Z("rect", {
			width: e,
			height: t,
			rx: "3",
			fill: $.body
		}), /* @__PURE__ */ Z("path", {
			d: `M${e / 2} 10V${t - 10}`,
			stroke: $.bodyDark,
			"stroke-width": e * .4
		})] });
		let n = Math.min(e, t) / 2;
		return /* @__PURE__ */ Z("g", { children: [
			/* @__PURE__ */ Z("rect", {
				width: e,
				height: t,
				rx: "10",
				fill: $.body
			}),
			/* @__PURE__ */ Z("circle", {
				cx: e / 2,
				cy: t / 2,
				r: n - 8,
				fill: $.bodyDark
			}),
			/* @__PURE__ */ Z("path", {
				class: "rig-spin",
				d: `M${e / 2} ${t / 2 - n + 14}V${t / 2 + n - 14}M${e / 2 - n + 14} ${t / 2}H${e / 2 + n - 14}`,
				stroke: $.metalDark,
				"stroke-width": "7",
				"stroke-linecap": "round"
			}),
			/* @__PURE__ */ Z("circle", {
				cx: e / 2,
				cy: t / 2,
				r: "12",
				fill: $.metal
			})
		] });
	}
}), Q.register({
	id: "monitor",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			width: e,
			height: t - 28,
			rx: "5",
			fill: $.bodyDark
		}),
		/* @__PURE__ */ Z("rect", {
			class: "rig-glass",
			x: "7",
			y: "7",
			width: e - 14,
			height: t - 42,
			rx: "2",
			fill: $.chip
		}),
		/* @__PURE__ */ Z("path", {
			d: `M${e / 2 - 14} ${t - 28}h28l6 18h-40z`,
			fill: $.body
		}),
		/* @__PURE__ */ Z("rect", {
			x: e / 2 - 42,
			y: t - 10,
			width: "84",
			height: "8",
			rx: "3",
			fill: $.body
		})
	] })
}), Q.register({
	id: "battery",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", { children: [/* @__PURE__ */ Z("circle", {
		cx: e / 2,
		cy: t / 2,
		r: Math.min(e, t) / 2,
		fill: $.metal
	}), /* @__PURE__ */ Z("path", {
		d: `M${e / 2 - 4} ${t / 2}h8M${e / 2} ${t / 2 - 4}v8`,
		stroke: $.line,
		"stroke-width": "1.6"
	})] })
}), Q.register({
	id: "paste",
	draw: ({ w: e, h: t, seated: n }) => n ? /* @__PURE__ */ Z("ellipse", {
		cx: e / 2,
		cy: t / 2,
		rx: e * .3,
		ry: t * .26,
		fill: $.paste,
		stroke: $.metalDark,
		"stroke-width": "1"
	}) : /* @__PURE__ */ Z("g", { children: [
		/* @__PURE__ */ Z("rect", {
			x: e * .2,
			y: "10",
			width: e * .6,
			height: t - 10,
			rx: "4",
			fill: $.steel,
			stroke: $.metalDark,
			"stroke-width": "1"
		}),
		/* @__PURE__ */ Z("rect", {
			x: e * .38,
			width: e * .24,
			height: "12",
			rx: "2",
			fill: $.violet
		}),
		/* @__PURE__ */ Z("rect", {
			x: e * .2,
			y: t * .45,
			width: e * .6,
			height: t * .25,
			fill: $.paste
		})
	] })
}), Q.register({
	id: "cable",
	draw: ({ w: e, h: t }) => /* @__PURE__ */ Z("g", {
		fill: "none",
		stroke: $.chip,
		"stroke-width": "4",
		"stroke-linecap": "round",
		children: [/* @__PURE__ */ Z("ellipse", {
			cx: e / 2,
			cy: t / 2,
			rx: e / 2 - 12,
			ry: t / 2 - 5
		}), /* @__PURE__ */ Z("ellipse", {
			cx: e / 2,
			cy: t / 2,
			rx: e / 2 - 20,
			ry: t / 2 - 10
		})]
	})
});
function no(e) {
	let t = Q.get(e.def.art.sprite);
	return t ? t.draw(e) : /* @__PURE__ */ Z("rect", {
		width: e.w,
		height: e.h,
		rx: "3",
		fill: $.body
	});
}
// ../faces/src/bench/Shelf.tsx
var ro = [
	"case",
	"board",
	"cpu",
	"paste",
	"cooler",
	"memory",
	"storage",
	"gpu",
	"psu",
	"cable",
	"fan",
	"battery",
	"monitor"
];
function io(e) {
	let t = ro.indexOf(e);
	return t === -1 ? ro.length : t;
}
var ao = (e) => Vn.get(e)?.title ?? e, oo = [
	{
		id: "left",
		label: "Put the tray down the left side",
		icon: "M3 4h18v16H3zM9 4v16"
	},
	{
		id: "bottom",
		label: "Put the tray along the bottom",
		icon: "M3 4h18v16H3zM3 14h18"
	},
	{
		id: "right",
		label: "Put the tray down the right side",
		icon: "M3 4h18v16H3zM15 4v16"
	}
];
function so(e, t, n) {
	if (n <= 0) return "bottom";
	let r = (e - t) / n;
	return r < .2 ? "left" : r > .8 ? "right" : "bottom";
}
var co = 9;
function lo(e) {
	if (e.pointerType === "touch") return;
	let t = e.currentTarget, n = t.getBoundingClientRect();
	if (n.width === 0 || n.height === 0) return;
	let r = (e.clientX - n.left) / n.width, i = (e.clientY - n.top) / n.height;
	t.style.setProperty("--rx", `${((.5 - i) * co).toFixed(2)}deg`), t.style.setProperty("--ry", `${((r - .5) * co).toFixed(2)}deg`), t.style.setProperty("--gx", `${(r * 100).toFixed(0)}%`), t.style.setProperty("--gy", `${(i * 100).toFixed(0)}%`);
}
function uo(e) {
	let t = e.currentTarget;
	t.style.removeProperty("--rx"), t.style.removeProperty("--ry");
}
function fo({ rig: e, ctl: t, gestures: n, store: r, layout: i }) {
	r.state.value;
	let a = i.tray.value, o = i.trayMin.value, s = a !== "bottom" && !o, c = Y(null), l = G(null), u = Y({
		back: !1,
		on: !1
	}), d = [...e.view.where.bin].map((t) => ({
		uid: t,
		def: e.catalog.part(e.state.parts[t]?.def ?? "")
	})).filter((e) => e.def !== void 0).sort((e, t) => io(e.def.kind) - io(t.def.kind) || (e.uid < t.uid ? -1 : 1)), f = [...new Set(d.map((e) => e.def.kind))], p = c.value !== null && f.includes(c.value) ? c.value : null, m = p === null ? d : d.filter((e) => e.def.kind === p), h = () => {
		let e = l.current;
		if (!e) return;
		let t = {
			back: e.scrollLeft > 4,
			on: e.scrollLeft + e.clientWidth < e.scrollWidth - 4
		};
		(t.back !== u.peek().back || t.on !== u.peek().on) && (u.value = t);
	};
	W(() => {
		h();
		let e = l.current;
		if (!e || typeof ResizeObserver > "u") return;
		let t = new ResizeObserver(h);
		return t.observe(e), () => {
			t.disconnect();
		};
	});
	let g = (e) => {
		let t = l.current;
		t?.scrollBy?.({
			left: e * t.clientWidth * .8,
			behavior: "smooth"
		});
	}, _ = (e) => {
		if (e.button !== 0 || e.target.closest("button")) return;
		let t = e.currentTarget, n = t.closest(".rig"), r = t.ownerDocument.defaultView;
		if (!n || !r) return;
		let a = {
			x: e.clientX,
			y: e.clientY
		}, o = !1, s = (e) => {
			let t = n.getBoundingClientRect();
			return so(e.clientX, t.left, t.width);
		}, c = (e) => {
			!o && Math.abs(e.clientX - a.x) + Math.abs(e.clientY - a.y) < 8 || (o = !0, n.dataset.dockHint = s(e));
		}, l = (e) => {
			r.removeEventListener("pointermove", c), r.removeEventListener("pointerup", l), r.removeEventListener("pointercancel", l), delete n.dataset.dockHint, o && e.type === "pointerup" && (i.tray.value = s(e), i.trayMin.value = !1);
		};
		e.preventDefault(), r.addEventListener("pointermove", c), r.addEventListener("pointerup", l), r.addEventListener("pointercancel", l);
	}, v = /* @__PURE__ */ Z("div", {
		class: "rig-shelf-tools",
		role: "group",
		"aria-label": "Where the tray sits",
		children: [!o && oo.map((e) => /* @__PURE__ */ Z("button", {
			type: "button",
			class: "rig-shelf-tool",
			"aria-label": e.label,
			title: e.label,
			"aria-pressed": a === e.id,
			onClick: () => i.tray.value = e.id,
			children: /* @__PURE__ */ Z("svg", {
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				focusable: "false",
				children: /* @__PURE__ */ Z("path", { d: e.icon })
			})
		}, e.id)), /* @__PURE__ */ Z("button", {
			type: "button",
			class: "rig-shelf-tool",
			"aria-label": o ? "Open the tray" : "Fold the tray away",
			title: o ? "Open the tray" : "Fold the tray away",
			"aria-expanded": !o,
			onClick: () => i.trayMin.value = !o,
			children: /* @__PURE__ */ Z("svg", {
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				focusable: "false",
				children: /* @__PURE__ */ Z("path", { d: o ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6" })
			})
		})]
	});
	return o ? /* @__PURE__ */ Z("section", {
		class: "rig-shelf is-min",
		"aria-labelledby": "rig-h-tray",
		children: /* @__PURE__ */ Z("div", {
			class: "rig-shelf-head",
			onPointerDown: _,
			children: [
				/* @__PURE__ */ Z("h2", {
					id: "rig-h-tray",
					children: "Parts tray"
				}),
				/* @__PURE__ */ Z("span", {
					class: "rig-shelf-count",
					children: d.length === 1 ? "1 part" : `${d.length} parts`
				}),
				v
			]
		})
	}) : /* @__PURE__ */ Z("section", {
		class: `rig-shelf${s ? " is-side" : ""}`,
		"aria-labelledby": "rig-h-tray",
		children: [/* @__PURE__ */ Z("div", {
			class: "rig-shelf-head",
			onPointerDown: _,
			children: [
				/* @__PURE__ */ Z("h2", {
					id: "rig-h-tray",
					children: "Parts tray"
				}),
				v,
				f.length > 1 && /* @__PURE__ */ Z("div", {
					class: "rig-chips",
					role: "group",
					"aria-label": "Show one kind of part",
					children: [/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-chip",
						"aria-pressed": p === null,
						onClick: () => c.value = null,
						children: "All"
					}), f.map((e) => /* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-chip",
						"aria-pressed": p === e,
						onClick: () => c.value = p === e ? null : e,
						children: ao(e)
					}, e))]
				})
			]
		}), d.length === 0 ? /* @__PURE__ */ Z("p", {
			class: "rig-shelf-empty",
			children: "The tray is empty. Every part is on the bench."
		}) : /* @__PURE__ */ Z("div", {
			class: "rig-shelf-rail",
			children: [
				/* @__PURE__ */ Z("button", {
					type: "button",
					class: "rig-shelf-arrow is-back",
					hidden: !u.value.back,
					tabIndex: -1,
					"aria-hidden": "true",
					onClick: () => g(-1),
					children: "‹"
				}),
				/* @__PURE__ */ Z("ul", {
					class: "rig-shelf-track",
					ref: l,
					onScroll: h,
					children: m.map(({ uid: e, def: r }) => {
						let [i, a] = r.art.sizeMm;
						return /* @__PURE__ */ Z("li", { children: /* @__PURE__ */ Z("button", {
							type: "button",
							class: "rig-card",
							"data-tray": e,
							onPointerMove: lo,
							onPointerLeave: uo,
							onPointerDown: (t) => {
								n.press(t, {
									kind: "part",
									part: e
								});
							},
							onClick: (r) => {
								if (n.swallowClick()) return;
								let i = t.pick(e);
								r.detail === 0 && i ? n.focusFirstFit(X.part(e)) : n.focus(X.part(e));
							},
							children: /* @__PURE__ */ Z("span", {
								class: "rig-card-lift",
								children: [/* @__PURE__ */ Z("span", {
									class: "rig-card-shot",
									children: [/* @__PURE__ */ Z("svg", {
										viewBox: `0 0 ${i} ${a}`,
										"aria-hidden": "true",
										focusable: "false",
										children: no({
											w: i,
											h: a,
											def: r,
											seated: !1
										})
									}), /* @__PURE__ */ Z("span", { class: "rig-card-shine" })]
								}), /* @__PURE__ */ Z("span", {
									class: "rig-card-name",
									children: r.name
								})]
							})
						}) }, e);
					})
				}),
				/* @__PURE__ */ Z("button", {
					type: "button",
					class: "rig-shelf-arrow is-on",
					hidden: !u.value.on,
					tabIndex: -1,
					"aria-hidden": "true",
					onClick: () => g(1),
					children: "›"
				})
			]
		})]
	});
}
// ../faces/src/console.tsx
function po(e) {
	let t = Math.floor(e / 100), n = Math.floor(t / 600), r = Math.floor(t % 600 / 10);
	return `${String(n).padStart(2, "0")}:${String(r).padStart(2, "0")}.${t % 10}`;
}
function mo({ rig: e, store: t, clock: n }) {
	let r = Y(null), i = t.state.value, a = t.running.value;
	return /* @__PURE__ */ Z("div", {
		class: "rig-console",
		children: [/* @__PURE__ */ Z("p", {
			class: "rig-quiet",
			children: [
				"engine ",
				Kr,
				", catalog ",
				e.catalog.version
			]
		}), /* @__PURE__ */ Z("div", {
			class: "rig-grid",
			children: [
				/* @__PURE__ */ Z("section", {
					class: "rig-panel",
					"aria-labelledby": "rig-clock",
					children: [
						/* @__PURE__ */ Z("h2", {
							id: "rig-clock",
							children: "Simulated time"
						}),
						/* @__PURE__ */ Z("div", {
							class: "rig-row",
							children: /* @__PURE__ */ Z("span", {
								class: "rig-time",
								"aria-label": `Simulated time ${po(i.clockMs)}`,
								children: po(i.clockMs)
							})
						}),
						/* @__PURE__ */ Z("div", {
							class: "rig-row",
							children: [/* @__PURE__ */ Z("button", {
								type: "button",
								class: "rig-plain",
								onClick: () => a ? n.pause() : n.run(),
								children: a ? "Pause" : "Run"
							}), /* @__PURE__ */ Z("button", {
								type: "button",
								class: "rig-plain",
								disabled: a,
								onClick: () => e.tick(100),
								children: "Step 100 ms"
							})]
						})
					]
				}),
				/* @__PURE__ */ Z("section", {
					class: "rig-panel",
					"aria-labelledby": "rig-state",
					children: [
						/* @__PURE__ */ Z("h2", {
							id: "rig-state",
							children: "State hash"
						}),
						/* @__PURE__ */ Z("p", {
							class: "rig-hash",
							children: t.hash.value
						}),
						/* @__PURE__ */ Z("div", {
							class: "rig-row",
							children: /* @__PURE__ */ Z("button", {
								type: "button",
								onClick: () => {
									let t = JSON.parse(JSON.stringify(e.save())), n = Zr.replay({
										catalog: e.catalog.catalog,
										scenario: e.scenario,
										save: t
									});
									r.value = n.ok ? {
										ok: !0,
										actions: e.save().actions.length,
										atMs: e.state.clockMs
									} : {
										ok: !1,
										detail: n.detail
									};
								},
								children: "Save and prove by replay"
							})
						}),
						/* @__PURE__ */ Z("p", {
							class: "rig-status",
							role: "status",
							children: r.value === null ? /* @__PURE__ */ Z("span", {
								class: "rig-quiet",
								children: "Replays every action from the start and compares hashes."
							}) : r.value.ok ? /* @__PURE__ */ Z("span", {
								class: "rig-good",
								children: [
									"Replay matched: ",
									r.value.actions,
									" ",
									r.value.actions === 1 ? "action" : "actions",
									",",
									" ",
									po(r.value.atMs),
									" of simulated time."
								]
							}) : /* @__PURE__ */ Z("span", {
								class: "rig-bad",
								children: ["Replay did not match. ", r.value.detail]
							})
						})
					]
				}),
				/* @__PURE__ */ Z("section", {
					class: "rig-panel rig-wide",
					"aria-labelledby": "rig-log",
					children: [
						/* @__PURE__ */ Z("h2", {
							id: "rig-log",
							children: "Log"
						}),
						/* @__PURE__ */ Z("p", {
							class: "rig-status",
							role: "status",
							children: t.refusal.value && /* @__PURE__ */ Z("span", {
								class: "rig-bad",
								children: ["Refused: ", t.refusal.value]
							})
						}),
						i.log.length === 0 ? /* @__PURE__ */ Z("p", {
							class: "rig-empty",
							children: "No actions yet."
						}) : /* @__PURE__ */ Z("ol", {
							class: "rig-log",
							children: i.log.slice(-8).reverse().map((e, t) => /* @__PURE__ */ Z("li", { children: [
								/* @__PURE__ */ Z("time", { children: po(e.atMs) }),
								e.type,
								e.note ? ` ${e.note}` : ""
							] }, `${e.atMs}-${i.log.length - t}`))
						})
					]
				})
			]
		})]
	});
}
// ../faces/src/machine/beeper.ts
var ho = .6, go = .18, _o = .2;
function vo(e) {
	return e.split("-").reduce((e, t) => e + ((t === "long" ? ho : go) + _o) * 1e3, 0);
}
function yo(e) {
	let t = [
		"no",
		"one",
		"two",
		"three",
		"four",
		"five",
		"six"
	], n = [];
	for (let t of e.split("-")) {
		let e = n[n.length - 1];
		e && e.kind === t ? e.n += 1 : n.push({
			kind: t,
			n: 1
		});
	}
	return n.map((e) => `${t[e.n] ?? String(e.n)} ${e.kind}`).join(", ");
}
function bo(e) {
	let t = e?.AudioContext ?? e?.webkitAudioContext, n = null;
	return {
		play(e) {
			if (t) try {
				n ??= new t(), n.state === "suspended" && n.resume();
				let r = n.currentTime + .05;
				for (let t of e.split("-")) {
					let e = t === "long" ? ho : go, i = n.createOscillator(), a = n.createGain();
					i.type = "square", i.frequency.value = 880, a.gain.value = .05, i.connect(a).connect(n.destination), i.start(r), i.stop(r + e), r += e + _o;
				}
			} catch {}
		},
		close() {
			n?.close(), n = null;
		}
	};
}
// ../faces/src/machine/FrontPanel.tsx
function xo({ rig: e, ctl: t, store: n }) {
	n.state.value;
	let r = Y(!1), i = ea(() => bo(typeof window > "u" ? null : window), []), a = e.state.boot, o = a.beeps, s = e.state.power.switch === "on", c = a.phase !== "off", l = Object.keys(a.leds).sort();
	W(() => {
		if (!o || r.value) return;
		i.play(o);
		let e = setInterval(() => {
			i.play(o);
		}, vo(o) + 1500);
		return () => {
			clearInterval(e);
		};
	}, [
		o,
		r.value,
		i
	]), W(() => () => {
		i.close();
	}, [i]);
	let u = (n, r) => {
		let i = e.dispatch(n);
		i.ok ? r && t.say(r) : t.say(i.refused.why, "refused");
	};
	return /* @__PURE__ */ Z("section", {
		class: "rig-panel rig-front",
		"aria-labelledby": "rig-h-front",
		children: [
			/* @__PURE__ */ Z("h2", {
				id: "rig-h-front",
				children: "Front panel"
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-row",
				children: [
					/* @__PURE__ */ Z("button", {
						type: "button",
						onClick: () => u({ type: "power.press" }, "You pressed the power button."),
						children: "Power button"
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						disabled: !c,
						onClick: () => u({ type: "power.hold" }, "You held the power button until the power went off."),
						children: "Hold for 4 seconds"
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						onClick: () => u({ type: "firmware.enter" }, "You pressed the setup key."),
						children: "Setup key"
					})
				]
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-row",
				children: [/* @__PURE__ */ Z("button", {
					type: "button",
					class: "rig-plain",
					role: "switch",
					"aria-checked": s,
					onClick: () => u({
						type: "psu.switch",
						to: s ? "off" : "on"
					}),
					children: ["Power supply switch: ", s ? "on" : "off"]
				}), /* @__PURE__ */ Z("button", {
					type: "button",
					class: "rig-plain",
					"aria-pressed": r.value,
					onClick: () => r.value = !r.value,
					children: r.value ? "Sound is off" : "Sound is on"
				})]
			}),
			/* @__PURE__ */ Z("div", {
				role: "status",
				children: /* @__PURE__ */ Z("dl", {
					class: "rig-signals",
					children: [
						/* @__PURE__ */ Z("dt", { children: "Machine" }),
						/* @__PURE__ */ Z("dd", { children: c ? "Running" : "Off" }),
						/* @__PURE__ */ Z("dt", { children: "Debug LEDs" }),
						/* @__PURE__ */ Z("dd", { children: l.length > 0 ? `${l.map((e) => e.toUpperCase()).join(", ")} lit` : "None lit" }),
						/* @__PURE__ */ Z("dt", { children: "Beeps" }),
						/* @__PURE__ */ Z("dd", {
							class: o ? "rig-beeping" : "",
							children: o ? `${yo(o)}, repeating` : "None"
						})
					]
				})
			})
		]
	});
}
// ../faces/src/room/themes.ts
var So = new Bn("office");
So.register({
	id: "shop",
	title: "Repair shop",
	order: 10,
	sky: 0xe9e4da,
	floor: 9080728,
	wall: 0xe4dccb,
	trim: 5981750,
	desk: 0xb98a5a,
	legs: 3882826,
	mat: 3108723,
	accent: 0xf2a33a,
	light: 1,
	props: ["pegboard", "shelves"]
}), So.register({
	id: "lab",
	title: "Classroom lab",
	order: 20,
	sky: 0xeef1fb,
	floor: 0xc9cbd6,
	wall: 0xf4f5fb,
	trim: 4405450,
	desk: 0xe7e2d6,
	legs: 0x9a9db0,
	mat: 4016783,
	accent: 8141549,
	light: 1.08,
	props: [
		"whiteboard",
		"poster",
		"window"
	]
}), So.register({
	id: "home",
	title: "Home office",
	order: 30,
	sky: 0xf3ebe1,
	floor: 0xa9825c,
	wall: 0xd9e3dc,
	trim: 0xffffff,
	desk: 0xf1ece4,
	legs: 3092277,
	mat: 5201269,
	accent: 3120750,
	light: .98,
	props: [
		"window",
		"plant",
		"shelves"
	]
}), So.register({
	id: "server",
	title: "Server room",
	order: 40,
	sky: 1053738,
	floor: 2764613,
	wall: 1777720,
	trim: 2217213,
	desk: 3817568,
	legs: 1382441,
	mat: 1976906,
	accent: 2217213,
	light: .72,
	props: ["racks"]
});
var Co = () => So.all().sort((e, t) => e.order - t.order), wo = [
	{
		id: "single",
		label: "One pane",
		panes: 1
	},
	{
		id: "columns",
		label: "Two panes, side by side",
		panes: 2
	},
	{
		id: "rows",
		label: "Two panes, stacked",
		panes: 2
	},
	{
		id: "trio",
		label: "Three panes",
		panes: 3
	}
], To = .2, Eo = .8;
function Do(e = "full") {
	let t = J(e === "full" ? "trio" : "single"), n = e === "screen" ? "monitor" : e === "room" ? "room" : "bench", r = J([n, ...[
		"bench",
		"monitor",
		"inspector"
	].filter((e) => e !== n)].slice(0, 3));
	return {
		id: t,
		slots: r,
		main: J(.6),
		side: J(.55),
		narrow: J(!1),
		office: J("shop"),
		tray: J("bottom"),
		trayMin: J(!1),
		guide: J(!0),
		show(e, t) {
			let n = [...r.value], i = n.indexOf(t), a = n[e];
			i !== e && a !== void 0 && (i !== -1 && (n[i] = a), n[e] = t, r.value = n);
		}
	};
}
function Oo(e) {
	return e.narrow.value ? 1 : wo.find((t) => t.id === e.id.value)?.panes ?? 1;
}
function ko(e) {
	return Oo(e) === 1 && e.slots.value[0] === "room";
}
// ../faces/src/bench/Bench.tsx
function Ao(e) {
	let { x: t, y: n, w: r, h: i } = e.box, a = e.def.label.length * 3.5, o = t + r / 2, s = n + i / 2;
	return r >= a + 4 && i >= 7 ? /* @__PURE__ */ Z("text", {
		class: "rig-port-silk",
		x: o,
		y: s,
		"text-anchor": "middle",
		"dominant-baseline": "central",
		"aria-hidden": "true",
		children: e.def.label
	}) : i >= a + 4 && r >= 7 ? /* @__PURE__ */ Z("text", {
		class: "rig-port-silk",
		x: o,
		y: s,
		"text-anchor": "middle",
		"dominant-baseline": "central",
		transform: `rotate(-90 ${o} ${s})`,
		"aria-hidden": "true",
		children: e.def.label
	}) : null;
}
var jo = (e) => e.key === "Enter" || e.key === " ", Mo = (e) => e.key === "Delete" || e.key === "Backspace", No = (e) => e.detail === 0;
function Po({ rig: e, ctl: t, gestures: n, camera: r, canvas: i }) {
	let a = t.scene.value, o = t.held.value, s = t.fits.value, c = t.selected.value, l = e.state.power.switch === "on", u = e.state.boot, d = e.picture && e.picture.kind !== "no-signal" ? e.wiring.monitor?.part : void 0, f = new Set(u.phase !== "off" && u.phase !== "power" ? e.wiring.fans : []), p = (e) => e.kind === "end" ? X.end(`${e.part}:${e.plug}`) : X.part(e.part), m = (e) => {
		let t = e.x + e.w / 2, n = e.y + e.h / 2;
		return a.ports.find((e) => s.has(e.key) && t >= e.box.x && t <= e.box.x + e.box.w && n >= e.box.y && n <= e.box.y + e.box.h);
	}, h = (e, r) => {
		let i = t.held.value;
		if (!i) t.say(`${e.def.label} is empty. Pick something up first, then choose it.`);
		else {
			if (!s.has(e.key)) {
				let t = m(e.box);
				if (t) {
					h(t, r);
					return;
				}
			}
			if (t.place(e.key) && r) {
				let e = a.ends.some((e) => e.key === `${i.part}:${i.plug}`);
				n.focus(e ? X.end(`${i.part}:${i.plug}`) : X.part(i.part));
			}
		}
	}, g = (e, r, i) => {
		let a = t.held.value;
		if (a?.part === e.part && (e.kind === "part" || a.plug === e.plug)) t.cancel();
		else if (a && e.kind === "part" && t.freePlug(e.part) === null) {
			let e = i ? m(i) : void 0;
			e && h(e, r);
		} else n.take(e) && r && n.focusFirstFit(p(e));
	}, _ = (e) => {
		let r = {
			kind: "part",
			part: e.uid
		}, i = o?.part === e.uid;
		return /* @__PURE__ */ Z("g", {
			"data-part": e.uid,
			class: `rig-part-el${c === e.uid ? " is-selected" : ""}${i ? " is-held" : ""}${f.has(e.uid) ? " is-spinning" : ""}${d === e.uid ? " is-showing" : ""}`,
			transform: `translate(${e.box.x} ${e.box.y})`,
			role: "button",
			tabindex: e.under ? -1 : 0,
			"aria-label": t.partLabel(e),
			onPointerDown: (e) => {
				n.press(e, r);
			},
			onClick: (t) => {
				n.swallowClick() || (t.stopPropagation(), g(r, No(t), e.box));
			},
			onKeyDown: (i) => {
				i.target === i.currentTarget && (jo(i) ? (i.preventDefault(), g(r, !0)) : Mo(i) && e.seat && (i.preventDefault(), t.remove(e.uid), n.focus(X.part(e.uid))));
			},
			children: [
				/* @__PURE__ */ Z("title", { children: t.partLabel(e) }),
				/* @__PURE__ */ Z("rect", {
					class: "rig-part-hit",
					width: e.box.w,
					height: e.box.h
				}),
				no({
					w: e.box.w,
					h: e.box.h,
					def: e.def,
					seated: e.seat !== null
				}),
				e.def.kind === "psu" && /* @__PURE__ */ Z("rect", {
					x: e.box.w - 14,
					y: e.box.h - 18,
					width: "9",
					height: "13",
					rx: "2",
					fill: l ? $.violet : $.metalDark
				}),
				e.def.kind === "board" && v(e),
				/* @__PURE__ */ Z("rect", {
					class: "rig-outline",
					width: e.box.w,
					height: e.box.h,
					rx: "4"
				})
			]
		}, `part:${e.uid}`);
	}, v = (e) => {
		let t = e.def.props.leds, n = e.def.props.ledAt;
		return !Array.isArray(t) || !Array.isArray(n) ? null : /* @__PURE__ */ Z("g", {
			"aria-hidden": "true",
			children: t.map((e, t) => /* @__PURE__ */ Z("circle", {
				class: `rig-led${u.leds[e] ? " is-lit" : ""}`,
				cx: Number(n[0]),
				cy: Number(n[1]) + t * 9,
				r: "3"
			}, e))
		});
	}, y = (e) => {
		if (e.under) return null;
		let { x: r, y: i, w: a, h: c } = e.box;
		if (e.occupant) return e.occupant.kind === "cable" ? /* @__PURE__ */ Z("rect", {
			class: "rig-socket",
			x: r,
			y: i,
			width: a,
			height: c,
			rx: "2",
			"aria-hidden": "true"
		}, `port:${e.key}`) : null;
		let l = s.has(e.key), u = Math.min(a, c) > 22, d = a > 90 && c > 40;
		return /* @__PURE__ */ Z("g", {
			"data-port": e.key,
			class: `rig-port${u ? " is-area" : ""}${o ? l ? " is-fit" : " is-dim" : ""}`,
			role: "button",
			tabindex: o ? 0 : -1,
			"aria-label": t.portLabel(e),
			onClick: (t) => {
				n.swallowClick() || (t.stopPropagation(), h(e, No(t)));
			},
			onKeyDown: (t) => {
				jo(t) ? (t.preventDefault(), h(e, !0)) : t.key === "ArrowRight" || t.key === "ArrowDown" ? (t.preventDefault(), n.focusNextFit(e.key, 1)) : (t.key === "ArrowLeft" || t.key === "ArrowUp") && (t.preventDefault(), n.focusNextFit(e.key, -1));
			},
			children: [
				/* @__PURE__ */ Z("title", { children: t.portLabel(e) }),
				/* @__PURE__ */ Z("rect", {
					class: "rig-port-hit",
					x: r - 2,
					y: i - 2,
					width: a + 4,
					height: c + 4
				}),
				/* @__PURE__ */ Z("rect", {
					class: "rig-port-shape",
					x: r,
					y: i,
					width: a,
					height: c,
					rx: u ? 6 : 2
				}),
				d ? /* @__PURE__ */ Z("text", {
					class: "rig-port-name",
					x: r + a / 2,
					y: i + c / 2,
					"text-anchor": "middle",
					"dominant-baseline": "central",
					"aria-hidden": "true",
					children: e.def.label
				}) : Ao(e)
			]
		}, `port:${e.key}`);
	}, b = (e) => {
		let r = {
			kind: "end",
			part: e.part,
			plug: e.def.id
		}, i = o?.part === e.part && o.plug === e.def.id;
		return /* @__PURE__ */ Z("g", {
			"data-end": e.key,
			class: `rig-end${e.connection ? " is-in" : ""}${i ? " is-held" : ""}`,
			transform: `translate(${e.at.x} ${e.at.y})`,
			role: "button",
			tabindex: 0,
			"aria-label": t.endLabel(e),
			onPointerDown: (e) => {
				n.press(e, r);
			},
			onClick: (e) => {
				n.swallowClick() || (e.stopPropagation(), g(r, No(e)));
			},
			onKeyDown: (i) => {
				jo(i) ? (i.preventDefault(), i.stopPropagation(), g(r, !0)) : Mo(i) && e.connection && (i.preventDefault(), i.stopPropagation(), t.unplug(e.part, e.def.id), n.focus(X.end(e.key)));
			},
			children: [
				/* @__PURE__ */ Z("title", { children: t.endLabel(e) }),
				/* @__PURE__ */ Z("circle", {
					class: "rig-end-hit",
					r: "11"
				}),
				/* @__PURE__ */ Z("rect", {
					class: "rig-end-shape",
					x: "-6",
					y: "-5",
					width: "12",
					height: "10",
					rx: "2.5"
				})
			]
		}, `end:${e.key}`);
	}, x = r ?? {
		x: 0,
		y: 0,
		w: a.width,
		h: a.height
	};
	return /* @__PURE__ */ Z("svg", {
		class: `rig-scene${o ? " is-holding" : ""}`,
		viewBox: `${x.x} ${x.y} ${x.w} ${x.h}`,
		role: "group",
		"aria-label": "Workbench",
		onPointerDown: i?.onPointerDown,
		onWheel: i?.onWheel,
		onKeyDown: i?.onKeyDown,
		onClickCapture: (e) => {
			i?.swallowClick() && e.stopPropagation();
		},
		onClick: () => {
			!n.swallowClick() && t.held.value && t.cancel();
		},
		children: [
			/* @__PURE__ */ Z("rect", {
				class: "rig-mat",
				width: a.width,
				height: a.height,
				rx: "10"
			}),
			a.parts.length === 0 && /* @__PURE__ */ Z("text", {
				class: "rig-port-name",
				x: a.width / 2,
				y: "100",
				"text-anchor": "middle",
				children: "The bench is empty. Take a part from the tray."
			}),
			a.layers.map((e) => e.kind === "part" ? _(e) : y(e)),
			a.wires.map((e) => /* @__PURE__ */ Z("path", {
				class: "rig-wire",
				d: Ya(e.from, e.to),
				"aria-hidden": "true"
			}, `wire:${e.key}`)),
			a.ends.map(b)
		]
	});
}
// ../faces/src/machine/wizzy.webp?inline
var Fo = "data:image/webp;base64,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";
// ../faces/src/machine/Wizzy.tsx
function Io({ rig: e, ctl: t, store: n, layout: r, float: i = !1, strip: a = !1 }) {
	n.state.value;
	let o = t.selected.value, s = o ? e.state.parts[o] : void 0, c = s ? e.catalog.part(s.def) : void 0, l = i ? " is-float" : a ? " is-strip" : "";
	if (!r.guide.value) return /* @__PURE__ */ Z("div", {
		class: `rig-wizzy is-off${l}`,
		children: /* @__PURE__ */ Z("button", {
			type: "button",
			class: "rig-wizzy-ask",
			onClick: () => r.guide.value = !0,
			children: [/* @__PURE__ */ Z("img", {
				src: Fo,
				alt: "",
				width: "26",
				height: "31"
			}), "Ask Wizzy"]
		})
	});
	if (!o || !s || !c || s.at === "bin") return null;
	let u = e.view.seatOf.get(o), d = u ? e.catalog.part(e.state.parts[u.port.part]?.def ?? "") : void 0, f = t.held.value?.part === o ? "You are holding it." : u ? `It is in ${d?.ports.find((e) => e.id === u.port.port)?.label ?? u.port.port} on the ${t.partName(u.port.part)}.` : s.at === "in-case" ? "It is in the case." : "It is out on the bench.";
	return /* @__PURE__ */ Z("aside", {
		class: `rig-wizzy${l}`,
		"aria-label": "Wizzy explains",
		children: [/* @__PURE__ */ Z("div", {
			class: "rig-wizzy-box",
			children: [
				/* @__PURE__ */ Z("div", {
					class: "rig-wizzy-head",
					children: [/* @__PURE__ */ Z("p", {
						class: "rig-wizzy-name",
						children: c.name
					}), /* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-wizzy-hide",
						"aria-label": "Hide Wizzy",
						onClick: () => r.guide.value = !1,
						children: "×"
					})]
				}),
				c.about ? /* @__PURE__ */ Z(H, { children: [/* @__PURE__ */ Z("p", { children: [
					c.about.what,
					" ",
					c.about.does
				] }), c.about.tip && /* @__PURE__ */ Z("p", {
					class: "rig-wizzy-tip",
					children: [
						/* @__PURE__ */ Z("b", { children: "Tip:" }),
						" ",
						c.about.tip
					]
				})] }) : /* @__PURE__ */ Z("p", { children: [
					"There are no notes on this part yet. Its kind: ",
					Vn.get(c.kind)?.title ?? c.kind,
					"."
				] }),
				/* @__PURE__ */ Z("p", {
					class: "rig-wizzy-where",
					children: f
				})
			]
		}), /* @__PURE__ */ Z("img", {
			class: "rig-wizzy-art",
			src: Fo,
			alt: "",
			width: "70",
			height: "84"
		})]
	});
}
// ../faces/src/workspace/camera.ts
var Lo = .25, Ro = 1.5, zo = (e, t) => t.w / e.w, Bo = (e, t, n) => Math.min(n, Math.max(t, e));
function Vo(e, t) {
	let n = Bo(Math.min(t.w / (e.w + 40), t.h / (e.h + 40)), Lo, Ro), r = t.w / n, i = t.h / n;
	return {
		x: r >= e.w ? (e.w - r) / 2 : -20,
		y: i >= e.h ? (e.h - i) / 2 : -20,
		w: r,
		h: i
	};
}
function Ho(e, t, n, r, i) {
	let a = zo(e, t), o = Bo(a * i, Lo, 4), s = e.x + n / a, c = e.y + r / a;
	return {
		x: s - n / o,
		y: c - r / o,
		w: t.w / o,
		h: t.h / o
	};
}
function Uo(e, t, n, r) {
	let i = zo(e, t);
	return {
		...e,
		x: e.x - n / i,
		y: e.y - r / i
	};
}
function Wo(e, t, n) {
	let r = zo(e, t), i = n.w / r, a = n.h / r;
	return {
		x: e.x + (e.w - i) / 2,
		y: e.y + (e.h - a) / 2,
		w: i,
		h: a
	};
}
function Go(e, t, n = 18) {
	let r = Bo(Math.min(t.w / (e.w + n * 2), t.h / (e.h + n * 2)), Lo, 4), i = t.w / r, a = t.h / r;
	return {
		x: e.x + e.w / 2 - i / 2,
		y: e.y + e.h / 2 - a / 2,
		w: i,
		h: a
	};
}
// ../faces/src/bench/BenchView.tsx
var Ko = 1.25, qo = 5, Jo = 20;
function Yo({ rig: e, ctl: t, gestures: n, guide: r }) {
	let i = G(null), a = Y(null), o = Y(null), s = t.scene.value, c = a.value, l = c ? o.value ?? Vo({
		w: s.width,
		h: s.height
	}, c) : void 0;
	W(() => {
		let e = i.current;
		if (!e || typeof ResizeObserver > "u") return;
		let n = new ResizeObserver((e) => {
			let n = e[0]?.contentRect;
			if (!n || n.width < 1 || n.height < 1) return;
			let r = {
				w: n.width,
				h: n.height
			}, i = a.peek(), s = o.peek();
			i && s && (o.value = Wo(s, i, r)), a.value = r, t.matBelow.value = r.w / r.h < Ko;
		});
		return n.observe(e), () => {
			n.disconnect();
		};
	}, [
		t,
		a,
		o
	]);
	let u = ea(() => {
		let e = !1, n = () => {
			let e = a.peek();
			if (!e) return null;
			let n = t.scene.peek();
			return {
				camera: o.peek() ?? Vo({
					w: n.width,
					h: n.height
				}, e),
				size: e
			};
		}, r = (e, t) => {
			let n = i.current?.getBoundingClientRect();
			return {
				x: e - (n?.left ?? 0),
				y: t - (n?.top ?? 0)
			};
		}, s = (e, t, r) => {
			let i = n();
			i && (o.value = Ho(i.camera, i.size, t ?? i.size.w / 2, r ?? i.size.h / 2, e));
		}, c = (e, t) => {
			let r = n();
			r && (o.value = Uo(r.camera, r.size, e, t));
		}, l = /* @__PURE__ */ new Map(), u = !1, d = null, f = (e) => {
			let t = l.get(e.pointerId);
			if (!t) return;
			let n = [...l.entries()].filter(([t]) => t !== e.pointerId).map(([, e]) => e)[0];
			if (!(!u && Math.abs(e.clientX - t.x) + Math.abs(e.clientY - t.y) < qo)) {
				if (u = !0, n) {
					let i = Math.hypot(t.x - n.x, t.y - n.y), a = Math.hypot(e.clientX - n.x, e.clientY - n.y), o = r((e.clientX + n.x) / 2, (e.clientY + n.y) / 2);
					i > 0 && a > 0 && s(a / i, o.x, o.y), c((e.clientX - t.x) / 2, (e.clientY - t.y) / 2);
				} else c(e.clientX - t.x, e.clientY - t.y);
				l.set(e.pointerId, {
					x: e.clientX,
					y: e.clientY
				});
			}
		}, p = (t) => {
			l.delete(t.pointerId), l.size > 0 || (d?.removeEventListener("pointermove", f), d?.removeEventListener("pointerup", p), d?.removeEventListener("pointercancel", p), d = null, u && (e = !0, setTimeout(() => {
				e = !1;
			}, 0)));
		};
		return {
			zoom: s,
			fit() {
				o.value = null;
			},
			swallowClick() {
				let t = e;
				return e = !1, t;
			},
			onPointerDown(e) {
				let t = e.target?.closest?.("[data-part], [data-port], [data-end]") != null;
				if (e.pointerType !== "touch" && e.button !== 1 && (e.button !== 0 || t)) return;
				e.button === 1 && e.preventDefault();
				let n = e.currentTarget.ownerDocument.defaultView;
				n && (l.size === 0 && (u = !1), l.set(e.pointerId, {
					x: e.clientX,
					y: e.clientY
				}), d || (d = n, n.addEventListener("pointermove", f), n.addEventListener("pointerup", p), n.addEventListener("pointercancel", p)));
			},
			onWheel(e) {
				if (!n()) return;
				e.preventDefault();
				let t = e.deltaMode === 1 ? 16 : 1, i = r(e.clientX, e.clientY);
				s(Math.exp(-e.deltaY * t * (e.ctrlKey ? .01 : .0015)), i.x, i.y);
			},
			onKeyDown(e) {
				if (!(e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey)) {
					if (e.key === "+" || e.key === "=") s(1.25);
					else if (e.key === "-" || e.key === "_") s(.8);
					else if (e.key === "0") o.value = null;
					else if (e.shiftKey && e.key === "ArrowLeft") c(60, 0);
					else if (e.shiftKey && e.key === "ArrowRight") c(-60, 0);
					else if (e.shiftKey && e.key === "ArrowUp") c(0, 60);
					else if (e.shiftKey && e.key === "ArrowDown") c(0, -60);
					else return;
					e.preventDefault();
				}
			}
		};
	}, [
		t,
		a,
		o
	]), d = l && c ? zo(l, c) : 1, f = Jo * d * (Jo * d < 9 ? 5 : 1);
	return /* @__PURE__ */ Z("div", {
		class: "rig-canvas",
		ref: i,
		style: l ? {
			backgroundSize: `${f}px ${f}px`,
			backgroundPosition: `${-l.x * d}px ${-l.y * d}px`
		} : void 0,
		children: [
			/* @__PURE__ */ Z(Po, {
				rig: e,
				ctl: t,
				gestures: n,
				camera: l,
				canvas: u
			}),
			l && /* @__PURE__ */ Z("div", {
				class: "rig-zoom",
				role: "group",
				"aria-label": "Zoom",
				children: [
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						"aria-label": "Zoom out",
						onClick: () => u.zoom(.8),
						children: "−"
					}),
					/* @__PURE__ */ Z("output", {
						"aria-label": "Zoom level",
						children: [Math.round(d * 100), "%"]
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						"aria-label": "Zoom in",
						onClick: () => u.zoom(1.25),
						children: "+"
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						"aria-pressed": o.value === null,
						title: "Fit the whole bench in view (0)",
						onClick: () => u.fit(),
						children: "Fit"
					})
				]
			}),
			/* @__PURE__ */ Z("p", {
				class: "rig-canvas-hint",
				"aria-hidden": "true",
				children: "Scroll to zoom. Drag the mat to move."
			}),
			r && !r.layout.slots.value.slice(0, Oo(r.layout)).includes("inspector") && /* @__PURE__ */ Z(Io, {
				rig: e,
				ctl: t,
				store: r.store,
				layout: r.layout,
				float: !0
			})
		]
	});
}
// ../faces/src/machine/Manual.tsx
function Xo({ manual: e }) {
	return /* @__PURE__ */ Z(H, { children: e.sections.map((e) => /* @__PURE__ */ Z("div", { children: [
		/* @__PURE__ */ Z("h4", { children: e.heading }),
		(e.text ?? []).map((e) => /* @__PURE__ */ Z("p", { children: e }, e)),
		e.table && /* @__PURE__ */ Z("table", { children: [/* @__PURE__ */ Z("thead", { children: /* @__PURE__ */ Z("tr", { children: e.table.head.map((e) => /* @__PURE__ */ Z("th", {
			scope: "col",
			children: e
		}, e)) }) }), /* @__PURE__ */ Z("tbody", { children: e.table.rows.map((e) => /* @__PURE__ */ Z("tr", { children: e.map((e, t) => /* @__PURE__ */ Z("td", { children: e }, `${t}-${e}`)) }, e.join("|"))) })] })
	] }, e.id)) });
}
function Zo({ rig: e, store: t }) {
	t.state.value;
	let n = /* @__PURE__ */ new Map();
	for (let t of Object.keys(e.state.parts).sort()) {
		let r = e.state.parts[t], i = r && r.at !== "bin" ? e.catalog.part(r.def)?.manual : void 0, a = i ? e.catalog.manual(i) : void 0;
		i && a && n.set(i, a);
	}
	return /* @__PURE__ */ Z("section", {
		class: "rig-panel rig-manuals",
		"aria-labelledby": "rig-h-manuals",
		children: [/* @__PURE__ */ Z("h2", {
			id: "rig-h-manuals",
			children: "Manuals"
		}), n.size === 0 ? /* @__PURE__ */ Z("p", {
			class: "rig-empty",
			children: "No part on the bench has a manual yet. Take the motherboard from the tray and its manual opens here."
		}) : [...n.entries()].map(([e, t]) => /* @__PURE__ */ Z("article", {
			class: "rig-manual-open",
			children: [/* @__PURE__ */ Z("h3", {
				class: "rig-inspect-name",
				children: t.title
			}), /* @__PURE__ */ Z(Xo, { manual: t })]
		}, e))]
	});
}
// ../faces/src/bench/Inspector.tsx
var Qo = {
	sizeGB: (e) => `${String(e)} GB`,
	speedMHz: (e) => `${String(e)} MHz`,
	type: (e) => String(e).toUpperCase(),
	socket: (e) => `Socket ${String(e).toUpperCase()}`,
	cores: (e) => `${String(e)} cores`,
	threads: (e) => `${String(e)} threads`,
	baseGHz: (e) => `${String(e)} GHz`,
	graphics: (e) => e === !0 ? "Built-in graphics" : "No built-in graphics",
	formFactor: (e) => `Form factor ${String(e).toUpperCase()}`,
	interface: (e) => `${String(e).toUpperCase()} interface`,
	capacityGB: (e) => Number(e) >= 1e3 ? `${Number(e) / 1e3} TB` : `${String(e)} GB`,
	modular: (e) => e === !0 ? "Modular cables" : "Fixed cables",
	lengthMm: (e) => `${Number(e) / 10} cm long`,
	memoryGB: (e) => `${String(e)} GB of memory`,
	slots: (e) => `${String(e)} slots wide`,
	needsPowerCable: (e) => e === !0 ? "Needs its own power cable" : null,
	heightMm: (e) => `${String(e)} mm tall`,
	style: (e) => `${String(e)} style`,
	sizeMm: (e) => `${String(e)} mm`,
	maxRpm: (e) => `Up to ${String(e)} rpm`,
	volts: (e) => `${String(e)} V`,
	driveBays: (e) => `${String(e)} drive bays`,
	grams: (e) => `${String(e)} g`
};
function $o(e) {
	let t = [];
	for (let [n, r] of Object.entries(e)) {
		if (r === null || typeof r == "object") continue;
		let e = Qo[n], i = e ? e(r) : `${n}: ${String(r)}`;
		i !== null && t.push(i);
	}
	return t;
}
function es({ rig: e, ctl: t, gestures: n, store: r }) {
	r.state.value;
	let i = t.selected.value, a = i ? e.state.parts[i] : void 0, o = a ? e.catalog.part(a.def) : void 0;
	if (!i || !a || !o || a.at === "bin") return /* @__PURE__ */ Z("section", {
		class: "rig-inspector",
		"aria-labelledby": "rig-h-inspect",
		children: [/* @__PURE__ */ Z("h2", {
			id: "rig-h-inspect",
			children: "Inspector"
		}), /* @__PURE__ */ Z("p", {
			class: "rig-empty",
			children: "Choose a part on the bench to see what it is and what it is connected to."
		})]
	});
	let s = e.view.seatOf.get(i), c = (t, n) => e.catalog.part(e.state.parts[t]?.def ?? "")?.ports.find((e) => e.id === n)?.label ?? n, l = o.manual ? e.catalog.manual(o.manual) : void 0, u = o.power && "ratedW" in o.power ? `${o.power.ratedW} W supply` : o.power ? `Draws ${o.power.idleW} to ${o.power.loadW} W` : null, d = e.state.power.switch === "on";
	return /* @__PURE__ */ Z("section", {
		class: "rig-inspector",
		"aria-labelledby": "rig-h-inspect",
		children: [
			/* @__PURE__ */ Z("h2", {
				id: "rig-h-inspect",
				children: "Inspector"
			}),
			/* @__PURE__ */ Z("div", { children: [
				/* @__PURE__ */ Z("h3", {
					class: "rig-inspect-name",
					children: o.name
				}),
				/* @__PURE__ */ Z("p", {
					class: "rig-quiet",
					children: [Vn.get(o.kind)?.title ?? o.kind, s ? `, in ${c(s.port.part, s.port.port)} on the ${t.partName(s.port.part)}` : a.at === "in-case" ? ", in the case" : ", on the bench"]
				}),
				/* @__PURE__ */ Z("ul", {
					class: "rig-facts",
					children: [...$o(o.props), ...u ? [u] : []].map((e) => /* @__PURE__ */ Z("li", { children: e }, e))
				}),
				o.kind === "psu" && /* @__PURE__ */ Z("div", {
					class: "rig-row",
					children: /* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						role: "switch",
						"aria-checked": d,
						onClick: () => {
							let n = e.dispatch({
								type: "psu.switch",
								to: d ? "off" : "on"
							});
							n.ok || t.say(n.refused.why, "refused");
						},
						children: ["Power switch: ", d ? "on" : "off"]
					})
				})
			] }),
			o.plugs.length > 0 && /* @__PURE__ */ Z("div", { children: [/* @__PURE__ */ Z("h4", { children: "Plugs" }), /* @__PURE__ */ Z("ul", {
				class: "rig-links",
				children: o.plugs.map((r) => {
					let a = e.state.connections[`${i}:${r.id}`], s = F(o, r), l = r.label ?? r.id;
					return /* @__PURE__ */ Z("li", { children: [/* @__PURE__ */ Z("span", { children: [/* @__PURE__ */ Z("b", { children: l.charAt(0).toUpperCase() + l.slice(1) }), /* @__PURE__ */ Z("span", {
						class: "rig-quiet",
						children: a ? `in ${c(a.port.part, a.port.port)}` : "free"
					})] }), a ? /* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						onClick: () => {
							s ? t.unplug(i, r.id) : t.remove(i);
						},
						children: [s ? "Unplug" : "Take out", /* @__PURE__ */ Z("span", {
							class: "rig-sr",
							children: [" the ", l]
						})]
					}) : /* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						onClick: (e) => {
							(s ? t.pickEnd(i, r.id) : t.pick(i, r.id)) && e.detail === 0 && n.focusFirstFit();
						},
						children: ["Pick up", /* @__PURE__ */ Z("span", {
							class: "rig-sr",
							children: [" the ", l]
						})]
					})] }, r.id);
				})
			})] }),
			o.ports.length > 0 && /* @__PURE__ */ Z("div", { children: [/* @__PURE__ */ Z("h4", { children: "Ports" }), /* @__PURE__ */ Z("ul", {
				class: "rig-ports-list",
				children: o.ports.map((r) => {
					let a = e.view.inPort.get(`${i}:${r.id}`);
					return /* @__PURE__ */ Z("li", { children: [/* @__PURE__ */ Z("b", { children: r.label }), a ? /* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-linkish",
						onClick: () => {
							t.select(a.plug.part), n.focus(X.part(a.plug.part));
						},
						children: t.partName(a.plug.part)
					}) : /* @__PURE__ */ Z("span", {
						class: "rig-quiet",
						children: "empty"
					})] }, r.id);
				})
			})] }),
			l && /* @__PURE__ */ Z("details", {
				class: "rig-manual",
				children: [/* @__PURE__ */ Z("summary", { children: l.title }), /* @__PURE__ */ Z(Xo, { manual: l })]
			})
		]
	});
}
// ../faces/src/machine/Job.tsx
var ts = (e) => e === 1 ? "1 point" : `${e} points`;
function ns({ rig: e, ctl: t, store: n }) {
	n.state.value;
	let r = e.report, i = e.scenario.story, a = e.hints;
	if (r.goals.length === 0) return /* @__PURE__ */ Z("section", {
		class: "rig-panel rig-job",
		"aria-labelledby": "rig-h-job",
		children: [/* @__PURE__ */ Z("h2", {
			id: "rig-h-job",
			children: "Job"
		}), /* @__PURE__ */ Z("p", {
			class: "rig-empty",
			children: "This is a free build. There is no job and no score: build anything."
		})]
	});
	let o = a.map((e, t) => ({
		hint: e,
		i: t
	})).filter(({ hint: e }) => !r.done || e.text !== void 0), s = (n) => {
		let r = e.dispatch({
			type: "hint.use",
			id: n
		});
		r.ok || t.say(r.refused.why, "refused");
	};
	return /* @__PURE__ */ Z("section", {
		class: "rig-panel rig-job",
		"aria-labelledby": "rig-h-job",
		children: [
			/* @__PURE__ */ Z("h2", {
				id: "rig-h-job",
				children: "Job"
			}),
			/* @__PURE__ */ Z("p", {
				class: "rig-job-title",
				children: e.scenario.title
			}),
			i && /* @__PURE__ */ Z("figure", {
				class: "rig-job-story",
				children: [/* @__PURE__ */ Z("blockquote", { children: i.complaint }), /* @__PURE__ */ Z("figcaption", { children: i.from })]
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-score",
				role: "status",
				children: [
					/* @__PURE__ */ Z("p", { children: [
						"Score: ",
						/* @__PURE__ */ Z("strong", { children: r.earned }),
						" of ",
						r.possible
					] }),
					r.cost.hints > 0 && /* @__PURE__ */ Z("p", {
						class: "rig-quiet",
						children: [
							"Hints took off ",
							ts(r.cost.hints),
							"."
						]
					}),
					r.cost.replacedGood > 0 && /* @__PURE__ */ Z("p", {
						class: "rig-quiet",
						children: [
							"Replacing a part that worked took off ",
							ts(r.cost.replacedGood),
							": ",
							r.replacedGood.map((e) => t.partName(e)).join(", "),
							"."
						]
					}),
					r.done && /* @__PURE__ */ Z("p", {
						class: "rig-job-done",
						children: "Job done."
					})
				]
			}),
			/* @__PURE__ */ Z("h3", { children: "To do" }),
			/* @__PURE__ */ Z("ul", {
				class: "rig-goals",
				children: r.goals.map((e) => /* @__PURE__ */ Z("li", {
					class: e.met ? "is-met" : "",
					children: [
						/* @__PURE__ */ Z("span", {
							class: "rig-goal-mark",
							"aria-hidden": "true",
							children: e.met ? "✓" : ""
						}),
						/* @__PURE__ */ Z("span", { children: [e.text, /* @__PURE__ */ Z("span", {
							class: "rig-sr",
							children: e.met ? " Done." : " Not done yet."
						})] }),
						/* @__PURE__ */ Z("span", {
							class: "rig-goal-points",
							children: ts(e.points)
						})
					]
				}, e.id))
			}),
			o.length > 0 && /* @__PURE__ */ Z(H, { children: [/* @__PURE__ */ Z("h3", { children: "Hints" }), /* @__PURE__ */ Z("ul", {
				class: "rig-hints",
				children: o.map(({ hint: e, i: t }) => /* @__PURE__ */ Z("li", { children: e.text === void 0 ? e.unlocked ? /* @__PURE__ */ Z("button", {
					type: "button",
					class: "rig-plain",
					onClick: () => s(e.id),
					children: [
						"Show hint ",
						t + 1,
						e.cost > 0 ? ` (costs ${ts(e.cost)})` : ""
					]
				}) : /* @__PURE__ */ Z("p", {
					class: "rig-quiet",
					children: [
						"Hint ",
						t + 1,
						" opens later."
					]
				}) : /* @__PURE__ */ Z("p", {
					class: "rig-hint",
					children: e.text
				}) }, e.id))
			})] })
		]
	});
}
// ../faces/src/machine/Monitor.tsx
var rs = [
	"quiet",
	"normal",
	"full"
];
function is({ rig: e, ctl: t, store: n }) {
	n.state.value;
	let r = e.state.firmware, i = Y(hn(e.state, e.wiring)), a = Y(r.fanCurve), o = (n) => {
		n && (e.dispatch({
			type: "firmware.set",
			key: "bootOrder",
			value: i.value
		}), e.dispatch({
			type: "firmware.set",
			key: "fanCurve",
			value: a.value
		})), e.dispatch({ type: "firmware.exit" }).ok && t.say(n ? "Settings saved. The machine goes on starting." : "Left setup without saving.");
	}, s = (e) => {
		if (e.key === "F10") e.preventDefault(), o(!0);
		else if (e.key === "Escape") e.preventDefault(), e.stopPropagation(), o(!1);
		else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			let t = [...e.currentTarget.querySelectorAll("button")], n = t[(t.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1) + t.length) % t.length];
			n && (e.preventDefault(), n.focus());
		}
	}, c = (e) => {
		let t = i.value.indexOf(e);
		if (t <= 0) return;
		let n = [...i.value];
		n.splice(t - 1, 2, e, n[t - 1]), i.value = n;
	};
	return /* @__PURE__ */ Z("div", {
		class: "rig-setup",
		onKeyDown: s,
		children: [
			/* @__PURE__ */ Z("p", {
				class: "rig-setup-title",
				children: [t.partName(e.wiring.board ?? ""), " setup"]
			}),
			!r.cmosOk && /* @__PURE__ */ Z("p", {
				class: "rig-setup-warn",
				children: "Settings were reset to defaults. Check the battery."
			}),
			/* @__PURE__ */ Z("p", {
				class: "rig-setup-head",
				children: "Boot order"
			}),
			i.value.length === 0 ? /* @__PURE__ */ Z("p", { children: "No drives found." }) : /* @__PURE__ */ Z("ol", { children: i.value.map((e, n) => /* @__PURE__ */ Z("li", { children: [/* @__PURE__ */ Z("span", { children: [
				n + 1,
				". ",
				t.partName(e)
			] }), /* @__PURE__ */ Z("button", {
				type: "button",
				disabled: n === 0,
				onClick: () => c(e),
				children: ["Move up", /* @__PURE__ */ Z("span", {
					class: "rig-sr",
					children: [" the ", t.partName(e)]
				})]
			})] }, e)) }),
			/* @__PURE__ */ Z("p", {
				class: "rig-setup-head",
				children: "Fan curve"
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-setup-row",
				children: rs.map((e) => /* @__PURE__ */ Z("button", {
					type: "button",
					"aria-pressed": a.value === e,
					onClick: () => a.value = e,
					children: e
				}, e))
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-setup-row rig-setup-exit",
				children: [/* @__PURE__ */ Z("button", {
					type: "button",
					onClick: () => o(!0),
					children: "Save and exit (F10)"
				}), /* @__PURE__ */ Z("button", {
					type: "button",
					onClick: () => o(!1),
					children: "Exit without saving (Esc)"
				})]
			})
		]
	});
}
function as({ rig: e, ctl: t, store: n }) {
	n.state.value;
	let r = e.picture, i = "There is no monitor on the bench.", a = /* @__PURE__ */ Z("p", {
		class: "rig-screen-note",
		children: "No monitor on the bench. Take the monitor from the tray and cable it to the machine."
	});
	if (r) switch (r.kind) {
		case "post":
			i = "The monitor shows the start-up screen.", a = /* @__PURE__ */ Z("div", {
				class: "rig-post",
				children: r.lines.map((e) => /* @__PURE__ */ Z("p", { children: e }, e))
			});
			break;
		case "setup":
			i = "The monitor shows the firmware setup.", a = /* @__PURE__ */ Z(is, {
				rig: e,
				ctl: t,
				store: n
			});
			break;
		case "no-boot":
			i = "The monitor says there is no bootable device.", a = /* @__PURE__ */ Z("div", {
				class: "rig-post",
				children: [/* @__PURE__ */ Z("p", { children: "No bootable device found." }), /* @__PURE__ */ Z("p", { children: "Connect a drive with an operating system and restart." })]
			});
			break;
		case "os-boot":
			i = "The monitor shows the operating system starting.", a = /* @__PURE__ */ Z("div", {
				class: "rig-os",
				children: [/* @__PURE__ */ Z("p", {
					class: "rig-os-name",
					children: "WyzOS"
				}), /* @__PURE__ */ Z("p", { children: "Starting" })]
			});
			break;
		case "desktop":
			i = "The monitor shows the desktop.", a = /* @__PURE__ */ Z("div", {
				class: "rig-os rig-desktop",
				children: [/* @__PURE__ */ Z("p", {
					class: "rig-os-name",
					children: "WyzOS"
				}), /* @__PURE__ */ Z("p", { children: "The machine is up. The desktop itself arrives in a later milestone." })]
			});
			break;
		default: i = "The monitor says there is no signal.", a = /* @__PURE__ */ Z("p", {
			class: "rig-screen-note",
			children: "No signal"
		});
	}
	return /* @__PURE__ */ Z("section", {
		class: "rig-panel rig-monitor",
		"aria-labelledby": "rig-h-monitor",
		children: [
			/* @__PURE__ */ Z("h2", {
				id: "rig-h-monitor",
				children: "Monitor"
			}),
			/* @__PURE__ */ Z("p", {
				class: "rig-sr",
				role: "status",
				children: i
			}),
			/* @__PURE__ */ Z("div", {
				class: `rig-screen${r && r.kind !== "no-signal" ? " is-lit" : ""}`,
				children: a
			})
		]
	});
}
// ../faces/src/room/CloseUp.tsx
function os(e, t, n) {
	return {
		places: t.scene.value.ports.filter((e) => e.part === n).map((e) => ({
			label: e.def.label,
			holds: e.occupant ? t.partName(e.occupant.plug.part) : null
		})),
		plugs: (e.catalog.part(e.state.parts[n]?.def ?? "")?.plugs ?? []).map((r) => {
			let i = e.state.connections[`${n}:${r.id}`], a = (i ? e.catalog.part(e.state.parts[i.port.part]?.def ?? "") : void 0)?.ports.find((e) => e.id === i?.port.port);
			return {
				label: r.label ?? r.id,
				holds: i ? `${a?.label ?? i.port.port} on the ${t.partName(i.port.part)}` : null
			};
		})
	};
}
function ss({ rig: e, ctl: t, gestures: n, uid: r, drawing: i, foot: a, onClose: o }) {
	let s = G(null), c = Y(null), l = t.scene.value.parts.find((e) => e.uid === r);
	if (W(() => {
		let e = s.current;
		if (!e || typeof ResizeObserver > "u") return;
		let t = new ResizeObserver((e) => {
			let t = e[0]?.contentRect;
			t && t.width > 0 && t.height > 0 && (c.value = {
				w: t.width,
				h: t.height
			});
		});
		return t.observe(e), () => {
			t.disconnect();
		};
	}, [c]), W(() => {
		l || o();
	}), !l) return null;
	let { places: u, plugs: d } = os(e, t, r), f = c.value ? Go(l.box, c.value) : void 0, p = (e) => /* @__PURE__ */ Z("li", {
		class: e.holds ? "" : "is-empty",
		children: [/* @__PURE__ */ Z("span", { children: e.label }), /* @__PURE__ */ Z("strong", { children: e.holds ?? "empty" })]
	}, e.label);
	return /* @__PURE__ */ Z("section", {
		class: "rig-closeup",
		"aria-labelledby": "rig-h-closeup",
		onKeyDown: (e) => {
			e.key === "Escape" && !t.held.value && (e.stopPropagation(), o());
		},
		children: [
			/* @__PURE__ */ Z("header", {
				class: "rig-closeup-head",
				children: [/* @__PURE__ */ Z("h2", {
					id: "rig-h-closeup",
					children: t.partName(r)
				}), /* @__PURE__ */ Z("button", {
					type: "button",
					class: "rig-plain",
					onClick: o,
					children: "Close"
				})]
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-closeup-body",
				children: [i && /* @__PURE__ */ Z("div", {
					class: "rig-closeup-draw",
					ref: s,
					children: f && /* @__PURE__ */ Z(Po, {
						rig: e,
						ctl: t,
						gestures: n,
						camera: f
					})
				}), /* @__PURE__ */ Z("div", {
					class: "rig-closeup-list",
					role: "group",
					"aria-label": `What is in the ${t.partName(r)}`,
					tabIndex: 0,
					children: [
						u.length > 0 && /* @__PURE__ */ Z(H, { children: [/* @__PURE__ */ Z("h3", { children: "In it" }), /* @__PURE__ */ Z("ul", { children: u.map(p) })] }),
						d.length > 0 && /* @__PURE__ */ Z(H, { children: [/* @__PURE__ */ Z("h3", { children: "It goes into" }), /* @__PURE__ */ Z("ul", { children: d.map(p) })] }),
						u.length === 0 && d.length === 0 && /* @__PURE__ */ Z("p", {
							class: "rig-empty",
							children: "Nothing plugs into this part, and it plugs into nothing."
						})
					]
				})]
			}),
			a
		]
	});
}
// ../faces/src/room/RoomView.tsx
var cs = [
	{
		id: "corner",
		label: "Corner"
	},
	{
		id: "front",
		label: "Front"
	},
	{
		id: "top",
		label: "Top"
	},
	{
		id: "left",
		label: "Left"
	},
	{
		id: "right",
		label: "Right"
	}
], ls = 5, us = 380;
function ds(e) {
	let t = e.picture;
	return (e, n, r) => {
		let i = t !== null && t.kind !== "no-signal";
		e.fillStyle = t?.kind === "desktop" || t?.kind === "os-boot" ? "#2b2470" : i ? "#0d1024" : "#090b18", e.fillRect(0, 0, n, r), e.fillStyle = i ? "#e6e8f5" : "#6d7299", e.textBaseline = "top";
		let a = (t, r, i = 26, a = "left") => {
			e.font = `600 ${i}px ui-monospace, Menlo, Consolas, monospace`, e.textAlign = a, e.fillText(t, a === "center" ? n / 2 : 34, r, n - 68);
		};
		!t || t.kind === "no-signal" ? a("No signal", r / 2 - 16, 30, "center") : t.kind === "post" ? t.lines.forEach((e, t) => a(e, 34 + t * 40)) : t.kind === "setup" ? (a("Firmware setup", 34, 32), a("Boot order", 110), a("Fan curve", 150), a("F10 saves and exits", r - 70, 22)) : t.kind === "no-boot" ? (a("No bootable device found.", 34), a("Connect a drive with an operating system.", 74, 22)) : (t.kind === "os-boot" || t.kind === "desktop") && (a("WyzOS", r / 2 - 50, 64, "center"), a(t.kind === "desktop" ? "The machine is up." : "Starting", r / 2 + 34, 24, "center"));
	};
}
function fs({ rig: t, ctl: n, gestures: r, store: i, layout: a }) {
	let o = G(null), s = G(null), c = G(null), l = G(null), u = Y("loading"), d = Y(!1), f = Y(!1), p = Y(!0), m = Y(null), h = G({
		key: "",
		at: 0
	});
	i.state.value;
	let g = G(() => void 0), _ = n.scene.value;
	n.held.value;
	let v = n.selected.value;
	n.fits.value, a.tray.value, a.trayMin.value;
	let y = So.get(a.office.value) ?? Co()[0], b = new Set(a.slots.value.slice(0, Oo(a)));
	W(() => {
		let e = s.current, t = o.current;
		if (!e || !t) return;
		let n = !1, r = null, i = e.ownerDocument.createElement("canvas");
		if (!(() => {
			try {
				return i.getContext("webgl2") !== null;
			} catch {
				return !1;
			}
		})()) u.value = "flat";
		else return import("./rig-room3d.js").then((i) => {
			if (n) return;
			let a = i.createRoom(e);
			l.current = a, a.resize(), typeof ResizeObserver < "u" && (r = new ResizeObserver(() => a.resize()), r.observe(t)), Object.assign(t, {
				rigPortAt: (e, t) => {
					g.current();
					let n = a.hitAt(e, t);
					return n.type === "port" ? n.key : null;
				},
				rigPointOf: a.pointOf,
				rigStill: a.still,
				rigHitAt: (e, t) => (g.current(), a.hitAt(e, t))
			}), u.value = "ready";
		}).catch(() => {
			n || (u.value = "flat");
		}), () => {
			n = !0, r?.disconnect(), l.current?.dispose(), l.current = null;
		};
	}, [u]);
	let x = () => {
		let r = l.current;
		if (!r || !y) return;
		r.setOffice(y);
		let i = ko(a), o = a.trayMin.peek() ? "min" : a.tray.peek();
		r.shift(i ? o === "left" ? 85 : o === "right" ? -85 : 0 : 0, i ? o === "bottom" ? -95 : -10 : 0), r.setStage(e(n.scene.peek(), {
			held: n.held.peek(),
			selected: n.selected.peek(),
			fits: n.fits.peek()
		}));
		let s = t.state.boot, c = s.phase !== "off" && s.phase !== "power";
		r.setLive({
			leds: s.leds,
			spinning: new Set(c ? t.wiring.fans : []),
			pictureKey: JSON.stringify(t.picture),
			paint: ds(t)
		});
	};
	g.current = x, W(x), W(() => {
		d.value && !t.wiring.monitor && (d.value = !1, l.current?.focusMonitor(!1));
	});
	let S = (e) => {
		if (e.type === "part") return n.partName(e.key);
		if (e.type === "port") return e.label;
		if (e.type === "end") {
			let t = _.ends.find((t) => t.key === e.key);
			return t ? n.endLabel(t) : "";
		}
		return "";
	}, C = (e, t) => {
		let i = l.current;
		if (!i) return;
		x();
		let a = i.hitAt(e, t), o = n.held.value, s = h.current, c = performance.now();
		if (h.current = a.type === "part" ? {
			key: a.key,
			at: c
		} : {
			key: "",
			at: 0
		}, a.type === "part" && s.key === a.key && c - s.at < us) h.current = {
			key: "",
			at: 0
		}, o?.part === a.key && n.cancel(), n.select(a.key), m.value = a.key;
		else if (a.type === "port") o ? n.place(a.key) : n.say(`${a.label} is empty. Pick something up first, then choose it.`);
		else if (a.type === "end") {
			let [e = "", t = ""] = [a.key.slice(0, a.key.lastIndexOf(":")), a.key.slice(a.key.lastIndexOf(":") + 1)];
			o?.part === e && o.plug === t ? n.cancel() : r.take({
				kind: "end",
				part: e,
				plug: t
			});
		} else a.type === "part" ? o?.part === a.key && !_.ends.some((e) => e.key === `${o.part}:${o.plug}`) ? n.cancel() : o && n.freePlug(a.key) === null || r.take({
			kind: "part",
			part: a.key
		}) : o ? n.cancel() : n.select(null);
	}, w = G(null), T = (e) => {
		let t = l.current, n = c.current;
		if (!t || !n || e.buttons !== 0 || e.pointerType === "touch") return;
		let r = t.hitAt(e.clientX, e.clientY), i = S(r), a = o.current?.getBoundingClientRect();
		n.hidden = i === "", n.textContent = i, a && (n.style.transform = `translate(${e.clientX - a.left + 14}px, ${e.clientY - a.top + 14}px)`), e.currentTarget.style.cursor = r.type === "none" ? "grab" : "pointer";
	}, E = (e) => {
		e && !l.current?.focusMonitor(!0) ? n.say("There is no monitor on the bench to look at. Take it from the tray first.") : (e || l.current?.focusMonitor(!1), d.value = e);
	};
	return u.value === "flat" ? /* @__PURE__ */ Z("div", {
		class: "rig-room is-flat",
		children: [/* @__PURE__ */ Z("p", {
			class: "rig-room-note",
			children: "This device cannot draw the office in 3D, so here is the flat bench."
		}), !b.has("bench") && /* @__PURE__ */ Z(Yo, {
			rig: t,
			ctl: n,
			gestures: r
		})]
	}) : /* @__PURE__ */ Z("div", {
		class: `rig-room${d.value ? " is-focused" : ""}`,
		"data-room": !0,
		"data-office": y?.id,
		ref: o,
		children: [
			/* @__PURE__ */ Z("canvas", {
				ref: s,
				class: "rig-room-canvas",
				tabIndex: 0,
				"aria-label": "The office, in 3D. Drag to look around. To build with the keyboard, switch this pane to the flat bench.",
				onPointerDown: (e) => {
					w.current = {
						x: e.clientX,
						y: e.clientY
					}, c.current && (c.current.hidden = !0);
				},
				onPointerUp: (e) => {
					let t = w.current;
					w.current = null, t && e.button === 0 && !d.value && Math.abs(e.clientX - t.x) + Math.abs(e.clientY - t.y) <= ls && C(e.clientX, e.clientY);
				},
				onPointerMove: T,
				onPointerLeave: () => {
					c.current && (c.current.hidden = !0);
				},
				onContextMenu: (e) => e.preventDefault()
			}),
			u.value === "loading" && /* @__PURE__ */ Z("p", {
				class: "rig-room-note",
				children: "Opening the office."
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-room-tools",
				children: [
					/* @__PURE__ */ Z("label", {
						class: "rig-room-office",
						children: [/* @__PURE__ */ Z("span", { children: "Office" }), /* @__PURE__ */ Z("select", {
							value: y?.id,
							onChange: (e) => {
								a.office.value = e.currentTarget.value;
							},
							children: Co().map((e) => /* @__PURE__ */ Z("option", {
								value: e.id,
								children: e.title
							}, e.id))
						})]
					}),
					/* @__PURE__ */ Z("div", {
						class: "rig-room-looks",
						role: "group",
						"aria-label": "Look from",
						children: cs.map((e) => /* @__PURE__ */ Z("button", {
							type: "button",
							class: "rig-plain",
							onClick: () => {
								d.value = !1, l.current?.look(e.id);
							},
							children: e.label
						}, e.id))
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						"aria-pressed": d.value,
						onClick: () => E(!d.value),
						children: d.value ? "Step back" : "View monitor"
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-plain",
						onClick: () => a.show(0, "bench"),
						children: "Flat view"
					})
				]
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-floats",
				children: [
					t.scenario.goals.length > 0 && !b.has("job") && /* @__PURE__ */ Z("details", {
						class: "rig-float",
						open: p.value,
						onToggle: (e) => p.value = e.currentTarget.open,
						children: [/* @__PURE__ */ Z("summary", { children: [
							"Job: ",
							t.report.earned,
							" of ",
							t.report.possible
						] }), /* @__PURE__ */ Z("div", {
							class: "rig-float-body",
							role: "group",
							"aria-label": "Job card",
							tabIndex: 0,
							children: /* @__PURE__ */ Z(ns, {
								rig: t,
								ctl: n,
								store: i
							})
						})]
					}),
					!b.has("inspector") && /* @__PURE__ */ Z("details", {
						class: "rig-float",
						open: f.value,
						onToggle: (e) => {
							f.value = e.currentTarget.open;
						},
						children: [/* @__PURE__ */ Z("summary", { children: v ? `Inspector: ${n.partName(v)}` : "Inspector" }), /* @__PURE__ */ Z("div", {
							class: "rig-float-body",
							role: "group",
							"aria-label": "Inspector card",
							tabIndex: 0,
							children: /* @__PURE__ */ Z(es, {
								rig: t,
								ctl: n,
								gestures: r,
								store: i
							})
						})]
					}),
					!b.has("manuals") && /* @__PURE__ */ Z("details", {
						class: "rig-float",
						children: [/* @__PURE__ */ Z("summary", { children: "Manuals" }), /* @__PURE__ */ Z("div", {
							class: "rig-float-body",
							role: "group",
							"aria-label": "Manuals card",
							tabIndex: 0,
							children: /* @__PURE__ */ Z(Zo, {
								rig: t,
								store: i
							})
						})]
					})
				]
			}),
			d.value && !b.has("monitor") && /* @__PURE__ */ Z("div", {
				class: "rig-room-screen",
				children: [/* @__PURE__ */ Z(as, {
					rig: t,
					ctl: n,
					store: i
				}), /* @__PURE__ */ Z("button", {
					type: "button",
					onClick: () => E(!1),
					children: "Step back"
				})]
			}),
			!b.has("inspector") && !m.value && /* @__PURE__ */ Z(Io, {
				rig: t,
				ctl: n,
				store: i,
				layout: a,
				float: !0
			}),
			m.value && /* @__PURE__ */ Z(ss, {
				rig: t,
				ctl: n,
				gestures: r,
				uid: m.value,
				drawing: !b.has("bench"),
				foot: !b.has("inspector") && /* @__PURE__ */ Z(Io, {
					rig: t,
					ctl: n,
					store: i,
					layout: a,
					strip: !0
				}),
				onClose: () => m.value = null
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-room-tip",
				ref: c,
				hidden: !0,
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ Z("p", {
				class: "rig-canvas-hint",
				"aria-hidden": "true",
				children: "Drag to look around. Scroll to zoom. Double-click a part for a close-up."
			})
		]
	});
}
// ../faces/src/workspace/views.tsx
var ps = new Bn("view");
ps.register({
	id: "room",
	title: "Computer 1 (3D)",
	order: 5,
	canvas: !0,
	draw: (e) => /* @__PURE__ */ Z(fs, { ...e })
}), ps.register({
	id: "bench",
	title: "Computer 1 (flat)",
	order: 10,
	canvas: !0,
	draw: ({ rig: e, ctl: t, gestures: n, store: r, layout: i }) => /* @__PURE__ */ Z(Yo, {
		rig: e,
		ctl: t,
		gestures: n,
		guide: {
			store: r,
			layout: i
		}
	})
}), ps.register({
	id: "monitor",
	title: "Monitor",
	order: 20,
	draw: ({ rig: e, ctl: t, store: n }) => /* @__PURE__ */ Z(as, {
		rig: e,
		ctl: t,
		store: n
	})
}), ps.register({
	id: "inspector",
	title: "Inspector",
	order: 30,
	draw: ({ rig: e, ctl: t, gestures: n, store: r, layout: i }) => /* @__PURE__ */ Z(H, { children: [/* @__PURE__ */ Z(Io, {
		rig: e,
		ctl: t,
		store: r,
		layout: i
	}), /* @__PURE__ */ Z(es, {
		rig: e,
		ctl: t,
		gestures: n,
		store: r
	})] })
}), ps.register({
	id: "job",
	title: "Job",
	order: 25,
	draw: ({ rig: e, ctl: t, store: n }) => /* @__PURE__ */ Z(ns, {
		rig: e,
		ctl: t,
		store: n
	})
}), ps.register({
	id: "manuals",
	title: "Manuals",
	order: 40,
	draw: ({ rig: e, store: t }) => /* @__PURE__ */ Z(Zo, {
		rig: e,
		store: t
	})
});
var ms = () => ps.all().sort((e, t) => e.order - t.order || (e.id < t.id ? -1 : 1)), hs = (e) => Math.min(Eo, Math.max(To, e));
function gs({ share: e, across: t, label: n }) {
	return /* @__PURE__ */ Z("div", {
		class: `rig-divider${t ? " is-across" : ""}`,
		role: "separator",
		tabIndex: 0,
		"aria-orientation": t ? "vertical" : "horizontal",
		"aria-label": n,
		"aria-valuemin": To * 100,
		"aria-valuemax": Eo * 100,
		"aria-valuenow": Math.round(e.value * 100),
		onPointerDown: (n) => {
			if (n.button !== 0) return;
			let r = n.currentTarget, i = r.parentElement?.getBoundingClientRect(), a = r.ownerDocument.defaultView;
			if (!i || !a) return;
			n.preventDefault();
			let o = (n) => {
				e.value = hs(t ? (n.clientX - i.left) / i.width : (n.clientY - i.top) / i.height);
			}, s = () => {
				a.removeEventListener("pointermove", o), a.removeEventListener("pointerup", s), a.removeEventListener("pointercancel", s);
			};
			a.addEventListener("pointermove", o), a.addEventListener("pointerup", s), a.addEventListener("pointercancel", s);
		},
		onKeyDown: (n) => {
			let r = t ? "ArrowLeft" : "ArrowUp", i = t ? "ArrowRight" : "ArrowDown";
			if (n.key === r) e.value = hs(e.value - .04);
			else if (n.key === i) e.value = hs(e.value + .04);
			else if (n.key === "Home") e.value = To;
			else if (n.key === "End") e.value = Eo;
			else return;
			n.preventDefault();
		}
	});
}
var _s = (e) => `minmax(0, ${e}fr) 9px minmax(0, ${1 - e}fr)`;
function vs(e) {
	let { layout: t } = e, n = e;
	n.store.state.value;
	let r = Oo(t), i = t.slots.value, a = t.narrow.value ? "single" : t.id.value, o = (e) => {
		let a = ps.get(i[e] ?? "") ?? ms()[0];
		return a ? /* @__PURE__ */ Z("div", {
			class: `rig-pane${a.canvas ? " is-canvas" : ""}`,
			"data-view": a.id,
			children: [/* @__PURE__ */ Z("div", {
				class: "rig-pane-head",
				children: /* @__PURE__ */ Z("select", {
					"aria-label": r > 1 ? `Pane ${e + 1} shows` : "This pane shows",
					value: a.id,
					onChange: (n) => {
						t.show(e, n.currentTarget.value);
					},
					children: ms().map((e) => /* @__PURE__ */ Z("option", {
						value: e.id,
						children: e.title
					}, e.id))
				})
			}), a.canvas ? /* @__PURE__ */ Z("div", {
				class: "rig-pane-body",
				children: a.draw(n)
			}) : /* @__PURE__ */ Z("div", {
				class: "rig-pane-body",
				role: "group",
				"aria-label": `${a.title} pane`,
				tabIndex: 0,
				children: a.draw(n)
			})]
		}) : /* @__PURE__ */ Z("div", { class: "rig-pane" });
	};
	if (a === "single") return /* @__PURE__ */ Z("div", {
		class: "rig-panes",
		children: o(0)
	});
	if (a === "columns" || a === "rows") {
		let e = a === "columns";
		return /* @__PURE__ */ Z("div", {
			class: "rig-panes",
			style: e ? { gridTemplateColumns: _s(t.main.value) } : { gridTemplateRows: _s(t.main.value) },
			children: [
				o(0),
				/* @__PURE__ */ Z(gs, {
					share: t.main,
					across: e,
					label: "Resize the two panes"
				}),
				o(1)
			]
		});
	}
	return /* @__PURE__ */ Z("div", {
		class: "rig-panes",
		style: { gridTemplateColumns: _s(t.main.value) },
		children: [
			o(0),
			/* @__PURE__ */ Z(gs, {
				share: t.main,
				across: !0,
				label: "Resize the left pane"
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-panes",
				style: { gridTemplateRows: _s(t.side.value) },
				children: [
					o(1),
					/* @__PURE__ */ Z(gs, {
						share: t.side,
						across: !1,
						label: "Resize the two right panes"
					}),
					o(2)
				]
			})
		]
	});
}
// ../faces/src/app.tsx
var ys = 760, bs = {
	single: "M3 4h18v16H3z",
	columns: "M3 4h18v16H3zM12 4v16",
	rows: "M3 4h18v16H3zM3 12h18",
	trio: "M3 4h18v16H3zM13 4v16M13 12h8"
};
function xs({ rig: e, store: t, clock: n, mode: r, dev: i = !0, leave: a }) {
	let o = G(null), s = G(null), c = G(null);
	W(() => {
		let e = c.current, t = o.current;
		if (!e || !t || typeof ResizeObserver > "u") return;
		let n = new ResizeObserver(() => {
			t.style.setProperty("--rig-under", `${Math.round(e.getBoundingClientRect().height)}px`);
		});
		return n.observe(e), () => {
			n.disconnect();
		};
	}, []);
	let l = ea(() => Xa(e, t), [e, t]), u = ea(() => {
		let t = Do(r), n = e.scenario.story?.office;
		return n && So.has(n) && (t.office.value = n), t;
	}, [r, e]);
	W(() => e.on("goal", (t) => {
		let n = e.scenario.goals.find((e) => e.id === t.id);
		n && l.say(`Done: ${n.text}`);
	}), [e, l]);
	let d = ea(() => Qa(l, () => o.current?.getRootNode() ?? null, () => s.current), [l]);
	W(() => {
		let e = o.current;
		if (!e || typeof ResizeObserver > "u") return;
		let t = new ResizeObserver((e) => {
			let t = e[0]?.contentRect.width ?? 0;
			t > 0 && (u.narrow.value = t < ys);
		});
		return t.observe(e), () => {
			t.disconnect();
		};
	}, [u]), t.state.value;
	let f = l.message.value, p = u.narrow.value, m = ko(u), h = u.trayMin.value, g = u.tray.value !== "bottom" && !h, _ = Y(!1);
	return W(() => {
		let e = o.current?.ownerDocument;
		if (!e) return;
		let t = () => {
			_.value = e.fullscreenElement != null && (e.fullscreenElement === o.current || e.fullscreenElement.contains(o.current ?? null));
		};
		return e.addEventListener("fullscreenchange", t), () => {
			e.removeEventListener("fullscreenchange", t);
		};
	}, [_]), /* @__PURE__ */ Z("section", {
		class: `rig${m ? " is-immersive" : ""}`,
		"data-dock": h ? "min" : u.tray.value,
		"aria-label": "Rig",
		ref: o,
		onKeyDown: (e) => {
			let t = l.held.value;
			if (e.key !== "Escape" || !t) return;
			l.cancel();
			let n = `${t.part}:${t.plug}`;
			d.focus(l.scene.value.ends.some((e) => e.key === n) ? X.end(n) : X.part(t.part));
		},
		children: [
			/* @__PURE__ */ Z("header", {
				class: "rig-bar",
				children: [
					a && /* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-leave",
						onClick: a.go,
						children: [/* @__PURE__ */ Z("svg", {
							viewBox: "0 0 24 24",
							"aria-hidden": "true",
							focusable: "false",
							children: /* @__PURE__ */ Z("path", { d: "M14 6l-6 6 6 6" })
						}), a.label]
					}),
					/* @__PURE__ */ Z("h1", { children: e.scenario.title }),
					/* @__PURE__ */ Z("p", {
						class: `rig-say${f?.tone === "refused" ? " is-refused" : ""}`,
						role: "status",
						children: f?.text ?? ((e.scenario.goals?.length ?? 0) > 0 ? "Read the job, then find out what is wrong." : "Take a part from the tray to begin.")
					}),
					!p && /* @__PURE__ */ Z("div", {
						class: "rig-layouts",
						role: "group",
						"aria-label": "Split the workspace",
						children: wo.map((e) => /* @__PURE__ */ Z("button", {
							type: "button",
							class: "rig-tool",
							"aria-label": e.label,
							title: e.label,
							"aria-pressed": u.id.value === e.id,
							onClick: () => u.id.value = e.id,
							children: /* @__PURE__ */ Z("svg", {
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								focusable: "false",
								children: /* @__PURE__ */ Z("path", { d: bs[e.id] })
							})
						}, e.id))
					}),
					/* @__PURE__ */ Z("button", {
						type: "button",
						class: "rig-tool",
						"aria-label": "Whole screen",
						title: "Whole screen",
						"aria-pressed": _.value,
						onClick: () => {
							let e = o.current, t = e?.ownerDocument;
							e && t && (t.fullscreenElement ? t.exitFullscreen?.() : e.requestFullscreen?.())?.catch(() => l.say("This browser would not go to the whole screen.", "refused"));
						},
						children: /* @__PURE__ */ Z("svg", {
							viewBox: "0 0 24 24",
							"aria-hidden": "true",
							focusable: "false",
							children: /* @__PURE__ */ Z("path", { d: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" })
						})
					}),
					i && /* @__PURE__ */ Z("details", {
						class: "rig-dev",
						children: [/* @__PURE__ */ Z("summary", { children: "Engine console" }), /* @__PURE__ */ Z("div", {
							class: "rig-dev-pop",
							children: /* @__PURE__ */ Z(mo, {
								rig: e,
								store: t,
								clock: n
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ Z(vs, {
				rig: e,
				ctl: l,
				gestures: d,
				store: t,
				layout: u
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-under",
				ref: c,
				children: [/* @__PURE__ */ Z(xo, {
					rig: e,
					ctl: l,
					store: t
				}), !g && /* @__PURE__ */ Z(fo, {
					rig: e,
					ctl: l,
					gestures: d,
					store: t,
					layout: u
				})]
			}),
			g && /* @__PURE__ */ Z(fo, {
				rig: e,
				ctl: l,
				gestures: d,
				store: t,
				layout: u
			}),
			/* @__PURE__ */ Z("div", {
				class: "rig-ghost",
				ref: s,
				hidden: !0,
				"aria-hidden": "true"
			})
		]
	});
}
// ../faces/src/store.ts
function Ss(e) {
	let t = J(e.state), n = J(null), r = J(!1), i = e.state.log, a = e.on("changed", () => {
		e.state.log !== i && (i = e.state.log, n.value = null), t.value = e.state;
	}), o = e.on("refused", (e) => {
		n.value = e.why;
	});
	return {
		state: t,
		hash: Ea(() => Zr.hash(t.value)),
		refusal: n,
		running: r,
		close() {
			a(), o();
		}
	};
}
// ../faces/src/styles.ts
var Cs = "\n:host {\n  --rig-ink: #1e1b4b;\n  --rig-soft: #4b4872;\n  --rig-paper: #f8fafc;\n  --rig-card: #ffffff;\n  --rig-line: #d9d6f5;\n  --rig-tint: #ede9fe;\n  --rig-violet: #7c3aed;\n  --rig-violet-deep: #5b21b6;\n  --rig-good: #166534;\n  --rig-bad: #b42318;\n  --rig-bad-tint: #fdecea;\n  --rig-deep: #0b1026;\n  --rig-surface: #171a42;\n  --rig-surface-2: #20245a;\n  --rig-cyan: #21d4fd;\n  --rig-muted-dark: #b9b6e6;\n  /* Glass: what floats over a bench is see-through. A host may set these to change how much. */\n  --rig-glass: linear-gradient(135deg, rgba(255, 255, 255, .76), rgba(255, 255, 255, .64));\n  --rig-glass-back: blur(10px) saturate(1.7) contrast(.55) brightness(1.15);\n  --rig-body: \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, sans-serif;\n  --rig-display: \"Oxanium Variable\", \"Oxanium\", \"Atkinson Hyperlegible\", system-ui, sans-serif;\n  --rig-mono: ui-monospace, \"SF Mono\", \"Cascadia Mono\", Menlo, Consolas, monospace;\n  display: block;\n  color: var(--rig-ink);\n  font: 16px/1.5 var(--rig-body);\n}\n*, *::before, *::after { box-sizing: border-box; }\n\n.rig {\n  position: relative; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto; gap: 8px;\n  height: var(--rig-height, 100dvh); min-height: 540px; overflow: hidden;\n  background: var(--rig-paper); padding: 10px; border-radius: 14px; container-type: inline-size;\n}\n.rig-note, .rig-error { margin: 0; padding: 20px; }\n.rig-error { color: var(--rig-bad); }\n\n.rig h1 { font: 600 1.125rem/1.2 var(--rig-display); margin: 0; }\n.rig h2 { font: 600 1rem/1.2 var(--rig-display); margin: 0 0 10px; }\n.rig h3 { font: 600 .8125rem/1.2 var(--rig-body); color: var(--rig-soft); margin: 12px 0 6px; }\n.rig h4 { font: 600 .875rem/1.2 var(--rig-body); margin: 14px 0 6px; }\n.rig p { margin: 0; }\n.rig ul, .rig ol { margin: 0; padding: 0; list-style: none; }\n.rig-quiet { color: var(--rig-soft); font-size: .875rem; }\n.rig-empty { color: var(--rig-soft); }\n.rig-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n\n/* ---- The tray down a side: it takes a column of its own */\n.rig[data-dock=\"left\"] { grid-template-columns: 172px minmax(0, 1fr); }\n.rig[data-dock=\"right\"] { grid-template-columns: minmax(0, 1fr) 172px; }\n.rig[data-dock=\"left\"] > .rig-shelf, .rig[data-dock=\"right\"] > .rig-shelf { grid-row: 1 / span 3; }\n.rig[data-dock=\"left\"] > .rig-shelf { grid-column: 1; }\n.rig[data-dock=\"right\"] > .rig-shelf { grid-column: 2; }\n.rig[data-dock=\"left\"] > :not(.rig-shelf):not(.rig-ghost) { grid-column: 2; }\n.rig[data-dock=\"right\"] > :not(.rig-shelf):not(.rig-ghost) { grid-column: 1; }\n.rig-under { display: grid; gap: 8px; min-width: 0; }\n.rig:fullscreen { height: 100dvh; border-radius: 0; }\n/* While the tray is being dragged: where it would land. */\n.rig[data-dock-hint]::after { content: \"\"; position: absolute; z-index: 30; pointer-events: none; border: 3px dashed var(--rig-violet); border-radius: 12px; background: rgba(124, 58, 237, .14); }\n.rig[data-dock-hint=\"left\"]::after { left: 8px; top: 8px; bottom: 8px; width: 172px; }\n.rig[data-dock-hint=\"right\"]::after { right: 8px; top: 8px; bottom: 8px; width: 172px; }\n.rig[data-dock-hint=\"bottom\"]::after { left: 8px; right: 8px; bottom: 8px; height: 170px; }\n\n/* ---- The office alone: it fills Rig, and the rest floats over it */\n.rig.is-immersive { display: block; padding: 0; }\n.rig.is-immersive > .rig-panes { position: absolute; inset: 0; }\n.rig.is-immersive .rig-pane { border: 0; border-radius: 0; grid-template-rows: minmax(0, 1fr); }\n.rig.is-immersive .rig-pane-head { display: none; }\n.rig.is-immersive > .rig-bar, .rig.is-immersive > .rig-under { position: absolute; z-index: 6; left: 10px; right: 10px; pointer-events: none; }\n.rig.is-immersive > .rig-bar { top: 10px; }\n.rig.is-immersive > .rig-under { bottom: 10px; }\n.rig.is-immersive > .rig-bar > *, .rig.is-immersive > .rig-under > * { pointer-events: auto; }\n.rig.is-immersive > .rig-bar h1 { background: var(--rig-glass); border: 1px solid var(--rig-line); border-radius: 9px; padding: 7px 12px; }\n.rig.is-immersive > .rig-bar .rig-say { background: rgba(237, 233, 254, .74); border: 1px solid var(--rig-line); }\n.rig.is-immersive > .rig-bar .rig-say.is-refused { background: rgba(253, 236, 234, .84); }\n.rig.is-immersive .rig-front { background: var(--rig-glass); }\n.rig.is-immersive > .rig-bar button.rig-tool:not([aria-pressed=\"true\"]), .rig.is-immersive .rig-dev > summary { background: var(--rig-glass); }\n.rig.is-immersive .rig-shelf { box-shadow: 0 16px 40px -18px rgba(0, 0, 0, .7); }\n.rig.is-immersive > .rig-shelf { position: absolute; z-index: 6; top: 62px; bottom: 10px; width: 172px; }\n.rig.is-immersive[data-dock=\"left\"] > .rig-shelf { left: 10px; }\n.rig.is-immersive[data-dock=\"right\"] > .rig-shelf { right: 10px; }\n.rig.is-immersive[data-dock=\"left\"] > .rig-under { left: 192px; }\n.rig.is-immersive[data-dock=\"right\"] > .rig-under { right: 192px; }\n.rig.is-immersive .rig-shelf.is-min { justify-self: start; }\n.rig.is-immersive .rig-room-tools, .rig.is-immersive .rig-floats { top: 62px; }\n.rig.is-immersive .rig-room-tools { right: 10px; }\n.rig.is-immersive .rig-floats { left: 10px; }\n.rig.is-immersive[data-dock=\"left\"] .rig-floats { left: 192px; }\n.rig.is-immersive[data-dock=\"right\"] .rig-room-tools { right: 192px; }\n.rig.is-immersive .rig-canvas-hint { display: none; }\n.rig.is-immersive .rig-room-screen { inset: 62px 8% calc(var(--rig-under, 62px) + 20px); }\n.rig.is-immersive .rig-closeup { inset: 62px 10px calc(var(--rig-under, 62px) + 20px); }\n.rig.is-immersive[data-dock=\"left\"] .rig-closeup { left: 192px; }\n.rig.is-immersive[data-dock=\"right\"] .rig-closeup { right: 192px; }\n\n/* ---- The bar across the top */\n.rig-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; min-width: 0; }\n.rig-bar h1 { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 4px; }\n.rig-layouts { display: flex; gap: 4px; }\n.rig button.rig-tool { width: 36px; min-height: 36px; padding: 0; display: grid; place-items: center; color: var(--rig-ink); background: var(--rig-card); border: 1px solid var(--rig-line); border-radius: 8px; box-shadow: none; }\n.rig button.rig-tool:hover { background: var(--rig-tint); }\n.rig button.rig-tool:active { transform: none; box-shadow: none; }\n.rig button.rig-tool[aria-pressed=\"true\"] { background: var(--rig-ink); border-color: var(--rig-ink); color: #fff; }\n.rig-tool svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }\n\n/* ---- Panes */\n.rig-panes { display: grid; min-width: 0; min-height: 0; height: 100%; }\n.rig-pane { display: grid; grid-template-rows: auto minmax(0, 1fr); min-width: 0; min-height: 0; background: var(--rig-card); border: 1px solid var(--rig-line); border-radius: 10px; overflow: hidden; }\n.rig-pane-head { display: flex; align-items: center; gap: 8px; padding: 3px 5px; border-bottom: 1px solid var(--rig-line); background: #f3f2fb; }\n.rig-pane-head select { font: 600 .875rem/1.2 var(--rig-body); color: var(--rig-ink); background: transparent; border: 1px solid transparent; border-radius: 6px; padding: 4px 6px; min-height: 30px; max-width: 100%; cursor: pointer; }\n.rig-pane-head select:hover { background: var(--rig-card); border-color: var(--rig-line); }\n.rig-pane-head select:focus-visible { outline: 3px solid var(--rig-ink); outline-offset: 1px; }\n.rig-pane-body { min-width: 0; min-height: 0; overflow: auto; padding: 12px; container-type: size; }\n.rig-pane.is-canvas .rig-pane-body { padding: 0; overflow: hidden; }\n.rig-pane-body:focus-visible { outline: 3px solid var(--rig-ink); outline-offset: -3px; }\n.rig-pane-body > section { min-width: 0; }\n.rig-pane-body > section > h2 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n.rig-panel { min-width: 0; }\n.rig-inspector { display: grid; gap: 4px 28px; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); align-items: start; }\n.rig-inspector > h2, .rig-inspector > .rig-manual { grid-column: 1 / -1; margin: 0; }\n\n.rig-divider { position: relative; cursor: row-resize; touch-action: none; border-radius: 4px; }\n.rig-divider.is-across { cursor: col-resize; }\n.rig-divider::after { content: \"\"; position: absolute; inset: 3px 0; background: var(--rig-line); border-radius: 2px; }\n.rig-divider.is-across::after { inset: 0 3px; }\n.rig-divider:hover::after, .rig-divider:focus-visible::after { background: var(--rig-violet); }\n.rig-divider:focus-visible { outline: 3px solid var(--rig-ink); outline-offset: -1px; }\n\n/* ---- Buttons */\n.rig button {\n  font: 600 .9375rem/1.2 var(--rig-body);\n  color: #fff; background: var(--rig-violet); border: 0; border-radius: 9px;\n  padding: 10px 14px; min-height: 40px; cursor: pointer; flex: none;\n  box-shadow: 0 3px 0 var(--rig-violet-deep);\n}\n.rig button:hover { background: var(--rig-violet-deep); }\n.rig button:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--rig-violet-deep); }\n.rig button:focus-visible, .rig summary:focus-visible { outline: 3px solid var(--rig-ink); outline-offset: 2px; }\n.rig button.rig-plain { color: var(--rig-ink); background: var(--rig-tint); box-shadow: 0 3px 0 var(--rig-line); }\n.rig button.rig-plain:hover { background: var(--rig-line); }\n.rig button:disabled { opacity: .5; cursor: default; }\n.rig button.rig-linkish { color: var(--rig-violet-deep); background: none; box-shadow: none; padding: 4px 0; min-height: 32px; text-align: right; text-decoration: underline; }\n.rig button.rig-linkish:hover { background: none; color: var(--rig-ink); }\n\n/* ---- A close-up of one component: its flat drawing beside a list of what is in it */\n.rig-closeup { position: absolute; z-index: 7; inset: 52px 10px 12px; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; background: var(--rig-glass); border: 1px solid var(--rig-line); border-radius: 12px; box-shadow: 0 24px 60px -24px rgba(11, 16, 38, .7); overflow: hidden; }\n.rig-closeup-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 10px 8px 14px; border-bottom: 1px solid var(--rig-line); }\n.rig .rig-closeup-head h2 { margin: 0; font-size: 1.0625rem; }\n.rig .rig-closeup-head button { min-height: 34px; padding: 5px 14px; font-size: .875rem; }\n.rig-closeup-body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(200px, 300px); min-height: 0; }\n.rig-closeup-draw { min-width: 0; min-height: 0; background-color: #e9ebf8; background-image: radial-gradient(circle, #b4b7dc 1px, transparent 1.4px); background-size: 20px 20px; }\n.rig-closeup-list { min-height: 0; overflow: auto; padding: 12px 14px; border-left: 1px solid var(--rig-line); font-size: .9375rem; }\n.rig-closeup-body > .rig-closeup-list:only-child { grid-column: 1 / -1; border-left: 0; }\n.rig-closeup-list:focus-visible { outline: 3px solid var(--rig-ink); outline-offset: -3px; }\n.rig .rig-closeup-list h3 { margin: 0 0 6px; font-size: .8125rem; color: var(--rig-soft); }\n.rig .rig-closeup-list ul + h3 { margin-top: 16px; }\n.rig-closeup-list li { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: 10px; padding: 5px 0; border-bottom: 1px solid var(--rig-line); }\n.rig-closeup-list li span { font-family: var(--rig-mono); font-size: .8125rem; }\n.rig-closeup-list li.is-empty strong { font-weight: 400; color: var(--rig-soft); }\n@container (max-width: 620px) { .rig-closeup-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1.2fr) minmax(0, 1fr); } .rig-closeup-list { border-left: 0; border-top: 1px solid var(--rig-line); } }\n\n/* ---- The parts tray: a shelf of cards that lift out of their row */\n.rig-shelf { min-width: 0; background: var(--rig-deep); color: #fff; border-radius: 12px; padding: 8px 0 2px; }\n.rig-shelf-head { display: flex; align-items: center; gap: 4px 12px; padding: 0 12px 0 14px; min-width: 0; cursor: grab; touch-action: none; }\n.rig-shelf-head:active { cursor: grabbing; }\n.rig-shelf-tools { display: flex; gap: 2px; order: 3; margin-left: auto; }\n.rig button.rig-shelf-tool { width: 28px; min-height: 28px; padding: 0; display: grid; place-items: center; color: var(--rig-muted-dark); background: transparent; border-radius: 7px; box-shadow: none; }\n.rig button.rig-shelf-tool:hover { color: #fff; background: rgba(255, 255, 255, .12); }\n.rig button.rig-shelf-tool:active { transform: none; box-shadow: none; }\n.rig button.rig-shelf-tool[aria-pressed=\"true\"] { color: var(--rig-deep); background: #fff; }\n.rig-shelf-tool svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }\n.rig-shelf-count { font-size: .8125rem; color: var(--rig-muted-dark); white-space: nowrap; }\n.rig-shelf.is-min { padding: 5px 0; }\n.rig-shelf.is-side { display: grid; grid-template-rows: auto minmax(0, 1fr); min-height: 0; height: 100%; padding-bottom: 6px; }\n.rig-shelf.is-side .rig-shelf-head { flex-wrap: wrap; padding: 0 8px 0 12px; }\n.rig-shelf.is-side .rig-chips { order: 4; flex-basis: 100%; }\n.rig-shelf.is-side .rig-shelf-rail { min-height: 0; }\n.rig .rig-shelf.is-side ul.rig-shelf-track { flex-direction: column; height: 100%; overflow-x: hidden; overflow-y: auto; overscroll-behavior-y: contain; scroll-snap-type: none; padding: 8px 22px 12px; }\n.rig-shelf.is-side .rig-shelf-track > li { flex: none; }\n.rig-shelf.is-side .rig-shelf-track > li:first-child .rig-card, .rig-shelf.is-side .rig-shelf-track > li:last-child .rig-card { transform-origin: 50% 70%; }\n.rig .rig-shelf.is-side button.rig-card { touch-action: pan-y; }\n.rig .rig-shelf.is-side button.rig-shelf-arrow { display: none; }\n.rig .rig-shelf h2 { margin: 0; font-size: .9375rem; color: #fff; white-space: nowrap; }\n.rig-chips { display: flex; gap: 6px; min-width: 0; overflow-x: auto; scrollbar-width: none; padding: 4px; }\n.rig-chips::-webkit-scrollbar { display: none; }\n.rig button.rig-chip { min-height: 28px; padding: 4px 11px; border-radius: 999px; font-size: .8125rem; white-space: nowrap; color: var(--rig-muted-dark); background: transparent; border: 1px solid #3a3f7a; box-shadow: none; }\n.rig button.rig-chip:hover { color: #fff; border-color: #7d82c9; background: transparent; }\n.rig button.rig-chip:active { transform: none; box-shadow: none; }\n.rig button.rig-chip[aria-pressed=\"true\"] { background: #fff; color: var(--rig-deep); border-color: #fff; }\n.rig .rig-shelf button:focus-visible { outline-color: var(--rig-cyan); }\n.rig-shelf-empty { padding: 10px 14px 12px; color: var(--rig-muted-dark); }\n.rig-shelf-rail { position: relative; }\n.rig ul.rig-shelf-track { display: flex; gap: 12px; overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scrollbar-width: none; padding: 14px 14px 12px; scroll-padding-inline: 14px; }\n.rig-shelf-track::-webkit-scrollbar { display: none; }\n.rig-shelf-track > li { flex: 0 0 128px; scroll-snap-align: start; }\n.rig button.rig-card {\n  position: relative; z-index: 0; display: block; width: 100%; min-height: 0; padding: 0; text-align: left; color: #fff;\n  background: none; border-radius: 10px; box-shadow: none; cursor: grab; touch-action: pan-x;\n  perspective: 700px; transform-origin: 50% 70%; transition: transform .32s cubic-bezier(.2, .7, .2, 1);\n}\n.rig-shelf-track > li:first-child .rig-card { transform-origin: 0 70%; }\n.rig-shelf-track > li:last-child .rig-card { transform-origin: 100% 70%; }\n.rig button.rig-card:hover, .rig button.rig-card:focus-visible { z-index: 4; background: none; transform: translateY(-5px) scale(1.12); }\n.rig button.rig-card:active { transform: translateY(-2px) scale(1.06); box-shadow: none; }\n.rig button.rig-card:focus-visible { outline: none; }\n.rig-card-lift {\n  display: flex; flex-direction: column; border-radius: 10px; overflow: hidden;\n  background: linear-gradient(180deg, var(--rig-surface-2), var(--rig-surface));\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .07), 0 14px 26px -16px rgba(0, 0, 0, .8);\n  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform .2s ease-out, box-shadow .3s;\n}\n.rig-card:hover .rig-card-lift, .rig-card:focus-visible .rig-card-lift { box-shadow: 0 0 0 1px rgba(33, 212, 253, .45), 0 18px 36px -14px rgba(33, 212, 253, .4), 0 22px 40px -20px rgba(0, 0, 0, .9); }\n.rig-card:focus-visible .rig-card-lift { outline: 3px solid var(--rig-cyan); outline-offset: 2px; }\n.rig-card-shot { position: relative; display: block; height: 62px; padding: 8px; background: #e9ebfa; }\n.rig-card-shot svg { display: block; width: 100%; height: 100%; font-family: var(--rig-display); }\n.rig-card-shine { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .3s; background: radial-gradient(circle at var(--gx, 30%) var(--gy, 0%), rgba(255, 255, 255, .6), rgba(255, 255, 255, 0) 55%); }\n.rig-card:hover .rig-card-shine { opacity: 1; }\n.rig-card-name { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin: 7px 9px 9px; min-height: 2.5em; font: 600 .8125rem/1.25 var(--rig-body); }\n.rig button.rig-shelf-arrow { position: absolute; top: 14px; bottom: 12px; z-index: 6; width: 44px; min-height: 0; padding: 0; border-radius: 0; box-shadow: none; color: #fff; font: 400 2rem/1 var(--rig-body); opacity: 0; transition: opacity .2s; }\n.rig button.rig-shelf-arrow[hidden] { display: none; }\n.rig button.rig-shelf-arrow.is-back { left: 0; background: linear-gradient(90deg, rgba(11, 16, 38, .95), rgba(11, 16, 38, 0)); }\n.rig button.rig-shelf-arrow.is-on { right: 0; background: linear-gradient(270deg, rgba(11, 16, 38, .95), rgba(11, 16, 38, 0)); }\n.rig button.rig-shelf-arrow:active { transform: none; }\n.rig-shelf-rail:hover .rig-shelf-arrow { opacity: 1; }\n@media (hover: none) { .rig button.rig-shelf-arrow { display: none; } }\n\n/* ---- The status line: the bench's last word */\n.rig-say { flex: 1 1 320px; min-width: 0; min-height: 2.4em; padding: 6px 12px; border-radius: 9px; background: var(--rig-tint); font-weight: 600; font-size: .9375rem; }\n.rig-say:empty { background: none; }\n.rig-say.is-refused { background: var(--rig-bad-tint); color: var(--rig-bad); }\n\n/* ---- The bench */\n.rig-canvas { position: relative; width: 100%; height: 100%; min-height: 200px; overflow: hidden; background-color: #e9ebf8; background-image: radial-gradient(circle, #b4b7dc 1px, transparent 1.4px); }\n.rig-scene { display: block; width: 100%; height: 100%; user-select: none; -webkit-user-select: none; touch-action: none; font-family: var(--rig-display); }\n.rig-mat { fill: rgba(255, 255, 255, .6); stroke: var(--rig-line); stroke-width: 1; }\n.rig-zoom { position: absolute; top: 8px; right: 8px; display: flex; align-items: center; gap: 4px; padding: 4px; background: var(--rig-glass); border: 1px solid var(--rig-line); border-radius: 10px; }\n.rig .rig-zoom button { min-height: 32px; min-width: 32px; padding: 4px 9px; font-size: .875rem; box-shadow: none; }\n.rig .rig-zoom button:active { transform: none; }\n.rig .rig-zoom button[aria-pressed=\"true\"] { background: var(--rig-ink); color: #fff; }\n.rig-zoom output { min-width: 3.4em; text-align: center; font: 600 .8125rem/1 var(--rig-mono); }\n.rig-canvas-hint { position: absolute; left: 8px; bottom: 8px; padding: 3px 8px; border-radius: 7px; background: var(--rig-glass); font-size: .75rem; color: var(--rig-soft); pointer-events: none; }\n@container (max-width: 430px) { .rig-canvas-hint { display: none; } }\n.rig-part-el, .rig-port, .rig-end { outline: none; }\n.rig-part-el { cursor: grab; }\n.rig-part-hit { fill: transparent; }\n.rig-part-el.is-held { opacity: .5; }\n.rig-outline { fill: none; stroke: transparent; stroke-width: 2.5; pointer-events: none; }\n.rig-part-el.is-selected > .rig-outline { stroke: var(--rig-violet); }\n.rig-part-el:focus-visible > .rig-outline { stroke: var(--rig-ink); stroke-width: 4; }\n\n.rig-port { cursor: pointer; }\n.rig-port-hit { fill: transparent; }\n.rig-port-shape { fill: #141a33; stroke: #6d73a8; stroke-width: 1; }\n.rig-port.is-area .rig-port-shape { fill: rgba(124, 58, 237, .07); stroke: #8f8bc4; stroke-width: 1.5; stroke-dasharray: 6 4; }\n.rig-port-name { font-size: 11px; font-weight: 600; fill: var(--rig-soft); pointer-events: none; }\n.rig-port-silk { font-size: 5.5px; font-weight: 600; fill: #c5c9e6; pointer-events: none; letter-spacing: .02em; }\n.rig-port.is-area .rig-port-silk { fill: var(--rig-soft); font-size: 7px; }\n.rig-scene.is-holding .rig-port.is-dim { opacity: .4; }\n.rig-port.is-fit .rig-port-shape { fill: rgba(124, 58, 237, .35); stroke: var(--rig-violet); stroke-width: 3; stroke-dasharray: none; animation: rig-fit 1.1s ease-in-out infinite alternate; }\n.rig-port:focus-visible .rig-port-shape { stroke: var(--rig-ink); stroke-width: 4.5; stroke-dasharray: none; }\n.rig-socket { fill: #141a33; }\n@keyframes rig-fit { from { fill: rgba(124, 58, 237, .2); } to { fill: rgba(124, 58, 237, .5); } }\n\n.rig-wire { fill: none; stroke: #1b1f38; stroke-width: 4; stroke-linecap: round; pointer-events: none; }\n.rig-end { cursor: grab; }\n.rig-end-hit { fill: transparent; }\n.rig-end-shape { fill: #f6b93b; stroke: var(--rig-ink); stroke-width: 1.4; }\n.rig-end.is-in .rig-end-shape { fill: #e7e9f3; }\n.rig-end.is-held .rig-end-shape { fill: var(--rig-violet); }\n.rig-end:focus-visible .rig-end-shape { stroke-width: 4; }\n\n.rig-ghost { position: absolute; top: 0; left: 0; z-index: 5; pointer-events: none; background: var(--rig-ink); color: #fff; padding: 6px 10px; border-radius: 8px; font-size: .875rem; font-weight: 600; white-space: nowrap; }\n\n/* ---- The office, in 3D */\n.rig-room { position: relative; width: 100%; height: 100%; min-height: 220px; overflow: hidden; background: #e9e4da; }\n.rig-room.is-flat { display: grid; grid-template-rows: auto minmax(0, 1fr); background: var(--rig-card); }\n.rig-room-canvas { display: block; width: 100%; height: 100%; touch-action: none; cursor: grab; outline-offset: -3px; }\n.rig-room-canvas:active { cursor: grabbing; }\n.rig-room-canvas:focus-visible { outline: 3px solid var(--rig-ink); }\n.rig-room-note { margin: 0; padding: 8px 12px; font-size: .875rem; color: var(--rig-soft); background: var(--rig-tint); }\n.rig-room > .rig-room-note:not(:first-child) { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); border-radius: 9px; }\n.rig-room-tools { position: absolute; top: 8px; right: 8px; display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 6px; max-width: calc(100% - 16px); }\n.rig-room-tools > * { background: var(--rig-glass); border: 1px solid var(--rig-line); border-radius: 10px; }\n.rig-room-office { display: flex; align-items: center; gap: 6px; padding: 3px 4px 3px 10px; font-size: .8125rem; color: var(--rig-soft); }\n.rig-room-office select { font: 600 .875rem/1.2 var(--rig-body); color: var(--rig-ink); background: transparent; border: 0; border-radius: 6px; min-height: 30px; padding: 2px 4px; cursor: pointer; }\n.rig-room-office select:focus-visible { outline: 3px solid var(--rig-ink); }\n.rig-room-looks { display: flex; gap: 2px; padding: 3px; }\n.rig .rig-room-tools button { min-height: 30px; padding: 4px 10px; font-size: .8125rem; box-shadow: none; }\n.rig .rig-room-tools button:active { transform: none; }\n.rig .rig-room-looks button { background: transparent; }\n.rig .rig-room-looks button:hover { background: var(--rig-tint); }\n.rig .rig-room-tools > button { min-height: 38px; padding: 6px 14px; }\n.rig .rig-room-tools > button[aria-pressed=\"true\"] { background: var(--rig-ink); border-color: var(--rig-ink); color: #fff; }\n.rig-floats { position: absolute; top: 8px; left: 8px; display: grid; gap: 6px; justify-items: start; max-width: min(360px, calc(100% - 16px)); max-height: calc(100% - 56px); pointer-events: none; }\n.rig-float { pointer-events: auto; max-width: 100%; background: var(--rig-glass); border: 1px solid var(--rig-line); border-radius: 10px; box-shadow: 0 10px 26px -18px rgba(30, 27, 75, .6); overflow: hidden; }\n.rig-float > summary { list-style: none; padding: 7px 12px; font: 600 .875rem/1.2 var(--rig-body); cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.rig-float > summary::-webkit-details-marker { display: none; }\n.rig-float > summary::after { content: \"+\"; margin-left: 10px; color: var(--rig-soft); }\n.rig-float[open] > summary::after { content: \"−\"; }\n.rig-float[open] > summary { border-bottom: 1px solid var(--rig-line); }\n.rig-float-body { width: min(340px, 100%); max-height: min(46cqh, 420px); overflow: auto; padding: 10px 12px; font-size: .9375rem; }\n.rig-float-body > section > h2 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n.rig-float-body .rig-inspector { grid-template-columns: 1fr; }\n.rig-room-screen { position: absolute; inset: 14px 5% 14px; display: grid; grid-template-rows: minmax(0, 1fr) auto; justify-items: center; gap: 10px; container-type: size; }\n.rig-room-screen > section { width: 100%; min-height: 0; display: grid; align-items: center; }\n.rig-room-screen > section > h2 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n.rig-room-screen .rig-monitor .rig-screen { width: min(100%, calc((100cqh - 64px) * 1.6)); box-shadow: 0 30px 60px -30px rgba(0, 0, 0, .7); }\n.rig-room.is-focused .rig-floats, .rig-room.is-focused .rig-canvas-hint, .rig-room.is-focused .rig-room-tools { display: none; }\n.rig-room-tip { position: absolute; left: 0; top: 0; z-index: 5; padding: 3px 8px; border-radius: 7px; background: var(--rig-ink); color: #fff; font: 600 .75rem/1.3 var(--rig-body); white-space: nowrap; pointer-events: none; }\n\n/* ---- Live hardware */\n.rig-led { fill: #3a3f66; stroke: #141a33; stroke-width: .8; }\n.rig-led.is-lit { fill: #ffb020; stroke: #ffe1a3; stroke-width: 1.6; }\n.rig-part-el.is-showing .rig-glass { fill: #4a3fc4; }\n.rig-spin { transform-box: fill-box; transform-origin: center; }\n.rig-part-el.is-spinning .rig-spin { animation: rig-turn .7s linear infinite; }\n@keyframes rig-turn { to { transform: rotate(360deg); } }\n\n/* ---- The monitor and the front panel */\n.rig-monitor .rig-screen { width: min(100%, calc(100cqh * 1.6)); margin-inline: auto; }\n.rig-front { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; background: var(--rig-card); border: 1px solid var(--rig-line); border-radius: 10px; padding: 7px 12px; }\n.rig .rig-front h2 { margin: 0; font: 600 .8125rem/1.2 var(--rig-body); color: var(--rig-soft); }\n.rig .rig-front .rig-row { gap: 8px; margin: 0; }\n.rig .rig-front button { min-height: 36px; padding: 7px 12px; font-size: .875rem; }\n.rig-front > [role=\"status\"] { margin-left: auto; }\n@container (max-width: 760px) {\n  .rig-bar > .rig-say { order: 5; flex-basis: 100%; }\n  .rig-bar h1 { margin-right: auto; }\n  .rig-front { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }\n  .rig-front::-webkit-scrollbar { display: none; }\n  .rig .rig-front h2 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n  .rig .rig-front .rig-row, .rig .rig-front .rig-signals { flex-wrap: nowrap; white-space: nowrap; }\n  .rig-front > * { flex: none; }\n}\n.rig-screen { aspect-ratio: 16 / 10; background: #0d1024; color: #8f95b8; border-radius: 8px; border: 6px solid #2a2d4a; padding: 14px 16px; overflow: auto; font: .875rem/1.5 var(--rig-mono); display: grid; }\n.rig-screen.is-lit { color: #e6e8f5; }\n.rig-screen-note { place-self: center; text-align: center; max-width: 32ch; }\n.rig-post { align-self: start; }\n.rig-os { place-self: center; text-align: center; font-family: var(--rig-body); }\n.rig-os-name { font: 600 1.75rem/1.2 var(--rig-display); color: #fff; }\n.rig-screen:has(.rig-desktop) { background: #2b2470; }\n.rig-setup { align-self: start; display: grid; gap: 6px; }\n.rig-setup-title { font-weight: 700; color: #fff; border-bottom: 1px solid #5b6199; padding-bottom: 4px; }\n.rig-setup-head { margin-top: 6px; color: #b9bfe6; }\n.rig-setup-warn { color: #ffcf70; }\n.rig-setup ol { display: grid; gap: 4px; }\n.rig-setup li { display: flex; align-items: center; justify-content: space-between; gap: 10px; }\n.rig-setup-row { display: flex; flex-wrap: wrap; gap: 8px; }\n.rig-setup-exit { margin-top: 8px; }\n.rig .rig-setup button { font: 600 .8125rem/1.2 var(--rig-mono); color: #e6e8f5; background: #23284d; box-shadow: none; border: 1px solid #5b6199; border-radius: 4px; min-height: 32px; padding: 6px 10px; }\n.rig .rig-setup button:hover { background: #343a6b; }\n.rig .rig-setup button[aria-pressed=\"true\"] { background: #e6e8f5; color: #0d1024; }\n.rig .rig-setup button:focus-visible { outline: 3px solid #ffcf70; outline-offset: 1px; }\n.rig-signals { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 6px; margin: 0; font-size: .875rem; }\n.rig-signals dt { color: var(--rig-soft); }\n.rig-signals dd + dt { margin-left: 12px; }\n.rig-signals dd { margin: 0; font-weight: 600; }\n.rig-beeping::before { content: \"\"; display: inline-block; width: .6em; height: .6em; border-radius: 50%; background: var(--rig-bad); margin-right: .5em; animation: rig-pulse .8s ease-in-out infinite alternate; }\n@keyframes rig-pulse { from { opacity: .25; } to { opacity: 1; } }\n\n/* ---- The job: the complaint, the goals, the hints and the score */\n.rig .rig-bar button.rig-leave { display: flex; align-items: center; gap: 4px; min-height: 36px; padding: 6px 12px 6px 6px; font-size: .875rem; }\n.rig-leave svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }\n\n/* ---- Glass: everything white that floats over a bench lets the bench show through.\n   The backdrop is blurred and pulled toward a light grey first, so dark rooms and the black\n   monitor cannot take the contrast out of the words. Text colours are a shade darker on glass. */\n.rig.is-immersive > .rig-bar h1, .rig.is-immersive > .rig-bar .rig-say, .rig.is-immersive .rig-front,\n.rig.is-immersive > .rig-bar button.rig-tool:not([aria-pressed=\"true\"]), .rig.is-immersive .rig-dev > summary,\n.rig-zoom, .rig-canvas-hint, .rig-room-tools > *, .rig-float, .rig-closeup,\n.rig-wizzy.is-float .rig-wizzy-box, .rig .rig-wizzy.is-float button.rig-wizzy-ask {\n  -webkit-backdrop-filter: var(--rig-glass-back); backdrop-filter: var(--rig-glass-back);\n  --rig-soft: #423f68; --rig-good: #14532d; --rig-bad: #912018;\n}\n@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {\n  :host { --rig-glass: rgba(255, 255, 255, .95); }\n}\n@media (prefers-reduced-transparency: reduce) {\n  :host { --rig-glass: #fff; --rig-glass-back: none; }\n}\n\n/* ---- Wizzy, the guide */\n.rig-wizzy { display: flex; align-items: flex-end; gap: 12px; margin-bottom: 12px; }\n.rig-wizzy.is-float { position: absolute; z-index: 5; right: 8px; bottom: 8px; width: min(380px, calc(100% - 16px)); margin: 0; pointer-events: none; }\n.rig-wizzy.is-float.is-off { width: auto; }\n.rig-wizzy.is-float > * { pointer-events: auto; }\n.rig-wizzy-box { position: relative; flex: 1; min-width: 0; padding: 10px 12px; background: #fff; border: 1px solid var(--rig-line); border-radius: 12px; font-size: .875rem; line-height: 1.45; }\n.rig-wizzy.is-float .rig-wizzy-box { background: var(--rig-glass); box-shadow: 0 14px 30px -18px rgba(30, 27, 75, .7); }\n.rig-wizzy.is-float .rig-wizzy-box::after { background: rgba(255, 255, 255, .7); clip-path: polygon(0 0, 100% 0, 100% 100%); }\n.rig .rig-wizzy.is-float button.rig-wizzy-ask { background: var(--rig-glass); }\n.rig-wizzy.is-strip { margin: 0; padding: 8px 12px 8px 14px; border-top: 1px solid var(--rig-line); align-items: center; }\n.rig-wizzy.is-strip .rig-wizzy-box { padding: 0; background: transparent; border: 0; }\n.rig-wizzy.is-strip .rig-wizzy-box::after { display: none; }\n.rig-wizzy.is-strip .rig-wizzy-tip { margin-top: 3px; padding-top: 0; border-top: 0; }\n.rig-wizzy.is-strip .rig-wizzy-where { margin-top: 3px; }\n.rig-wizzy.is-strip .rig-wizzy-art { width: 60px; height: 72px; }\n.rig-wizzy-box::after { content: \"\"; position: absolute; right: -7px; bottom: 26px; width: 12px; height: 12px; background: #fff; border-top: 1px solid var(--rig-line); border-right: 1px solid var(--rig-line); transform: rotate(45deg); }\n.rig-wizzy-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 4px; }\n.rig-wizzy-name { font: 600 1rem/1.25 var(--rig-display); }\n.rig-wizzy-tip { margin-top: 6px; padding-top: 6px; border-top: 1px dashed var(--rig-line); }\n.rig-wizzy-where { margin-top: 6px; font-size: .8125rem; color: var(--rig-soft); }\n.rig-wizzy-art { flex: none; width: 70px; height: 84px; }\n.rig .rig-wizzy button.rig-wizzy-hide { min-height: 28px; width: 28px; padding: 0; font-size: 1.125rem; line-height: 1; color: var(--rig-soft); background: transparent; box-shadow: none; border-radius: 7px; }\n.rig .rig-wizzy button.rig-wizzy-hide:hover { background: var(--rig-tint); color: var(--rig-ink); }\n.rig .rig-wizzy button.rig-wizzy-hide:active { transform: none; }\n.rig .rig-wizzy button.rig-wizzy-ask { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 4px 14px 4px 8px; color: var(--rig-ink); background: #fff; border: 1px solid var(--rig-line); border-radius: 999px; box-shadow: none; font-size: .875rem; }\n.rig .rig-wizzy button.rig-wizzy-ask:hover { background: var(--rig-tint); }\n.rig .rig-wizzy button.rig-wizzy-ask:active { transform: none; }\n.rig.is-immersive .rig-wizzy.is-float { right: 10px; bottom: calc(var(--rig-under, 62px) + 18px); }\n.rig.is-immersive[data-dock=\"right\"] .rig-wizzy.is-float { right: 192px; }\n.rig-room.is-focused .rig-wizzy { display: none; }\n@container (max-width: 430px) {\n  .rig-wizzy-art { width: 50px; height: 60px; }\n  .rig-wizzy-tip { display: none; }\n}\n\n.rig-job-title { font: 600 1.0625rem/1.25 var(--rig-display); margin-bottom: 8px; }\n.rig-job-story { margin: 0 0 12px; padding: 8px 12px; border-left: 3px solid var(--rig-violet); background: var(--rig-tint); border-radius: 0 8px 8px 0; }\n.rig-job-story blockquote { margin: 0; font-size: .9375rem; }\n.rig-job-story figcaption { margin-top: 4px; font-size: .8125rem; color: var(--rig-soft); }\n.rig .rig-job h3 { margin: 12px 0 6px; font-size: .8125rem; color: var(--rig-soft); }\n.rig-goals li { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; gap: 8px; align-items: start; padding: 5px 0; font-size: .9375rem; }\n.rig-goal-mark { width: 20px; height: 20px; border: 2px solid #8480b4; background: rgba(255, 255, 255, .6); border-radius: 6px; display: grid; place-items: center; font-size: .8125rem; font-weight: 700; color: #fff; }\n.rig-goals li.is-met .rig-goal-mark { background: var(--rig-good); border-color: var(--rig-good); }\n.rig-goal-points { font-size: .8125rem; color: var(--rig-soft); white-space: nowrap; }\n.rig-hints { display: grid; gap: 6px; }\n.rig .rig-hints button { min-height: 34px; padding: 5px 12px; font-size: .875rem; }\n.rig-hint { padding: 7px 10px; background: #fff8e6; border: 1px solid #f1d899; border-radius: 8px; font-size: .9375rem; }\n.rig-score { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; }\n.rig-score .rig-quiet { flex-basis: 100%; }\n.rig-score strong { font-size: 1.25rem; }\n.rig-job-done { font-weight: 700; color: var(--rig-good); }\n\n/* ---- Inspector */\n.rig h3.rig-inspect-name { font: 600 1.0625rem/1.25 var(--rig-display); color: var(--rig-ink); margin: 0 0 2px; }\n.rig-facts { margin-top: 10px; display: grid; gap: 2px; font-size: .9375rem; }\n.rig-links, .rig-ports-list { display: grid; gap: 6px; }\n.rig-links li, .rig-ports-list li { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 32px; }\n.rig-links b, .rig-ports-list b { font-weight: 600; display: block; }\n.rig-ports-list { font-size: .875rem; }\n.rig-manual { margin-top: 14px; border-top: 1px solid var(--rig-line); padding-top: 10px; }\n.rig-manual-open { max-width: 70ch; }\n.rig-manual-open + .rig-manual-open { margin-top: 20px; }\n.rig summary { cursor: pointer; font-weight: 600; border-radius: 6px; }\n.rig-manual p, .rig-manual-open p { margin-bottom: 8px; font-size: .9375rem; }\n.rig-manual table, .rig-manual-open table { border-collapse: collapse; width: 100%; font-size: .875rem; }\n.rig-manual th, .rig-manual td, .rig-manual-open th, .rig-manual-open td { text-align: left; vertical-align: top; padding: 5px 8px 5px 0; border-bottom: 1px solid var(--rig-line); }\n\n/* ---- Engine console */\n.rig-dev { position: relative; }\n.rig-dev > summary { list-style: none; font-size: .875rem; color: var(--rig-soft); padding: 7px 10px; border: 1px solid var(--rig-line); border-radius: 8px; background: var(--rig-card); white-space: nowrap; }\n.rig-dev > summary::-webkit-details-marker { display: none; }\n.rig-dev[open] > summary { background: var(--rig-ink); border-color: var(--rig-ink); color: #fff; }\n.rig-dev-pop { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; width: min(760px, calc(100cqw - 20px)); max-height: min(70vh, 600px); overflow: auto; background: var(--rig-card); border: 1px solid var(--rig-line); border-radius: 12px; padding: 14px; box-shadow: 0 18px 40px -16px rgba(30, 27, 75, .45); }\n.rig-console .rig-panel { border: 1px solid var(--rig-line); border-radius: 10px; padding: 12px; }\n.rig-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); margin-top: 8px; }\n.rig-wide { grid-column: 1 / -1; }\n.rig-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }\n.rig-row + .rig-row, .rig-hash + .rig-row, .rig-facts + .rig-row { margin-top: 12px; }\n.rig-time { font: 600 1.5rem/1 var(--rig-mono); font-variant-numeric: tabular-nums; }\n.rig-hash { font: .8125rem/1.5 var(--rig-mono); overflow-wrap: anywhere; background: var(--rig-tint); border-radius: 8px; padding: 8px 10px; }\n.rig-good { color: var(--rig-good); font-weight: 600; }\n.rig-bad { color: var(--rig-bad); font-weight: 600; }\n.rig-status { min-height: 1.5em; margin-top: 10px; }\n.rig-status:empty { min-height: 0; margin: 0; }\n.rig-log { font: .8125rem/1.7 var(--rig-mono); }\n.rig-log time { color: var(--rig-soft); margin-right: 10px; }\n\n@media (prefers-reduced-motion: reduce) {\n  .rig button:active { transform: none; }\n  .rig-port.is-fit .rig-port-shape { animation: none; }\n  .rig-part-el.is-spinning .rig-spin, .rig-beeping::before { animation: none; }\n  .rig button.rig-card, .rig-card-lift { transition: none; }\n  .rig button.rig-card:hover, .rig button.rig-card:focus-visible, .rig button.rig-card:active { transform: none; }\n  .rig-card-lift { transform: none; }\n}\n";
// ../faces/src/index.tsx
function ws(e, t, n = {}) {
	let r = Ss(t), i = e.ownerDocument.defaultView, a = n.frames ?? (i ? Vi(i) : null);
	if (!a) throw Error("Rig needs a page to draw in: this root is not attached to a window.");
	let o = Bi(t, a, (e) => {
		r.running.value = e;
	});
	return zi(/* @__PURE__ */ Z(xs, {
		rig: t,
		store: r,
		clock: o,
		mode: n.mode,
		dev: n.dev,
		leave: n.leave
	}), e), n.running !== !1 && o.run(), {
		clock: o,
		unmount() {
			o.stop(), r.close(), zi(null, e);
		}
	};
}
// src/index.ts
var Ts = 1e3, Es = [
	"refused",
	"phase",
	"led",
	"beep",
	"screen",
	"shutdown",
	"goal",
	"finding"
];
async function Ds(e, t) {
	if (typeof e != "string") return e;
	let n;
	try {
		n = await fetch(e);
	} catch {
		throw Error(`Rig could not reach the ${t} at ${e}.`);
	}
	if (!n.ok) throw Error(`Rig could not load the ${t} at ${e} (the server answered ${n.status}).`);
	try {
		return await n.json();
	} catch {
		throw Error(`The ${t} at ${e} is not JSON.`);
	}
}
function Os(e, t) {
	let n = e.shadowRoot ?? e.attachShadow({ mode: "open" });
	n.replaceChildren();
	let r = e.ownerDocument.createElement("style");
	r.textContent = Cs;
	let i = e.ownerDocument.createElement("div"), a = e.ownerDocument.createElement("p");
	a.className = "rig-note", a.setAttribute("role", "status"), a.textContent = "Loading Rig…", i.append(a), n.append(r, i);
	let o = null, s = null, c = !1, l = null, u = [], d = t.catalog ?? new URL(
		/* @vite-ignore */
		"./catalog.json",
		import.meta.url
	).href, f = Promise.all([Ds(d, "catalog"), Ds(t.scenario, "scenario")]).then(([e, n]) => {
		if (c) return;
		let r = Zr.create(t.save === void 0 ? {
			catalog: e,
			scenario: n
		} : {
			catalog: e,
			scenario: n,
			save: t.save
		});
		o = r;
		for (let e of Es) u.push(r.on(e, (e) => {
			t.onEvent?.(e), e.type === "goal" && t.onGoal?.(e.id, e.points);
		}));
		let a = r.state.log;
		u.push(r.on("changed", () => {
			t.onChange && r.state.log !== a && (a = r.state.log, l ??= setTimeout(() => {
				l = null, c || t.onChange?.(r.save());
			}, Ts));
		})), i.replaceChildren(), s = ws(i, r, {
			...t.mode === void 0 ? {} : { mode: t.mode },
			dev: t.dev === !0,
			...t.onClose ? { leave: {
				label: t.closeLabel ?? "Leave the bench",
				go: () => p.unmount()
			} } : {}
		});
	}).catch((t) => {
		if (!c) {
			let n = e.ownerDocument.createElement("p");
			n.className = "rig-error", n.setAttribute("role", "alert"), n.textContent = t instanceof Error ? t.message : "Rig could not start.", i.replaceChildren(n);
		}
		throw t;
	});
	f.catch(() => void 0);
	let p = {
		ready: f,
		unmount() {
			if (!c) {
				c = !0, l !== null && clearTimeout(l), l !== null && o && t.onChange && t.onChange(o.save()), l = null;
				for (let e of u.splice(0)) e();
				s?.unmount(), s = null, n.replaceChildren(), t.onClose?.();
			}
		},
		save() {
			if (!o) throw Error("Rig is still loading. Wait for `ready` before asking for a save.");
			return o.save();
		},
		report() {
			if (!o) throw Error("Rig is not ready yet. Wait for handle.ready.");
			return o.report;
		},
		dispatch(e) {
			return o ? o.dispatch(e) : {
				ok: !1,
				refused: {
					code: "rig.loading",
					why: "Rig is still loading."
				}
			};
		}
	};
	return p;
}
var ks = Kr, As = {
	mount: Os,
	version: ks
};
typeof window < "u" && (window.WYZRig = As);
export { Ts as CHANGE_THROTTLE_MS, As as WYZRig, Os as mount, ks as version };

