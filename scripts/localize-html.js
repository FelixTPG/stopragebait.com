#!/usr/bin/env node
// postbuild: link preview crawlers (discord, whatsapp, ...) don't run js,
// so every language gets its own static build/<lang>/index.html with translated meta tags

const fs = require("fs");
const path = require("path");
const translations = require("../src/translation.json");

const SITE = "https://stopragebait.com";
const buildDir = path.join(__dirname, "..", "build");
const base = fs.readFileSync(path.join(buildDir, "index.html"), "utf8");

const attr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function replaceOnce(html, pattern, replacement, label) {
    if (!pattern.test(html)) throw new Error(`localize-html: ${label} not found in build/index.html`);
    return html.replace(pattern, replacement);
}

function setMeta(html, kind, key, value) {
    const re = new RegExp(`<meta ${kind}="${key.replace(/:/g, "\\:")}" content="[^"]*"\\s*/?>`);
    return replaceOnce(html, re, `<meta ${kind}="${key}" content="${attr(value)}"/>`, key);
}

const alternates =
    Object.keys(translations)
        .map((lang) => `<link rel="alternate" hreflang="${lang}" href="${SITE}/${lang}/"/>`)
        .join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;

function localize(lang, urlPath) {
    // missing keys fall back to English, like in the app
    const t = {...translations.en, ...translations[lang]};
    let html = base;
    html = replaceOnce(html, /<html lang="[^"]*">/, `<html lang="${lang}">`, "<html lang>");
    html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${attr(`${t.title}: ${t.tagline}`)}</title>`, "<title>");
    html = replaceOnce(html, /<noscript>[^<]*<\/noscript>/, `<noscript>${attr(t.noscript)}</noscript>`, "<noscript>");
    html = setMeta(html, "name", "description", t.sub);
    html = setMeta(html, "property", "og:url", `${SITE}${urlPath}`);
    html = setMeta(html, "property", "og:locale", t.ogLocale);
    html = setMeta(html, "property", "og:title", t.tagline);
    html = setMeta(html, "property", "og:description", t.sub);
    html = setMeta(html, "property", "og:image", `${SITE}/og/og-${lang}.png`);
    html = setMeta(html, "property", "og:image:alt", `${t.ogImageAlt}: ${t.tagline}`);
    html = html.replace("</head>", `${alternates}</head>`);
    return html;
}

fs.writeFileSync(path.join(buildDir, "index.html"), localize("en", "/"));

for (const lang of Object.keys(translations)) {
    if (!fs.existsSync(path.join(buildDir, "og", `og-${lang}.png`))) {
        throw new Error(`localize-html: public/og/og-${lang}.png is missing, run \`npm run og-images\``);
    }
    const dir = path.join(buildDir, lang);
    fs.mkdirSync(dir, {recursive: true});
    fs.writeFileSync(path.join(dir, "index.html"), localize(lang, `/${lang}/`));
    console.log(`localize-html: wrote build/${lang}/index.html`);
}
