const messages = [
  "Complimentary shipping on orders over $250",
  "Season 03 — Now available",
  "Returns extended through the holidays",
  "Members receive early access to new drops",
];

export function AnnouncementBar() {
  const loop = [...messages, ...messages];
  return (
    <div className="border-b border-border bg-foreground text-background overflow-hidden">
      <div className="flex whitespace-nowrap marquee-track">
        {loop.map((m, i) => (
          <span
            key={i}
            className="eyebrow inline-flex items-center px-10 py-2.5 text-[10px]"
          >
            {m}
            <span className="ml-10 opacity-40">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}
