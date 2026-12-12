"""Rehearse a return across clean local origins using the built client."""
import json
import os
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from check_handoff import (sync_playwright, which, expect, finish, press,
                           fingerprint, move, NORTH, SOUTH, FAR)


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def host():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Static, directory="dist")) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def download(page, button, path):
    with page.expect_download(timeout=3000) as transfer:
        press(page, button)
    transfer.value.save_as(path)
    return path.read_text()


def restore(page, path, message="Book ready"):
    page.locator("#book input").set_input_files(path)
    expect(page.locator("#book [role=status]")).to_contain_text(message)


def load(page, path):
    page.locator("#file").set_input_files(path)
    expect(page.locator("#credit")).to_contain_text("Moss")


def send(page, slot, sequence, nickname, file):
    press(page, "Remix a room")
    press(page, slot)
    press(page, "Rings")
    press(page, "Test this route")
    finish(page, sequence)
    page.locator("#actions input").fill(nickname)
    press(page, "Make relay link")
    return download(page, "Save relay file", file)


def run(browser, folder):
    saved, sent = folder/"home.book", folder/"sent.relay"
    with host() as source:
        first = browser.new_page()
        first.goto(source)
        finish(first, NORTH)
        press(first, "Next room")
        finish(first, "dfdfAFSFWDDddd")
        press(first, "Next room")
        finish(first, "weDFDFWWDDDDssdddddd")
        home = send(first, "South", SOUTH, "Moss", sent)
        original = fingerprint(first)
        assert json.loads(download(first, "Save our book", saved))["home"] == home
        first.context.close()
    replies = {}
    with host() as remote:
        assert remote != source
        for name, slot, sequence in [("Fern", "Far south", FAR), ("Reed", "North", NORTH)]:
            other = browser.new_page()
            other.goto(remote)
            load(other, sent)
            expect(other.locator("#replay")).to_be_disabled()
            finish(other, SOUTH)
            assert fingerprint(other) == original
            path = folder/(name+".relay")
            code = send(other, slot, sequence, name, path)
            replies[name] = (path, code, fingerprint(other))
            other.context.close()
    archive = folder/"both.book"
    with host() as third:
        assert third not in (source, remote)
        page = browser.new_page()
        page.goto(third)
        restore(page, saved)
        for name, (path, code, expected) in replies.items():
            load(page, path)
            expect(page.locator("#credit")).to_contain_text("Moss → "+name)
            expect(page.locator("#mode")).to_have_text("Your room came home")
            expect(page.locator("#signals")).to_contain_text("Rings")
            expect(page.locator("#replay")).to_be_disabled()
            finish(page, FAR if name == "Fern" else NORTH)
            assert fingerprint(page) == expected
        raw = download(page, "Save our book", archive)
        data = json.loads(raw)
        assert set(data) == {"format", "home", "replies", "sha256"}
        assert data["replies"] == [home+"~2.Fern.rings", home+"~0.Reed.rings"]
        page.context.close()
    with host() as clean:
        page = browser.new_page()
        page.goto(clean)
        restore(page, archive)
        press(page, "Reply 1 · Fern")
        move(page, "ssD")
        before = fingerprint(page)
        broken = folder/"broken.book"
        broken.write_text(raw.replace("Reed", "Leaf"))
        restore(page, broken, "Cannot restore")
        assert fingerprint(page) == before
        assert raw == download(page, "Save our book", folder/"kept.book")
        press(page, "Reply 2 · Reed")
        finish(page, NORTH)
        assert fingerprint(page) == replies["Reed"][2]
        press(page, "Sent · Moss")
        finish(page, SOUTH)
        assert fingerprint(page) == original
        print("PASS: offline source, both siblings, corrupt restore recovery, identical book", data["sha256"])


if __name__ == "__main__":
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", which("chromium")))
        run(browser, Path(folder))
        browser.close()
