import { PART_LABELS, type LabelEls } from "@/lib/locker";

/** Label nodes for the exploded box. The 3D scene moves them every frame. */
export function PartLabels({ els }: { els: LabelEls }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden>
      {PART_LABELS.map(([title, sub], i) => (
        <div
          key={title}
          ref={(el) => {
            els[i] = el;
          }}
          className="part-label absolute top-0 left-0"
          style={{ opacity: 0 }}
        >
          <b>{title}</b>
          <span>{sub}</span>
        </div>
      ))}
    </div>
  );
}
