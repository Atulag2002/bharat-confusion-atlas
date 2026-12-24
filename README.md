# Bharat Confusion Atlas

**You’re going to Udaipur. Which one?**

Udaipur in Rajasthan and Udaipur in Tripura lie about **1,807 km** apart. This atlas has **94 more records** under the same name.

Search for your hometown, find its farthest namesake and see whether a state, a district or a GeoNames ID tells them apart. The whole atlas runs in your browser, even offline.

[Open it locally](#open-it-locally) · [Try a search](#try-a-search) · [Explore the data](#what-the-numbers-mean) · [Host your own](#host-your-own) · [Contribute](#contribute)

![Bharat Confusion Atlas showing the two Udaipurs in Rajasthan and Tripura, 1,807 km apart](images/atlas.png)

## Open it locally

1. On GitHub, choose **Code → Download ZIP** and extract the entire archive.
2. Open **Open Atlas.html** in a modern desktop browser with JavaScript enabled. You can also open `docs/index.html` directly.
3. Type a name and select a result. Use **↑** or **↓** and **Enter** if you prefer the keyboard.

The data, map and fonts are included. No installation, account, API key or paid service is required. External source links need an internet connection.

**On a phone**, use a [hosted copy](#host-your-own) in your browser. Some file managers open HTML in a preview that cannot load the neighbouring files.

<details>
<summary>What if my browser blocks local files?</summary>

Keep the extracted folder intact. With Python installed, run this from the project root.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Visit [the local atlas](http://127.0.0.1:8000/index.html) on the same computer. Press **Ctrl+C** in the terminal to stop the server. If your system uses `python3` or `py`, substitute that command for `python` throughout this guide.

</details>

## Try a search

| Start with | What to look for |
| --- | --- |
| **Rampur** | Find 992 records across 18 states and union territories. Pick one, then open **Farthest match**. Does the answer change when you pick another? |
| **अलीगढ़** | Choose Aligarh. Under **Matching places**, filter by Uttar Pradesh, then Aligarh district. Zoom in on the selected record. |
| **Bombay** | Find Mumbai through a historical name. Try **Bangalore** or **नोएडा** next. |
| **Records** | Switch from **Most repeated** to **Most widespread**. Gopalpur appears in 19 states and territories, one more than Rampur, with only 506 records. |
| **Patterns** | Compare **–pur** and **–garh**, then switch to the repetition heatmap. Which regions have the highest share of repeated names? |

In **Compare**, change either place and select an exact record by ID. On a place profile, **Share card** saves a square (1080 × 1080) or story (1080 × 1920) PNG to your device. On a hosted copy, you can also copy a profile link.

<p align="center">
  <img src="images/rampur.png" width="31%" alt="Rampur profile with a farthest match in Karnataka">
  <img src="images/compare.png" width="31%" alt="Compare two Udaipurs by district and record ID">
  <img src="images/records.png" width="31%" alt="Most repeated place names on a phone">
</p>

## What the numbers mean

The **24 December 2026** [GeoNames India extract](https://download.geonames.org/export/dump/) supplies **546,353 place records** and **320,353 normalised names**. Of those names, **59,990** occur more than once. They account for **285,990 records**, or **52.3%** of the snapshot.

- **One record** means one GeoNames ID. Two IDs can describe the same settlement. Coverage varies, and 2,664 records lack a district label.
- **One name** groups source ASCII names after lowercasing, Unicode decomposition and removal of everything except ASCII letters and digits. Spaces, accents and punctuation can therefore bring different spellings together.
- **Search** checks names, prefixes and selected alternate names. Similar spellings use simple sound rules and edit distance. Language coverage is incomplete. Aliases help find records without increasing the counts.
- **Distances** use the haversine formula with a 6,371 km Earth radius. The arcs illustrate straight-line comparisons. The map plots coordinates, with background dots grouped on a 1/6-degree grid.
- **Patterns** count literal endings, which can overlap. Regional percentages use all included records in that region. The heatmap colours cells with at least ten records by the share whose names repeat anywhere in the snapshot.

Use the atlas for exploration. It cannot verify addresses, establish boundaries, plan routes or measure how often people actually confuse two places.

## Host your own

Publish the contents of `docs/` on a static web host. Keep its subfolders intact. The site uses relative asset paths and hash links such as `#place/rampur`, so it can live under a project subdirectory.

For [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), open **Settings → Pages**, choose **Deploy from a branch**, select the branch containing this project and choose **/docs**. Save, then open the published URL and try a search.

**Privacy.** The app runs searches locally and has no analytics, advertising, location requests or social integrations. On a hosted copy, the server can log requests for static files. Their filenames can reveal name prefixes. The part of the URL after `#` stays in the browser unless you share the link.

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

## Contribute

Found a surprising result? Include the search term, GeoNames ID, expected result and a source when opening an issue. Report upstream data corrections to [GeoNames](https://www.geonames.org/). For a layout bug, include the browser and screen width. Please remove personal information from screenshots.

For a pull request, explain what changed, run the checks above and include a narrow and a wide screenshot for visual changes. Make data-processing changes in the builder so they survive the next refresh.

## Credits and reuse

Created by **Atul Agarwal**.

- Original code and design · [Apache 2.0](LICENSE)
- Geography, indexes and aggregates · adapted from [GeoNames](https://www.geonames.org/) under [CC BY 4.0](docs/CC-BY-4.0.txt). See the [source documentation](docs/GeoNames-readme.txt).
- Local fonts · [DM Sans](docs/fonts/dmsans-OFL.txt) and [DM Serif Display](docs/fonts/dmserifdisplay-OFL.txt), SIL Open Font License 1.1

Keep the [attribution notices](NOTICE) and applicable licences when redistributing. Indicate changes to the adapted data.
