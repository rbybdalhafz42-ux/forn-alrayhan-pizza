

(() => {
  'use strict';

  /* ==================== ثوابت الحساب والتخزين ==================== */
  const STORAGE_KEYS = {
    CART: 'forn_al_rayhan_cart_v1'
  };

  const TAX_RATE = 0.15; // ضريبة القيمة المضافة 15%
  const DELIVERY_FEE = 15;
  const FREE_DELIVERY_THRESHOLD = 120;

  /* صورة احتياطية مدمجة (SVG) لضمان عدم ظهور أي صورة مكسورة */
  const FALLBACK_IMAGE_URI =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
        <rect width="400" height="260" fill="#F6F1E7"/>
        <circle cx="200" cy="130" r="78" fill="#E6DDD0"/>
        <circle cx="200" cy="130" r="64" fill="#D92B2B"/>
        <circle cx="200" cy="130" r="54" fill="#FFFDF9"/>
        <circle cx="182" cy="112" r="10" fill="#D92B2B"/>
        <circle cx="220" cy="124" r="11" fill="#D92B2B"/>
        <circle cx="195" cy="148" r="9" fill="#2E7D32"/>
      </svg>`
    );

  /* ==================== بيانات تخصيص البيتزا ==================== */
  const PIZZA_SIZES = [
    { id: 'small', label: 'صغير (25 سم)', delta: 0 },
    { id: 'medium', label: 'وسط (32 سم)', delta: 12 },
    { id: 'large', label: 'كبير (38 سم)', delta: 24 }
  ];

  const PIZZA_CRUSTS = [
    { id: 'thin', label: 'رفيعة كلاسيكية', delta: 0 },
    { id: 'thick', label: 'سميكة مخمّرة', delta: 4 },
    { id: 'stuffed', label: 'أطراف محشية بالجبن', delta: 10 }
  ];

  const PIZZA_TOPPINGS = [
    { id: 'extra-mozzarella', label: 'موزاريلا طازجة إضافية', price: 7 },
    { id: 'fresh-basil', label: 'أوراق ريحان وزيت زيتون', price: 4 },
    { id: 'roasted-mushroom', label: 'فطر طازج مشوي', price: 6 },
    { id: 'kalamata-olives', label: 'زيتون كالاماتا', price: 5 },
    { id: 'smoked-pepperoni', label: 'بيبيروني بقري مدخّن', price: 9 },
    { id: 'jalapeno', label: 'فلفل هالبينو حار', price: 4 },
    { id: 'truffle-sauce', label: 'صوص الترافل الأبيض', price: 10 }
  ];

  /* ==================== بيانات المنيو الواقعية ==================== */
  const CATEGORY_LABELS = {
    classic: 'بيتزا كلاسيكية',
    specialty: 'بيتزا مميزة',
    sides: 'مقبلات ومشروبات',
    desserts: 'حلويات'
  };

  const MENU_ITEMS = [
    {
      id: 'margherita',
      name: 'مارجريتا نابولي الكلاسيكية',
      category: 'classic',
      isPizza: true,
      price: 42,
      image: 'assets/pizza-classic.jpg',
      badge: 'الأكثر طلباً',
      badgeStyle: 'is-basil',
      tag: 'نباتي',
      description: 'صلصة طماطم سان مارزانو المهروسة، جبن موزاريلا طازج، أوراق ريحان، وزيت زيتون بكر.'
    },
    {
      id: 'pepperoni',
      name: 'بيبيروني الفرن الذهبي',
      category: 'classic',
      isPizza: true,
      price: 49,
      image: 'assets/pizza-pepperoni.jpg',
      badge: 'مقرمشة',
      badgeStyle: '',
      tag: 'لحم بقري',
      description: 'شرائح بيبيروني بقري محمصة الحواف، موزاريلا ذائبة، صلصة طماطم متبّلة بالأوريغانو.'
    },
    {
      id: 'four-cheese',
      name: 'كواترو فورماجي (أربعة أجبان)',
      category: 'classic',
      isPizza: true,
      price: 52,
      image: 'assets/pizza-classic.jpg',
      badge: '',
      badgeStyle: '',
      tag: 'نباتي',
      description: 'توليفة غنية من الموزاريلا، البارميزان المعتّق، الجورجونزولا، وجبن الشيدر الأبيض مع رشة عسل.'
    },
    {
      id: 'truffle-mushroom',
      name: 'ترافل الفطر البري',
      category: 'specialty',
      isPizza: true,
      price: 58,
      image: 'assets/hero-pizza.jpg',
      badge: 'توقيع الشيف',
      badgeStyle: 'is-basil',
      tag: 'نباتي',
      description: 'كريمة الترافل الأسود الفاخرة، فطر بري مشوي في الفرن، بارميزان، وأوراق جرجير طازجة.'
    },
    {
      id: 'pesto-chicken',
      name: 'دجاج البيستو والريحان',
      category: 'specialty',
      isPizza: true,
      price: 54,
      image: 'assets/pizza-classic.jpg',
      badge: 'طازجة',
      badgeStyle: '',
      tag: 'دجاج مشوي',
      description: 'صدور دجاج مشوية بالأعشاب، صلصة بيستو الريحان المنزلية، طماطم كرزية، وموزاريلا.'
    },
    {
      id: 'sujuk-artisan',
      name: 'سجق الفرن الحجري والزيتون',
      category: 'specialty',
      isPizza: true,
      price: 55,
      image: 'assets/pizza-pepperoni.jpg',
      badge: 'نكهة شرقية',
      badgeStyle: '',
      tag: 'حار خفيف',
      description: 'سجق بقري متبل على الطريقة الشامية، فلفل رومي مشوي، زيتون كالاماتا، وموزاريلا.'
    },
    {
      id: 'garlic-knots',
      name: 'عقد الخبز بالثوم والريحان',
      category: 'sides',
      isPizza: false,
      price: 18,
      image: 'assets/garlic-knots.jpg',
      badge: 'مخبوزة طازجة',
      badgeStyle: 'is-basil',
      tag: '6 قطع',
      description: 'عقد عجين مخمرة مدهونة بزبدة الثوم والأعشاب وتُقدم ساخنة مع صوص المارينارا.'
    },
    {
      id: 'oven-wings',
      name: 'أجنحة دجاج مشوية بالفرن',
      category: 'sides',
      isPizza: false,
      price: 26,
      image: 'assets/combo-family.jpg',
      badge: '',
      badgeStyle: '',
      tag: '6 قطع',
      description: 'أجنحة دجاج متبلة بالأعشاب والليمون ومخبوزة بالحجر دون قلي، مع صوص الرانش.'
    },
    {
      id: 'arugula-salad',
      name: 'سلطة الجرجير والرمان',
      category: 'sides',
      isPizza: false,
      price: 24,
      image: 'assets/pizza-classic.jpg',
      badge: 'خفيفة',
      badgeStyle: '',
      tag: 'طازج',
      description: 'جرجير بري، حبوب الرمان، شرائح جبن بارميزان، جوز محمص، وتتبيلة البلسميك.'
    },
    {
      id: 'sparkling-lemon-mint',
      name: 'ليموناضة الريحان والنعناع الفوّارة',
      category: 'sides',
      isPizza: false,
      price: 12,
      image: 'assets/sparkling-drink.jpg',
      badge: 'منعش',
      badgeStyle: '',
      tag: '330 مل',
      description: 'عصير ليمون طبيعي مع أوراق النعناع والريحان ومياه فوارة باردة.'
    },
    {
      id: 'tiramisu',
      name: 'تيراميسو فرن الريحان الكلاسيكي',
      category: 'desserts',
      isPizza: false,
      price: 25,
      image: 'assets/tiramisu.jpg',
      badge: 'محضر يومياً',
      badgeStyle: 'is-basil',
      tag: 'حلى إيطالي',
      description: 'طبقات بسكويت السافوياردي المشرب بالإسبريسو وكريمة الماسكربوني مع بودرة الكاكاو.'
    },
    {
      id: 'nutella-calzone',
      name: 'كالزوني الشوكولاتة والبندق الساخن',
      category: 'desserts',
      isPizza: false,
      price: 29,
      image: 'assets/hero-pizza.jpg',
      badge: 'يُخبز عند الطلب',
      badgeStyle: '',
      tag: 'يكفي شخصين',
      description: 'عجينة مقرمشة محشوة بكريمة البندق والشوكولاتة الذائبة ورشة سكر ناعم.'
    }
  ];

  /* ==================== بيانات العروض والـ Combos ==================== */
  const COMBO_ITEMS = [
    {
      id: 'combo-duo',
      title: 'ثنائي الفرن الدافئ',
      image: 'assets/combo-family.jpg',
      savings: 22,
      oldPrice: 126,
      price: 104,
      items: [
        '2 بيتزا حجم وسط (مارجريتا + بيبيروني)',
        'عقد الخبز بالثوم وصوص المارينارا',
        '2 مشروب ليموناضة الريحان الفوارة'
      ]
    },
    {
      id: 'combo-family',
      title: 'عرض العائلة الكبير',
      image: 'assets/hero-pizza.jpg',
      savings: 38,
      oldPrice: 207,
      price: 169,
      items: [
        '2 بيتزا حجم كبير (اختيار الشيف: مارجريتا + دجاج بيستو)',
        '1 بيتزا حجم وسط (بيبيروني الفرن الذهبي)',
        'عقد الخبز بالثوم + سلطة الجرجير والرمان',
        '4 مشروبات غازية أو ليموناضة فوارة'
      ]
    },
    {
      id: 'combo-friends',
      title: 'بوكس سهرة الأصدقاء',
      image: 'assets/combo-family.jpg',
      savings: 30,
      oldPrice: 168,
      price: 138,
      items: [
        '2 بيتزا حجم كبير (ترافل الفطر + سجق الفرن الحجري)',
        'أجنحة دجاج مشوية بالفرن + عقد الخبز بالثوم',
        'حلوى تيراميسو كلاسيكية للمشاركة'
      ]
    }
  ];

  /* ==================== بيانات الفروع ==================== */
  const BRANCHES = [
    {
      name: 'فرع العليا — الرياض',
      status: 'مفتوح الآن',
      address: 'طريق الأمير محمد بن عبدالعزيز (التحلية)، حي العليا، الرياض',
      hours: 'يومياً: 12:00 ظهراً – 1:30 صباحاً',
      services: 'صالة عائلية • استلام من الفرع • توصيل سريع',
      phone: '0114628810'
    },
    {
      name: 'فرع الحمراء — جدة',
      status: 'مفتوح الآن',
      address: 'شارع الأندلس، مقابل ممشى الحمراء، جدة',
      hours: 'يومياً: 12:30 ظهراً – 2:00 صباحاً',
      services: 'جلسات خارجية • استلام من الفرع • توصيل سريع',
      phone: '0126654490'
    },
    {
      name: 'فرع الكورنيش — الخبر',
      status: 'مفتوح الآن',
      address: 'طريق الأمير تركي، الواجهة البحرية، الخبر',
      hours: 'يومياً: 12:00 ظهراً – 1:00 صباحاً',
      services: 'صالة عائلية • استلام من السيارة • توصيل سريع',
      phone: '0138942215'
    }
  ];

  /* ==================== حالة التطبيق (State) ==================== */
  let state = {
    activeCategory: 'all',
    cart: loadCartFromStorage(),
    customizingPizza: null,
    customizeForm: {
      sizeId: 'small',
      crustId: 'thin',
      toppingIds: [],
      qty: 1,
      notes: ''
    },
    lastFocusedElement: null
  };

  /* ==================== عناصر DOM ==================== */
  const els = {
    menuGrid: document.getElementById('menu-grid'),
    menuCountLabel: document.getElementById('menu-count-label'),
    filterButtons: document.querySelectorAll('.filter-btn'),
    combosGrid: document.getElementById('combos-grid'),
    branchesGrid: document.getElementById('branches-grid'),

    // Header & Mobile Nav
    mobileNavToggle: document.getElementById('mobile-nav-toggle'),
    mobileNav: document.getElementById('mobile-nav'),
    headerCartCount: document.getElementById('header-cart-count'),
    headerCartTotal: document.getElementById('header-cart-total'),
    mobileCartBar: document.getElementById('mobile-cart-bar'),
    mobileCartCount: document.getElementById('mobile-cart-count'),
    mobileCartTotal: document.getElementById('mobile-cart-total'),

    // Cart Drawer
    openCartBtn: document.getElementById('open-cart-btn'),
    mobileOpenCartBtn: document.getElementById('mobile-open-cart-btn'),
    closeCartBtn: document.getElementById('close-cart-btn'),
    cartBackdrop: document.getElementById('cart-backdrop'),
    cartDrawer: document.getElementById('cart-drawer'),
    drawerItemCount: document.getElementById('drawer-item-count'),
    cartItemsContainer: document.getElementById('cart-items-container'),
    cartDrawerFooter: document.getElementById('cart-drawer-footer'),
    deliveryProgressText: document.getElementById('delivery-progress-text'),
    deliveryProgressFill: document.getElementById('delivery-progress-fill'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartTax: document.getElementById('cart-tax'),
    cartDelivery: document.getElementById('cart-delivery'),
    cartGrandTotal: document.getElementById('cart-grand-total'),
    proceedCheckoutBtn: document.getElementById('proceed-checkout-btn'),
    clearCartBtn: document.getElementById('clear-cart-btn'),

    // Pizza Customization Modal
    pizzaModalBackdrop: document.getElementById('pizza-modal-backdrop'),
    closePizzaModal: document.getElementById('close-pizza-modal'),
    customizePizzaImg: document.getElementById('customize-pizza-img'),
    customizePizzaCat: document.getElementById('customize-pizza-cat'),
    pizzaModalTitle: document.getElementById('pizza-modal-title'),
    customizePizzaDesc: document.getElementById('customize-pizza-desc'),
    sizeOptions: document.getElementById('size-options'),
    crustOptions: document.getElementById('crust-options'),
    toppingsOptions: document.getElementById('toppings-options'),
    pizzaNotesInput: document.getElementById('pizza-notes-input'),
    customizeQtyMinus: document.getElementById('customize-qty-minus'),
    customizeQtyPlus: document.getElementById('customize-qty-plus'),
    customizeQtyValue: document.getElementById('customize-qty-value'),
    customizeUnitPrice: document.getElementById('customize-unit-price'),
    customizeTotalPrice: document.getElementById('customize-total-price'),
    addCustomizedPizzaBtn: document.getElementById('add-customized-pizza-btn'),

    // Checkout Modal
    checkoutModalBackdrop: document.getElementById('checkout-modal-backdrop'),
    closeCheckoutModal: document.getElementById('close-checkout-modal'),
    checkoutModalTitle: document.getElementById('checkout-modal-title'),
    checkoutFormView: document.getElementById('checkout-form-view'),
    checkoutSuccessView: document.getElementById('checkout-success-view'),
    checkoutSummaryStrip: document.getElementById('checkout-summary-strip'),
    checkoutForm: document.getElementById('checkout-form'),
    cardDetailsBox: document.getElementById('card-details-box'),

    // Toast
    toastContainer: document.getElementById('toast-container')
  };

  /* ==================== دوال مساعدة (Formatting & Storage) ==================== */
  function formatCurrency(amount) {
    const fixed = Number(amount).toFixed(2);
    const clean = fixed.endsWith('.00') ? fixed.slice(0, -3) : fixed;
    return `${clean} ج.م`;
  }

  function formatItemCount(count) {
    if (count === 0) return '0 أصناف';
    if (count === 1) return 'صنف واحد';
    if (count === 2) return 'صنفان';
    if (count >= 3 && count <= 10) return `${count} أصناف`;
    return `${count} صنفاً`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CART);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.cart));
    } catch {
      // تجاهل أخطاء التخزين في الوضع الخاص
    }
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function attachImageFallbacks(root = document) {
    root.querySelectorAll('img').forEach((img) => {
      if (img.dataset.fallbackBound) return;
      img.dataset.fallbackBound = '1';
      img.addEventListener('error', () => {
        if (img.src !== FALLBACK_IMAGE_URI) {
          img.src = FALLBACK_IMAGE_URI;
        }
      });
    });
  }

  /* ==================== عرض المنيو والفلترة ==================== */
  function renderMenu() {
    const filtered =
      state.activeCategory === 'all'
        ? MENU_ITEMS
        : MENU_ITEMS.filter((item) => item.category === state.activeCategory);

    els.menuCountLabel.textContent = `عرض ${formatItemCount(filtered.length)}`;

    els.menuGrid.innerHTML = filtered
      .map((item) => {
        const badgeHtml = item.badge
          ? `<span class="menu-card-badge ${item.badgeStyle}">${escapeHtml(item.badge)}</span>`
          : '';
        const priceLabel = item.isPizza ? 'تبدأ من' : 'السعر';
        const buttonHtml = item.isPizza
          ? `<button type="button" class="btn btn-primary btn-sm" data-customize-id="${item.id}">خصّص واطلب</button>`
          : `<button type="button" class="btn btn-secondary btn-sm" data-add-item-id="${item.id}">أضف للسلة</button>`;

        return `
          <article class="menu-card">
            <div class="menu-card-media">
              <img src="${item.image}" alt="${escapeHtml(item.name)}" class="menu-card-img" loading="lazy" />
              ${badgeHtml}
            </div>
            <div class="menu-card-body">
              <div class="menu-card-title-row">
                <h3 class="menu-card-title">${escapeHtml(item.name)}</h3>
                <span class="menu-card-tag-inline">${escapeHtml(item.tag)}</span>
              </div>
              <p class="menu-card-desc">${escapeHtml(item.description)}</p>
              <div class="menu-card-footer">
                <div class="menu-price-block">
                  <span class="menu-price-label">${priceLabel}</span>
                  <span class="menu-price">${formatCurrency(item.price)}</span>
                </div>
                ${buttonHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    attachImageFallbacks(els.menuGrid);
  }

  /* ==================== عرض العروض والـ Combos ==================== */
  function renderCombos() {
    els.combosGrid.innerHTML = COMBO_ITEMS.map((combo) => {
      const itemsHtml = combo.items.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
      return `
        <article class="combo-card">
          <div class="combo-media">
            <img src="${combo.image}" alt="${escapeHtml(combo.title)}" class="combo-img" loading="lazy" />
            <span class="combo-save-badge">وفر ${formatCurrency(combo.savings)}</span>
          </div>
          <div class="combo-body">
            <h3 class="combo-title">${escapeHtml(combo.title)}</h3>
            <ul class="combo-items-list">${itemsHtml}</ul>
            <div class="combo-footer">
              <div class="combo-pricing">
                <span class="combo-price-old">${formatCurrency(combo.oldPrice)}</span>
                <span class="combo-price-now">${formatCurrency(combo.price)}</span>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-add-combo-id="${combo.id}">
                أضف العرض للسلة
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    attachImageFallbacks(els.combosGrid);
  }

  /* ==================== عرض الفروع ==================== */
  function renderBranches() {
    els.branchesGrid.innerHTML = BRANCHES.map(
      (branch) => `
        <article class="branch-card">
          <div class="branch-top">
            <h3 class="branch-name">${escapeHtml(branch.name)}</h3>
            <span class="branch-open-badge">${escapeHtml(branch.status)}</span>
          </div>
          <div class="branch-details">
            <div class="branch-detail-row">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M12 21s7-6.2 7-11.5A7 7 0 1 0 5 9.5C5 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <span>${escapeHtml(branch.address)}</span>
            </div>
            <div class="branch-detail-row">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" stroke-linecap="round" />
              </svg>
              <span>${escapeHtml(branch.hours)}</span>
            </div>
            <div class="branch-detail-row">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>${escapeHtml(branch.services)}</span>
            </div>
          </div>
          <div class="branch-actions">
            <a href="tel:${escapeHtml(branch.phone)}" class="btn btn-outline btn-sm">اتصال بالفرع</a>
            <button type="button" class="btn btn-secondary btn-sm" data-copy-address="${escapeHtml(branch.address)}">
              نسخ العنوان
            </button>
          </div>
        </article>
      `
    ).join('');
  }

  /* ==================== نافذة تخصيص البيتزا ==================== */
  function openCustomizeModal(pizzaId) {
    const pizza = MENU_ITEMS.find((item) => item.id === pizzaId && item.isPizza);
    if (!pizza) return;

    state.lastFocusedElement = document.activeElement;
    state.customizingPizza = pizza;
    state.customizeForm = {
      sizeId: 'small',
      crustId: 'thin',
      toppingIds: [],
      qty: 1,
      notes: ''
    };

    els.customizePizzaImg.src = pizza.image;
    els.customizePizzaImg.alt = pizza.name;
    els.customizePizzaCat.textContent = CATEGORY_LABELS[pizza.category] || 'بيتزا';
    els.pizzaModalTitle.textContent = pizza.name;
    els.customizePizzaDesc.textContent = pizza.description;
    els.pizzaNotesInput.value = '';

    renderCustomizeOptions();
    updateCustomizePricing();

    els.pizzaModalBackdrop.hidden = false;
    document.body.classList.add('modal-open');
    els.closePizzaModal.focus();
  }

  function closeCustomizeModal() {
    els.pizzaModalBackdrop.hidden = true;
    state.customizingPizza = null;
    syncBodyScrollLock();
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function renderCustomizeOptions() {
    els.sizeOptions.innerHTML = PIZZA_SIZES.map((size) => {
      const checked = size.id === state.customizeForm.sizeId ? 'checked' : '';
      const deltaText = size.delta === 0 ? 'السعر الأساسي' : `+ ${formatCurrency(size.delta)}`;
      return `
        <label class="choice-label">
          <input type="radio" name="pizzaSize" value="${size.id}" ${checked} />
          <span class="choice-box">
            <strong>${escapeHtml(size.label)}</strong>
            <span>${deltaText}</span>
          </span>
        </label>
      `;
    }).join('');

    els.crustOptions.innerHTML = PIZZA_CRUSTS.map((crust) => {
      const checked = crust.id === state.customizeForm.crustId ? 'checked' : '';
      const deltaText = crust.delta === 0 ? 'مجاناً' : `+ ${formatCurrency(crust.delta)}`;
      return `
        <label class="choice-label">
          <input type="radio" name="pizzaCrust" value="${crust.id}" ${checked} />
          <span class="choice-box">
            <strong>${escapeHtml(crust.label)}</strong>
            <span>${deltaText}</span>
          </span>
        </label>
      `;
    }).join('');

    els.toppingsOptions.innerHTML = PIZZA_TOPPINGS.map((topping) => {
      const checked = state.customizeForm.toppingIds.includes(topping.id) ? 'checked' : '';
      return `
        <label class="topping-label">
          <input type="checkbox" name="pizzaTopping" value="${topping.id}" ${checked} />
          <span class="topping-box">
            <span class="topping-name">${escapeHtml(topping.label)}</span>
            <span class="topping-price">+ ${formatCurrency(topping.price)}</span>
          </span>
        </label>
      `;
    }).join('');
  }

  function calculateCustomizedUnitPrice() {
    if (!state.customizingPizza) return 0;
    const size = PIZZA_SIZES.find((s) => s.id === state.customizeForm.sizeId) || PIZZA_SIZES[0];
    const crust = PIZZA_CRUSTS.find((c) => c.id === state.customizeForm.crustId) || PIZZA_CRUSTS[0];
    const toppingsTotal = state.customizeForm.toppingIds.reduce((sum, id) => {
      const found = PIZZA_TOPPINGS.find((t) => t.id === id);
      return sum + (found ? found.price : 0);
    }, 0);

    return state.customizingPizza.price + size.delta + crust.delta + toppingsTotal;
  }

  function updateCustomizePricing() {
    const unitPrice = calculateCustomizedUnitPrice();
    const total = unitPrice * state.customizeForm.qty;
    els.customizeQtyValue.textContent = String(state.customizeForm.qty);
    els.customizeUnitPrice.textContent = `سعر القطعة: ${formatCurrency(unitPrice)}`;
    els.customizeTotalPrice.textContent = formatCurrency(total);
  }

  function handleAddCustomizedPizza() {
    const pizza = state.customizingPizza;
    if (!pizza) return;

    const size = PIZZA_SIZES.find((s) => s.id === state.customizeForm.sizeId) || PIZZA_SIZES[0];
    const crust = PIZZA_CRUSTS.find((c) => c.id === state.customizeForm.crustId) || PIZZA_CRUSTS[0];
    const selectedToppings = PIZZA_TOPPINGS.filter((t) =>
      state.customizeForm.toppingIds.includes(t.id)
    );
    const notes = els.pizzaNotesInput.value.trim();

    const metaParts = [size.label, crust.label];
    if (selectedToppings.length > 0) {
      metaParts.push(`إضافات: ${selectedToppings.map((t) => t.label).join('، ')}`);
    }
    if (notes) {
      metaParts.push(`ملاحظة: ${notes}`);
    }

    const toppingKey = selectedToppings.map((t) => t.id).sort().join(',');
    const cartKey = `${pizza.id}|${size.id}|${crust.id}|${toppingKey}|${notes}`;

    addToCart({
      cartKey,
      itemId: pizza.id,
      title: pizza.name,
      image: pizza.image,
      unitPrice: calculateCustomizedUnitPrice(),
      qty: state.customizeForm.qty,
      meta: metaParts.join(' • ')
    });

    closeCustomizeModal();
    showToast(`تمت إضافة "${pizza.name}" إلى السلة`);
  }

  /* ==================== إدارة السلة (Cart & localStorage) ==================== */
  function addToCart(entry) {
    const existing = state.cart.find((item) => item.cartKey === entry.cartKey);
    if (existing) {
      existing.qty += entry.qty;
    } else {
      state.cart.push({ ...entry });
    }
    saveCartToStorage();
    renderCart();
  }

  function updateCartItemQty(cartKey, delta) {
    const idx = state.cart.findIndex((item) => item.cartKey === cartKey);
    if (idx === -1) return;

    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveCartToStorage();
    renderCart();
  }

  function removeCartItem(cartKey) {
    state.cart = state.cart.filter((item) => item.cartKey !== cartKey);
    saveCartToStorage();
    renderCart();
  }

  function clearCart() {
    state.cart = [];
    saveCartToStorage();
    renderCart();
  }

  function calculateCartTotals() {
    const itemCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const tax = subtotal * TAX_RATE;
    const delivery =
      subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const grandTotal = subtotal + tax + delivery;

    return { itemCount, subtotal, tax, delivery, grandTotal };
  }

  function renderCart() {
    const { itemCount, subtotal, tax, delivery, grandTotal } = calculateCartTotals();

    // تحديث شارات الهيدر وشريط الموبايل
    els.headerCartCount.textContent = String(itemCount);
    els.headerCartTotal.textContent = formatCurrency(grandTotal);
    els.drawerItemCount.textContent = formatItemCount(itemCount);

    els.mobileCartCount.textContent = formatItemCount(itemCount);
    els.mobileCartTotal.textContent = formatCurrency(grandTotal);
    els.mobileCartBar.hidden = itemCount === 0;
    document.body.classList.toggle('has-cart-items', itemCount > 0);

    // تحديث شريط التوصيل المجاني
    if (subtotal === 0) {
      els.deliveryProgressText.textContent = `التوصيل مجاني للطلبات بقيمة ${formatCurrency(
        FREE_DELIVERY_THRESHOLD
      )} فأكثر`;
      els.deliveryProgressFill.style.width = '0%';
    } else if (subtotal < FREE_DELIVERY_THRESHOLD) {
      const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
      const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
      els.deliveryProgressText.textContent = `أضف بقيمة ${formatCurrency(
        remaining
      )} للحصول على توصيل مجاني`;
      els.deliveryProgressFill.style.width = `${pct}%`;
    } else {
      els.deliveryProgressText.textContent = 'رائع! حصلت على توصيل مجاني لهذا الطلب';
      els.deliveryProgressFill.style.width = '100%';
    }

    // حالة السلة الفارغة
    if (state.cart.length === 0) {
      els.cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 7h12l-1 13H7L6 7z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
          </div>
          <h3>سلتك فارغة حالياً</h3>
          <p>تصفح المنيو واختر بيتزا الفرن الحجري المفضلة لديك أو أضف أحد العروض العائلية.</p>
          <button type="button" class="btn btn-primary btn-sm" id="empty-cart-browse-btn">
            استكشف المنيو
          </button>
        </div>
      `;
      els.cartDrawerFooter.hidden = true;
      return;
    }

    els.cartDrawerFooter.hidden = false;
    els.cartItemsContainer.innerHTML = state.cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${escapeHtml(item.title)}" class="cart-item-img" />
          <div class="cart-item-content">
            <div class="cart-item-top">
              <span class="cart-item-title">${escapeHtml(item.title)}</span>
              <button
                type="button"
                class="cart-remove-btn"
                data-remove-key="${escapeHtml(item.cartKey)}"
                aria-label="حذف ${escapeHtml(item.title)} من السلة"
              >
                حذف
              </button>
            </div>
            <p class="cart-item-meta">${escapeHtml(item.meta)}</p>
            <div class="cart-item-bottom">
              <div class="qty-control">
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-key="${escapeHtml(item.cartKey)}"
                  data-qty-delta="-1"
                  aria-label="إنقاص كمية ${escapeHtml(item.title)}"
                >−</button>
                <span class="qty-value">${item.qty}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-key="${escapeHtml(item.cartKey)}"
                  data-qty-delta="1"
                  aria-label="زيادة كمية ${escapeHtml(item.title)}"
                >+</button>
              </div>
              <span class="cart-item-price">${formatCurrency(item.unitPrice * item.qty)}</span>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    attachImageFallbacks(els.cartItemsContainer);

    els.cartSubtotal.textContent = formatCurrency(subtotal);
    els.cartTax.textContent = formatCurrency(tax);
    els.cartDelivery.textContent = delivery === 0 ? 'مجاني' : formatCurrency(delivery);
    els.cartGrandTotal.textContent = formatCurrency(grandTotal);
  }

  function openCartDrawer() {
    state.lastFocusedElement = document.activeElement;
    els.cartBackdrop.hidden = false;
    els.cartDrawer.hidden = false;
    requestAnimationFrame(() => {
      els.cartDrawer.classList.add('is-open');
    });
    document.body.classList.add('modal-open');
    els.closeCartBtn.focus();
  }

  function closeCartDrawer() {
    els.cartDrawer.classList.remove('is-open');
    els.cartBackdrop.hidden = true;
    setTimeout(() => {
      if (!els.cartDrawer.classList.contains('is-open')) {
        els.cartDrawer.hidden = true;
      }
    }, 260);
    syncBodyScrollLock();
  }

  /* ==================== إتمام الطلب (Checkout) وتأكيد الفاتورة ==================== */
  function openCheckoutModal() {
    if (state.cart.length === 0) {
      showToast('أضف أصنافاً إلى السلة أولاً لإتمام الطلب');
      return;
    }

    closeCartDrawer();
    const { itemCount, grandTotal } = calculateCartTotals();

    els.checkoutModalTitle.textContent = 'إتمام الطلب';
    els.checkoutFormView.hidden = false;
    els.checkoutSuccessView.hidden = true;
    els.checkoutSummaryStrip.innerHTML = `
      <span>الطلب يشمل: <strong>${formatItemCount(itemCount)}</strong></span>
      <span>الإجمالي المستحق (شامل الضريبة): <strong class="price-num">${formatCurrency(grandTotal)}</strong></span>
    `;

    clearCheckoutErrors();
    els.checkoutModalBackdrop.hidden = false;
    document.body.classList.add('modal-open');
    document.getElementById('customer-name').focus();
  }

  function closeCheckoutModal() {
    els.checkoutModalBackdrop.hidden = true;
    syncBodyScrollLock();
  }

  function clearCheckoutErrors() {
    els.checkoutForm.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });
    els.checkoutForm.querySelectorAll('.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
    });
  }

  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(`error-${inputId}`);
    if (input) input.classList.add('is-invalid');
    if (errorEl) errorEl.textContent = message;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    clearCheckoutErrors();

    const name = document.getElementById('customer-name').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();
    const district = document.getElementById('customer-district').value;
    const address = document.getElementById('customer-address').value.trim();
    const notes = document.getElementById('order-notes').value.trim();
    const paymentMethod =
      els.checkoutForm.querySelector('input[name="paymentMethod"]:checked')?.value || 'cash';

    let isValid = true;
    if (name.length < 3) {
      setFieldError('customer-name', 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل)');
      isValid = false;
    }

    const cleanPhone = phone.replace(/[\s\-+]/g, '');
    if (!/^\d{9,14}$/.test(cleanPhone)) {
      setFieldError('customer-phone', 'يرجى إدخال رقم جوال صحيح (مثال: 05XXXXXXXX)');
      isValid = false;
    }

    if (!district) {
      setFieldError('customer-district', 'يرجى اختيار المدينة أو المنطقة');
      isValid = false;
    }

    if (address.length < 5) {
      setFieldError('customer-address', 'يرجى كتابة العنوان التفصيلي بشكل واضح');
      isValid = false;
    }

    if (!isValid) return;

    const totals = calculateCartTotals();
    const orderId = `FR-${Math.floor(2000 + Math.random() * 7999)}`;
    const itemsSnapshot = state.cart.map((item) => ({ ...item }));
    const paymentLabel =
      paymentMethod === 'card' ? 'بطاقة مدى / ائتمان' : 'الدفع عند الاستلام (كاش)';

    // تحديد أقرب فرع بناءً على المنطقة المختارة
    let matchedBranch = BRANCHES[0].name;
    if (district.includes('جدة')) matchedBranch = BRANCHES[1].name;
    else if (district.includes('الخبر')) matchedBranch = BRANCHES[2].name;

    const orderRecord = {
      orderId,
      customerName: name,
      phone,
      district,
      address,
      notes,
      paymentLabel,
      branch: matchedBranch,
      eta: '30 - 40 دقيقة',
      total: formatCurrency(totals.grandTotal),
      items: itemsSnapshot
    };

    clearCart();
    els.checkoutForm.reset();
    els.cardDetailsBox.hidden = true;

    renderCheckoutReceipt(orderRecord, totals);
  }

  function renderCheckoutReceipt(order, totals) {
    els.checkoutModalTitle.textContent = 'تأكيد الطلب والفاتورة';
    els.checkoutFormView.hidden = true;
    els.checkoutSuccessView.hidden = false;

    const itemsRowsHtml = order.items
      .map(
        (item) => `
        <div class="receipt-item-row">
          <div>
            <strong>${escapeHtml(item.title)} × ${item.qty}</strong>
            <div class="cart-item-meta">${escapeHtml(item.meta)}</div>
          </div>
          <strong class="price-num">${formatCurrency(item.unitPrice * item.qty)}</strong>
        </div>
      `
      )
      .join('');

    els.checkoutSuccessView.innerHTML = `
      <div class="receipt-banner">
        <span class="receipt-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <div>
          <h3>تم استلام طلبك بنجاح!</h3>
          <p>بدأ الخبازون في تجهيز عجينتك الطازجة داخل ${escapeHtml(order.branch)}.</p>
        </div>
      </div>

      <div class="receipt-invoice-box">
        <div>
          <span class="menu-price-label">رقم الطلب / الفاتورة</span>
          <div class="invoice-number" dir="ltr">${escapeHtml(order.orderId)}</div>
        </div>
        <div>
          <span class="menu-price-label">الوقت المتوقع للتوصيل</span>
          <strong>${escapeHtml(order.eta)}</strong>
        </div>
      </div>

      <div class="receipt-details-grid">
        <div><span>العميل</span><strong>${escapeHtml(order.customerName)}</strong></div>
        <div><span>رقم الجوال</span><strong dir="ltr">${escapeHtml(order.phone)}</strong></div>
        <div><span>العنوان</span><strong>${escapeHtml(order.district)} — ${escapeHtml(order.address)}</strong></div>
        <div><span>طريقة الدفع</span><strong>${escapeHtml(order.paymentLabel)}</strong></div>
      </div>

      <div class="receipt-items">
        ${itemsRowsHtml}
        <div class="receipt-item-row">
          <span>ضريبة القيمة المضافة (15%) + التوصيل</span>
          <span>${formatCurrency(totals.tax + totals.delivery)}</span>
        </div>
        <div class="receipt-item-row">
          <strong>الإجمالي النهائي</strong>
          <strong class="invoice-number">${escapeHtml(order.total)}</strong>
        </div>
      </div>

      <div class="receipt-actions">
        <button type="button" class="btn btn-primary" id="receipt-close-btn">
          العودة إلى المتجر
        </button>
      </div>
    `;
  }

  /* ==================== التحكم في التمرير ولوحة المفاتيح ==================== */
  function syncBodyScrollLock() {
    const anyOpen =
      els.cartDrawer.classList.contains('is-open') ||
      !els.pizzaModalBackdrop.hidden ||
      !els.checkoutModalBackdrop.hidden;

    document.body.classList.toggle('modal-open', anyOpen);
  }

  /* ==================== ربط الأحداث (Event Listeners) ==================== */
  function bindEvents() {
    // قائمة الموبايل
    els.mobileNavToggle.addEventListener('click', () => {
      const isExpanded = els.mobileNavToggle.getAttribute('aria-expanded') === 'true';
      els.mobileNavToggle.setAttribute('aria-expanded', String(!isExpanded));
      els.mobileNav.hidden = isExpanded;
    });

    els.mobileNav.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        els.mobileNav.hidden = true;
        els.mobileNavToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // فلاتر المنيو
    els.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.category || 'all';
        els.filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderMenu();
      });
    });

    // النقر داخل المنيو والهيرو لفتح التخصيص أو الإضافة المباشرة
    document.addEventListener('click', (e) => {
      const customizeBtn = e.target.closest('[data-customize-id], [data-quick-pizza]');
      if (customizeBtn) {
        const id = customizeBtn.dataset.customizeId || customizeBtn.dataset.quickPizza;
        openCustomizeModal(id);
        return;
      }

      const addItemBtn = e.target.closest('[data-add-item-id]');
      if (addItemBtn) {
        const item = MENU_ITEMS.find((m) => m.id === addItemBtn.dataset.addItemId);
        if (!item) return;
        addToCart({
          cartKey: item.id,
          itemId: item.id,
          title: item.name,
          image: item.image,
          unitPrice: item.price,
          qty: 1,
          meta: item.tag
        });
        showToast(`تمت إضافة "${item.name}" إلى السلة`);
        return;
      }

      const addComboBtn = e.target.closest('[data-add-combo-id]');
      if (addComboBtn) {
        const combo = COMBO_ITEMS.find((c) => c.id === addComboBtn.dataset.addComboId);
        if (!combo) return;
        addToCart({
          cartKey: combo.id,
          itemId: combo.id,
          title: combo.title,
          image: combo.image,
          unitPrice: combo.price,
          qty: 1,
          meta: `عرض متكامل • وفر ${formatCurrency(combo.savings)}`
        });
        showToast(`تمت إضافة "${combo.title}" إلى السلة`);
        return;
      }

      const copyAddrBtn = e.target.closest('[data-copy-address]');
      if (copyAddrBtn) {
        const address = copyAddrBtn.dataset.copyAddress;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(address).then(() => {
            showToast('تم نسخ عنوان الفرع');
          });
        } else {
          showToast(address);
        }
        return;
      }

      if (e.target.id === 'empty-cart-browse-btn') {
        closeCartDrawer();
        document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
      }
    });

    // فتح وإغلاق السلة
    els.openCartBtn.addEventListener('click', openCartDrawer);
    els.mobileOpenCartBtn.addEventListener('click', openCartDrawer);
    els.closeCartBtn.addEventListener('click', closeCartDrawer);
    els.cartBackdrop.addEventListener('click', closeCartDrawer);

    // التحكم بكميات وحذف عناصر السلة
    els.cartItemsContainer.addEventListener('click', (e) => {
      const qtyBtn = e.target.closest('[data-qty-key]');
      if (qtyBtn) {
        updateCartItemQty(qtyBtn.dataset.qtyKey, Number(qtyBtn.dataset.qtyDelta));
        return;
      }

      const removeBtn = e.target.closest('[data-remove-key]');
      if (removeBtn) {
        removeCartItem(removeBtn.dataset.removeKey);
      }
    });

    els.clearCartBtn.addEventListener('click', () => {
      clearCart();
      showToast('تم تفريغ سلة المشتريات');
    });

    els.proceedCheckoutBtn.addEventListener('click', openCheckoutModal);

    // أحداث مودال تخصيص البيتزا
    els.closePizzaModal.addEventListener('click', closeCustomizeModal);
    els.pizzaModalBackdrop.addEventListener('click', (e) => {
      if (e.target === els.pizzaModalBackdrop) closeCustomizeModal();
    });

    els.sizeOptions.addEventListener('change', (e) => {
      if (e.target.name === 'pizzaSize') {
        state.customizeForm.sizeId = e.target.value;
        updateCustomizePricing();
      }
    });

    els.crustOptions.addEventListener('change', (e) => {
      if (e.target.name === 'pizzaCrust') {
        state.customizeForm.crustId = e.target.value;
        updateCustomizePricing();
      }
    });

    els.toppingsOptions.addEventListener('change', (e) => {
      if (e.target.name === 'pizzaTopping') {
        const checkedBoxes = els.toppingsOptions.querySelectorAll('input[name="pizzaTopping"]:checked');
        state.customizeForm.toppingIds = Array.from(checkedBoxes).map((box) => box.value);
        updateCustomizePricing();
      }
    });

    els.customizeQtyMinus.addEventListener('click', () => {
      if (state.customizeForm.qty > 1) {
        state.customizeForm.qty -= 1;
        updateCustomizePricing();
      }
    });

    els.customizeQtyPlus.addEventListener('click', () => {
      if (state.customizeForm.qty < 20) {
        state.customizeForm.qty += 1;
        updateCustomizePricing();
      }
    });

    els.addCustomizedPizzaBtn.addEventListener('click', handleAddCustomizedPizza);

    // أحداث مودال إتمام الطلب
    els.closeCheckoutModal.addEventListener('click', closeCheckoutModal);
    els.checkoutModalBackdrop.addEventListener('click', (e) => {
      if (e.target === els.checkoutModalBackdrop) closeCheckoutModal();
    });

    els.checkoutForm.addEventListener('change', (e) => {
      if (e.target.name === 'paymentMethod') {
        els.cardDetailsBox.hidden = e.target.value !== 'card';
      }
    });

    els.checkoutForm.addEventListener('submit', handleCheckoutSubmit);

    els.checkoutSuccessView.addEventListener('click', (e) => {
      if (e.target.closest('#receipt-close-btn')) {
        closeCheckoutModal();
      }
    });

    // إغلاق النوافذ بزر Escape
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!els.pizzaModalBackdrop.hidden) {
        closeCustomizeModal();
      } else if (!els.checkoutModalBackdrop.hidden) {
        closeCheckoutModal();
      } else if (els.cartDrawer.classList.contains('is-open')) {
        closeCartDrawer();
      }
    });
  }

  /* ==================== التهيئة الأولية ==================== */
  function init() {
    renderMenu();
    renderCombos();
    renderBranches();
    renderCart();
    bindEvents();
    attachImageFallbacks(document);
  }

  init();
})();
