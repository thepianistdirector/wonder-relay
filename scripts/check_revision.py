"""Playing a draft preserves a proposal. Changing history invalidates it."""
from check_handoff import sync_playwright, expect, which, URL, SOUTH, finish, press, move
import json
import os


def export(page):
    with page.expect_download(timeout=3000) as item:
        press(page, "Room JSON")
    return json.loads(item.value.path().read_bytes())["revision"]


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page()
    page.goto(URL+"/#wr2~hold~1.Tide")
    finish(page, SOUTH)
    press(page, "Remix a room")
    press(page, "Far south")
    page.locator("#guide summary").press("Enter")
    before = export(page)
    press(page, "Suggest locally")
    response = page.locator("#proposal").input_value()
    press(page, "Test this route")
    move(page, "ssDr")
    press(page, "Back to edit")
    page.locator("#guide summary").press("Enter")
    assert before == export(page), "Unchanged test lost revision"
    page.locator("#proposal").fill(response)
    press(page, "Preview proposal")
    expect(page.locator("#accept")).to_be_visible()
    revisions = {before}
    for action in ("North", "Undo", "Redo"):
        press(page, action)
        current = export(page)
        assert current not in revisions
        revisions.add(current)
        page.locator("#proposal").fill(response)
        press(page, "Preview proposal")
        expect(page.locator("#decision")).to_contain_text("stale")
        expect(page.locator("#accept")).to_be_hidden()
    print("PASS: unchanged revision survives test and reset, edit/undo/redo retire it")
    browser.close()
