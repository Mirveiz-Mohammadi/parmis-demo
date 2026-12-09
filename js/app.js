(function () {
  const O = globalThis.ParmisOrder;
  const MAX_QTY = 30;
  const STORAGE = {
    lang: "parmis-lang",
    cart: "parmis-cart",
    customer: "parmis-customer",
  };

  const ICON_PHONE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.24 11 11 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11 11 0 00.57 3.6 1 1 0 01-.25 1L6.6 10.8z"/></svg>';
  const ICON_WA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12.04 3C7.3 3 3.4 6.84 3.4 11.56c0 1.5.4 2.96 1.16 4.24L3.3 21l5.34-1.22a8.7 8.7 0 003.4.68h.01c4.74 0 8.64-3.84 8.64-8.56C20.69 6.84 16.78 3 12.04 3zm5.02 12.16c-.21.58-1.22 1.1-1.7 1.16-.44.06-.99.09-1.6-.1-.37-.11-.84-.27-1.45-.53-2.55-1.1-4.21-3.67-4.34-3.84-.12-.17-1.04-1.38-1.04-2.64 0-1.25.66-1.87.89-2.12.23-.26.5-.32.67-.32h.48c.15 0 .36-.06.56.43.21.5.71 1.73.77 1.86.06.13.1.28.02.45-.08.17-.12.28-.24.43-.12.15-.25.33-.36.44-.12.12-.24.25-.1.49.14.23.62 1.02 1.33 1.65.91.81 1.68 1.06 1.92 1.18.24.12.38.1.52-.06.14-.17.6-.7.76-.94.16-.23.32-.2.54-.12.22.08 1.4.66 1.64.78.24.12.4.18.46.28.06.1.06.58-.15 1.16z"/></svg>';
  const ICON_PIN = '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 00-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z"/></svg>';
  const ICON_BAG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M6 8h12l-1 12H7L6 8z"/><path fill="none" stroke="currentColor" stroke-width="1.8" d="M9 8V7a3 3 0 016 0v1"/></svg>';

  const state = {
    lang: readLang(),
    cart: readJSON(STORAGE.cart, {}),
    customer: readJSON(STORAGE.customer, { name: "", address: "", note: "" }),
    cartOpen: false,
    showError: false,
  };
  let lastFocus = null;

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* ignore quota */ }
  }

  function readLang() {
    const saved = readJSON(STORAGE.lang, null);
    const known = SITE.languages.some(function (item) { return item.id === saved; });
    return known ? saved : SITE.defaultLanguage;
  }

  function langMeta() {
    return SITE.languages.find(function (item) { return item.id === state.lang; }) || SITE.languages[0];
  }

  function tr(key) {
    return O.translate(SITE.strings[key], state.lang, SITE.defaultLanguage);
  }

  function field(name) {
    return O.translate(SITE[name], state.lang, SITE.defaultLanguage);
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyTheme() {
    const map = {
      ink: "--ink",
      burgundy: "--burgundy",
      burgundyDeep: "--burgundy-deep",
      gold: "--gold",
      goldSoft: "--gold-soft",
      cream: "--cream",
      whatsapp: "--whatsapp",
    };
    Object.keys(map).forEach(function (key) {
      if (SITE.theme && SITE.theme[key]) {
        document.documentElement.style.setProperty(map[key], SITE.theme[key]);
      }
    });
  }

  function items() {
    const list = [];
    SITE.menu.forEach(function (category) {
      category.items.forEach(function (item) { list.push(item); });
    });
    return list;
  }

  function order() {
    return O.composeOrder(SITE, state.lang, state.cart, state.customer);
  }

  function buildPage() {
    const quick = [
      ["#menu", "navMenu"],
      ["#about", "navAbout"],
      ["#hours", "navHours"],
      ["#location", "navLocation"],
    ].map(function (entry) {
      return '<a href="' + entry[0] + '" data-i18n="' + entry[1] + '"></a>';
    }).join("");

    const langs = SITE.languages.map(function (item) {
      return '<button type="button" data-lang="' + esc(item.id) + '">' + esc(item.label) + "</button>";
    }).join("");

    const chips = SITE.menu.map(function (category) {
      return '<a href="#cat-' + esc(category.id) + '" data-cat-link="' + esc(category.id) + '"></a>';
    }).join("");

    const menu = SITE.menu.map(function (category) {
      const cards = category.items.map(function (item) {
        return (
          '<article class="card">' +
            '<div class="card-media">' +
              '<img src="' + esc(item.image) + '" width="' + item.width + '" height="' + item.height + '" alt="" data-alt-for="' + esc(item.id) + '" loading="lazy" decoding="async">' +
            "</div>" +
            '<div class="card-body">' +
              '<div class="card-top">' +
                '<h3 data-name-for="' + esc(item.id) + '"></h3>' +
                '<p class="price" data-price-for="' + esc(item.id) + '"></p>' +
              "</div>" +
              '<p class="desc" data-desc-for="' + esc(item.id) + '"></p>' +
              '<div class="card-actions" data-adder="' + esc(item.id) + '"></div>' +
            "</div>" +
          "</article>"
        );
      }).join("");
      return (
        '<section class="cat" id="cat-' + esc(category.id) + '">' +
          '<h2 data-cat-title="' + esc(category.id) + '"></h2>' +
          '<div class="grid">' + cards + "</div>" +
        "</section>"
      );
    }).join("");

    const days = SITE.strings.days.fa.map(function (_, index) {
      return '<li data-day="' + index + '"></li>';
    }).join("");

    const logo = SITE.logo
      ? '<img class="logo-img" src="' + esc(SITE.logo) + '" alt="">'
      : "";

    return (
      '<a class="skip" href="#menu" data-i18n="navMenu"></a>' +
      '<p class="demo" data-i18n="demo"></p>' +
      '<header class="site-header">' +
        '<div class="header-inner">' +
          '<a class="logo" href="#top">' + logo + '<span data-field="shortName"></span></a>' +
          '<nav class="quick" data-i18n-aria="navMenu">' + quick + "</nav>" +
          '<div class="header-tools">' +
            '<div class="lang" role="group" data-i18n-aria="languageLabel">' + langs + "</div>" +
            '<button type="button" class="icon-btn" id="open-cart" data-open-cart data-i18n-aria="cartLabel">' +
              ICON_BAG +
              '<span class="badge" id="cart-badge" hidden>0</span>' +
            "</button>" +
          "</div>" +
        "</div>" +
      "</header>" +
      '<main id="top">' +
        '<section class="hero">' +
          '<img class="hero-photo" src="' + esc(SITE.hero.image) + '" width="' + SITE.hero.width + '" height="' + SITE.hero.height + '" alt="" fetchpriority="high" decoding="async">' +
          '<div class="hero-copy wrap">' +
            '<p class="kicker" dir="ltr">' + esc(SITE.kicker) + "</p>" +
            '<h1 data-field="name"></h1>' +
            '<p class="tagline" data-field="tagline"></p>' +
            '<div class="hero-meta">' +
              '<p class="rating"><span class="stars" dir="ltr" style="--score:' + Number(SITE.rating.score) + '"><span class="stars-base">★★★★★</span><span class="stars-fill">★★★★★</span></span> <span id="rating-text"></span></p>' +
              '<p class="pills"><span class="pill" id="open-badge" hidden></span><span class="pill" data-i18n="freeDelivery"></span><span class="pill" id="hours-pill" dir="auto"></span></p>' +
            "</div>" +
            '<div class="hero-actions">' +
              '<a class="btn gold" data-tel>' + ICON_PHONE + '<span data-i18n="call"></span></a>' +
              '<a class="btn wa" data-wa="chat" target="_blank" rel="noopener noreferrer">' + ICON_WA + '<span data-i18n="whatsapp"></span></a>' +
              '<a class="btn ghost" href="#menu"><span data-i18n="viewMenu"></span></a>' +
            "</div>" +
          "</div>" +
        "</section>" +
        '<div class="chips-bar"><nav class="chips wrap" id="menu">' + chips + "</nav></div>" +
        '<div class="wrap menu-intro">' +
          '<h2 data-i18n="menuTitle"></h2>' +
          '<p class="notice" data-i18n="exampleNotice"></p>' +
        "</div>" +
        '<div class="wrap menu">' + menu + "</div>" +
        '<div class="band">' +
          '<div class="wrap info-grid">' +
            '<article id="about" class="panel">' +
              '<h2 data-i18n="aboutTitle"></h2>' +
              '<p data-field="about"></p>' +
            "</article>" +
            '<article id="hours" class="panel">' +
              '<h2 data-i18n="hoursTitle"></h2>' +
              '<p class="every" data-i18n="everyDay"></p>' +
              '<p class="hours-big" id="hours-range"></p>' +
              '<ul class="week">' + days + "</ul>" +
            "</article>" +
            '<article id="location" class="panel location-card">' +
              '<div class="map-art">' + ICON_PIN + "</div>" +
              '<h2 data-i18n="locationTitle"></h2>' +
              '<p data-field="address"></p>' +
              '<p class="phones"><a data-tel><bdi class="phone-local" dir="ltr"></bdi></a><br><bdi class="phone-intl" dir="ltr"></bdi></p>' +
              '<a class="btn gold" id="map-link" target="_blank" rel="noopener noreferrer"><span data-i18n="openMap"></span></a>' +
            "</article>" +
          "</div>" +
        "</div>" +
      "</main>" +
      '<footer>' +
        '<div class="wrap footer-grid">' +
          '<div>' +
            '<strong data-field="name"></strong>' +
            '<p data-field="address"></p>' +
            '<p><a data-tel><bdi class="phone-local" dir="ltr"></bdi></a></p>' +
          "</div>" +
          '<p class="demo-foot" data-i18n="demo"></p>' +
          '<details class="credits">' +
            '<summary data-i18n="credits"></summary>' +
            '<ul id="credit-list"></ul>' +
          "</details>" +
        "</div>" +
      "</footer>" +
      '<div class="cart-bar" id="cart-bar" hidden>' +
        '<button type="button" data-open-cart>' +
          '<span id="bar-summary"></span>' +
          '<span data-i18n="cartTitle"></span>' +
        "</button>" +
      "</div>" +
      '<div class="cart-layer" id="cart-layer" hidden>' +
        '<button type="button" class="cart-backdrop" data-close-cart data-i18n-aria="close"></button>' +
        '<aside class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">' +
          '<div class="cart-scroll">' +
            '<div class="cart-head">' +
              '<h2 id="cart-title" data-i18n="cartTitle"></h2>' +
              '<button type="button" class="icon-btn" data-close-cart data-i18n-aria="close">×</button>' +
            "</div>" +
            '<p id="cart-empty" data-i18n="emptyCart"></p>' +
            '<div id="cart-lines"></div>' +
            '<form id="order-form">' +
              '<label><span data-i18n="yourName"></span><input id="cust-name" name="name" autocomplete="name" maxlength="80" data-i18n-ph="namePh"></label>' +
              '<label><span data-i18n="yourAddress"></span><input id="cust-address" name="address" autocomplete="street-address" maxlength="160" data-i18n-ph="addressPh"></label>' +
              '<label><span data-i18n="note"></span><textarea id="cust-note" name="note" maxlength="240" data-i18n-ph="notePh"></textarea></label>' +
            "</form>" +
            '<div class="total-row"><span data-i18n="total"></span><strong id="cart-total"></strong></div>' +
            '<p class="pay" data-i18n="payment"></p>' +
            '<p class="msg-label" id="preview-label" data-i18n="messageLabel" hidden></p>' +
            '<pre class="preview" id="order-preview" hidden></pre>' +
            '<p class="error" id="order-error" hidden></p>' +
          "</div>" +
          '<div class="cart-foot">' +
            '<a class="btn wa" id="order-link" target="_blank" rel="noopener noreferrer" href="#order" aria-disabled="true">' + ICON_WA + '<span data-i18n="orderWa"></span></a>' +
            '<button type="button" class="text-btn" data-clear-cart data-i18n="clear"></button>' +
          "</div>" +
        "</aside>" +
      "</div>"
    );
  }

  function bind() {
    document.body.addEventListener("click", onClick);
    document.getElementById("order-form").addEventListener("input", onInput);
    document.getElementById("order-form").addEventListener("submit", function (event) {
      event.preventDefault();
      document.getElementById("order-link").click();
    });
    document.getElementById("order-link").addEventListener("click", onOrderClick);
    document.addEventListener("keydown", onKey);
    document.body.addEventListener("error", function (event) {
      if (event.target && event.target.tagName === "IMG") event.target.classList.add("missing");
    }, true);

    const header = document.querySelector(".site-header");
    const chips = document.querySelector(".chips-bar");
    const setHead = function () {
      document.documentElement.style.setProperty("--head-h", header.offsetHeight + "px");
      if (chips) document.documentElement.style.setProperty("--chips-h", chips.offsetHeight + "px");
    };
    setHead();
    if (typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(setHead);
      observer.observe(header);
      if (chips) observer.observe(chips);
    }
    window.addEventListener("resize", setHead);

    document.getElementById("cust-name").value = state.customer.name || "";
    document.getElementById("cust-address").value = state.customer.address || "";
    document.getElementById("cust-note").value = state.customer.note || "";

    document.querySelectorAll(".phone-local").forEach(function (el) { el.textContent = SITE.phoneDisplay; });
    document.querySelectorAll(".phone-intl").forEach(function (el) { el.textContent = SITE.phoneIntl; });
    document.querySelectorAll("[data-tel]").forEach(function (el) { el.href = "tel:" + SITE.phoneTel; });
    const chat = "https://wa.me/" + String(SITE.whatsapp).replace(/\D/g, "");
    document.querySelectorAll("[data-wa='chat']").forEach(function (el) { el.href = chat; });
    document.getElementById("map-link").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(SITE.mapsQuery);
    document.getElementById("credit-list").innerHTML = (SITE.photoCredits || []).map(function (credit) {
      return '<li><a href="' + esc(credit.href) + '" target="_blank" rel="noopener noreferrer">' + esc(credit.caption) + "</a></li>";
    }).join("");
  }

  function onClick(event) {
    const target = event.target.closest("[data-lang],[data-add],[data-inc],[data-dec],[data-open-cart],[data-close-cart],[data-clear-cart]");
    if (!target) return;
    if (target.dataset.lang) {
      state.lang = target.dataset.lang;
      writeJSON(STORAGE.lang, state.lang);
      applyI18n();
      renderCart();
      return;
    }
    if (target.dataset.add || target.dataset.inc) {
      const id = target.dataset.add || target.dataset.inc;
      setQty(id, (Number(state.cart[id]) || 0) + 1);
      return;
    }
    if (target.dataset.dec) {
      setQty(target.dataset.dec, (Number(state.cart[target.dataset.dec]) || 0) - 1);
      return;
    }
    if (target.hasAttribute("data-open-cart")) { openCart(); return; }
    if (target.hasAttribute("data-close-cart")) { closeCart(); return; }
    if (target.hasAttribute("data-clear-cart")) {
      state.cart = {};
      state.showError = false;
      writeJSON(STORAGE.cart, state.cart);
      renderCart();
    }
  }

  function onInput(event) {
    const input = event.target;
    if (!input.name) return;
    state.customer[input.name] = input.value;
    state.showError = false;
    writeJSON(STORAGE.customer, state.customer);
    syncOrder();
  }

  function onOrderClick(event) {
    const current = order();
    if (!current.ok) {
      event.preventDefault();
      state.showError = true;
      syncOrder();
      const name = document.getElementById("cust-name");
      const address = document.getElementById("cust-address");
      if (!name.value.trim()) name.focus();
      else address.focus();
    }
  }

  function onKey(event) {
    if (event.key === "Escape" && state.cartOpen) {
      closeCart();
      return;
    }
    if (event.key !== "Tab" || !state.cartOpen) return;
    const panel = document.querySelector(".cart-panel");
    const focusable = Array.prototype.filter.call(
      panel.querySelectorAll("a, button, input, textarea"),
      function (el) { return !el.disabled && el.getAttribute("aria-disabled") !== "true" && !el.closest("[hidden]"); }
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function setQty(id, qty) {
    qty = Math.max(0, Math.min(MAX_QTY, Math.round(qty)));
    if (qty === 0) delete state.cart[id];
    else state.cart[id] = qty;
    writeJSON(STORAGE.cart, state.cart);
    renderCart();
  }

  function openCart() {
    lastFocus = document.activeElement;
    state.cartOpen = true;
    const layer = document.getElementById("cart-layer");
    layer.hidden = false;
    document.body.classList.add("cart-open");
    const name = document.getElementById("cust-name");
    if (order().lines.length) name.focus();
    else document.querySelector(".cart-head [data-close-cart]").focus();
  }

  function closeCart() {
    state.cartOpen = false;
    document.getElementById("cart-layer").hidden = true;
    document.body.classList.remove("cart-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function applyI18n() {
    const meta = langMeta();
    const style = O.digitStyle(SITE, state.lang);
    document.documentElement.lang = meta.id;
    document.documentElement.dir = meta.dir;
    document.title = field("name") + " | " + field("city");

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = tr(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", tr(el.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.placeholder = tr(el.dataset.i18nPh);
    });
    document.querySelectorAll("[data-field]").forEach(function (el) {
      el.textContent = field(el.dataset.field);
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.lang === state.lang ? "true" : "false");
    });

    const demo = tr("demo");
    document.querySelectorAll(".demo, .demo-foot").forEach(function (el) {
      el.hidden = !demo;
    });

    SITE.menu.forEach(function (category) {
      const title = document.querySelector('[data-cat-title="' + category.id + '"]');
      const link = document.querySelector('[data-cat-link="' + category.id + '"]');
      const name = O.translate(category.name, state.lang, SITE.defaultLanguage);
      if (title) title.textContent = name;
      if (link) link.textContent = name;
      category.items.forEach(function (item) {
        const itemName = O.translate(item.name, state.lang, SITE.defaultLanguage);
        const desc = O.translate(item.description, state.lang, SITE.defaultLanguage);
        const nameEl = document.querySelector('[data-name-for="' + item.id + '"]');
        const descEl = document.querySelector('[data-desc-for="' + item.id + '"]');
        const img = document.querySelector('[data-alt-for="' + item.id + '"]');
        const priceEl = document.querySelector('[data-price-for="' + item.id + '"]');
        if (nameEl) nameEl.textContent = itemName;
        if (descEl) descEl.textContent = desc;
        if (img) img.alt = itemName;
        if (priceEl) priceEl.textContent = O.formatMoney(item.price, style, tr("currency"));
      });
    });

    const days = O.translate(SITE.strings.days, state.lang, SITE.defaultLanguage);
    document.querySelectorAll("[data-day]").forEach(function (el) {
      el.textContent = days[Number(el.dataset.day)];
    });

    const open = O.formatClock(SITE.hours.open, style);
    const close = O.formatClock(SITE.hours.close, style);
    const range = state.lang === "en" ? open + "–" + close : open + (state.lang === "ps" ? " تر " : " تا ") + close;
    document.getElementById("hours-range").textContent = range;
    document.getElementById("hours-pill").textContent = range;

    document.getElementById("rating-text").textContent =
      O.formatRating(SITE.rating.score, style) + " · " + O.formatNumber(SITE.rating.count, style) + " " + tr("google");

    let isOpen = null;
    try {
      isOpen = O.isOpenAt(O.kabulMinutes(new Date()), SITE.hours.open, SITE.hours.close);
    } catch (err) {
      isOpen = null;
    }
    const badge = document.getElementById("open-badge");
    if (isOpen === null) {
      badge.hidden = true;
    } else {
      badge.hidden = false;
      badge.textContent = tr(isOpen ? "openNow" : "closedNow");
      badge.classList.toggle("is-open", isOpen);
      badge.classList.toggle("is-closed", !isOpen);
    }
  }

  function renderCart() {
    const current = order();
    const style = O.digitStyle(SITE, state.lang);
    const currency = tr("currency");
    const linesEl = document.getElementById("cart-lines");
    const emptyEl = document.getElementById("cart-empty");
    if (!current.lines.length) {
      linesEl.innerHTML = "";
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
      linesEl.innerHTML = current.lines.map(function (line) {
        return (
          '<div class="line">' +
            '<div class="line-name">' + esc(line.name) + "</div>" +
            '<div class="stepper">' +
              '<button type="button" data-dec="' + esc(line.id) + '" aria-label="' + esc(tr("decrease")) + '">−</button>' +
              "<span>" + esc(O.formatNumber(line.qty, style)) + "</span>" +
              '<button type="button" data-inc="' + esc(line.id) + '" aria-label="' + esc(tr("increase")) + '">+</button>' +
            "</div>" +
            '<div class="line-price">' + esc(O.formatMoney(line.lineTotal, style, currency)) + "</div>" +
          "</div>"
        );
      }).join("");
    }

    document.querySelectorAll("[data-adder]").forEach(function (el) {
      const id = el.dataset.adder;
      const qty = Number(state.cart[id]) || 0;
      if (!qty) {
        el.innerHTML = '<button type="button" class="add-btn" data-add="' + esc(id) + '">+ <span>' + esc(tr("add")) + "</span></button>";
      } else {
        el.innerHTML =
          '<div class="stepper">' +
            '<button type="button" data-dec="' + esc(id) + '" aria-label="' + esc(tr("decrease")) + '">−</button>' +
            "<span>" + esc(O.formatNumber(qty, style)) + "</span>" +
            '<button type="button" data-inc="' + esc(id) + '" aria-label="' + esc(tr("increase")) + '">+</button>' +
          "</div>";
      }
    });

    const count = current.lines.reduce(function (sum, line) { return sum + line.qty; }, 0);
    const badge = document.getElementById("cart-badge");
    badge.hidden = count === 0;
    badge.textContent = O.formatNumber(count, style);
    const word = tr(count === 1 ? "itemWordOne" : "itemWord");
    document.getElementById("bar-summary").textContent = O.formatNumber(count, style) + " " + word + " · " + O.formatMoney(current.total, style, currency);
    document.getElementById("cart-bar").hidden = count === 0;
    document.body.classList.toggle("has-bar", count > 0);
    document.getElementById("cart-total").textContent = O.formatMoney(current.total, style, currency);
    syncOrder();
  }

  function syncOrder() {
    const current = order();
    const link = document.getElementById("order-link");
    const preview = document.getElementById("order-preview");
    const label = document.getElementById("preview-label");
    const error = document.getElementById("order-error");
    error.hidden = !state.showError;
    error.textContent = tr("required");
    if (current.ok) {
      link.href = current.url;
      link.setAttribute("aria-disabled", "false");
      preview.hidden = false;
      label.hidden = false;
      preview.textContent = current.message;
      preview.dir = langMeta().dir;
    } else {
      link.href = "#order";
      link.setAttribute("aria-disabled", "true");
      preview.hidden = true;
      label.hidden = true;
      preview.textContent = "";
    }
  }

  applyTheme();
  document.getElementById("app").innerHTML = buildPage();
  bind();
  applyI18n();
  renderCart();
})();
