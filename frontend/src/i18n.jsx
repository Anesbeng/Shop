import { createContext, useContext, useEffect, useState } from "react";

const dict = {
  fr: {
    cart: "Panier",
    hero_eyebrow: "Nouvelle collection",
    hero_title: "L'élégance qui vous ressemble",
    hero_sub: "Des pièces choisies avec soin, livrées partout en Algérie.",
    hero_cta: "Découvrir la collection",
    trust_1: "Paiement à la livraison",
    trust_2: "Livraison dans les 58 wilayas",
    trust_3: "Support WhatsApp",
    collection: "La collection",
    all: "Tout",
    choose_size: "Choisir une taille",
    add: "Ajouter au panier",
    added: "Ajouté ✓",
    sold_out: "Épuisé",
    only_left: "Plus que {n} en stock",
    empty: "Aucun produit dans cette catégorie.",
    loading: "Chargement...",
    error: "Impossible de charger les produits.",
    view_cart: "Voir le panier",
    follow: "Suivez-nous sur Instagram",
    rights: "Tous droits réservés.",
    scroll: "Défiler",
    back: "← Retour à la collection",
  },
  ar: {
    cart: "السلة",
    hero_eyebrow: "المجموعة الجديدة",
    hero_title: "أناقة تشبهك",
    hero_sub: "قطع مختارة بعناية، تصلك إلى كل ولايات الجزائر.",
    hero_cta: "اكتشف المجموعة",
    trust_1: "الدفع عند الاستلام",
    trust_2: "التوصيل إلى 58 ولاية",
    trust_3: "دعم عبر واتساب",
    collection: "المجموعة",
    all: "الكل",
    choose_size: "اختر المقاس",
    add: "أضف إلى السلة",
    added: "تمت الإضافة ✓",
    sold_out: "نفد المخزون",
    only_left: "بقي {n} فقط",
    empty: "لا توجد منتجات في هذه الفئة.",
    loading: "جارٍ التحميل...",
    error: "تعذّر تحميل المنتجات.",
    view_cart: "عرض السلة",
    follow: "تابعونا على إنستغرام",
    rights: "جميع الحقوق محفوظة.",
    scroll: "مرر",
    back: "← العودة إلى المجموعة",
  },
};

const LangContext = createContext();
export const useLang = () => useContext(LangContext);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "fr");

  useEffect(() => {
    localStorage.setItem("lang", lang);
  }, [lang]);

  const t = (key, vars = {}) =>
    Object.entries(vars).reduce(
      (s, [k, v]) => s.replace(`{${k}}`, v),
      dict[lang][key] ?? key,
    );

  return (
    <LangContext.Provider
      value={{ lang, setLang, t, dir: lang === "ar" ? "rtl" : "ltr" }}
    >
      {children}
    </LangContext.Provider>
  );
}
