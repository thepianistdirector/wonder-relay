"""Use two private drafts in the same editor without carrying consent across them."""
import json
import os
from check_handoff import sync_playwright, which, URL, finish, move, press, expect, FAR, SOUTH


def download(page, label):
    with page.expect_download(timeout=3000) as event:
        press(page, label)
    return event.value.path().read_bytes()


def choose(page, data):
    page.locator("#resume").set_input_files({
        "name":"draft.workshop","mimeType":"application/json","buffer":data
    })
    expect(page.locator("#restore-draft")).to_be_visible()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page()
    for code, sequence, change in [("1.Tide", SOUTH, "Far south"), ("2.Wind", FAR, "South")]:
        page.goto(URL + "/#wr2~hold~" + code)
        page.reload()
        finish(page, sequence)
        press(page, "Remix a room")
        press(page, change)
        page.locator("#guide summary").press("Enter")
        if code=="1.Tide":
            saved=download(page,"Save working copy")
    page.locator("#include").check()
    assert json.loads(download(page,"Room JSON"))["lineage"]==["Wind"]
    press(page,"Suggest locally")
    expect(page.locator("#accept")).to_be_visible()
    page.locator("#resume-panel summary").press("Enter")
    choose(page,saved)
    press(page,"Resume editing")
    expect(page.locator("#credit")).to_contain_text("Tide")
    assert json.loads(download(page,"Room JSON"))["lineage"]==[], "Consent crossed drafts"
    expect(page.locator("#include")).not_to_be_checked()
    expect(page.locator("#proposal")).to_have_value("")
    expect(page.locator("#accept")).to_be_hidden()
    assert b"Tide" not in download(page,"Brief Markdown")
    page.locator("#include").check()
    assert json.loads(download(page,"Room JSON"))["lineage"]==["Tide"]
    press(page,"Test this route")
    page.locator("#resume-panel summary").press("Enter")
    choose(page,saved)
    page.locator("#reset").click()
    expect(page.locator("#restore-draft")).to_be_visible()
    press(page,"Keep this board")
    finish(page,FAR)
    expect(page.locator("#actions input")).to_have_value("")
    print("PASS: two drafts, renewed opt-in, cleared proposal, reset retains preview, no default alias")
    browser.close()
