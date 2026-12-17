'use client';

import { useRef } from 'react';
import { useRubberLetters } from '@/components/pages/home/HeroArea/HeroName/hooks/useRubberLetters';
import styles from '@/components/pages/home/HeroArea/HeroName/HeroName.module.css';

// Trims the heading's line box to the capitals and baseline, so the title can
// sit close under the letters, as on the original hero. Kept as a plain string
// because cn()/tailwind-merge collapses the pair.
const capTrim = 'text-box-trim-trim-both text-box-edge-cap-alphabetic';

interface RubberNameProps {
    name: string;
}

/**
 * The heading with rubbery letters: every letter is its own inline-block that
 * useRubberLetters lets you grab and pull (mouse or finger), springing back
 * home. The space between the words stays plain text, so the heading's text
 * is the name; the aria-label keeps screen readers from spelling it out,
 * since Chrome reads each inline-block letter as its own word.
 */
export default function RubberName({ name }: RubberNameProps) {
    const nameRef = useRef<HTMLHeadingElement>(null);
    useRubberLetters(nameRef);

    return (
        <h1
            ref={nameRef}
            aria-label={name}
            className={`${styles.name} ${capTrim}`}
        >
            {[...name].map((character, position) => {
                if (character === ' ') {
                    return ' ';
                }
                return (
                    <span
                        key={position}
                        data-letter=""
                        className={styles.letter}
                    >
                        {character}
                    </span>
                );
            })}
        </h1>
    );
}
