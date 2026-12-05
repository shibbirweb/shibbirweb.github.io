// jsdom has no layout, so a component that sizes itself from a ResizeObserver
// never gets a width. This stand-in reports a fixed content width as soon as an
// element is observed, the way a browser reports the first measurement.

/**
 * Replaces the global ResizeObserver with one that reports `width` for every
 * observed element. Returns a function that puts the original back.
 */
export function stubResizeObserverWidth(width: number): () => void {
    const original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
        private readonly callback: ResizeObserverCallback;

        constructor(callback: ResizeObserverCallback) {
            this.callback = callback;
        }

        observe(target: Element) {
            this.callback(
                [
                    {
                        target,
                        contentRect: { width } as DOMRectReadOnly,
                    } as ResizeObserverEntry,
                ],
                this as unknown as ResizeObserver
            );
        }

        unobserve() {}

        disconnect() {}
    } as unknown as typeof ResizeObserver;

    return () => {
        globalThis.ResizeObserver = original;
    };
}
