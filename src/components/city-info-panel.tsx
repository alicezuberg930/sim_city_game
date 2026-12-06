export const CityInfoPanel = ({ population }: { population: number }) => {
    return (
        <section
            aria-label="City Info Panel"
            className="absolute left-0 top-0 z-50 min-w-44 rounded-md border border-white/10 bg-gray-950/85 p-3 text-xs text-white shadow-lg backdrop-blur"
        >
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
                <dt>Population</dt><dd>{population}</dd>
                <dt>Money</dt><dd>${'2450'.toLocaleString()}</dd>
            </dl>
        </section>
    )
}
