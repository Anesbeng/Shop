import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { api } from "../api";
import { useCart } from "../CartContext";
import { useLang } from "../i18n";
import Price from "./Price";

gsap.registerPlugin(ScrollTrigger);

export default function ProductGrid() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [active, setActive] = useState("all");
  const [picked, setPicked] = useState({});
  const [flash, setFlash] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const gridRef = useRef(null);
  const { add } = useCart();
  const { t } = useLang();

  const load = () =>
    Promise.all([api.get("/products"), api.get("/categories")])
      .then(([p, c]) => {
        setProducts(p.data);
        setCategories(c.data);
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

  useEffect(() => {
    if (!gridRef.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(".p-card");
      if (!cards.length) return;
      gsap.set(cards, { opacity: 0, y: 60 });
      ScrollTrigger.batch(cards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
          }),
      });
    }, gridRef);
    return () => ctx.revert();
  }, [active, products.length, loading]);

  return (
    <section id="products" className="collection">
      <div className="collection-head">
        <h2>{t("collection")}</h2>
      </div>

      {loading && <p className="note">{t("loading")}</p>}
      {error && !products.length && <p className="note error">{t("error")}</p>}

      {categories.length > 0 && (
        <div className="filters">
          <button
            className={active === "all" ? "chip on" : "chip"}
            onClick={() => setActive("all")}
          >
            {t("all")}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={active === c.slug ? "chip on" : "chip"}
              onClick={() => setActive(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div className="p-grid" ref={gridRef}>
        {shown.map((p) => {
          const single = p.variants.length === 1 ? p.variants[0] : null;
          const selectedId = picked[p.id] ?? single?.id ?? null;
          const selected = p.variants.find((v) => v.id === selectedId);
          const soldOut = p.total_stock === 0;
          const cover = p.images?.[0]?.url || p.image_url;
          const second = p.images?.[1]?.url;

          return (
            <article className="p-card" key={p.id}>
              <Link to={`/product/${p.slug}`} className="p-img">
                <img src={cover} alt={p.name} loading="lazy" />
                {second && (
                  <img className="alt" src={second} alt="" loading="lazy" />
                )}
                {p.discount_percent > 0 && (
                  <span className="sale-tag">-{p.discount_percent}%</span>
                )}
                {soldOut && <span className="tag">{t("sold_out")}</span>}
              </Link>

              <div className="p-info">
                {p.category && <span className="cat">{p.category.name}</span>}
                <h3>
                  <Link to={`/product/${p.slug}`}>{p.name}</Link>
                </h3>
                <Price p={p} />

                {!single && (
                  <div className="sizes">
                    {p.variants.map((v) => (
                      <button
                        type="button"
                        key={v.id}
                        className={selectedId === v.id ? "size on" : "size"}
                        disabled={v.stock === 0}
                        onClick={() => setPicked({ ...picked, [p.id]: v.id })}
                      >
                        {v.size}
                      </button>
                    ))}
                  </div>
                )}

                {selected && selected.stock > 0 && selected.stock <= 5 && (
                  <small className="low">
                    {t("only_left", { n: selected.stock })}
                  </small>
                )}

                <button
                  className="add"
                  disabled={soldOut || !selected || selected.stock === 0}
                  onClick={() => {
                    add(p, selected);
                    setFlash(p.id);
                    setTimeout(() => setFlash(null), 1200);
                  }}
                >
                  {soldOut
                    ? t("sold_out")
                    : !selected
                      ? t("choose_size")
                      : flash === p.id
                        ? t("added")
                        : t("add")}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!loading && shown.length === 0 && <p className="note">{t("empty")}</p>}
    </section>
  );
}
