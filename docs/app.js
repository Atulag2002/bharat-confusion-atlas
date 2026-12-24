"use strict";
const $ = (s) => document.querySelector(s),
  main = $("#main"),
  modal = $("#modal");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const num = (n) => n.toLocaleString("en-US"),
  pct = (a, b) => ((100 * a) / b).toFixed(1) + "%",
  dist = (a, b) => num(Math.round(km(a, b))) + " km";
const paths = {
  search: "M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  pin: "M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  twin: "M15 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M23 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  shuffle:
    "M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-4-4 4 4-4 4",
  share: "M12 15V2m-5 5 5-5 5 5M5 11H3v10h18V11h-2",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>';
let page = 0,
  slide = 0,
  ctx,
  toastTimer;
function notice(t) {
  $("#notice").textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
function panel(html) {
  modal.innerHTML =
    '<button class="close" aria-label="Close" data-act="close">×</button>' +
    html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function about() {
  if (!window.atlas) return notice("Atlas data is missing. Please reload the complete site.");
  panel(`<small>Field notes / 01</small><h2>Inside the atlas</h2>
 <p>This independent atlas counts <b>${num(atlas.total)} populated-place records</b> in the GeoNames India extract dated ${atlas.date}. It includes PPL, PPLC and administrative seats PPLA through PPLA5 with recognised state codes. It is a snapshot. Spelling, coordinates, district labels and coverage can vary.</p>
 <h3>What counts as the same name?</h3><p>We group the source’s Latin-script names after removing accents, spaces, punctuation and letter case. Two spellings may collapse into one group. Each GeoNames ID counts once, even if two records describe the same settlement. Alternate names help search but do not increase counts.</p>
 <h3>What do the dots mean?</h3><p>Each teal dot represents one or more records in a grid spaced 1/6 of a degree apart. Darker dots indicate more records. The graphic shows settlement data only and draws no political boundaries. Orange markers use the selected coordinates. Distances are approximate straight-line great-circle distances.</p>
 <h3>How reliable is a match?</h3><p>Similar names use spelling edits and simple sound rules within an initial letter. They are suggestions. “Repeated” means the name occurs in multiple records across the snapshot. The atlas does not measure real incidents of confusion. For delivery or navigation please verify the location independently.</p>
 <h3>Sources &amp; reuse</h3><p>Adapted from <a href="https://download.geonames.org/export/dump/">GeoNames</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We filtered, grouped and aggregated the data. <a href="GeoNames-readme.txt">Source documentation</a>. DM Sans and DM Serif Display use the SIL Open Font License.</p>
 <p>All searches run locally. No analytics, accounts or location access. On a hosted copy, loading an index requests a static file for that name prefix.</p><strong>Developed by Atul Agarwal</strong>`);
}
$("#info").onclick = about;
const xy = (lon, lat) => [44 + (lon - 67) * 16.2, 10 + (37 - lat) * 17];
const point = (r) => xy(r[4], r[3]);
// Equal 20 percentage point intervals. Keep the key and map in sync.
const heatColors = ["#06484c", "#087c75", "#72afa0", "#e4903f", "#b44016"];
function pairLink(k, a, b) {
  return "#compare/" + k + "/" + a[0] + "/" + k + "/" + b[0];
}
function mapBox(label) {
  return `<div class="map" role="group" aria-label="${esc(label)}"><canvas width="1200" height="1080"></canvas><svg class="pins" viewBox="0 0 600 540"></svg></div>`;
}
function map(
  el,
  {
    rows = [],
    pair = [],
    shade = null,
    heat = false,
    caption = false,
    dark = false,
    pick = false,
  } = {},
) {
  const z = pick ? ctx.zoom : 1,
    [cx, cy] = pick ? point(pair[0]) : [300, 270];
  const project = ([x, y]) =>
    z === 1 ? [x, y] : [300 + (x - cx) * z, 270 + (y - cy) * z];
  const c = el.querySelector("canvas").getContext("2d"),
    svg = el.querySelector("svg");
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, 600, 540);
  if (z === 1) {
    c.font = "10px monospace";
    c.textAlign = "center";
    for (let i = 0; i < 6; i++) {
      const x = xy(70 + i * 5, 0)[0],
        y = xy(0, 35 - i * 5)[1];
      c.fillStyle = dark ? "#d5ebe6" : "#526e6c";
      c.fillText(70 + i * 5 + "°E", x, 531);
      c.strokeStyle = "#38676419";
      c.lineWidth = 0.7;
      c.setLineDash([3, 5]);
      c.beginPath();
      c.moveTo(x, 24);
      c.lineTo(x, 514);
      c.moveTo(22, y);
      c.lineTo(574, y);
      c.stroke();
      c.fillText(35 - i * 5 + "°N", 16, y + 3);
    }
    c.setLineDash([]);
    c.fillStyle = dark ? "#d5ebe6" : "#184849";
    c.font = "bold 13px Georgia";
    c.fillText("N", 535, 47);
    c.beginPath();
    c.moveTo(535, 54);
    c.lineTo(543, 84);
    c.lineTo(535, 77);
    c.lineTo(527, 84);
    c.closePath();
    c.fill();
    c.fillStyle = "#92ad9f";
    c.beginPath();
    c.moveTo(535, 54);
    c.lineTo(543, 84);
    c.lineTo(535, 77);
    c.fill();
  } else {
    c.lineWidth = 0.8;
    c.strokeStyle = "#38676425";
    for (let i = 0; i < 600; i += 42) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 540);
      c.moveTo(0, i);
      c.lineTo(600, i);
      c.stroke();
    }
  }
  for (const [p, v, m] of atlas.grid) {
    const [x, y] = project(
        xy(67 + (p % 200) / 6, 37 - Math.floor(p / 200) / 6),
      ),
      level = Math.min(1, Math.log(v + 1) / 5);
    if (x < 0 || x > 600 || y < 0 || y > 540) continue;
    let lit = shade?.get(p);
    c.fillStyle = lit
      ? "#e65e20"
      : heat && v >= 10
        ? heatColors[Math.min(4, Math.floor((5 * m) / v))]
        : dark ? "#95daca" : "#11635e";
    c.globalAlpha = lit || (heat && v >= 10)
      ? 0.98
      : shade || heat ? 0.16 : 0.27 + 0.71 * level;
    c.beginPath();
    c.arc(
      x,
      y,
      lit ? Math.min(3, 1.3 + lit * 0.15) : (0.7 + level * 0.55) * Math.sqrt(z),
      0,
      2 * Math.PI,
    );
    c.fill();
  }
  c.globalAlpha = 1;
  for (const r of rows) {
    c.fillStyle = "#f35c22";
    c.strokeStyle = "#fff";
    c.lineWidth = 0.75;
    c.beginPath();
    c.arc(
      ...project(point(r)),
      rows.length > 100 && z === 1 ? 2.5 : 4,
      0,
      Math.PI * 2,
    );
    c.fill();
    c.stroke();
  }
  let art = "";
  if (pair.length === 2) {
    let [[x, y], [u, v]] = pair.map(point),
      dx = u - x,
      dy = v - y,
      len = Math.hypot(dx, dy) || 1;
    let mx = (x + u) / 2,
      my = (y + v) / 2,
      ax = mx + dy * 0.44,
      ay = my - dx * 0.44;
    art +=
      '<path d="M' +
      x +
      " " +
      y +
      " Q" +
      ax +
      " " +
      ay +
      " " +
      u +
      " " +
      v +
      '" fill="none" stroke="#fff7e6" stroke-width="4"/><path class="route" d="M' +
      x +
      " " +
      y +
      " Q" +
      ax +
      " " +
      ay +
      " " +
      u +
      " " +
      v +
      '"/>';
    if (caption && len > 95)
      art +=
        '<g transform="translate(' +
        (ax + mx) / 2 +
        " " +
        (ay + my) / 2 +
        ')"><rect x="-45" y="-14" width="90" height="28" rx="14" fill="#133e40"/><text text-anchor="middle" fill="white" y="5" font-size="14" font-weight="700">' +
        dist(...pair) +
        "</text></g>";
  }
  for (const [i, r] of pair.entries()) {
    const [x, y] = project(point(r)),
      left =
        pair.length === 2
          ? point(pair[0])[0] <= point(pair[1])[0]
            ? i === 0
            : i === 1
          : x > 300;
    const width = Math.max(
      114,
      Math.max(r[1].length * 10, region(r).length * 9) + 30,
    );
    const off = Math.min(
      596 - width - x,
      Math.max(4 - x, left ? -width - 16 : 16),
    );
    art +=
      '<g transform="translate(' +
      x +
      " " +
      y +
      ')"><circle r="16" fill="#ff763f55"/><circle r="8" fill="#ed5b20" stroke="white" stroke-width="3"/>';
    if (caption)
      art +=
        '<g class="tag" transform="translate(' +
        off +
        ' -30)"><rect width="' +
        width +
        '" height="60" rx="10" fill="#fffef9" stroke="#deddd0"/><text x="14" y="25" font-weight="700" font-size="18">' +
        esc(r[1]) +
        '</text><text x="14" y="44" font-size="14" fill="#486564">' +
        esc(region(r)) +
        "</text></g>";
    art += "</g>";
  }
  svg.innerHTML = art;
  if (pick)
    svg.onclick = (e) => {
      const b = svg.getBoundingClientRect(),
        x = (600 * (e.clientX - b.left)) / b.width,
        y = (540 * (e.clientY - b.top)) / b.height;
      let near = 14,
        match;
      for (const r of rows) {
        const [a, t] = project(point(r)),
          d = Math.hypot(a - x, t - y);
        if (d < near) {
          near = d;
          match = r;
        }
      }
      if (match) location.hash = "place/" + ctx.k + "/" + match[0];
    };
}
function searchBox(placeholder = "Search a city, town or village", side = "") {
  return `<form class="search" data-side="${side}">${icon("search")}<input type="search" autocomplete="off" maxlength="65" placeholder="${placeholder}" aria-label="${placeholder}" aria-expanded="false" aria-controls="opts${side}" role="combobox"><button aria-label="Find place">${icon("arrow")}</button><div class="options" role="listbox" id="opts${side}" hidden></div></form>`;
}
const stat = (ic, n, t) =>
  `<div><i>${icon(ic)}</i><div><b>${num(n)}</b><span>${t}</span></div></div>`;
