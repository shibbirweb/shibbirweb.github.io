import ShinyTextAnimation from '@/components/animations/ShinyTextAnimation';
import DitherName from '@/components/pages/home/HeroArea/HeroName/DitherName';
import styles from '@/components/pages/home/HeroArea/HeroName/HeroName.module.css';
import RubberName from '@/components/pages/home/HeroArea/HeroName/RubberName';

interface HeroNameProps {
    givenName: string;
    familyName: string;
    title: string;
}

/**
 * The hero name as plain, large type on the page, with nothing behind it, but
 * every letter is rubbery: grab one and pull it, and it springs back home
 * with a wobble, by mouse or by finger. The shine sweeps across the
 * letters, as on the original hero; otherwise nothing moves until someone
 * points at the name, which DitherName thins into a fine dither there. The
 * title sits underneath, ending where the name ends.
 */
export default function HeroName({
    givenName,
    familyName,
    title,
}: HeroNameProps) {
    return (
        <div
            data-hero-stage=""
            className={styles.stage}
        >
            <DitherName />
            <div className={styles.lockup}>
                <ShinyTextAnimation className={styles.shine}>
                    <RubberName name={`${givenName} ${familyName}`} />
                </ShinyTextAnimation>
                <p className={styles.title}>{title}</p>
            </div>
        </div>
    );
}
