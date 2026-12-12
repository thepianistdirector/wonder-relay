"""Legacy books can be opened individually but have no shared origin."""
import hashlib
import json
import os
from check_handoff import sync_playwright, which, URL, expect, press


def restore(page, reply):
    home = "wr2~hold~1.Tide"
    data = dict(format="clockwork-book/1", home=home, replies=[home + "~" + reply])
    original = json.dumps(data, separators=(",", ":")).encode()
    data["sha256"] = hashlib.sha256(original).hexdigest()
    page.locator("#book input").set_input_files({
        "name": "legacy.book", "mimeType": "application/json",
        "buffer": json.dumps(data, separators=(",", ":")).encode(),
    })


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    for first, second in [("0.Reed", "2.Dune"), ("2.Dune", "0.Reed")]:
        page = browser.new_page()
        page.goto(URL)
        restore(page, first)
        status = page.locator("#book [role=status]")
        expect(status).to_contain_text("Book ready")
        restore(page, second)
        expect(status).to_contain_text("fresh tab", timeout=1500)
        expect(page.locator("#book nav button")).to_have_count(2)
        press(page, "Reply 1 · " + first[2:])
        expect(page.locator("#credit")).to_contain_text(first[2:])
        page.close()
    print("PASS: equal legacy homes never combine, either book remains playable in its own tab")
    browser.close()
