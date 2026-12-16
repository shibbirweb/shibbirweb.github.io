import DeferredAnimations from '@/components/animations/DeferredAnimations';
import HeroName from '@/components/pages/home/HeroArea/HeroName';
import SocialIcons from '@/components/pages/home/HeroArea/SocialIcons';
import WithGridAnimatedBackgroundWrapper from '@/components/wrappers/WithGridAnimatedBackgroundWrapper';
import {
    personFamilyName,
    personGivenName,
    professionalTitle,
} from '@/config/constants';
import { zain } from '@/config/fonts';
import { cn } from '@/utils/cn';

/**
 * The home hero: the name cut through the middle with the title in the gap,
 * and the social links beneath.
 */
export default function HeroArea() {
    return (
        <DeferredAnimations>
            <WithGridAnimatedBackgroundWrapper id="hero">
                <div
                    className={cn(
                        zain.variable,
                        'font-display container mx-auto'
                    )}
                >
                    <div className="flex min-h-[100svh] w-full flex-col items-center justify-center gap-y-10 px-4 py-24 sm:gap-y-12 sm:px-8">
                        <HeroName
                            givenName={personGivenName}
                            familyName={personFamilyName}
                            title={professionalTitle}
                        />
                        <SocialIcons />
                    </div>
                </div>
            </WithGridAnimatedBackgroundWrapper>
        </DeferredAnimations>
    );
}
