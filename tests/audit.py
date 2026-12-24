"""Independently verify published shards, coordinate ranges and displayed aggregates."""

from pathlib import Path
from collections import Counter
import json, unicodedata, math

data = Path(__file__).resolve().parents[1] / "docs" / "data"


def read(s):
    return json.loads(
        (data / (s + ".js")).read_text("utf8").split("=", 1)[1].rstrip(";\n")
    )


a = read("atlas")
patterns = read("patterns")
ids = set()
names = {}
regions = Counter()
repeats = Counter()
grid = Counter()
shared = Counter()
sufs = {s: Counter() for s in patterns}
by_region = {s: Counter() for s in patterns}
missing = 0
for prefix in a["parts"]:
    for k, rows in read("d-" + prefix).items():
        assert k[:2] == prefix and k not in names and rows
        states = set()
        for r in rows:
            i, n, t, y, x = r[:5]
            assert i not in ids and i > 0
            ids.add(i)
            canonical = "".join(
                c
                for c in unicodedata.normalize("NFKD", n.lower())
                if c.isascii() and c.isalnum()
            )
            assert k == canonical and 67 < x < 100 and 6 < y < 38
            st, d = a["areas"][t]
            assert st in a["states"]
            missing += int(not d)
            states.add(st)
            regions[st] += 1
            cell = round((x - 67) * 6) + 200 * round((37 - y) * 6)
            grid[cell] += 1
            if len(rows) > 1:
                shared[cell] += 1
                repeats[st] += 1
            for s in patterns:
                if k.endswith(s) and k != s:
                    sufs[s][cell] += 1
                    by_region[s][st] += 1
        names[k] = [k, rows[0][1], len(rows), len(states)]
assert len(names) == a["names"] and len(ids) == a["total"]
assert sum(v[2] > 1 for v in names.values()) == a["repeated"]
assert (
    regions == a["stateCounts"]
    and repeats == a["repeatedStates"]
    and sum(shared.values()) == a["shared"]
)
assert sorted([[p, c, shared[p]] for p, c in grid.items()]) == a["grid"]
for s, (total, regs, cells) in patterns.items():
    assert (
        sufs[s] == dict(cells)
        and by_region[s] == regs
        and sum(sufs[s].values()) == total
    )
assert sorted(names.values(), key=lambda v: (-v[2], v[0]))[:60] == a["most"]
assert sorted(names.values(), key=lambda v: (-v[3], -v[2], v[0]))[:50] == a["spread"]
assert all(k in names for _, k in read("aliases"))
assert {k for c in set(k[0] for k in names) for k in read("i-" + c)} == set(names)
for item, r, s in a["featured"]:
    assert names[item[0]] == item
    assert all(
        x in [row[:5] for row in read("d-" + item[0][:2])[item[0]]] for x in [r, s]
    )
print(
    f"PASS · {len(ids):,} distinct IDs · {len(names):,} names · {missing:,} records without district labels"
)
