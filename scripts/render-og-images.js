#!/usr/bin/env node
// renders public/og/og-<lang>.png, run `npm run og-images` after changing a tagline
// needs a local chrome (CHROME=/path/to/chrome to override); the pngs are committed, so ci needs no browser

const fs = require("fs");
const os = require("os");
const path = require("path");
const {execFileSync} = require("child_process");
const translations = require("../src/translation.json");

const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outDir = path.join(__dirname, "..", "public", "og");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// light palette from src/index.css
const page = (lang, tagline) => `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body {
    background: #f8f9fb; color: #04143a;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    display: flex; flex-direction: column; justify-content: center; gap: 28px;
    padding: 0 96px; box-sizing: border-box;
    border-bottom: 14px solid #d32f2f;
  }
  .brand { display: flex; align-items: center; gap: 18px; font-size: 34px; font-weight: 800; letter-spacing: -0.02em; }
  .brand span:first-child { font-size: 56px; line-height: 1; }
  h1 { margin: 0; font-size: 72px; line-height: 1.1; font-weight: 800; letter-spacing: -0.025em; }
  h1 span { display: block; text-wrap: balance; }
</style></head><body>
  <div class="brand"><span>💥</span><span>stopragebait.com</span></div>
  <h1>${tagline.split(/(?<=[.!?])\s+/).map((s) => `<span>${escape(s)}</span>`).join(" ")}</h1>
</body></html>`;

fs.mkdirSync(outDir, {recursive: true});

for (const [lang, t] of Object.entries(translations)) {
    const htmlFile = path.join(tmpDir, `og-${lang}.html`);
    const pngFile = path.join(outDir, `og-${lang}.png`);
    fs.writeFileSync(htmlFile, page(lang, t.tagline));
    execFileSync(chrome, [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1200,630",
        `--screenshot=${pngFile}`,
        `file://${htmlFile}`,
    ], {stdio: "ignore"});
    console.log(`wrote ${path.relative(process.cwd(), pngFile)}`);
}

fs.rmSync(tmpDir, {recursive: true, force: true});
