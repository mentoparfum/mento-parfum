(() => {
  const WHATSAPP_NUMBER = "201129146398";
  const NTFY_ENDPOINT = "https://ntfy.sh/mento-orders-youssef-84729?title=New+Order+-+Mento+Parfum&priority=high&tags=shopping_bags";
  const SHEET_ID = "16iTT2AhFYJ1gzg-ITk-THbpf7-vPpt4H4DRnWATgE2o";
  const CART_STORAGE_KEY = "mento_parfum_cart_v1";

  const SIZE_OPTIONS = [
    { key: "30", label: "30 مللي" },
    { key: "50", label: "50 مللي" },
    { key: "100", label: "100 مللي" },
  ];

  function buildSizePrices(base50, p30, p50, p100) {
    const price50 = p50 > 0 ? p50 : base50;
    const roundNice = (val) => (val > 0 ? Math.round(val / 5) * 5 : 0);
    const price30 = p30 > 0 ? p30 : roundNice(price50 * 0.65);
    const price100 = p100 > 0 ? p100 : roundNice(price50 * 1.8);
    return {
      "30": price30,
      "50": price50,
      "100": price100,
    };
  }

  const DEFAULT_PRODUCTS = [
    // Men's Perfumes (عطور رجالي)
    {
      id: "ateeq",
      name: "عتيق",
      category: "men",
      categoryLabel: "عطور رجالي",
      note: "نوتات عطرية مميزة بثبات وأناقة تدوم طويلاً",
      price: 450,
      sizes: buildSizePrices(450, 0, 0, 0),
      image: "",
      featured: false,
      available: true,
    },
    {
      id: "hages",
      name: "هاجس",
      category: "men",
      categoryLabel: "عطور رجالي",
      note: "نوتات عطرية مميزة بثبات وأناقة تدوم طويلاً",
      price: 450,
      sizes: buildSizePrices(450, 0, 0, 0),
      image: "",
      featured: true,
      available: true,
    },
    {
      id: "noor",
      name: "نور",
      category: "men",
      categoryLabel: "عطور رجالي",
      note: "نوتات عطرية مميزة بثبات وأناقة تدوم طويلاً",
      price: 450,
      sizes: buildSizePrices(450, 0, 0, 0),
      image: "",
      featured: false,
      available: true,
    },
    {
      id: "lail",
      name: "ليل",
      category: "men",
      categoryLabel: "عطور رجالي",
      note: "نوتات عطرية مميزة بثبات وأناقة تدوم طويلاً",
      price: 450,
      sizes: buildSizePrices(450, 0, 0, 0),
      image: "",
      featured: false,
      available: true,
    },
    // Women's Perfumes (عطور حريمي)
    {
      id: "lamsa",
      name: "لمسة",
      category: "women",
      categoryLabel: "عطور حريمي",
      note: "نوتات عطرية مميزة بثبات وأناقة تدوم طويلاً",
      price: 450,
      sizes: buildSizePrices(450, 0, 0, 0),
      image: "",
      featured: false,
      available: true,
    },
    {
      id: "miro",
      name: "ميرو",
      category: "women",
      categoryLabel: "عطور حريمي",
      note: "نوتات عطرية مميزة بثبات وأناقة تدوم طويلاً",
      price: 450,
      sizes: buildSizePrices(450, 0, 0, 0),
      image: "",
      featured: false,
      available: true,
    },
  ];

  let products = [...DEFAULT_PRODUCTS];
  let branding = { siteLogoUrl: "", heroBannerUrl: "" };
  let selectedSizes = {};

  const PAYMENT_METHODS = {
    vodafone_cash: {
      label: "فودافون كاش",
      wallet: "01095658337",
      isElectronic: true,
    },
    etisalat_cash: {
      label: "اتصالات كاش",
      wallet: "01129146398",
      isElectronic: true,
    },
    instapay: {
      label: "إنستاباي",
      wallet: "01221789052",
      isElectronic: true,
    },
    cod: {
      label: "الدفع نقداً عند الاستلام",
      wallet: null,
      isElectronic: false,
    },
  };

  let cart = loadCart();
  let toastTimeout = null;

  // DOM Elements
  const brandLogoWrap = document.getElementById("brand-logo-wrap");
  const heroSection = document.getElementById("hero-section");
  const spotlightContainer = document.getElementById("spotlight-container");
  const perfumeStripTrack = document.getElementById("perfume-strip-track");
  const stripPrevBtn = document.getElementById("strip-prev");
  const stripNextBtn = document.getElementById("strip-next");
  const mensGrid = document.getElementById("mens-grid");
  const womensGrid = document.getElementById("womens-grid");
  const headerCartCount = document.getElementById("header-cart-count");
  const checkoutCartItems = document.getElementById("checkout-cart-items");
  const drawerCartItems = document.getElementById("drawer-cart-items");
  const checkoutSubtotal = document.getElementById("checkout-subtotal");
  const drawerSubtotal = document.getElementById("drawer-subtotal");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const openCartBtn = document.getElementById("open-cart-btn");
  const closeCartBtn = document.getElementById("close-cart-btn");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartBackdrop = document.getElementById("cart-backdrop");
  const goToCheckoutBtn = document.getElementById("go-to-checkout-btn");
  const checkoutForm = document.getElementById("checkout-form");
  const transferSourceGroup = document.getElementById("transfer-source-group");
  const transferSourceLabel = document.getElementById("transfer-source-label");
  const transferSourceInput = document.getElementById("transfer-source-input");
  const confirmOrderBtn = document.getElementById("confirm-order-btn");
  const orderConfirmation = document.getElementById("order-confirmation");
  const formError = document.getElementById("form-error");
  const toastEl = document.getElementById("toast");

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }

  function createBottleSvg(productName, isWomen) {
    const bodyFill = isWomen ? "#2A4433" : "#1F3326";
    const accent = isWomen ? "#D8C38E" : "#C2A86D";
    return `
      <svg class="bottle-svg" viewBox="0 0 140 180" aria-hidden="true">
        <rect x="52" y="14" width="36" height="24" rx="4" fill="${accent}" />
        <rect x="58" y="38" width="24" height="10" rx="2" fill="#9C8653" />
        <rect x="28" y="48" width="84" height="114" rx="14" fill="${bodyFill}" stroke="${accent}" stroke-width="1.2" stroke-opacity="0.5" />
        <rect x="36" y="56" width="10" height="98" rx="5" fill="#FFFFFF" fill-opacity="0.09" />
        <rect x="42" y="80" width="56" height="58" rx="6" fill="#142219" stroke="${accent}" stroke-width="1" />
        <text x="70" y="102" text-anchor="middle" fill="#F7F9F7" font-family="Cairo, sans-serif" font-size="13" font-weight="800">${productName}</text>
        <line x1="52" y1="111" x2="88" y2="111" stroke="${accent}" stroke-width="1" />
        <text x="70" y="125" text-anchor="middle" fill="${accent}" font-family="Cairo, sans-serif" font-size="7.5" font-weight="700">MENTO PARFUM</text>
      </svg>
    `;
  }

  function renderProductVisual(product) {
    const isWomen = product.category === "women";
    const imageUrl = typeof product.image === "string" ? product.image.trim() : "";
    if (imageUrl) {
      return `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(product.name)}" class="product-photo" data-fallback-id="${escapeHtml(product.id)}" loading="lazy" />`;
    }
    return createBottleSvg(product.name, isWomen);
  }

  function normalizeCategory(rawCategory) {
    const val = String(rawCategory || "").trim().toLowerCase();
    if (val === "women" || val.includes("حريمي") || val.includes("نسائ")) {
      return { category: "women", categoryLabel: "عطور حريمي" };
    }
    return { category: "men", categoryLabel: "عطور رجالي" };
  }

  function parseBooleanFlag(rawVal, defaultValue) {
    if (rawVal === undefined || rawVal === null || String(rawVal).trim() === "") {
      return defaultValue;
    }
    const normalized = String(rawVal).trim().toLowerCase();
    if (["no", "false", "0", "لا", "غير متاح", "unavailable"].includes(normalized)) {
      return false;
    }
    if (["yes", "true", "1", "نعم", "متاح", "available"].includes(normalized)) {
      return true;
    }
    return defaultValue;
  }

  function parsePrice(rawPrice) {
    if (typeof rawPrice === "number" && !Number.isNaN(rawPrice)) {
      return rawPrice;
    }
    const cleaned = String(rawPrice || "").replace(/[^\d.]/g, "");
    const num = Number(cleaned);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }

  function parseGvizResponse(text) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) {
      throw new Error("Invalid gviz response format");
    }
    const json = JSON.parse(text.slice(start, end + 1));
    const table = json && json.table;
    if (!table || !Array.isArray(table.rows)) {
      throw new Error("Missing table rows in gviz response");
    }

    const colLetterFallback = {
      A: "id",
      B: "name",
      C: "category",
      D: "price",
      E: "description",
      F: "image",
      G: "featured",
      H: "available",
      I: "price_30",
      J: "price_100",
    };
    const colLabels = (table.cols || []).map((c) => {
      const label = String(c.label || "").trim().toLowerCase();
      return label || colLetterFallback[String(c.id || "").toUpperCase()] || "";
    });
    let rows = table.rows;
    let headers = colLabels;

    if ((table.cols || []).every((c) => !String(c.label || "").trim()) && rows.length > 0) {
      headers = (rows[0].c || []).map((cell) => String((cell && cell.v) || "").trim().toLowerCase());
      rows = rows.slice(1);
    }

    const parsedBranding = { siteLogoUrl: "", heroBannerUrl: "" };

    const parsed = rows
      .map((row, index) => {
        const cells = row.c || [];
        const record = {};
        headers.forEach((header, colIdx) => {
          if (!header) return;
          const cell = cells[colIdx];
          const val = cell ? (cell.v !== undefined && cell.v !== null ? cell.v : cell.f || "") : "";
          record[header] = val;
        });

        const rawId = String(record.id || "").trim().toLowerCase();
        const rawCategory = String(record.category || "").trim().toLowerCase();
        const name = String(record.name || "").trim();
        const rawDescription = String(record.description || record.note || "").trim();
        const image = String(record.image || "").trim();

        const isLogoRow =
          rawId === "site_logo" ||
          (rawCategory === "branding" && (name.includes("شعار") || rawDescription.includes("شعار")));
        const isHeroRow =
          rawId === "hero_banner" ||
          (rawCategory === "branding" && (name.includes("بنر") || rawDescription.includes("بنر")));

        if (isLogoRow) {
          if (image) parsedBranding.siteLogoUrl = image;
          return null;
        }
        if (isHeroRow) {
          if (image) parsedBranding.heroBannerUrl = image;
          return null;
        }
        if (rawCategory === "branding" || rawId === "site_logo" || rawId === "hero_banner") {
          return null;
        }

        if (!name) return null;

        const id = String(record.id || `item-${index + 1}`).trim();
        const { category, categoryLabel } = normalizeCategory(record.category);
        const basePrice = parsePrice(record.price);
        const p30 = parsePrice(record.price_30);
        const p50 = parsePrice(record.price_50);
        const p100 = parsePrice(record.price_100);
        const sizes = buildSizePrices(basePrice, p30, p50, p100);
        const note = rawDescription || "نوتات عطرية مميزة";
        const featured = parseBooleanFlag(record.featured, false);
        const available = parseBooleanFlag(record.available, true);

        return {
          id,
          name,
          category,
          categoryLabel,
          note,
          price: sizes["50"],
          sizes,
          image,
          featured,
          available,
        };
      })
      .filter(Boolean);

    if (parsed.length === 0) {
      throw new Error("No valid product rows returned from sheet");
    }
    return { products: parsed, branding: parsedBranding };
  }

  async function loadProductsFromSheet() {
    const sheetUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&t=${Date.now()}`;
    try {
      const response = await fetch(sheetUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Sheet HTTP ${response.status}`);
      }
      const text = await response.text();
      const sheetData = parseGvizResponse(text);
      products = sheetData.products;
      branding = sheetData.branding;
    } catch (err) {
      console.warn("Google Sheets fetch failed, using fallback catalog:", err);
      products = [...DEFAULT_PRODUCTS];
      branding = { siteLogoUrl: "", heroBannerUrl: "" };
    }
    renderAll();
  }

  function applyBranding() {
    if (brandLogoWrap) {
      if (branding.siteLogoUrl) {
        const img = document.createElement("img");
        img.src = branding.siteLogoUrl;
        img.alt = "Mento Parfum - مينتو بارفيوم";
        img.className = "brand-logo-img";
        img.addEventListener("error", () => {
          brandLogoWrap.innerHTML = '<div class="brand-mark" aria-hidden="true">M</div>';
        });
        brandLogoWrap.innerHTML = "";
        brandLogoWrap.appendChild(img);
      } else {
        brandLogoWrap.innerHTML = '<div class="brand-mark" aria-hidden="true">M</div>';
      }
    }

    if (heroSection) {
      if (branding.heroBannerUrl) {
        const safeUrl = branding.heroBannerUrl.replace(/"/g, '\\"');
        heroSection.classList.add("has-banner");
        heroSection.style.backgroundImage = `linear-gradient(135deg, rgba(31, 51, 38, 0.72) 0%, rgba(31, 51, 38, 0.55) 100%), url("${safeUrl}")`;
      } else {
        heroSection.classList.remove("has-banner");
        heroSection.style.backgroundImage = "";
      }
    }
  }

  function renderAll() {
    applyBranding();
    renderSpotlight();
    renderPerfumeStrip();
    renderProducts();
    renderCart();
  }

  function getSelectedSize(productId) {
    return selectedSizes[productId] || "50";
  }

  function getSizeLabel(sizeKey) {
    const found = SIZE_OPTIONS.find((s) => s.key === String(sizeKey));
    return found ? found.label : `${sizeKey} مللي`;
  }

  function getProductPriceForSize(product, sizeKey) {
    if (product && product.sizes && product.sizes[sizeKey] !== undefined) {
      return product.sizes[sizeKey];
    }
    return product ? product.price : 0;
  }

  function formatPriceText(price) {
    return price > 0 ? `${price} ج.م` : "السعر عند الطلب";
  }

  function renderSizeSelector(product) {
    const currentSize = getSelectedSize(product.id);
    const isUnavailable = product.available === false;
    return `
      <div class="size-selector" role="group" aria-label="اختر الحجم">
        ${SIZE_OPTIONS.map(
          (opt) => `
          <button
            type="button"
            class="size-btn ${currentSize === opt.key ? "active" : ""}"
            data-size-product="${escapeHtml(product.id)}"
            data-size="${opt.key}"
            aria-pressed="${currentSize === opt.key ? "true" : "false"}"
            ${isUnavailable ? "disabled" : ""}
          >${opt.label}</button>
        `
        ).join("")}
      </div>
    `;
  }

  function selectProductSize(productId, sizeKey) {
    const product = products.find((p) => p.id === productId);
    if (!product || product.available === false) return;
    selectedSizes[productId] = sizeKey;

    const newPrice = getProductPriceForSize(product, sizeKey);
    const newPriceText = formatPriceText(newPrice);

    document.querySelectorAll(`[data-size-product="${CSS.escape(productId)}"]`).forEach((btn) => {
      const isMatch = btn.dataset.size === sizeKey;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });

    document.querySelectorAll(`[data-price-display="${CSS.escape(productId)}"]`).forEach((el) => {
      el.textContent = newPriceText;
    });
  }

  function renderSpotlight() {
    if (!spotlightContainer) return;
    const availableProducts = products.filter((p) => p.available !== false);
    const featuredProduct =
      availableProducts.find((p) => p.featured === true) ||
      availableProducts[0] ||
      products.find((p) => p.featured === true) ||
      products[0];

    if (!featuredProduct) return;

    const isUnavailable = featuredProduct.available === false;
    const activeSize = getSelectedSize(featuredProduct.id);
    const activePrice = getProductPriceForSize(featuredProduct, activeSize);

    spotlightContainer.innerHTML = `
      <div class="spotlight-visual">
        ${isUnavailable ? '<span class="unavailable-pill">نفذت الكمية</span>' : ""}
        ${renderProductVisual(featuredProduct)}
      </div>
      <div class="spotlight-content">
        <div class="spotlight-badges">
          <span class="spotlight-pill">الإصدار المميز</span>
          <span class="spotlight-category">${escapeHtml(featuredProduct.categoryLabel)}</span>
        </div>
        <h2 class="spotlight-title">${escapeHtml(featuredProduct.name)}</h2>
        <p class="spotlight-desc">${escapeHtml(featuredProduct.note)}</p>
        <div class="spotlight-size-wrap">
          <span class="spotlight-size-label">اختر الحجم:</span>
          ${renderSizeSelector(featuredProduct)}
        </div>
        <div class="spotlight-footer">
          <span class="spotlight-price" data-price-display="${escapeHtml(featuredProduct.id)}">${escapeHtml(formatPriceText(activePrice))}</span>
          <button type="button" class="btn btn-primary" data-add-id="${escapeHtml(featuredProduct.id)}" ${isUnavailable ? "disabled" : ""}>
            ${isUnavailable ? "غير متاح حالياً" : "أضف إلى السلة"}
          </button>
        </div>
      </div>
    `;
  }

  function renderPerfumeStrip() {
    if (!perfumeStripTrack) return;
    perfumeStripTrack.innerHTML = products
      .map((product) => {
        const isUnavailable = product.available === false;
        const activeSize = getSelectedSize(product.id);
        const activePrice = getProductPriceForSize(product, activeSize);
        return `
          <article class="strip-card ${isUnavailable ? "is-unavailable" : ""}" data-strip-id="${escapeHtml(product.id)}">
            <div class="strip-visual">
              <span class="product-category-pill">${escapeHtml(product.categoryLabel)}</span>
              ${isUnavailable ? '<span class="unavailable-pill">نفذت الكمية</span>' : ""}
              ${renderProductVisual(product)}
            </div>
            <div class="strip-body">
              <h3 class="strip-title">${escapeHtml(product.name)}</h3>
              ${renderSizeSelector(product)}
              <div class="strip-meta" data-price-display="${escapeHtml(product.id)}">${escapeHtml(formatPriceText(activePrice))}</div>
              <button type="button" class="add-to-cart-btn" data-add-id="${escapeHtml(product.id)}" ${isUnavailable ? "disabled" : ""}>
                ${isUnavailable ? "غير متاح حالياً" : "أضف إلى السلة"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderProducts() {
    const mensProducts = products.filter((p) => p.category === "men");
    const womensProducts = products.filter((p) => p.category === "women");

    mensGrid.innerHTML = mensProducts.map(renderProductCard).join("");
    womensGrid.innerHTML = womensProducts.map(renderProductCard).join("");
  }

  function renderProductCard(product) {
    const isUnavailable = product.available === false;
    const activeSize = getSelectedSize(product.id);
    const activePrice = getProductPriceForSize(product, activeSize);
    return `
      <article class="product-card ${isUnavailable ? "is-unavailable" : ""}" data-product-id="${escapeHtml(product.id)}">
        <div class="product-image-wrap">
          <span class="product-category-pill">${escapeHtml(product.categoryLabel)}</span>
          ${isUnavailable ? '<span class="unavailable-pill">نفذت الكمية</span>' : ""}
          ${renderProductVisual(product)}
        </div>
        <div class="product-body">
          <h3 class="product-title">${escapeHtml(product.name)}</h3>
          <p class="product-note">${escapeHtml(product.note)}</p>
          ${renderSizeSelector(product)}
          <div class="product-price" data-price-display="${escapeHtml(product.id)}">${escapeHtml(formatPriceText(activePrice))}</div>
          <button type="button" class="add-to-cart-btn" data-add-id="${escapeHtml(product.id)}" ${isUnavailable ? "disabled" : ""}>
            ${isUnavailable ? "غير متاح حالياً" : "أضف إلى السلة"}
          </button>
        </div>
      </article>
    `;
  }

  function getCartEntries() {
    return Object.entries(cart)
      .map(([cartKey, qty]) => {
        const [productId, sizeKey = "50"] = cartKey.split("__");
        const product = products.find((p) => p.id === productId);
        if (!product || product.available === false || qty <= 0) return null;
        const unitPrice = getProductPriceForSize(product, sizeKey);
        const sizeLabel = getSizeLabel(sizeKey);
        return { cartKey, product, sizeKey, sizeLabel, unitPrice, qty };
      })
      .filter(Boolean);
  }

  function renderCart() {
    const entries = getCartEntries();
    const totalItems = entries.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = entries.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

    headerCartCount.textContent = String(totalItems);
    checkoutSubtotal.textContent = `${subtotal} ج.م`;
    drawerSubtotal.textContent = `${subtotal} ج.م`;
    clearCartBtn.hidden = entries.length === 0;

    if (entries.length === 0) {
      const emptyMarkup = `
        <div class="empty-cart-box">
          سلة المشتريات فارغة حالياً. أضف عطرك المفضل من الأقسام أعلاه للبدء.
        </div>
      `;
      checkoutCartItems.innerHTML = emptyMarkup;
      drawerCartItems.innerHTML = emptyMarkup;
      return;
    }

    const itemsMarkup = entries
      .map(
        ({ cartKey, product, sizeLabel, unitPrice, qty }) => `
        <div class="cart-item" data-cart-id="${escapeHtml(cartKey)}">
          <div class="cart-item-info">
            <h4>${escapeHtml(product.name)} <small>(${escapeHtml(sizeLabel)} — ${escapeHtml(product.categoryLabel)})</small></h4>
            <div class="cart-item-meta">${unitPrice} ج.م × ${qty} = <strong>${unitPrice * qty} ج.م</strong></div>
          </div>
          <div class="cart-item-controls">
            <button type="button" class="qty-btn" data-qty-action="dec" data-id="${escapeHtml(cartKey)}" aria-label="إنقاص الكمية">−</button>
            <span class="qty-value">${qty}</span>
            <button type="button" class="qty-btn" data-qty-action="inc" data-id="${escapeHtml(cartKey)}" aria-label="زيادة الكمية">+</button>
            <button type="button" class="remove-btn" data-remove-id="${escapeHtml(cartKey)}" aria-label="حذف المنتج">حذف</button>
          </div>
        </div>
      `
      )
      .join("");

    checkoutCartItems.innerHTML = itemsMarkup;
    drawerCartItems.innerHTML = itemsMarkup;
  }

  function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product || product.available === false) return;
    const sizeKey = getSelectedSize(productId);
    const sizeLabel = getSizeLabel(sizeKey);
    const cartKey = `${productId}__${sizeKey}`;
    cart[cartKey] = (cart[cartKey] || 0) + 1;
    saveCart();
    renderCart();
    showToast(`تمت إضافة "${product.name} (${sizeLabel})" إلى السلة`);
  }

  function updateQuantity(productId, delta) {
    const nextQty = (cart[productId] || 0) + delta;
    if (nextQty <= 0) {
      delete cart[productId];
    } else {
      cart[productId] = nextQty;
    }
    saveCart();
    renderCart();
  }

  function removeItem(productId) {
    delete cart[productId];
    saveCart();
    renderCart();
  }

  function clearCart() {
    cart = {};
    saveCart();
    renderCart();
    showToast("تم إفراغ السلة");
  }

  function openDrawer() {
    cartBackdrop.hidden = false;
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartBackdrop.hidden = true;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyWalletNumber(button, number) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(number);
      } else {
        const temp = document.createElement("textarea");
        temp.value = number;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      const originalText = button.textContent;
      button.textContent = "تم النسخ ✓";
      button.classList.add("copied");
      showToast(`تم نسخ الرقم: ${number}`);
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove("copied");
      }, 2000);
    } catch {
      showToast("تعذر النسخ تلقائياً، يرجى نسخ الرقم يدوياً");
    }
  }

  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = false;
  }

  function hideFormError() {
    formError.hidden = true;
    formError.textContent = "";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function generateOrderId() {
    return `MP-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function updateTransferSourceField() {
    if (!transferSourceGroup || !transferSourceLabel || !transferSourceInput) return;
    const paymentRadio = checkoutForm.querySelector('input[name="paymentMethod"]:checked');
    const paymentKey = paymentRadio ? paymentRadio.value : "vodafone_cash";
    const payment = PAYMENT_METHODS[paymentKey];

    if (!payment || !payment.isElectronic) {
      transferSourceGroup.hidden = true;
      transferSourceInput.required = false;
      transferSourceInput.value = "";
      return;
    }

    transferSourceGroup.hidden = false;
    transferSourceInput.required = true;

    if (paymentKey === "instapay") {
      transferSourceLabel.innerHTML =
        'رقم الهاتف أو اسم الحساب / عنوان الدفع (IPA) الذي ستحول منه <span class="required">*</span>';
      transferSourceInput.type = "text";
      transferSourceInput.dir = "auto";
      transferSourceInput.placeholder = "مثال: 012XXXXXXXX أو username@instapay";
    } else {
      transferSourceLabel.innerHTML =
        'رقم المحفظة الذي ستحول منه لتأكيد الدفع <span class="required">*</span>';
      transferSourceInput.type = "tel";
      transferSourceInput.dir = "ltr";
      transferSourceInput.placeholder = "مثال: 010XXXXXXXX";
    }
  }

  function buildOrderSummaryText({ orderId, name, phone, governorate, address, notes, paymentKey, transferSource, entries, subtotal }) {
    const payment = PAYMENT_METHODS[paymentKey];
    const paymentLabel = payment.wallet ? `${payment.label} (${payment.wallet})` : payment.label;
    const orderedItems = entries
      .map(
        ({ product, sizeLabel, unitPrice, qty }, idx) =>
          `${idx + 1}. ${product.name} (${sizeLabel} - ${product.categoryLabel}) × ${qty} (${unitPrice} ج.م) — ${unitPrice * qty} ج.م`
      )
      .join("\n");

    const lines = [
      `طلب جديد (${orderId}) - Mento Parfum | مينتو بارفيوم`,
      "================================",
      `رقم الطلب: ${orderId}`,
      "",
      "بيانات العميل:",
      `- الاسم بالكامل: ${name}`,
      `- رقم الهاتف: ${phone}`,
      `- المحافظة: ${governorate}`,
      `- العنوان بالتفصيل: ${address}`,
      `- ملاحظات إضافية: ${notes || "لا توجد ملاحظات"}`,
      "",
      "تفاصيل المنتجات:",
      orderedItems,
      "",
      `المجموع الفرعي للمنتجات: ${subtotal} ج.م`,
      "ملاحظة الشحن: مصاريف الشحن تحدد حسب المحافظة ويتم تأكيدها مع الطلب",
      "",
      `طريقة الدفع المختارة: ${paymentLabel}`,
    ];

    if (payment.isElectronic) {
      lines.push(`التحويل إلى رقم: ${payment.wallet}`);
      lines.push(`التحويل من (بيانات العميل): ${transferSource}`);
      lines.push("ملاحظة: يرجى متابعة استلام صورة إيصال التحويل من العميل عبر واتساب إذا أرسلها.");
    }

    return {
      orderedItems,
      paymentLabel,
      message: lines.join("\n"),
    };
  }

  function renderOrderConfirmation({ orderId, name, phone, governorate, address, notes, paymentKey, transferSource, entries, subtotal }) {
    const payment = PAYMENT_METHODS[paymentKey];
    const itemsHtml = entries
      .map(
        ({ product, sizeLabel, unitPrice, qty }) =>
          `<li>${escapeHtml(product.name)} (${escapeHtml(sizeLabel)} — ${escapeHtml(product.categoryLabel)}) × ${qty} — <strong>${unitPrice * qty} ج.م</strong></li>`
      )
      .join("");

    const waItemsSummary = entries
      .map(({ product, sizeLabel, qty }) => `${product.name} (${sizeLabel}) × ${qty}`)
      .join("، ");
    const receiptWaText = encodeURIComponent(
      `السلام عليكم، مرفق صورة إيصال التحويل لطلبي رقم ${orderId} من متجر Mento Parfum:\n• الاسم: ${name}\n• الهاتف: ${phone}\n• التحويل من: ${transferSource}\n• الطلب: ${waItemsSummary}\n• الإجمالي الفرعي: ${subtotal} ج.م\n• وسيلة الدفع: ${payment.label}`
    );
    const receiptWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${receiptWaText}`;

    const walletBoxHtml = payment.isElectronic
      ? `
        <div class="confirmation-wallet-box">
          <h4>بيانات التحويل (${escapeHtml(payment.label)})</h4>
          <div class="copy-row">
            <span class="wallet-number" dir="ltr">${escapeHtml(payment.wallet)}</span>
            <button type="button" class="copy-btn" data-copy="${escapeHtml(payment.wallet)}">نسخ</button>
          </div>
          <p>يمكنك نسخ الرقم أعلاه لإتمام التحويل، وإذا رغبت في إرسال صورة إيصال التحويل عبر واتساب يمكنك استخدام الزر التالي (اختياري):</p>
          <div>
            <a href="${receiptWaUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp-helper">
              إرسال صورة الإيصال عبر واتساب
            </a>
          </div>
        </div>
      `
      : "";

    orderConfirmation.innerHTML = `
      <div class="confirmation-header">
        <div class="confirmation-icon" aria-hidden="true">✓</div>
        <div>
          <h3>تم إتمام الطلب بنجاح! تم إرسال تفاصيل طلبك وسنتواصل معك قريباً</h3>
          <p>شكراً لاختيارك Mento Parfum | مينتو بارفيوم.</p>
          <span class="order-id-pill" dir="ltr">${escapeHtml(orderId)}</span>
        </div>
      </div>

      <div class="confirmation-summary">
        <h4>ملخص الطلب</h4>
        <div class="summary-kv"><span>رقم الطلب</span><strong dir="ltr">${escapeHtml(orderId)}</strong></div>
        <div class="summary-kv"><span>الاسم بالكامل</span><strong>${escapeHtml(name)}</strong></div>
        <div class="summary-kv"><span>رقم الهاتف</span><strong dir="ltr">${escapeHtml(phone)}</strong></div>
        <div class="summary-kv"><span>المحافظة</span><strong>${escapeHtml(governorate)}</strong></div>
        <div class="summary-kv"><span>العنوان بالتفصيل</span><strong>${escapeHtml(address)}</strong></div>
        ${notes ? `<div class="summary-kv"><span>ملاحظات</span><strong>${escapeHtml(notes)}</strong></div>` : ""}
        <div class="summary-kv"><span>طريقة الدفع</span><strong>${escapeHtml(payment.label)}</strong></div>
        ${payment.isElectronic && transferSource ? `<div class="summary-kv"><span>التحويل من</span><strong dir="auto">${escapeHtml(transferSource)}</strong></div>` : ""}
        <div>
          <span>المنتجات المطلوبة:</span>
          <ul class="summary-items-list">${itemsHtml}</ul>
        </div>
        <div class="summary-kv"><span>المجموع الفرعي للمنتجات</span><strong>${subtotal} ج.م</strong></div>
        <div class="shipping-notice compact">
          <span>مصاريف الشحن تحدد حسب المحافظة ويتم تأكيدها مع الطلب</span>
        </div>
      </div>

      ${walletBoxHtml}

      <div class="confirmation-actions">
        <button type="button" id="new-order-btn" class="btn btn-outline-dark">إنشاء طلب جديد</button>
      </div>
    `;

    checkoutForm.hidden = true;
    orderConfirmation.hidden = false;
    orderConfirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Event Delegation for Catalog & Cart Controls
  document.addEventListener("click", (event) => {
    const sizeBtn = event.target.closest("[data-size-product]");
    if (sizeBtn) {
      selectProductSize(sizeBtn.dataset.sizeProduct, sizeBtn.dataset.size);
      return;
    }

    const addBtn = event.target.closest("[data-add-id]");
    if (addBtn) {
      addToCart(addBtn.dataset.addId);
      return;
    }

    const qtyBtn = event.target.closest("[data-qty-action]");
    if (qtyBtn) {
      const delta = qtyBtn.dataset.qtyAction === "inc" ? 1 : -1;
      updateQuantity(qtyBtn.dataset.id, delta);
      return;
    }

    const removeBtn = event.target.closest("[data-remove-id]");
    if (removeBtn) {
      removeItem(removeBtn.dataset.removeId);
      return;
    }

    const copyBtn = event.target.closest("[data-copy]");
    if (copyBtn) {
      event.preventDefault();
      copyWalletNumber(copyBtn, copyBtn.dataset.copy);
      return;
    }

    const newOrderBtn = event.target.closest("#new-order-btn");
    if (newOrderBtn) {
      orderConfirmation.hidden = true;
      orderConfirmation.innerHTML = "";
      checkoutForm.hidden = false;
    }
  });

  openCartBtn.addEventListener("click", openDrawer);
  closeCartBtn.addEventListener("click", closeDrawer);
  cartBackdrop.addEventListener("click", closeDrawer);
  goToCheckoutBtn.addEventListener("click", closeDrawer);
  clearCartBtn.addEventListener("click", clearCart);

  checkoutForm.addEventListener("change", (event) => {
    if (event.target && event.target.name === "paymentMethod") {
      hideFormError();
      updateTransferSourceField();
    }
  });

  checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideFormError();

    const entries = getCartEntries();
    if (entries.length === 0) {
      showFormError("سلة المشتريات فارغة. يرجى إضافة عطر واحد على الأقل قبل إتمام الطلب.");
      return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const governorate = document.getElementById("customer-governorate").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const notes = document.getElementById("customer-notes").value.trim();
    const paymentRadio = checkoutForm.querySelector('input[name="paymentMethod"]:checked');
    const paymentKey = paymentRadio ? paymentRadio.value : "vodafone_cash";
    const payment = PAYMENT_METHODS[paymentKey];
    const transferSource = transferSourceInput ? transferSourceInput.value.trim() : "";

    if (!name || !phone || !governorate || !address) {
      showFormError("يرجى ملء جميع الحقول المطلوبة (الاسم بالكامل، رقم الهاتف، المحافظة، العنوان بالتفصيل).");
      return;
    }

    if (payment && payment.isElectronic && !transferSource) {
      const missingMsg =
        paymentKey === "instapay"
          ? "يرجى إدخال رقم الهاتف أو اسم الحساب / عنوان الدفع (IPA) الذي ستحول منه لتأكيد الطلب."
          : "يرجى إدخال رقم المحفظة الذي ستحول منه لتأكيد الدفع.";
      showFormError(missingMsg);
      if (transferSourceInput) transferSourceInput.focus();
      return;
    }

    const orderId = generateOrderId();
    const subtotal = entries.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const { message } = buildOrderSummaryText({
      orderId,
      name,
      phone,
      governorate,
      address,
      notes,
      paymentKey,
      transferSource,
      entries,
      subtotal,
    });

    const originalBtnText = confirmOrderBtn.textContent;
    confirmOrderBtn.disabled = true;
    confirmOrderBtn.textContent = "جاري إرسال الطلب...";

    try {
      const response = await fetch(NTFY_ENDPOINT, {
        method: "POST",
        body: message,
      });

      console.log("ntfy response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      renderOrderConfirmation({
        orderId,
        name,
        phone,
        governorate,
        address,
        notes,
        paymentKey,
        transferSource,
        entries,
        subtotal,
      });

      cart = {};
      saveCart();
      renderCart();
      checkoutForm.reset();
      updateTransferSourceField();
      showToast("تم إتمام الطلب بنجاح!");
    } catch (err) {
      const errorText =
        err && err.message && err.message !== "Failed to fetch"
          ? `حدث خطأ أثناء إرسال الطلب: ${err.message}`
          : "تعذر الاتصال بالخادم لإرسال الطلب. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.";
      alert(errorText);
      showFormError(errorText);
    } finally {
      confirmOrderBtn.disabled = false;
      confirmOrderBtn.textContent = originalBtnText;
    }
  });

  // Image Fallback Handler (replaces broken image URLs with dark-olive SVG bottle)
  document.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement) || !img.dataset.fallbackId) return;
      const product = products.find((p) => p.id === img.dataset.fallbackId);
      if (!product) return;
      const wrapper = document.createElement("div");
      wrapper.innerHTML = createBottleSvg(product.name, product.category === "women").trim();
      const svg = wrapper.firstElementChild;
      if (svg) img.replaceWith(svg);
    },
    true
  );

  if (stripPrevBtn && perfumeStripTrack) {
    stripPrevBtn.addEventListener("click", () => {
      perfumeStripTrack.scrollBy({ left: 270, behavior: "smooth" });
    });
  }

  if (stripNextBtn && perfumeStripTrack) {
    stripNextBtn.addEventListener("click", () => {
      perfumeStripTrack.scrollBy({ left: -270, behavior: "smooth" });
    });
  }

  // Initial render (fallback immediately, then live sync from Google Sheets)
  updateTransferSourceField();
  renderAll();
  loadProductsFromSheet();
})();