function home() {
  main.innerHTML = `<section class="hero"><div class="intro"><small><em></em> An interactive atlas of India</small>
 <h1>How unique is<br>your <i>hometown?</i></h1>
 <p>Find places across India that share your hometown’s name and compare their locations.</p>
 ${searchBox()}
 <div class="try"><b>Try</b>${["Rampur", "Aligarh", "Bilaspur"].map((t) => '<a href="#place/' + t.toLowerCase() + '">' + t + "</a>").join("")}<button data-act="random">${icon("shuffle")} Surprise me</button></div></div>
 <div class="visual">${mapBox("Two places with a shared name")}<div class="carousel"></div></div></section>
 <section class="stats">${stat("pin", atlas.total, "Place records") + stat("layers", atlas.names, "Distinct names") + stat("twin", atlas.repeated, "Repeated names") + stat("globe", Object.keys(atlas.states).length, "States & union territories")}</section>
 <section class="discover"><small>Explore the data</small><h2>Stories in the names</h2><div class="cards">
 ${[
   [
     "patterns",
     "The geography of “pur”",
     "See which name endings cluster together.",
     "-pur",
   ],
   [
     "records",
     "One name, many places",
     "Explore the most repeated names in the atlas.",
     "01",
   ],
   [
     "compare",
     "Same name, worlds apart",
     "Compare two places and measure the distance.",
     "↗",
   ],
 ]
   .map(
     ([link, title, desc, s]) =>
       `<a href="#${link}"><i>${s}</i><h3>${title}</h3>${desc} ${icon("arrow")}</a>`,
   )
   .join("")}
 </div></section>`;
  showSlide();
}
function showSlide() {
  const [[k, name], a, b] = atlas.featured[slide];
  map($(".map"), { pair: [a, b], caption: true });
  $(".carousel").innerHTML =
    `<button aria-label="Previous pair" data-act="prev">${icon("prev")}</button><a href="${pairLink(k, a, b)}">${esc(name)} pair · ${dist(a, b)} apart ${icon("arrow")}</a><button aria-label="Next pair" data-act="next">${icon("next")}</button>`;
}

