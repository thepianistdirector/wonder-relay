"""A wrong proposal, a stale proposal, a local correction and a playable reply."""
from check_handoff import sync_playwright, expect, which, URL, SOUTH, FAR, finish, press, fingerprint
import json
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page=browser.new_page()
    page.goto(URL+"/#wr2~hold~1.First")
    finish(page,SOUTH)
    press(page,"Remix a room")
    page.locator("#guide summary").press("Enter", timeout=2000)
    with page.expect_download() as event:
        press(page,"Room JSON")
    room=json.loads(event.value.path().read_text())
    assert "First" not in str(room)
    proposal=dict(format="wr-change/1",revision=room["revision"],rule="solo",slot=2,cue="rings")
    before=fingerprint(page)

    def check(message):
        page.locator("#proposal").fill(json.dumps(proposal))
        press(page,"Preview proposal")
        expect(page.locator("#decision")).to_contain_text(message)
        expect(page.locator("#accept")).to_be_hidden()

    check("partner")
    assert fingerprint(page)==before
    proposal["rule"]="hold"
    press(page,"Far south")
    manual=fingerprint(page)
    check("stale")
    assert fingerprint(page)==manual
    press(page,"Suggest locally")
    expect(page.locator("#decision")).to_contain_text("plain → rings")
    expect(page.locator("#signals")).not_to_contain_text("Rings")
    press(page,"Apply change")
    expect(page.locator("#signals")).to_contain_text("Rings")
    press(page,"Undo")
    assert fingerprint(page)==manual
    expect(page.locator("#signals")).not_to_contain_text("Rings")
    press(page,"Redo")
    press(page,"Test this route")
    finish(page,FAR)
    page.locator("#actions input").fill("Fern")
    press(page,"Make relay link")
    assert page.locator("#actions input").input_value().endswith("#wr2~hold~1.First~2.Fern.rings")
    print("PASS: portable draft, rejected solo and stale changes, preserved edit, applied local cue, undo/redo, new win")
    browser.close()
