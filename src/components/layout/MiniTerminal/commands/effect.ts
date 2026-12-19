import type {
    TerminalCommand,
    TerminalLine,
} from '@/components/layout/MiniTerminal/types';
import {
    noPageEffect,
    pageEffectList,
} from '@/components/animations/PageEffects/contents';
import {
    isPageEffectChoice,
    pageEffectChoices,
} from '@/components/animations/PageEffects/pageEffect';
import {
    commandSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';

const usageLine: TerminalLine = [
    textSegment('Usage: '),
    ...pageEffectChoices.flatMap((choice, index) => [
        ...(index === 0 ? [] : [textSegment(' ')]),
        commandSegment(`effect ${choice}`),
    ]),
];

/** One line per choice: the command to pick it, and what it does. */
const choiceLines: TerminalLine[] = [
    ...pageEffectList.map((effect) => [
        commandSegment(`effect ${effect.name}`),
        textSegment(`  ${effect.description}`, 'muted'),
    ]),
    [
        commandSegment(`effect ${noPageEffect}`),
        textSegment('  no effect', 'muted'),
    ],
];

const reducedMotionNote: TerminalLine = [
    textSegment(
        'Your device asks for reduced motion, so effects stay off here.',
        'muted'
    ),
];

/**
 * Shows or switches the page effect: one of the effects in `pageEffectList`
 * (each comes on by itself in its months) or none. The switch works in any
 * month and holds for the rest of the visit, but is not saved: a refresh goes
 * back to the calendar. So `effect winter` brings the snow in summer and
 * `effect none` clears it away in December, until the next refresh. A device
 * asking for reduced motion keeps every effect off, and the command says so.
 */
export const effectCommand: TerminalCommand = {
    name: 'effect',
    aliases: ['effects'],
    usage: `effect [${pageEffectChoices.join('|')}]`,
    description: 'Show or switch the page effect',
    run: (args, { pageEffect, prefersReducedMotion }) => {
        const argument = args[0]?.toLowerCase();

        if (argument === undefined) {
            return {
                lines: [
                    [
                        textSegment('Current effect: '),
                        textSegment(
                            prefersReducedMotion ? noPageEffect : pageEffect,
                            'accent'
                        ),
                    ],
                    ...(prefersReducedMotion ? [reducedMotionNote] : []),
                    ...choiceLines,
                ],
            };
        }

        if (!isPageEffectChoice(argument)) {
            return {
                lines: [
                    [
                        textSegment(
                            `effect: unknown effect: ${argument}`,
                            'error'
                        ),
                    ],
                    usageLine,
                ],
            };
        }

        // A device asking for reduced motion keeps every effect off, so
        // there is nothing to switch on.
        if (argument !== noPageEffect && prefersReducedMotion) {
            return { lines: [reducedMotionNote] };
        }

        return {
            lines: [
                [
                    textSegment('Effect set to '),
                    textSegment(argument, 'accent'),
                ],
            ],
            effect: { type: 'pageEffect', pageEffect: argument },
        };
    },
};
