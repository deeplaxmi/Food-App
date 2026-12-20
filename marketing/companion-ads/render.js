// Renders the Hearth ad creatives from template.html.
//   node marketing/companion-ads/render.js            stills and videos
//   node marketing/companion-ads/render.js stills     stills only
// Needs Playwright (Chromium) and ffmpeg. Output goes next to this file.
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const DIR = __dirname;
const TEMPLATE = "file://" + path.join(DIR, "template.html");
const ANGLES = process.env.ANGLES ? process.env.ANGLES.split(",") : ["sleep", "heard", "journey", "beach"];
const SIZES = { feed: [1080, 1350], story: [1080, 1920], square: [1080, 1080] };
const VIDEO_FORMATS = ["feed", "story"];
const FPS = 30;
const SECONDS = 9;

async function open(browser, angle, format) {
  const [width, height] = SIZES[format];
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(`${TEMPLATE}#${angle}-${format}`);
  await page.evaluate(() => window.adReady);
  return page;
}

async function still(browser, angle, format) {
  const page = await open(browser, angle, format);
  await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  const out = path.join(DIR, "images", `hearth-${angle}-${format}.png`);
  await page.screenshot({ path: out });
  await page.close();
  return out;
}

async function video(browser, angle, format) {
  const page = await open(browser, angle, format);
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), `ad-${angle}-${format}-`));
  await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  for (let i = 0; i < FPS * SECONDS; i++) {
    const ms = (i / FPS) * 1000;
    await page.evaluate((t) => document.getAnimations().forEach((a) => { a.currentTime = t; }), ms);
    await page.screenshot({ path: path.join(frames, `f${String(i).padStart(4, "0")}.png`) });
  }
  await page.close();
  const out = path.join(DIR, "videos", `hearth-${angle}-${format}.mp4`);
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(frames, "f%04d.png"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", out,
  ]);
  fs.rmSync(frames, { recursive: true, force: true });
  return out;
}

(async () => {
  const stillsOnly = process.argv[2] === "stills";
  fs.mkdirSync(path.join(DIR, "images"), { recursive: true });
  fs.mkdirSync(path.join(DIR, "videos"), { recursive: true });
  const browser = await chromium.launch();
  for (const angle of ANGLES) {
    for (const format of Object.keys(SIZES)) console.log(await still(browser, angle, format));
    if (!stillsOnly) for (const format of VIDEO_FORMATS) console.log(await video(browser, angle, format));
  }
  await browser.close();
})();
