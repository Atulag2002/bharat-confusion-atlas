<div align="center">

<img src="docs/logo.svg" width="60" alt="">

# Bharat Confusion Atlas

**How many places in India share your hometown’s name?**

### [Try it live ↗](https://atulag2002.github.io/bharat-confusion-atlas/)

[Find a Rampur](https://atulag2002.github.io/bharat-confusion-atlas/#place/rampur) · [Compare two Udaipurs](https://atulag2002.github.io/bharat-confusion-atlas/#compare) · [Explore the heatmap](https://atulag2002.github.io/bharat-confusion-atlas/#patterns/heat)

</div>

[![Two places called Udaipur, one in Rajasthan and one in Tripura, lie 1,807 km apart. Open the interactive atlas.](images/atlas.png)](https://atulag2002.github.io/bharat-confusion-atlas/)

Tell a friend you’re going to **Udaipur**. They might picture the lakes of Rajasthan. You might mean the town in Tripura, **1,807 km** away. The atlas has another **94 records** under the same name.

Search for your hometown, pick the right district and find the farthest place that shares its name. It’s free to explore on a phone or laptop. No sign-in, installation or location permission required.

## Three discoveries to start with

| Open the atlas | What to try |
| --- | --- |
| [**Rampur**](https://atulag2002.github.io/bharat-confusion-atlas/#place/rampur) | One name, 992 records across 18 states and union territories. Choose **Farthest match**, then start from a different Rampur. How far does the answer move? |
| [**Aligarh · अलीगढ़**](https://atulag2002.github.io/bharat-confusion-atlas/#place/aligarh) | Start with 14 records. Filter by Uttar Pradesh, then Aligarh district. See which details narrow the list to one. |
| [**The most widespread names**](https://atulag2002.github.io/bharat-confusion-atlas/#records/spread) | Gopalpur has about half as many records as Rampur, yet turns up in one more state or territory. Switch rankings to see who comes next. |

<p align="center">
  <a href="https://atulag2002.github.io/bharat-confusion-atlas/#place/rampur"><img src="images/rampur.png" width="31%" alt="Rampur profile showing its farthest match in Karnataka"></a>
  <a href="https://atulag2002.github.io/bharat-confusion-atlas/#compare"><img src="images/compare.png" width="31%" alt="Compare the two Udaipurs by district and ID"></a>
  <a href="https://atulag2002.github.io/bharat-confusion-atlas/#records"><img src="images/records.png" width="31%" alt="Ranked list of repeated names"></a>
</p>

**Try another spelling.** Search for **Bombay**, **Bangalore** or **नोएडा**. The atlas checks selected alternate names and suggests similar spellings. Coverage varies by language.

**Take your hometown with you.** Open **Share card** on any profile to save a square or story-sized PNG. Or copy the link and ask a friend to guess how many matches you found.

## What the dots mean

The **24 December 2026** [GeoNames India snapshot](https://download.geonames.org/export/dump/) contains **546,353 place records** grouped under **320,353 names**. Of those names, **59,990** appear more than once. They account for **52.3%** of all records.

The [repetition heatmap](https://atulag2002.github.io/bharat-confusion-atlas/#patterns/heat) shows where those records cluster. Curious about the names themselves? Switch between [–pur](https://atulag2002.github.io/bharat-confusion-atlas/#patterns/pur) and [–garh](https://atulag2002.github.io/bharat-confusion-atlas/#patterns/garh) to see how their geography changes.

<details>
<summary>How names, distances and percentages are calculated</summary>

- **One record** means one GeoNames ID. Two IDs can describe the same settlement. Coverage varies, and 2,664 records lack a district label.
- **One name** groups source ASCII names after lowercasing, Unicode decomposition and removal of everything except ASCII letters and digits. Spaces, accents and punctuation can therefore bring different spellings together.
- **Search** uses prefixes, aliases, sound rules and edit distance. Alternate names help find records without increasing the counts.
- **Distances** use the haversine formula with a 6,371 km Earth radius. The arcs illustrate straight-line comparisons. The map plots coordinates, with background dots grouped on a 1/6-degree grid.
- **Patterns** count literal endings, which can overlap. Regional percentages use all included records in that region. The heatmap colours cells with at least ten records by the share whose names repeat anywhere in the snapshot.

Use the atlas for exploration. It cannot verify addresses, establish boundaries, plan routes or measure how often people actually confuse two places.

</details>

## Offline use and privacy

[Download the ZIP](https://github.com/Atulag2002/bharat-confusion-atlas/archive/refs/heads/main.zip), extract the entire folder and open **Open Atlas.html** on your computer. The map, data and fonts are included. Only external references require internet access. If your browser blocks local scripts, see the [local preview guide](CONTRIBUTING.md#local-preview).

Search runs in your browser. The app includes no analytics or advertising. GitHub Pages can log requests for data files, whose names may reveal search prefixes. The part of the URL after `#` stays in the browser when the page loads.

## Contribute

Found a missing name or a surprising match? [Open an issue](https://github.com/Atulag2002/bharat-confusion-atlas/issues/new) with the place name, GeoNames ID and a reference. The [contributor guide](CONTRIBUTING.md) covers the code, tests and data refresh.

## Credits and reuse

Created by **[Atul Agarwal](https://github.com/Atulag2002)**.

- Original code and design · [Apache 2.0](LICENSE)
- Geography, indexes and aggregates · adapted from [GeoNames](https://www.geonames.org/) under [CC BY 4.0](docs/CC-BY-4.0.txt). See the [source documentation](docs/GeoNames-readme.txt).
- Local fonts · [DM Sans](docs/fonts/dmsans-OFL.txt) and [DM Serif Display](docs/fonts/dmserifdisplay-OFL.txt), SIL Open Font License 1.1

Keep the [attribution notices](NOTICE) and applicable licences when redistributing. Indicate changes to the adapted data.
