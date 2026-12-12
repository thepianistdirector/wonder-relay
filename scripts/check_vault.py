"""Inspect both gate marks in the actual workshop canvas while playing."""
import os
from check_handoff import sync_playwright, which, URL, move, press, expect, finish, NORTH

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    page = browser.new_page(viewport={"width": 390, "height": 800})
    page.goto(URL)
    # The circle must be in the final badge, after the player and then the crate.
    occupied = browser.new_page(viewport={"width": 360, "height": 740})
    occupied.goto(URL+"/#wr2~hold~1.Tide.rings")
    occupied.wait_for_selector("#app[data-room-id='threshold-1']")
    def circle_visible():
        return occupied.locator("canvas").evaluate("""canvas => {
          const ctx = canvas.getContext('2d');
          // Sample the light circle on its dark badge above the center of South A.
          const region = ctx.getImageData(2*(108-20), 2*(324-31), 16, 14).data;
          let count = 0;
          for (let i = 0; i < region.length; i += 4) {
            if (region[i] > 225 && region[i+1] > 210 && region[i+2] > 175) count++;
          }
          return count;
        }""")
    move(occupied, "s")
    on_foot = circle_visible()
    move(occupied, "DDWWFSwAASAF")
    under_crate = circle_visible()
    assert min(on_foot, under_crate) > 110, ("Occupied circle missing", on_foot, under_crate)
    occupied.close()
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
    assert "●" in labels and "▲" in labels, "Each vault badge needs its shape"
    assert "6,3" in lines and "" in lines
    expect(page.locator("#description")).to_contain_text("A on, B off")
    page.evaluate("marks.length = 0")
    move(page, "DFDF")
    assert "B ✓" in page.evaluate("marks")
    expect(page.locator("#description")).to_contain_text("A on, B on")
    finish(page, "WWDDDDssdddddd")
    print("PASS: visible circle under player and crate, both shapes, dual gate states and patterns, one active then both, workshop win")
    browser.close()
