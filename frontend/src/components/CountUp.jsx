import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { fmt } from "../utils";

export default function CountUp({ value, format = fmt, duration = 0.9 }) {
  const ref = useRef(null);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const el = ref.current;
    const target = Number(value) || 0;

    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (el) el.textContent = format(target);
      shown.current = target;
      return;
    }

    const state = { n: shown.current };
    el.textContent = format(Math.round(state.n));

    const tween = gsap.to(state, {
      n: target,
      duration,
      ease: "power2.out",
      onUpdate: () => {
        shown.current = state.n;
        el.textContent = format(Math.round(state.n));
      },
      onComplete: () => {
        shown.current = target;
        el.textContent = format(target);
      },
    });

    return () => tween.kill();
  }, [value]);

  return <span ref={ref}>{format(Number(value) || 0)}</span>;
}
