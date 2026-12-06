import React, { useMemo, useState, useEffect, useCallback } from "react";
import translations from "./translation.json";

const supported = Object.keys(translations);

// language from the URL first (shared links like /de/), then saved choice, then browser
function initialLang() {
  if (typeof window === "undefined") return "en";

  const fromPath = window.location.pathname.split("/")[1];
  if (supported.includes(fromPath)) return fromPath;

  try {
    const saved = localStorage.getItem("sr_lang");
    if (saved && supported.includes(saved)) return saved;
  } catch {
    // ignore
  }

  const langs = navigator.languages || [navigator.language || "en"];
  for (const candidate of langs) {
    if (!candidate) continue;
    const two = candidate.slice(0, 2).toLowerCase();
    if (supported.includes(two)) return two;
  }
  return "en";
}

export default function StopRagebait() {
  const [lang, setLang] = useState(initialLang);

  // t = translations for current language
  const t = useMemo(() => translations[lang] || translations.en, [lang]);

  // ui copy status
  const [copied, setCopied] = useState(false);

  // when language changes, update document lang, URL and localStorage
  useEffect(() => {
    document.documentElement.lang = lang;

    // keep the language in the URL so copied links get the matching preview (see scripts/localize-html.js)
    const path = `/${lang}/`;
    if (window.location.pathname !== path) {
      window.history.replaceState(null, "", path + window.location.search + window.location.hash);
    }

    try {
      localStorage.setItem("sr_lang", lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // link copy - try async clipboard first, fallback to textarea
  const copy = useCallback(async () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/${lang}/` : "";

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch (e) {
      // ignore copy errors
      console.warn("Copy failed", e);
    }
  }, [lang]);

  return (
      <main className="min-h-screen w-full bg-bg text-ink-soft transition-colors duration-300 selection:bg-bad-line">
        <header className="max-w-4xl mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="text-2xl md:text-3xl" aria-hidden>
              💥
            </div>
            <h1 className="text-base sm:text-lg md:text-xl font-extrabold tracking-tight text-ink">stopragebait.com</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <label htmlFor="sr-lang-select" className="sr-only">{t.langLabel}</label>
              <select
                  id="sr-lang-select"
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="h-11 appearance-none rounded-md border border-line bg-surface pl-3 pr-8 text-base text-ink cursor-pointer hover:border-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {supported.map((code) => (
                    <option key={code} value={code} lang={code}>{translations[code].name}</option>
                ))}
              </select>
              <Icon className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted">
                <path d="M6 9l6 6 6-6" />
              </Icon>
            </div>

            <ThemeToggle t={t} />
          </div>
        </header>

        <section className="max-w-4xl mx-auto px-6 py-10 md:py-16">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-ink">
            {t.tagline}
          </h2>
          <p className="mt-6 text-lg md:text-2xl font-light text-muted max-w-2xl leading-relaxed">
            {t.sub}
          </p>

          <div className="mt-8 flex gap-3">
            <button
                onClick={copy}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-accent px-5 font-semibold text-on-accent hover:bg-accent-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {copied ? (
                  <Icon className="h-5 w-5"><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>
              ) : (
                  <Icon className="h-5 w-5">
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15V6a2 2 0 0 1 2-2h8" />
                  </Icon>
              )}
              {copied ? t.copied : t.cta}
            </button>
          </div>

          {/* aria-live region for dom */}
          <div aria-live="polite" className="sr-only">
            {copied ? t.copiedAria || t.copied : ""}
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 grid md:grid-cols-2 gap-6 py-6">
          <Card title={<span className="text-accent">{t.whyTitle}</span>}>
            <ul className="list-disc pl-5 space-y-2.5 text-left marker:text-accent">
              {t.why.map((w, i) => (
                  <li key={i}>{w}</li>
              ))}
            </ul>
          </Card>

          <Card title={<span className="text-accent">{t.quickTitle}</span>}>
            <ul className="list-disc pl-5 space-y-2.5 marker:text-accent">
              {t.quick.map((q, i) => (
                  <li key={i}>{q}</li>
              ))}
            </ul>
          </Card>

          <Card title={<span>{t.dosTitle}</span>}>
            <Checklist items={t.dos} good />
          </Card>

          <Card title={<span>{t.dontsTitle}</span>}>
            <Checklist items={t.donts} />
          </Card>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-8">
          <h3 className="text-2xl font-bold mb-6 text-ink">{t.examplesTitle}</h3>
          <div className="grid gap-5">
            <Example bad={t.ex1bad} good={t.ex1good} t={t} />
            <Example bad={t.ex2bad} good={t.ex2good} t={t} />
            <Example bad={t.ex3bad} good={t.ex3good} t={t} />
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-8">
          <h3 className="text-2xl font-bold mb-6 text-ink">{t.ragebaitGuide.title}</h3>
          <Card className="md:!p-8">
            <p className="mb-6 text-lg font-medium text-ink">{t.ragebaitGuide.description}</p>
            <ul className="space-y-4">
              {t.ragebaitGuide.li.map((item, i) => {
                const emojis = ["🚫", "🧠", "🔍", "⚔️", "🚨", "🧘"];
                return (
                    <li key={i} className="flex items-start gap-4">
                      <span className="text-xl shrink-0 mt-0.5">{emojis[i]}</span>
                      <span dangerouslySetInnerHTML={{ __html: item.replace(/\*(.*?)\*/g, "<strong class='text-ink'>$1</strong>") }} />
                    </li>
                );
              })}
            </ul>
          </Card>
        </section>

        <section id="share" className="max-w-4xl mx-auto px-6 py-8">
          <div className="rounded-2xl border border-dashed border-line p-6">
            <p className="text-base font-semibold text-muted mb-4">🔗 {t.share}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Badge text="stopragebait.com" />
              <Badge text="#StopRagebait" />
              <Badge text="#Wutköder" />
              <Badge text="0/10 Ragebait" />
            </div>
          </div>
        </section>

        <footer className="max-w-4xl mx-auto px-6 py-12 mt-8 md:border-t border-line">
          <div className="flex flex-col md:flex-row items-start md:justify-between gap-4 mb-4">
            <div className="text-sm text-muted">{t.footerLeft}</div>
            <div className="text-sm text-muted">{t.footerRight}</div>
          </div>
          <div className="text-sm text-muted">
            You want to translate into your language? Open a <a href="https://github.com/FelixTPG/stopragebait.com" target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:no-underline font-medium">GitHub</a> pull request!
          </div>
        </footer>
      </main>
  );
}

/* --------------------------
   jsx components
   -------------------------- */

function Card({ title, children, className = "" }) {
  return (
      <div className={`rounded-2xl border border-line bg-surface p-6 shadow-card dark:shadow-none ${className}`}>
        {title && <h3 className="text-xl font-bold mb-4 text-ink">{title}</h3>}
        {children}
      </div>
  );
}

function Checklist({ items, good = false }) {
  return (
      <ul className="space-y-3">
        {items.map((it, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${good ? "bg-good-bg text-good-ink" : "bg-bad-bg text-bad-ink"}`}>
                {good ? "✓" : "✕"}
              </span>
              <span className="leading-relaxed">{it}</span>
            </li>
        ))}
      </ul>
  );
}

function Example({ bad, good, t }) {
  return (
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-bad-line bg-bad-bg p-5">
          <div className="text-sm font-semibold text-bad-ink mb-2">❌ {t.bad}</div>
          <p className="text-ink font-medium leading-relaxed">{bad}</p>
        </div>
        <div className="rounded-xl border border-good-line bg-good-bg p-5">
          <div className="text-sm font-semibold text-good-ink mb-2">✅ {t.good}</div>
          <p className="text-ink font-medium leading-relaxed">{good}</p>
        </div>
      </div>
  );
}

function Badge({ text }) {
  return (
      <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium text-ink select-none">
        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden></span>
        {text}
      </span>
  );
}

function Icon({ className = "", children }) {
  return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {children}
      </svg>
  );
}

function ThemeToggle({ t }) {
  // public/index.html sets the initial class before React loads, so there is no flash
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
      <button
          onClick={() => setDark(d => !d)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface text-ink hover:border-muted cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label={dark ? t.themeToLight : t.themeToDark}
      >
        {dark ? (
            <Icon className="h-5 w-5"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></Icon>
        ) : (
            <Icon className="h-5 w-5">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </Icon>
        )}
      </button>
  );
}
