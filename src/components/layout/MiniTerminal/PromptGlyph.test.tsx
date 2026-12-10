import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PromptGlyph from '@/components/layout/MiniTerminal/PromptGlyph';

describe('PromptGlyph', () => {
    it('draws >_ hidden from assistive technology', () => {
        const { container } = render(<PromptGlyph />);
        const glyph = container.firstElementChild!;

        expect(glyph.textContent).toBe('>_');
        expect(glyph).toHaveAttribute('aria-hidden', 'true');
    });

    it('puts the caret class on the underscore only', () => {
        const { container } = render(
            <PromptGlyph
                className="glyph"
                caretClassName="caret"
            />
        );

        expect(container.firstElementChild).toHaveClass('glyph');
        expect(container.querySelector('.caret')?.textContent).toBe('_');
    });
});
