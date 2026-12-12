"""Check a human correction to a local agent's response after closing the editor."""
import json
import os
import subprocess
from check_handoff import sync_playwright, expect, which, URL, SOUTH, FAR, finish, press, fingerprint


def download(page, button):
    with page.expect_download() as export:
        press(page, button)
    return export.value.path().read_bytes()


def choose(page, data):
    page.locator("#resume").set_input_files({
        "name": "draft.workshop", "mimeType": "application/json", "buffer": data
    })


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page()
    parent="wr3~hold~"+"c"*32+"~1.Moss"
    page.goto(URL+"/#"+parent)
    finish(page, SOUTH)
    press(page, "Remix a room")
    press(page, "Far south")
    page.locator("#guide summary").press("Enter")
    export = download(page, "Room JSON")
    saved = download(page, "Save working copy")
    assert b"Moss" not in export and b"Moss" in saved
    assert SOUTH.encode() not in saved
    page.context.close()
    result = json.loads(subprocess.check_output(["node", "scripts/author.mjs", "room.remix"], input=export))
    page = browser.new_page()
    page.goto(URL)
    page.locator("#resume-panel summary").press("Enter")
    before = fingerprint(page)
    choose(page, saved.replace(b"hold", b"solo"))
    expect(page.locator("#restore-note")).to_contain_text("Cannot read")
    assert fingerprint(page) == before
    choose(page, saved)
    expect(page.locator("#restore-note")).to_contain_text("Far south")
    assert fingerprint(page) == before
    press(page, "Keep this board")
    expect(page.locator("#restore-draft")).to_be_hidden()
    choose(page, saved)
    press(page, "Resume editing")
    expect(page.locator("#credit")).to_contain_text("Moss")
    expect(page.locator("#replay")).to_be_disabled()
    expect(page.locator("#mode")).to_have_text("Remix a room")
    page.locator("#guide summary").press("Enter")
    assert export == download(page, "Room JSON")
    page.locator("#proposal").fill(json.dumps(result))
    press(page, "Preview proposal")
    expect(page.locator("#decision")).to_contain_text("plain → rings")
    press(page, "Apply change")
    press(page, "North")
    press(page, "Preview proposal")
    expect(page.locator("#decision")).to_contain_text("stale")
    press(page, "Undo")
    press(page, "Test this route")
    finish(page, FAR)
    expect(page.locator("#actions input")).to_have_value("")
    page.locator("#actions input").fill("Fern")
    press(page, "Make relay link")
    assert page.locator("#actions input").input_value().endswith("#"+parent+"~2.Fern.rings")
    print("PASS: resumed private copy, anonymous agent round trip, stale refusal and fresh win")
    browser.close()
