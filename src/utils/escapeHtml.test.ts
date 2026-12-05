import { describe, expect, it } from 'vitest';
import { escapeHtml } from '@/utils/escapeHtml';

describe('escapeHtml', () => {
    it('escapes ampersands and angle brackets', () => {
        expect(escapeHtml('a < b && c > d')).toBe(
            'a &lt; b &amp;&amp; c &gt; d'
        );
    });

    it('escapes an ampersand before the entities it creates', () => {
        expect(escapeHtml('&lt;')).toBe('&amp;lt;');
    });

    it('leaves plain text alone', () => {
        expect(escapeHtml('plain text')).toBe('plain text');
    });
});
