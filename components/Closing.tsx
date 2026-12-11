const reasons = [
  { title: "Only you can open it", body: "Your locker answers to your School ID and nobody else's." },
  { title: "Nothing extra to carry", body: "No key, no code, no app. Just the ID already in your pocket." },
  { title: "Room for a full helmet", body: "65 cm inside on every side, with a mat so it doesn't roll." },
  { title: "Grows with the school", body: "Boxes pin together. Add another stack when more students ride in." },
];

export function Closing() {
  return (
    <section className="relative overflow-hidden bg-blue text-paper">
      <div className="mx-auto max-w-[1400px] px-4 pt-24 sm:px-8 sm:pt-32">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r) => (
            <div key={r.title} className="border-t border-paper/25 pt-5">
              <h3 className="text-[20px] font-semibold">{r.title}</h3>
              <p className="mt-2 max-w-[30ch] text-paper/75">{r.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-24 flex flex-col items-start gap-8 sm:mt-32 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="display max-w-[12ch] text-[clamp(3.6rem,9vw,9rem)]">Park your motorcycle. Tap. Go to class.</h2>
          <a
            href="#try"
            className="rounded-full bg-amber px-7 py-4 text-[17px] font-semibold text-ink shadow-[inset_0_-3px_0_rgba(15,27,51,0.18)] transition-transform hover:-translate-y-0.5"
          >
            Try the locker
          </a>
        </div>
      </div>

      <footer className="mx-auto mt-24 flex max-w-[1400px] flex-col gap-2 border-t border-paper/20 px-4 py-8 text-[15px] text-paper/70 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="stencil text-[24px] font-extrabold text-paper">LOCKIT</span>
        <span>A student prototype, 2026. Helmet lockers that open with your School ID.</span>
      </footer>
    </section>
  );
}
