import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../i18n";
import { intro } from "../intro";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const root = useRef(null);
  const { t, lang } = useLang();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .from(".hero-eyebrow", {
          opacity: 0,
          y: 20,
          duration: 0.8,
          delay: intro.pending ? 1.6 : 0.2,
        })
        .from(
          ".word > span",
          { yPercent: 115, duration: 1.2, stagger: 0.09 },
          "-=0.4",
        )
        .from(
          ".hero-sub, .hero-cta",
          { opacity: 0, y: 24, duration: 0.9, stagger: 0.12 },
          "-=0.7",
        )
        .from(".scroll-hint", { opacity: 0, duration: 1 }, "-=0.4");

      // Parallax: the video moves slower than the page
      gsap.to(".hero-video", {
        yPercent: 14,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [lang]);

  return (
    <section className="hero-lux" ref={root} key={lang}>
      <video
        className="hero-video"
        src="/hero-lite.mp4"
        poster="/hero-lite.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
      <div className="hero-shade" />

      <div className="hero-content">
        <p className="hero-eyebrow">{t("hero_eyebrow")}</p>
        <h1 className="hero-title">
          {t("hero_title")
            .split(" ")
            .map((w, i) => (
              <span className="word" key={i}>
                <span>{w}</span>
              </span>
            ))}
        </h1>
        <p className="hero-sub">{t("hero_sub")}</p>
        <a href="#products" className="hero-cta">
          {t("hero_cta")}
        </a>
      </div>

      <div className="scroll-hint">{t("scroll")}</div>
    </section>
  );
}