const area = (r) =>
  [district(r) || "District unavailable", region(r)].join(", ");
const count = (n, s) => num(n) + " " + s + (n === 1 ? "" : "s");
function options(rows, sel) {
  return [...new Set(rows.map(state))]
    .sort((a, b) => atlas.states[a].localeCompare(atlas.states[b]))
    .map(
      (s) =>
        `<option value="${s}" ${sel === s ? "selected" : ""}>${esc(atlas.states[s])} (${rows.filter((x) => state(x) === s).length})</option>`,
    )
    .join("");
}
const homeLink = '<a class="back" href="#explore">← Explore India</a>';
const coord = (r) => r[3].toFixed(4) + "° N, " + r[4].toFixed(4) + "° E";
function share() {
  return `<button class="pill" data-act="share">${icon("share")} Share card</button>`;
}
async function place(k, id, p) {
  const rows = await group(k);
  if (p !== page) return;
  const r = id ? rows.find((a) => a[0] === +id) : rows[0];
  if (!r) throw Error("This place could not be found in the current snapshot.");
  let name = esc(r[1]),
    s = distinct(rows),
    far = rows.reduce((a, b) => (km(r, a) > km(r, b) ? a : b));
  ctx = { rows, k, r, far, filter: "", district: "", limit: 20, zoom: 1 };
  const al = r[5]?.filter(([a]) => a !== r[1]).slice(0, 9) || [];
  main.innerHTML = `<div class="top">${homeLink}${searchBox("Search another name")}</div>
 <section class="split">
 <article><small>Place profile · ${esc(region(r))}</small>
 <h1>${name}</h1>
 <p class="lede">${count(rows.length, "record")} with this name across ${s === 1 ? "one state or territory" : s + " states and territories"}.</p>
 <div class="paper"><b>${esc(area(r))}</b><p class="muted">${coord(r)} · <a target="_blank" rel="noopener" href="https://www.geonames.org/${r[0]}/">ID ${r[0]} ↗</a></p>
 ${al.length ? '<p class="alias">Also listed as ' + al.map(([a, h]) => esc(a) + (h ? " (historic)" : "")).join(" · ") + "</p>" : ""}
 <h3>How to tell it apart</h3>${distinguish(r, rows)}</div>
 ${rows.length > 1 ? `<a class="far" href="${pairLink(k, r, far)}">Farthest match · ${esc(region(far))} · ${dist(r, far)} ${icon("arrow")}</a>` : ""}
 <div class="actions">${share()}<a class="pill" href="${rows.length > 1 ? pairLink(k, r, far) : "#compare/" + k + "/" + r[0] + "/udaipur/1253986"}">Compare ${icon("arrow")}</a></div>
 </article><div>${mapBox("Selected place and matching records")}<div class="zoom"><button data-act="out" aria-label="Zoom out">−</button><button data-act="reset" aria-label="Reset zoom">1×</button><button data-act="in" aria-label="Zoom in">+</button></div><div class="legend">Orange dots show matches · Ring marks selected record</div></div></section>
 <section class="listing"><div class="top"><h2>Matching places</h2><div class="filters"><select id="filter" aria-label="Filter matches"><option value="">All states & territories</option>${options(rows)}</select><select id="district" aria-label="Filter by district" hidden></select></div></div>
 <div id="matches"></div></section>
 <section class="similar"><h3>Similar spellings & sounds</h3><div id="similar">Looking up names…</div></section>`;
  $("#filter").onchange = (e) => {
    ctx.filter = e.target.value;
    ctx.district = "";
    ctx.limit = 20;
    ctx.zoom = 1;
    const labels = [
      ...new Set(rows.filter((a) => state(a) === ctx.filter).map(district)),
    ];
    $("#district").hidden = labels.length < 2;
    $("#district").innerHTML =
      '<option value="">All districts</option>' +
      labels
        .sort((a, b) => a.localeCompare(b))
        .map(
          (label) =>
            `<option value="${esc(label || "?")}">${esc(label || "Unknown district")}</option>`,
        )
        .join("");
    listPlaces();
  };
  $("#district").onchange = (e) => {
    ctx.district = e.target.value;
    ctx.zoom = 1;
    ctx.limit = 20;
    listPlaces();
  };
  listPlaces();
  // Related spellings load extra files. Keep the profile usable independently.
  showRelated(k, p).catch(() => {
    if (p === page) $("#similar").textContent = "Similar spellings are unavailable.";
  });
}
async function showRelated(k, p) {
  const near = await related(k);
  if (p !== page) return;
  const result = await Promise.all(
    near.map(async ([v, e, sound]) => {
      let rs = await group(v);
      return `<a class="pill" href="#place/${v}">${esc(rs[0][1])} · ${sound ? "sound rule" : count(e, "edit")}</a>`;
    }),
  );
  if (p === page)
    $("#similar").innerHTML = result.join("") || "No nearby spellings found.";
}
function listPlaces() {
  const { rows, k, r, filter, limit } = ctx,
    shown = rows
      .filter(
        (x) =>
          (!filter || state(x) === filter) &&
          (!ctx.district || (district(x) || "?") === ctx.district),
      )
      .sort((a, b) => km(r, a) - km(r, b));
  map($(".map"), { rows: shown, pair: [r], pick: true });
  $(".zoom button:nth-child(2)").textContent = ctx.zoom + "×";
  $(".zoom button:first-child").disabled = ctx.zoom === 1;
  $(".zoom button:last-child").disabled = ctx.zoom === 16;
  $("#matches").innerHTML =
    shown
      .slice(0, limit)
      .map(
        (a) =>
          `<div class="row ${a === r ? "selected" : ""}"><a href="#place/${k}/${a[0]}"><b>${esc(a[1])}</b> · ${esc(area(a))}<span>${coord(a)} · #${a[0]}</span></a>${a === r ? "<strong>Selected</strong>" : `<a href="${pairLink(k, r, a)}">${dist(a, r)} · Compare →</a>`}</div>`,
      )
      .join("") +
    (shown.length > limit
      ? `<button class="pill" data-act="more">Show more (${shown.length - limit} left)</button>`
      : "");
}
async function compare(
  [, a = "udaipur", ai = "1253986", b = "udaipur", bi = "1253987"],
  p,
) {
  const groups = await Promise.all([group(a), group(b)]);
  if (p !== page) return;
  const pair = groups.map((rows, i) =>
    rows.find((r) => r[0] === +(i ? bi : ai)),
  );
  if (pair.some((x) => !x)) throw Error("This comparison is unavailable.");
  ctx = { groups, pair, keys: [a, b] };
  const [r, s] = pair,
    distance = dist(r, s);
  main.innerHTML = `<section class="split secondary"><article><small>Side by side</small><h1>Compare places</h1>
 ${pair
   .map(
     (
       x,
       i,
     ) => `<div class="paper compare"><label for="choice${i}">Place ${i ? "B" : "A"} · ${esc(x[1])}</label>${searchBox("Change name", String(i))}<select id="choice${i}">${groups[i].map((t) => `<option value="${t[0]}" ${x === t ? "selected" : ""}>${esc(area(t))} · #${t[0]}</option>`).join("")}</select>
 <a class="muted" href="#place/${ctx.keys[i]}/${x[0]}">${coord(x)} · View profile ↗</a></div>`,
   )
   .join("")}</article>
 <div>${mapBox("Comparison map")}<div class="legend">Straight-line distance · ${distance}</div></div></section>
 <section class="paper bottom"><h2>${r[0] === s[0] ? "Same record" : distance + " apart"}</h2><p>${a === b ? "These records share a normalised name." : "The normalised names differ by " + count(edits(a, b), "character edit") + "."} ${state(r) !== state(s) ? "Their state or territory labels distinguish them." : r[2] !== s[2] && district(r) && district(s) ? "The district labels differ." : "They share a state or territory. Check the IDs and coordinates."}</p></section>`;
  map($(".map"), { pair });
  pair.forEach(
    (x, i) =>
      ($("#choice" + i).onchange = (e) =>
        changeSide(i, ctx.keys[i], +e.target.value)),
  );
}
function changeSide(i, k, id) {
  let path = ctx.keys.map((v, j) =>
    j === +i ? k + "/" + id : v + "/" + ctx.pair[j][0],
  );
  location.hash = "compare/" + path.join("/");
}
async function patternsPage(s, p) {
  await load("patterns");
  if (page !== p) return;
  const heat = s === "heat";
  if (!Object.hasOwn(patterns, s) && !heat) s = "pur";
  const [n, ranks, grid] = heat
    ? [atlas.shared, atlas.repeatedStates, []]
    : patterns[s];
  const ranked = Object.entries(ranks)
    .map(([a, n]) => [a, n / atlas.stateCounts[a], n])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7);
  main.innerHTML = `<section class="split secondary"><article><small>Geography of names</small><h1>${heat ? "Shared names" : "Ending in <i>–" + s + "</i>"}</h1>
 <div class="tags">${[...Object.keys(patterns), "heat"].map((x) => `<a class="pill ${s === x ? "active" : ""}" href="#patterns/${x}">${x === "heat" ? "Repetition heatmap" : "–" + x}</a>`).join("")}</div>
 <p><strong>${num(n)}</strong> records (${pct(n, atlas.total)}) ${heat ? "share their name with another record." : "end in “" + s + "”. We count literal endings in normalised names, independent of language or meaning."}</p>
 <h3>Highest share within each region</h3>
 ${ranked.map(([a, v, n]) => `<div class="rank"><div>${esc(atlas.states[a])} · ${num(n)} <b>${pct(v, 1)}</b></div><div><i style="width:${(100 * v) / ranked[0][1]}%"></i></div></div>`).join("")}</article>
 <div>${mapBox("Name pattern distribution")}<div class="legend">${heat
   ? `<div class="scale">${heatColors.map((color, i) =>
      `<span style="border-color:${color}">${i * 20}–${(i + 1) * 20}%</span>`
     ).join("")}</div>Share of records with repeated names · cells with 10+ records`
   : "Orange dots mark cells with matching records"}</div></div></section>`;
  map($(".map"), { heat, shade: heat ? null : new Map(grid) });
}
function records(mode) {
  const wide = mode === "spread";
  main.innerHTML = `<section class="secondary listing"><small>Snapshot · ${atlas.date}</small><h1>India’s name records</h1><p>Explore the most common names among ${num(atlas.total)} records in this GeoNames snapshot. Different spellings can share a normalised name.</p>
 <div class="tags"><a class="pill ${!wide ? "active" : ""}" href="#records">Most repeated</a><a class="pill ${wide ? "active" : ""}" href="#records/spread">Most widespread</a></div>
 ${(wide ? atlas.spread : atlas.most)
   .slice(0, 50)
   .map(
     ([k, t, n, s], i) =>
       `<a class="row record" href="#place/${k}"><span>${String(i + 1).padStart(2, "0")}</span><b>${esc(t)}</b><span>${n} records · ${s} states/UTs</span>${icon("arrow")}</a>`,
   )
   .join("")}</section>`;
}
function shareCard() {
  const { r } = ctx;
  panel(
    `<small>Hometown card</small><h2>${esc(r[1])}</h2><canvas id="card" width="1080" height="1080"></canvas><div class="actions"><button class="pill active" data-act="save">Save PNG ↓</button><button class="pill" data-act="story">Story format</button>${location.protocol.startsWith("http") ? '<button class="pill" data-act="copy">Copy link</button>' : ""}</div>`,
  );
  paintCard(false);
}
function paintCard(story) {
  let el = $("#card");
  el.height = story ? 1920 : 1080;
  const { r, rows, far } = ctx,
    c = el.getContext("2d");
  c.fillStyle = "#083f40";
  c.fillRect(0, 0, 1080, el.height);
  c.textAlign = "center";
  function line(s, y, size, face = "Sans", fill = "#f9f8f0") {
    c.fillStyle = fill;
    c.font = size + "px " + face;
    c.fillText(s, 540, y, 960);
  }
  if (story) {
    line("BHARAT    /    CONFUSION ATLAS", 154, 34);
    const tmp = document.createElement("div");
    tmp.innerHTML = mapBox("card");
    map(tmp, { dark: true });
    c.drawImage(tmp.querySelector("canvas"), 90, 180, 900, 810);
    c.fillStyle = "#ff9158";
    for (const x of rows) {
      let [a, b] = point(x);
      c.beginPath();
      c.arc(90 + a * 1.5, 180 + b * 1.5, 6, 0, 7);
      c.fill();
    }
    c.translate(0, 840);
  } else line("BHARAT    /    CONFUSION ATLAS", 116, 34);
  line(r[1], 318, 137, "Display");
  line(area(r), 400, 43);
  line(num(rows.length), 625, 162, "Italic", "#ff965b");
  line(
    rows.length === 1
      ? "record with this name"
      : distinct(rows) === 1
        ? "records within one state or territory"
        : "records across " + distinct(rows) + " states and territories",
    690,
    38,
  );
  line(
    rows.length > 1
      ? "Farthest match · " + region(far) + " · " + dist(r, far)
      : "A unique name in this snapshot",
    810,
    40,
  );
  line("Developed by Atul Agarwal", 948, 32);
  line("Adapted from geonames.org · CC BY 4.0 · " + atlas.date, 1000, 25);
}

