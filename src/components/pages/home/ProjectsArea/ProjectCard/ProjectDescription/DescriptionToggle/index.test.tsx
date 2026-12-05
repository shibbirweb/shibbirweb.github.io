import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DescriptionToggle from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/DescriptionToggle';

function renderToggle(open: boolean, onToggle = vi.fn()) {
    render(
        <DescriptionToggle
            projectName="Split Plan"
            descriptionId="split-plan-description"
            open={open}
            onToggle={onToggle}
        />
    );
    return onToggle;
}

describe('DescriptionToggle', () => {
    it('offers to read more while the description is clamped', () => {
        renderToggle(false);

        const toggle = screen.getByRole('button', {
            name: 'Read more of the Split Plan description',
        });
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('offers to read less once the description is open', () => {
        renderToggle(true);

        const toggle = screen.getByRole('button', {
            name: 'Read less of the Split Plan description',
        });
        expect(toggle).toHaveAttribute('aria-expanded', 'true');
    });

    it('points at the description it controls', () => {
        renderToggle(false);

        expect(screen.getByRole('button')).toHaveAttribute(
            'aria-controls',
            'split-plan-description'
        );
    });

    it('shows only the action, keeping the project name for screen readers', () => {
        renderToggle(false);

        expect(screen.getByRole('button')).toHaveTextContent(/^Read more$/);
    });

    it('hides its chevron from assistive tech', () => {
        renderToggle(false);

        expect(screen.getByRole('button').querySelector('svg')).toHaveAttribute(
            'aria-hidden',
            'true'
        );
    });

    it('calls onToggle when pressed', async () => {
        const user = userEvent.setup();
        const onToggle = renderToggle(false);

        await user.click(screen.getByRole('button'));

        expect(onToggle).toHaveBeenCalledTimes(1);
    });
});
