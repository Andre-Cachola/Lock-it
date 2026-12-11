"use client";

import { useCallback, useRef } from "react";
import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  // on phones the stack sits in the space left between the buttons and the hint
  const band = useCallback((): [number, number] | null => {
    if (!section.current || !copy.current || !hint.current) return null;
    const top = section.current.getBoundingClientRect().top;
    return [copy.current.getBoundingClientRect().bottom - top + 24, hint.current.getBoundingClientRect().top - top - 16];
  }, []);

  return (
    <section id="top" ref={section} className="grain relative h-[100svh] min-h-[560px] overflow-hidden sm:min-h-[640px]">
      <div className="absolute inset-0 z-0 touch-pan-y">
        <HeroScene band={band} />
      </div>
      {/* keeps the copy clear of the grid floor on wide screens */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] hidden w-[46vw] bg-gradient-to-r from-concrete via-concrete/80 to-transparent lg:block" />

      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1400px] flex-col px-4 pt-24 sm:px-8 lg:justify-center lg:pt-0">
        <div ref={copy} className="max-w-[34rem]">
          <h1
            aria-label="LOCKIT"
            className="display hero-word overflow-hidden pb-[0.04em] text-[clamp(4.5rem,10.5vw,10.5rem)] text-ink"
          >
            {"LOCKIT".split("").map((ch, i) => (
              <span key={i} aria-hidden style={{ animationDelay: `${0.15 + i * 0.07}s` }}>
                {ch}
              </span>
            ))}
          </h1>
          <div className="hero-copy">
            <p className="mt-5 max-w-[28rem] text-[clamp(1.15rem,1.6vw,1.45rem)] leading-[1.35] font-medium text-ink text-balance">
              A helmet locker for students who ride a motorcycle to school. Tap your School ID and your door opens.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
              <a
                href="#try"
                className="rounded-full bg-amber px-6 py-3.5 text-[16px] font-semibold text-ink shadow-[inset_0_-3px_0_rgba(15,27,51,0.18)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Try the locker
              </a>
              <a
                href="#how"
                className="rounded-full border border-ink/20 bg-paper/60 px-6 py-3.5 text-[16px] font-semibold text-ink backdrop-blur transition-colors hover:border-ink/50"
              >
                See how it works
              </a>
            </div>
            <dl className="mt-10 hidden max-w-[28rem] grid-cols-3 border-t border-ink/15 pt-4 sm:grid">
              {[
                ["24", "lockers per stack"],
                ["65 cm", "inside each box"],
                ["1 tap", "to open"],
              ].map(([v, k]) => (
                <div key={k}>
                  <dt className="sr-only">{k}</dt>
                  <dd className="display text-[2.1rem] font-bold text-ink">{v}</dd>
                  <dd className="mt-1 text-[14px] text-ink-soft">{k}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <p
          ref={hint}
          className="hero-copy absolute inset-x-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-[14px] text-ink-soft sm:inset-x-8 lg:text-left"
          style={{ animationDelay: "1.1s" }}
        >
          <span className="lg:hidden">Swipe sideways to turn the stack. Tap a door to open it.</span>
          <span className="hidden lg:inline">Drag to turn the stack. Click any door to open it.</span>
        </p>
      </div>
    </section>
  );
}
