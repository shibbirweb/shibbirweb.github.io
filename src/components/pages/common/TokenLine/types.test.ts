import { describe, expect, it } from 'vitest';
import { tokenLabel } from '@/components/pages/common/TokenLine/types';

describe('tokenLabel', () => {
    it('returns a plain token as is', () => {
        expect(tokenLabel('Rust')).toBe('Rust');
    });

    it('returns the label of a linked token', () => {
        expect(tokenLabel({ label: 'Tauri', href: 'https://tauri.app' })).toBe(
            'Tauri'
        );
    });
});
