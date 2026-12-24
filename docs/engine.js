"use strict";
const shards = (window.shards = {}),
  keysByLetter = (window.keysByLetter = {});
const loads = new Map();
function load(name) {
  if (!/^[a-z0-9-]+$/.test(name)) throw Error("Invalid index");
  if (!loads.has(name))
    loads.set(
      name,
      new Promise((resolve, reject) => {
        const el = document.createElement("script");
        el.src = "data/" + name + ".js";
        el.onload = resolve;
        el.onerror = () => {
          loads.delete(name);
          reject(
            Error(
              "Missing data file. Please extract the entire folder and try again.",
            ),
          );
        };
        document.head.append(el);
      }),
    );
  return loads.get(name);
}
const norm = (s) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const local = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s.'’\-]/gu, "");
const cleanKey = (s) => typeof s === "string" && /^[a-z0-9]{1,180}$/.test(s);
const state = (r) => atlas.areas[r[2]][0],
  region = (r) => atlas.states[state(r)],
  district = (r) => atlas.areas[r[2]][1];
const distinct = (rows) => new Set(rows.map(state)).size;
const km = (a, b) => {
  const d = Math.PI / 180;
  const h =
    Math.sin(((a[3] - b[3]) * d) / 2) ** 2 +
    Math.cos(a[3] * d) *
      Math.cos(b[3] * d) *
      Math.sin(((a[4] - b[4]) * d) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
};
async function group(k) {
  if (!cleanKey(k) || !atlas.parts.includes(k.slice(0, 2))) return [];
  const part = k.slice(0, 2);
  await load("d-" + part);
  return Object.hasOwn(shards[part], k) ? shards[part][k] : [];
}
const sound = (s) =>
  s
    .replaceAll("ph", "f")
    .replaceAll("sh", "s")
    .replaceAll("w", "v")
    .replaceAll("gh", "g")
    .replaceAll("dh", "d")
    .replaceAll("kh", "k")
    .replace(/[aeiou]+/g, "a")
    .replace(/(.)\1+/g, "$1")
    .replace(/a$/, "");
function edits(a, b) {
  let v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let last = v[0];
    v[0] = i;
    for (let j = 1; j <= b.length; j++) {
      let old = v[j];
      v[j] = Math.min(last + (a[i - 1] !== b[j - 1]), v[j] + 1, v[j - 1] + 1);
      last = old;
    }
  }
  return v[b.length];
}
async function related(k) {
  if (k.length < 3 || !atlas.parts.some((x) => x[0] === k[0])) return [];
  await load("i-" + k[0]);
  const target = sound(k),
    hits = [];
  for (const a of keysByLetter[k[0]]) {
    if (a === k || Math.abs(k.length - a.length) > 2) continue;
    let same = sound(a) === target;
    if (!same && (a.length < 4 || a[1] !== k[1])) continue;
    let e = edits(k, a);
    if (e <= 1 || (e === 2 && (same || k.length > 6))) hits.push([a, e, same]);
  }
  return hits.sort((a, b) => a[1] - b[1] || b[2] - a[2]).slice(0, 6);
}
let aliasList;
const prefixCache = new Map();
async function suggest(q) {
  const k = norm(q),
    l = local(q);
  let hits = [];
  if (k.length >= 2 && atlas.parts.includes(k.slice(0, 2))) {
    const p = k.slice(0, 2);
    await load("d-" + p);
    if (!prefixCache.has(p)) prefixCache.set(p, Object.entries(shards[p]));
    for (const [name, rows] of prefixCache.get(p))
      if (name.startsWith(k)) hits.push([name, rows, "", name === k ? 0 : 3]);
  }
  if (
    !hits.some((h) => h[3] === 0) &&
    k.length === 1 &&
    (await group(k)).length
  )
    hits.push([k, await group(k), "", 0]);
  if (l.length >= 2) {
    await load("aliases");
    aliasList ??= alternates.map(([a, v]) => [local(a), v, a]);
    let matches = aliasList
      .filter(([s]) => s === l || (!k && s.startsWith(l)))
      .sort((a, b) => a[0].length - b[0].length);
    await Promise.all(matches.slice(0, 8).map(([, v]) => group(v)));
    for (const [s, v, a] of matches.slice(0, 8)) {
      if (!hits.some((h) => h[0] === v))
        hits.push([v, await group(v), a, s === l ? 1 : 2]);
    }
  }
  if (!hits.length && k.length >= 3) {
    const candidates = (await related(k)).slice(0, 5);
    await Promise.all(candidates.map(([v]) => group(v)));
    for (const [v] of candidates)
      hits.push([v, await group(v), "Similar spelling", 4]);
  }
  return hits
    .sort(
      (a, b) =>
        a[3] - b[3] ||
        (a[3] === 4
          ? edits(k, a[0]) - edits(k, b[0]) ||
            Math.abs(a[0].length - k.length) - Math.abs(b[0].length - k.length)
          : 0) ||
        a[0].length - b[0].length ||
        b[1].length - a[1].length,
    )
    .slice(0, 7);
}
function distinguish(r, rows) {
  if (rows.length === 1) return "The name alone identifies this record.";
  if (rows.filter((x) => state(x) === state(r)).length === 1)
    return "Add the state or territory to identify this record.";
  const peers = rows.filter((x) => x !== r && state(x) === state(r));
  if (district(r) && peers.every((x) => district(x) && district(x) !== district(r)))
    return "Add the state and district to identify this record.";
  return (
    "Use GeoNames ID " +
    r[0] +
    ". The available area labels do not resolve this name reliably."
  );
}
