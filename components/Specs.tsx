const specs = [
  ["Outside", "40 × 40 × 40 cm"],
  ["Inside", "35 × 35 × 35 cm"],
  ["Panels", "2.5 cm thick"],
  ["Door", "1.8 cm, with vent slots"],
  ["Stack", "6 across, 4 high, numbered 01 to 24"],
  ["Overall", "2.46 m wide, 1.75 m tall"],
  ["Platform", "15 cm high"],
  ["Access", "School ID tap zone on every door"],
];

const parts = [
  ["Top panel", "400 × 400 × 25", 1, 24, "4 stacking pins on top"],
  ["Bottom panel", "400 × 400 × 25", 1, 24, "4 holes for the pins"],
  ["Side panel", "350 × 350 × 25", 2, 48, "Left and right"],
  ["Back panel", "350 × 350 × 25", 1, 24, "Solid"],
  ["Door", "346 × 346 × 18", 1, 24, "Vent slots, locker number"],
  ["Hinge", "", 2, 48, "Left side of the door"],
  ["Door handle", "100 long", 1, 24, "Right side of the door"],
  ["ID tap zone", "43 × 60", 1, 24, "Where the School ID is tapped"],
  ["Rubber helmet mat", "340 × 340 × 8", 1, 24, "Floor of the box"],
  ["Platform", "2460 × 460 × 150", "", 1, "Holds the whole stack"],
] as const;

function Blueprint() {
  return (
    <svg viewBox="0 0 640 640" className="h-auto w-full" role="img" aria-label="Front view of one LOCKIT box with dimensions in centimetres">
      <defs>
        <marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </marker>
        <pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="rgba(92,82,61,0.18)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="640" fill="var(--concrete)" />
      <rect width="640" height="640" fill="url(#bp-grid)" />
      <g transform="translate(130,70)" stroke="currentColor" fill="none" strokeWidth="2">
        <rect x="-15" y="420" width="450" height="80" fill="rgba(92,82,61,0.08)" />
        <rect x="0" y="0" width="420" height="420" />
        <rect x="26" y="26" width="368" height="368" strokeDasharray="2 5" strokeWidth="1.5" />
        <rect x="28" y="28" width="364" height="364" fill="rgba(92,82,61,0.05)" stroke="none" />
        <rect x="350" y="150" width="42" height="62" stroke="#ef5b26" />
        <path d="M361 172a10 10 0 0 1 0 18M367 166a18 18 0 0 1 0 30" stroke="#ef5b26" strokeWidth="1.6" />
        <path d="M366 240v60" strokeWidth="5" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M45 ${320 + i * 14}h130`} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
        ))}
        <ellipse cx="200" cy="250" rx="150" ry="140" stroke="#ef5b26" strokeDasharray="8 6" strokeWidth="1.8" />
        <g strokeWidth="1.3">
          <path d="M0 -8v-30M420 -8v-30M26 48v-14M394 48v-14M430 0h48M430 420h48M-8 420h-62M-8 500h-62" />
          <line x1="0" y1="-26" x2="420" y2="-26" markerStart="url(#ar)" markerEnd="url(#ar)" />
          <line x1="26" y1="40" x2="394" y2="40" markerStart="url(#ar)" markerEnd="url(#ar)" />
          <line x1="468" y1="0" x2="468" y2="420" markerStart="url(#ar)" markerEnd="url(#ar)" />
          <line x1="-58" y1="420" x2="-58" y2="500" markerStart="url(#ar)" markerEnd="url(#ar)" />
        </g>
      </g>
      <g transform="translate(130,70)" fill="currentColor" className="stencil" fontSize="26" textAnchor="middle">
        <text x="210" y="-36">40</text>
        <text x="210" y="70">35 inside</text>
        <text x="200" y="258" fill="#ef5b26" fontSize="20">helmet space</text>
        <text x="494" y="216" transform="rotate(90 494 216)">40</text>
        <text x="-72" y="466" transform="rotate(-90 -72 466)">15</text>
        <text x="210" y="468" fontSize="20" opacity="0.7">platform</text>
      </g>
    </svg>
  );
}

export function Specs() {
  return (
    <section id="specs" className="relative bg-concrete">
      <div className="mx-auto max-w-[1400px] px-4 py-24 sm:px-8 sm:py-32">
        <h2 className="display max-w-[16ch] text-[clamp(3.2rem,6.5vw,6rem)] text-ink text-balance">Sized for a <span className="whitespace-nowrap">full-face</span> helmet</h2>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="rounded-[28px] bg-concrete p-6 text-ink sm:p-10">
            <Blueprint />
            <p className="mt-2 text-[15px] text-ink-soft">Front view, in centimetres. 2.5 + 35 + 2.5 = 40.</p>
          </div>

          <dl className="self-start">
            {specs.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="text-right text-[19px] font-semibold text-ink">{v}</dd>
              </div>
            ))}
            <p className="mt-6 rounded-r-2xl border-l-4 border-amber bg-paper p-5 text-[16px] text-ink">
              A full stack stands 1.75 m tall. It should be fixed to the wall, and the top row needs a step stool.
            </p>
          </dl>
        </div>

        <details className="group mt-16 border-t border-line pt-6">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-[20px] font-semibold text-ink">
            Full parts list
            <span className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition-transform group-open:rotate-45" aria-hidden>
              +
            </span>
          </summary>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[16px]">
              <thead className="text-ink-soft">
                <tr className="border-b border-line">
                  <th className="py-3 font-medium">Part</th>
                  <th className="py-3 font-medium">Size (mm)</th>
                  <th className="py-3 text-right font-medium">Per box</th>
                  <th className="py-3 text-right font-medium">Full stack</th>
                  <th className="py-3 pl-8 font-medium">Note</th>
                </tr>
              </thead>
              <tbody>
                {parts.map(([name, size, per, total, note]) => (
                  <tr key={name} className="border-b border-line">
                    <td className="py-3 font-semibold text-ink">{name}</td>
                    <td className="py-3 tabular-nums text-ink">{size || "–"}</td>
                    <td className="py-3 text-right tabular-nums">{per || "–"}</td>
                    <td className="py-3 text-right tabular-nums">{total}</td>
                    <td className="py-3 pl-8 text-ink-soft">{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  );
}
