"""Exercise fragment navigation and credit entry without refreshing the page."""
import os
from check_handoff import sync_playwright, which, URL, press, move, finish, expect, fingerprint, SOUTH, NORTH


def run(browser):
    page = browser.new_page()
    page.goto(URL)
    finish(page, NORTH)
    press(page, "Next room")
    finish(page, "dfdfAFSFWDDddd")
    press(page, "Next room")
    finish(page, "weDFDFWWDDDDssdddddd")
    press(page, "Remix a room")
    press(page, "South")
    press(page, "Test this route")
    finish(page, SOUTH)
    nickname = page.locator("#actions input")
    assert nickname.input_value() == "", "Missing explicit pair credit"
    press(page, "Make relay link")
    expect(page.locator("#note")).to_contain_text("letters")
    nickname.fill("Tide")
    press(page, "Make relay link")
    link = nickname.input_value()
    other = browser.new_page()
    other.goto(link)
    expect(other.locator("#credit")).to_contain_text("Tide")
    finish(other, SOUTH)
    press(other, "Remix a room")
    press(other, "North")
    press(other, "Test this route")
    finish(other, NORTH)
    other.locator("#actions input").fill("Dune")
    press(other, "Make relay link")
    reply = other.locator("#actions input").input_value()
    page.goto(reply)
    expect(page.locator("#credit")).to_contain_text("Tide → Dune", timeout=2000)
    expect(page.locator("#app")).to_have_attribute("data-room-id", "threshold-0")
    move(page, "wD")
    before = fingerprint(page)
    page.evaluate("location.hash='wr9~bad'")
    expect(page.locator("#error")).to_contain_text("Unsupported")
    assert fingerprint(page) == before and page.url == reply
    page.goto(link)
    expect(page.locator("#app")).to_have_attribute("data-room-id", "threshold-1")
    expect(page.locator("#credit")).not_to_contain_text("Dune")
    print("PASS: explicit credit, second chapter in same tab, invalid fragment recovery")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
        run(browser)
        browser.close()
