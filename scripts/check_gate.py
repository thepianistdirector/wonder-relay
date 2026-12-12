"""The closed gate tile has an exit. Only the alcove beyond it traps a player."""
import os
from check_handoff import sync_playwright, which, URL, move, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page()
    page.goto(URL)
    move(page, "wDDWWFs")
    assert "locked" not in page.locator("#tip").inner_text(), "A carrier on the gate can still step out"
    move(page, "S")
    assert page.locator("#board-text").inner_text().splitlines()[3][5] == "2"
    move(page, "rwDDWWFWs")
    expect(page.locator("#tip")).to_contain_text("locked")
    move(page, "wS")
    expect(page.locator("#tip")).not_to_contain_text("locked")
    print("PASS: gate tile can be exited, alcove needs rescue, partner can reopen")
    browser.close()
