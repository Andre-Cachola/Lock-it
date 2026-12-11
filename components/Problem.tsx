"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const INK = "#0f1b33";
const RED = "#d63a2c";
const AMBER = "#ffb81c";
const BLUE = "#2251b8";

function Helmet({
  x,
  y,
  s = 1,
  r = 0,
}: {
  x: number;
  y: number;
  s?: number;
  r?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M-48 10 A48 48 0 0 1 48 10 Z" fill={RED} />
      <path
        d="M-30 -20 A40 40 0 0 1 -6 -36"
        stroke="#fff"
        strokeOpacity="0.45"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="6" y="-22" width="40" height="18" rx="7" fill={INK} />
      <rect x="-52" y="8" width="104" height="9" rx="4.5" fill={INK} />
    </g>
  );
}

function Bike() {
  return (
    <g stroke={INK} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx="140" cy="236" r="36" strokeWidth="10" />
      <circle cx="340" cy="236" r="36" strokeWidth="10" />
      <path d="M140 236 L200 186 H305 L340 236" strokeWidth="9" />
      <path d="M305 186 L322 146 H350" strokeWidth="9" />
      <rect
        x="196"
        y="170"
        width="104"
        height="16"
        rx="8"
        fill={INK}
        stroke="none"
      />
      <path d="M215 210 H280" strokeWidth="14" stroke={BLUE} />
    </g>
  );
}

function ParkingScene() {
  return (
    <>
      <path d="M0 274 H480" stroke={INK} strokeWidth="3" />
      {[30, 410].map((x) => (
        <path
          key={x}
          d={`M${x} 274 L${x + 20} 310`}
          stroke={AMBER}
          strokeWidth="8"
          strokeLinecap="round"
        />
      ))}
      <Bike />
      <Helmet x={252} y={160} s={0.78} r={-8} />
      <g stroke={AMBER} strokeWidth="5" strokeLinecap="round">
        <path d="M214 124 l14 -10 l-2 14 l14 -10" fill="none" />
        <path d="M286 112 l12 6" />
        <path d="M292 100 l14 4" />
      </g>
      {/* another rider's handlebar bumping in */}
      <g
        stroke={INK}
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
        opacity="0.35"
      >
        <path d="M480 150 H430 L414 170" />
        <circle cx="500" cy="236" r="36" />
      </g>
      <g stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.4">
        <path d="M400 120 h-20 M404 136 h-28 M400 152 h-18" />
      </g>
    </>
  );
}

function WeatherScene() {
  return (
    <>
      <path d="M0 274 H480" stroke={INK} strokeWidth="3" />
      <g className="puddle">
        <ellipse
          cx="240"
          cy="284"
          rx="150"
          ry="10"
          fill={BLUE}
          opacity="0.18"
        />
      </g>
      <circle cx="78" cy="70" r="26" fill={AMBER} />
      <g stroke={AMBER} strokeWidth="5" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path
            key={a}
            d="M0 -40 V-52"
            transform={`translate(78 70) rotate(${a})`}
          />
        ))}
      </g>
      <g transform="translate(-78 -6)">
        <path
          d="M250 92 a34 34 0 0 1 62 -22 a28 28 0 0 1 50 14 a24 24 0 0 1 -4 48 H262 a26 26 0 0 1 -12 -40 z"
          fill="#fff"
          stroke={INK}
          strokeWidth="4"
        />
        <g stroke={BLUE} strokeWidth="5" strokeLinecap="round" className="rain">
          {[270, 300, 330, 360, 285, 315, 345].map((x, i) => (
            <path
              key={i}
              d={`M${x} ${146 + (i % 3) * 10} l-6 16`}
              style={{ animationDelay: `${i * 0.17}s` }}
            />
          ))}
        </g>
      </g>
      <Bike />
      <Helmet x={248} y={160} s={0.78} />
      <g fill={BLUE}>
        <path d="M206 176 q-5 9 0 12 q5 -3 0 -12z" />
        <path d="M296 178 q-5 9 0 12 q5 -3 0 -12z" />
      </g>
    </>
  );
}

