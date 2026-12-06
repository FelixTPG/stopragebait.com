# 💥 StopRagebait.com

StopRageBait is a web app designed to help users identify, filter, and avoid rage-bait content online. It aims to be a
fun site by showing how to avoid ragebait online with a bit of sarcasm.

## 🌐 Live Site

https://stopragebait.com

---

## 🤔 What is Rage Bait?

Rage bait is content intentionally designed to provoke anger or outrage to drive engagement. StopRageBait helps users
recognize patterns and take control of their feed.

---

## 🔌 Tech Stack

* React
* Tailwind CSS
* PostCSS
* JavaScript (ES6+)

---

## 🚀 Getting Started

### Prerequisites

* Node.js (>= 18 recommended)
* npm or yarn

### Installation

```bash
git clone https://github.com/FelixTPG/stopragebait.git
cd stopragebait
npm install
```

### Development

```bash
npm start
```

Runs the app in development mode.

### Build

```bash
npm run build
```

Builds the app for production. A `postbuild` step writes one page per language (`/de/`, `/en/`, `/nl/`, `/fr/`) with
translated link-preview tags, so a shared link shows its own title and image in Discord, WhatsApp and similar apps.

### Link preview images

```bash
npm run og-images
```

Renders `public/og/og-<lang>.png` (1200×630) from each tagline with a local Chrome (set `CHROME=/path/to/chrome` if
needed). Run it after changing a tagline or adding a language and commit the images.

### Adding a language

Copy a block in `src/translation.json`, translate every key (including `ogLocale` and `ogImageAlt`), then run
`npm run og-images`.

---

## 🧭 Roadmap

* More people use this. :^)

---

## 🤝 Contributing

Contributions are welcome. Open an issue or submit a PR.

---

♥️ Inspired by https://nohello.net