function bindSearch(form) {
  const input = form.querySelector("input"),
    box = form.querySelector(".options");
  let serial = 0,
    hits = [],
    pos = -1,
    timer;
  function hide() {
    pos = -1;
    box.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    serial++;
    clearTimeout(timer);
  }
  function choose(i) {
    if (!hits[i]) return;
    const [k, rs, alias] = hits[i],
      r = rs.find((x) => x[5]?.some(([a]) => a === alias)) || rs[0];
    hide();
    input.value = "";
    if (form.dataset.side !== "") changeSide(form.dataset.side, k, r[0]);
    else location.hash = "place/" + k + "/" + r[0];
  }
  async function find(submit = false) {
    const n = ++serial,
      q = input.value.trim();
    if (!q) {
      hide();
      return;
    }
    try {
      let result = await suggest(q);
      if (n !== serial || !form.isConnected) return;
      hits = result;
      pos = -1;
      if (
        submit &&
        hits.length &&
        hits[0][3] <= 1 &&
        (!hits[1] || hits[1][3] > 1)
      )
        return choose(0);
      if (submit && hits.length > 1 && hits[1][3] <= 1)
        notice("Multiple names match. Choose one below.");
      box.hidden = false;
      input.setAttribute("aria-expanded", "true");
      box.innerHTML =
        hits
          .map(
            ([k, rows, alias], i) =>
              `<button type="button" id="${box.id}-${i}" role="option" aria-selected="false" data-n="${i}"><span>${esc(rows[0][1])} ${alias ? "· " + (alias === "Similar spelling" ? alias : "alias: " + esc(alias)) : ""}</span><span>${count(rows.length, "record")}</span></button>`,
          )
          .join("") ||
        "<p>No matches. Try a different spelling or a longer name.</p>";
    } catch (err) {
      if (n === serial && form.isConnected) notice(err.message);
    }
  }
  input.oninput = () => {
    hide();
    hits = [];
    pos = -1;
    timer = setTimeout(find, 100);
  };
  input.onfocus = () => {
    if (input.value) find();
  };
  input.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      hide();
    }
    if (box.hidden || !hits.length || !["ArrowDown", "ArrowUp"].includes(e.key))
      return;
    e.preventDefault();
    pos =
      pos === -1 && e.key === "ArrowUp"
        ? hits.length - 1
        : (pos + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length;
    [...box.children].forEach((el, i) =>
      el.setAttribute("aria-selected", i === pos),
    );
    input.setAttribute("aria-activedescendant", box.children[pos].id);
    box.children[pos].scrollIntoView({ block: "nearest" });
  };
  box.onmousedown = (e) => e.preventDefault();
  box.onclick = (e) => {
    let el = e.target.closest("button");
    if (el) choose(+el.dataset.n);
  };
  form.onfocusout = (e) => {
    if (!form.contains(e.relatedTarget)) hide();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    clearTimeout(timer);
    if (pos >= 0 && !box.hidden) choose(pos);
    else if (!input.value.trim()) {
      input.focus();
      notice("Type a place name to search.");
    } else find(true);
  };
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  try {
    switch (b.dataset.act) {
      case "prev":
      case "next":
        slide = (slide + (b.dataset.act === "prev" ? -1 : 1) + atlas.featured.length) % atlas.featured.length;
        showSlide();
        break;
      case "random": {
        const current = page,
          v = atlas.most[Math.floor(Math.random() * atlas.most.length)][0],
          rs = await group(v);
        if (page !== current) break;
        location.hash =
          "place/" + v + "/" + rs[Math.floor(Math.random() * rs.length)][0];
        break;
      }
      case "about":
        about();
        break;
      case "close":
        modal.close();
        break;
      case "out":
      case "reset":
      case "in":
        ctx.zoom =
          b.dataset.act === "reset"
            ? 1
            : Math.min(
                16,
                Math.max(1, ctx.zoom * (b.dataset.act === "in" ? 2 : 0.5)),
              );
        listPlaces();
        break;
      case "more":
        ctx.limit += 50;
        listPlaces();
        break;
      case "share": {
        const current = page;
        await document.fonts.ready;
        if (page === current) shareCard();
        break;
      }
      case "story": {
        let story = $("#card").height === 1080;
        paintCard(story);
        b.textContent = story ? "Square format" : "Story format";
        break;
      }
      case "save": {
        let a = document.createElement("a");
        a.href = $("#card").toDataURL();
        a.download = ctx.k + "-atlas.png";
        a.click();
        break;
      }
      case "copy":
        try {
          await navigator.clipboard.writeText(location.href);
          b.textContent = "Copied!";
        } catch {
          b.textContent = "Copy the address bar link";
        }
        break;
    }
  } catch (err) {
    notice(err.message);
  }
});
async function route() {
  const args = location.hash.slice(1).split("/"),
    [tab, key, id] = args,
    p = ++page;
  modal.close();
  ctx = null;
  window.scrollTo(0, 0);
  document.querySelectorAll("nav a").forEach((el) => {
    if (el.hash === "#" + (!tab || tab === "place" ? "explore" : tab))
      el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  main.innerHTML = '<p role="status">Opening atlas…</p>';
  try {
    if (!window.atlas)
      throw Error("Atlas data is missing. Check that docs/data/atlas.js is available.");
    if (tab === "place") await place(key, id, p);
    else if (tab === "patterns") await patternsPage(key, p);
    else if (tab === "compare") await compare(args, p);
    else if (tab === "records") records(key);
    else home();
    if (p !== page) return;
    document.querySelectorAll("form.search").forEach(bindSearch);
    document.title =
      (ctx?.r?.[1] ||
        { compare: "Compare", patterns: "Patterns", records: "Records" }[tab] ||
        "Explore") + " · Bharat Confusion Atlas";
  } catch (err) {
    if (p === page)
      main.innerHTML =
        '<section class="secondary">' +
        homeLink +
        "<h2>Unable to open this view</h2><p>" +
        esc(err.message) +
        "</p></section>";
  }
}
window.onhashchange = route;
route();