function ClassScene() {
  return (
    <>
      <path d="M0 274 H480" stroke={INK} strokeWidth="3" />
      <rect x="300" y="34" width="120" height="74" rx="6" fill={INK} />
      <path
        d="M318 60 h50 M318 78 h80"
        stroke="#fff"
        strokeOpacity="0.5"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g stroke={INK} strokeWidth="9" strokeLinecap="round">
        <path d="M96 170 H384" strokeWidth="14" />
        <path d="M120 176 V274 M360 176 V274" />
      </g>
      <rect
        x="116"
        y="138"
        width="92"
        height="30"
        rx="4"
        fill="#fff"
        stroke={INK}
        strokeWidth="4"
      />
      <path d="M130 152 h60" stroke={INK} strokeWidth="3" opacity="0.4" />
      <rect x="216" y="128" width="40" height="40" rx="6" fill={BLUE} />
      <Helmet x={316} y={150} s={0.85} r={6} />
      <g transform="translate(404 134)">
        <rect x="-34" y="-18" width="68" height="30" rx="15" fill={AMBER} />
        <text
          x="0"
          y="3"
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill={INK}
          fontFamily="var(--font-body)"
        >
          1.5 kg
        </text>
      </g>
      <g
        stroke={INK}
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
        opacity="0.35"
      >
        <path d="M40 274 V200 H90 M40 236 H90 V274" />
      </g>
    </>
  );
}

const scenes = [
  {
    title: "Scratched in the parking lot",
    body: "Left on the seat, it gets knocked over and scuffed by other riders squeezing past.",
    art: <ParkingScene />,
  },
  {
    title: "Soaked by rain, baked by sun",
    body: "Out in the open, the padding stays wet or hot for the ride home.",
    art: <WeatherScene />,
  },
  {
    title: "Carried from class to class",
    body: "The only other choice is lugging a bulky helmet to every room, all day.",
    art: <ClassScene />,
  },
];

function Scene({ i, onActive }: { i: number; onActive: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const p = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });
  const y = useTransform(p, [0, 1], [26, -26]);
  const scale = useTransform(p, [0, 0.4, 0.6, 1], [0.92, 1, 1, 0.96]);
  const tilt = useTransform(p, [0, 0.5, 1], [-2.5, 0, 2]);

  useEffect(() => {
    if (inView) onActive(i);
  }, [inView, i, onActive]);

  const s = scenes[i];
  return (
    <div
      ref={ref}
      className="py-6 lg:flex lg:min-h-[78vh] lg:items-center lg:py-0"
    >
      <div className="w-full">
        <motion.div
          style={{ scale }}
          className="blueprint relative overflow-hidden rounded-[28px] bg-concrete"
        >
          <motion.svg
            style={{ y, rotate: tilt }}
            viewBox="0 -30 480 360"
            className="relative w-full"
            aria-hidden
          >
            {s.art}
          </motion.svg>
        </motion.div>
        <h3 className="mt-6 text-[22px] font-semibold text-ink">{s.title}</h3>
        <p className="mt-2 max-w-[40ch] text-ink-soft">{s.body}</p>
      </div>
    </div>
  );
}

export function Problem() {
  const [active, setActive] = useState(0);
  return (
    <section id="problem" className="relative bg-paper">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-24 sm:px-8 sm:py-32 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20 lg:py-0">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center">
          <div>
            <h2 className="display text-[clamp(3rem,5.6vw,5.6rem)] text-ink text-balance">
              You rode to school. Now where does the helmet go?
            </h2>
            <p className="mt-6 max-w-[36ch] text-[18px] text-ink-soft">
              Campuses give riders a parking spot, but nowhere to leave the
              helmet. So it ends up in one of three places.
            </p>
            <ol className="mt-10 hidden space-y-1 lg:block">
              {scenes.map((s, i) => (
                <li key={s.title} className="flex items-center gap-4">
                  <span
                    className={`h-[3px] rounded-full transition-all duration-500 ease-out-quart ${
                      active === i ? "w-12 bg-blue" : "w-5 bg-ink/20"
                    }`}
                  />
                  <span
                    className={`text-[16px] transition-colors duration-500 ${active === i ? "font-semibold text-ink" : "text-ink-soft/70"}`}
                  >
                    {s.title}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:py-[11vh]">
          {scenes.map((s, i) => (
            <Scene key={s.title} i={i} onActive={setActive} />
          ))}
        </div>
      </div>
    </section>
  );
}
