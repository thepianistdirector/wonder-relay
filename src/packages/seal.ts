// A checksum detects damage. It does not authenticate the author.
export async function seal(body: object) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(body)),
  );
  const sha256 = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  return JSON.stringify({ ...body, sha256 });
}
