"""A second send becomes the home for its replies without merging unrelated roots."""
import os
import json
from check_handoff import sync_playwright, which, URL, press, finish, expect, SOUTH, FAR, NORTH


def send(page, slot, sequence):
    press(page, slot)
    press(page, "Test this route")
    finish(page, sequence)
    page.locator("#actions input").fill("Tide")
    press(page,"Make relay link")
    return page.locator("#actions input").input_value()


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
    p=b.new_page()
    p.goto(URL)
    finish(p,NORTH)
    press(p,"Next room")
    finish(p,"dfdfAFSFWDDddd")
    press(p,"Next room")
    finish(p,"weDFDFWWDDDDssdddddd")
    press(p,"Remix a room")
    first=send(p,"South",SOUTH)
    press(p,"Edit again")
    second=send(p,"Far south",FAR)
    p.locator("#import summary").press("Enter")
    p.locator("#incoming").fill(second+"~0.Dune")
    press(p,"Check and open")
    expect(p.locator("#mode")).to_have_text("Your room came home",timeout=1500)
    with p.expect_download() as download:
        press(p,"Save our book")
    book=json.loads(download.value.path().read_text())
    assert book["home"]==second.split("#")[1]
    assert book["replies"]==[book["home"]+"~0.Dune"]
    assert first.split("#")[1]!=book["home"]
    print("PASS: second root recognized and saved with its own reply")
    b.close()
