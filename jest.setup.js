// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// The browser mocks do not apply to suites that run in the node environment
// Mock window.matchMedia
if (typeof window !== 'undefined') Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(), // deprecated
        removeListener: jest.fn(), // deprecated
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
    /**
     * @param {IntersectionObserverCallback} callback
     * @param {IntersectionObserverInit} [options]
     */
    constructor(callback, options) {
        /** @type {Element | Document | null} */
        this.root = null;
        /** @type {string} */
        this.rootMargin = '';
        /** @type {ReadonlyArray<number>} */
        this.thresholds = [];
    }
    disconnect() { }
    observe() { }
    takeRecords() {
        return [];
    }
    unobserve() { }
};

// Mock HTMLDialogElement methods
if (typeof window !== 'undefined') {
    HTMLDialogElement.prototype.showModal = jest.fn();
    HTMLDialogElement.prototype.close = jest.fn();
}

