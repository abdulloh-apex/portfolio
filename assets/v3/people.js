// People: realistic bodies with real joints. Body shapes come from the CC0 MakeHuman base mesh; faces, hair, clothes
// and motion are made for this site. A pose is a flat list of numbers, so two poses can be mixed.
import * as T from '../motion/vendor/three.module.min.js';
import { GLTFLoader } from '../motion/vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../motion/vendor/libs/meshopt_decoder.module.js';
const PI = Math.PI, J = ['x', 'y', 'z', 'rx', 'ry', 'bend', 'twist', 'aL', 'aLz', 'eL', 'aR', 'aRz', 'eR', 'hL', 'kL', 'hR', 'kR', 'nod', 'look', 'grip'];
export const P = (o = {}) => J.map((k) => o[k] ?? 0), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), DOWN = V(0, -1, 0); let src = null;
export const people = () => (src ||= (async () => {
  const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); const g = await l.loadAsync(new URL('../people/people.glb', import.meta.url).href), M = {}, B = [], at = {}; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isBone) { B.push({ n: o.name, p: o.parent?.isBone ? o.parent.name : null, t: o.position.clone() }); at[o.name] = o.getWorldPosition(V()); } });
  g.scene.traverse((o) => { if (o.isSkinnedMesh) M[o.name] = { g: o.geometry, inv: o.skeleton.boneInverses, names: o.skeleton.bones.map((b) => b.name), bm: o.bindMatrix.clone() }; });
  const dir = (a, b) => at[b].clone().sub(at[a]).normalize(), S = {}, st = (a, b) => (S[a] = Q().setFromUnitVectors(dir(a, b), DOWN)); for (const s of 'LR') { st('arm' + s, 'fore' + s); st('fore' + s, 'hand' + s); st('hand' + s, 'fing' + s); st('thigh' + s, 'shin' + s); st('shin' + s, 'foot' + s); }
  return { M, B, at, S };
})()); let D = null; export const ready = people().then((d) => (D = d));
// woven cloth: a fine pattern that fades out with distance
const weave = (m, f) => { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 q=vRest*${f.toFixed(1)};float w=max(length(fwidth(q)),.0001),k=clamp(1.6-w*1.1,0.,1.);float c=sin(q.x+q.z)*sin(q.y);diffuseColor.rgb*=1.+c*.16*k;}`); }; m.customProgramCacheKey = () => 'w' + f; return m; };
const cache = {}, mat = (k, c) => (cache[k + c] ||= (() => { const b = { vertexColors: true, color: c }; if (k === 'skin') return new T.MeshStandardMaterial({ ...b, roughness: 0.56 }); if (k === 'eye') return new T.MeshStandardMaterial({ ...b, roughness: 0.06 }); if (k === 'hair') return new T.MeshStandardMaterial({ ...b, roughness: 0.5, envMapIntensity: 0.8, side: 2 }); if (k === 'flat') return new T.MeshStandardMaterial({ ...b, roughness: 0.75, side: 2 }); return weave(new T.MeshStandardMaterial({ ...b, roughness: 0.92, side: 2 }), { gi: 5200, knit: 7600, jean: 9800 }[k]); })());
const e = new T.Euler(), q1 = Q(), q2 = Q(), X = V(1, 0, 0), KN = { L: V(0.385, -0.446, -0.808), R: V(-0.385, -0.446, -0.808) };
export class Person {
  constructor(o = {}) {
    this.root = new T.Group(); const b = (this.b = {}), skel = new T.Group(); for (const x of D.B) { const n = (b[x.n] = new T.Bone()); n.position.copy(x.t); (x.p ? b[x.p] : skel).add(n); } this.root.add(skel); const s2 = o.alt ? '2' : '', white = 0xffffff, L = o.gi
      ? [['skin_gi' + s2, 'skin', white], ['eyes' + s2, 'eye', white], ['dark' + s2, 'flat', white], ['hair' + (o.alt ? 2 : 1), 'hair', o.alt ? 0xb8aea4 : 0x9a9aa4], ['gi_jacket', 'gi', o.top ?? 0xeef1f8], ['gi_pants', 'gi', o.top ?? 0xeef1f8], ['belt_a', 'gi', o.belt?.[0] ?? white], ['belt_b', 'gi', o.belt?.[1] ?? white]]
      : [['skin_casual', 'skin', white], ['eyes', 'eye', white], ['dark', 'flat', white], ['hair' + (o.alt ? 2 : 1), 'hair', o.alt ? 0xb8aea4 : 0x9a9aa4], ['hoodie', 'knit', o.top ?? 0x2b2f3a], ['cords', 'flat', o.cord ?? 0x14161c], ['jeans', 'jean', o.leg ?? 0x2b3a5e], ['shoes', 'flat', o.shoe ?? 0xe9eef8], ['soles', 'flat', 0xf4f6fb], ...(o.pack ? [['pack', 'knit', o.pack]] : [])];
    for (const [n, k, c] of L) { const m = D.M[n]; let g = m.g; if (o.far && /hair/.test(n)) { g = g.clone(); g.setDrawRange(0, Math.floor(g.index.count * 0.4 / 3) * 3); } if (o.far && /eyes|cords|dark/.test(n)) continue; const h = new T.SkinnedMesh(g, mat(k, c)); h.bind(new T.Skeleton(m.names.map((x) => b[x]), m.inv), m.bm); h.frustumCulled = false; h.castShadow = !/eyes|dark|cords/.test(n); h.receiveShadow = k !== 'hair'; this.root.add(h); }
    this.fore = { L: b.handL, R: b.handR }; this.hand = { L: b.fingL, R: b.fingR }; this.neck = b.neck; this.head = b.head; this.set(P());
  }
  set(p) {
    const [x, y, z, rx, ry, bend, tw, aL, aLz, eL, aR, aRz, eR, hL, kL, hR, kR, nod, look = 0, grip = 0] = p, b = this.b, S = D.S; this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); b.hips.quaternion.setFromAxisAngle(X, rx); for (const [n, k] of [['spine1', 0.3], ['spine2', 0.36], ['chest', 0.34]]) b[n].quaternion.setFromEuler(e.set(bend * k, tw * k, 0)); b.neck.quaternion.setFromEuler(e.set(nod * 0.45, look * 0.4, 0)); b.head.quaternion.setFromEuler(e.set(nod * 0.55, look * 0.6, 0));
    for (const s of 'LR') { const f = s === 'L' ? 1 : -1, a = s === 'L' ? aL : aR, az = s === 'L' ? aLz : aRz, el = s === 'L' ? eL : eR, h = s === 'L' ? hL : hR, k = s === 'L' ? kL : kR;
      const A = Q().setFromEuler(e.set(-a, 0, f * (az + 0.07))), lift = 1 - Math.cos(Math.min(PI, Math.abs(a) + Math.abs(az))), C = q1.setFromEuler(e.set(-Math.sin(a) * 0.1, 0, f * lift * 0.17)); b['clav' + s].quaternion.copy(C); const GA = A.clone().multiply(S['arm' + s]); b['arm' + s].quaternion.copy(C).invert().multiply(GA); const F = A.clone().multiply(q2.setFromAxisAngle(X, -Math.max(0.12, el))), GF = F.clone().multiply(S['fore' + s]); b['fore' + s].quaternion.copy(GA).invert().multiply(GF); const GH = F.multiply(q2.setFromEuler(e.set(-0.06, 0, -f * 0.04))).multiply(S['hand' + s]); b['hand' + s].quaternion.copy(GF).invert().multiply(GH);
      const c = 0.34 + Math.max(grip * 1.22, Math.min(1, el * 0.55)) * 1.05; b['fing' + s].quaternion.setFromAxisAngle(KN[s], f * c * 0.85); b['fing2' + s].quaternion.setFromAxisAngle(KN[s], f * c * 1.15);
      const T0 = Q().setFromEuler(e.set(-h, 0, f * 0.05)), GT = T0.clone().multiply(S['thigh' + s]); b['thigh' + s].quaternion.copy(GT); const N = T0.clone().multiply(q2.setFromAxisAngle(X, k)), GN = N.clone().multiply(S['shin' + s]); b['shin' + s].quaternion.copy(GT).invert().multiply(GN); b['foot' + s].quaternion.copy(GN).invert().multiply(N.multiply(q2.setFromEuler(e.set(-0.02, f * 0.1, 0)))); }
  }
  // put a hand on a point in the world (two-bone IK); k: how much
  reach(s, w, k = 1, out = 0.5) {
    if (k <= 0.001) return; const b = this.b, f = s === 'L' ? 1 : -1, S = D.S, c = b['clav' + s]; this.root.updateWorldMatrix(true, true); const C = c.getWorldQuaternion(Q()), Ci = C.clone().invert(), o = b['arm' + s].getWorldPosition(V()), sc = this.root.getWorldScale(V()).x, l1 = b['fore' + s].position.length() * sc, l2 = (b['hand' + s].position.length() + b['fing' + s].position.length() * 0.72) * sc;
    const t = w.clone().sub(o), d = Math.min(t.length(), (l1 + l2) * 0.985); t.normalize(); const pole = V(f * out, -1, -0.25).applyQuaternion(this.b.chest.getWorldQuaternion(q1)); pole.addScaledVector(t, -pole.dot(t)).normalize(); const ca = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), sa = Math.sqrt(1 - ca * ca), el = t.clone().multiplyScalar(ca * l1).addScaledVector(pole, sa * l1), d1 = el.clone().normalize(), d2 = t.clone().multiplyScalar(d).sub(el).normalize();
    const body = this.b.chest.getWorldQuaternion(Q()); // keep the twist of the body
    const tw = (g, dir) => { const l = dir.clone().applyQuaternion(body.clone().invert()), m = Q().setFromUnitVectors(DOWN, l); return body.clone().multiply(m); }; const W1 = tw(0, d1).multiply(S['arm' + s]), W2 = tw(0, d2).multiply(S['fore' + s]), W3 = tw(0, d2).multiply(S['hand' + s]);
    b['arm' + s].quaternion.slerp(Ci.multiply(W1), k); b['fore' + s].quaternion.slerp(W1.clone().invert().multiply(W2), k); b['hand' + s].quaternion.slerp(W2.clone().invert().multiply(W3), k); const g = 1.25 * k; b['fing' + s].quaternion.setFromAxisAngle(KN[s], f * (0.5 + g * 0.55)); b['fing2' + s].quaternion.setFromAxisAngle(KN[s], f * (0.6 + g * 0.8));
  }
  // a point on this person's body, in the world
  at(bone, x, y, z, o = V()) { return o.set(x, y, z).applyMatrix4(this.b[bone].matrixWorld); }
}
