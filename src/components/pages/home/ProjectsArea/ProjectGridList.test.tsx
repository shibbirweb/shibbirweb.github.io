import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProjectGridList from '@/components/pages/home/ProjectsArea/ProjectGridList';

describe('ProjectGridList', () => {
    it('renders the cards inside a list with the caller class', () => {
        render(
            <ProjectGridList className="grid grid-cols-3 gap-4">
                <li>Split Plan</li>
                <li>Flow Trace</li>
            </ProjectGridList>
        );

        expect(screen.getByRole('list')).toHaveClass(
            'grid',
            'grid-cols-3',
            'gap-4'
        );
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });
});
