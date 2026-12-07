import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ShopLayout from "../components/ShopLayout";
import Price from "../components/Price";
import { api } from "../api";
import { useCart } from "../CartContext";
import { useLang } from "../i18n";
import Reveal from "../components/Reveal";

export default function ProductPage() {
  const { slug } = useParams();
  const { add } = useCart();
  const { t } = useLang();
  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [idx, setIdx] = useState(0);
  const [variantId, setVariantId] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setProduct(null);
    setNotFound(false);
    setIdx(0);
    api
      .get(`/products/${slug}`)
      .then((r) => {
        setProduct(r.data);
        if (r.data.variants.length === 1) setVariantId(r.data.variants[0].id);
      })
      .catch(() => setNotFound(true));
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
      <div className="pp">
        <Reveal className="pp-gallery">
          <div className="pp-main">
            {gallery[idx] && <img src={gallery[idx]} alt={product.name} />}
            {product.discount_percent > 0 && (
              <span className="sale-tag">-{product.discount_percent}%</span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="pp-thumbs">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  className={i === idx ? "thumb-btn on" : "thumb-btn"}
                  onClick={() => setIdx(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal className="pp-info">
          {product.category && (
            <span className="cat">{product.category.name}</span>
          )}
          <h1>{product.name}</h1>
          <Price p={product} />
          {product.description && (
            <p className="pp-desc">{product.description}</p>
          )}

          {!single && (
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
              setTimeout(() => setAdded(false), 1200);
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

          <Link to="/cart" className="pp-link">
            {t("view_cart")}
          </Link>
          <Link to="/" className="pp-link">
            {t("back")}
          </Link>
        </Reveal>
      </div>
    );
  };

  return <ShopLayout solidNav>{body()}</ShopLayout>;
}
