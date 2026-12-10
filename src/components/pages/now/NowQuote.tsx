/**
 * The line that closes the /now page. It sits on the same 21-column golden grid
 * as the cards and takes the 13-column major share, so its measure is the golden
 * section of the row; its type is set at phi times the body size (1.618rem) with
 * a matching line height.
 */
export default function NowQuote({ quote }: { quote: string }) {
    return (
        <figure className="mt-16 lg:grid lg:grid-cols-21">
            <blockquote className="text-foreground/80 border-l-2 border-emerald-500 pl-6 text-xl leading-[1.618] font-semibold italic sm:text-[1.618rem] lg:col-span-13">
                {quote}
            </blockquote>
        </figure>
    );
}
