export default function OgComponentsHeader() {
    return (
        <header className="mb-10">
            <div className="flex flex-wrap items-center gap-3">
                <p className="text-foreground/50 text-sm font-semibold tracking-[0.2em] uppercase">
                    Studio
                </p>
                <span className="border-foreground/10 bg-foreground/5 rounded-full border px-2.5 py-1 text-xs">
                    Development only
                </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
                OG Components
            </h1>
            <p className="text-foreground/65 mt-3 max-w-3xl">
                The original designs that have since been replaced, kept intact
                and running exactly as they shipped, so an old idea stays one
                click away.
            </p>
        </header>
    );
}
