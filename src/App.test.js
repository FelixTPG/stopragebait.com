import {render, screen} from '@testing-library/react';
import App from './App';
import translations from './translation.json';

test('renders the wordmark, tagline and copy button in the language from the URL', () => {
    window.history.replaceState(null, '', '/de/');
    render(<App/>);
    expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('stop ragebait');
    expect(screen.getByText(translations.de.tagline)).toBeInTheDocument();
    expect(screen.getByRole('button', {name: translations.de.cta})).toBeInTheDocument();
});
