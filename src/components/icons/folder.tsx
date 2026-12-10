import { cn } from '@/utils/cn';

/** A filled macOS-style folder: a blue body with a lighter tab. */
export default function Folder({
    className,
    ...rest
}: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            className={cn('size-5', className)}
            viewBox="0 0 24 20"
            xmlns="http://www.w3.org/2000/svg"
            {...rest}
        >
            <path
                d="M2 3.5A1.5 1.5 0 0 1 3.5 2h5.4c.5 0 .9.2 1.2.6L11.5 4.5H2z"
                fill="#5BB0F4"
            />
            <rect
                x="1"
                y="4"
                width="22"
                height="14.5"
                rx="1.8"
                fill="#1E8FE8"
            />
            <rect
                x="1"
                y="5.5"
                width="22"
                height="13"
                rx="1.8"
                fill="#45A6F2"
            />
        </svg>
    );
}
