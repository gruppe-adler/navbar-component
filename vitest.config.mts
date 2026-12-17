import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'jsdom',
        include: ['test/**/*.test.ts'],
        setupFiles: ['test/setup.ts'],
        // clicking an <a> in jsdom logs this, as it cannot navigate
        onConsoleLog: log => !log.includes('Not implemented: navigation')
    }
});
