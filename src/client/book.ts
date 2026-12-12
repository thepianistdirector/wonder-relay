import { addReply, limit, pack, unpack, type Book } from "../packages/book";
import { readRelay } from "../packages/relay";

export function createBook(open: (code: string) => void) {
  const panel = document.querySelector<HTMLDetailsElement>("#book")!;
  const status = panel.querySelector("p[role]")!;
  const list = panel.querySelector("nav")!;
  const save = panel.querySelector<HTMLButtonElement>("#save-book")!;
  const upload = panel.querySelector<HTMLInputElement>("input")!;
  let book: Book | undefined;
  let lastSent = "";
  // Each selection owns its arrivals until the home and checksum are known.
  let pending: Set<string> | undefined;
  const message = (text: string) => {
    status.textContent = text;
    panel.open = true;
  };
  function render() {
    list.replaceChildren();
    save.disabled = !book;
    if (!book) return;
    [book.home, ...book.replies].forEach((code, i) => {
      const button = document.createElement("button");
      const credit = readRelay(code).at(-1)!.by;
      button.textContent = (i ? "Reply " + i : "Sent") + " · " + credit;
      button.onclick = () => open(code);
      list.append(button);
    });
  }
  save.onclick = async () => {
    if (!book) return;
    try {
      const data = await pack(book);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([data], { type: "application/json" }),
      );
      link.download = "clockwork.book";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      message("Could not save. Try HTTPS or localhost with Web Crypto.");
    }
  };
  upload.onchange = async () => {
    const file = upload.files?.[0];
    upload.value = "";
    if (!file) return;
    const arrivals = new Set<string>();
    pending = arrivals;
    try {
      if (file.size > limit) throw Error();
      const restored = await unpack(await file.text());
      if (pending !== arrivals) return;
      // Equal legacy credits and layouts do not establish a common origin.
      if (
        book &&
        (book.home !== restored.home || !readRelay(restored.home)[0]?.origin)
      )
        return message(
          "Another book is open. Restore this one in a fresh tab.",
        );
      // Merge only after validating the full selection. Keep replies received during the read.
      let next = book ? restored.replies.reduce(addReply, book) : restored;
      const originalCount = next.replies.length;
      let full = false;
      for (const code of arrivals) {
        if (!code.startsWith(next.home + "~") || next.replies.includes(code)) continue;
        if (next.replies.length >= 8) {
          full = true;
          break;
        }
        next = addReply(next, code);
      }
      book = next;
      render();
      if (full) message("Book ready. Eight replies saved. Keep extra replies separately.");
      else if (next.replies.length > originalCount)
        message("Book ready. A reply came home. Save the book again to keep it.");
      else message("Book ready. Pick a chapter to start fresh.");
    } catch {
      if (pending !== arrivals) return;
      message(
        "Cannot restore this book. Check the file, space for replies and Web Crypto. Your board and book are safe.",
      );
    } finally {
      if (pending === arrivals) pending = undefined;
    }
  };
  render();
  return {
    sent(code: string) {
      if (!readRelay(code)[0]?.origin) {
        lastSent = "";
        message(
          "This older relay has no shared origin. Save the player file separately. Open each older book in a fresh tab.",
        );
        return;
      }
      lastSent = code;
      if (
        !book ||
        book.home === code ||
        (!book.replies.length && !code.startsWith(book.home + "~"))
      ) {
        if (book?.home !== code) book = { home: code, replies: [] };
        render();
        message("Save your book to recognize replies after closing this tab.");
      } else if (code.startsWith(book.home + "~")) {
        if (this.receive(code) && book.replies.includes(code))
          message(
            "Your new chapter is in the book. Save it again to keep this change.",
          );
      } else
        message("Your earlier book is safe. Save this new relay separately.");
    },
    receive(code: string) {
      if (!book && pending && readRelay(code)[0]?.origin) pending.add(code);
      if (
        !book ||
        !code.startsWith(book.home + "~") ||
        !readRelay(book.home)[0]?.origin
      ) {
        if (!lastSent || !code.startsWith(lastSent + "~")) return false;
        message(
          "A reply to your latest send arrived. Save the relay separately to keep your earlier book intact.",
        );
        return true;
      }
      try {
        book = addReply(book, code);
        render();
        message("A reply came home. Save the book again to keep it.");
      } catch {
        message("Eight replies saved. Keep this chapter as a separate relay.");
      }
      return true;
    },
  };
}
