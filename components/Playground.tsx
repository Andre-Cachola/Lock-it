"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { lockerForId, newBoxState, pad2, type LabelEls } from "@/lib/locker";
import { PartLabels } from "./PartLabels";
import type { PlayMode } from "./three/PlayScene";

const PlayScene = dynamic(() => import("./three/PlayScene"), { ssr: false });

const DEMO_IDS = ["2024-00117", "2023-04582", "2025-10093"];

function Btn({
  children,
  onClick,
  primary,
  pressed,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={`min-h-11 rounded-full px-5 text-[15px] font-semibold transition-[transform,background-color,color,border-color] duration-200 active:scale-[0.97] ${
        primary
          ? "bg-amber text-ink shadow-[inset_0_-3px_0_rgba(18,40,62,0.18)] hover:-translate-y-0.5"
          : pressed
            ? "border border-ink bg-ink text-paper"
            : "border border-ink/20 bg-paper text-ink hover:border-ink/60"
      }`}
    >
      {children}
    </button>
  );
}

export function Playground() {
  const [mode, setMode] = useState<PlayMode>("box");
  const [resetKey, setResetKey] = useState(0);
  const [status, setStatus] = useState("Door closed. Tap your School ID to open it.");
  const [open, setOpen] = useState(false);
  const [apart, setApart] = useState(false);
  const [glass, setGlass] = useState(false);
  const [id, setId] = useState(DEMO_IDS[0]);
  const timers = useRef<number[]>([]);
  const labels = useRef<LabelEls>([]).current;

  const box = useMemo(() => newBoxState({ helmet: 1 }), []);
  const stack = useMemo(() => Array.from({ length: 24 }, () => newBoxState()), []);

  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const setDoor = (v: boolean) => {
    box.open = v ? 1 : 0;
    box.tap = v ? 2 : 0;
    setOpen(v);
    setStatus(v ? "Door open. Your helmet is right there." : "Door closed and locked.");
  };

  const tapBox = () => {
    clearTimers();
    if (apart) toggleApart();
    box.tap = 1;
    setStatus("Reading your School ID…");
    later(900, () => {
      box.tap = 2;
      setStatus("ID accepted. Unlocking box 01.");
    });
    later(1500, () => setDoor(true));
  };

  const toggleApart = () => {
    const v = !apart;
    box.explode = v ? 1 : 0;
    setApart(v);
    setStatus(v ? "Taken apart: seven parts, labelled." : "Put back together.");
  };

  const toggleGlass = () => {
    const v = !glass;
    box.glass = v ? 1 : 0;
    setGlass(v);
    setStatus(v ? "See-through on. The helmet fits with room to spare." : "See-through off.");
  };

  const tapStack = (raw: string) => {
    const clean = raw.trim();
    if (!clean) {
      setStatus("Type a School ID number first, like 2024-00117.");
      return;
    }
    const n = lockerForId(clean);
    const s = stack[n - 1];
    s.tap = 1;
    setStatus(`Reading ${clean}…`);
    later(800, () => {
      s.tap = 2;
      s.open = 1;
      setStatus(`Locker ${pad2(n)} is open for ${clean}. The same ID always opens the same locker.`);
    });
  };

  const demo = () => {
    clearTimers();
    closeAll(false);
    DEMO_IDS.forEach((d, i) => later(400 + i * 1100, () => tapStack(d)));
  };

  const closeAll = (say = true) => {
    stack.forEach((s) => {
      s.open = 0;
      s.tap = 0;
    });
    if (say) setStatus("All doors closed and locked.");
  };

  const switchMode = (m: PlayMode) => {
    clearTimers();
    setMode(m);
    setStatus(
      m === "box" ? "Door closed. Tap your School ID to open it." : "Type any School ID and tap it. You can also click any door.",
    );
  };

  return (
    <section id="try" className="relative bg-paper">
      {/* phones: heading, then the model, then the controls under it. wide: controls left, model right */}
      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-24 sm:gap-10 sm:px-8 sm:py-32 lg:grid-cols-[minmax(0,26rem)_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-8">
        <div className="lg:col-start-1 lg:row-start-1">
          <h2 className="display text-[clamp(3.2rem,6.5vw,6rem)] text-ink">Try it yourself</h2>
          <p className="mt-4 max-w-[34ch] text-[17px] text-ink-soft sm:mt-6 sm:text-[18px]">
            The same model we built the prototype from. Drag to turn it, tap a door, or take a box apart.
          </p>
        </div>

        <div className="grain relative -mx-1 h-[50svh] min-h-[340px] overflow-hidden rounded-[24px] bg-concrete sm:mx-0 sm:h-[62svh] sm:min-h-[420px] sm:rounded-[28px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[78svh]">
          <PlayScene
            mode={mode}
            resetKey={resetKey}
            box={box}
            stack={stack}
            labels={labels}
            onBoxDoor={() => setDoor(box.open < 0.5)}
            onStackDoor={(n) => {
              const s = stack[n - 1];
              s.open = s.open > 0.5 ? 0 : 1;
              s.tap = s.open ? 2 : 0;
              setStatus(s.open ? `Locker ${pad2(n)} opened.` : `Locker ${pad2(n)} closed.`);
            }}
          />
          {mode === "box" && <PartLabels els={labels} />}
          <p className="pointer-events-none absolute bottom-4 left-5 z-10 text-[14px] text-ink-soft">
            {mode === "box" ? "Box 01. Drag to turn, tap the door." : "Stack of 24. Drag to turn, tap a door."}
          </p>
        </div>

        <div className="flex flex-col lg:col-start-1 lg:row-start-2">
          <div role="tablist" aria-label="View" className="inline-flex w-fit rounded-full bg-concrete p-1">
            {(["box", "stack"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`min-h-11 rounded-full px-5 text-[15px] font-semibold transition-colors ${
                  mode === m ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"
                }`}
              >
                {m === "box" ? "One box" : "Whole stack"}
              </button>
            ))}
          </div>

          {mode === "box" ? (
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6">
              <Btn primary onClick={tapBox}>
                Tap School ID
              </Btn>
              <Btn onClick={() => setDoor(!open)} pressed={open}>
                {open ? "Close door" : "Open door"}
              </Btn>
              <Btn onClick={toggleApart} pressed={apart}>
                {apart ? "Put together" : "Take apart"}
              </Btn>
              <Btn onClick={toggleGlass} pressed={glass}>
                See-through
              </Btn>
              <Btn onClick={() => setResetKey((k) => k + 1)}>Reset view</Btn>
            </div>
          ) : (
            <div className="mt-5 sm:mt-6">
              <form
                className="flex gap-2.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  tapStack(id);
                }}
              >
                <label className="flex-1">
                  <span className="mb-1.5 block text-[14px] font-medium text-ink-soft">School ID number</span>
                  <input
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    spellCheck={false}
                    autoComplete="off"
                    className="stencil h-12 w-full rounded-xl border border-ink/20 bg-concrete px-4 text-[22px] tracking-wider text-ink outline-none focus:border-blue"
                  />
                </label>
                <button
                  type="submit"
                  className="mt-auto h-12 rounded-full bg-amber px-6 text-[15px] font-semibold text-ink shadow-[inset_0_-3px_0_rgba(18,40,62,0.18)] transition-transform hover:-translate-y-0.5"
                >
                  Tap ID
                </button>
              </form>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Btn onClick={demo}>Demo: three students</Btn>
                <Btn onClick={() => closeAll()}>Close all doors</Btn>
                <Btn onClick={() => setResetKey((k) => k + 1)}>Reset view</Btn>
              </div>
            </div>
          )}

          <p aria-live="polite" className="mt-6 min-h-[3em] border-l-[3px] border-amber pl-4 text-[16px] text-ink sm:mt-8">
            {status}
          </p>
        </div>

      </div>
    </section>
  );
}
