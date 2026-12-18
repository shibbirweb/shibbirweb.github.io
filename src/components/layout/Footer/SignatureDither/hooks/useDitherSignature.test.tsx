import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDitherSignature } from '@/components/layout/Footer/SignatureDither/hooks/useDitherSignature';
import { startDitherSignature } from '@/components/layout/Footer/SignatureDither/startDitherSignature';

vi.mock(
    '@/components/layout/Footer/SignatureDither/startDitherSignature',
    () => ({
        startDitherSignature: vi.fn(),
    })
);
const mockedStart = vi.mocked(startDitherSignature);

/**
 * Replaces the test setup's inert IntersectionObserver with one the test
 * drives; the returned function reports the footer entering or leaving the
 * margin around the viewport.
 */
function stubIntersectionObserver() {
    let reportIntersection: (isIntersecting: boolean) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            constructor(callback: IntersectionObserverCallback) {
                reportIntersection = (isIntersecting) =>
                    callback(
                        [{ isIntersecting } as IntersectionObserverEntry],
                        this as unknown as IntersectionObserver
                    );
            }
            observe() {}
            disconnect = disconnect;
        }
    );
    return {
        report: (isIntersecting: boolean) => reportIntersection(isIntersecting),
        disconnect,
    };
}

function renderDitherHook() {
    const canvas = document.createElement('canvas');
    const surface = document.createElement('div');
    const hook = renderHook(() =>
        useDitherSignature({ current: canvas }, { current: surface })
    );
    return { ...hook, canvas, surface };
}

describe('useDitherSignature', () => {
    const stopDither = vi.fn();

    beforeEach(() => {
        stopDither.mockReset();
        mockedStart.mockReset();
        mockedStart.mockReturnValue(stopDither);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('waits for the footer to near the viewport before starting', () => {
        const intersection = stubIntersectionObserver();
        const { canvas, surface } = renderDitherHook();

        intersection.report(false);
        expect(mockedStart).not.toHaveBeenCalled();

        intersection.report(true);
        expect(mockedStart).toHaveBeenCalledTimes(1);
        expect(mockedStart).toHaveBeenCalledWith(canvas, surface);
        expect(intersection.disconnect).toHaveBeenCalled();
    });

    it('stops the dither when unmounted', () => {
        const intersection = stubIntersectionObserver();
        const { unmount } = renderDitherHook();
        intersection.report(true);

        unmount();

        expect(stopDither).toHaveBeenCalledTimes(1);
    });

    it('never starts when unmounted before the footer nears', () => {
        const intersection = stubIntersectionObserver();
        const { unmount } = renderDitherHook();

        unmount();

        expect(intersection.disconnect).toHaveBeenCalled();
        expect(mockedStart).not.toHaveBeenCalled();
    });

    it('starts at once where IntersectionObserver is missing', () => {
        vi.stubGlobal('IntersectionObserver', undefined);
        const { unmount } = renderDitherHook();

        expect(mockedStart).toHaveBeenCalledTimes(1);
        unmount();
        expect(stopDither).toHaveBeenCalledTimes(1);
    });

    it('copes with a canvas that cannot draw', () => {
        mockedStart.mockReturnValue(null);
        const intersection = stubIntersectionObserver();
        const { unmount } = renderDitherHook();
        intersection.report(true);

        expect(() => unmount()).not.toThrow();
    });
});
