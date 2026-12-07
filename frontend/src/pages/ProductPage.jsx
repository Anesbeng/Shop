import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ShopLayout from "../components/ShopLayout";
import Price from "../components/Price";
import Reveal from "../components/Reveal";
import { api } from "../api";
import { recallProduct } from "../cache";
import { useCart } from "../CartContext";
import { useLang } from "../i18n";
import { optimize } from "../utils";

export default function ProductPage() {
  const { slug } = useParams();
  const { add } = useCart();
  const { t } = useLang();

  // Opens instantly with the data the home page already loaded
  const [product, setProduct] = useState(() => recallProduct(slug));
  const [notFound, setNotFound] = useState(false);
  const [idx, setIdx] = useState(0);
  const [variantId, setVariantId] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const cached = recallProduct(slug);
    setProduct(cached);
    setNotFound(false);
    setIdx(0);
    setVariantId(cached?.variants.length === 1 ? cached.variants[0].id : null);

    let alive = true;
    api
      .get(`/products/${slug}`)
      .then((r) => {
        if (!alive) return;
        setProduct(r.data); // fresh stock and price
        setVariantId(
          (v) =>
            v ?? (r.data.variants.length === 1 ? r.data.variants[0].id : null),
        );
      })
      .catch(() => {
        if (alive && !cached) setNotFound(true);
      });

    return () => {
      alive = false;
    };
  }, [slug]);

  const body = () => {
    if (notFound) return <p className="note error">{t("error")}</p>;
    if (!product) return <p className="note">{t("loading")}</p>;

    const gallery = product.images?.length
      ? product.images.map((i) => i.url)
      : product.image_url
        ? [product.image_url]
        : [];
    const single = product.variants.length === 1;
    const selected = product.variants.find((v) => v.id === variantId);
    const soldOut = product.total_stock === 0;

    return (
      <div className="pdp">
        <Reveal className="pdp-gallery" x={-40} y={0}>
          <div className="pdp-main">
            {gallery[idx] && (
              <img
                src={optimize(gallery[idx], 1000)}
                alt={product.name}
                width="1000"
                height="1250"
                fetchPriority="high"
                decoding="async"
              />
            )}
            {product.discount_percent > 0 && (
              <span className="sale-tag">-{product.discount_percent}%</span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="pdp-thumbs">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className={i === idx ? "pdp-thumb on" : "pdp-thumb"}
                  onClick={() => setIdx(i)}
                >
                  <img
                    src={optimize(src, 160)}
                    alt=""
                    width="76"
                    height="96"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal className="pdp-info" x={40} y={0} delay={0.15}>
          {product.category && (
            <span className="pc-cat">{product.category.name}</span>
          )}
          <h1>{product.name}</h1>
          <Price p={product} />

          {product.description && (
            <p className="pdp-desc">{product.description}</p>
          )}

          {!single && (
            <>
              <span className="pdp-label">{t("size")}</span>
              <div className="sizes">
                {product.variants.map((v) => (
                  <button
                    type="button"
                    key={v.id}
                    className={variantId === v.id ? "size on" : "size"}
                    disabled={v.stock === 0}
                    onClick={() => setVariantId(v.id)}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </>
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
              add(product, selected);
              setAdded(true);
              setTimeout(() => setAdded(false), 1400);
            }}
          >
            {soldOut
              ? t("sold_out")
              : !selected
                ? t("choose_size")
                : added
                  ? t("added")
                  : t("add")}
          </button>

          <ul className="pdp-perks">
            <li>{t("trust_1")}</li>
            <li>{t("trust_2")}</li>
            <li>{t("trust_3")}</li>
          </ul>

          <Link to="/cart" className="pdp-link">
            {t("view_cart")}
          </Link>
          <Link to="/#products" className="pdp-link">
            {t("back")}
          </Link>
        </Reveal>
      </div>
    );
  };

  return (
    <ShopLayout solidNav sticky>
      {body()}
    </ShopLayout>
  );
}
