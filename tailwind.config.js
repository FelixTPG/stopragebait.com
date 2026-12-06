/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            // project palette, values in src/index.css
            colors: {
                bg: "var(--bg)",
                surface: "var(--surface)",
                ink: "var(--ink)",
                "ink-soft": "var(--ink-soft)",
                muted: "var(--muted)",
                line: "var(--line)",
                accent: "var(--accent)",
                "accent-hover": "var(--accent-hover)",
                "on-accent": "var(--on-accent)",
                "bad-bg": "var(--bad-bg)",
                "bad-line": "var(--bad-line)",
                "bad-ink": "var(--bad-ink)",
                "good-bg": "var(--good-bg)",
                "good-line": "var(--good-line)",
                "good-ink": "var(--good-ink)",
                footer: "var(--footer)",
            },
            boxShadow: {
                card: "0 1px 2px rgba(4, 20, 58, 0.04), 0 10px 30px -14px rgba(4, 20, 58, 0.14)",
            },
        },
    },
    darkMode: "class",
    plugins: [],
};
