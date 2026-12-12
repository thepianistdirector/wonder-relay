"""A reply may arrive while a fresh tab verifies its first book."""
import hashlib
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from check_handoff import sync_playwright, which, URL, expect, move, fingerprint
from check_restore import download


def check(browser, directory, home, reply, delayed, matches):
    page = browser.new_page()
    page.goto(URL)
    if delayed:
        page.evaluate("""() => {
            const read = File.prototype.text;
            File.prototype.text = function () {
                if (!this.name.endsWith('.book')) return read.call(this);
                return new Promise(resolve => {
                    window.releaseBook = () => resolve(read.call(this));
                });
            };
        }""")
    data = dict(format="clockwork-book/1", home=home, replies=[])
    data["sha256"] = hashlib.sha256(json.dumps(data, separators=(",", ":")).encode()).hexdigest()
    page.locator("#book input").set_input_files({
        "name": "source.book", "mimeType": "application/json",
        "buffer": json.dumps(data, separators=(",", ":")).encode(),
    })
    status = page.locator("#book [role=status]")
    if delayed:
        page.wait_for_function("() => !!window.releaseBook")
    else:
        expect(status).to_contain_text("Book ready")
    page.locator("#file").set_input_files({
        "name": "reply.relay", "mimeType": "text/plain", "buffer": reply.encode(),
    })
    expect(page.locator("#credit")).to_contain_text("Moss → Fern")
    move(page, "ssD")
    playing = fingerprint(page)
    if delayed:
        page.evaluate("window.releaseBook()")
        expect(status).to_contain_text("Book ready")
    assert fingerprint(page) == playing, "Late book reset a turn"
    saved = json.loads(download(page, "Save our book", directory/"saved.book"))
    assert saved["home"] == home
    assert saved["replies"] == ([reply] if matches else []), (
        "Saved reply mismatch", delayed, matches, len(saved["replies"]))
    page.close()


with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    home = "wr3~hold~" + "a"*32 + "~1.Moss"
    legacy = "wr2~hold~1.Moss"
    for delayed in (False, True):
        for base, source in [(home, home), (home, home.replace("a"*32, "b"*32)), (legacy, legacy)]:
            check(browser, Path(folder), base, source+"~2.Fern.rings", delayed,
                  base == source == home)
    print("PASS: saved only the matching return in both orders, preserved turns, isolated other origins and legacy")
    browser.close()
