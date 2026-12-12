"""Inspect both gate marks in the actual workshop canvas while playing."""
import os
from check_handoff import sync_playwright, which, URL, move, press, expect, finish, NORTH

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page(viewport={"width": 390, "height": 800})
    page.goto(URL)
    finish(page, NORTH)
    press(page, "Next room")
    finish(page, "dfdfAFSFWDDddd")
    press(page, "Next room")
    page.evaluate("""() => {
        const ctx = document.querySelector("canvas").getContext("2d");
        const draw = ctx.fillText.bind(ctx);
        const dash = ctx.setLineDash.bind(ctx);
        window.marks = []; window.lines = [];
        ctx.fillText = (label,...rest) => { marks.push(label); draw(label,...rest); };
        ctx.setLineDash = pattern => { lines.push(pattern.join(",")); dash(pattern); };
    }""")
    move(page, "we")
    labels, lines = page.evaluate("[marks, lines]")
    assert "A ✓" in labels and "B –" in labels, "The two gate states must be visible separately"
    assert "6,3" in lines and "" in lines
    expect(page.locator("#description")).to_contain_text("A on, B off")
    page.evaluate("marks.length = 0")
    move(page, "DFDF")
    assert "B ✓" in page.evaluate("marks")
    expect(page.locator("#description")).to_contain_text("A on, B on")
    finish(page, "WWDDDDssdddddd")
    print("PASS: dual gate states and patterns, one active then both, workshop win")
    browser.close()
