"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#try", label: "Try it" },
  { href: "#specs", label: "Specs" },
];

export function Nav() {
  // once the page moves, the bar gets a backing so content never runs under the logo
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div
        aria-hidden
        className={`absolute inset-0 border-b border-line bg-concrete/85 backdrop-blur-md transition-opacity duration-300 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <nav
        className={`pointer-events-auto relative mx-auto flex max-w-[1400px] items-center justify-between px-4 transition-[padding] duration-300 ease-out-quart sm:px-8 ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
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
            href="#how"
            className="flex min-h-10 items-center rounded-full px-3.5 text-[15px] font-medium text-ink-soft transition-colors active:bg-concrete sm:hidden"
          >
            How it works
          </a>
          <a
            href="#try"
            className="flex min-h-10 items-center rounded-full bg-ink px-4 text-[15px] font-semibold text-paper transition-colors hover:bg-blue sm:hidden"
          >
            Try it
          </a>
        </div>
      </nav>
    </header>
  );
}
