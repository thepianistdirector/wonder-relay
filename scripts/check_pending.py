"""Resolve overlapping local files in a controlled order."""
import os
from check_handoff import sync_playwright, which, URL, expect, NORTH, SOUTH


def delay_reads(page):
    page.evaluate("""() => {
        const read = File.prototype.text;
        window.pending = {};
        File.prototype.text = function () {
            if (!this.name.endsWith('.relay')) return read.call(this);
            return new Promise(resolve => {
                pending[this.name] = () => resolve(read.call(this));
            });
        };
    }""")


def choose_file(page, name, code):
    page.locator("#file").set_input_files(
        {"name": name, "mimeType": "text/plain", "buffer": code.encode()}
    )
    page.wait_for_function("name => !!pending[name]", arg=name)


def finish_read(page, name):
    page.evaluate("""async name => {
        pending[name]();
        await new Promise(resolve => setTimeout(resolve, 60));
    }""", name)


def check(browser):
    page = browser.new_page()
    page.goto(URL)
    delay_reads(page)
    old = "wr1~1.Tide." + SOUTH
    new = old + "~0.Dune." + NORTH
    choose_file(page, "old.relay", old)
    page.goto(URL + "/#" + new)
    expect(page.locator("#credit")).to_contain_text("Dune")
    finish_read(page, "old.relay")
    assert page.url.endswith("#" + new), "Delayed selection replaced newer navigation"
    for first in ("early.relay", "later.relay"):
        choose_file(page, "early.relay", old)
        choose_file(page, "later.relay", new)
        finish_read(page, first)
        assert page.url.endswith("#" + new), "Earlier read took precedence"
        finish_read(page, "early.relay" if first == "later.relay" else "later.relay")
        assert page.url.endswith("#" + new)
    choose_file(page, "damaged.relay", "bad")
    page.goto(URL + "/#" + old)
    expect(page.locator("#credit")).not_to_contain_text("Dune")
    finish_read(page, "damaged.relay")
    expect(page.locator("#error")).to_have_text("")
    print("PASS: latest board wins over older files, either completion order, stale errors ignored")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
        check(browser)
        browser.close()
