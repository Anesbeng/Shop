import { createContext, useContext, useEffect, useState } from "react";

const dict = {
  fr: {
    cart: "Panier",
    hero_eyebrow: "Nouvelle collection",
    hero_title: "L'élégance qui vous ressemble",
    hero_sub: "Des pièces choisies avec soin, livrées partout en Algérie.",
    hero_cta: "Découvrir la collection",
    trust_1: "Paiement à la livraison",
    trust_2: "Livraison dans toute l'Algérie",
    trust_3: "Support WhatsApp",
    collection: "La collection",
    all: "Tout",
    size: "Taille",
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
    cart_title: "Votre panier",
    cart_empty: "Votre panier est vide.",
    cart_browse: "Découvrir la collection",
    continue: "← Continuer vos achats",
    remove: "Retirer",
    details: "Informations de livraison",
    full_name: "Nom complet",
    phone: "Téléphone (05 / 06 / 07...)",
    select_wilaya: "Choisissez votre wilaya",
    commune: "Commune",
    address: "Adresse complète",
    notes: "Notes (optionnel)",
    summary: "Récapitulatif",
    products: "Produits",
    delivery: "Livraison",
    choose_wilaya: "Choisir une wilaya",
    final_price: "Total à payer",
    place_order: "Confirmer la commande",
    sending: "Envoi en cours...",
    cod: "Paiement à la livraison",
    order_ok: "Commande #{id} confirmée !",
    order_ok_sub:
      "Total à payer à la livraison : {total}. Nous vous appelons bientôt pour confirmer.",
    slow: "Le serveur met du temps à répondre. Patientez une minute et contactez la boutique avant de commander à nouveau, pour éviter un doublon.",
    error_generic: "Une erreur est survenue.",
  },
  ar: {
    cart: "السلة",
    hero_eyebrow: "المجموعة الجديدة",
    hero_title: "أناقة تشبهك",
    hero_sub: "قطع مختارة بعناية، تصلك إلى كل ولايات الجزائر.",
    hero_cta: "اكتشف المجموعة",
    trust_1: "الدفع عند الاستلام",
    trust_2: "التوصيل إلى كل الجزائر",
    trust_3: "دعم عبر واتساب",
    collection: "المجموعة",
    all: "الكل",
    size: "المقاس",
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
    cart_title: "سلة المشتريات",
    cart_empty: "سلتك فارغة.",
    cart_browse: "اكتشف المجموعة",
    continue: "← متابعة التسوق",
    remove: "حذف",
    details: "معلومات التوصيل",
    full_name: "الاسم الكامل",
    phone: "الهاتف (05 / 06 / 07...)",
    select_wilaya: "اختر ولايتك",
    commune: "البلدية",
    address: "العنوان الكامل",
    notes: "ملاحظات (اختياري)",
    summary: "ملخص الطلب",
    products: "المنتجات",
    delivery: "التوصيل",
    choose_wilaya: "اختر الولاية",
    final_price: "المبلغ الإجمالي",
    place_order: "تأكيد الطلب",
    sending: "جارٍ الإرسال...",
    cod: "الدفع عند الاستلام",
    order_ok: "تم تأكيد الطلب #{id}!",
    order_ok_sub:
      "المبلغ المطلوب عند الاستلام: {total}. سنتصل بك قريباً للتأكيد.",
    slow: "الخادم بطيء في الاستجابة. انتظر دقيقة وتواصل مع المتجر قبل إعادة الطلب لتفادي التكرار.",
    error_generic: "حدث خطأ ما.",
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
