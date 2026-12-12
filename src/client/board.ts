import { type SimState, isGateOpen } from "../engine/state";
import { onPad } from "../engine/clockwork";

const ink = "#123c3d",
  ivory = "#fff4ce",
  coral = "#ff8064",
  amber = "#ffbc35";
export function draw(
  ctx: CanvasRenderingContext2D,
  s: SimState,
  rings = false,
) {
  const { room } = s;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
    edge = 0,
  ) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = edge;
      ctx.stroke();
    }
  }
  function dot(x: number, y: number, r: number, color: string) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(
    x: number,
    y: number,
    u: number,
    v: number,
    color: string,
    width = 3,
  ) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    color = ink,
  ) {
    ctx.font = "900 " + size + "px system-ui";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  }
  const at = (x: number, y: number, paint: () => void) => {
    ctx.save();
    ctx.translate(x * 72 + 36, y * 72 + 36);
    paint();
    ctx.restore();
  };
  box(0, 0, 792, 504, 0, "#36726b");
  for (let x = 0; x < room.width; x++)
    for (let y = 0; y < room.height; y++)
      at(x, y, () => {
        box(-35, -35, 70, 70, 7, (x + y) % 2 ? "#e7dbb8" : "#f1e5c5");
        line(-28, -31, 27, -31, "#fff2d4", 2);
        dot(-27, 26, 1.6, "#c4b48f");
        if (onPad(room, { x, y })) {
          box(-34, -34, 68, 68, 7, "#95c9ab");
          for (const i of [-1, 1])
            for (const j of [-1, 1]) dot(26 * i, 26 * j, 2.5, ink);
        }
      });
  at(room.exit.x, room.exit.y, () => {
    box(-29, -29, 58, 58, 8, ink);
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 6; b++)
        if ((a + b) % 2 === 0) box(-24 + a * 8, -24 + b * 8, 8, 8, 0, ivory);
    box(-28, -11, 56, 22, 4, ink);
    text("EXIT", 0, 0, 15, ivory);
  });
  for (const p of room.pieces)
    at(p.x, p.y, () => {
      const active = p.channel && s.activeChannels.includes(p.channel);
      const glyph = p.channel === "A" ? "● A" : "▲ B";
      switch (p.kind) {
        case "wall":
          box(-36, -36, 72, 72, 5, ink);
          box(-33, -34, 66, 59, 7, "#3d7370");
          box(-32, -33, 64, 51, 6, "#568b81");
          line(-26, -29, 26, -29, "#79aa97");
          for (let i = -16; i <= 16; i += 8)
            line(i - 5, 1, i + 5, -11, "#356967", 3);
          dot(-25, 11, 2, ink);
          dot(25, 11, 2, ink);
          break;
        case "plate":
          box(-29, -14, 58, 39, 16, ink);
          box(
            -29,
            active ? -15 : -23,
            58,
            38,
            18,
            active ? "#94d597" : amber,
            3,
          );
          text(glyph, 0, active ? 2 : -5, 17);
          break;
        case "gate": {
          const open = isGateOpen(s, p);
          for (const i of [-1, 1])
            box(28 * i - 5, -32, 10, 64, 3, "#b3693e", 3);
          if (!open)
            for (let i = -15; i <= 15; i += 15)
              box(i - 4, -29, 8, 58, 3, "#fca969", 3);
          box(-31, open ? -33 : -13, 62, 23, 6, ink);
          text(
            p.requiredChannels!.map((c) => (c === "A" ? "●A" : "▲B")).join(" "),
            0,
            open ? -22 : -2,
            14,
            ivory,
          );
          if (open) text("OPEN", 0, 16, 12);
          break;
        }
        case "switch":
          box(-25, -6, 50, 30, 6, ink);
          line(0, 0, active ? 12 : -12, -18, ink, 7);
          dot(active ? 12 : -12, -18, 10, active ? "#5cb48c" : coral);
          text(active ? "A ON" : "A OFF", 0, 9, 13, ivory);
          break;
        case "spring":
          ctx.rotate(
            ({ right: 0, down: 1, left: 2, up: 3 }[p.direction!] * Math.PI) / 2,
          );
          box(-28, -26, 56, 52, 8, "#aad1b9", 3);
          for (const i of [-13, 2]) {
            line(i, -13, i + 12, 0, ink, 6);
            line(i, 13, i + 12, 0, ink, 6);
          }
          break;
      }
    });
  function crate() {
    box(-24, -20, 48, 48, 5, ink);
    box(-24, -26, 48, 48, 5, "#c67537", 3);
    box(-18, -20, 36, 36, 3, "#98542f", 2);
    line(-18, -20, 18, 16, "#ffd280", 7);
    line(-18, 16, 18, -20, "#ffd280", 7);
    for (const x of [-19, 19]) for (const y of [-21, 17]) dot(x, y, 2, ink);
  }
  for (const c of s.crates) if (c.carriedBy === null) at(c.x, c.y, crate);
  for (const p of s.players)
    at(p.x, p.y, () => {
      const color = p.seat ? coral : amber;
      box(-24, 13, 48, 15, 8, "#163e4055");
      for (const x of [-14, 4]) box(x, 11, 11, 14, 5, ink);
      box(-23, -23, 46, 43, p.seat ? 12 : 22, color, 3);
      line(-10, -16, 4, -16, "#fff2c6", 3);
      text(String(p.seat + 1), 0, 1, 24);
      if (p.carrying) {
        ctx.translate(18, -18);
        ctx.scale(0.6, 0.6);
        crate();
      }
    });

  // Draw after the bodies so the operator and the weight never hide the signal.
  for (const p of room.pieces) {
    if (p.kind !== "plate" && p.kind !== "gate") continue;
    const channels = p.kind === "gate" ? p.requiredChannels! : [p.channel!];
    if (!rings && channels.length === 1) continue;
    at(p.x, p.y, () => {
      const pattern = { A: [], B: [6, 3], C: [1, 3], D: [7, 3, 1, 3] };
      const up = s.players.some(
        (seat) => seat.x === p.x && seat.y === p.y && seat.facing === "up",
      );
      const width = 72 / channels.length;
      channels.forEach((channel, i) => {
        // Each required channel owns a segment of the rim, even while inactive.
        ctx.save();
        ctx.beginPath();
        ctx.rect(-36 + width * i, -36, width, 72);
        ctx.clip();
        ctx.lineCap = "butt";
        ctx.setLineDash(pattern[channel]);
        ctx.beginPath();
        ctx.roundRect(-32, -32, 64, 64, 14);
        ctx.strokeStyle = ivory;
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      });
      channels.forEach((channel, i) => {
        const single = channels.length === 1;
        const w = single ? 54 : 33;
        const x = channels.length === 1 ? 0 : i % 2 ? 17 : -17;
        const y = (up ? 27 : -28) * (i < 2 ? 1 : -1);
        const active = s.activeChannels.includes(channel);
        box(x - w / 2, y - 7, w, 15, 5, ink);
        const shape = { A: "●", B: "▲", C: "■", D: "◆" }[channel];
        text(shape, x - (single ? 16 : 10), y, single ? 15 : 11, ivory);
        text(channel + (active ? " ✓" : " –"), x + (single ? 7 : 5), y, single ? 13 : 10, ivory);
      });
    });
  }
  // Paint facing above the occupied tile, with a light edge against dark marks.
  for (const p of s.players)
    at(p.x, p.y, () => {
      ctx.save();
      ctx.rotate(
        ({ right: 0, down: 1, left: 2, up: 3 }[p.facing] * Math.PI) / 2,
      );
      ctx.beginPath();
      ctx.moveTo(33, 0);
      ctx.lineTo(22, -9);
      ctx.lineTo(22, 9);
      ctx.closePath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = ivory;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.restore();
    });
}
