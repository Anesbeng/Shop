import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SHOP } from "../config";
import { intro } from "../intro";

const markSeen = () => {
  intro.pending = false;
  try {
    sessionStorage.setItem("intro_seen", "1");
  } catch {
    /* ignore */
  }
};

export default function Intro() {
  const root = useRef(null);
  const [done, setDone] = useState(!intro.pending);

  useEffect(() => {
    if (done) return;

    const finish = () => {
      markSeen();
      setDone(true);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const radius = Math.hypot(window.innerWidth, window.innerHeight);
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: finish })
        .from(".intro-word", {
          opacity: 0,
          y: 20,
          letterSpacing: "0.9em",
          duration: 0.9,
          ease: "power3.out",
        })
        .from(
          ".intro-line",
          { scaleX: 0, duration: 0.6, ease: "power3.inOut" },
          "-=0.4",
        )
        .to(".intro-inner", { opacity: 0, duration: 0.3 }, "+=0.25")
        .fromTo(
          root.current,
          { "--r": "0px" },
          { "--r": `${radius}px`, duration: 1.1, ease: "power2.inOut" },
          "-=0.1",
        );
    }, root);

    const failsafe = setTimeout(finish, 5000); // never leave the screen covered

    return () => {
      clearTimeout(failsafe);
      ctx.revert();
      markSeen(); // leaving the page during the intro: don't replay it on the next page
    };
  }, [done]);

  if (done) return null;

  return (
    <div className="intro" ref={root}>
      <div className="intro-inner">
        <span className="intro-word">{SHOP.name}</span>
        <span className="intro-line" />
      </div>
    </div>
  );
}
