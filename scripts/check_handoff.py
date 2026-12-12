"""Run against the local Vite build with Python Playwright and Chromium."""
import os
import re
from shutil import which
from tempfile import TemporaryDirectory
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("RELAY_URL", "http://localhost:4173")
FAR = "ssDDWWFSwwAASSAFWW" + "D"*7 + "d"*7
KEYS = dict(W="ArrowUp", A="ArrowLeft", S="ArrowDown", D="ArrowRight", F="k", E="l")
NORTH = "wDDWWFSsAAWAFS" + "D"*7 + "d"*7
SOUTH = "sDDWWFSwAASAFW" + "D"*7 + "d"*7


def move(page, sequence):
    for code in sequence:
        page.keyboard.press(KEYS.get(code, code))


def press(page, title):
    page.get_by_role("button", name=title, exact=True).press("Enter", timeout=2500)


def finish(page, sequence):
    move(page, sequence)
    expect(page.locator("#app")).to_have_attribute("data-complete", "true")
    print("Finished", page.locator("#title").inner_text(), fingerprint(page))


def fingerprint(page):
    return page.locator("#app").get_attribute("data-state")


def run(browser):
    errors = []
    first = browser.new_page(viewport={"width": 1280, "height": 800})
    first.on("pageerror", lambda exc: errors.append(exc))
    first.goto(URL)
    expect(first.locator("#app")).to_have_attribute("data-room-id", "threshold-0")
    start = fingerprint(first)
    move(first, "wDDWWFWsS")
    expect(first.locator("#signals")).to_contain_text("A off")
    assert first.locator("#board-text").inner_text().splitlines()[1][5] == "2"
    assert fingerprint(first) != start
    move(first, "r")
    assert fingerprint(first) == start
    finish(first, NORTH)
    result = fingerprint(first)
    press(first, "Replay")
    expect(first.locator("#note")).to_have_text("Replay complete.", timeout=10000)
    assert result == fingerprint(first)
    press(first, "Next room")
    move(first, "dfdfr")
    finish(first, "dfdfAFSFWDDddd")
    press(first, "Next room")
    finish(first, "weDFDFWWDDDDssdddddd")
    press(first, "Remix a room")
    press(first, "South")
    changed = fingerprint(first)
    press(first, "Undo")
    assert fingerprint(first) == start
    press(first, "Redo")
    assert fingerprint(first) == changed
    first.locator("#import summary").press("Enter")
    first.locator("#incoming").fill("wr9~1.Moss.a")
    press(first, "Check and open")
    expect(first.locator("#error")).to_contain_text("Unsupported")
    assert fingerprint(first) == changed
    first.locator("#import summary").press("Enter")
    press(first, "Test this route")
    move(first, NORTH)
    expect(first.locator("#app")).to_have_attribute("data-complete", "false")
    move(first, "r")
    finish(first, SOUTH)
    first.locator("#actions input").fill("Moss")
    press(first, "Make relay link")
    link = first.locator("#actions input").input_value()
    assert re.fullmatch(r"wr3~hold~[0-9a-f]{32}~1\.Moss", link.split("#")[1])
    with first.expect_download(timeout=3000) as transfer:
        press(first, "Save relay file")
    with TemporaryDirectory() as folder:
        file = Path(folder) / "chapter.relay"
        transfer.value.save_as(file)
        assert file.read_text() == link.split("#")[1]
        receiver = browser.new_page()
        receiver.goto(URL)
        receiver.locator("#import summary").press("Enter")
        upload = receiver.locator('#import input[type="file"]')
        upload.set_input_files({"name": "large.relay", "mimeType": "text/plain", "buffer": b"x"*1501})
        expect(receiver.locator("#error")).to_contain_text("too large")
        assert fingerprint(receiver) == start
        upload.set_input_files(str(file))
        expect(receiver.locator("#credit")).to_contain_text("Moss")
        assert fingerprint(receiver) == changed
        finish(receiver, SOUTH)
        receiver.close()
    second = browser.new_page(viewport={"width": 1024, "height": 768})
    second.on("pageerror", lambda exc: errors.append(exc))
    assert first.context != second.context
    second.goto(link)
    expect(second.locator("#credit")).to_contain_text("Moss")
    assert fingerprint(second) == changed
    finish(second, SOUTH)
    assert fingerprint(first) == fingerprint(second)
    expect(second.locator("#goal")).to_contain_text("Together")
    press(second, "Remix a room")
    press(second, "Far south")
    press(second, "Test this route")
    move(second, SOUTH)
    expect(second.locator("#app")).to_have_attribute("data-complete", "false")
    move(second, "r")
    finish(second, FAR)
    second.locator("#actions input").fill("Fern")
    press(second, "Make relay link")
    returned = second.locator("#actions input").input_value()
    assert returned == link + "~2.Fern"
    first.locator("#import summary").press("Enter")
    first.locator("#incoming").fill(returned)
    press(first, "Check and open")
    expect(first.locator("#mode")).to_have_text("Your room came home")
    expect(first.locator("#credit")).to_contain_text("Moss → Fern")
    expect(first.locator("#replay")).to_be_disabled()
    finish(first, FAR)
    assert fingerprint(first) == fingerprint(second)
    second.set_viewport_size({"width": 375, "height": 760})
    assert second.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    print("PASS: recovery, replay, undo, bad import, old route failure, clean handoff")


if __name__ == "__main__":
    with sync_playwright() as pw:
        engine = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
        print("Chromium", engine.version)
        run(engine)
        engine.close()
