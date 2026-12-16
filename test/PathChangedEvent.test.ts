import { describe, expect, it } from 'vitest';
import GradPathChangedEvent from '../src/PathChangedEvent';

describe('GradPathChangedEvent', () => {
    it('carries path and display name', () => {
        const event = new GradPathChangedEvent('/technik/server', 'Server');

        expect(event.type).toBe('gradpathchanged');
        expect(event.gradPath).toBe('/technik/server');
        expect(event.gradDisplayName).toBe('Server');
    });

    it('is always cancelable', () => {
        expect(new GradPathChangedEvent('/', '').cancelable).toBe(true);
        expect(new GradPathChangedEvent('/', '', { cancelable: false }).cancelable).toBe(true);
    });

    it('passes other event options through', () => {
        expect(new GradPathChangedEvent('/', '', { bubbles: true }).bubbles).toBe(true);
    });
});
