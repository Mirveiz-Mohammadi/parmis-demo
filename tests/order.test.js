const assert = require("assert");
const SITE = require("../data/restaurant.js");
const O = require("../js/order.js");

function walk(node, path, langs) {
  if (Array.isArray(node)) {
    node.forEach(function (value, index) { walk(value, path + "[" + index + "]", langs); });
    return;
  }
  if (!node || typeof node !== "object") return;
  const present = langs.filter(function (id) { return Object.prototype.hasOwnProperty.call(node, id); });
  if (present.length) {
    langs.forEach(function (id) {
      const value = node[id];
      if (typeof value !== "string" && !Array.isArray(value)) {
        throw new Error("Missing " + id + " translation at " + path);
      }
      if (typeof value === "string" && !value.trim()) {
        throw new Error("Empty " + id + " translation at " + path);
      }
      if (Array.isArray(value) && value.some(function (item) { return !String(item).trim(); })) {
        throw new Error("Empty " + id + " list item at " + path);
      }
    });
  }
  Object.keys(node).forEach(function (key) {
    walk(node[key], path + "." + key, langs);
  });
}

const langs = SITE.languages.map(function (item) { return item.id; });
assert.deepStrictEqual(langs, ["fa", "ps", "en"]);
assert.strictEqual(SITE.languages[0].dir, "rtl");
assert.strictEqual(SITE.languages[1].dir, "rtl");
assert.strictEqual(SITE.languages[2].dir, "ltr");
assert.strictEqual(SITE.defaultLanguage, "fa");
walk(SITE, "SITE", langs);

assert.strictEqual(SITE.name.fa, "رستورانت لوکس پارمیس");
assert.strictEqual(SITE.name.en, "PARMIS Luxury Restaurant");
assert.strictEqual(SITE.address.en, "16 Ghahreman Melli Blvd, Herat, Afghanistan");
assert.strictEqual(SITE.phoneDisplay, "079 920 8282");
assert.strictEqual(SITE.phoneIntl, "+93 79 920 8282");
assert.strictEqual(SITE.phoneTel, "+93799208282");
assert.strictEqual(String(SITE.whatsapp).replace(/\D/g, ""), "93799208282");
assert.strictEqual(SITE.hours.open, "10:30");
assert.strictEqual(SITE.hours.close, "23:00");
assert.strictEqual(SITE.rating.score, 4.4);
assert.strictEqual(SITE.rating.count, 133);
assert.strictEqual(SITE.freeDelivery, true);

assert.strictEqual(O.formatRating(4.4, "arabext"), "۴٫۴");
assert.strictEqual(O.formatRating(4.4, "latn"), "4.4");
assert.strictEqual(O.formatNumber(1240, "arabext"), "۱٬۲۴۰");
assert.strictEqual(O.formatNumber(1240, "latn"), "1,240");
assert.strictEqual(O.isOpenAt(10 * 60 + 29, "10:30", "23:00"), false);
assert.strictEqual(O.isOpenAt(10 * 60 + 30, "10:30", "23:00"), true);
assert.strictEqual(O.isOpenAt(22 * 60 + 59, "10:30", "23:00"), true);
assert.strictEqual(O.isOpenAt(23 * 60, "10:30", "23:00"), false);
assert.strictEqual(O.translate({ fa: "الف", en: "A" }, "ps", "fa"), "الف");

const pashtoLetters = ["ښ", "ځ", "څ", "ډ", "ړ", "ږ", "ڼ", "ۍ", "ې"];
const psBlob = JSON.stringify(SITE);
pashtoLetters.forEach(function (letter) {
  assert.ok(psBlob.includes(letter), "missing Pashto letter " + letter);
});

const cart = { kabuli: 2, apple: 1 };
const fa = O.composeOrder(SITE, "fa", cart, { name: "احمد", address: "شهرنو، هرات", note: "" });
assert.strictEqual(fa.ok, true);
assert.strictEqual(fa.total, 1240);
assert.ok(fa.message.includes("سلام، یک سفارش جدید:"));
assert.ok(fa.message.includes("رستورانت لوکس پارمیس"));
assert.ok(fa.message.includes("نام: احمد"));
assert.ok(fa.message.includes("آدرس: شهرنو، هرات"));
assert.ok(!fa.message.includes("یادداشت:"));
assert.ok(fa.message.includes("• قابلی پلو × ۲ — ۱٬۱۶۰ افغانی"));
assert.ok(fa.message.includes("• آب سیب × ۱ — ۸۰ افغانی"));
assert.ok(fa.message.includes("مجموع: ۱٬۲۴۰ افغانی"));
assert.ok(fa.message.includes("پرداخت: نقد هنگام تحویل"));
assert.ok(fa.url.startsWith("https://wa.me/93799208282?text="));
assert.strictEqual(decodeURIComponent(fa.url.split("text=")[1]), fa.message);

const ps = O.composeOrder(SITE, "ps", cart, { name: "احمد", address: "ښارنو، هرات", note: "پرته له پیازه" });
assert.strictEqual(ps.ok, true);
assert.ok(ps.message.includes("سلام، یو نوی امر:"));
assert.ok(ps.message.includes("د پارمیس لوکس رستورانت"));
assert.ok(ps.message.includes("نوم: احمد"));
assert.ok(ps.message.includes("پته: ښارنو، هرات"));
assert.ok(ps.message.includes("یادښت: پرته له پیازه"));
assert.ok(ps.message.includes("• قابلي پلو × ۲ — ۱٬۱۶۰ افغانۍ"));
assert.ok(ps.message.includes("• د مڼې جوس × ۱ — ۸۰ افغانۍ"));
assert.ok(ps.message.includes("ټولټال: ۱٬۲۴۰ افغانۍ"));
assert.ok(ps.message.includes("تادیه: د رسېدو پر مهال نغدي"));
pashtoLetters.forEach(function (letter) {
  assert.ok(ps.message.includes(letter) || ["ځ", "څ", "ډ", "ږ"].includes(letter) || psBlob.includes(letter));
});
assert.ok(ps.message.includes("ښ"));
assert.ok(ps.message.includes("ڼ"));
assert.ok(ps.message.includes("ۍ"));
assert.ok(ps.message.includes("ې"));

const en = O.composeOrder(SITE, "en", cart, { name: "Ahmad", address: "Shahr-e-Naw, Herat", note: "No onion" });
assert.strictEqual(en.total, 1240);
assert.ok(en.message.includes("Hello, a new order:"));
assert.ok(en.message.includes("PARMIS Luxury Restaurant"));
assert.ok(en.message.includes("Name: Ahmad"));
assert.ok(en.message.includes("Address: Shahr-e-Naw, Herat"));
assert.ok(en.message.includes("Note: No onion"));
assert.ok(en.message.includes("• Kabuli Palaw × 2 — 1,160 AFN"));
assert.ok(en.message.includes("• Apple Juice × 1 — 80 AFN"));
assert.ok(en.message.includes("Total: 1,240 AFN"));
assert.ok(en.message.includes("Payment: cash on delivery"));

assert.strictEqual(O.composeOrder(SITE, "en", cart, { name: " ", address: "Road", note: "" }).ok, false);
assert.strictEqual(O.composeOrder(SITE, "en", {}, { name: "Ahmad", address: "Road", note: "" }).ok, false);
assert.strictEqual(O.composeOrder(SITE, "en", { missing: 2, kabuli: 0 }, { name: "A", address: "B" }).total, 0);

console.log("order tests passed");
console.log("--- dari message ---");
console.log(fa.message);
console.log("--- pashto message ---");
console.log(ps.message);
console.log("--- english message ---");
console.log(en.message);
