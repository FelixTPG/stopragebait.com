import {fireEvent, getDefaultNormalizer, render, screen} from '@testing-library/react';
import App from './App';
import translations from './translation.json';

const normalizeText = getDefaultNormalizer();

test.each(Object.keys(translations))('renders the page in the language from /%s/', (lang) => {
    window.history.replaceState(null, '', `/${lang}/`);
    render(<App/>);
    const t = translations[lang];

    expect(document.documentElement).toHaveAttribute('lang', lang);
    expect(document.title).toBe(`${t.title}: ${t.tagline}`);
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('stop ragebait');
    expect(screen.getByText(t.tagline)).toBeInTheDocument();
    expect(screen.getByRole('button', {name: t.cta})).toBeInTheDocument();
    expect(screen.getByRole('combobox', {name: t.langLabel})).toHaveValue(lang);
    expect(screen.getByRole('figure', {name: t.badPostLabel})).toHaveTextContent(normalizeText(t.badPost.text));
    expect(screen.getByRole('figure', {name: t.goodPostLabel})).toHaveTextContent(normalizeText(t.goodPost.text));
    expect(screen.getByText(`stopragebait.com/${lang}`)).toBeInTheDocument();
    expect(screen.getByText(normalizeText(t.footerNote))).toBeInTheDocument();
});

test('switches from Dutch to French using the language picker', () => {
    window.history.replaceState(null, '', '/nl/');
    render(<App/>);

    fireEvent.change(screen.getByRole('combobox', {name: 'Taal'}), {target: {value: 'fr'}});

    expect(window.location.pathname).toBe('/fr/');
    expect(document.title).toBe(`${translations.fr.title}: ${translations.fr.tagline}`);
    expect(screen.getByRole('button', {name: translations.fr.themeToDark})).toBeInTheDocument();
    expect(screen.getByText('#PiègeÀColère')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'GitHub'}).closest('p')).toHaveTextContent(
        normalizeText(translations.fr.footerCredits.replace(/[{}]/g, ''))
    );
});
