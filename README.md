# PARMIS Luxury Restaurant — menu website template

A small, static, mobile-first menu site for showing restaurants in Herat a simple ordering page. Dari (default, right to left), Pashto (right to left), and English come from one config file. Customers build an order and send it on WhatsApp. There is no backend and no online payment. Payment is cash on delivery.

This copy is a **demo**. The dishes, prices, and photos are examples, not the restaurant’s real menu. A short “Demo” line is shown so it is not mistaken for the official site.

Real details used here:

- Name: PARMIS Luxury Restaurant (رستورانت لوکس پارمیس)
- Address: 16 Ghahreman Melli Blvd, Herat, Afghanistan
- Phone: 079 920 8282 (`+93 79 920 8282`)
- Hours: every day 10:30–23:00
- Google rating: 4.4 from 133 reviews
- Free delivery
- WhatsApp orders: `https://wa.me/93799208282`

## Screenshots

Phone shots are 375px wide. The “Closed now” badge follows the clock in Kabul (10:30–23:00).

- `docs/screenshots/dari_mobile.png` — Dari, the default
- `docs/screenshots/pashto_mobile.png` — Pashto
- `docs/screenshots/english_mobile.png` — English
- `docs/screenshots/cart_whatsapp_message.png` — cart and the WhatsApp text
- `docs/screenshots/desktop.png` — desktop, Dari

## Preview

From this folder:

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173`. The language switch is **دری / پښتو / English**.

Check the order text without a browser:

```bash
node tests/order.test.js
```

## Change the restaurant

Edit `data/restaurant.js`. That file is the whole template.

| What | Where |
| --- | --- |
| Name, short name, about, address | `name`, `shortName`, `about`, `address` (each has `fa`, `ps`, `en`) |
| Phone | `phoneDisplay`, `phoneIntl`, `phoneTel` (`tel:` link), `whatsapp` (digits only, country code, no `+`) |
| Hours | `hours.open`, `hours.close` as `HH:MM` |
| Rating | `rating.score`, `rating.count` |
| Colors | `theme` |
| Logo | `logo` as an image path, or `""` for the text wordmark |
| Hero photo | `hero.image` |
| Menu | `menu` categories and items |
| UI copy | `strings` |

Each dish looks like this:

```js
{
  id: "kabuli",
  price: 580,
  image: "images/kabuli.webp",
  width: 640,
  height: 427,
  name: { fa: "قابلی پلو", ps: "قابلي پلو", en: "Kabuli Palaw" },
  description: {
    fa: "برنج با گوشت گوسفند، هویج شیرین و کشمش",
    ps: "وریژې له غوښې، خوږو ګاجرو او کشمشو سره",
    en: "Rice with lamb, sweet carrot and raisins",
  },
}
```

`price` is an integer in Afghanis. Put photos in `images/` as compressed WebP (about 720×480 is enough) and point `image` at them. The hero can be a bit wider. Keep the first view light: one hero image, and let the rest lazy-load.

To add a language, add an entry to `languages`:

```js
{ id: "ar", label: "العربية", dir: "rtl", digits: "arabext" }
```

Use `digits: "latn"` for Western digits or `"arabext"` for ۰۱۲۳. Then add an `ar` string on every translated object (`name`, `about`, each dish, and every key in `strings`). If a key is missing, the site falls back to Dari, then English. `node tests/order.test.js` fails until every language is filled in.

The font is [Vazirmatn](https://github.com/rastikerdar/vazirmatn) (OFL, see `fonts/OFL.txt`). It covers Dari and the Pashto letters ښ ځ څ ډ ړ ږ ڼ ۍ ې, plus ټ and ګ. Regular and Bold are self-hosted so the page does not wait on a font CDN.

## Orders

The cart stores quantities in the browser only. **Order via WhatsApp** opens `wa.me` with the basket, name, address, optional note, total, and “cash on delivery”, in the active language. The same text is shown on the order sheet before it opens.

## Go live

Replace the example menu and photos first. Then:

1. Clear the three `strings.demo` values (or rewrite them) to remove the demo line.
2. Remove `<meta name="robots" content="noindex">` from `index.html` if the page should be indexed.

Any static host works. No build step. Publish this folder as-is.

- **Cloudflare Pages or Netlify:** create a project from the folder, build command empty, output directory `.` (or the repo root).
- **GitHub Pages:** Pages from the branch, root directory.
- **Render:** New **Static Site**. Build command: `echo static`. Publish directory: `.`.

Free static hosting is enough. Do not add a paid server for this site.

## Photos

Example photos are free-licensed (Wikimedia Commons and Unsplash) and credited in the footer. Swap them for the restaurant’s own pictures before a real launch.
