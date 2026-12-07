import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export default function FilterBar({ allLabel, items, active, onChange }) {
  const wrap = useRef(null);
  const pill = useRef(null);
  const first = useRef(true);

  const place = (animate) => {
    const btn = wrap.current?.querySelector(".chip.on");
    if (!btn || !pill.current) return;

    const box = {
      x: btn.offsetLeft,
      y: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
    };
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (animate && !reduced)
      gsap.to(pill.current, { ...box, duration: 0.55, ease: "power3.out" });
    else gsap.set(pill.current, box);
  };

  useLayoutEffect(() => {
    place(!first.current);
    first.current = false;
  }, [active, items.length]);

  useEffect(() => {
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => place(false)); // web fonts change the button widths
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div className="filters pills" ref={wrap}>
      <span className="pill-bg" ref={pill} />
      <button
        className={active === "all" ? "chip on" : "chip"}
        onClick={() => onChange("all")}
      >
        {allLabel}
      </button>
      {items.map((c) => (
        <button
          key={c.key}
          className={active === c.key ? "chip on" : "chip"}
          onClick={() => onChange(c.key)}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
