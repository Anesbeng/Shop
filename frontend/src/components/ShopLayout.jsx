import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import Navbar from "./Navbar";
import StickyCart from "./StickyCart";
import Intro from "./Intro";
import useSmoothScroll from "../hooks/useSmoothScroll";
import { useLang } from "../i18n";
import { intro } from "../intro";

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ShopLayout({
  children,
  solidNav = false,
  sticky = false,
}) {
  const { dir, lang } = useLang();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const pageRef = useRef(null);
  const leaving = useRef(false);

  useSmoothScroll();

  // Every page change: the new page fades in from a blur
  useEffect(() => {
    leaving.current = false;
    window.scrollTo(0, 0);

    const page = pageRef.current;
    if (!page) return;
    if (reduced() || intro.pending) {
      gsap.set(page, { clearProps: "opacity,filter" });
      return;
    }

    const tween = gsap.fromTo(
      page,
      { opacity: 0, filter: "blur(10px)" },
      {
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.7,
        ease: "power2.out",
        clearProps: "opacity,filter",
      },
    );
    return () => tween.kill();
  }, [pathname]);

  // Every internal link: the current page blurs out, then we navigate
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;

    const onClick = (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;

      const a = e.target.closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;

      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // same page or only an #anchor: let the normal behavior run
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      )
        return;

      e.preventDefault();
      e.stopPropagation();
      if (leaving.current) return;
      leaving.current = true;

      gsap.to(pageRef.current, {
        opacity: 0,
        filter: "blur(10px)",
        duration: 0.35,
        ease: "power2.in",
        onComplete: () => navigate(url.pathname + url.search + url.hash),
      });
    };

    root.addEventListener("click", onClick, true);
    return () => root.removeEventListener("click", onClick, true);
  }, [navigate]);

  return (
    <div className={`lux ${lang}`} dir={dir} ref={rootRef}>
      <Intro />
      <Navbar solid={solidNav} />
      <div className="page" ref={pageRef}>
        {children}
      </div>
      {sticky && <StickyCart />}
    </div>
  );
}
