"""Play a received variation through two sets of single-tap controls."""
from check_handoff import URL, SOUTH, expect, sync_playwright, which, press
import os
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page(viewport={"width": 390, "height": 840}, has_touch=True)
    page.goto(URL + "/#wr2~hold~1.Moss.rings")
    expect(page.locator("#app")).to_have_attribute("data-room-id", "threshold-1", timeout=1800)
    expect(page.locator("#signals")).to_contain_text("Rings")
    page.locator("#tap summary").tap()
    for key in SOUTH:
        page.locator(f'[data-turn="{key}"]').tap()
    expect(page.locator("#app")).to_have_attribute("data-complete", "true")
    expect(page.locator("#description")).to_contain_text("Seat 2")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    press(page,"Remix a room")
    press(page,"Far south")
    press(page,"Plain")
    press(page,"Undo")
    expect(page.locator("#signals")).to_contain_text("Rings")
    press(page,"Redo")
    expect(page.locator("#signals")).not_to_contain_text("Rings")
    print("PASS: inherited rings, two touch pads, finished, changed cue, undo/redo at 390px")
    browser.close()
