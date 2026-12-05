import ChevronIcon from '@/components/icons/chevron';
import { monoTextClassName } from '@/components/pages/common/monoText';
import styles from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/DescriptionToggle/DescriptionToggle.module.css';
import { cn } from '@/utils/cn';

/**
 * The compact mono "Read more" / "Read less" button under a clamped project
 * description, tinted with the card's hue so it reads as clickable. Its
 * accessible name starts with the visible words and adds the project name, so
 * every card's toggle is told apart by screen readers.
 */
export default function DescriptionToggle({
    projectName,
    descriptionId,
    open,
    onToggle,
}: {
    projectName: string;
    descriptionId: string;
    open: boolean;
    onToggle: () => void;
}) {
    const actionLabel = open ? 'Read less' : 'Read more';

    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={`${actionLabel} of the ${projectName} description`}
            aria-expanded={open}
            aria-controls={descriptionId}
            className={cn(
                monoTextClassName,
                styles.toggle,
                'focus-ring mt-1 inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-sm text-xs'
            )}
        >
            {actionLabel}
            <ChevronIcon
                aria-hidden="true"
                className={cn(
                    'size-3.5 transition-transform duration-300',
                    !open && 'rotate-180'
                )}
            />
        </button>
    );
}
