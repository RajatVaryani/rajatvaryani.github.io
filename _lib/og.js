// Renders 1200x630 link-preview images (Open Graph) in the site's style.
// satori lays out text into SVG with real font metrics; resvg rasterises it to PNG.
// Fonts come from @fontsource/inter so output is identical locally and in CI.
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const W = 1200;
const H = 630;
const PAD_X = 88;
const PAD_Y = 80;
const BG = "#0e0e0e";
const FG = "#ededed";
const MUTED = "#929292"; // 55% white over BG, as a solid colour (rgba is lost on nested text)

const fontDir = path.dirname(require.resolve("@fontsource/inter/package.json")) + "/files";
let fontsPromise;
function fonts() {
  fontsPromise ??= Promise.all(
    [400, 600].map(async (weight) => ({
      name: "Inter",
      weight,
      style: "normal",
      data: await fs.readFile(`${fontDir}/inter-latin-${weight}-normal.woff`),
    }))
  );
  return fontsPromise;
}

// Same hand-drawn lotus as the favicon, without the background square.
const LOTUS =
  "data:image/svg+xml;base64," +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 4 28 25" fill="none" stroke="${FG}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">` +
      '<path d="M16.1 23.4C11.6 19.6 11.8 12.3 16.2 7.6c4.1 4.6 4.3 12-.2 15.8"/>' +
      '<path d="M15 23.7C9.9 23.3 7 19.2 7.8 13.6c3.3.9 5.4 3.1 6.5 6"/>' +
      '<path d="M17.1 23.8c5.1-.5 7.8-4.7 6.9-10.2-3.2 1-5.2 3.2-6.2 6.1"/>' +
      '<path d="M14.4 24.3c-5.2.9-9.4-.9-10.9-4.6 3.2-.9 6.1-.1 8.2 1.6"/>' +
      '<path d="M17.6 24.3c5.3.8 9.3-1 10.8-4.7-3.1-.8-6-.1-8.1 1.7"/>' +
      '<path stroke-opacity=".5" d="M8 27.3c3.4-.5 9.4.4 16.3-.2"/></svg>'
  ).toString("base64");

const el = (type, style, children) => ({ type, props: { style, children } });

function card({ title, subtitle, byline = "Rajat Varyani" }) {
  const titleSize = title.length > 60 ? 64 : title.length > 32 ? 76 : 92;
  return el("div", {
    // satori uses content-box sizing, so subtract the padding to land exactly on W x H.
    width: W - 2 * PAD_X, height: H - 2 * PAD_Y, boxSizing: "content-box",
    display: "flex", flexDirection: "column", justifyContent: "space-between",
    padding: `${PAD_Y}px ${PAD_X}px`, background: BG, color: FG, fontFamily: "Inter",
  }, [
    { type: "img", props: { src: LOTUS, width: 72, height: 64 } },
    el("div", { display: "flex", flexDirection: "column", gap: 28 }, [
      el("div", { fontSize: titleSize, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.08 }, title),
      subtitle
        ? el("div", { fontSize: 32, color: MUTED, lineHeight: 1.35, maxWidth: 940 }, subtitle)
        : null,
    ].filter(Boolean)),
    el("div", { display: "flex", justifyContent: "space-between", fontSize: 28, color: MUTED }, [
      el("div", { color: MUTED }, byline),
      el("div", { color: MUTED }, "rajatvaryani.com"),
    ]),
  ]);
}

// Writes `${outDir}/${slug}.png` for each card. A content hash in `cacheDir` skips unchanged cards.
async function renderCards(cards, outDir, cacheDir) {
  const { default: satori } = await import("satori");
  const { Resvg } = require("@resvg/resvg-js");
  await fs.mkdir(outDir, { recursive: true });
  await fs.mkdir(cacheDir, { recursive: true });
  const fontData = await fonts();
  for (const c of cards) {
    const file = path.join(outDir, `${c.slug}.png`);
    const hash = crypto.createHash("sha1").update(JSON.stringify(c)).digest("hex");
    const stamp = path.join(cacheDir, `${c.slug}.sha1`);
    try {
      if ((await fs.readFile(stamp, "utf8")) === hash) { await fs.access(file); continue; }
    } catch {}
    const svg = await satori(card(c), { width: W, height: H, fonts: fontData });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
    await fs.writeFile(file, png);
    await fs.writeFile(stamp, hash);
  }
}

module.exports = { renderCards, W, H };
