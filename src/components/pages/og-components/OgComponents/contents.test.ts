import { describe, expect, it } from 'vitest';
import { ogComponents } from '@/components/pages/og-components/OgComponents/contents';
import { daysLive } from '@/components/pages/og-components/OgComponents/liveSpan';

describe('ogComponents', () => {
    it('lists at least the original footer wordmark', () => {
        expect(ogComponents.map((entry) => entry.id)).toContain(
            'footer-signature-spotlight'
        );
    });

    it('gives every entry a unique kebab-case id usable as an anchor', () => {
        const ids = ogComponents.map((entry) => entry.id);

        expect(new Set(ids).size).toBe(ids.length);
        ids.forEach((id) => {
            expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        });
    });

    it('describes each entry fully and renders a real component', () => {
        ogComponents.forEach((entry) => {
            expect(entry.name.trim()).not.toBe('');
            expect(entry.formerHome.trim()).not.toBe('');
            expect(entry.description.trim()).not.toBe('');
            expect(entry.replacedBy.trim()).not.toBe('');
            expect(typeof entry.Component).toBe('function');
        });
    });

    it('dates every entry with a real span', () => {
        ogComponents.forEach((entry) => {
            expect(entry.liveFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(entry.retiredOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(daysLive(entry.liveFrom, entry.retiredOn)).not.toBeNull();
        });
    });
});
