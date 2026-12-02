import { useEffect, useState } from "react";

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat("en-PK", { dateStyle: "medium" }).format(new Date(value));
  } catch {
    return value;
  }
}

export default function TaxNewsSection({ lang = "en" }) {
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading");

  useEffect(() => {
    let active = true;
    fetch("/api/news?limit=8")
      .then((response) => {
        if (!response.ok) throw new Error("news unavailable");
        return response.json();
      })
      .then((payload) => {
        if (!active) return;
        setItems(Array.isArray(payload.items) ? payload.items : []);
        setState("ready");
      })
      .catch(() => active && setState("error"));
    return () => { active = false; };
  }, []);

  const urdu = lang === "ur";
  return (
    <section className="tax-news" aria-labelledby="tax-news-title">
      <div className="tax-news__header">
        <div>
          <p className="tax-news__eyebrow">{urdu ? "سرکاری ٹیکس اپ ڈیٹس" : "Official tax updates"}</p>
          <h2 id="tax-news-title">{urdu ? "ایف بی آر نیوز" : "FBR & tax news"}</h2>
          <p>{urdu ? "ایف بی آر کے پریس ریلیز سے روزانہ تازہ ہونے والی مختصر معلومات۔ اصل اعلان دیکھنے کے لیے لنک کھولیں۔" : "Short daily summaries from the FBR press-release index. Open the source link for the original announcement."}</p>
        </div>
        <span className="tax-news__badge">{urdu ? "روزانہ خودکار اپ ڈیٹ" : "Daily automatic update"}</span>
      </div>
      <div className="tax-news__scope">
        <strong>{urdu ? "ماخذ:" : "Source scope:"}</strong> {urdu ? "صرف FBR کی سرکاری پریس ریلیز" : "FBR official press releases only"} · {urdu ? "یہ عمومی معلومات ہے، ذاتی ٹیکس مشورہ نہیں۔" : "General information, not personal tax advice."}
      </div>
      {state === "loading" && <p className="tax-news__empty">{urdu ? "تازہ خبریں لوڈ ہو رہی ہیں…" : "Loading the latest updates…"}</p>}
      {state === "error" && <p className="tax-news__empty">{urdu ? "نیوز فیڈ ابھی دستیاب نہیں۔ براہ کرم بعد میں دوبارہ دیکھیں۔" : "The news feed is temporarily unavailable. Please try again later."}</p>}
      {state === "ready" && items.length === 0 && <p className="tax-news__empty">{urdu ? "پہلی روزانہ اپ ڈیٹ کے بعد خبریں یہاں ظاہر ہوں گی۔" : "The first daily refresh will populate this archive."}</p>}
      {items.length > 0 && <div className="tax-news__grid">{items.map((item) => (
        <article className="tax-news__card" key={item.id || item.fingerprint}>
          <div className="tax-news__meta"><span>{item.sourceLabel}</span><time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time></div>
          <h3>{urdu ? (item.titleUrdu || item.title) : item.title}</h3>
          <p>{urdu ? (item.summaryUrdu || item.summary) : item.summary}</p>
          <a href={item.sourceUrl} target="_blank" rel="noreferrer">{urdu ? "اصل سرکاری اعلان دیکھیں ↗" : "Read official release ↗"}</a>
        </article>
      ))}</div>}
      <p className="tax-news__note">{urdu ? "آخری کامیاب تازہ کاری کا وقت سرور کے مطابق ہے؛ فیڈ ایف بی آر کی دستیابی پر منحصر ہے۔" : "The archive shows only successfully ingested items; availability depends on the FBR source."}</p>
    </section>
  );
}
