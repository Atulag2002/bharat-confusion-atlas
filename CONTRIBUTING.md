# Contributing to Bharat Confusion Atlas

Found a surprising result? Include the search term, GeoNames ID, expected result and a source when opening an issue. Report upstream data corrections to [GeoNames](https://www.geonames.org/). For a layout bug, include the browser and screen width. Please remove personal information from screenshots.

For a pull request, explain what changed, run the [verification checks](#verify-a-checkout) and include a narrow and a wide screenshot for visual changes. Make data-processing changes in the builder so they survive the next refresh.

## Local preview

Open `docs/index.html` directly, or use a local HTTP server. With Python installed, run this from the project root.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Visit [the local atlas](http://127.0.0.1:8000/index.html) on the same computer. Press **Ctrl+C** in the terminal to stop the server. If your system uses `python3` or `py`, substitute that command for `python` throughout this guide.

## How it works

The homepage loads a small summary. Searching for Rampur loads the `ra` records on demand. The browser can also load an alias list and a first-letter index for spelling suggestions. The files are plain scripts so a local copy can load them directly.

| File | Responsibility |
| --- | --- |
| [docs/engine.js](docs/engine.js) | Search, spelling suggestions, distances and record identification |
| [docs/app.js](docs/app.js) | Views, hash navigation, Canvas and SVG maps, PNG export |
| [docs/style.css](docs/style.css) | Responsive layouts and local fonts |
| [tools/build.py](tools/build.py) | Convert GeoNames inputs into the static files in `docs/data/` |
| [tests/audit.py](tests/audit.py) | Recalculate totals, rankings, grid cells and ending counts |
| [tests/browser.py](tests/browser.py) | Exercise search, filters, comparison, zoom, download and five viewport widths in Chromium |

### Verify a checkout

Use Python 3.10 or newer. The data audit uses only the standard library.

```sh
python -X utf8 tests/audit.py
```

For the browser suite, use a virtual environment and install Playwright there.

```sh
python -m pip install playwright
python -m playwright install chromium
python -X utf8 tests/browser.py
```

You can set `CHROME_BIN` to an installed Chromium-based browser executable instead of downloading Chromium. To check the local HTTP version, leave the server running and use `python -X utf8 tests/browser.py http://127.0.0.1:8000/index.html`.

<details>
<summary>Refresh the GeoNames snapshot</summary>

A refresh replaces generated files. Work in a separate checkout and review the changes before publishing.

```sh
python -X utf8 tools/build.py
python -X utf8 tests/audit.py
python -X utf8 tests/browser.py
```

The builder downloads missing inputs into `raw/` and reuses existing files. To fetch a newer snapshot, pass an empty folder such as `python -X utf8 tools/build.py raw-next`. GeoNames updates its downloads in place. For exact reproduction, retain the four original files and match their SHA-256 hashes against [the source manifest](docs/data/atlas.js).

The builder includes PPL, PPLC and PPLA through PPLA5 records with recognised state codes, usable names and coordinates inside a coarse validation box. Within each group it orders records by source population, then ID. Review the featured IDs, labels, counts, screenshots and example queries after refreshing.

</details>

[Back to the atlas guide](README.md)
