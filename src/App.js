import React, {useMemo, useState, useEffect, useCallback} from "react";
import translations from "./translation.json";

const supported = Object.keys(translations);
const footerLinks = {
    "{GitHub}": "https://github.com/FelixTPG/stopragebait.com",
    "{nohello.net}": "https://nohello.net",
};

// url (shared links) > saved choice > browser language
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

    // t = translations for current language, english for missing keys
    const t = useMemo(() => ({...translations.en, ...translations[lang]}), [lang]);

    // marks english fallback texts for screen readers
    const fallbackLang = (key) => (key in translations[lang] ? undefined : "en");

    // ui copy status
    const [copied, setCopied] = useState(false);

    // when language changes, update document lang, url and localStorage
    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = `${t.title}: ${t.tagline}`;

        // copied links keep the language, so the link preview matches
        const path = `/${lang}/`;
        if (window.location.pathname !== path) {
            window.history.replaceState(null, "", path + window.location.search + window.location.hash);
        }

        try {
            localStorage.setItem("sr_lang", lang);
        } catch {
            // ignore
        }
    }, [lang, t]);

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
        <div className="min-h-screen w-full bg-bg text-ink-soft transition-colors duration-300 selection:bg-bad-line">
            <header className="max-w-5xl mx-auto px-4 md:px-6 pt-8 md:pt-12 flex items-center justify-between gap-2">
                <a href={`/${lang}/`} className="flex items-center gap-2 md:gap-3 text-ink">
                    <span className="text-2xl md:text-3xl" aria-hidden>💥</span>
                    <span
                        className="text-base sm:text-lg md:text-xl font-extrabold tracking-tight">stopragebait.com</span>
                </a>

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
                        <Icon
                            className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted">
                            <path d="M6 9l6 6 6-6"/>
                        </Icon>
                    </div>

                    <ThemeToggle t={t}/>
                </div>
            </header>

            <main>
                <section className="max-w-5xl mx-auto px-4 md:px-6 pt-14 pb-12 md:pt-28 md:pb-24">
                    <h1 className="text-6xl sm:text-7xl md:text-8xl font-extrabold tracking-tight leading-none text-ink">
                        stop{" "}
                        <span
                            className="line-through decoration-accent decoration-[6px] md:decoration-[10px]">ragebait</span>
                    </h1>
                    <p className="mt-4 text-xl md:text-2xl font-light text-muted">{t.tagline}</p>

                    <p lang={fallbackLang("lead")}
                       className="mt-10 md:mt-16 max-w-4xl text-2xl md:text-4xl font-light leading-snug md:leading-tight text-ink">
                        {t.lead}
                    </p>

                    <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                        <button
                            onClick={copy}
                            className="inline-flex h-12 shrink-0 self-start items-center gap-2 rounded-md bg-accent px-5 font-semibold text-on-accent hover:bg-accent-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                        >
                            {copied ? (
                                <Icon className="h-5 w-5">
                                    <path d="M5 12.5l4.5 4.5L19 7.5"/>
                                </Icon>
                            ) : (
                                <Icon className="h-5 w-5">
                                    <rect x="9" y="9" width="11" height="11" rx="2"/>
                                    <path d="M5 15V6a2 2 0 0 1 2-2h8"/>
                                </Icon>
                            )}
                            {copied ? t.copied : t.cta}
                        </button>
                        <p className="max-w-xl text-base leading-relaxed text-muted">{t.sub}</p>
                    </div>

                    {/* aria-live region for dom */}
                    <div aria-live="polite" className="sr-only">
                        {copied ? t.copiedAria || t.copied : ""}
                    </div>
                </section>

                <ExampleSection
                    title={t.badTitle}
                    post={t.badPost}
                    postLabel={t.badPostLabel}
                    statsLabels={t.statsLabels}
                    text={t.badText}
                    listTitle={t.badListTitle}
                    items={t.donts}
                    outro={t.badOutro}
                    lang={fallbackLang("badPost")}
                    listLang={fallbackLang("donts") || lang}
                />

                <ExampleSection
                    title={t.goodTitle}
                    post={t.goodPost}
                    postLabel={t.goodPostLabel}
                    statsLabels={t.statsLabels}
                    text={t.goodText}
                    listTitle={t.goodListTitle}
                    items={t.dos}
                    outro={t.goodOutro}
                    lang={fallbackLang("goodPost")}
                    listLang={fallbackLang("dos") || lang}
                    good
                />

                <section
                    className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16 grid gap-10 md:grid-cols-[3fr_2fr] md:gap-8 items-start">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold mb-5 text-ink"><span
                            aria-hidden>🛡️</span> {t.ragebaitGuide.title}</h2>
                        <Card>
                            <p className="mb-5 text-lg font-medium text-ink">{t.ragebaitGuide.description}</p>
                            <ul className="space-y-4">
                                {t.ragebaitGuide.li.map((item, i) => {
                                    const emojis = ["🚫", "🧠", "🔍", "⚔️", "🚨", "🧘"];
                                    return (
                                        <li key={i} className="flex items-start gap-4">
                                            <span className="text-xl shrink-0 mt-0.5" aria-hidden>{emojis[i]}</span>
                                            <span><Rich text={item}/></span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </Card>
                    </div>

                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold mb-5 text-ink"><span
                            aria-hidden>🤔</span> {t.quickTitle}</h2>
                        <Card>
                            <ul className="list-disc pl-5 space-y-3 marker:text-accent">
                                {t.quick.map((q, i) => (
                                    <li key={i}>{q}</li>
                                ))}
                            </ul>
                        </Card>
                    </div>
                </section>

                <section id="share" className="max-w-5xl mx-auto px-4 md:px-6 pt-8 pb-4">
                    <p lang={fallbackLang("footerNote")}
                       className="mb-6 text-lg text-ink-soft max-w-2xl">{t.footerNote}</p>
                    <div className="rounded-2xl border border-dashed border-line p-6">
                        <p className="text-base font-semibold text-muted mb-4">🔗 {t.share}</p>
                        <div className="flex flex-wrap items-center gap-3">
                            <Badge text="stopragebait.com"/>
                            <Badge text="#StopRagebait"/>
                            <Badge text={t.shareHashtag}/>
                            <Badge text="0/10 Ragebait"/>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="bg-gradient-to-b from-bg to-footer">
                <div className="max-w-5xl mx-auto px-4 md:px-6 pt-8 pb-12 md:pt-10 md:pb-16 space-y-4 text-muted">
                    <div className="flex flex-col md:flex-row md:justify-between gap-2 text-sm">
                        <span>{t.footerLeft}</span>
                        <span>{t.footerRight}</span>
                    </div>
                    <p lang={fallbackLang("footerCredits")} className="text-sm">
                        {t.footerCredits.split(/(\{GitHub\}|\{nohello\.net\})/g).map((part, i) => footerLinks[part] ? (
                            <a key={i} href={footerLinks[part]} target="_blank" rel="noopener noreferrer"
                               className="text-accent underline underline-offset-2 hover:no-underline font-medium">
                                {part.slice(1, -1)}
                            </a>
                        ) : part)}
                    </p>
                </div>
            </footer>
        </div>
    );
}

/* --------------------------
   jsx components
   -------------------------- */

// listLang is separate: dos/donts can be translated while the rest is an english fallback
function ExampleSection({
                            title,
                            post,
                            postLabel,
                            statsLabels,
                            text,
                            listTitle,
                            items,
                            outro,
                            lang,
                            listLang,
                            good = false
                        }) {
    return (
        <section lang={lang}
                 className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16 grid gap-8 md:grid-cols-[5fr_6fr] md:gap-14 items-start">
            <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-5 text-ink">{title}</h2>
                <Post post={post} label={postLabel} statsLabels={statsLabels}/>
            </div>

            <div className="md:pt-16 space-y-5 text-lg leading-relaxed">
                {text.map((p, i) => <p key={i}><Rich text={p}/></p>)}
                <p className="font-semibold text-ink">{listTitle}</p>
                <div lang={listLang}>
                    <Checklist items={items} good={good}/>
                </div>
                <p className="pt-2 text-xl text-ink"><Rich text={outro}/></p>
            </div>
        </section>
    );
}

// fictional post, no real platform branding
function Post({post, label, statsLabels}) {
    return (
        <figure className="rounded-2xl border border-line bg-surface p-5 shadow-card dark:shadow-none"
                aria-label={label}>
            <div className="flex items-start gap-3">
                <Avatar name={post.author}/>
                <div className="min-w-0 flex-1">
                    <PostMeta author={post.author} handle={post.handle} time={post.time}/>
                    <p className="mt-1 text-ink leading-relaxed">{post.text}</p>
                </div>
            </div>

            <div className="mt-4 flex items-center gap-6 border-b border-line pb-4 pl-[3.25rem] text-sm text-muted">
                <Stat label={statsLabels[0]} value={post.stats[0]}>
                    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
                </Stat>
                <Stat label={statsLabels[1]} value={post.stats[1]}>
                    <path d="M17 2l4 4-4 4"/>
                    <path d="M3 11V9a3 3 0 0 1 3-3h15"/>
                    <path d="M7 22l-4-4 4-4"/>
                    <path d="M21 13v2a3 3 0 0 1-3 3H3"/>
                </Stat>
                <Stat label={statsLabels[2]} value={post.stats[2]}>
                    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>
                </Stat>
            </div>

            <ul className="mt-4 space-y-4">
                {post.replies.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 pl-[3.25rem]">
                        <Avatar name={r.author} small/>
                        <div className="min-w-0 flex-1 text-[0.95rem]">
                            <PostMeta author={r.author} handle={r.handle}/>
                            <p className={r.link ? "text-accent underline underline-offset-2" : "text-ink-soft"}>{r.text}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </figure>
    );
}

function PostMeta({author, handle, time}) {
    return (
        <div className="flex flex-wrap items-baseline gap-x-1.5 text-sm">
            <span className="font-bold text-ink">{author}</span>
            <span className="text-muted">{handle}</span>
            {time && <span className="text-muted">· {time}</span>}
        </div>
    );
}

function Stat({label, value, children}) {
    return (
        <span className="inline-flex items-center gap-1.5">
        <Icon className="h-4 w-4">{children}</Icon>
        <span><span className="sr-only">{label}: </span>{value}</span>
      </span>
    );
}

const avatarColors = {
    Kevin: "#e8590c",
    Sabine: "#7048e8",
    Tom: "#1c7ed6",
    Lea: "#2b8a3e",
};

function Avatar({name, small = false}) {
    return (
        <span
            className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${small ? "h-8 w-8 text-sm" : "h-10 w-10"}`}
            style={{backgroundColor: avatarColors[name] || "#5d6578"}}
            aria-hidden
        >
        {name.charAt(0)}
      </span>
    );
}

// *bold* in translations, without dangerouslySetInnerHTML
function Rich({text}) {
    return text.split(/\*(.+?)\*/g).map((part, i) =>
        i % 2 === 1 ? <strong key={i} className="font-semibold text-ink">{part}</strong> : part
    );
}

function Card({title, children, className = ""}) {
    return (
        <div className={`rounded-2xl border border-line bg-surface p-6 shadow-card dark:shadow-none ${className}`}>
            {title && <h3 className="text-xl font-bold mb-4 text-ink">{title}</h3>}
            {children}
        </div>
    );
}

function Checklist({items, good = false}) {
    return (
        <ul className="space-y-3">
            {items.map((it, i) => (
                <li key={i} className="flex items-start gap-3">
              <span
                  className={`mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${good ? "bg-good-bg text-good-ink" : "bg-bad-bg text-bad-ink"}`}>
                {good ? "✓" : "✕"}
              </span>
                    <span>{it}</span>
                </li>
            ))}
        </ul>
    );
}

function Badge({text}) {
    return (
        <span
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium text-ink select-none">
        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden></span>
            {text}
      </span>
    );
}

function Icon({className = "", children}) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {children}
        </svg>
    );
}

function ThemeToggle({t}) {
    // initial class is set in public/index.html (no flash on load)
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
                <Icon className="h-5 w-5">
                    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>
                </Icon>
            ) : (
                <Icon className="h-5 w-5">
                    <circle cx="12" cy="12" r="4"/>
                    <path
                        d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
                </Icon>
            )}
        </button>
    );
}
