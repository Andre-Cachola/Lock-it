const links = [
  { href: "#how", label: "How it works" },
  { href: "#try", label: "Try it" },
  { href: "#specs", label: "Specs" },
];

export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <nav className="pointer-events-auto mx-auto flex max-w-[1400px] items-center justify-between px-4 py-4 sm:px-8">
        <a href="#top" className="stencil text-[28px] leading-none font-extrabold tracking-wide text-ink">
          LOCKIT
        </a>
        <div className="flex items-center gap-1 rounded-full bg-paper/80 p-1 shadow-[0_1px_0_rgba(15,27,51,0.08)] backdrop-blur-md">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hidden rounded-full px-4 py-2 text-[15px] font-medium text-ink-soft transition-colors hover:bg-concrete hover:text-ink sm:block"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#try"
            className="rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-paper transition-colors hover:bg-blue sm:hidden"
          >
            Try it
          </a>
        </div>
      </nav>
    </header>
  );
}
