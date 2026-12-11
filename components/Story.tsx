"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { clamp01, type LabelEls } from "@/lib/locker";
import { PartLabels } from "./PartLabels";

const StoryScene = dynamic(() => import("./three/StoryScene"), { ssr: false });

type Chapter = { from: number; step?: number; title: string; body: string };

const chapters: Chapter[] = [
  { from: 0, title: "24 lockers, one platform", body: "The stack stands beside the motorcycle parking. Every box has its own door and its own number." },
  { from: 0.13, step: 1, title: "Tap", body: "Hold your School ID on the tap zone of your door." },
  { from: 0.22, step: 2, title: "Check", body: "The reader matches your ID to your locker. The tap zone turns green." },
  { from: 0.28, step: 3, title: "Open", body: "The door unlocks and swings open." },
  { from: 0.35, step: 4, title: "Store and close", body: "Put your helmet in and shut the door. It stays locked until you tap again." },
  {
    from: 0.5,
    title: "Inside one box",
    body: "Steel panels 2.5 cm thick, a vented door, and a rubber mat that keeps the helmet from sliding around.",
  },
  {
    from: 0.88,
    title: "Back in the stack",
    body: "Each box pins onto the one below it, so a school can add more boxes as more students ride in.",
  },
];

export function Story() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const labels = useRef<LabelEls>([]).current;
  const bar = useRef<HTMLDivElement>(null);
  const barMobile = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = clamp01(-r.top / (r.height - window.innerHeight));
      progress.current = p;
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
      if (barMobile.current) barMobile.current.style.transform = `scaleX(${p})`;
      let idx = 0;
      chapters.forEach((c, i) => {
        if (p >= c.from) idx = i;
      });
      setActive((prev) => (prev === idx ? prev : idx));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="how" ref={section} className="relative h-[720vh] bg-concrete">
      <div className="grain sticky top-0 h-[100svh] overflow-hidden">
        <StoryScene progress={progress} labels={labels} />
        <PartLabels els={labels} />
        {/* keeps captions readable when the camera is close */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[44vw] bg-gradient-to-r from-concrete via-concrete/70 to-transparent lg:block" />

        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1400px] items-end px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-8 lg:items-center lg:pb-0">
          <div className="relative w-full max-w-[26rem] overflow-hidden rounded-2xl bg-paper/85 p-5 shadow-[0_1px_0_rgba(15,27,51,0.08)] backdrop-blur-md sm:p-6 lg:overflow-visible lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
            {/* progress along the top edge of the card; the side rail takes over on wide screens */}
            <div className="absolute inset-x-0 top-0 h-[3px] bg-ink/10 lg:hidden" aria-hidden>
              <div ref={barMobile} className="h-full w-full origin-left scale-x-0 bg-blue" />
            </div>
            <h2 className="sr-only">How LOCKIT works</h2>
            {chapters.map((c, i) => (
              <div
                key={c.title}
                aria-hidden={i !== active}
                className={`transition-all duration-500 ease-out-quart ${
                  i === active ? "relative opacity-100 translate-y-0" : "absolute inset-x-5 top-5 opacity-0 translate-y-4 sm:inset-x-6 sm:top-6 lg:inset-x-0 lg:top-0"
                }`}
              >
                {c.step ? (
                  <p className="text-[15px] font-semibold text-blue">Step {c.step} of 4</p>
                ) : i === 0 ? (
                  <p className="text-[15px] font-semibold text-ink-soft">Scroll to walk through it</p>
                ) : null}
                <h3 className="display mt-2 text-[clamp(2.7rem,6vw,5.6rem)] text-ink">{c.title}</h3>
                <p className="mt-3 max-w-[32ch] text-[17px] text-ink-soft sm:mt-4 sm:text-[18px]">{c.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* progress rail */}
        <div className="absolute top-1/2 right-4 z-10 hidden h-[44vh] w-[3px] -translate-y-1/2 rounded-full bg-ink/10 sm:right-8 lg:block" aria-hidden>
          <div ref={bar} className="h-full w-full origin-top scale-y-0 rounded-full bg-blue" />
          {chapters.map((c) => (
            <span
              key={c.title}
              className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-concrete bg-ink/40"
              style={{ top: `${c.from * 100}%` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
