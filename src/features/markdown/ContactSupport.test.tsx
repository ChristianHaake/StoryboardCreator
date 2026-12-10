// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContactPage from './ContactPage';
import SupportPage from './SupportPage';

afterEach(cleanup);

const CREATOR_FORMS = [
  ['Fehler melden', '69a50efc-0474-445e-8f01-66eb6b747cc1'],
  ['Funktion vorschlagen', '50d4fc51-bff4-4e21-b46e-8fd987b90d24'],
] as const;

describe('contact and support destinations', () => {
  it('renders the combined contact structure with email, feedback forms, and Creator profiles', () => {
    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Kontakt' })).toBeTruthy();
    expect(screen.getByText(/kostenloses Projekt von haak3/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'apps@haak3.de' }).getAttribute('href')).toBe(
      'mailto:apps@haak3.de',
    );
    expect(screen.getByText(/verarbeitet alles lokal in deinem Browser/)).toBeTruthy();

    for (const [name, id] of CREATOR_FORMS) {
      const link = screen.getByRole('link', { name });
      expect(link.getAttribute('href')).toBe(
        `https://haak3.atlassian.net/jira/software/form/${id}`,
      );
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }

    for (const [name, href] of [
      ['LinkedIn', 'https://www.linkedin.com/in/christianhaake/'],
      ['Instagram', 'https://www.instagram.com/_haake/'],
      ['Threads', 'https://www.threads.com/@_haake'],
    ]) {
      const link = screen.getByRole('link', { name });
      expect(link.getAttribute('href')).toBe(href);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('renders the SMC-aligned support hero, primary coffee CTA, feedback forms, and email', () => {
    const { container } = render(
      <MemoryRouter>
        <SupportPage />
      </MemoryRouter>,
    );

    expect(container.querySelector('.support-page__hero')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Unterstützen' })).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Wenn dir die App hilft, spendier mir einen Kaffee',
      }),
    ).toBeTruthy();

    const links = screen.getAllByRole('link');
    const coffee = screen.getByRole('link', { name: 'Spendier mir einen Kaffee' });
    expect(coffee.getAttribute('href')).toBe('https://www.buymeacoffee.com/Haake');
    expect(coffee.getAttribute('target')).toBe('_blank');
    expect(coffee.getAttribute('rel')).toBe('noopener noreferrer');

    expect(screen.getByText(/lädt kein Spenden-Widget/)).toBeTruthy();
    expect(screen.getByText(/unterstützt diese Arbeit freiwillig/)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Auch ohne Geld helfen' })).toBeTruthy();

    for (const [name, id] of CREATOR_FORMS) {
      const link = screen.getByRole('link', { name });
      expect(link.getAttribute('href')).toBe(
        `https://haak3.atlassian.net/jira/software/form/${id}`,
      );
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(links.indexOf(link)).toBeGreaterThan(links.indexOf(coffee));
    }
    expect(screen.getByRole('link', { name: 'apps@haak3.de' }).getAttribute('href')).toBe(
      'mailto:apps@haak3.de?subject=Storyboard-Creator',
    );
  });
});
