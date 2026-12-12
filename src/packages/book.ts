import { readRelay } from "./relay";

export interface Book {
  home: string;
  replies: string[];
}
export const limit = 4096;

export function addReply(book: Book, code: string): Book {
  readRelay(code);
  if (!code.startsWith(book.home + "~"))
    throw Error("This reply belongs to another room.");
  if (book.replies.includes(code)) return book;
  if (book.replies.length >= 8)
    throw Error("Eight replies saved. Keep the new relay separately.");
  return { home: book.home, replies: [...book.replies, code] };
}

// Canonical serialization also keeps unknown fields and duplicate keys out of the book.
export async function pack({ home, replies }: Book) {
  if (typeof home !== "string" || !Array.isArray(replies) || replies.length > 8)
    throw Error("Invalid book.");
  readRelay(home);
  let checked: Book = { home, replies: [] };
  for (const code of replies) {
    if (typeof code !== "string" || checked.replies.includes(code))
      throw Error("Invalid reply.");
    checked = addReply(checked, code);
  }
  const body = { format: "clockwork-book/1", ...checked };
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(body)),
  );
  const sha256 = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  return JSON.stringify({ ...body, sha256 });
}

export async function unpack(text: string): Promise<Book> {
  if (text.length > limit) throw Error("Book too large.");
  const { home, replies } = JSON.parse(text);
  if ((await pack({ home, replies })) !== text)
    throw Error("Book changed or damaged.");
  return { home, replies };
}
