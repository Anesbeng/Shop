import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { api } from "../api";
import { readCache, writeCache, rememberProducts } from "../cache";
import { useLang } from "../i18n";
import { optimize } from "../utils";
import Price from "./Price";
import FilterBar from "./FilterBar";
import Reveal from "./Reveal";

gsap.registerPlugin(ScrollTrigger);

export default function ProductGrid() {
  // Start from the saved copy: returning visitors see products instantly
  const [products, setProducts] = useState(
    () => readCache("products_v1") || [],
  );
  const [categories, setCategories] = useState(
    () => readCache("categories_v1") || [],
  );
  const [active, setActive] = useState("all");
  const [loading, setLoading] = useState(products.length === 0);
  const [error, setError] = useState(false);
  const gridRef = useRef(null);
  const { t } = useLang();

  // Fresh data loads in the background and replaces the saved copy
  const load = () =>
    Promise.all([api.get("/products"), api.get("/categories")])
      .then(([p, c]) => {
        setProducts(p.data);
        setCategories(c.data);
        writeCache("products_v1", p.data);
        writeCache("categories_v1", c.data);
        rememberProducts(p.data);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    window.addEventListener("stock-changed", load);
    return () => window.removeEventListener("stock-changed", load);
  }, []);

  const shown = useMemo(
    () =>
      active === "all"
        ? products
        : products.filter((p) => p.category?.slug === active),
    [products, active],
  );

  const hasProducts = products.length > 0;

  useEffect(() => {
    if (!gridRef.current || !hasProducts) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(".pc");
      if (!cards.length) return;

      gsap.set(cards, { opacity: 0, y: 50, scale: 0.96 });
      ScrollTrigger.batch(cards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform",
          }),
      });
    }, gridRef);

    return () => ctx.revert();
  }, [active, products.length, hasProducts]);

  return (
    <section id="products" className="collection">
      <Reveal className="collection-head">
        <h2>{t("collection")}</h2>
      </Reveal>

      {error && !hasProducts && <p className="note error">{t("error")}</p>}

      {categories.length > 0 && (
        <FilterBar
          allLabel={t("all")}
          items={categories.map((c) => ({ key: c.slug, label: c.name }))}
          active={active}
          onChange={setActive}
        />
      )}

      <div className="pgrid" ref={gridRef}>
        {loading &&
          !hasProducts &&
          [1, 2, 3, 4].map((n) => <div key={n} className="pc-skel" />)}

        {shown.map((p, idx) => {
          const cover = p.images?.[0]?.url || p.image_url;
          const soldOut = p.total_stock === 0;

          return (
            <article className="pc" key={p.id}>
              <Link
                to={`/product/${p.slug}`}
                className={soldOut ? "pc-img out" : "pc-img"}
              >
                <img
                  src={optimize(cover, 600)}
                  srcSet={`${optimize(cover, 400)} 400w, ${optimize(cover, 800)} 800w`}
                  sizes="(max-width: 700px) 50vw, 300px"
                  alt={p.name}
                  width="400"
                  height="500"
                  loading={idx < 4 ? "eager" : "lazy"}
                  fetchPriority={idx < 2 ? "high" : "auto"}
                  decoding="async"
                />
                {p.discount_percent > 0 && (
                  <span className="sale-tag">-{p.discount_percent}%</span>
                )}
                {soldOut && <span className="tag">{t("sold_out")}</span>}
              </Link>

              <div className="pc-info">
                {p.category && (
                  <span className="pc-cat">{p.category.name}</span>
                )}
                <h3 className="pc-name">
                  <Link to={`/product/${p.slug}`}>{p.name}</Link>
                </h3>
                <Price p={p} />
              </div>
            </article>
          );
        })}
      </div>

      {!loading && hasProducts && shown.length === 0 && (
        <p className="note">{t("empty")}</p>
      )}
    </section>
  );
}
