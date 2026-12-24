"""Build offline script shards. Python 3.10+, standard library only."""

from collections import Counter, defaultdict
from pathlib import Path
from zipfile import ZipFile
import datetime, hashlib, json, re, sys, unicodedata, urllib.request

root = Path(__file__).resolve().parents[1]
raw = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "raw"
out = root / "docs" / "data"
raw.mkdir(exist_ok=True)
out.mkdir(exist_ok=True)
base = "https://download.geonames.org/export/dump/"
manifest = {}
for name in [
    "IN.zip",
    "alternatenames/IN.zip",
    "admin1CodesASCII.txt",
    "admin2Codes.txt",
]:
    file = raw / name.replace("/", "_")
    if not file.exists():
        # Interrupted downloads must never be mistaken for complete cached inputs.
        partial = file.with_suffix(file.suffix + ".part")
        urllib.request.urlretrieve(base + name, partial)
        partial.replace(file)
    manifest[base + name] = hashlib.sha256(file.read_bytes()).hexdigest()
meta = {
    "sources": manifest,
    "licence": "CC BY 4.0, GeoNames",
    "date": str(
        datetime.date(*ZipFile(raw / "IN.zip").getinfo("IN.txt").date_time[:3])
    ),
}
(root / "docs" / "GeoNames-readme.txt").write_bytes(
    ZipFile(raw / "IN.zip").read("readme.txt")
)


def divisions(level):
    d = {}
    for line in (raw / level).read_text("utf8").splitlines():
        if line.startswith("IN."):
            code, n, asc, _ = line.split("\t")
            d[code[3:]] = asc or n
    return d


def key(n):
    return "".join(
        c
        for c in unicodedata.normalize("NFKD", n.lower())
        if c in "abcdefghijklmnopqrstuvwxyz0123456789"
    )


def dump(name, js, val):
    (out / (name + ".js")).write_text(
        js + json.dumps(val, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf8",
        newline="\n",
    )


def records(file):
    with ZipFile(raw / file).open("IN.txt") as src:
        for line in src:
            yield line.decode().rstrip("\r\n").split("\t")


states = divisions("admin1CodesASCII.txt")
districts = divisions("admin2Codes.txt")
suffixes = (
    "pur garh nagar abad gaon pura palli kheda gram patnam ur khurd kalan pada".split()
)
groups = defaultdict(list)
ids = {}
district_map = {}
state_counts = Counter()
for f in records("IN.zip"):
    if f[8] != "IN" or not (
        f[7] in ("PPL", "PPLC", "PPLA") or re.fullmatch("PPLA[1-5]", f[7])
    ):
        continue
    i, n, asc, _, lat, lon = f[:6]
    s = f[10]
    k = key(asc)
    if not k or s not in states:
        continue
    x, y = float(lon), float(lat)
    if not (67 < x < 100 and 6 < y < 38):
        continue
    assert i not in ids
    ids[i] = k
    d = s + "." + f[11]
    idx = district_map.setdefault(d, len(district_map))
    groups[k].append([int(i), asc, idx, y, x, int(f[14])])
    state_counts[s] += 1

areas = [[d[:2], districts.get(d, "")] for d in district_map]
aliases = defaultdict(dict)
for f in records("alternatenames_IN.zip"):
    _, i, lang, n = f[:4]
    if i not in ids or lang not in [
        "",
        "hi",
        "bn",
        "mr",
        "or",
        "ta",
        "te",
        "gu",
        "pa",
        "kn",
        "ml",
        "as",
        "ur",
        "ne",
        "en",
        "sa",
        "ks",
        "sd",
        "bho",
        "mai",
    ]:
        continue
    if len(n) > 75 or "://" in n or not n.strip():
        continue
    aliases[i][n] = int(len(f) > 7 and f[7] == "1")

buckets = defaultdict(dict)
lookup = defaultdict(set)
grid = Counter()
rep = Counter()
bins = {s: Counter() for s in suffixes}
ranks = {s: Counter() for s in suffixes}
repeat_states = Counter()
many = Counter()

for k, rows in sorted(groups.items()):
    rows.sort(key=lambda r: (-r[5], r[0]))
    endings = [s for s in suffixes if k.endswith(s) and len(k) > len(s)]
    for r in rows:
        i, n, t, y, x, _ = r
        del r[-1]
        al = aliases.get(str(i), {})
        if al:
            r.append(list(al.items()))
            for a in al:
                if key(a) != k or not a.isascii():
                    lookup[a].add(k)
        p = round((x - 67) * 6) + 200 * round((37 - y) * 6)
        grid[p] += 1
        state = areas[t][0]
        if len(rows) > 1:
            rep[p] += 1
            repeat_states[state] += 1
        for s in endings:
            bins[s][p] += 1
            ranks[s][state] += 1
    if len(rows) > 1:
        many[k] = len(rows)
    buckets[k[:2]][k] = rows

for s, b in buckets.items():
    dump("d-" + s, 'window.shards["' + s + '"]=', b)
for c in sorted(set(k[0] for k in groups)):
    dump(
        "i-" + c,
        'window.keysByLetter["' + c + '"]=',
        [k for k in sorted(groups) if k.startswith(c)],
    )
meta["parts"] = sorted(buckets)
dump(
    "aliases",
    "window.alternates=",
    [[a, k] for a, v in lookup.items() for k in sorted(v)],
)


def summary(k):
    rows = groups[k]
    return [k, rows[0][1], len(rows), len({areas[r[2]][0] for r in rows})]


features = []
for a, b in [
    ("1253986", "1253987"),
    ("1275631", "1275637"),
    ("1258599", "1258621"),
    ("1279017", "1279018"),
]:
    k = ids[a]
    assert k == ids[b]
    features.append(
        [
            summary(k),
            *[next(r[:5] for r in groups[k] if r[0] == int(i)) for i in (a, b)],
        ]
    )
meta.update(
    total=len(ids),
    names=len(groups),
    repeated=len(many),
    shared=sum(many.values()),
    states=states,
    areas=areas,
    featured=features,
    most=[summary(k) for k, _ in many.most_common(60)],
    spread=sorted(
        (summary(k) for k in many if many[k] >= 6), key=lambda r: (-r[3], -r[2], r[0])
    )[:50],
    stateCounts=state_counts,
    repeatedStates=repeat_states,
    grid=[[p, c, rep[p]] for p, c in sorted(grid.items())],
)
dump("atlas", "window.atlas=", meta)
dump(
    "patterns",
    "window.patterns=",
    {s: [sum(ranks[s].values()), ranks[s], list(bins[s].items())] for s in suffixes},
)
print(
    meta["date"],
    len(ids),
    len(groups),
    len(many),
    sum(many.values()),
    len(grid),
    len(lookup),
    len(states),
    len(areas),
)
print(meta["most"][:8], meta["featured"])
