(() => {
  const WA_NUMBER = '6283136971932';
  const STORAGE_KEY = 'kedai_gen_z_order_v1';

  // Atur jam buka & tutup kedai di sini (format 24 jam)
  const OPEN_HOUR = 10;
  const CLOSE_HOUR = 21;

  // =========================================================================
  // PENGATURAN QRIS (CONTOH / DEMO)
  // Nanti kalau sudah punya QRIS asli (dari GoPay Merchant / DANA Bisnis / Bank),
  // cukup scan QRIS asli Anda pakai aplikasi QR Reader untuk ambil teksnya,
  // tempel ke QRIS_STATIC_PAYLOAD di bawah, lalu ubah QRIS_IS_DEMO = false.
  // Nominal belanja akan OTOMATIS masuk ke QRIS saat discan!
  // =========================================================================
  const QRIS_IS_DEMO = true;
  const QRIS_MERCHANT_NAME = 'KEDAI GEN Z';
  const QRIS_STATIC_PAYLOAD =
    '00020101021126570011ID.DANA.WWW011893600915300000000002090000000000303UMI51440014ID.CO.QRIS.WWW0215ID10200000000000303UMI5204581253033605802ID5911KEDAI GEN Z6007LAMPUNG61053511163040000';

  const MENU_ITEMS = [
    {
      id: 'wonton-chili-oil',
      name: 'Wonton Chili Oil',
      category: 'makanan',
      categoryLabel: 'Makanan',
      price: 10000,
      shortPrice: '10K',
      unit: '/ porsi',
      badge: '🔥 Best Seller',
      image: 'assets/images/wonton-chili-oil.jpg',
      description:
        'Pangsit rebus lembut disiram chili oil pedas gurih racikan khas Kedai Gen Z dengan taburan daun bawang segar.',
      optionLabel: 'Pilih Level Pedas:',
      options: ['Sedang (Favorit)', 'Tidak Pedas', 'Pedas Nampol', 'Chili Oil Pisah']
    },
    {
      id: 'sempol',
      name: 'Sempol Ayam',
      category: 'makanan',
      categoryLabel: 'Makanan',
      price: 1000,
      shortPrice: '1K',
      unit: '/ tusuk',
      badge: '💸 Murah Meriah',
      image: 'assets/images/sempol.jpg',
      description:
        'Sempol ayam goreng crispy keemasan yang gurih dan kenyal, disajikan hangat lengkap dengan saus sambal nikmat.'
    },
    {
      id: 'boba',
      name: 'Boba Brown Sugar',
      category: 'minuman',
      categoryLabel: 'Minuman',
      price: 8000,
      shortPrice: '8K',
      unit: '/ cup',
      badge: '⭐ Favorit Gen Z',
      image: 'assets/images/boba.jpg',
      description:
        'Perpaduan susu creamy dingin, gula aren karamel harum, dan boba kenyal melimpah yang bikin mood langsung naik.'
    },
    {
      id: 'thai-tea',
      name: 'Thai Tea',
      category: 'minuman',
      categoryLabel: 'Minuman',
      price: 5000,
      shortPrice: '5K',
      unit: '/ cup',
      badge: '🧡 Creamy Segar',
      image: 'assets/images/thai-tea.jpg',
      description:
        'Teh Thailand otentik yang wangi, manis pas, dan creamy dingin—cocok banget buat temen makan Wonton Chili Oil.'
    },
    {
      id: 'es-teh-original',
      name: 'Es Teh Jumbo Original',
      category: 'minuman',
      categoryLabel: 'Minuman',
      price: 5000,
      shortPrice: '5K',
      unit: '/ cup jumbo',
      badge: '🧊 Ukuran Jumbo',
      image: 'assets/images/es-teh-original.jpg',
      description:
        'Es teh manis original porsi jumbo super segar dengan aroma teh wangi yang langsung menghilangkan dahaga.'
    },
    {
      id: 'es-teh-hijau',
      name: 'Es Teh Jumbo Hijau',
      category: 'minuman',
      categoryLabel: 'Minuman',
      price: 5000,
      shortPrice: '5K',
      unit: '/ cup jumbo',
      badge: '🍃 Teh Hijau',
      image: 'assets/images/es-teh-hijau.jpg',
      description:
        'Varian teh hijau segar ukuran jumbo dengan rasa lembut dan menyegarkan, pas dinikmati saat cuaca panas.'
    },
    {
      id: 'pop-ice',
      name: 'Pop Ice',
      category: 'minuman',
      categoryLabel: 'Minuman • Opsional',
      price: 5000,
      shortPrice: '5K',
      unit: '/ cup',
      badge: '🥤 Aneka Rasa',
      image: 'assets/images/pop-ice.jpg',
      description:
        'Minuman blender dingin Pop Ice aneka rasa favorit yang manis, creamy, dan segar. Pilih rasa sesuai selera!',
      optionLabel: 'Pilih Rasa (Opsional):',
      options: [
        'Coklat',
        'Strawberry',
        'Taro',
        'Mangga',
        'Vanilla Blue',
        'Bubble Gum',
        'Alpukat',
        'Melon',
        'Cappuccino',
        'Rasa Bebas / Tanya Stok'
      ]
    }
  ];

  const ITEM_BY_ID = new Map(MENU_ITEMS.map((item) => [item.id, item]));

  const COMBOS = {
    'pedas-segar': [
      { key: 'wonton-chili-oil::Sedang (Favorit)', qty: 1 },
      { key: 'es-teh-original', qty: 1 }
    ],
    'jajan-puas': [
      { key: 'sempol', qty: 5 },
      { key: 'boba', qty: 1 }
    ],
    'santai-10k': [
      { key: 'sempol', qty: 5 },
      { key: 'thai-tea', qty: 1 }
    ]
  };

  const VALID_ORDER_TYPES = ['Ambil di Kedai (Take Away)', 'Antar (Delivery)'];
  const VALID_PAYMENT_METHODS = ['Tunai (Cash)', 'QRIS'];

  const state = {
    filter: 'all',
    cart: {},
    selectedOptions: {
      'wonton-chili-oil': 'Sedang (Favorit)',
      'pop-ice': 'Coklat'
    },
    orderType: VALID_ORDER_TYPES[0],
    deliveryAddress: '',
    paymentMethod: VALID_PAYMENT_METHODS[0],
    customerName: '',
    orderNotes: ''
  };

  // DOM References
  const menuGrid = document.getElementById('menuGrid');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const navCartCount = document.getElementById('navCartCount');
  const stickyCartBar = document.getElementById('stickyCartBar');
  const stickyCartCount = document.getElementById('stickyCartCount');
  const stickyCartTotal = document.getElementById('stickyCartTotal');
  const waFloat = document.getElementById('waFloat');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBody = document.getElementById('cartBody');
  const cartFooter = document.getElementById('cartFooter');
  const drawerCartTotal = document.getElementById('drawerCartTotal');
  const openCartNavBtn = document.getElementById('openCartNavBtn');
  const openCartBarBtn = document.getElementById('openCartBarBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const checkoutWaBtn = document.getElementById('checkoutWaBtn');
  const checkoutBtnLabel = document.getElementById('checkoutBtnLabel');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const qrisCartHint = document.getElementById('qrisCartHint');
  const qrisBackdrop = document.getElementById('qrisBackdrop');
  const qrisModal = document.getElementById('qrisModal');
  const qrisDemoPill = document.getElementById('qrisDemoPill');
  const closeQrisBtn = document.getElementById('closeQrisBtn');
  const qrisTotalAmount = document.getElementById('qrisTotalAmount');
  const qrisTimerEl = document.getElementById('qrisTimer');
  const copyQrisAmountBtn = document.getElementById('copyQrisAmountBtn');
  const qrisCanvas = document.getElementById('qrisCanvas');
  const downloadQrisBtn = document.getElementById('downloadQrisBtn');
  const confirmQrisPaidBtn = document.getElementById('confirmQrisPaidBtn');
  const orderTypeBtns = document.querySelectorAll('button[data-order-type]');
  const paymentMethodBtns = document.querySelectorAll('button[data-payment-method]');
  const deliveryAddressGroup = document.getElementById('deliveryAddressGroup');
  const deliveryAddressInput = document.getElementById('deliveryAddress');
  const customerNameInput = document.getElementById('customerName');
  const orderNotesInput = document.getElementById('orderNotes');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');
  const heroOpenStatus = document.getElementById('heroOpenStatus');
  const heroStatusDot = document.getElementById('heroStatusDot');
  const storeStatusBanner = document.getElementById('storeStatusBanner');
  const storeStatusTitle = document.getElementById('storeStatusTitle');
  const storeStatusSub = document.getElementById('storeStatusSub');
  const toastEl = document.getElementById('toast');
  const currentYearEl = document.getElementById('currentYear');

  // Track only sections that appear in the navbar for accurate scrollspy
  const navSectionIds = new Set(
    Array.from(navLinks)
      .map((link) => link.getAttribute('href'))
      .filter((href) => href && href.startsWith('#'))
      .map((href) => href.slice(1))
  );
  const trackedSections = Array.from(document.querySelectorAll('section[id]')).filter((sec) =>
    navSectionIds.has(sec.id)
  );

  let toastTimer = null;
  let badgeBumpTimer = null;
  let stickyCartHideTimer = null;
  let qrisCountdownTimer = null;
  let qrisSecondsLeft = 15 * 60;
  let previousTotalItems = 0;

  function makeCartKey(itemId, option) {
    return option ? `${itemId}::${option}` : itemId;
  }

  function parseCartKey(cartKey) {
    const sepIndex = cartKey.indexOf('::');
    if (sepIndex === -1) {
      return { itemId: cartKey, option: '' };
    }
    return {
      itemId: cartKey.slice(0, sepIndex),
      option: cartKey.slice(sepIndex + 2)
    };
  }

  function normalizeCartKey(cartKey) {
    const { itemId, option } = parseCartKey(cartKey);
    const item = ITEM_BY_ID.get(itemId);
    if (!item) return null;
    if (item.options) {
      if (!option) return makeCartKey(itemId, item.options[0]);
      return item.options.includes(option) ? cartKey : null;
    }
    return option === '' ? itemId : null;
  }

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const nextCart = {};

      if (parsed && typeof parsed.cart === 'object' && parsed.cart !== null) {
        for (const [cartKey, qty] of Object.entries(parsed.cart)) {
          const parsedQty = Number(qty);
          const normalized = normalizeCartKey(cartKey);
          if (normalized && Number.isInteger(parsedQty) && parsedQty > 0) {
            nextCart[normalized] = (nextCart[normalized] || 0) + parsedQty;
          }
        }
      }

      if (parsed && typeof parsed.selectedOptions === 'object' && parsed.selectedOptions !== null) {
        for (const [itemId, opt] of Object.entries(parsed.selectedOptions)) {
          const item = ITEM_BY_ID.get(itemId);
          if (item && item.options && item.options.includes(opt)) {
            state.selectedOptions[itemId] = opt;
          }
        }
      }

      if (VALID_ORDER_TYPES.includes(parsed.orderType)) {
        state.orderType = parsed.orderType;
      }
      if (VALID_PAYMENT_METHODS.includes(parsed.paymentMethod)) {
        state.paymentMethod = parsed.paymentMethod;
      }

      state.cart = nextCart;
      state.deliveryAddress =
        typeof parsed.deliveryAddress === 'string' ? parsed.deliveryAddress : '';
      state.customerName = typeof parsed.customerName === 'string' ? parsed.customerName : '';
      state.orderNotes = typeof parsed.orderNotes === 'string' ? parsed.orderNotes : '';

      if (deliveryAddressInput) deliveryAddressInput.value = state.deliveryAddress;
      if (customerNameInput) customerNameInput.value = state.customerName;
      if (orderNotesInput) orderNotesInput.value = state.orderNotes;
    } catch {
      // Ignore storage errors (e.g., private browsing restrictions)
    }
  }

  function savePersistedState() {
    try {
      const payload = {
        cart: state.cart,
        selectedOptions: state.selectedOptions,
        orderType: state.orderType,
        deliveryAddress: state.deliveryAddress,
        paymentMethod: state.paymentMethod,
        customerName: state.customerName,
        orderNotes: state.orderNotes
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }

  function formatRupiah(amount) {
    return 'Rp ' + amount.toLocaleString('id-ID');
  }

  function formatHour(hour) {
    return `${String(hour).padStart(2, '0')}.00`;
  }

  function updateStoreOpenStatus() {
    const now = new Date();
    const hour = now.getHours();
    const isOpen = hour >= OPEN_HOUR && hour < CLOSE_HOUR;
    const hoursRange = `${formatHour(OPEN_HOUR)} – ${formatHour(CLOSE_HOUR)} WIB`;

    if (heroOpenStatus) {
      heroOpenStatus.textContent = isOpen
        ? `Sedang Buka • ${hoursRange} • Mulai 1K`
        : `Buka Setiap Hari ${hoursRange} • Pesan untuk Nanti`;
    }
    if (heroStatusDot) {
      heroStatusDot.classList.toggle('is-closed', !isOpen);
    }

    if (storeStatusBanner) {
      storeStatusBanner.classList.toggle('is-closed', !isOpen);
    }
    if (storeStatusTitle) {
      storeStatusTitle.textContent = isOpen ? 'Sedang Buka Sekarang' : 'Sedang Tutup Sementara';
    }
    if (storeStatusSub) {
      storeStatusSub.textContent = isOpen
        ? `Melayani pesanan sampai pukul ${formatHour(CLOSE_HOUR)} WIB`
        : `Buka kembali pukul ${formatHour(OPEN_HOUR)} WIB (Bisa chat/pesan dulu)`;
    }
  }

  function buildWaUrl(message) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function getCartSummary() {
    let totalItems = 0;
    let totalPrice = 0;
    const entries = [];

    for (const [cartKey, qty] of Object.entries(state.cart)) {
      if (!qty || qty <= 0) continue;
      const { itemId, option } = parseCartKey(cartKey);
      const item = ITEM_BY_ID.get(itemId);
      if (!item) continue;

      const displayName = option ? `${item.name} (${option})` : item.name;
      totalItems += qty;
      totalPrice += qty * item.price;
      entries.push({
        ...item,
        cartKey,
        displayName,
        qty,
        subtotal: qty * item.price
      });
    }

    return { totalItems, totalPrice, entries };
  }

  function buildOrderMessage(isQrisPaid = false) {
    const { totalPrice, entries } = getCartSummary();
    if (entries.length === 0) {
      return 'Halo Kedai Gen Z, saya mau pesan dong!';
    }

    const lines = ['Halo Kedai Gen Z! Saya mau pesan menu berikut:', ''];
    entries.forEach((entry, idx) => {
      lines.push(
        `${idx + 1}. ${entry.displayName} x${entry.qty} = ${formatRupiah(entry.subtotal)}`
      );
    });
    lines.push('');
    lines.push(`*Total: ${formatRupiah(totalPrice)}*`);
    lines.push(`Pengambilan: ${state.orderType}`);
    if (state.orderType === 'Antar (Delivery)' && state.deliveryAddress.trim()) {
      lines.push(`Alamat Antar: ${state.deliveryAddress.trim()}`);
    }
    lines.push(`Pembayaran: ${state.paymentMethod}`);
    if (isQrisPaid) {
      lines.push('Status Bayar: Sudah transfer QRIS (bukti transfer terlampir)');
    }
    if (state.customerName.trim()) lines.push(`Nama: ${state.customerName.trim()}`);
    if (state.orderNotes.trim()) lines.push(`Catatan: ${state.orderNotes.trim()}`);
    lines.push('');
    lines.push('Terima kasih!');

    return lines.join('\n');
  }

  // Standar ISO/IEC 13239 CRC-16/CCITT-FALSE untuk checksum QRIS EMVCo
  function computeCrc16Ccitt(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i += 1) {
      crc ^= str.charCodeAt(i) << 8;
      for (let bit = 0; bit < 8; bit += 1) {
        if ((crc & 0x8000) !== 0) {
          crc = ((crc << 1) ^ 0x1021) & 0xffff;
        } else {
          crc = (crc << 1) & 0xffff;
        }
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  // Konversi QRIS statis -> QRIS dinamis dengan nominal otomatis (Tag 54)
  function buildDynamicQris(staticPayload, amount) {
    let payload = staticPayload.trim();
    const crcIndex = payload.lastIndexOf('6304');
    if (crcIndex !== -1) {
      payload = payload.slice(0, crcIndex);
    }

    // Ubah indikator statis (010211) menjadi dinamis (010212)
    payload = payload.replace('010211', '010212');

    const cleanAmount = String(Math.max(0, Math.round(amount)));
    const amountTag = `54${String(cleanAmount.length).padStart(2, '0')}${cleanAmount}`;

    const countryMarker = '5802ID';
    const countryIdx = payload.indexOf(countryMarker);
    if (countryIdx !== -1 && cleanAmount !== '0') {
      payload = payload.slice(0, countryIdx) + amountTag + payload.slice(countryIdx);
    }

    const withCrcPrefix = `${payload}6304`;
    return withCrcPrefix + computeCrc16Ccitt(withCrcPrefix);
  }

  function renderQrisCardCanvas(payload, amount) {
    if (!qrisCanvas) return;
    const ctx = qrisCanvas.getContext('2d');
    if (!ctx) return;

    const width = 640;
    const height = 780;
    qrisCanvas.width = width;
    qrisCanvas.height = height;

    // White card background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Top Kedai Gen Z red header
    const grad = ctx.createLinearGradient(0, 0, width, 128);
    grad.addColorStop(0, '#EF1C29');
    grad.addColorStop(1, '#B20E19');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, 132);

    // Yellow accent bar
    ctx.fillStyle = '#FFE01B';
    ctx.fillRect(0, 132, width, 8);

    // Header text
    ctx.fillStyle = '#FFE01B';
    ctx.font = 'bold 38px "Fredoka", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(QRIS_MERCHANT_NAME, width / 2, 62);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('QRIS PEMBAYARAN OTOMATIS', width / 2, 104);

    // Generate crisp QR matrix via qrcode-generator
    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(payload);
      qr.make();

      const count = qr.getModuleCount();
      const quietModules = 3;
      const totalModules = count + quietModules * 2;
      const qrBoxSize = 468;
      const cellSize = Math.floor(qrBoxSize / totalModules);
      const actualSize = cellSize * totalModules;
      const startX = Math.floor((width - actualSize) / 2);
      const startY = 166;

      // Subtle border around QR
      ctx.strokeStyle = '#F0E2E3';
      ctx.lineWidth = 3;
      ctx.strokeRect(startX - 8, startY - 8, actualSize + 16, actualSize + 16);

      ctx.fillStyle = '#181112';
      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(
              startX + (c + quietModules) * cellSize,
              startY + (r + quietModules) * cellSize,
              cellSize,
              cellSize
            );
          }
        }
      }
    }

    // Amount & footer info
    ctx.fillStyle = '#181112';
    ctx.font = 'bold 34px "Fredoka", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Total: ${formatRupiah(amount)}`, width / 2, 694);

    ctx.fillStyle = QRIS_IS_DEMO ? '#B20E19' : '#756466';
    ctx.font = '600 18px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(
      QRIS_IS_DEMO
        ? 'CONTOH DEMO QRIS • Ganti QRIS asli di script.js'
        : 'DANA • GoPay • OVO • ShopeePay • M-Banking',
      width / 2,
      738
    );
  }

  function updateQrisTimerText() {
    if (!qrisTimerEl) return;
    const mins = String(Math.floor(qrisSecondsLeft / 60)).padStart(2, '0');
    const secs = String(qrisSecondsLeft % 60).padStart(2, '0');
    qrisTimerEl.textContent = `⏱ ${mins}:${secs}`;
  }

  function openQrisModal() {
    if (!qrisModal || !qrisBackdrop) return;
    const { totalPrice, entries } = getCartSummary();
    if (entries.length === 0) return;

    const dynamicPayload = buildDynamicQris(QRIS_STATIC_PAYLOAD, totalPrice);
    renderQrisCardCanvas(dynamicPayload, totalPrice);

    if (qrisTotalAmount) qrisTotalAmount.textContent = formatRupiah(totalPrice);
    if (qrisDemoPill) qrisDemoPill.hidden = !QRIS_IS_DEMO;

    qrisSecondsLeft = 15 * 60;
    updateQrisTimerText();
    clearInterval(qrisCountdownTimer);
    qrisCountdownTimer = setInterval(() => {
      if (qrisSecondsLeft > 0) {
        qrisSecondsLeft -= 1;
        updateQrisTimerText();
      } else {
        clearInterval(qrisCountdownTimer);
      }
    }, 1000);

    qrisBackdrop.classList.add('is-open');
    qrisModal.classList.add('is-open');
    qrisBackdrop.setAttribute('aria-hidden', 'false');
    qrisModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeQrisModal() {
    if (!qrisModal || !qrisBackdrop) return;
    clearInterval(qrisCountdownTimer);
    qrisBackdrop.classList.remove('is-open');
    qrisModal.classList.remove('is-open');
    qrisBackdrop.setAttribute('aria-hidden', 'true');
    qrisModal.setAttribute('aria-hidden', 'true');
    if (!cartDrawer || !cartDrawer.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  }

  function syncWaFloatHref() {
    if (!waFloat) return;
    waFloat.setAttribute('href', buildWaUrl(buildOrderMessage()));
  }

  function syncCartOptionsUI() {
    const isDelivery = state.orderType === 'Antar (Delivery)';
    orderTypeBtns.forEach((btn) => {
      const active = btn.dataset.orderType === state.orderType;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (deliveryAddressGroup) {
      deliveryAddressGroup.hidden = !isDelivery;
    }

    const isQris = state.paymentMethod === 'QRIS';
    paymentMethodBtns.forEach((btn) => {
      const active = btn.dataset.paymentMethod === state.paymentMethod;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (qrisCartHint) {
      qrisCartHint.hidden = !isQris;
    }
    if (checkoutBtnLabel) {
      checkoutBtnLabel.textContent = isQris
        ? 'Bayar dengan QRIS →'
        : 'Kirim Pesanan Sekarang';
    }

    syncWaFloatHref();
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    toastEl.setAttribute('aria-hidden', 'false');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2200);
  }

  function triggerCartBadgeBump() {
    if (!navCartCount) return;
    navCartCount.classList.remove('is-bumping');
    void navCartCount.offsetWidth;
    navCartCount.classList.add('is-bumping');
    clearTimeout(badgeBumpTimer);
    badgeBumpTimer = setTimeout(() => {
      navCartCount.classList.remove('is-bumping');
    }, 400);
  }

  function addCartKey(cartKey, amount = 1) {
    const normalized = normalizeCartKey(cartKey);
    if (!normalized) return;
    state.cart[normalized] = (state.cart[normalized] || 0) + amount;
    if (state.cart[normalized] <= 0) {
      delete state.cart[normalized];
    }
    savePersistedState();
    renderMenu();
    renderCartUI();
  }

  function renderMenu(animateCards = false) {
    if (!menuGrid) return;

    const filtered =
      state.filter === 'all'
        ? MENU_ITEMS
        : MENU_ITEMS.filter((item) => item.category === state.filter);

    menuGrid.innerHTML = filtered
      .map((item, index) => {
        const selectedOption = item.options
          ? state.selectedOptions[item.id] || item.options[0]
          : '';
        const cartKey = makeCartKey(item.id, selectedOption);
        const qty = state.cart[cartKey] || 0;
        const animClass = animateCards ? ' menu-card-animate' : '';
        const animStyle = animateCards ? ` style="--card-delay: ${index * 55}ms"` : '';

        const variantHtml = item.options
          ? `
            <div class="menu-variant-box">
              <label class="menu-variant-label" for="variant-${item.id}">${item.optionLabel || 'Pilih Varian:'}</label>
              <select class="menu-variant-select" id="variant-${item.id}" data-variant-for="${item.id}">
                ${item.options
                  .map(
                    (opt) =>
                      `<option value="${opt}" ${opt === selectedOption ? 'selected' : ''}>${opt}</option>`
                  )
                  .join('')}
              </select>
            </div>
          `
          : '';

        const primaryActionHtml =
          qty > 0
            ? `
              <div class="qty-stepper" aria-label="Atur jumlah ${item.name}">
                <button type="button" class="qty-btn" data-action="dec" data-key="${cartKey}" aria-label="Kurangi ${item.name}">−</button>
                <span class="qty-value">${qty}</span>
                <button type="button" class="qty-btn" data-action="inc" data-key="${cartKey}" aria-label="Tambah ${item.name}">+</button>
              </div>
            `
            : `
              <button type="button" class="btn-add-cart" data-action="add" data-key="${cartKey}">
                + Tambah Pesanan
              </button>
            `;

        return `
          <article class="menu-card${animClass}"${animStyle}>
            <div class="menu-thumb">
              <img src="${item.image}" alt="${item.name} Kedai Gen Z" loading="lazy" />
              <span class="menu-badge">${item.badge}</span>
              <span class="menu-price-pill">${item.shortPrice}</span>
            </div>
            <div class="menu-body">
              <span class="menu-category-tag">${item.categoryLabel}</span>
              <h3 class="menu-name">${item.name}</h3>
              <p class="menu-desc">${item.description}</p>
              ${variantHtml}
              <div class="menu-price-row">
                <span class="menu-price-full">${formatRupiah(item.price)}</span>
                <span class="menu-unit">${item.unit}</span>
              </div>
              <div class="menu-actions">
                ${primaryActionHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function hideStickyCartBar() {
    clearTimeout(stickyCartHideTimer);
    stickyCartHideTimer = null;
    if (stickyCartBar) {
      stickyCartBar.classList.remove('is-visible');
      stickyCartBar.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('has-cart-bar');
  }

  function scheduleStickyCartAutoHide() {
    clearTimeout(stickyCartHideTimer);
    stickyCartHideTimer = setTimeout(() => {
      hideStickyCartBar();
    }, 5000);
  }

  function showStickyCartBar() {
    if (!stickyCartBar) return;
    if (cartDrawer && cartDrawer.classList.contains('is-open')) {
      hideStickyCartBar();
      return;
    }
    stickyCartBar.classList.add('is-visible');
    stickyCartBar.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-cart-bar');
    scheduleStickyCartAutoHide();
  }

  function renderCartUI() {
    const { totalItems, totalPrice, entries } = getCartSummary();

    if (navCartCount) navCartCount.textContent = String(totalItems);
    if (totalItems > previousTotalItems) {
      triggerCartBadgeBump();
    }
    previousTotalItems = totalItems;

    if (stickyCartCount) stickyCartCount.textContent = `${totalItems} item dipilih`;
    if (stickyCartTotal) stickyCartTotal.textContent = formatRupiah(totalPrice);
    if (drawerCartTotal) drawerCartTotal.textContent = formatRupiah(totalPrice);

    const hasItems = totalItems > 0;
    if (hasItems) {
      showStickyCartBar();
    } else {
      hideStickyCartBar();
    }
    syncCartOptionsUI();

    if (!cartBody || !cartFooter) return;

    if (!hasItems) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <p><strong>Keranjang masih kosong</strong></p>
          <p>Yuk pilih Wonton Chili Oil, Sempol, atau minuman segar favoritmu!</p>
        </div>
      `;
      cartFooter.hidden = true;
      return;
    }

    cartFooter.hidden = false;
    cartBody.innerHTML = entries
      .map(
        (entry) => `
          <div class="cart-item">
            <img src="${entry.image}" alt="${entry.displayName}" class="cart-item-img" />
            <div class="cart-item-info">
              <p class="cart-item-name">${entry.displayName}</p>
              <span class="cart-item-price">${formatRupiah(entry.subtotal)}</span>
            </div>
            <div class="cart-item-controls">
              <button type="button" class="cart-qty-btn" data-cart-action="dec" data-key="${entry.cartKey}" aria-label="Kurangi ${entry.displayName}">−</button>
              <span class="cart-item-qty">${entry.qty}</span>
              <button type="button" class="cart-qty-btn" data-cart-action="inc" data-key="${entry.cartKey}" aria-label="Tambah ${entry.displayName}">+</button>
            </div>
          </div>
        `
      )
      .join('');
  }

  function openCart() {
    if (!cartDrawer || !cartBackdrop) return;
    hideStickyCartBar();
    cartBackdrop.classList.add('is-open');
    cartDrawer.classList.add('is-open');
    cartBackdrop.setAttribute('aria-hidden', 'false');
    cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    if (!cartDrawer || !cartBackdrop) return;
    cartBackdrop.classList.remove('is-open');
    cartDrawer.classList.remove('is-open');
    cartBackdrop.setAttribute('aria-hidden', 'true');
    cartDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Event Listeners
  if (menuGrid) {
    menuGrid.addEventListener('change', (e) => {
      const select = e.target.closest('select[data-variant-for]');
      if (!select) return;
      const itemId = select.dataset.variantFor;
      state.selectedOptions[itemId] = select.value;
      savePersistedState();
      renderMenu();
    });

    menuGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const { action, key } = btn.dataset;
      if (!key || !normalizeCartKey(key)) return;

      const { itemId, option } = parseCartKey(key);
      const item = ITEM_BY_ID.get(itemId);
      if (!item) return;

      const displayName = option ? `${item.name} (${option})` : item.name;

      if (action === 'add' || action === 'inc') {
        addCartKey(key, 1);
        if (action === 'add') showToast(`${displayName} masuk ke pesanan!`);
      } else if (action === 'dec') {
        addCartKey(key, -1);
      }
    });
  }

  if (cartBody) {
    cartBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cart-action]');
      if (!btn) return;
      const { cartAction, key } = btn.dataset;
      if (!key) return;
      addCartKey(key, cartAction === 'inc' ? 1 : -1);
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.filter = tab.dataset.filter || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderMenu(true);
    });
  });

  document.querySelectorAll('button[data-combo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const comboKey = btn.dataset.combo;
      const items = COMBOS[comboKey];
      if (!items) return;
      items.forEach(({ key, qty }) => {
        const normalized = normalizeCartKey(key);
        if (normalized) {
          state.cart[normalized] = (state.cart[normalized] || 0) + qty;
        }
      });
      savePersistedState();
      renderMenu();
      renderCartUI();
      showToast('Paket Combo ditambahkan ke pesanan!');
      openCart();
    });
  });

  orderTypeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextType = btn.dataset.orderType;
      if (!VALID_ORDER_TYPES.includes(nextType)) return;
      state.orderType = nextType;
      savePersistedState();
      syncCartOptionsUI();
      if (nextType === 'Antar (Delivery)' && deliveryAddressInput) {
        deliveryAddressInput.focus();
      }
    });
  });

  paymentMethodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMethod = btn.dataset.paymentMethod;
      if (!VALID_PAYMENT_METHODS.includes(nextMethod)) return;
      state.paymentMethod = nextMethod;
      savePersistedState();
      syncCartOptionsUI();
    });
  });

  if (deliveryAddressInput) {
    deliveryAddressInput.addEventListener('input', () => {
      state.deliveryAddress = deliveryAddressInput.value;
      savePersistedState();
      syncWaFloatHref();
    });
  }

  if (customerNameInput) {
    customerNameInput.addEventListener('input', () => {
      state.customerName = customerNameInput.value;
      savePersistedState();
      syncWaFloatHref();
    });
  }

  if (orderNotesInput) {
    orderNotesInput.addEventListener('input', () => {
      state.orderNotes = orderNotesInput.value;
      savePersistedState();
      syncWaFloatHref();
    });
  }

  if (openCartNavBtn) openCartNavBtn.addEventListener('click', openCart);
  if (openCartBarBtn) openCartBarBtn.addEventListener('click', openCart);
  if (stickyCartBar) {
    stickyCartBar.addEventListener('mouseenter', () => {
      clearTimeout(stickyCartHideTimer);
    });
    stickyCartBar.addEventListener('mouseleave', () => {
      if (stickyCartBar.classList.contains('is-visible')) {
        scheduleStickyCartAutoHide();
      }
    });
  }
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (qrisModal && qrisModal.classList.contains('is-open')) {
        closeQrisModal();
      } else if (cartDrawer && cartDrawer.classList.contains('is-open')) {
        closeCart();
      }
    }
  });

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      state.cart = {};
      savePersistedState();
      renderMenu();
      renderCartUI();
      showToast('Keranjang pesanan dikosongkan');
    });
  }

  if (checkoutWaBtn) {
    checkoutWaBtn.addEventListener('click', () => {
      const { entries } = getCartSummary();
      if (entries.length === 0) return;

      if (state.orderType === 'Antar (Delivery)' && !state.deliveryAddress.trim()) {
        showToast('Mohon isi alamat pengiriman dulu ya!');
        if (deliveryAddressInput) deliveryAddressInput.focus();
        return;
      }

      if (state.paymentMethod === 'QRIS') {
        openQrisModal();
        return;
      }

      window.open(buildWaUrl(buildOrderMessage(false)), '_blank', 'noopener,noreferrer');
    });
  }

  if (closeQrisBtn) closeQrisBtn.addEventListener('click', closeQrisModal);
  if (qrisBackdrop) qrisBackdrop.addEventListener('click', closeQrisModal);

  if (copyQrisAmountBtn) {
    copyQrisAmountBtn.addEventListener('click', async () => {
      const { totalPrice } = getCartSummary();
      const textToCopy = String(totalPrice);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          const temp = document.createElement('input');
          temp.value = textToCopy;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        showToast(`Nominal ${formatRupiah(totalPrice)} disalin!`);
      } catch {
        showToast(`Nominal bayar: ${formatRupiah(totalPrice)}`);
      }
    });
  }

  if (downloadQrisBtn) {
    downloadQrisBtn.addEventListener('click', () => {
      if (!qrisCanvas) return;
      const { totalPrice } = getCartSummary();
      const link = document.createElement('a');
      link.download = `QRIS-Kedai-Gen-Z-Rp${totalPrice}.png`;
      link.href = qrisCanvas.toDataURL('image/png');
      link.click();
      showToast('Gambar QRIS berhasil didownload!');
    });
  }

  if (confirmQrisPaidBtn) {
    confirmQrisPaidBtn.addEventListener('click', () => {
      const { entries } = getCartSummary();
      if (entries.length === 0) return;
      closeQrisModal();
      window.open(buildWaUrl(buildOrderMessage(true)), '_blank', 'noopener,noreferrer');
    });
  }

  // Sync cart across browser tabs if changed in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      loadPersistedState();
      renderMenu();
      renderCartUI();
    }
  });

  // Mobile Menu Toggle (with smooth slide & hamburger-to-X animation)
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const willOpen = !mobileNav.classList.contains('is-open');
      mobileNav.classList.toggle('is-open', willOpen);
      mobileNav.setAttribute('aria-hidden', String(!willOpen));
      menuToggle.setAttribute('aria-expanded', String(willOpen));
      if (willOpen && navbar) {
        navbar.classList.remove('navbar-hidden');
      }
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        mobileNav.setAttribute('aria-hidden', 'true');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active Navbar Indicator (Scrollspy) & Auto-Hide Navbar on Scroll Down
  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSectionFromScroll() {
    if (trackedSections.length === 0) return;

    const scrollPosition = window.scrollY + 140;
    const isNearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

    if (isNearBottom) {
      setActiveNav(trackedSections[trackedSections.length - 1].id);
      return;
    }

    let currentId = trackedSections[0].id;
    for (const section of trackedSections) {
      if (section.offsetTop <= scrollPosition) {
        currentId = section.id;
      }
    }
    setActiveNav(currentId);
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        setActiveNav(href.slice(1));
      }
    });
  });

  let lastScrollY = window.scrollY;
  let scrollTicking = false;

  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;

      window.requestAnimationFrame(() => {
        const currentScrollY = Math.max(window.scrollY, 0);
        const delta = currentScrollY - lastScrollY;
        const isMobileNavOpen = mobileNav && mobileNav.classList.contains('is-open');

        if (navbar) {
          if (currentScrollY <= 72 || isMobileNavOpen) {
            navbar.classList.remove('navbar-hidden');
          } else if (delta > 6 && currentScrollY > 90) {
            navbar.classList.add('navbar-hidden');
          } else if (delta < -6) {
            navbar.classList.remove('navbar-hidden');
          }
        }

        updateActiveSectionFromScroll();
        lastScrollY = currentScrollY;
        scrollTicking = false;
      });
    },
    { passive: true }
  );

  // Smooth Scroll-Reveal Observer
  function initScrollReveal() {
    const revealTargets = document.querySelectorAll(
      '.section-header, .combo-card, .feature-card, .step-card, .review-card, .booth-card, .location-info-card, .map-embed-card, .cta-inner, .footer-col, .footer-brand'
    );

    revealTargets.forEach((el) => {
      el.classList.add('reveal');
      const parent = el.parentElement;
      if (
        parent &&
        (parent.classList.contains('combo-grid') ||
          parent.classList.contains('features-grid') ||
          parent.classList.contains('steps-grid') ||
          parent.classList.contains('reviews-grid') ||
          parent.classList.contains('location-grid') ||
          parent.classList.contains('footer-grid'))
      ) {
        const siblings = Array.from(parent.children);
        const idx = siblings.indexOf(el);
        el.style.setProperty('--reveal-delay', `${idx * 85}ms`);
      }
    });

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach((el) => observer.observe(el));
  }

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // Load saved cart & inputs before initial render
  loadPersistedState();
  previousTotalItems = getCartSummary().totalItems;
  updateStoreOpenStatus();
  setInterval(updateStoreOpenStatus, 60000);
  renderMenu(true);
  renderCartUI();
  updateActiveSectionFromScroll();
  initScrollReveal();
})();
