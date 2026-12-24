"""End-to-end tests. See README for optional browser tooling."""

import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (
    sys.argv[1]
    if len(sys.argv) > 1
    else (Path(__file__).resolve().parents[1] / "docs" / "index.html").as_uri()
)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROME_BIN") or None)
    page = b.new_page(accept_downloads=True)
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("requestfailed", lambda r: errors.append(r.url))
    page.on(
        "request",
        lambda r: (
            errors.append(r.url)
            if not r.url.startswith(url.rsplit("/", 1)[0])
            else None
        ),
    )

    def show(hash, selector):
        page.goto(url + "#" + hash)
        page.wait_for_selector(selector)
        page.evaluate("document.fonts.ready")

    for w in [320, 390, 768, 900, 1440]:
        page.set_viewport_size(dict(width=w, height=844))
        for t, el in [
            ("explore", ".carousel"),
            ("place/aligarh", "#similar a"),
            ("patterns/heat", ".rank"),
            ("compare", ".compare select"),
            ("records/spread", ".record"),
        ]:
            show(t, el)
            widths = page.evaluate("[document.body.scrollWidth, innerWidth]")
            assert widths[0] <= widths[1], (w, t, widths)
    show("explore", ".carousel")
    page.click("[data-act=next]")
    assert "Bilaspur" in page.inner_text(".carousel")
    page.click("[data-act=prev]")
    page.click(".carousel a")
    page.wait_for_selector("#choice0")
    assert "1,807" in page.inner_text(".bottom")
    page.select_option("#choice0", value="1253987")
    page.wait_for_selector("text=Same record")
    page.fill(".compare input >> nth=0", "Noida")
    page.press(".compare input >> nth=0", "Enter")
    page.wait_for_selector("text=Place A · Noida")
    show("explore", ".carousel")
    page.fill("input", "अलीगढ़")
    page.wait_for_selector(".options button")
    page.press("input", "ArrowDown")
    page.press("input", "Enter")
    page.wait_for_selector("#similar a")
    assert "14 records" in page.inner_text(".lede")
    page.select_option("#filter", value="36")
    page.select_option("#district", label="Aligarh")
    assert page.locator(".row").count() == 1
    page.click("[data-act=in]")
    assert page.inner_text("[data-act=reset]") == "2×"
    page.click("[data-act=share]")
    page.click("[data-act=story]")
    assert page.evaluate("document.querySelector('#card').height") == 1920
    with page.expect_download() as dl:
        page.click("[data-act=save]")
    assert dl.value.path().read_bytes()[:4] == bytes([137, 80, 78, 71])
    page.keyboard.press("Escape")
    show("place/rampur", "#similar a")
    page.click("[data-act=more]")
    assert page.locator(".row").count() == 70
    page.click("#info")
    page.wait_for_selector("dialog[open]")
    page.keyboard.press("Escape")
    results = page.evaluate(
        """async()=>{let res={}; for(let q of ['Aligarh','Rampur','Aligadh','Bangalore','नोएडा','Udaipur','Gurgaon','Mumbai','अलीगढ़','Bombay']){
      let t=performance.now();const choices=await suggest(q);res[q]=[choices.map(x=>x[0]),Math.round(performance.now()-t)]}return res}"""
    )
    print(results)
    for q, v in zip(
        results,
        [
            "aligarh",
            "rampur",
            "aligarh",
            "bengaluru",
            "noida",
            "udaipur",
            "gurugram",
            "mumbai",
            "aligarh",
            "mumbai",
        ],
    ):
        assert v in results[q][0], q
    assert not errors, errors
    print("PASS · 25 layout checks and interaction suite")
    b.close()
