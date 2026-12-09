/* =========================================================
   OH GOOD! — Site behaviour
   Builds the shared header, footer and enquiry form, renders
   products from products.js and sends forms through Web3Forms.
   You should not need to edit this file; see config.js and products.js.
   ========================================================= */
(function () {
  "use strict";

  function getJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    });
  }

  /* Load products and settings saved by the admin panel, then build the page. */
  Promise.all([
    getJSON("data/products.json").catch(function () { return null; }),
    getJSON("data/settings.json").catch(function () { return null; }),
    getJSON("data/categories.json").catch(function () { return null; })
  ]).then(function (res) {
    var LEGACY = { corporate: "corporate-gifting.html", wedding: "marriage-return-favours.html", festive: "festive-gifting.html" };
    if (res[2] && res[2].categories && res[2].categories.length) {
      var cats = {};
      res[2].categories.forEach(function (c) {
        if (!c || !c.key || !c.title) return;
        cats[c.key] = {
          title: c.title, kicker: c.kicker || "", intro: c.intro || "", banner: c.banner || "",
          page: "index.html#c-" + c.key
        };
      });
      window.OHGOOD_CATEGORIES = cats;
    }
    var cfg = window.OHGOOD_CONFIG || {};
    var s = res[1];
    if (s) {
      ["web3formsAccessKey", "email", "phone", "location"].forEach(function (k) { if (s[k]) cfg[k] = s[k]; });
      cfg.social = cfg.social || {};
      if (s.instagram) cfg.social.instagram = s.instagram;
      if (s.linkedin) cfg.social.linkedin = s.linkedin;
      cfg.homeImages = s.homeImages || {};
    }
    window.OHGOOD_CONFIG = cfg;
    window.OHGOOD_PRODUCTS = (res[0] && res[0].products) || window.OHGOOD_PRODUCTS || [];
    boot();
  });

  function slugify(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function boot() {
  var CFG = window.OHGOOD_CONFIG || {};
  var CATS = window.OHGOOD_CATEGORIES || {};
  var PRODUCTS = (window.OHGOOD_PRODUCTS || []).filter(function (p) { return p && p.name && !p.hidden; });
  var page = document.body.getAttribute("data-page") || "";
  var CAT_KEYS = Object.keys(CATS);
  /* Category page: which collection is this? (data-cat, or ?c= on category.html) */
  var currentCat = document.body.getAttribute("data-cat") || "";
  if (page === "category") {
    var qm = location.search.match(/[?&]c=([^&]+)/);
    currentCat = qm ? decodeURIComponent(qm[1]) : "";
    if (!CATS[currentCat]) currentCat = CAT_KEYS[0] || "";
    page = currentCat;
  }

  document.documentElement.classList.remove("no-js");

  /* ---------- Icons ---------- */
  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 11-.01 5 2.5 2.5 0 01.01-5zM3 9.75h4v11H3v-11zm6.5 0h3.8v1.5h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.75v5.7h-4v-5.05c0-1.2-.02-2.75-1.75-2.75-1.75 0-2.02 1.3-2.02 2.66v5.14h-4v-11z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/></svg>'
  };
  window.OHGOOD_ICON = ICON;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function telHref(p) { return "tel:" + String(p || "").replace(/[^\d+]/g, ""); }

  /* ---------- Logo (uses the user's file; text fallback if missing) ---------- */
  function logoHTML(extraClass) {
    var alt = "OH GOOD!";
    if (CFG.logo) {
      return '<img src="' + esc(CFG.logo) + '" alt="' + alt + '" class="' + (extraClass || "") + '" ' +
        'onerror="this.outerHTML=\'<span class=&quot;brand-text&quot;>OH GOOD!</span>\'">';
    }
    return '<span class="brand-text">OH GOOD!</span>';
  }

  /* ---------- Header ---------- */
  var NAV = [{ key: "home", label: "Home", href: "index.html" }]
    .concat(CAT_KEYS.map(function (k) { return { key: k, label: CATS[k].title, href: CATS[k].page }; }))
    .concat([
      { key: "about", label: "About Us", href: "about.html" },
      { key: "contact", label: "Contact Us", href: "contact.html" }
    ]);

  function navItems() {
    if (CAT_KEYS.length > 4) {
      /* Many collections: group them under one "Collections" menu on desktop */
      var inCat = CAT_KEYS.indexOf(page) !== -1;
      return '<li><a href="index.html"' + (page === "home" ? ' aria-current="page"' : "") + ">Home</a></li>" +
        '<li class="has-menu"><a href="index.html#collections"' + (inCat ? ' aria-current="page"' : "") + '>Collections</a><ul class="submenu">' +
        CAT_KEYS.map(function (k) { return '<li><a href="' + esc(CATS[k].page) + '"' + (k === page ? ' aria-current="page"' : "") + ">" + esc(CATS[k].title) + "</a></li>"; }).join("") +
        "</ul></li>" +
        '<li><a href="about.html"' + (page === "about" ? ' aria-current="page"' : "") + ">About Us</a></li>" +
        '<li><a href="contact.html"' + (page === "contact" ? ' aria-current="page"' : "") + ">Contact Us</a></li>";
    }
    return NAV.map(function (n) {
      return '<li><a href="' + esc(n.href) + '"' + (n.key === page ? ' aria-current="page"' : "") + ">" + esc(n.label) + "</a></li>";
    }).join("");
  }

  var headerEl = document.getElementById("site-header");
  if (headerEl) {
    headerEl.className = "site-header";
    headerEl.innerHTML =
      '<div class="wrap header-inner">' +
        '<a class="brand" href="index.html" aria-label="OH GOOD! home">' + logoHTML() + "</a>" +
        '<nav class="nav" aria-label="Main"><ul>' + navItems() + "</ul></nav>" +
        '<button type="button" class="btn header-cta" data-enquire="">Enquire Now</button>' +
        '<button type="button" class="menu-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span><span></span></button>' +
      "</div>" +
      '<nav class="nav-strip" aria-label="Collections">' + NAV.filter(function (n) { return n.key === "home" || CAT_KEYS.indexOf(n.key) !== -1; }).map(function (n) {
        return '<a href="' + esc(n.href) + '"' + (n.key === page ? ' aria-current="page"' : "") + ">" + esc(n.key === "home" ? "Home" : n.label) + "</a>";
      }).join("") + "</nav>" +
      '<div class="mobile-menu" id="mobile-menu" aria-hidden="true">' +
        "<ul>" + NAV.map(function (n) {
          return '<li><a href="' + n.href + '"' + (n.key === page ? ' aria-current="page"' : "") + ">" + n.label + ICON.arrow.replace('aria-hidden="true"', 'aria-hidden="true" width="18" height="18"') + "</a></li>";
        }).join("") + "</ul>" +
        '<button type="button" class="btn btn--block" data-enquire="">Enquire Now</button>' +
        '<div class="mobile-contact" style="margin-top:32px">' +
          '<a href="' + telHref(CFG.phone) + '">' + esc(CFG.phone) + "</a>" +
          '<a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + "</a>" +
        "</div>" +
      "</div>";

    var toggle = headerEl.querySelector(".menu-toggle");
    var menu = headerEl.querySelector(".mobile-menu");
    function setMenu(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.classList.toggle("no-scroll", open);
    }
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a, button")) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1180) setMenu(false); });

    var onScroll = function () { headerEl.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Footer ---------- */
  var footerEl = document.getElementById("site-footer");
  if (footerEl) {
    footerEl.className = "site-footer";
    footerEl.innerHTML =
      '<div class="wrap">' +
        '<div class="footer-grid">' +
          '<div class="footer-brand">' +
            '<a href="index.html" aria-label="OH GOOD! home">' + logoHTML("footer-logo") + "</a>" +
            "<p>Thoughtful Gifting for Every Occasion. Curated and customised bulk gifting from Bhopal, delivered across India.</p>" +
            '<div class="footer-social">' +
              '<a href="' + esc(CFG.social && CFG.social.instagram) + '" target="_blank" rel="noopener" aria-label="OH GOOD! on Instagram">' + ICON.instagram + "</a>" +
              '<a href="' + esc(CFG.social && CFG.social.linkedin) + '" target="_blank" rel="noopener" aria-label="OH GOOD! on LinkedIn">' + ICON.linkedin + "</a>" +
            "</div>" +
          "</div>" +
          '<div class="footer-col"><h4>Collections</h4><ul>' +
            CAT_KEYS.map(function (k) { return '<li><a href="' + esc(CATS[k].page) + '">' + esc(CATS[k].title) + "</a></li>"; }).join("") +
          "</ul></div>" +
          '<div class="footer-col"><h4>Company</h4><ul>' +
            '<li><a href="about.html">About Us</a></li>' +
            '<li><a href="contact.html">Contact Us</a></li>' +
            '<li><a href="#" data-enquire="">Bulk Enquiry</a></li>' +
          "</ul></div>" +
          '<div class="footer-col"><h4>Get in touch</h4><ul>' +
            '<li><a href="' + telHref(CFG.phone) + '">' + esc(CFG.phone) + "</a></li>" +
            '<li><a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + "</a></li>" +
            "<li>" + esc(CFG.location) + "</li>" +
            "<li>Delivering PAN India</li>" +
          "</ul></div>" +
        "</div>" +
        '<div class="footer-bottom"><span class="footer-copy">&copy; ' + new Date().getFullYear() + " OH GOOD! All rights reserved.</span><span>Bulk orders only &middot; PAN India delivery" +
          '<a class="admin-link" href="admin/" title="Admin login" aria-label="Admin login"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg></a></span></div>' +
      "</div>";
  }

  /* ---------- Mobile sticky bar ---------- */
  var bar = document.createElement("div");
  bar.className = "mobile-bar";
  bar.innerHTML =
    '<a class="btn btn--ghost" href="' + telHref(CFG.phone) + '" aria-label="Call OH GOOD!">' + ICON.phone.replace("<svg", '<svg width="18" height="18"') + "</a>" +
    '<button type="button" class="btn" data-enquire="">Enquire Now</button>';
  document.body.appendChild(bar);
  window.addEventListener("scroll", function () {
    bar.classList.toggle("is-visible", window.scrollY > 420);
  }, { passive: true });

  /* ---------- Products ---------- */
  function productCard(p) {
    var cat = CATS[p.category] || {};
    var img = p.image
      ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" width="800" height="1000">'
      : "";
    return (
      '<article class="product-card reveal" id="' + esc(p.id || slugify(p.name)) + '">' +
        '<div class="product-media">' + img +
        "</div>" +
        '<p class="product-cat">' + esc(cat.title || "") + "</p>" +
        "<h3>" + esc(p.name) + "</h3>" +
        (p.description ? '<p class="product-desc">' + esc(p.description) + "</p>" : "") +
        (p.customisation ? '<p class="product-custom"><strong>Customisation</strong>' + esc(p.customisation) + "</p>" : "") +
        (p.price ? '<p class="product-price">' + esc(p.price) + "</p>" : "") +
        '<button type="button" class="btn btn--ghost" data-enquire="' + esc(p.name) + '">Enquire Now</button>' +
      "</article>"
    );
  }

  /* ---------- Data-driven sections ---------- */
  var ARROW = '<span data-icon="arrow"></span>';
  var tilesEl = document.querySelector("[data-category-tiles]");
  if (tilesEl) {
    tilesEl.innerHTML = CAT_KEYS.map(function (k, i) {
      var c = CATS[k];
      return '<a class="category-tile reveal" href="' + (document.querySelector("[data-category-sections]") ? "#c-" + esc(k) : esc(c.page)) + '">' +
        (c.banner ? '<img src="' + esc(c.banner) + '" alt="' + esc(c.title) + ' collection" loading="lazy">' : "") +
        '<div class="tile-copy"><span class="tile-num">' + (i < 9 ? "0" : "") + (i + 1) + "</span><h3>" + esc(c.title) + "</h3>" +
        '<span class="tile-link">Explore ' + ARROW + "</span></div></a>";
    }).join("");
  }
  var featEl = document.querySelector("[data-featured-sections]");
  if (featEl) {
    featEl.innerHTML = CAT_KEYS.filter(function (k) {
      return PRODUCTS.some(function (p) { return p.category === k && p.featured; });
    }).map(function (k, i) {
      var c = CATS[k];
      return '<section class="section section--tight' + (i % 2 ? " section--warm" : "") + '"' + (i === 0 ? ' style="padding-top:32px"' : "") + '><div class="wrap">' +
        '<div class="section-head-row reveal"><div class="section-head"><span class="eyebrow">Featured · ' + esc(c.title) + "</span>" +
        '<h2 class="h2">' + esc(c.kicker || c.title) + "</h2></div>" +
        '<a class="link-arrow" href="' + esc(c.page) + '">View all ' + ARROW + "</a></div>" +
        '<div class="product-grid" data-products="featured:' + esc(k) + '" data-limit="3"></div></div></section>';
    }).join("");
  }
  document.querySelectorAll("[data-home-img]").forEach(function (im) {
    var p = (CFG.homeImages || {})[im.getAttribute("data-home-img")];
    if (p) im.src = p;
  });
  var ribbonEl = document.querySelector("[data-ribbon]");
  if (ribbonEl) {
    var words = CAT_KEYS.map(function (k) { return CATS[k].title; }).concat(["Customised with your logo", "PAN India delivery"]);
    var run = words.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("");
    ribbonEl.innerHTML = run + run;
  }
  var tabsEl = document.querySelector("[data-featured-tabs]");
  var rowEl = document.querySelector("[data-featured-row]");
  if (tabsEl && rowEl) {
    var fkeys = CAT_KEYS.filter(function (k) {
      return PRODUCTS.some(function (p) { return p.category === k && p.featured; });
    });
    var showRow = function (k) {
      var list = PRODUCTS.filter(function (p) { return p.category === k && p.featured; }).slice(0, 4);
      rowEl.innerHTML = list.map(function (p) { return productCard(p).replace("product-card reveal", "product-card"); }).join("");
      tabsEl.querySelectorAll(".ftab").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-k") === k ? "true" : "false"); });
    };
    if (fkeys.length) {
      tabsEl.innerHTML = fkeys.map(function (k) {
        return '<button type="button" class="ftab" role="tab" data-k="' + esc(k) + '">' + esc(CATS[k].title) + "</button>";
      }).join("");
      tabsEl.addEventListener("click", function (e) {
        var b = e.target.closest(".ftab"); if (b) showRow(b.getAttribute("data-k"));
      });
      showRow(fkeys[0]);
    } else {
      rowEl.closest("section").style.display = "none";
    }
  }
  var secEl = document.querySelector("[data-category-sections]");
  if (secEl) {
    secEl.innerHTML = CAT_KEYS.map(function (k, i) {
      var c = CATS[k];
      return '<section class="cat-section' + (i % 2 ? " section--warm" : "") + '" id="c-' + esc(k) + '" data-sec="' + esc(k) + '"><div class="wrap">' +
        '<div class="cat-head reveal"><div><span class="eyebrow">' + esc(c.kicker || "") + "</span>" +
        '<h2 class="display cat-title">' + esc(c.title) + "</h2>" +
        '<p class="lede">' + esc(c.intro || "") + "</p></div>" +
        (c.banner ? '<div class="cat-banner"><img src="' + esc(c.banner) + '" alt="' + esc(c.title) + ' by OH GOOD!" loading="lazy"></div>' : "") + "</div>" +
        '<p class="bulk-note reveal"><span>&#10022;</span><span><strong>Bulk orders only.</strong> From 50 units, customised to your requirement.</span></p>' +
        '<div class="product-grid" data-products="' + esc(k) + '"></div>' +
        '<div class="cat-foot reveal"><button type="button" class="btn" data-enquire="Custom ' + esc(c.title) + ' Requirement">Share Your Requirement</button></div>' +
        "</div></section>";
    }).join("");
    var navLinks = document.querySelectorAll(".site-header a, .mobile-menu a");
    var secs = Array.prototype.slice.call(secEl.querySelectorAll("[data-sec]"));
    var homeKey = "index.html";
    var lastKey = null;
    var syncNav = function () {
      var line = window.innerHeight * 0.4, key = homeKey;
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= line) key = "index.html#c-" + s.getAttribute("data-sec"); });
      if (key === lastKey) return;
      lastKey = key;
      navLinks.forEach(function (a) {
        var h = a.getAttribute("href");
        if (h === "index.html" || (h || "").indexOf("index.html#c-") === 0) {
          if (h === key) {
            a.setAttribute("aria-current", "page");
            var st = a.closest(".nav-strip");
            if (st && st.scrollWidth > st.clientWidth) st.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
          } else a.removeAttribute("aria-current");
        }
      });
    };
    window.addEventListener("scroll", syncNav, { passive: true });
    window.addEventListener("resize", syncNav);
    syncNav();
  }
  if (secEl && location.hash.indexOf("#c-") === 0) {
    var tgt = document.getElementById(location.hash.slice(1));
    if (tgt) setTimeout(function () { tgt.scrollIntoView(); }, 60);
  }
  if (currentCat && CATS[currentCat]) {
    var cc = CATS[currentCat];
    document.querySelectorAll("[data-cat-field]").forEach(function (el) {
      var f = el.getAttribute("data-cat-field");
      if (f === "banner") { if (cc.banner) el.src = cc.banner; else el.parentNode.style.display = "none"; el.alt = cc.title + " by OH GOOD!"; }
      else el.textContent = cc[f] || "";
    });
    document.title = cc.title + " | OH GOOD! Bulk Gifting";
    var pc = document.querySelector("[data-products-current]");
    if (pc) pc.setAttribute("data-products", currentCat);
    var ce = document.querySelector("[data-cat-enquire]");
    if (ce) ce.setAttribute("data-enquire", "Custom " + cc.title + " Requirement");
    var oc = document.querySelector("[data-other-cats]");
    if (oc) oc.innerHTML = CAT_KEYS.filter(function (k) { return k !== currentCat; }).map(function (k) {
      return '<a href="' + esc(CATS[k].page) + '">' + esc(CATS[k].title) + " " + ARROW + "</a>";
    }).join("");
  }

  document.querySelectorAll("[data-products]").forEach(function (el) {
    var key = el.getAttribute("data-products");
    var limit = parseInt(el.getAttribute("data-limit") || "0", 10);
    var list;
    if (key === "featured") {
      list = PRODUCTS.filter(function (p) { return p.featured; });
    } else if (key.indexOf("featured:") === 0) {
      var c = key.split(":")[1];
      list = PRODUCTS.filter(function (p) { return p.category === c && p.featured; });
    } else {
      list = PRODUCTS.filter(function (p) { return p.category === key; });
    }
    if (limit) list = list.slice(0, limit);
    el.innerHTML = list.map(productCard).join("") ||
      '<p class="lede" style="grid-column:1/-1">New pieces are being added to this collection. <a class="link-arrow" href="contact.html">Tell us what you need</a></p>';
  });

  /* ---------- Web3Forms submission ---------- */
  function keyReady() {
    var k = CFG.web3formsAccessKey || "";
    return k && k.indexOf("YOUR_") !== 0;
  }

  function send(payload) {
    if (!keyReady()) {
      return Promise.reject(new Error("The enquiry form is not connected yet. Please email " + CFG.email + " or call " + CFG.phone + "."));
    }
    payload.access_key = CFG.web3formsAccessKey;
    return fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().catch(function () { return { success: false }; }); })
      .then(function (res) {
        if (!res.success) throw new Error(res.message || "We couldn't send your enquiry. Please try again.");
        return res;
      });
  }

  function validate(form) {
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (input) {
      var field = input.closest(".field");
      var err = field && field.querySelector(".error");
      var msg = "";
      var v = input.value.trim();
      if (!v) msg = "This field is required.";
      else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Please enter a valid email address.";
      else if (input.type === "tel" && v.replace(/\D/g, "").length < 10) msg = "Please enter a valid phone number.";
      else if (input.name === "custom_quantity" && (!/^\d+$/.test(v) || parseInt(v, 10) < 1)) msg = "Please enter a number of units.";
      if (field) field.classList.toggle("has-error", !!msg);
      if (err) err.textContent = msg;
      if (msg && ok) { input.focus(); ok = false; }
    });
    return ok;
  }

  function successHTML(title, text) {
    return '<div class="form-success" role="status">' +
      '<div class="tick">' + ICON.check + "</div>" +
      "<h3>" + title + "</h3>" +
      "<p>" + text + "</p>" +
      "</div>";
  }

  /* ---------- Enquiry modal ---------- */
  var qtyButtons = (CFG.quantities || [50, 100, 200, 500]).map(function (q) {
    return '<button type="button" class="qty-btn" aria-pressed="false" data-qty="' + q + ' Units">' + q + " Units</button>";
  }).join("") + '<button type="button" class="qty-btn" aria-pressed="false" data-qty="Others">Others</button>';

  var modal = document.createElement("div");
  modal.className = "modal";
  modal.id = "enquiry-modal";
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML =
    '<div class="modal-backdrop" data-close></div>' +
    '<div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">' +
      '<button type="button" class="modal-close" data-close aria-label="Close">' + ICON.close + "</button>" +
      '<div class="modal-body">' +
        '<div class="modal-head">' +
          '<span class="eyebrow">Bulk Enquiry</span>' +
          '<h2 id="enquiry-title">Tell us about your requirement</h2>' +
          "<p>We cater exclusively to bulk orders. Share a few details and our team will get back to you with options and a quote.</p>" +
        "</div>" +
        '<form class="form-grid" novalidate id="enquiry-form">' +
          '<div class="field"><label for="eq-product">Product</label>' +
            '<input id="eq-product" name="product" type="text" placeholder="Which product are you interested in?" required><span class="error"></span></div>' +
          '<div class="form-grid form-grid--2">' +
            '<div class="field"><label for="eq-name">Name</label><input id="eq-name" name="name" type="text" autocomplete="name" required><span class="error"></span></div>' +
            '<div class="field"><label for="eq-company">Company / Organisation <span class="opt">(optional)</span></label><input id="eq-company" name="company" type="text" autocomplete="organization"></div>' +
            '<div class="field"><label for="eq-phone">Phone Number</label><input id="eq-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required><span class="error"></span></div>' +
            '<div class="field"><label for="eq-email">Email Address</label><input id="eq-email" name="email" type="email" autocomplete="email" required><span class="error"></span></div>' +
          "</div>" +
          '<div class="field" id="eq-qty-field"><span class="label" id="eq-qty-label">Quantity Required</span>' +
            '<div class="qty-options" role="group" aria-labelledby="eq-qty-label">' + qtyButtons + "</div>" +
            '<div class="field qty-other"><label for="eq-qty-other">Required quantity (units)</label>' +
              '<input id="eq-qty-other" name="custom_quantity" type="text" inputmode="numeric" placeholder="e.g. 750"><span class="error"></span></div>' +
            '<span class="error" id="eq-qty-error"></span>' +
          "</div>" +
          '<div class="field"><label for="eq-remarks">Additional Remarks <span class="opt">(customisation, branding, packaging, anything else)</span></label>' +
            '<textarea id="eq-remarks" name="remarks" rows="4"></textarea></div>' +
          '<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<p class="form-status" aria-live="polite"></p>' +
          '<button type="submit" class="btn btn--block">Enquire Now</button>' +
          '<p class="form-hint">Your details are only used to respond to this enquiry.</p>' +
        "</form>" +
      "</div>" +
    "</div>";
  document.body.appendChild(modal);

  var eqForm = modal.querySelector("#enquiry-form");
  var bodyEl = modal.querySelector(".modal-body");
  var formTemplate = bodyEl.innerHTML;
  var lastFocus = null;
  var selectedQty = "";

  function bindEnquiryForm() {
    eqForm = modal.querySelector("#enquiry-form");
    selectedQty = "";
    var otherWrap = eqForm.querySelector(".qty-other");
    var otherInput = eqForm.querySelector("#eq-qty-other");
    eqForm.querySelectorAll(".qty-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        eqForm.querySelectorAll(".qty-btn").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        selectedQty = b.getAttribute("data-qty");
        eqForm.querySelector("#eq-qty-error").textContent = "";
        var isOther = selectedQty === "Others";
        otherWrap.classList.toggle("is-visible", isOther);
        if (isOther) { otherInput.setAttribute("required", ""); otherInput.focus(); }
        else { otherInput.removeAttribute("required"); otherWrap.classList.remove("has-error"); }
      });
    });

    eqForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = validate(eqForm);
      var qtyErr = eqForm.querySelector("#eq-qty-error");
      if (!selectedQty) { qtyErr.textContent = "Please choose a quantity."; ok = false; }
      if (!ok) return;

      var f = eqForm.elements;
      var qty = selectedQty === "Others" ? f.custom_quantity.value.trim() + " Units (custom)" : selectedQty;
      var status = eqForm.querySelector(".form-status");
      var submit = eqForm.querySelector('[type="submit"]');
      status.textContent = ""; status.classList.remove("is-error");
      submit.disabled = true; submit.textContent = "Sending…";

      send({
        subject: "New Bulk Enquiry: " + f.product.value.trim() + " (" + qty + ")",
        from_name: "OH GOOD! Website",
        replyto: f.email.value.trim(),
        botcheck: f.botcheck.checked,
        "Enquiry Type": "Product Enquiry",
        "Product": f.product.value.trim(),
        "Quantity Required": qty,
        "Name": f.name.value.trim(),
        "Company / Organisation": f.company.value.trim() || "-",
        "Phone": f.phone.value.trim(),
        "Email": f.email.value.trim(),
        "Additional Remarks": f.remarks.value.trim() || "-",
        "Page": location.href
      }).then(function () {
        bodyEl.innerHTML = successHTML(
          "Thank you for your enquiry",
          "We've received your request for <strong>" + esc(f.product.value.trim()) + "</strong> (" + esc(qty) + "). Our team will be in touch shortly."
        ) + '<div style="text-align:center"><button type="button" class="btn btn--ghost" data-close>Continue browsing</button></div>';
      }).catch(function (err) {
        status.textContent = err.message;
        status.classList.add("is-error");
        submit.disabled = false; submit.textContent = "Enquire Now";
      });
    });
  }
  bindEnquiryForm();

  function openEnquiry(product) {
    bodyEl.innerHTML = formTemplate;
    bindEnquiryForm();
    var productInput = eqForm.querySelector("#eq-product");
    if (product) {
      productInput.value = product;
      productInput.setAttribute("readonly", "");
    } else {
      productInput.value = "";
      productInput.removeAttribute("readonly");
    }
    lastFocus = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    setTimeout(function () {
      var first = product ? eqForm.querySelector("#eq-name") : productInput;
      first.focus({ preventScroll: true });
    }, 350);
  }
  function closeEnquiry() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".mobile-menu.is-open")) document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-enquire]");
    if (t) { e.preventDefault(); openEnquiry(t.getAttribute("data-enquire")); return; }
    if (e.target.closest("[data-close]") && modal.contains(e.target)) closeEnquiry();
  });
  document.addEventListener("keydown", function (e) {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "Escape") closeEnquiry();
    if (e.key === "Tab") {
      var f = modal.querySelectorAll('button, [href], input:not(.hp), textarea, [tabindex]:not([tabindex="-1"])');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Open the form straight from a link such as index.html#enquire */
  if (location.hash === "#enquire") openEnquiry("");

  /* ---------- General contact form ---------- */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(contactForm)) return;
      var f = contactForm.elements;
      var status = contactForm.querySelector(".form-status");
      var submit = contactForm.querySelector('[type="submit"]');
      status.textContent = ""; status.classList.remove("is-error");
      submit.disabled = true; submit.textContent = "Sending…";
      send({
        subject: "New General Enquiry from " + f.name.value.trim(),
        from_name: "OH GOOD! Website",
        replyto: f.email.value.trim(),
        botcheck: f.botcheck.checked,
        "Enquiry Type": "General Enquiry",
        "Name": f.name.value.trim(),
        "Phone": f.phone.value.trim(),
        "Email": f.email.value.trim(),
        "Requirement / Message": f.message.value.trim()
      }).then(function () {
        contactForm.outerHTML = successHTML("Thank you for reaching out", "We've received your message and will get back to you shortly.");
      }).catch(function (err) {
        status.textContent = err.message;
        status.classList.add("is-error");
        submit.disabled = false; submit.textContent = "Send Enquiry";
      });
    });
  }

  /* ---------- Fill contact details & social links on the page ---------- */
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var k = el.getAttribute("data-cfg");
    var v = k.split(".").reduce(function (o, p) { return o && o[p]; }, CFG);
    if (!v) return;
    if (el.tagName === "A") {
      if (k === "phone") el.href = telHref(v);
      else if (k === "email") el.href = "mailto:" + v;
      else el.href = v;
      if (!el.hasAttribute("data-keep-text")) el.textContent = v;
    } else {
      el.textContent = v;
    }
  });
  document.querySelectorAll("[data-icon]").forEach(function (el) {
    var i = ICON[el.getAttribute("data-icon")];
    if (i) el.insertAdjacentHTML("afterbegin", i);
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add("is-in"); });
  }
  }
})();
