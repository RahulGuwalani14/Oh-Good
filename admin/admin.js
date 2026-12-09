/* OH GOOD! Catalogue Manager
   Reads and writes data/products.json, data/settings.json and product photos
   in the GitHub repo. Each "Publish" is one commit; Vercel redeploys the site. */
(function () {
  "use strict";

  var REPO = "RahulGuwalani14/Oh-Good";
  var BRANCH = "main";
  /* Sign-in runs on the Vercel project "ohgood" (it holds the GitHub login keys).
     On ohgoodindia.com that is this same site; elsewhere use its vercel.app address. */
  var AUTH_BASE = /(^|\.)ohgoodindia\.com$|^ohgood-gamma\.vercel\.app$/.test(location.hostname)
    ? location.origin : "https://ohgood-gamma.vercel.app";
  var TOKEN_KEY = "ohgood-admin-token";
  var API = "https://api.github.com";
  /* Categories are editable; CATS / CAT_KEYS are rebuilt from state.categories */
  var CATS = {}, CAT_KEYS = [];
  function syncCats() {
    CATS = {}; CAT_KEYS = [];
    state.categories.forEach(function (c) { CATS[c.key] = c; CAT_KEYS.push(c.key); });
  }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = {
    token: "",
    products: [], original: "",
    categories: [], catOriginal: "", editingCat: -1, draftCatImage: null,
    settings: {}, settingsOriginal: "",
    pendingImages: {}, // path -> base64 (no prefix)
    filter: "all", query: "",
    editing: -1, draftImage: null
  };

  /* ---------- Utilities ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function slugify(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "product"; }
  function toast(msg, isError) {
    var t = $("#toast"); t.textContent = msg; t.classList.toggle("is-error", !!isError); t.classList.add("is-on");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("is-on"); }, isError ? 6000 : 3500);
  }
  function loading(on) { $("#loading").classList.toggle("is-off", !on); }
  function b64ToUtf8(b64) {
    var bin = atob(b64.replace(/\s/g, "")); var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function imgSrc(p) {
    if (!p) return "";
    if (state.pendingImages[p]) return "data:image/jpeg;base64," + state.pendingImages[p];
    if (/^(https?:|data:)/.test(p)) return p;
    return "../" + p.replace(/^\//, "");
  }

  function gh(path, opts) {
    opts = opts || {};
    return fetch(API + path, {
      method: opts.method || "GET",
      headers: {
        Authorization: "Bearer " + state.token,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: "no-store"
    }).then(function (r) {
      if (r.status === 401) { signOut(); throw new Error("Your sign-in expired. Please sign in again."); }
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.message || ("GitHub error " + r.status));
        return j;
      });
    });
  }

  /* ---------- Auth ---------- */
  function readTokenFromHash() {
    var m = location.hash.match(/decap_token=([^&]+)/);
    if (m) {
      try { localStorage.setItem(TOKEN_KEY, decodeURIComponent(m[1])); } catch (e) {}
      history.replaceState(null, "", location.pathname);
    }
  }
  function signIn() {
    var back = location.origin + location.pathname;
    location.href = AUTH_BASE + "/api/auth?provider=github&scope=public_repo&return=" + encodeURIComponent(back);
  }
  function signOut() {
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem("decap-cms-user"); } catch (e) {}
    state.token = "";
    $("#app").hidden = true; $("#login").hidden = false;
  }

  function start() {
    readTokenFromHash();
    try { state.token = localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { state.token = ""; }
    if (!state.token) { loading(false); $("#login").hidden = false; return; }
    loading(true);
    gh("/repos/" + REPO).then(function (repo) {
      if (!repo.permissions || !repo.permissions.push) {
        throw new Error("This GitHub account can't edit the website. Sign in as RahulGuwalani14, or ask to be added as a collaborator.");
      }
      return loadData();
    }).then(function () {
      $("#login").hidden = true; $("#app").hidden = false; loading(false);
    }).catch(function (err) {
      loading(false);
      signOut();
      $("#login-error").textContent = err.message;
    });
  }

  function loadData() {
    return Promise.all([
      gh("/repos/" + REPO + "/contents/data/products.json?ref=" + BRANCH),
      gh("/repos/" + REPO + "/contents/data/settings.json?ref=" + BRANCH),
      gh("/repos/" + REPO + "/contents/data/categories.json?ref=" + BRANCH).catch(function () { return null; })
    ]).then(function (res) {
      var fallback = window.OHGOOD_CATEGORIES || {};
      var cats = res[2] ? JSON.parse(b64ToUtf8(res[2].content)).categories : Object.keys(fallback).map(function (k) {
        return { key: k, title: fallback[k].title, kicker: fallback[k].kicker, intro: fallback[k].intro, banner: fallback[k].banner };
      });
      state.categories = cats.map(function (c) {
        return { key: c.key, title: c.title || "", kicker: c.kicker || "", intro: c.intro || "", banner: c.banner || "" };
      });
      state.catOriginal = JSON.stringify(state.categories);
      syncCats();
      var p = JSON.parse(b64ToUtf8(res[0].content));
      var s = JSON.parse(b64ToUtf8(res[1].content));
      state.products = (p.products || []).map(function (x) {
        return {
          id: x.id || slugify(x.name), name: x.name || "", category: x.category || CAT_KEYS[0],
          description: x.description || "", image: x.image || "", customisation: x.customisation || "",
          price: x.price || "", featured: !!x.featured, hidden: !!x.hidden
        };
      });
      state.settings = s;
      state.original = JSON.stringify(state.products);
      state.settingsOriginal = JSON.stringify(s);
      state.pendingImages = {};
      fillSettings();
      renderHome();
      renderAll();
    });
  }

  /* ---------- Render ---------- */
  function counts() {
    var c = { all: state.products.length, hidden: 0 };
    CAT_KEYS.forEach(function (k) { c[k] = 0; });
    state.products.forEach(function (p) { c[p.category] = (c[p.category] || 0) + 1; if (p.hidden) c.hidden++; });
    return c;
  }

  function renderFilters() {
    var c = counts();
    var items = [["all", "All"]].concat(CAT_KEYS.map(function (k) { return [k, CATS[k].title]; }));
    if (c.hidden) items.push(["hidden", "Hidden"]);
    $("#filters").innerHTML = items.map(function (it) {
      return '<button type="button" class="chip' + (state.filter === it[0] ? " is-active" : "") + '" data-filter="' + it[0] + '">' +
        esc(it[1]) + "<b>" + (c[it[0]] || 0) + "</b></button>";
    }).join("");
    $("#product-count").textContent = c.all + " products · " + (c.all - c.hidden) + " visible on the website";
  }

  function visibleIndexes() {
    var q = state.query.trim().toLowerCase();
    var out = [];
    state.products.forEach(function (p, i) {
      if (state.filter === "hidden" && !p.hidden) return;
      if (state.filter !== "all" && state.filter !== "hidden" && p.category !== state.filter) return;
      if (q && (p.name + " " + p.description + " " + p.customisation).toLowerCase().indexOf(q) === -1) return;
      out.push(i);
    });
    return out;
  }

  function renderGrid() {
    var idx = visibleIndexes();
    var orig = JSON.parse(state.original || "[]");
    var origIds = orig.map(function (o) { return o.id; });
    $("#grid").innerHTML = idx.map(function (i, n) {
      var p = state.products[i];
      var cat = CATS[p.category] || {};
      var isNew = origIds.indexOf(p.id) === -1;
      return '<article class="pcard' + (p.hidden ? " is-hidden" : "") + '">' +
        '<div class="pthumb">' + (p.image ? '<img src="' + esc(imgSrc(p.image)) + '" alt="" loading="lazy">' : "") +
          '<div class="badges">' +
            (isNew ? '<span class="badge badge--new">New</span>' : "") +
            (p.featured ? '<span class="badge badge--feat">★ Homepage</span>' : "") +
            (p.hidden ? '<span class="badge badge--hidden">Hidden</span>' : "") +
          "</div>" +
        "</div>" +
        '<div class="pbody"><div class="pcat">' + esc(cat.title || p.category) + '</div><div class="pname">' + esc(p.name) + "</div></div>" +
        '<button type="button" class="pedit" data-edit="' + i + '" aria-label="Edit ' + esc(p.name) + '"></button>' +
        '<div class="porder">' +
          '<button type="button" data-move="-1" data-i="' + i + '" aria-label="Move earlier"' + (n === 0 ? " disabled" : "") + ">↑</button>" +
          '<button type="button" data-move="1" data-i="' + i + '" aria-label="Move later"' + (n === idx.length - 1 ? " disabled" : "") + ">↓</button>" +
        "</div>" +
      "</article>";
    }).join("");
    $("#empty").hidden = idx.length > 0;
  }

  function isDirty() {
    return JSON.stringify(state.products) !== state.original ||
      JSON.stringify(state.categories) !== state.catOriginal ||
      JSON.stringify(readSettingsForm()) !== state.settingsOriginal;
  }
  function renderPublishBar() {
    var dirty = isDirty();
    $("#publish-bar").hidden = !dirty;
    if (dirty) {
      var n = Object.keys(state.pendingImages).length;
      $("#publish-text").textContent = "Unsaved changes" + (n ? " · " + n + " new photo" + (n > 1 ? "s" : "") : "") + ". Publish to update the website.";
    }
  }
  function renderAll() { syncCats(); renderFilters(); renderGrid(); renderCats(); renderPublishBar(); }

  /* ---------- Reorder ---------- */
  $("#grid").addEventListener("click", function (e) {
    var mv = e.target.closest("[data-move]");
    if (mv) {
      var idx = visibleIndexes();
      var i = +mv.getAttribute("data-i");
      var pos = idx.indexOf(i);
      var j = idx[pos + (+mv.getAttribute("data-move"))];
      if (j == null) return;
      var tmp = state.products[i]; state.products[i] = state.products[j]; state.products[j] = tmp;
      renderAll();
      return;
    }
    var ed = e.target.closest("[data-edit]");
    if (ed) openEditor(+ed.getAttribute("data-edit"));
  });

  $("#filters").addEventListener("click", function (e) {
    var b = e.target.closest("[data-filter]"); if (!b) return;
    state.filter = b.getAttribute("data-filter"); renderFilters(); renderGrid();
  });
  $("#search").addEventListener("input", function (e) { state.query = e.target.value; renderGrid(); });

  /* ---------- Editor ---------- */
  var form = $("#product-form");
  function renderSeg() {
    $("#cat-seg").innerHTML = CAT_KEYS.map(function (k) {
      return '<button type="button" data-cat="' + esc(k) + '" aria-pressed="false">' + esc(CATS[k].title) + "</button>";
    }).join("");
  }
  var currentCat = "";
  function setCat(k) {
    currentCat = k;
    $$("#cat-seg button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cat") === k ? "true" : "false"); });
  }
  $("#cat-seg").addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) setCat(b.getAttribute("data-cat")); });

  function setPhoto(src) {
    $("#photo-img").src = src || "";
    $("#photo").classList.toggle("has-img", !!src);
  }

  function openEditor(i) {
    state.editing = i;
    state.draftImage = null;
    var p = i >= 0 ? state.products[i] : {
      name: "", category: (CATS[state.filter] ? state.filter : CAT_KEYS[0]), description: "", image: "",
      customisation: "", price: "", featured: false, hidden: false
    };
    renderSeg();
    $("#drawer-title").textContent = i >= 0 ? "Edit product" : "New product";
    form.name.value = p.name; form.description.value = p.description;
    form.customisation.value = p.customisation; form.price.value = p.price;
    form.featured.checked = p.featured; form.hidden.checked = p.hidden;
    setCat(p.category);
    setPhoto(imgSrc(p.image));
    $("#delete-btn").hidden = i < 0;
    $("#form-error").textContent = "";
    $("#drawer").classList.add("is-open"); $("#drawer").setAttribute("aria-hidden", "false");
    document.body.classList.add("lock");
    setTimeout(function () { form.name.focus(); }, 300);
  }
  function closeEditor() {
    $("#drawer").classList.remove("is-open"); $("#drawer").setAttribute("aria-hidden", "true");
    document.body.classList.remove("lock");
    state.editing = -1; state.draftImage = null;
  }
  $("#drawer").addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeEditor(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("#drawer").classList.contains("is-open")) closeEditor(); });
  $("#add-btn").addEventListener("click", function () { openEditor(-1); });

  /* Photo: pick, drop, resize to max 1400px JPEG */
  var photo = $("#photo"), input = $("#photo-input");
  photo.addEventListener("click", function () { input.click(); });
  input.addEventListener("change", function () { if (input.files[0]) handleFile(input.files[0]); input.value = ""; });
  ["dragenter", "dragover"].forEach(function (ev) { photo.addEventListener(ev, function (e) { e.preventDefault(); photo.classList.add("is-drag"); }); });
  ["dragleave", "drop"].forEach(function (ev) { photo.addEventListener(ev, function (e) { e.preventDefault(); photo.classList.remove("is-drag"); }); });
  photo.addEventListener("drop", function (e) { var f = e.dataTransfer.files[0]; if (f) handleFile(f); });

  function handleFile(file) {
    processImage(file, 1400, $("#form-error"), function (dataUrl) {
      state.draftImage = dataUrl.split(",")[1];
      setPhoto(dataUrl);
    });
  }
  function processImage(file, max, errEl, done) {
    if (!/^image\//.test(file.type)) { errEl.textContent = "Please choose an image file (JPG, PNG or WebP)."; return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight;
      var s = Math.min(1, max / Math.max(w, h));
      var c = document.createElement("canvas");
      c.width = Math.round(w * s); c.height = Math.round(h * s);
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      var dataUrl = c.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(url);
      errEl.textContent = "";
      done(dataUrl);
    };
    img.onerror = function () { errEl.textContent = "That image couldn't be read. Try a JPG or PNG."; };
    img.src = url;
  }

  $("#save-btn").addEventListener("click", function () {
    var name = form.name.value.trim();
    if (!name) { $("#form-error").textContent = "Please enter a product name."; form.name.focus(); return; }
    if (!CATS[currentCat]) { $("#form-error").textContent = "Please choose a category."; return; }
    var existing = state.editing >= 0 ? state.products[state.editing] : null;
    var image = existing ? existing.image : "";
    if (state.draftImage) {
      image = "images/products/" + slugify(name) + "-" + Date.now().toString(36) + ".jpg";
      state.pendingImages[image] = state.draftImage;
    }
    if (!image) { $("#form-error").textContent = "Please add a product photo."; return; }
    var id = existing ? existing.id : slugify(name);
    if (!existing) {
      var base = id, n = 2;
      while (state.products.some(function (p) { return p.id === id; })) id = base + "-" + n++;
    }
    var p = {
      id: id, name: name, category: currentCat,
      description: form.description.value.trim(), image: image,
      customisation: form.customisation.value.trim(), price: form.price.value.trim(),
      featured: form.featured.checked, hidden: form.hidden.checked
    };
    if (existing) state.products[state.editing] = p; else state.products.unshift(p);
    closeEditor();
    renderAll();
    toast(existing ? "Saved. Click Publish to update the website." : "Product added. Click Publish to update the website.");
  });

  $("#delete-btn").addEventListener("click", function () {
    if (state.editing < 0) return;
    var btn = $("#delete-btn");
    if (btn.getAttribute("data-confirm") !== "1") {
      btn.setAttribute("data-confirm", "1"); btn.textContent = "Tap again to delete";
      setTimeout(function () { btn.removeAttribute("data-confirm"); btn.textContent = "Delete"; }, 3000);
      return;
    }
    btn.removeAttribute("data-confirm"); btn.textContent = "Delete";
    var removed = state.products.splice(state.editing, 1)[0];
    if (removed && state.pendingImages[removed.image]) delete state.pendingImages[removed.image];
    closeEditor(); renderAll();
    toast("Product removed. Click Publish to update the website.");
  });

  /* ---------- Categories ---------- */
  function renderCats() {
    var counts = {};
    state.products.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    $("#cat-list").innerHTML = state.categories.map(function (c, i) {
      var n = counts[c.key] || 0;
      return '<article class="ccard">' +
        '<div class="ccard-thumb">' + (c.banner ? '<img src="' + esc(imgSrc(c.banner)) + '" alt="">' : "") + "</div>" +
        "<div><h3>" + esc(c.title) + "</h3><p>" + n + " product" + (n === 1 ? "" : "s") + (c.kicker ? " · " + esc(c.kicker) : "") + "</p></div>" +
        '<div class="ccard-actions">' +
          '<button type="button" class="icon-btn" data-cat-move="-1" data-i="' + i + '" aria-label="Move up"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
          '<button type="button" class="icon-btn" data-cat-move="1" data-i="' + i + '" aria-label="Move down"' + (i === state.categories.length - 1 ? " disabled" : "") + ">↓</button>" +
          '<button type="button" class="btn btn--ghost" data-cat-edit="' + i + '">Edit</button>' +
        "</div></article>";
    }).join("");
  }
  $("#cat-list").addEventListener("click", function (e) {
    var mv = e.target.closest("[data-cat-move]");
    if (mv) {
      var i = +mv.getAttribute("data-i"), j = i + (+mv.getAttribute("data-cat-move"));
      if (j < 0 || j >= state.categories.length) return;
      var t = state.categories[i]; state.categories[i] = state.categories[j]; state.categories[j] = t;
      renderAll(); return;
    }
    var ed = e.target.closest("[data-cat-edit]");
    if (ed) openCatEditor(+ed.getAttribute("data-cat-edit"));
  });
  $("#add-cat-btn").addEventListener("click", function () { openCatEditor(-1); });

  var catForm = $("#cat-form");
  function setCatPhoto(src) { $("#cat-photo-img").src = src || ""; $("#cat-photo").classList.toggle("has-img", !!src); }
  function openCatEditor(i) {
    state.editingCat = i; state.draftCatImage = null;
    var c = i >= 0 ? state.categories[i] : { title: "", kicker: "", intro: "", banner: "" };
    $("#cat-drawer-title").textContent = i >= 0 ? "Edit category" : "New category";
    catForm.title.value = c.title; catForm.kicker.value = c.kicker; catForm.intro.value = c.intro;
    setCatPhoto(imgSrc(c.banner));
    $("#cat-delete-btn").hidden = i < 0;
    $("#cat-form-error").textContent = "";
    $("#cat-drawer").classList.add("is-open"); $("#cat-drawer").setAttribute("aria-hidden", "false");
    document.body.classList.add("lock");
    setTimeout(function () { catForm.title.focus(); }, 300);
  }
  function closeCatEditor() {
    $("#cat-drawer").classList.remove("is-open"); $("#cat-drawer").setAttribute("aria-hidden", "true");
    document.body.classList.remove("lock"); state.editingCat = -1; state.draftCatImage = null;
  }
  $("#cat-drawer").addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeCatEditor(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("#cat-drawer").classList.contains("is-open")) closeCatEditor(); });
  var catPhoto = $("#cat-photo"), catInput = $("#cat-photo-input");
  catPhoto.addEventListener("click", function () { catInput.click(); });
  catInput.addEventListener("change", function () { if (catInput.files[0]) handleCatFile(catInput.files[0]); catInput.value = ""; });
  ["dragenter", "dragover"].forEach(function (ev) { catPhoto.addEventListener(ev, function (e) { e.preventDefault(); catPhoto.classList.add("is-drag"); }); });
  ["dragleave", "drop"].forEach(function (ev) { catPhoto.addEventListener(ev, function (e) { e.preventDefault(); catPhoto.classList.remove("is-drag"); }); });
  catPhoto.addEventListener("drop", function (e) { var f = e.dataTransfer.files[0]; if (f) handleCatFile(f); });
  function handleCatFile(file) {
    processImage(file, 2000, $("#cat-form-error"), function (dataUrl) { state.draftCatImage = dataUrl.split(",")[1]; setCatPhoto(dataUrl); });
  }

  $("#cat-save-btn").addEventListener("click", function () {
    var title = catForm.title.value.trim();
    if (!title) { $("#cat-form-error").textContent = "Please enter a category name."; catForm.title.focus(); return; }
    var existing = state.editingCat >= 0 ? state.categories[state.editingCat] : null;
    var dup = state.categories.some(function (c, i) { return i !== state.editingCat && c.title.toLowerCase() === title.toLowerCase(); });
    if (dup) { $("#cat-form-error").textContent = "A category with this name already exists."; return; }
    var key = existing ? existing.key : slugify(title);
    if (!existing) { var base = key, n = 2; while (CATS[key]) key = base + "-" + n++; }
    var banner = existing ? existing.banner : "";
    if (state.draftCatImage) {
      banner = "images/banners/" + key + "-" + Date.now().toString(36) + ".jpg";
      state.pendingImages[banner] = state.draftCatImage;
    }
    var c = { key: key, title: title, kicker: catForm.kicker.value.trim(), intro: catForm.intro.value.trim(), banner: banner };
    if (existing) state.categories[state.editingCat] = c; else state.categories.push(c);
    closeCatEditor(); renderAll();
    toast(existing ? "Category saved. Click Publish to update the website." : "Category added. Add products to it, then click Publish.");
  });

  $("#cat-delete-btn").addEventListener("click", function () {
    if (state.editingCat < 0) return;
    var c = state.categories[state.editingCat];
    var n = state.products.filter(function (p) { return p.category === c.key; }).length;
    if (n) { $("#cat-form-error").textContent = "This category still has " + n + " product" + (n > 1 ? "s" : "") + ". Move them to another category or delete them first."; return; }
    if (state.categories.length <= 1) { $("#cat-form-error").textContent = "The website needs at least one category."; return; }
    var btn = $("#cat-delete-btn");
    if (btn.getAttribute("data-confirm") !== "1") {
      btn.setAttribute("data-confirm", "1"); btn.textContent = "Tap again to delete";
      setTimeout(function () { btn.removeAttribute("data-confirm"); btn.textContent = "Delete"; }, 3000);
      return;
    }
    btn.removeAttribute("data-confirm"); btn.textContent = "Delete";
    state.categories.splice(state.editingCat, 1);
    closeCatEditor(); renderAll();
    toast("Category removed. Click Publish to update the website.");
  });

  /* ---------- Homepage images ---------- */
  var HOME_SLOTS = [
    { key: "heroMain", title: "Hero · large photo", hint: "Tall arch at the top of the homepage. A portrait photo works best.", fallback: "images/banners/hero-main.svg", max: 1600 },
    { key: "heroDetail", title: "Hero · small photo", hint: "Smaller arch overlapping the large one. A square photo works best.", fallback: "images/banners/hero-detail.svg", max: 1200 }
  ];
  var homeTarget = null;
  function homeImages() { return state.settings.homeImages || {}; }
  function renderHome() {
    var hi = homeImages();
    $("#home-list").innerHTML = HOME_SLOTS.map(function (s) {
      var custom = !!hi[s.key];
      return '<div class="ccard"><div class="ccard-thumb"><img src="' + esc(imgSrc(hi[s.key] || s.fallback)) + '" alt=""></div>' +
        "<div><h3>" + esc(s.title) + "</h3><p>" + esc(s.hint) + (custom ? "" : " Currently the placeholder.") + "</p></div>" +
        '<div class="ccard-actions"><button type="button" class="btn btn--ghost" data-home-change="' + s.key + '">' + (custom ? "Change photo" : "Upload photo") + "</button>" +
        (custom ? '<button type="button" class="btn btn--ghost" data-home-reset="' + s.key + '">Reset</button>' : "") + "</div></div>";
    }).join("");
  }
  $("#home-list").addEventListener("click", function (e) {
    var c = e.target.closest("[data-home-change]"), r = e.target.closest("[data-home-reset]");
    if (c) { homeTarget = c.getAttribute("data-home-change"); $("#home-input").click(); }
    if (r) {
      var next = Object.assign({}, homeImages()); delete next[r.getAttribute("data-home-reset")];
      state.settings.homeImages = next; renderHome(); renderPublishBar();
    }
  });
  $("#home-input").addEventListener("change", function (e) {
    var file = e.target.files[0]; e.target.value = "";
    var slot = HOME_SLOTS.filter(function (s) { return s.key === homeTarget; })[0];
    if (!file || !slot) return;
    $("#home-error").textContent = "";
    processImage(file, slot.max, $("#home-error"), function (dataUrl) {
      var path = "images/home/" + slot.key + "-" + Date.now().toString(36) + ".jpg";
      state.pendingImages[path] = dataUrl.split(",")[1];
      var next = Object.assign({}, homeImages()); next[slot.key] = path;
      state.settings.homeImages = next; renderHome(); renderPublishBar();
    });
  });

  /* ---------- Settings ---------- */
  var SETTINGS_FIELDS = ["phone", "email", "location", "instagram", "linkedin", "web3formsAccessKey"];
  function fillSettings() {
    var f = $("#settings-form");
    SETTINGS_FIELDS.forEach(function (k) { f[k].value = state.settings[k] || ""; });
  }
  function readSettingsForm() {
    var f = $("#settings-form"), out = {};
    Object.keys(state.settings).forEach(function (k) { out[k] = state.settings[k]; });
    SETTINGS_FIELDS.forEach(function (k) { out[k] = f[k].value.trim(); });
    return out;
  }
  $("#settings-form").addEventListener("input", renderPublishBar);
  $("#settings-form").addEventListener("submit", function (e) { e.preventDefault(); });

  /* ---------- Tabs ---------- */
  $(".tabs").addEventListener("click", function (e) {
    var t = e.target.closest("[data-tab]"); if (!t) return;
    var name = t.getAttribute("data-tab");
    $$(".tab").forEach(function (b) { var on = b === t; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
    $("#tab-products").hidden = name !== "products";
    $("#tab-settings").hidden = name !== "settings";
    $("#tab-categories").hidden = name !== "categories";
    $("#tab-home").hidden = name !== "home";
  });

  /* ---------- Publish: one commit with JSON + new photos ---------- */
  $("#discard-btn").addEventListener("click", function () {
    state.products = JSON.parse(state.original);
    state.categories = JSON.parse(state.catOriginal);
    state.pendingImages = {};
    state.settings = JSON.parse(state.settingsOriginal);
    fillSettings(); renderHome(); renderAll();
    toast("Changes discarded.");
  });

  $("#publish-btn").addEventListener("click", function () {
    var btn = $("#publish-btn");
    btn.disabled = true; btn.textContent = "Publishing…";
    var files = [];
    // Only upload photos still in use
    var used = {};
    state.products.forEach(function (p) { used[p.image] = true; });
    state.categories.forEach(function (c) { used[c.banner] = true; });
    var hi = state.settings.homeImages || {};
    Object.keys(hi).forEach(function (k) { used[hi[k]] = true; });
    Object.keys(state.pendingImages).forEach(function (path) {
      if (used[path]) files.push({ path: path, content: state.pendingImages[path], encoding: "base64" });
    });
    if (JSON.stringify(state.products) !== state.original) {
      files.push({ path: "data/products.json", content: JSON.stringify({ products: state.products }, null, 2) + "\n", encoding: "utf-8" });
    }
    if (JSON.stringify(state.categories) !== state.catOriginal) {
      files.push({ path: "data/categories.json", content: JSON.stringify({ categories: state.categories }, null, 2) + "\n", encoding: "utf-8" });
    }
    var newSettings = readSettingsForm();
    if (JSON.stringify(newSettings) !== state.settingsOriginal) {
      files.push({ path: "data/settings.json", content: JSON.stringify(newSettings, null, 2) + "\n", encoding: "utf-8" });
    }
    var headSha, baseTree;
    gh("/repos/" + REPO + "/git/ref/heads/" + BRANCH).then(function (ref) {
      headSha = ref.object.sha;
      return gh("/repos/" + REPO + "/git/commits/" + headSha);
    }).then(function (commit) {
      baseTree = commit.tree.sha;
      return Promise.all(files.map(function (f) {
        return gh("/repos/" + REPO + "/git/blobs", { method: "POST", body: { content: f.content, encoding: f.encoding } })
          .then(function (b) { return { path: f.path, mode: "100644", type: "blob", sha: b.sha }; });
      }));
    }).then(function (tree) {
      return gh("/repos/" + REPO + "/git/trees", { method: "POST", body: { base_tree: baseTree, tree: tree } });
    }).then(function (tree) {
      return gh("/repos/" + REPO + "/git/commits", { method: "POST", body: { message: "Admin: update catalogue", tree: tree.sha, parents: [headSha] } });
    }).then(function (c) {
      return gh("/repos/" + REPO + "/git/refs/heads/" + BRANCH, { method: "PATCH", body: { sha: c.sha } });
    }).then(function () {
      state.original = JSON.stringify(state.products);
      state.catOriginal = JSON.stringify(state.categories);
      state.settings = newSettings;
      state.settingsOriginal = JSON.stringify(newSettings);
      state.pendingImages = {};
      renderAll();
      toast("Published! The website updates in about a minute.");
    }).catch(function (err) {
      toast("Couldn't publish: " + err.message + " Reload the page and try again.", true);
    }).then(function () {
      btn.disabled = false; btn.textContent = "Publish to website";
    });
  });

  window.addEventListener("beforeunload", function (e) {
    if (state.token && !$("#app").hidden && isDirty()) { e.preventDefault(); e.returnValue = ""; }
  });

  $("#login-btn").addEventListener("click", signIn);
  $("#logout-btn").addEventListener("click", function () { signOut(); });

  start();
})();
