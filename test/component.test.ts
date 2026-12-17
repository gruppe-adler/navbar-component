import { beforeAll, describe, expect, it, vi } from 'vitest';
import { GradNavbar, type GradPathChangedEvent } from '../src';
import { DATA_URL_ATTRIBUTE } from '../src/constants';
import { resizeObservers } from './setup';

beforeAll(() => {
    customElements.define('grad-navbar', GradNavbar);
});

function mount (attributes: Record<string, string> = {}): { el: GradNavbar, root: ShadowRoot, nav: HTMLElement } {
    const el = document.createElement('grad-navbar') as GradNavbar;
    for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
    document.body.appendChild(el);

    const root = el.shadowRoot as ShadowRoot;
    const nav = root.querySelector('nav') as HTMLElement;
    return { el, root, nav };
}

function link (root: ShadowRoot, url: string): HTMLAnchorElement {
    return root.querySelector(`.grad-nav__links a[${DATA_URL_ATTRIBUTE}="${url}"]`) as HTMLAnchorElement;
}

describe('GradNavbar', () => {
    it('renders into an open shadow root', () => {
        const { root, nav } = mount();

        expect(nav.classList.contains('grad-nav')).toBe(true);
        expect(root.querySelector('style')?.textContent).toBeDefined();
        expect(root.querySelector('img')?.getAttribute('src')).toBeTruthy();
    });

    it('marks the active link and sub link from active-path', () => {
        const { root } = mount({ 'active-path': '/ueber-uns/struktur' });

        expect(link(root, '/ueber-uns').classList.contains('grad-nav--active')).toBe(true);
        expect(link(root, '/ueber-uns/struktur').classList.contains('grad-nav--active')).toBe(true);
        expect(link(root, '/technik').classList.contains('grad-nav--active')).toBe(false);
        expect(link(root, '/ueber-uns/historie').classList.contains('grad-nav--active')).toBe(false);
    });

    it('shows link and sub link texts for the active path', () => {
        const { root } = mount({ 'active-path': '/ueber-uns/struktur' });

        expect(root.querySelector('.grad-nav > h1')?.textContent).toBe('Über uns');
        expect(root.querySelector('.grad-nav__sub-link-bar > span')?.textContent).toBe('Struktur');
    });

    it('fills the sub link bar with the sub links of the active link', () => {
        const { el, root } = mount({ 'active-path': '/technik' });
        const bar = (): string[] => Array.from(root.querySelectorAll(`.grad-nav__sub-link-bar a[${DATA_URL_ATTRIBUTE}]`))
            .map(a => a.getAttribute(DATA_URL_ATTRIBUTE) ?? '');

        expect(bar()).toEqual(['/technik/server', '/technik/missionsbau', '/technik/modding']);

        el.setAttribute('active-path', '/home');
        expect(bar()).toEqual([]);
    });

    it('emits gradpathchanged when active-path changes', () => {
        const { el } = mount();
        const listener = vi.fn<(event: Event) => void>();
        el.addEventListener('gradpathchanged', listener);

        el.setAttribute('active-path', '/technik/modding');

        expect(listener).toHaveBeenCalledOnce();
        const event = listener.mock.calls[0][0] as GradPathChangedEvent;
        expect(event.gradPath).toBe('/technik/modding');
        expect(event.gradDisplayName).toBe('Modding');
    });

    it('uses displayName over text for the event', () => {
        const { el } = mount();
        const listener = vi.fn<(event: Event) => void>();
        el.addEventListener('gradpathchanged', listener);

        el.setAttribute('active-path', '/en');

        expect((listener.mock.calls[0][0] as GradPathChangedEvent).gradDisplayName).toBe('International');
    });

    it('changes the path when a link is clicked', () => {
        const { el, root } = mount({ 'active-path': '/home' });
        const paths: string[] = [];
        el.addEventListener('gradpathchanged', e => { paths.push((e as GradPathChangedEvent).gradPath); });

        link(root, '/technik/server').click();

        expect(el.getAttribute('active-path')).toBe('/technik/server');
        expect(paths.at(-1)).toBe('/technik/server');
        expect(link(root, '/technik').classList.contains('grad-nav--active')).toBe(true);
    });

    it('emits gradpathchanged once per click', () => {
        const { el, root } = mount({ 'active-path': '/home' });
        const listener = vi.fn<(event: Event) => void>();
        el.addEventListener('gradpathchanged', listener);

        link(root, '/kontakt').click();

        expect(listener).toHaveBeenCalledOnce();
    });

    it('lets listeners cancel the navigation of a clicked link', () => {
        const { el, root } = mount({ 'active-path': '/home' });
        el.addEventListener('gradpathchanged', e => { e.preventDefault(); });

        const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
        link(root, '/kontakt').dispatchEvent(click);

        expect(click.defaultPrevented).toBe(true);
    });

    it('does not cancel the navigation if no listener does', () => {
        const { root } = mount({ 'active-path': '/home' });

        const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
        link(root, '/kontakt').dispatchEvent(click);

        expect(click.defaultPrevented).toBe(false);
    });

    it('handles clicks on links added after construction', async () => {
        const { el, root } = mount({ 'active-path': '/home' });

        // switching to /mitspielen re-renders the sub link bar with new elements
        el.setAttribute('active-path', '/mitspielen');
        const subLink = root.querySelector(`.grad-nav__sub-link-bar a[${DATA_URL_ATTRIBUTE}="/mitspielen/checkliste"]`) as HTMLAnchorElement;

        // the MutationObserver attaching the click handler runs as a microtask
        await Promise.resolve();
        subLink.click();

        expect(el.getAttribute('active-path')).toBe('/mitspielen/checkliste');
    });

    it('toggles the sublinks-hidden class', () => {
        const { el, nav } = mount({ 'sublinks-hidden': '' });
        expect(nav.classList.contains('grad-nav--sub-links-hidden')).toBe(true);

        el.removeAttribute('sublinks-hidden');
        expect(nav.classList.contains('grad-nav--sub-links-hidden')).toBe(false);
    });

    it('copies nav-style onto the nav element', () => {
        const { el, nav } = mount({ 'nav-style': 'position: static;' });
        expect(nav.getAttribute('style')).toBe('position: static;');

        el.removeAttribute('nav-style');
        expect(nav.hasAttribute('style')).toBe(false);
    });

    it('opens and closes the menu with the menu button', () => {
        const { root, nav } = mount();
        const button = root.querySelector('nav > button') as HTMLButtonElement;

        button.click();
        expect(nav.classList.contains('grad-nav--open')).toBe(true);

        button.click();
        expect(nav.classList.contains('grad-nav--open')).toBe(false);
    });

    it('closes the menu when a link is clicked', () => {
        const { root, nav } = mount();
        (root.querySelector('nav > button') as HTMLButtonElement).click();

        link(root, '/kontakt').click();

        expect(nav.classList.contains('grad-nav--open')).toBe(false);
    });

    it('switches to small mode below the breakpoint', () => {
        const { nav } = mount();
        const observer = resizeObservers.find(o => o.targets.includes(nav));
        expect(observer).toBeDefined();

        const resize = (inlineSize: number): void => {
            observer?.callback([{ borderBoxSize: [{ inlineSize, blockSize: 72 }] }]);
        };

        resize(500);
        expect(nav.classList.contains('grad-nav--small')).toBe(true);

        resize(1200);
        expect(nav.classList.contains('grad-nav--small')).toBe(false);
    });
});
