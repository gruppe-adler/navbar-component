import { afterEach } from 'vitest';

type ResizeObserverCallbackFn = (entries: Array<Partial<ResizeObserverEntry>>) => void;

/**
 * jsdom implements neither ResizeObserver nor the CSS Font Loading API,
 * both of which the navbar uses. These are minimal stand-ins.
 */
export const resizeObservers: Array<{ callback: ResizeObserverCallbackFn, targets: Element[] }> = [];

class ResizeObserverStub {
    private readonly entry: { callback: ResizeObserverCallbackFn, targets: Element[] };

    constructor (callback: ResizeObserverCallbackFn) {
        this.entry = { callback, targets: [] };
        resizeObservers.push(this.entry);
    }

    observe (target: Element): void { this.entry.targets.push(target); }
    unobserve (): void {}
    disconnect (): void {}
}

Object.defineProperty(globalThis, 'ResizeObserver', { value: ResizeObserverStub, writable: true });
Object.defineProperty(document, 'fonts', { value: { ready: Promise.resolve() }, configurable: true });

afterEach(() => {
    document.body.innerHTML = '';
    resizeObservers.length = 0;
});
