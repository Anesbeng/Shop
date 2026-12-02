import { useLang } from "../i18n";

export default function TrustBar() {
  const { t } = useLang();
  const items = [t("trust_1"), t("trust_2"), t("trust_3")];
  const row = [...items, ...items, ...items, ...items];

  return (
    <div className="trust">
      <div className="trust-track">
        {[0, 1].map((n) => (
          <div className="trust-row" key={n}>
            {row.map((text, i) => (
              <span key={i}>
                {text}
                <i>✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
