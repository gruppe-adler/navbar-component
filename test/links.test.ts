import { describe, expect, it } from 'vitest';
import { BASE_URL, DATA_URL_ATTRIBUTE } from '../src/constants';
import { type GradLink, links, renderLink, renderSubLink } from '../src/links';

function parse (html: string): HTMLElement {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    return template.content.firstElementChild as HTMLElement;
}

describe('links', () => {
    it('uses unique, root-relative urls', () => {
        const urls = links.map(l => l.url);

        expect(new Set(urls).size).toBe(urls.length);
        for (const url of urls) expect(url).toMatch(/^\/[a-z-]+$/);
    });

    it('uses unique, root-relative urls for sub links of each link', () => {
        for (const { subLinks } of links) {
            if (subLinks === undefined) continue;
            const urls = subLinks.map(l => l.url);

            expect(new Set(urls).size).toBe(urls.length);
            for (const url of urls) expect(url).toMatch(/^\/[a-z-]+$/);
        }
    });
});

describe('renderSubLink', () => {
    const parent: GradLink = { text: 'Technik', url: '/technik' };

    it('links to the sub page on the main site', () => {
        const a = parse(renderSubLink(parent, { text: 'Server', url: '/server' })).querySelector('a');

        expect(a?.getAttribute('href')).toBe(`${BASE_URL}/technik/server`);
        expect(a?.getAttribute(DATA_URL_ATTRIBUTE)).toBe('/technik/server');
        expect(a?.textContent).toBe('Server');
    });

    it('prefers the external url of the parent link', () => {
        const external: GradLink = { ...parent, externalURL: 'https://example.com' };
        const a = parse(renderSubLink(external, { text: 'Server', url: '/server' })).querySelector('a');

        expect(a?.getAttribute('href')).toBe('https://example.com/server');
        expect(a?.getAttribute(DATA_URL_ATTRIBUTE)).toBe('/technik/server');
    });
});

describe('renderLink', () => {
    it('renders a link without sub links', () => {
        const li = parse(renderLink({ text: 'Home', url: '/home' }));
        const a = li.querySelector('a');

        expect(li.classList.contains('grad-nav__link-wrapper')).toBe(true);
        expect(a?.getAttribute('href')).toBe(`${BASE_URL}/home`);
        expect(a?.getAttribute(DATA_URL_ATTRIBUTE)).toBe('/home');
        expect(li.querySelector('.grad-nav__sub-links')).toBeNull();
    });

    it('renders an external link', () => {
        const a = parse(renderLink({ text: 'Wiki', url: '/wiki', externalURL: 'https://wiki.example.com' })).querySelector('a');

        expect(a?.getAttribute('href')).toBe('https://wiki.example.com');
        expect(a?.getAttribute(DATA_URL_ATTRIBUTE)).toBe('/wiki');
    });

    it('renders all sub links', () => {
        const li = parse(renderLink({
            text: 'Technik',
            url: '/technik',
            subLinks: [{ text: 'Server', url: '/server' }, { text: 'Modding', url: '/modding' }]
        }));

        const subLinks = Array.from(li.querySelectorAll('.grad-nav__sub-links a'));
        expect(subLinks.map(a => a.getAttribute(DATA_URL_ATTRIBUTE))).toEqual(['/technik/server', '/technik/modding']);
    });
});
