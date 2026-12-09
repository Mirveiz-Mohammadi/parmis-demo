/* Pure order helpers. Works in the browser and in Node tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ParmisOrder = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const EASTERN = "۰۱۲۳۴۵۶۷۸۹";

  function translate(dict, lang, fallbackLang) {
    if (dict == null) return "";
    if (typeof dict !== "object") return String(dict);
    if (Object.prototype.hasOwnProperty.call(dict, lang) && dict[lang]) return dict[lang];
    if (fallbackLang && Object.prototype.hasOwnProperty.call(dict, fallbackLang) && dict[fallbackLang]) {
      return dict[fallbackLang];
    }
    if (dict.en) return dict.en;
    const values = Object.values(dict);
    return values.length ? values[0] : "";
  }

  function digitStyle(site, lang) {
    const meta = (site.languages || []).find(function (item) { return item.id === lang; });
    if (meta && meta.digits) return meta.digits;
    return lang === "en" ? "latn" : "arabext";
  }

  function localizeDigits(value, style) {
    const str = String(value);
    if (style !== "arabext") return str;
    return str.replace(/\d/g, function (digit) { return EASTERN[digit]; });
  }

  function formatNumber(value, style) {
    const n = Math.round(Number(value) || 0);
    const grouped = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, style === "arabext" ? "٬" : ",");
    return (n < 0 ? "-" : "") + localizeDigits(grouped, style);
  }

  function formatClock(hhmm, style) {
    return localizeDigits(hhmm, style);
  }

  function formatMoney(amount, style, currency) {
    return formatNumber(amount, style) + " " + currency;
  }

  function formatRating(score, style) {
    const raw = Number(score).toFixed(1);
    const sep = style === "arabext" ? "٫" : ".";
    return localizeDigits(raw.replace(".", sep), style);
  }

  function isOpenAt(minutes, open, close) {
    const toMin = function (hhmm) {
      const parts = String(hhmm).split(":");
      return Number(parts[0]) * 60 + Number(parts[1]);
    };
    return minutes >= toMin(open) && minutes < toMin(close);
  }

  function kabulMinutes(date) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kabul",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const parts = {};
    fmt.formatToParts(date).forEach(function (part) {
      if (part.type !== "literal") parts[part.type] = part.value;
    });
    return Number(parts.hour) * 60 + Number(parts.minute);
  }

  function buildOrderMessage(site, lang, lines, customer) {
    const fallback = site.defaultLanguage;
    const style = digitStyle(site, lang);
    const t = function (key) { return translate(site.strings[key], lang, fallback); };
    const currency = t("currency");
    const name = (customer.name || "").trim();
    const address = (customer.address || "").trim();
    const note = (customer.note || "").trim();
    const total = lines.reduce(function (sum, line) { return sum + line.lineTotal; }, 0);
    const out = [
      t("waGreeting"),
      translate(site.name, lang, fallback),
      "",
      t("waName") + ": " + name,
      t("waAddress") + ": " + address,
    ];
    if (note) out.push(t("waNote") + ": " + note);
    out.push("");
    lines.forEach(function (line) {
      out.push("• " + line.name + " × " + formatNumber(line.qty, style) + " — " + formatMoney(line.lineTotal, style, currency));
    });
    out.push("");
    out.push(t("waTotal") + ": " + formatMoney(total, style, currency));
    out.push(t("waPayment"));
    return out.join("\n");
  }

  function whatsappUrl(phone, message) {
    const digits = String(phone).replace(/\D/g, "");
    return "https://wa.me/" + digits + "?text=" + encodeURIComponent(message);
  }

  function composeOrder(site, lang, cart, customer) {
    const fallback = site.defaultLanguage;
    const items = {};
    (site.menu || []).forEach(function (category) {
      category.items.forEach(function (item) { items[item.id] = item; });
    });
    const lines = [];
    Object.keys(cart || {}).forEach(function (id) {
      const qty = Math.round(Number(cart[id]) || 0);
      const item = items[id];
      if (!item || qty < 1) return;
      lines.push({
        id: id,
        name: translate(item.name, lang, fallback),
        qty: qty,
        lineTotal: item.price * qty,
      });
    });
    const total = lines.reduce(function (sum, line) { return sum + line.lineTotal; }, 0);
    const name = (customer.name || "").trim();
    const address = (customer.address || "").trim();
    const message = lines.length
      ? buildOrderMessage(site, lang, lines, customer || {})
      : "";
    return {
      ok: lines.length > 0 && name.length > 0 && address.length > 0,
      lines: lines,
      total: total,
      message: message,
      url: message ? whatsappUrl(site.whatsapp, message) : "",
    };
  }

  return {
    translate: translate,
    digitStyle: digitStyle,
    localizeDigits: localizeDigits,
    formatNumber: formatNumber,
    formatClock: formatClock,
    formatMoney: formatMoney,
    formatRating: formatRating,
    isOpenAt: isOpenAt,
    kabulMinutes: kabulMinutes,
    buildOrderMessage: buildOrderMessage,
    whatsappUrl: whatsappUrl,
    composeOrder: composeOrder,
  };
});
